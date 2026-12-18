<!-- htb-academy-module: 313 -->

# Introduction to API Monitoring

---

While Windows Event Logs are vital for security monitoring and detection, there are still cases where adversarial activity doesn’t produce any relevant events. For example, access token manipulation using APIs like [DuplicateToken](https://learn.microsoft.com/en-us/windows/win32/api/securitybaseapi/nf-securitybaseapi-duplicatetoken) or [DuplicateTokenEx](https://learn.microsoft.com/en-us/windows/win32/api/securitybaseapi/nf-securitybaseapi-duplicatetokenex) may occur without generating alerts in standard event logs. Or, let's say a process is trying to use the [ReadProcessMemory()](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-readprocessmemory) API to read the memory of some critical or sensitive process. In such scenarios, relying solely on log-based detection is insufficient, and deeper visibility into process behavior becomes necessary.

This is where `Windows API monitoring` comes into play. Monitoring API execution allows defenders, analysts, and developers to observe how processes interact with system resources at runtime - something that’s not new but remains useful. In fact, many antivirus and endpoint protection solutions have been leveraging API hooks for decades to detect malicious actions that bypass traditional defenses. Unlike log aggregation or file-based monitoring, API monitoring provides real-time insight into the operations carried out by applications, such as opening files, modifying registry entries, allocating memory, or spawning processes. It’s especially useful in detecting sophisticated threats like process hollowing, token theft, DLL injection, and privilege escalation, where adversaries operate beneath the radar of conventional monitoring solutions. 

The diagram below shows an example where API hooking is used to inspect the API parameters and take necessary action (e.g., terminate the process) if something suspicious is found. If the checks are passed, then the API call is forwarded to the original function.

![Diagram illustrating the process of API hooking and interception](images/module-313-001.png)

In this course, we’ll go beyond theory and explore how API monitoring is implemented in practice. We’ll discuss hooking techniques such as Import Address Table (IAT) patching (hooking), Inline Hooking using libraries like Microsoft Detours, and Kernel-mode monitoring. We’ll walk through scenarios where API monitoring is useful, such as tracking how malware manipulates tokens.

## API Monitoring Techniques

There are many techniques for monitoring API calls in Windows, such as:

- `Import Address Table (IAT) Hooking`:
    - Modifies API addresses in the executable’s import table.
    - Effective when APIs are resolved at load time.

- `Inline Hooking`:
    - Overwrites the first few bytes of the API’s implementation.
    - Redirects execution to a monitoring function.
    - Useful for real-time tracking but requires careful memory management.

- `Export Address Table (EAT) Hooking`:
    - Targets dynamically resolved APIs by intercepting their entry points in the export table.

- `Kernel-mode monitoring`:
    - Hooks system calls at a lower privilege level.
    - Provides broader coverage and access to protected resources.

- `Using Hooking Libraries (e.g., Microsoft Detours)`:
    - Simplifies hook installation and management.
    - Ensures atomic updates and reduces risks of instability.
	
In the next sections, we'll dive deep into different API monitoring and hooking techniques.


# Execution of an API

---

In Windows, API is kind of a function provided by the DLLs, which applications can call to perform a specific task (e.g. creating a new process, reading a file, or connecting to the internet etc). An API has some parameters to customize the behavior of the call. The return value of APIs let the calling program know whether it succeeded or failed and why (through error [codes](https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--0-499-)). When we call an API function, it performs some action such as creating files or processes.

We'll take an example of [CreateProcessA](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createprocessa) WINAPI to understand the execution of an API. CreateProcessA is a Windows API that creates a new process and its primary thread. Here's the syntax of this API:


```cpp
BOOL CreateProcessA(
  [in, optional]      LPCSTR                lpApplicationName,
  [in, out, optional] LPSTR                 lpCommandLine,
  [in, optional]      LPSECURITY_ATTRIBUTES lpProcessAttributes,
  [in, optional]      LPSECURITY_ATTRIBUTES lpThreadAttributes,
  [in]                BOOL                  bInheritHandles,
  [in]                DWORD                 dwCreationFlags,
  [in, optional]      LPVOID                lpEnvironment,
  [in, optional]      LPCSTR                lpCurrentDirectory,
  [in]                LPSTARTUPINFOA        lpStartupInfo,
  [out]               LPPROCESS_INFORMATION lpProcessInformation
);
```

It's parameters include:

- `lpApplicationName`: The executable path (The name of the module to be executed e.g. c:\program files\sub dir\program.exe).
- `lpCommandLine`: The full command line to run (e.g. "net users administrator").
- `lpProcessAttributes / lpThreadAttributes`: Security attributes.
- `bInheritHandles`: Whether the new process inherits handles.
- `dwCreationFlags`: Options for process creation (like suspended state).
- `lpEnvironment`: The environment block for the new process, which defines environment variables like PATH, TEMP, etc.
- `lpCurrentDirectory`: The default directory from which the process starts. The string can also specify a UNC path. If NULL, the current directory of the parent process is used.
- `lpStartupInfo`: Structure to define how the process window looks or behaves.
- `lpProcessInformation`: Receives handles and IDs for the new process and thread.


We'll now take a look at the following code snippet example to get a general understanding of how the Windows API works. Here, the [CreateProcessA](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createprocessa) WINAPI call is used to create a `notepad.exe` process.

```c
#include <windows.h>

int main(){
    STARTUPINFO si;
    PROCESS_INFORMATION pi;
    ZeroMemory(&si, sizeof(si));
    si.cb = sizeof(si);
    ZeroMemory(&pi, sizeof(pi));

    CreateProcessA(NULL,
        "C:\\Windows\\system32\\notepad.exe",
        NULL,
        NULL,
        FALSE,
        0,
        NULL,
        NULL,
        &si,
        &pi);
    return 0;
}
```


The above code snippet can be compiled with the following command. Please note that it is already compiled in the target (VM). 


```shell
C:\> x86_64-w64-mingw32-gcc "C:\Users\Administrator\Desktop\Code Examples\CreateProcessA.c" -o CreateProcessA.exe
```

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

**Compiled sample**: `C:\Users\Administrator\Desktop\Code Examples\CreateProcessA.exe`<br>
**Procmon**: `C:\Users\Administrator\Desktop\SysinternalsSuite\Procmon64.exe`<br>
**IDA Database**: `C:\Users\Administrator\Desktop\Reverse\`

---


Now, let's run the compiled executable, and simultaneously start [ProcMon](https://learn.microsoft.com/en-us/sysinternals/downloads/procmon) to monitor the operations taking place. We will notice that the `Process Create` operation has occurred, and the `notepad.exe` process has started.

![Process Monitor showing the creation of a new process, notepad.exe, by CreateProcessA.exe with successful operation details](images/module-313-013.png)

We can examine the stack for the Process Create operation by right-clicking on the event, choosing "`Properties`," and going to the `Stack` menu. Initially, `kernel32.dll`’s `CreateProcessA()` is executed, which calls another `CreateProcessA()` function, but from `KernelBase.dll`. Internally, KernelBase’s function `CreateProcessA()` executes `CreateProcessInternalA()` and `CreateProcessInternalW()`, which later call the `ZwCreateUserProcess()` function, implemented in `ntdll.dll`.

![Stack trace in Process Monitor showing the sequence of function calls for CreateProcessA.exe creating notepad.exe, including modules like ntoskrnl.exe and ntdll.dll](images/module-313-012.png)

Let’s inspect each function invocation. We will load the example executable into IDA and navigate to the `main` function. Without going into much detail about assembly language, we can see how the necessary `CreateProcessA` arguments are pushed to the registers and the stack, and then the assembly instruction “`call`” is used to call the `CreateProcessA` function at offset `main+0x78`.

![IDA disassembly view showing the setup and call to CreateProcessA for launching notepad.exe with specific startup and process information.](images/module-313-011.png)


`CreateProcessA` is an imported symbol that points to an entry in the Import Address Table (IAT), which is stored in the `.idata` section and is resolved at runtime during executable initialization. More information about PE headers and sections can be found [here](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format).

To see how import resolution works, we will open the `x64dbg` debugger and select `Options` -> `Preferences` to configure an additional break on `System DLL Entry`.

![x64dbg preferences window showing options for setting breakpoints on various events, including System DLL Entry](images/module-313-010.png)

Now, we will load the executable using `File` -> `Open`, and we should end up with an INT3 breakpoint at the `kernelbase.dll` entry point.

![x64dbg disassembly view showing assembly instructions and control flow graph for a program's entry point](images/module-313-009.png)

We will navigate to the `Symbols` tab and locate the executable's `CreateProcessA` import, which in this case is stored at address `00007FF79632F000`. 

![x64dbg interface showing the module list and symbol imports for CreateProcessA.exe, highlighting the CreateProcessA function](images/module-313-008.png)

Examine the content at address `00007FF79632F000` using the "`Follow in Dump`" option. Currently, it points to the value `0x182f0` (this value is a relative offset to an entry in the `Import Name Table`, which we will cover shortly).

![x64dbg memory dump view showing hexadecimal and ASCII representations of memory addresses](images/module-313-007.png)

We will continue execution until we reach the executable's entry point.

![x64dbg disassembly view showing assembly instructions and control flow for CreateProcessA.exe, highlighting calls and jumps within the code.](images/module-313-006.png)

Examine the content at address `00007FF79632F000` one more time. We should see that the IAT has been resolved, and now the address `00007FF79632F000` points to the value `0x7FFFBC55C700`.

![x64dbg memory dump view displaying hexadecimal and ASCII representations of memory data, highlighting specific address ranges.](images/module-313-005.png)

We will navigate to the Symbols tab once again, select the `kernel32.dll` module, and locate the `CreateProcessA` function. We can notice that the address of kernel32.dll’s `CreateProcessA` export is `7FFFBC55C700`, which corresponds to the address pointed to by the IAT entry.

![x64dbg interface showing the module list and exported symbols for CreateProcessA.exe, highlighting the CreateProcessA function among other system calls](images/module-313-004.png)

Now, if we jump to our main function, we can confirm that the call operation is calling a pointer to the IAT entry `7FF79632F000`, which contains a pointer to the `kernel32.CreateProcessA` export function at address `7FFFBC55C700`.

![x64dbg disassembly view showing detailed assembly instructions and calls to CreateProcessA, highlighting the function's execution flow](images/module-313-003.png)

Let’s follow kernel32.dll’s `CreateProcessA` function address in the disassembly view using `Ctrl+G` or right-click `Go to` -> `Expression`. As we can see, kernel32.dll’s `CreateProcessA` function is a simple wrapper for kernelbase `CreateProcessA`.

![x64dbg disassembly view showing the execution flow and assembly instructions for CreateProcessA, highlighting the call to the function](images/module-313-002.png)

We will load `kernelbase.dll` into IDA and locate the `CreateProcessA` function. It is located at the following path:

```shell
C:\> C:\Users\Administrator\Desktop\Reverse\KernelBase.dll.i64
```

Kernelbase’s `CreateProcessA` is also a wrapper function that calls the internal `CreateProcessInternalA` function.

![IDA showing the Kernelbase’s CreateProcessA function definition and its call to CreateProcessInternalA with various parameters](images/module-313-021.png)

`CreateProcessInternalA` verifies the function arguments values, converts all strings to Unicode, and then calls the `CreateProcessInternalW` function at offset `CreateProcessInternalA+0x439`.

![IDA showing the use of RtlFreeUnicodeString and CreateProcessInternalW functions, with buffer management and conditional logic.](images/module-313-020.png)

To create a new process, the `CreateProcessInternalW` function essentially makes a call to `NtCreateUserProcess`, which is located in `ntdll.dll`. We will dive more into process creation (and `CreateProcessInternalW` part in it) later in the Kernel Driver for API Monitoring section.

![IDA snippet showing the use of NtCreateUserProcess with parameters for handle and thread management, including conditional logic](images/module-313-019.png)

The `NtCreateUserProcess` operating system services API is the low-level function that Windows invokes to actually create the process in kernel mode by using a syscall operation with a System Call Number value (which is pushed to the `eax` register). Then, `Ntoskrnl.exe` will call the kernel version of `NtCreateUserProcess`. To find out the absolute address of the kernel mode version of `NtCreateUserProcess`, Ntoskrnl looks up the System Call Number as an index in the SSDT (System Service Dispatch Table).

![IDA disassembly view showing the NtCreateUserProcess function, highlighting the assembly instructions and system call for process creation](images/module-313-018.png)

The System Service Dispatch Table stores all routine addresses as offsets relative to the table itself, so to find the actual address, we need to locate the offset value using the System Call Number, perform an unsigned right shift by 4, and add it to the DispatchTable address.

Here's an example of how it can be checked in a Windows kernel debugger like WinDbg.

![Windbg output showing the KiServiceTable with addresses and offsets, highlighting specific entries in different colors](images/module-313-017.png)

For example, `NtCreateUserProcess` corresponds to System Call Number `0xC8`, so we need to multiply this value by 4 (which is the size of the offset) and add it to the `KiServiceTable` address. In our case, the offset is `05c35007` at address `fffff801``0d4d7a30`

![Windbg output displaying an entry from the KiServiceTable with a specific address and offset calculation](images/module-313-016.png)

Now, to find the absolute address, we need to perform an unsigned right shift “`>>>`” and add it to the `DispatchTable` address. As you may notice, the calculated offset value points  to the kernel routine `NtCreateUserProcess`.

![windbg output showing disassembly of NtCreateUserProcess function, highlighting the push instructions for various registers](images/module-313-015.png)

To summarize the whole `CreateProcessA` API call path:

- The executable calls the `CreateProcessA` WINAPI function. Behind the scenes, the executable uses the `CreateProcessA` symbol address from the Import Address Table, which is dynamically resolved to kernel32.dll’s `CreateProcessA` export address during DLL initialization.
- Kernel32.dll’s `CreateProcessA` is a proxy function to the kernelbase.dll's `CreateProcessA` function.
- Internally, kernelbase.dll’s function `CreateProcessA` executes `CreateProcessInternalA` and `CreateProcessInternalW`, which make a call to `NtCreateUserProcess`.
- The user-land version of `NtCreateUserProcess` is implemented in `ntdll.dll` and makes a syscall with System Call Number `0xC8` to the System Service.
- The System Service looks up the absolute address of the kernel mode version of the `NtCreateUserProcess` using the System Service Dispatch Table.
- The System Service executes the kernel mode version of `NtCreateUserProcess`, which is located in `ntoskrnl.exe`.

![Diagram illustrating the process flow from CreateProcessA.exe to ntoskrnl!NtCreateUserProcess, showing transitions from user mode to kernel mode through various DLLs.](images/module-313-014.png)

Based on the `CreateProcessA` API execution, there are multiple places where the `CreateProcess` function can be `hooked` where the hook is the code, that we will be injecting to redirect execution to our own version of the `CreateProcess` function:

- The easiest way is to modify the Import Address Table entry for the `CreateProcessA` symbol, but this only applies to API functions that are imported.
- Another way is to patch the original `CreateProcessA` function in `kernel32.dll` by inserting a `jmp`/`call` instruction, which will redirect the execution to the controlled code. This approach can be applied to all underlying DLLs.
- In earlier versions of Windows, it was possible to also hook the System Service Dispatch Table in kernel mode, but since Microsoft introduced Kernel Patch Protection, many modifications to the kernel are now prevented. As a result, many antivirus vendors resorted to setting hooks in `ntdll.dll`, the lowest API-related library available from user mode.


# IAT Hooking

---

## Intro to PE and IAT 

Before diving into IAT Hooking (Import Address Table Hooking), let’s take a quick look at `Portable Executables (PE)`. A Portable Executable is the standard file [format](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format) for executables, object code, and DLLs (Dynamic Link Libraries) in Windows operating systems. The PE file format organizes code, data, and resources in a structured way, allowing the Windows loader to load the file into memory and execute it.

In general, a PE consists of sections and headers that describe how the executable should be loaded and run:

- `DOS Header (MS-DOS Stub)`: The PE file starts with a small MS-DOS executable header (a legacy from older systems), which allows the executable to display an error message if run in an MS-DOS environment, typically saying, "This program cannot be run in DOS mode." The DOS header contains a pointer (`e_lfanew`) to the PE header, marking the actual start of the PE format.
- `PE Header (Signature)`: The PE header starts with a signature "PE\0\0" (4 bytes) that indicates it’s a valid PE file. This signature is followed by additional headers like the COFF header and the Optional Header.
- `Optional Header`: Despite being called "optional," this header is required for executable files. It provides critical information such as the Entry Point (address where the execution starts), the preferred address in memory where the program should be loaded, which is called the Image Base, Section Alignment, Subsystem, Size of Image and others.
- `Section Table`: Contains information about sections, including number of sections and their names, virtual size and address, pointer and size of raw data, relocation, and section characteristics (flags).
- `Sections`: Sections for executable code (`.text`), initialized data (`.data`), read-only data (`.rdata`), relocation table (`.reloc`), and other relevant sections.

![Diagram showing the structure of the PE format, including DOS Header, PE Header, Optional Header, and Data Directories like Export, Import, and Resource Directories](images/module-313-023.png)

The Data Directory array at the end of the Optional Header stores addresses (Relative Virtual Address, commonly abbreviated as RVA) and size pairs for special tables that are found in the image file and are used by the operating system during runtime.

| Data Directory Entry | Description |
| :---- | :---- |
| `Export Directory` | The export table address and size. |
| `Import Directory` | The import table address and size. |
| `Resource Directory` | The resource table address and size. |
| `Exception Directory` | The exception table address and size. |
| `Certificate Directory` | The attribute certificate table address and size. |
| `Base Relocation Table` | The base relocation table address and size. |
| `Debug Directory` | The debug data starting address and size. |
| `Architecture Specific Data` | Reserved (must be 0). |
| `Global Ptr` | The RVA of the value to be stored in the global pointer register. The size member of this structure must be set to zero. |
| `TLS Directory` | The thread local storage (TLS) table address and size. |
| `Load Configuration Directory` | The load configuration table address and size. |
| `Bound Import Directory` | The bound import table address and size. |
| `Import Address Table` | The import address table address and size. |
| `Delay Import Descriptor` | The delay import descriptor address and size. |
| `CLR Runtime Header` | The CLR runtime header address and size. |

The import directory table consists of an array of import directory entries, where each entry is stored as a structure called `IMAGE_IMPORT_DESCRIPTOR`. `IMAGE_IMPORT_DESCRIPTOR` points to the imported DLL name (the address of an ASCII string that contains the name of the DLL) and two other tables: the Import Lookup Table and the Import Address Table. More information can be found [here](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format#optional-header-data-directories-image-only).

![Diagram of IMAGE_IMPORT_DESCRIPTOR structure, detailing fields like OriginalFirstThunk and Imported DLL Name, with links to Import Lookup and Address Tables for functions like CreateProcessA](images/module-313-022.png)

Import Lookup Table contains relative addresses to a hint/name or ordinal for each import, where the most significant bit sets the Ordinal/Name Flag. In the case that a hint/name is used, the hint is an index into the export name pointer table, and the name is an ASCII string that contains the name to be imported. 

The structure and content of the Import Address Table are identical to those of the Import Lookup Table until the executable is bound. During binding, the entries in the Import Address Table are overwritten with the `32-bit` (for PE32) or `64-bit` (for PE32+) addresses of the symbols that are being imported. Both tables have elements of type `IMAGE_THUNK_DATA`, which is a pointer-sized union, where each `IMAGE_THUNK_DATA` element corresponds to one imported function.

Now, we should have a general knowledge of PE and IAT, so we can move forward to the practical part of setting hooks for imported functions. 

To set an IAT hook for the [MessageBoxA](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-messageboxa) WINAPI function, we can use the following C code example.

## Source Code to demonstrate IAT hook

```c
#include <Windows.h>
#include <dbghelp.h>

int (WINAPI * pOriginalMessageBoxA)(HWND hWnd, LPCSTR lpText, LPCSTR lpCaption, UINT uType);

int HookedMessageBoxA(HWND hWnd, LPCSTR lpText, LPCSTR lpCaption, UINT uType) {
    int result = pOriginalMessageBoxA(hWnd, "Hooked!", "Hooked!", uType);
    return result;
}


void SetIATHook() {
    DWORD size;
    DWORD i;
    BOOL found = FALSE;
    LPSTR USER32DLL = "User32.dll";
    LPSTR MessageBoxAStr = "MessageBoxA";
    HANDLE BaseAddress = GetModuleHandle(NULL);

  PIMAGE_IMPORT_DESCRIPTOR ImportDirectory = (PIMAGE_IMPORT_DESCRIPTOR)ImageDirectoryEntryToDataEx(
        BaseAddress,
        TRUE,
        IMAGE_DIRECTORY_ENTRY_IMPORT,
        &size,
        NULL);


    for(i = 0; i < size; i++){
        char * ImportDLLName = (char *)((PBYTE) BaseAddress + ImportDirectory[i].Name);
        if (stricmp(ImportDLLName, USER32DLL) == 0) {
            PIMAGE_THUNK_DATA ImportLookupEntry = (PIMAGE_THUNK_DATA) ((PBYTE)BaseAddress + ImportDirectory[i].OriginalFirstThunk);
            PIMAGE_THUNK_DATA ImportAddressEntry = (PIMAGE_THUNK_DATA) ((PBYTE)BaseAddress + ImportDirectory[i].FirstThunk);
            while (ImportLookupEntry->u1.AddressOfData) {
                PIMAGE_IMPORT_BY_NAME ImportData = (PIMAGE_IMPORT_BY_NAME)((PBYTE)BaseAddress + ImportLookupEntry->u1.AddressOfData);
                if (stricmp(ImportData->Name, MessageBoxAStr) == 0) {
                    *(LPVOID *)&pOriginalMessageBoxA = (PVOID *)ImportAddressEntry->u1.Function;
                    DWORD oldProtect = 0;
                    VirtualProtect((PVOID *) &ImportAddressEntry->u1.Function, 4096, PAGE_READWRITE, &oldProtect);
                    ImportAddressEntry->u1.Function = (DWORD_PTR)HookedMessageBoxA;
                    VirtualProtect((PVOID *) &ImportAddressEntry->u1.Function, 4096, oldProtect, &oldProtect);
                    return;
                }

                ImportLookupEntry++;
                ImportAddressEntry++;
            }
            return;
        }
    }
}

int main() {
    MessageBoxA(NULL, "Hello", "Hello", MB_OK);
    SetIATHook();
    MessageBoxA(NULL, "Hello", "Hello", MB_OK);
    return 0;
}
```

The code example can be compiled with the following command. Please note that it is already compiled on the target (VM).


```shell
C:\> x86_64-w64-mingw32-gcc "C:\Users\Administrator\Desktop\Code Examples\MessageBoxA_IATHooking.c" -o MessageBoxA_IATHooking.exe -ldbghelp -s
```

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the target VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **MessageBox IAT Hooking**: `"C:\Users\Administrator\Desktop\Code Examples\MessageBoxA_IATHooking.exe"`

---


Let's run the program from the following path:

```shell
C:\> "C:\Users\Administrator\Desktop\Code Examples\MessageBoxA_IATHooking.exe"
```

Once we execute the compiled code example, we should see two message boxes. The first one shows a "`Hello`" message, and the second one shows a "`Hooked!`" message.

![Command prompt running MessageBoxA_IATHooking.exe, displaying a message box with the text "Hello" and an OK button.](images/module-313-025.png)

Click "`OK`" to continue to view the hooked `MessageBoxA` function.

![Command prompt running MessageBoxA_IATHooking.exe, displaying a message box with the text "Hooked!" and an OK button.](images/module-313-024.png)

Let's understand what happened in this scenario. The main function simply executes the `MessageBoxA()` API function with the "`Hello`" message two times, but before the second time, it also sets an IAT hook using the function `SetIATHook()`.

```c
int main() {
    MessageBoxA(NULL, "Hello", "Hello", MB_OK);
    SetIATHook();
    MessageBoxA(NULL, "Hello", "Hello", MB_OK);
    return 0;
}
```

The hooking function `HookedMessageBoxA` has the same set of arguments as the original function, and in this case, it will simply execute the original `MessageBoxA` function because we don’t want to break the execution flow. However, the "`lpText`" and "`lpCaption`" arguments will be replaced with the "`Hooked!`" string instead.

```c
int (WINAPI * pOriginalMessageBoxA)(HWND hWnd, LPCSTR lpText, LPCSTR lpCaption, UINT uType);

int HookedMessageBoxA(HWND hWnd, LPCSTR lpText, LPCSTR lpCaption, UINT uType) {
    int result = pOriginalMessageBoxA(hWnd, "Hooked!", "Hooked!", uType);
    return result;
}
```

Initially, the function "`SetIATHook()`" retrieves the executable memory base address using the "`GetModuleHandle()`" call and then uses the debug help function "`ImageDirectoryEntryToDataEx()`" to obtain a pointer to the `Import Directory`. Using the Import Directory Entry address, the function "`SetIATHook()`" iterates over all the `IMAGE_IMPORT_DESCRIPTOR` structures to find which one corresponds to the relevant module by comparing the Import DLL name.

```c
void SetIATHook() {
    DWORD size;
    DWORD i;
    BOOL found = FALSE;
    LPSTR USER32DLL = "User32.dll";
    LPSTR MessageBoxAStr = "MessageBoxA";
    HANDLE BaseAddress = GetModuleHandle(NULL);

  PIMAGE_IMPORT_DESCRIPTOR ImportDirectory = (PIMAGE_IMPORT_DESCRIPTOR)ImageDirectoryEntryToDataEx(
        BaseAddress,
        TRUE,
        IMAGE_DIRECTORY_ENTRY_IMPORT,
        &size,
        NULL);


    for(i = 0; i < size; i++){
        char * ImportDLLName = (char *)((PBYTE) BaseAddress + ImportDirectory[i].Name);
        if (stricmp(ImportDLLName, USER32DLL) == 0) {
```

Then, `SetIATHook()` starts iterating through both the Import Lookup Table and the Import Address tables by comparing the Import Lookup name value to `MessageBoxA()` to find its location. Once the `SetIATHook()` function finds the `MessageBoxA()` import, its original pointer to `user32.MessageBoxA` will be stored in `pOriginalMessageBoxA`, so the hooking function will be able to call it later. 

Then, the `SetIATHook()` function uses the [VirtualProtect()](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-virtualprotect) function to change the memory permissions of the `MessageBoxA()` import address, change its value to the hooking function `HookedMessageBoxA`, and set the memory permissions back to their original values.

```c
for(i = 0; i < size; i++){
    char * ImportDLLName = (char *)((PBYTE) BaseAddress + ImportDirectory[i].Name);
    if (stricmp(ImportDLLName, USER32DLL) == 0) {
        PIMAGE_THUNK_DATA ImportLookupEntry = (PIMAGE_THUNK_DATA) ((PBYTE)BaseAddress + ImportDirectory[i].OriginalFirstThunk);
        PIMAGE_THUNK_DATA ImportAddressEntry = (PIMAGE_THUNK_DATA) ((PBYTE)BaseAddress + ImportDirectory[i].FirstThunk);
        while (ImportLookupEntry->u1.AddressOfData) {
            PIMAGE_IMPORT_BY_NAME ImportData = (PIMAGE_IMPORT_BY_NAME)((PBYTE)BaseAddress + ImportLookupEntry->u1.AddressOfData);
            if (stricmp(ImportData->Name, MessageBoxAStr) == 0) {
                *(LPVOID *)&pOriginalMessageBoxA = (PVOID *)ImportAddressEntry->u1.Function;
                DWORD oldProtect = 0;
                VirtualProtect((PVOID *) &ImportAddressEntry->u1.Function, 4096, PAGE_READWRITE, &oldProtect);
                ImportAddressEntry->u1.Function = (DWORD_PTR)HookedMessageBoxA;
                VirtualProtect((PVOID *) &ImportAddressEntry->u1.Function, 4096, oldProtect, &oldProtect);
                return;
            }

            ImportLookupEntry++;
            ImportAddressEntry++;
        }
        return;
    }
}
```

## Scan for IAT Hooks using PE-Sieve

[PE-sieve](https://github.com/hasherezade/pe-sieve) is a tool used to detect malware running on a system. It helps us collect suspicious artifacts within the scanned process such as shellcode, injected code, `hooks`, and other in-memory patches. It also has the capability to detect attacks that involve inline hooks, process hollowing, process doppelganging, reflective DLL injection, etc.

`PE-sieve` searches for inline hooks and in-memory patches. However, when we use the `/iat` option, it also scans IAT to detect the hooks.

```shell
C:\> C:\Tools\pe-sieve64.exe /iat

/iat <*scan_mode>
	: Scan for IAT hooks.
*scan_mode:
	0 - none: do not scan for IAT Hooks (default)
	1 - scan IAT, filter hooks that lead to unpatched system module
	2 - scan IAT, filter hooks that lead to ANY system module
	3 - unfiltered: scan for IAT Hooks, report all
```

Here's an example of scanning for IAT hooks using PE-sieve. When we open the second `MessageBox`, which actually opens the `MessageBox` specified by the `HookedMessageBoxA` function through `SetIATHook()`, we can run PE-sieve with the options below:

```shell
C:\> C:\Tools\pe-sieve64.exe /iat 3 /pid 4284

PID: 4284
Output filter: no filter: dump everything (default)
Dump mode: autodetect (default)
[*] Using raw process!
[*] Scanning: C:\Users\Administrator\Desktop\MessageBoxA_IATHooking.exe
[*] Scanning: C:\Windows\System32\ntdll.dll
[*] Scanning: C:\Windows\System32\kernel32.dll
[*] Scanning: C:\Windows\System32\KERNELBASE.dll
[*] Scanning: C:\Windows\System32\apphelp.dll
[*] Scanning: C:\Windows\System32\msvcrt.dll
[*] Scanning: C:\Windows\System32\user32.dll
[*] Scanning: C:\Windows\System32\win32u.dll
[*] Scanning: C:\Windows\System32\gdi32.dll
[*] Scanning: C:\Windows\System32\gdi32full.dll
[*] Scanning: C:\Windows\System32\msvcp_win.dll
[*] Scanning: C:\Windows\System32\ucrtbase.dll
[*] Scanning: C:\Windows\System32\dbghelp.dll
[*] Scanning: C:\Windows\System32\imm32.dll
[*] Scanning: C:\Windows\System32\TextShaping.dll
[*] Scanning: C:\Windows\System32\uxtheme.dll
[*] Scanning: C:\Windows\System32\combase.dll
[*] Scanning: C:\Windows\System32\rpcrt4.dll
[*] Scanning: C:\Windows\System32\msctf.dll
[*] Scanning: C:\Windows\System32\kernel.appcore.dll
[*] Scanning: C:\Windows\System32\bcryptPrimitives.dll
[*] Scanning: C:\Windows\System32\sechost.dll
[*] Scanning: C:\Windows\System32\textinputframework.dll
[*] Scanning: C:\Windows\System32\oleaut32.dll
[*] Scanning: C:\Windows\System32\CoreMessaging.dll
[*] Scanning: C:\Windows\System32\CoreUIComponents.dll
[*] Scanning: C:\Windows\System32\SHCore.dll
[*] Scanning: C:\Windows\System32\ole32.dll
Scanning workingset: 191 memory regions.
[*] Workingset scanned in 31 ms.
Scanning for IAT hooks: 28 modules.
[*] IATs scanned in 156 ms.
[+] Report dumped to: process_4284
[*] Dumped module to: c:\Tools\\process_4284\7ff792650000.MessageBoxA_IATHooking.exe as REALIGNED
[+] Dumped modified to: process_4284
[+] Report dumped to: process_4284
---
PID: 4284
---
SUMMARY:

Total scanned:      28
Skipped:            0
-
Hooked:             0
Replaced:           0
Hdrs Modified:      0
IAT Hooks:          1
Implanted:          0
Unreachable files:  0
Other:              0
-
Total suspicious:   1
---
```

The screenshot below shows the results when the second MessageBox is opened. 

![Command prompt running MessageBoxA_IATHooking.exe, showing a message box with "Hooked!" and a scan report indicating IAT hooks with one suspicious module](images/module-313-026.png)

It scans the IAT of a module to detect if any imported function pointers have been tampered with (hooked or redirected). Then, it compares the current function pointers in memory against expected values from the import table and reports anomalies as suspicious hooks.

## IAT Hook using a DLL

In this example, we have an executable and a DLL. Here's the main function of our executable.

```c
int main() {
    MessageBoxW(NULL, L"This is before IAT Hook. Press OK to hook", L"Info", MB_OK);
    PatchIAT();
    MessageBoxW(NULL, L"This is after patching. Press OK to close", L"Warning", MB_OK);
    return 0;
}
```

The `PatchIAT()` function patches the IAT and calls the hooked MessageBox function (i.e., `HookedMBox`) from `mydll.dll`.

```c
if (_stricmp(moduleName, "user32.dll") == 0) {
    PIMAGE_THUNK_DATA thunk = (PIMAGE_THUNK_DATA)((BYTE*)hModule + importDesc->FirstThunk);
    for (; thunk->u1.Function != 0; thunk++) {
        FARPROC* pFunc = (FARPROC*)&thunk->u1.Function;
        if (*pFunc == (FARPROC)MessageBoxW) {
            FARPROC pHookedMBox = (FARPROC)GetProcAddress(LoadLibraryA("myDll.dll"), "HookedMBox");
            if (pHookedMBox) {
                DWORD oldProtect;
                if (VirtualProtect(pFunc, sizeof(void*), PAGE_EXECUTE_READWRITE, &oldProtect)) {
                    *pFunc = pHookedMBox;
                    VirtualProtect(pFunc, sizeof(void*), oldProtect, &oldProtect);
                }
            }
            return;
        }
    }
}
```

Here's the exported function `HookedMBox` from the DLL, which will replace the second call to the `MessageBoxW` function. 

```c
__declspec(dllexport) int WINAPI HookedMBox(HWND hWnd, LPCWSTR lpText, LPCWSTR lpCaption, UINT uType) {
    return MessageBoxW(hWnd, L"This is the hooked MessageBox!", L"IAT_Hook!", uType);
}
```

We can run the sample from the path specified as follows:

```shell
C:\> "C:\Users\Administrator\Desktop\Code Examples\iat_hook.exe"
```

This will open a MessageBox before the IAT hook.

![Command prompt running iat_hook.exe, displaying a message box with "This is before IAT Hook. Press OK to hook" and an OK button](images/module-313-030.png)

Once we click OK, it will patch the IAT, and our second MessageBox the original content is not shown. 
Instead, the hooked MessageBox function from the DLL is called, and the parameters to this function are changed.

![Command prompt running iat_hook.exe, displaying a message box with "IAT_Hook! This is the hooked MessageBox!" and an OK button.](images/module-313-029.png)

Now, if we scan this process using PE-sieve, we can see that it is detected.

![Command prompt running iat_hook.exe with a message box displaying "IAT_Hook! This is the hooked MessageBox!" and Process Hacker showing the process details, including IAT hooks detected](images/module-313-028.png)

We can open this dumped module in `PE-Bear`.

![PE-bear interface showing the analysis of 400000.iat_hook.exe, highlighting the import of USER32.dll and the address of the mydll.HookedMBox function.](images/module-313-027.png)

IAT was patched in this example, and the function `user32.MessageBoxW` has been replaced by the `mydll.HookedMBox` function (starting at RVA 0x2a00) from our custom DLL, i.e., mydll.dll (loaded at the address 0x67c80000). The DLL mydll.dll is not modified in memory, so its status is clean (not suspicious) in PE-sieve.

```shell
83c0;[user32.MessageBoxW #620]->67c82a00[67c80000+2a00:mydll.HookedMBox #1:0]
```


# Inline hooking and using Detours

---

## Introduction

Instead of hijacking entries in the IAT, we can also hijack functions by inserting custom code at the beginning of the function, which will redirect the execution flow. For example, the original `MessageBoxA` function disassembly looks like the following:

![IDA Pro disassembly view showing the MessageBoxA function, detailing assembly instructions and logic flow for handling message box parameters](images/module-313-032.png)

Now, to redirect the execution flow, we can insert a combination of `MOV` and `JMP` assembly instructions (there are many other combinations), where the `MOV` instruction is used to move the hijacking function address into a register, and the `JMP` instruction is used to transfer execution to the register, which stores the previously moved hijacking function address.

![IDA Pro disassembly view showing the MessageBoxA function with assembly instructions, highlighting a move and jump operation to a specific address](images/module-313-031.png)

This method is far more flexible than IAT hijacking, but it requires more precision in implementation to avoid breaking something. It is also a good idea to store the original `MessageBoxA` code somewhere, which was overwritten with the hook, as we can use it later to restore the original function and call it, ensuring the execution flow remains the same.

---

### Understanding Inline Hooking

The `main` function looks the same as in the IAT Hooking example from the previous section, where it makes two `MessageBoxA()` calls and registers the hook using the `RegisterHook()` function before the second `MessageBoxA()` call.

```c
int main() {
    MessageBoxA(NULL, "Hello!", "Hello!", MB_OK);
    RegisterHook();
    MessageBoxA(NULL, "Hello!", "Hello!", MB_OK);    
    return 0;
}
```

Initially, the `RegisterHook` function obtains a handle to `User32.dll` using the [LoadLibraryA()](https://learn.microsoft.com/en-us/windows/win32/api/libloaderapi/nf-libloaderapi-loadlibrarya) call and locates the `MessageBoxA()` function address using [GetProcAddress()](https://learn.microsoft.com/en-us/windows/win32/api/libloaderapi/nf-libloaderapi-getprocaddress).

```c
void RegisterHook() {
    HMODULE User32dll = LoadLibraryA("user32.dll");
    pMessageBoxA = (DWORD64)GetProcAddress(User32dll, "MessageBoxA");
    PVOID ptr = (PVOID *)hooking_function;
    printf("[+] Hooking function ptr:0x%p\n", ptr);
    memcpy(&MOV[2], &ptr, 8);
```

Then, `RegisterHook()` stores the pointer to the `hooking_function` in the variable `ptr`, which is later inserted into the `MOV array` using the `memcpy()` function. The `MOV` and `JMP_RAX` byte arrays represent the `MOV` and `JMP` instructions, which will later be inserted into the function.

```c
BYTE MOV[10] = { 0x48, 0xB8, 0x0, 0x0, 0x0, 0x0, 0x0, 0x0, 0x0, 0x0 };  // __asm { MOV rax, Address_8Bytes }
BYTE JMP_RAX[2] = { 0xFF, 0xE0 };                                       // __asm { JMP rax }
```

Afterward, `RegisterHook()` saves the original `MessageBoxA()` function code, which will be overwritten, into a temporary buffer called `TempBuffer`.

```c
memcpy(TempBuffer, (LPVOID)pMessageBoxA, TempBufferLen);
printf("[+] Original MessageBoxA:\n");

for (int i = 0; i < TempBufferLen; i++)
{
    printf("%02X",((BYTE *)pMessageBoxA)[i]);
}
printf("\n");
```

Finally, `RegisterHook` uses the `VirtualProtect` call to change the `MessageBoxA` function code memory permissions to `PAGE_EXECUTE_READWRITE`, inserts the `MOV` and `JMP_RAX` instructions, and then restores the original `MessageBoxA` function code memory permissions.

```c
DWORD oldProtect;
VirtualProtect((LPVOID)pMessageBoxA, TempBufferLen, PAGE_EXECUTE_READWRITE, &oldProtect);
memcpy((LPVOID)pMessageBoxA, MOV, sizeof(MOV));
memcpy((LPVOID)(pMessageBoxA + sizeof(MOV)), JMP_RAX, sizeof(JMP_RAX));
VirtualProtect((LPVOID)pMessageBoxA, TempBufferLen, oldProtect, &oldProtect);
printf("[+] Patched MessageBoxA:\n");
```

As with IAT hijacking, the `hooking_function` uses the same set of arguments and overwrites the `lpText` and `lpCaption` values. Additionally, `hooking_function()` restores the original `MessageBoxA()` function from the temporary buffer using the [WriteProcessMemory()](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-writeprocessmemory) call. Once the original `MessageBoxA()` is executed, `hooking_function` sets the hook back using the `RegisterHook()` function.

```c
int __stdcall hooking_function(HWND hWnd, LPCSTR lpText, LPCSTR lpCaption, UINT uType)
{

    WriteProcessMemory(GetCurrentProcess(), (LPVOID)pMessageBoxA, TempBuffer, 13, NULL);
    int result = MessageBoxA(NULL, "Hooked!", "Hooked!", uType);
    RegisterHook();
    return result;
}
```

### Source Code for Inline hooking

Here's the full source code example, which inserts a hook into the `MessageBoxA` function. 

```c
#include <Windows.h>
#include <stdio.h>

BYTE MOV[10] = { 0x48, 0xB8, 0x0, 0x0, 0x0, 0x0, 0x0, 0x0, 0x0, 0x0 };  // __asm { MOV rax, Address_8Bytes }
BYTE JMP_RAX[2] = { 0xFF, 0xE0 };                                       // __asm { JMP rax }
#define TempBufferLen 12
BYTE TempBuffer[TempBufferLen];
DWORD64 pMessageBoxA;

void RegisterHook();

int __stdcall hooking_function(HWND hWnd, LPCSTR lpText, LPCSTR lpCaption, UINT uType)
{

    WriteProcessMemory(GetCurrentProcess(), (LPVOID)pMessageBoxA, TempBuffer, 13, NULL);
    int result = MessageBoxA(NULL, "Hooked!", "Hooked!", uType);
    RegisterHook();
    return result;
}


void RegisterHook() {
    HMODULE User32dll = LoadLibraryA("user32.dll");
    pMessageBoxA = (DWORD64)GetProcAddress(User32dll, "MessageBoxA");
    PVOID ptr = (PVOID *)hooking_function;
    printf("[+] Hooking function ptr:0x%p\n", ptr);
    memcpy(&MOV[2], &ptr, 8);
    printf("[+] MOV Buffer:\n");
    for (int i = 0; i < TempBufferLen; i++)

    {
        printf("%02X", MOV[i]);
    }

    printf("\n");
    memcpy(TempBuffer, (LPVOID)pMessageBoxA, TempBufferLen);
    printf("[+] Original MessageBoxA:\n");

    for (int i = 0; i < TempBufferLen; i++)
    {
        printf("%02X",((BYTE *)pMessageBoxA)[i]);
    }
    printf("\n");

    DWORD oldProtect;
    VirtualProtect((LPVOID)pMessageBoxA, TempBufferLen, PAGE_EXECUTE_READWRITE, &oldProtect);
    memcpy((LPVOID)pMessageBoxA, MOV, sizeof(MOV));
    memcpy((LPVOID)(pMessageBoxA + sizeof(MOV)), JMP_RAX, sizeof(JMP_RAX));
    VirtualProtect((LPVOID)pMessageBoxA, TempBufferLen, oldProtect, &oldProtect);
    printf("[+] Patched MessageBoxA:\n");

    for (int i = 0; i < TempBufferLen; i++)
    {
        printf("%02X",((BYTE *)pMessageBoxA)[i]);
    }

    printf("\n");
}


int main() {
    MessageBoxA(NULL, "Hello!", "Hello!", MB_OK);
    RegisterHook();
    MessageBoxA(NULL, "Hello!", "Hello!", MB_OK);    
    return 0;
}
```

The code example can be compiled with the following command. Please note that it is already compiled on the target (VM).

```shell
C:\> x86_64-w64-mingw32-gcc "C:\Users\Administrator\Desktop\Code Examples\InlineAPIHooking.c" -o InlineAPIHooking.exe -s
```

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following path:</u>

- **Inline Hooking sample**: `"C:\Users\Administrator\Desktop\Code Examples\InlineAPIHooking.exe"`

---

### Execute the Inline Hooking Code

Let's open a Command Prompt terminal, and navigate to the `C:\Users\Administrator\Desktop\Code Examples\` directory, and execute the compiled sample.

```shell
C:\> cd "C:\Users\Administrator\Desktop\Code Examples\"
C:\Users\Administrator\Desktop\Code Examples> .\InlineAPIHooking.exe
```

Executing the compiled code example, we should see the execution of the first `MessageBoxA` function.

![Command prompt running InlineAPIHooking.exe, displaying a message box with the text "Hello!" and an OK button](images/module-313-035.png)

Continue by clicking "`OK`," and we should see the execution of the second `MessageBoxA` call, which was hijacked and now shows the "`Hooked!`" message instead. In the console, we should also see debug prints for the address of the hooking function, the `MOV` buffer where we can notice the address of the hooking function written backward because of the little-endian format, and the original and patched versions of the `MessageBoxA` function.

![Command prompt running InlineAPIHooking.exe, displaying a message box with the text "Hooked!" and an OK button](images/module-313-034.png)


If we perform a scan using `PE-sieve`, we can see that it is detected.

![Command prompt running InlineAPIHooking.exe, showing a message box with "Hooked!" and a scan report from PE-Sieve indicating an inline hook found, with dumped files listed](images/module-313-033.png)

`PE-sieve` contains a list of detected hooks and patches in a file with a .tag extension. `PE-Bear` can load the tag file by clicking the star icon.

This is the format of the tag file. 

```
{RVA};{comment}
```

This format is used by PE-sieve to represent offsets in the PE file where the hooks are discovered. If any patches are detected by PE-sieve, the modified PE file will be dumped along with the accompanying TAG file, such as the `user32.dll` file in this case.

![PE-Bear Hex editor view showing the loading of a tag file with RVA 7df8c, highlighting the process of analyzing a DLL file](images/module-313-037.png)


---


## Using Detours

While API inline hooking may look very simple at first glance, some edge cases still should be addressed. Such edge cases raise the following questions: how to properly handle multiple hooks for different functions, or what to do if a process has multiple threads using the same function. To overcome these challenges, we can use [Detours](https://github.com/microsoft/Detours). `Detours` is a library for monitoring and instrumentation of API calls on Windows, which allows the installation of inline hooks and supports many other features, while hiding all complications behind easy-to-use API calls.

First, we need to compile the `Detours` library. We clone the repository, navigate to the `src` folder, and run the `nmake` command (which is included with Visual Studio).

Please note that the target (VM) already has the compiled files present in the following location:


- `C:\Users\Administrator\Desktop\Code Examples\detours.h`
- `C:\Users\Administrator\Desktop\Code Examples\detours.lib`


![Command prompt showing the output of running nmake in the Detours source directory, compiling various C++ files and generating libraries](images/module-313-036.png)

To use the Detours library, we need to include the `..\include\detours.h` header file and the `..\lib.X64\detours.lib` library file in our project as follows:

```c
#include "detours.h"

#pragma comment (lib, "detours.lib")
```

This is very similar to the examples we used for IAT Hooking and Inline Hooking, where we have the main function that calls `MessageBoxA` two times and sets the hook before the second `MessageBoxA` call.

```c
int main() {
    MessageBoxA(NULL, "Hello!", "Hello!", MB_OK);
    DetourTransactionBegin();
    DetourUpdateThread(GetCurrentThread());
    DetourAttach(&(PVOID)pMessageBoxA, hooking_function);
    DetourTransactionCommit();

    MessageBoxA(NULL, "Hello!", "Hello!", MB_OK);    
    return 0;
}
```

The hooking function has the same set of arguments as the original `MessageBoxA`, and the pointer to the `MessageBoxA` function is stored in the variable `pMessageBoxA`. These are all prerequisites needed to use Detours.

```c
int (WINAPI* pMessageBoxA)(HWND hWnd, LPCSTR lpText, LPCSTR lpCaption, UINT uType) = MessageBoxA;

int hooking_function(HWND hWnd, LPCSTR lpText, LPCSTR lpCaption, UINT uType)
{
    return pMessageBoxA(NULL, "Hooked!", "Hooked!", uType);
}
```

Interception of the target function is enabled by invoking `DetourAttach` within a detour transaction, where the detour transaction is marked by calls to `DetourTransactionBegin()` and `DetourTransactionCommit()`. The `DetourUpdateThread` API enlists threads in the transaction so that their instruction pointers are appropriately updated when the transaction commits. 

```c
    DetourTransactionBegin();
    DetourUpdateThread(GetCurrentThread());
    DetourAttach(&(PVOID)pMessageBoxA, hooking_function);
    DetourTransactionCommit();
```

The `DetourAttach` API takes the following two arguments: 
- The address of the target pointer.
- The pointer to the detour function.

The `DetourAttach` API allocates and prepares a trampoline for calling the target function. The trampoline consists of the instructions removed from the target function and an unconditional branch to the remainder of the target function. When the detour transaction commits, the target function and trampoline are rewritten, and the target pointer is updated to point to the trampoline function. Once a target function has been detoured, any call to the target function will be rerouted through the detour function.

![Diagram illustrating the process of inline hooking with a trampoline function, showing the original MessageBoxA function, the addition of a trampoline jump, and the trampoline function restoring and redirecting execution](images/module-313-038.png)

Thanks to its easy-to-use API, trampolines, and other features, the Detours library is highly convenient for monitoring and instrumenting API calls.

### Source code for Detours Example

Here is the full example code that uses Detours to set a hook for the `MessageBoxA` API call.

```c
#include <Windows.h>
#include "detours.h"

#pragma comment (lib, "user32.lib")
#pragma comment (lib, "detours.lib")


int (WINAPI* pMessageBoxA)(HWND hWnd, LPCSTR lpText, LPCSTR lpCaption, UINT uType) = MessageBoxA;

int hooking_function(HWND hWnd, LPCSTR lpText, LPCSTR lpCaption, UINT uType)
{
    return pMessageBoxA(NULL, "Hooked!", "Hooked!", uType);
}


int main() {
    MessageBoxA(NULL, "Hello!", "Hello!", MB_OK);
    DetourTransactionBegin();
    DetourUpdateThread(GetCurrentThread());
    DetourAttach(&(PVOID)pMessageBoxA, hooking_function);
    DetourTransactionCommit();

    MessageBoxA(NULL, "Hello!", "Hello!", MB_OK);    
    return 0;
}

```


<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note: The compiled sample is stored at the path <code>C:\Users\Administrator\Desktop\Code Examples\detours_example.exe</code>.</p>
    </div>
</div>


---

### Demo of Detours 

Running the compiled executable, we should see the first `MessageBoxA` call execute with the "`Hello`" message.

```shell
C:\> "C:\Users\Administrator\Desktop\Code Examples\detours_example.exe"
```

![Command prompt running detours_example.exe, displaying a message box with the text "Hello!" and an OK button](images/module-313-041.png)

We click "`OK`" to continue. The call to the target function is now rerouted through the detour function, which should show the "`Hooked!`" message instead. 

![Command prompt running detours_example.exe, displaying a message box with the text "Hooked!" and an OK button](images/module-313-040.png)

When we scan this process using PE-sieve, it is detected.

![Command prompt running detours_example.exe, showing a message box with "Hooked!" and a scan report indicating one hook found, with dumped files in the directory](images/module-313-039.png)


# API Calls in Token Theft Attacks (T1134)

---

## Introduction to API Calls Detection

When it comes to abusing Windows API calls to steal `SYSTEM`-privileged process access tokens, there are two main attack vectors:

- Duplicating access tokens from a `SYSTEM` process using the [DuplicateTokenEx](https://learn.microsoft.com/en-us/windows/win32/api/securitybaseapi/nf-securitybaseapi-duplicatetokenex) call, and then impersonating it using either the [ImpersonateLoggedOnUser](https://learn.microsoft.com/en-us/windows/win32/api/securitybaseapi/nf-securitybaseapi-impersonateloggedonuser) or the [SetThreadToken](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-setthreadtoken) calls.
- Duplicating access tokens from a `SYSTEM` process using the `DuplicateTokenEx` call, and then using it to create a new process with [CreateProcessWithTokenW](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-createprocesswithtokenw) or [CreateProcessAsUserW](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createprocessasuserw).

![Table describing detection methods for OS API execution, highlighting the use of custom software to monitor API calls and distinguish between benign and malicious behavior](images/module-313-042.png)

---

Now we'll discuss two attack vectors and create an EDR hooking DLL to detect them. Let's take a look at the first attack vector and investigate all related API calls. 

## Token Impersonation/Theft API calls (T1134.001)

Token impersonation is the ability of a thread to execute in a security context that is different from the context of the process that owns the thread. This technique allows a thread to switch to a different security context. Impersonation tokens are local copies of a token applied to threads, while primary tokens are associated with processes.

The `DuplicateTokenEx` function creates a new access token that duplicates an existing token and can create either a primary token or an impersonation token. `DuplicateTokenEx` has the following [syntax](https://learn.microsoft.com/en-us/windows/win32/api/securitybaseapi/nf-securitybaseapi-duplicatetokenex).

```c
BOOL DuplicateTokenEx(
  [in]           HANDLE                       hExistingToken,
  [in]           DWORD                        dwDesiredAccess,
  [in, optional] LPSECURITY_ATTRIBUTES        lpTokenAttributes,
  [in]           SECURITY_IMPERSONATION_LEVEL ImpersonationLevel,
  [in]           TOKEN_TYPE                   TokenType,
  [out]          PHANDLE                      phNewToken
);
```

`DuplicateTokenEx` is implemented in `Kernelbase.dll`. First, `DuplicateTokenEx` checks the `lpTokenAttributes` to set the `lpSecurityDescriptor` value, configures the `ObjectAttributes`, and makes an `NtDuplicateToken` call.

![IDA code snippet showing the use of NtDuplicateToken with security attributes and object attributes setup for token duplication](images/module-313-043.png)

On its own, `DuplicateTokenEx` contains only information about handles for existing and newly created tokens, which isn’t enough to investigate privilege escalation attacks. However, we can also monitor [OpenProcessToken](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-openprocesstoken) execution, which opens the access token handle associated with a process and is a preceding call to `DuplicateTokenEx`. The [OpenProcessToken](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-openprocesstoken) function contains information about `ProcessHandle`, which we can use to get information about the target process and correlate it with `DuplicateTokenEx` to determine if a duplicated token is originating from a privileged process.


```c
BOOL OpenProcessToken(
  [in]  HANDLE  ProcessHandle,
  [in]  DWORD   DesiredAccess,
  [out] PHANDLE TokenHandle
);
```

The `OpenProcessToken` function is also implemented in `Kernelbase.dll` and simply makes a call to `NtOpenProcessToken`.

![IDA code snippet showing the OpenProcessToken function, which uses NtOpenProcessToken to obtain a token handle with specified access rights, and handles errors with BaseSetLastNTError](images/module-313-044.png)

Once the duplicated access token has been obtained from the privileged process, it can be used for impersonating using the `ImpersonateLoggedOnUser` or `SetThreadToken` calls. The `ImpersonateLoggedOnUser` function allows the calling thread to impersonate the security context of a user, which is represented by a token.


```c
BOOL ImpersonateLoggedOnUser(
  [in] HANDLE hToken
);
```

The `ImpersonateLoggedOnUser` function is implemented in `Kernelbase.dll`. Initially, `ImpersonateLoggedOnUser` checks if the provided token is a primary token; if that is the case, it creates an impersonation token using the `NtDuplicateToken` call.

![IDA Code snippet showing the ImpersonateLoggedOnUser function, utilizing NtQueryInformationToken and NtDuplicateToken to manage token information and impersonation](images/module-313-046.png)

Then, `ImpersonateLoggedOnUser` calls the `NtSetInformationThread` function to impersonate security, where the `ThreadInformation` argument is the handle to the impersonation token.

![IDA Code snippet showing the use of NtSetInformationThread to set thread impersonation token information, with error handling using NtClose](images/module-313-045.png)

Alternatively, the `SetThreadToken` function can be used to assign an impersonation token to a thread.


```c
BOOL SetThreadToken(
  [in, optional] PHANDLE Thread,
  [in, optional] HANDLE  Token
);
```

The `SetThreadToken` function is implemented in `Kernelbase.dll`. `SetThreadToken` checks if a `Thread handle` was provided; if not, it sets it to the calling thread, and finally calls the `NtSetInformationThread`.

![IDA Code snippet showing the SetThreadToken function, which uses NtSetInformationThread to set a thread's impersonation token, with conditional logic for handling thread input](images/module-313-047.png)

---

## Create Process with Token (T1134.002)

---

In the second attack scenario, it is possible to use the [CreateProcessWithTokenW](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-createprocesswithtokenw) or [CreateProcessAsUserW](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createprocessasuserw) calls to create a new process using a duplicated token. The `CreateProcessWithTokenW` function creates a new process and its primary thread using the security context of the specified primary token.


```cpp
BOOL CreateProcessWithTokenW(
  [in]                HANDLE                hToken,
  [in]                DWORD                 dwLogonFlags,
  [in, optional]      LPCWSTR               lpApplicationName,
  [in, out, optional] LPWSTR                lpCommandLine,
  [in]                DWORD                 dwCreationFlags,
  [in, optional]      LPVOID                lpEnvironment,
  [in, optional]      LPCWSTR               lpCurrentDirectory,
  [in]                LPSTARTUPINFOW        lpStartupInfo,
  [out]               LPPROCESS_INFORMATION lpProcessInformation
);
```

`CreateProcessWithTokenW` is implemented in `Advapi32.dll` and is a simple wrapper for the `CreateProcessWithLogonCommonW` function.

![apimon](images/module-313-060.png)

`CreateProcessWithLogonCommonW` verifies the input parameters and executes the internal function `c_SeclCreateProcessWithLogonW` (at offset `CreateProcessWithLogonCommonW+0x548`).

![apimon](images/module-313-059.png)

The function `c_SeclCreateProcessWithLogonW` is responsible for making the local RPC call to the `SECLOGON` service using `NdrClientCall3`, where the RPC information is stored as `pProxyInfo`, and the procedure number is `0`.

![apimon](images/module-313-058.png)

To identify the RPC interface, we will follow the `pProxyInfo` `MIDL_STUBLESS_PROXY_INFO` structure.

![apimon](images/module-313-057.png)

The `MIDL_STUBLESS_PROXY_INFO` structure contains a reference to the MIDL-generated `pStubDesc` structure, which contains information about the interface stub related to RPC calls between the client and server.

![apimon](images/module-313-056.png)

Now, we will follow `RpcInterfaceInformation` and apply the `RPC_CLIENT_INTERFACE` structure to get the `InterfaceId`, which in our case, corresponds to `12B81E99-F207-4A4C-85D3-77B42F76FD14` (`SECLOGON`).

![apimon](images/module-313-055.png)

The RPC server is implemented in `seclogon.dll` and runs as part of the NetSvcs service (`svchost.exe -k netsvcs -p`). RPC is initialized in the `SeclStartRpcServer` function using the [RpcServerRegisterIfEx](https://learn.microsoft.com/en-us/windows/win32/api/rpcdce/nf-rpcdce-rpcserverregisterifex) call.

![apimon](images/module-313-054.png)

`RpcServerRegisterIfEx`'s first argument points to the MIDL-generated interface structure (`RPC_SERVER_INTERFACE`). Once we apply the structure, we will notice that the `InterfaceId` corresponds to the `InterfaceId` used to make an `NdrClientCall3` call.

![apimon](images/module-313-053.png)

The `RPC_SERVER_INTERFACE` also has a reference to the `InterpreterInfo` `MIDL_SERVER_INFO` structure, which has reference to the `DispatchTable` at offset `off_1800052A0`.

![apimon](images/module-313-052.png)

The `DispatchTable` contains only one function: `SeclCreateProcessWithLogonW`, which will handle our RPC call.

![apimon](images/module-313-051.png)

`SeclCreateProcessWithLogonW` converts the input SLI information into secondary logon information and executes the internal function `SlrCreateProcessWithLogon`.

![apimon](images/module-313-050.png)

To actually create a new process, `SlrCreateProcessWithLogon` executes the `CreateProcessAsUserW` function (at offset `SlrCreateProcessWithLogon+0x72B`).

![apimon](images/module-313-049.png)

The `CreateProcessAsUser` API call is implemented in `kernelbase.dll` as it is a wrapper for the `CreateProcessInternalW` function. As we have already discussed, `CreateProcessInternalW` plays a crucial role in the process creation, so it can be a great place to set the hook.

![apimon](images/module-313-048.png)

In the next section, we'll configure hooks for the functions to monitor process access token duplication and impersonation.


# Hooking DLL to Detect Access Tokens Attacks

---

To summarize, we need to configure hooking for the following NT functions to be able to monitor process access token duplication and impersonation. We'll then compile and save that hooking DLL as `edr.dll`. 

![Diagram showing the relationship between Windows API functions and their corresponding NT functions, including OpenProcessToken to NtOpenProcessToken and DuplicateTokenEx to NtDuplicateToken](images/module-313-061.png)

First, we need to create pointers that will contain the addresses of the target functions and add their call signatures.

```c
NTSTATUS (WINAPI *pNtOpenProcessToken)(HANDLE, ACCESS_MASK, PHANDLE);
NTSTATUS (WINAPI *pNtDuplicateToken)(HANDLE, ACCESS_MASK, POBJECT_ATTRIBUTES, SECURITY_IMPERSONATION_LEVEL, TOKEN_TYPE, PHANDLE);
NTSTATUS (WINAPI *pNtSetInformationThread)(HANDLE, THREADINFOCLASS, PVOID, ULONG);
BOOL (WINAPI *pCreateProcessInternalW)(HANDLE, LPCWSTR, LPWSTR, LPSECURITY_ATTRIBUTES, LPSECURITY_ATTRIBUTES, BOOL, DWORD, LPVOID, LPCWSTR, LPSTARTUPINFOW, LPPROCESS_INFORMATION, DWORD);
```

Then, we will use the `DetourFindFunction` function to locate the address of the target function and store it in the previously created pointer. For example, the address of `ntdll`'s `NtOpenProcessToken` function will be stored in the `pNtOpenProcessToken` pointer. Afterward, we use `DetourAttach` to create the trampoline for the target function using the hooking function `NtOpenProcessTokenHooking`.

```c
    pNtOpenProcessToken = DetourFindFunction("C:\\Windows\\system32\\ntdll.dll","NtOpenProcessToken");
    error = DetourAttach((PVOID *)&pNtOpenProcessToken, NtOpenProcessTokenHooking);
    if ( error != NO_ERROR ) {
        sprintf(EventData, "Failed to attach NtOpenProcessToken Detour hook function; error: %d\n", error);
        WriteLogFile(EventData);
    }

    if (!IsProcessInBlacklist(NtDuplicateTokenBlacklist, NtDuplicateTokenBlacklistSize)) {
        pNtDuplicateToken = DetourFindFunction("C:\\Windows\\system32\\ntdll.dll","NtDuplicateToken");
        error = DetourAttach((PVOID *)&pNtDuplicateToken, NtDuplicateTokenHooking);
        if ( error != NO_ERROR ) {
            sprintf(EventData, "Failed to attach NtDuplicateToken Detour hook function; error: %d\n", error);
            WriteLogFile(EventData);
        }
    }

    pNtSetInformationThread = DetourFindFunction("C:\\Windows\\system32\\ntdll.dll","NtSetInformationThread");
    error = DetourAttach((PVOID *)&pNtSetInformationThread, NtSetInformationThreadHooking);
    if ( error != NO_ERROR ) {
        sprintf(EventData, "Failed to attach NtSetInformationThread Detour hook function; error: %d\n", error);
        WriteLogFile(EventData);
    }
```


The `NtOpenProcessTokenHooking` function is used to get more context about the target process and associate it with a returned access token. First, `NtOpenProcessTokenHooking` makes a call to the original `NtOpenProcessToken` function and also checks if the process handle points to the current process. This check is needed not only because we are interested in remote access tokens, but also to avoid deadlocks when we extract associated user information using the `LookupAccountSid` function (which triggers recursion due to an internal call to `NtOpenProcessToken`).

Then, `NtOpenProcessTokenHooking` collects information about the target process using [GetProcessId](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-getprocessid) and uses `GetHandleAddress` to obtain the address of the object associated with the output access token handle. `NtOpenProcessTokenHooking` also extracts information about users associated with the current and target process using the `GetUserFromProcess` function.

```c
    DWORD TargetProcessId = GetProcessId(ProcessHandle);
    PVOID TokenAddr = GetHandleAddress(GetCurrentProcessId(), (USHORT)*TokenHandle);
    
    GetUserFromProcess(NULL, CurrentUser, dwCurrentUserSize, CurrentUserDomain, dwCurrentUserDomainSize);

    if (GetUserFromProcess(ProcessHandle, TargetUserName, dwTargetUserNameSize, TargetUserDomain, dwTargetUserDomainSize)) {
        sprintf(EventData, "Function:NtOpenProcessToken\tCurrentUser:%s\\%s\tTargetProcessId:%d\tTokenAddr:0x%p\tTargetUser:%s\\%s\n", CurrentUserDomain, CurrentUser, TargetProcessId, TokenAddr, TargetUserDomain, TargetUserName);
    }
    else {
        sprintf(EventData, "Function:NtOpenProcessToken\tTargetProcessId:%d\n", TargetProcessId);
    }
    WriteLogFile(EventData);
    return status;
}
```

`GetUserFromProcess` makes another call to the original `NtOpenProcessToken` function using either the current or target process handle and queries the `TOKEN_QUERY` permissions. Afterward, `NtOpenProcessTokenHooking` uses `GetTokenInformation` to get the `TokenUser` information size, allocates a heap buffer, and uses another `GetTokenInformation` call to retrieve and store the access token's user information in the allocated heap buffer. Because user information is stored as a security identifier (SID), we need to execute the [LookupAccountSid](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-lookupaccountsida) function to retrieve the name of the account and domain for the SID value.

```c
BOOL GetUserFromProcess(HANDLE hProcess, CHAR * Username, DWORD UsernameSize, CHAR * Domain, DWORD DomainSize) {
    HANDLE hToken = NULL;
    PTOKEN_USER pTokenUser = NULL;
    DWORD dwSize;
    SID_NAME_USE SidType;
    BOOL result = FALSE;

    if ( hProcess ) {
        pNtOpenProcessToken(hProcess, TOKEN_QUERY, &hToken);
    }
    else {
        pNtOpenProcessToken(GetCurrentProcess(), TOKEN_QUERY, &hToken);
    }

    if ( !GetTokenInformation(hToken, TokenUser, pTokenUser, 0, &dwSize) && GetLastError() != ERROR_INSUFFICIENT_BUFFER ) {
        CloseHandle(&hToken);
        return FALSE;
    }

    pTokenUser = (PTOKEN_USER)HeapAlloc(GetProcessHeap(), HEAP_ZERO_MEMORY, dwSize);
    if ( !GetTokenInformation(hToken, TokenUser, pTokenUser, dwSize, &dwSize) ) {
        HeapFree(GetProcessHeap(), HEAP_ZERO_MEMORY, pTokenUser);
        CloseHandle(hToken);
        return FALSE;
    }
    if ( LookupAccountSid(NULL, pTokenUser->User.Sid, Username, &UsernameSize, Domain, &DomainSize, &SidType) ) {
        result = TRUE;
    }
    HeapFree(GetProcessHeap(), HEAP_ZERO_MEMORY, pTokenUser);
    CloseHandle(hToken);
    return result;
}
```

Once `NtOpenProcessTokenHooking` collects all the information, it executes the corresponding `sprintf` function to create a logging data entry and passes it to the `WriteLogFile` function. The `WriteLogFile` function appends to the logging string the information about the current time and current process, and opens a file handle to the logging file (specified by the `LogFilePath` global variable) with read/write share mode, so multiple processes can write to the same file.

```c
void WriteLogFile(CHAR * Data) {
    FILE *fLogFilePath;
    OVERLAPPED overlapped = {0};
    DWORD bytesWritten;
    SYSTEMTIME time;
    CHAR eventDataString[1024];

    INT pid = GetProcessId(GetCurrentProcess());
    LPSTR cmd = GetCommandLine();
    GetSystemTime(&time);

    sprintf(eventDataString,"%02d/%02d/%04d  %02d:%02d:%02d\tCommandLine:%s\tProcessId:%d\t%s",
        time.wDay,
        time.wMonth,
        time.wYear, 
        time.wHour, 
        time.wMinute, 
        time.wSecond,
        cmd,
        pid,
        Data);

    HANDLE hFile = CreateFile( LogFilePath, GENERIC_WRITE, FILE_SHARE_READ | FILE_SHARE_WRITE, NULL, OPEN_ALWAYS, FILE_ATTRIBUTE_NORMAL, NULL);

    if (hFile == INVALID_HANDLE_VALUE) {
        return;
    }
```

The `WriteLogFile` function uses the `SetFilePointer` function to append new data to the end of the file. It uses a `LockFile`/`UnlockFile` combination to lock the byte region, ensuring that another process won’t overwrite the written data.

```c
    DWORD FileOffset = SetFilePointer(hFile, 0, NULL, FILE_END);
    DWORD LockedBytesOffset = 0;
    while (TRUE) {
        if (!LockFile(hFile, FileOffset + LockedBytesOffset, 0, (DWORD)strlen(eventDataString), 0)) {
            if (GetLastError() != ERROR_LOCK_VIOLATION) {
                CloseHandle(hFile);
                return;
            }
            LockedBytesOffset++;
        }
        else {
            SetFilePointer(hFile, LockedBytesOffset, NULL, FILE_END);
            break;
        }
    }
    WriteFile(hFile, eventDataString, (DWORD)strlen(eventDataString), &bytesWritten, NULL);
    UnlockFile(hFile, FileOffset + LockedBytesOffset, 0, (DWORD)strlen(eventDataString), 0);
    CloseHandle(hFile);
```

Let’s now take a look at the `NtDuplicateTokenHooking` and `NtSetInformationThreadHooking` functions, which are used to hook `NtDuplicateToken` and `NtSetInformationThread`, respectively. `NtDuplicateTokenHooking` makes a call to the original `NtDuplicateToken` function and uses the `GetHandleAddress` function to obtain the addresses of the original and duplicated access tokens. Then, `NtDuplicateTokenHooking` writes a logging data entry to the logging file.


```c
NTSTATUS NtDuplicateTokenHooking(HANDLE ExistingTokenHandle, ACCESS_MASK DesiredAccess, POBJECT_ATTRIBUTES ObjectAttributes, BOOLEAN EffectiveOnly, TOKEN_TYPE TokenType, PHANDLE NewTokenHandle) {
    NTSTATUS status = pNtDuplicateToken(ExistingTokenHandle, DesiredAccess, ObjectAttributes, EffectiveOnly, TokenType, NewTokenHandle);
    CHAR EventData[512];
    PVOID ExistingTokenAddr = GetHandleAddress(GetCurrentProcessId(), (USHORT)ExistingTokenHandle);
    PVOID NewTokenAddr = GetHandleAddress(GetCurrentProcessId(), (USHORT)*NewTokenHandle);
    sprintf(EventData, "Function:NtDuplicateToken\tSourceTokenAddr:0x%p\tDestinationTokenAddr:0x%p\tTokenType:%d\n", ExistingTokenAddr, NewTokenAddr, TokenType);
    WriteLogFile(EventData);
    return status;
}
```

`NtSetInformationThreadHooking` checks if `ThreadInformationClass` is `Impersonation (5)`, and then locates the address of the impersonation token using the `GetHandleAddress` function.

Then, if `NtSetInformationThreadHooking` is able to obtain an access token address, it writes a logging data entry into the file and finally executes the original `NtSetInformationThread` function.

```c
NTSTATUS NtSetInformationThreadHooking(HANDLE ThreadHandle, THREADINFOCLASS ThreadInformationClass, PVOID ThreadInformation, ULONG ThreadInformationLength) {
    if ( ThreadInformationClass == 5) {
        CHAR EventData[512];
        PVOID TokenAddr = GetHandleAddress(GetCurrentProcessId(), (USHORT)*(PHANDLE)ThreadInformation);
        if ( TokenAddr ) {
            sprintf(EventData, "Function:NtSetInformationThread\tThreadInformationClass:%d\tSourceTokenAddr:0x%p\n", ThreadInformationClass, TokenAddr);
            WriteLogFile(EventData);
        }
    }
    return pNtSetInformationThread(ThreadHandle, ThreadInformationClass, ThreadInformation, ThreadInformationLength);
}
```

To monitor process creation using the duplicated token, we need to configure hooking for the `CreateProcessInternalW` function.

![Diagram showing the process flow from CreateProcessWithTokenW in a calling process, through Seclogon and KernelBase, to CreateProcessInternalW in NetSvcs.](images/module-313-062.png)

To hook the `CreateProcessInternalW` function, we add another pointer with its call signature.

```c
NTSTATUS (WINAPI *pNtOpenProcessToken)(HANDLE, ACCESS_MASK, PHANDLE);
NTSTATUS (WINAPI *pNtDuplicateToken)(HANDLE, ACCESS_MASK, POBJECT_ATTRIBUTES, SECURITY_IMPERSONATION_LEVEL, TOKEN_TYPE, PHANDLE);
NTSTATUS (WINAPI *pNtSetInformationThread)(HANDLE, THREADINFOCLASS, PVOID, ULONG);
BOOL (WINAPI *pCreateProcessInternalW)(HANDLE, LPCWSTR, LPWSTR, LPSECURITY_ATTRIBUTES, LPSECURITY_ATTRIBUTES, BOOL, DWORD, LPVOID, LPCWSTR, LPSTARTUPINFOW, LPPROCESS_INFORMATION, DWORD);
```

We will need to locate the address of `CreateProcessInternalW` in `kernelbase.dll` and use it to create a trampoline with `DetourAttach` and a pointer to the `CreateProcessInternalWHooking` function.

```c
pCreateProcessInternalW = DetourFindFunction("C:\\Windows\\system32\\kernelbase.dll","CreateProcessInternalW");
error = DetourAttach((PVOID *)&pCreateProcessInternalW, CreateProcessInternalWHooking);
if ( error != NO_ERROR ) {
    sprintf(EventData, "Failed to attach CreateProcessInternalW Detour hook function; error: %d\n", error);
    WriteLogFile(EventData);
}
```


`CreateProcessInternalWHooking` calls the original `CreateProcessInternalW` function and checks if the access token argument was passed. If an access token was passed, `CreateProcessInternalWHooking` retrieves its address using the `GetHandleAddress` function and writes a logging data entry to the logging file, including the created process ID value.

```c
BOOL CreateProcessInternalWHooking(HANDLE hToken, LPCWSTR lpApplicationName, LPWSTR lpCommandLine, LPSECURITY_ATTRIBUTES lpProcessAttributes, LPSECURITY_ATTRIBUTES lpThreadAttributes, BOOL bInheritHandles, DWORD dwCreationFlags, LPVOID lpEnvironment, LPCWSTR lpCurrentDirectory, LPSTARTUPINFOW lpStartupInfo, LPPROCESS_INFORMATION lpProcessInformation, DWORD ZeroValue) {
  BOOL results = pCreateProcessInternalW(hToken, lpApplicationName, lpCommandLine, lpProcessAttributes, lpThreadAttributes, bInheritHandles, dwCreationFlags, lpEnvironment, lpCurrentDirectory, lpStartupInfo, lpProcessInformation, ZeroValue);
  if ( hToken ) {
    CHAR EventData[512];
    PVOID TokenAddr = GetHandleAddress(GetCurrentProcessId(), (USHORT)hToken);
    sprintf(EventData, "Function:CreateProcessInternalW\tTokenAddr:0x%p\tTargetProcessId:%d\n", TokenAddr, lpProcessInformation->dwProcessId);
    WriteLogFile(EventData);
  }
  return results;
}
```

Here's the complete source code for the hooking DLL.


## Source Code for Hooking DLL

<details><summary><code>Click here to view whole source code for the driver</code></summary>

```c
#include <Windows.h>
#include <stdio.h>
#include <time.h>
#include <winternl.h>
#include "detours.h"
#pragma comment (lib, "ntdll.lib")
#pragma comment (lib, "detours.lib")
#pragma comment(lib, "Advapi32.lib")


#define SystemHandleInformation 0x10
#define SystemHandleInformationSize 0x40000
#define STATUS_INFO_LENGTH_MISMATCH 0xC0000004

typedef struct _SYSTEM_HANDLE_TABLE_ENTRY_INFO
{
    USHORT UniqueProcessId;
    USHORT CreatorBackTraceIndex;
    UCHAR ObjectTypeIndex;
    UCHAR HandleAttributes;
    USHORT HandleValue;
    PVOID Object;
    ULONG GrantedAccess;
} SYSTEM_HANDLE_TABLE_ENTRY_INFO, *PSYSTEM_HANDLE_TABLE_ENTRY_INFO;

typedef struct _SYSTEM_HANDLE_INFORMATION
{
    ULONG NumberOfHandles;
    SYSTEM_HANDLE_TABLE_ENTRY_INFO Handles[1];
} SYSTEM_HANDLE_INFORMATION, *PSYSTEM_HANDLE_INFORMATION;

char * LogFilePath = "C:\\SimpleEDR\\log.txt";
void WriteLogFile(char * Data);
PVOID GetHandleAddress(int ProcessId, USHORT hObject);

NTSTATUS (WINAPI *pNtOpenProcessToken)(HANDLE, ACCESS_MASK, PHANDLE);
NTSTATUS (WINAPI *pNtDuplicateToken)(HANDLE, ACCESS_MASK, POBJECT_ATTRIBUTES, SECURITY_IMPERSONATION_LEVEL, TOKEN_TYPE, PHANDLE);
NTSTATUS (WINAPI *pNtSetInformationThread)(HANDLE, THREADINFOCLASS, PVOID, ULONG);
BOOL (WINAPI *pCreateProcessInternalW)(HANDLE, LPCWSTR, LPWSTR, LPSECURITY_ATTRIBUTES, LPSECURITY_ATTRIBUTES, BOOL, DWORD, LPVOID, LPCWSTR, LPSTARTUPINFOW, LPPROCESS_INFORMATION, DWORD);


BOOL GetUserFromProcess(HANDLE hProcess, CHAR * Username, DWORD UsernameSize, CHAR * Domain, DWORD DomainSize) {
    HANDLE hToken = NULL;
    PTOKEN_USER pTokenUser = NULL;
    DWORD dwSize;
    SID_NAME_USE SidType;
    BOOL result = FALSE;

    if ( hProcess ) {
        pNtOpenProcessToken(hProcess, TOKEN_QUERY, &hToken);
    }
    else {
        pNtOpenProcessToken(GetCurrentProcess(), TOKEN_QUERY, &hToken);
    }

    if ( !GetTokenInformation(hToken, TokenUser, pTokenUser, 0, &dwSize) && GetLastError() != ERROR_INSUFFICIENT_BUFFER ) {
        CloseHandle(&hToken);
        return FALSE;
    }

    pTokenUser = (PTOKEN_USER)HeapAlloc(GetProcessHeap(), HEAP_ZERO_MEMORY, dwSize);
    if ( !GetTokenInformation(hToken, TokenUser, pTokenUser, dwSize, &dwSize) ) {
        HeapFree(GetProcessHeap(), HEAP_ZERO_MEMORY, pTokenUser);
        CloseHandle(hToken);
        return FALSE;
    }
    if ( LookupAccountSid(NULL, pTokenUser->User.Sid, Username, &UsernameSize, Domain, &DomainSize, &SidType) ) {
        result = TRUE;
    }
    HeapFree(GetProcessHeap(), HEAP_ZERO_MEMORY, pTokenUser);
    CloseHandle(hToken);
    return result;
}

NTSTATUS NtOpenProcessTokenHooking(HANDLE ProcessHandle, ACCESS_MASK DesiredAccess, PHANDLE TokenHandle) {
    CHAR EventData[512];
    CHAR TargetUserName[256];
    DWORD dwTargetUserNameSize = sizeof(TargetUserName) / sizeof(CHAR);
    CHAR TargetUserDomain[256];
    DWORD dwTargetUserDomainSize = sizeof(TargetUserDomain) / sizeof(CHAR);
    CHAR CurrentUser[256];
    DWORD dwCurrentUserSize = sizeof(CurrentUser) / sizeof(CHAR);
    CHAR CurrentUserDomain[256];
    DWORD dwCurrentUserDomainSize = sizeof(CurrentUserDomain) / sizeof(CHAR);

    NTSTATUS status = pNtOpenProcessToken(ProcessHandle, DesiredAccess, TokenHandle);

    if ( ProcessHandle == (HANDLE)-1) {
        return status;
    }

    DWORD TargetProcessId = GetProcessId(ProcessHandle);
    PVOID TokenAddr = GetHandleAddress(GetCurrentProcessId(), (USHORT)*TokenHandle);
    
    GetUserFromProcess(NULL, CurrentUser, dwCurrentUserSize, CurrentUserDomain, dwCurrentUserDomainSize);

    if (GetUserFromProcess(ProcessHandle, TargetUserName, dwTargetUserNameSize, TargetUserDomain, dwTargetUserDomainSize)) {
        sprintf(EventData, "Function:NtOpenProcessToken\tCurrentUser:%s\\%s\tTargetProcessId:%d\tTokenAddr:0x%p\tTargetUser:%s\\%s\n", CurrentUserDomain, CurrentUser, TargetProcessId, TokenAddr, TargetUserDomain, TargetUserName);
    }
    else {
        sprintf(EventData, "Function:NtOpenProcessToken\tTargetProcessId:%d\n", TargetProcessId);
    }
    WriteLogFile(EventData);
    return status;
}

NTSTATUS NtDuplicateTokenHooking(HANDLE ExistingTokenHandle, ACCESS_MASK DesiredAccess, POBJECT_ATTRIBUTES ObjectAttributes, BOOLEAN EffectiveOnly, TOKEN_TYPE TokenType, PHANDLE NewTokenHandle) {
    NTSTATUS status = pNtDuplicateToken(ExistingTokenHandle, DesiredAccess, ObjectAttributes, EffectiveOnly, TokenType, NewTokenHandle);
    CHAR EventData[512];
    PVOID ExistingTokenAddr = GetHandleAddress(GetCurrentProcessId(), (USHORT)ExistingTokenHandle);
    PVOID NewTokenAddr = GetHandleAddress(GetCurrentProcessId(), (USHORT)*NewTokenHandle);
    sprintf(EventData, "Function:NtDuplicateToken\tSourceTokenAddr:0x%p\tDestinationTokenAddr:0x%p\tTokenType:%d\n", ExistingTokenAddr, NewTokenAddr, TokenType);
    WriteLogFile(EventData);
    return status;
}

NTSTATUS NtSetInformationThreadHooking(HANDLE ThreadHandle, THREADINFOCLASS ThreadInformationClass, PVOID ThreadInformation, ULONG ThreadInformationLength) {
    if ( ThreadInformationClass == 5) {
        CHAR EventData[512];
        PVOID TokenAddr = GetHandleAddress(GetCurrentProcessId(), (USHORT)*(PHANDLE)ThreadInformation);
        if ( TokenAddr ) {
            sprintf(EventData, "Function:NtSetInformationThread\tThreadInformationClass:%d\tSourceTokenAddr:0x%p\n", ThreadInformationClass, TokenAddr);
            WriteLogFile(EventData);
        }
    }
    return pNtSetInformationThread(ThreadHandle, ThreadInformationClass, ThreadInformation, ThreadInformationLength);
}

BOOL CreateProcessInternalWHooking(HANDLE hToken, LPCWSTR lpApplicationName, LPWSTR lpCommandLine, LPSECURITY_ATTRIBUTES lpProcessAttributes, LPSECURITY_ATTRIBUTES lpThreadAttributes, BOOL bInheritHandles, DWORD dwCreationFlags, LPVOID lpEnvironment, LPCWSTR lpCurrentDirectory, LPSTARTUPINFOW lpStartupInfo, LPPROCESS_INFORMATION lpProcessInformation, DWORD ZeroValue) {
  BOOL results = pCreateProcessInternalW(hToken, lpApplicationName, lpCommandLine, lpProcessAttributes, lpThreadAttributes, bInheritHandles, dwCreationFlags, lpEnvironment, lpCurrentDirectory, lpStartupInfo, lpProcessInformation, ZeroValue);
  if ( hToken ) {
    CHAR EventData[512];
    PVOID TokenAddr = GetHandleAddress(GetCurrentProcessId(), (USHORT)hToken);
    sprintf(EventData, "Function:CreateProcessInternalW\tTokenAddr:0x%p\tTargetProcessId:%d\n", TokenAddr, lpProcessInformation->dwProcessId);
    WriteLogFile(EventData);
  }
  return results;
}

PVOID GetHandleAddress(int ProcessId, USHORT hObject) {
    ULONG returnLenght = 0;
    ULONG bufferSize = SystemHandleInformationSize;    
    PSYSTEM_HANDLE_INFORMATION buffer = (PSYSTEM_HANDLE_INFORMATION)HeapAlloc(GetProcessHeap(), HEAP_ZERO_MEMORY, bufferSize);
    while ( NtQuerySystemInformation(SystemHandleInformation, buffer, bufferSize, &returnLenght) == STATUS_INFO_LENGTH_MISMATCH ) {
        HeapFree(GetProcessHeap(), HEAP_ZERO_MEMORY, buffer);
        bufferSize *= 2;
        if ( bufferSize > 256*1024*1024) {
            return 0; 
        }
        buffer = (PSYSTEM_HANDLE_INFORMATION)HeapAlloc(GetProcessHeap(), HEAP_ZERO_MEMORY, bufferSize);
    }
    for (int i = 0; i < buffer->NumberOfHandles; i++)
    {
        SYSTEM_HANDLE_TABLE_ENTRY_INFO handleInfo = buffer->Handles[i];
        if ( handleInfo.UniqueProcessId == ProcessId && handleInfo.HandleValue == hObject )
        {
            HeapFree(GetProcessHeap(), HEAP_ZERO_MEMORY, buffer);
            return handleInfo.Object;
        }
    }
    HeapFree(GetProcessHeap(), HEAP_ZERO_MEMORY, buffer);
    return 0;
}

void WriteLogFile(CHAR * Data) {
    FILE *fLogFilePath;
    OVERLAPPED overlapped = {0};
    DWORD bytesWritten;
    SYSTEMTIME time;
    CHAR eventDataString[1024];

    INT pid = GetProcessId(GetCurrentProcess());
    LPSTR cmd = GetCommandLine();
    GetSystemTime(&time);

    sprintf(eventDataString,"%02d/%02d/%04d  %02d:%02d:%02d\tCommandLine:%s\tProcessId:%d\t%s",
        time.wDay,
        time.wMonth,
        time.wYear, 
        time.wHour, 
        time.wMinute, 
        time.wSecond,
        cmd,
        pid,
        Data);

    HANDLE hFile = CreateFile( LogFilePath, GENERIC_WRITE, FILE_SHARE_READ | FILE_SHARE_WRITE, NULL, OPEN_ALWAYS, FILE_ATTRIBUTE_NORMAL, NULL);

    if (hFile == INVALID_HANDLE_VALUE) {
        return;
    }

    DWORD FileOffset = SetFilePointer(hFile, 0, NULL, FILE_END);
    DWORD LockedBytesOffset = 0;
    while (TRUE) {
        if (!LockFile(hFile, FileOffset + LockedBytesOffset, 0, (DWORD)strlen(eventDataString), 0)) {
            if (GetLastError() != ERROR_LOCK_VIOLATION) {
                CloseHandle(hFile);
                return;
            }
            LockedBytesOffset++;
        }
        else {
            SetFilePointer(hFile, LockedBytesOffset, NULL, FILE_END);
            break;
        }
    }
    WriteFile(hFile, eventDataString, (DWORD)strlen(eventDataString), &bytesWritten, NULL);
    UnlockFile(hFile, FileOffset + LockedBytesOffset, 0, (DWORD)strlen(eventDataString), 0);
    CloseHandle(hFile);
}

VOID GetCurrentProcessName(CHAR * ProcessName) {
    if (!GetModuleFileNameA(NULL, ProcessName, 256)) {
        return;
    }
    char *lastBackslash = strrchr(ProcessName, '\\');
    if (lastBackslash != NULL) {
        strcpy(ProcessName, lastBackslash + 1);
    }
}

BOOL IsProcessInBlacklist(CONST CHAR * FunctionProcessBlacklist[], INT FunctionProcessBlacklistSize) {
    CHAR ProcessName[256];
    GetCurrentProcessName(ProcessName);
    for(INT i = 0; i < FunctionProcessBlacklistSize; i++) {
        if (strcmp(ProcessName, FunctionProcessBlacklist[i]) == 0) {
            return TRUE;
        }
    }
    return FALSE;
}

void ConfigureDetour() {
    char EventData[512];
    DWORD error = NO_ERROR;
    CONST CHAR *NtDuplicateTokenBlacklist[] = { "mousocoreworker.exe" };
    INT NtDuplicateTokenBlacklistSize = sizeof(NtDuplicateTokenBlacklist) / sizeof(NtDuplicateTokenBlacklist[0]);

    error = DetourTransactionBegin();
    if ( error != NO_ERROR ) {
        sprintf(EventData, "Failed to begin Detour transaction; error: %d\n", error);
        WriteLogFile(EventData);
        return;
    }

    error = DetourUpdateThread(GetCurrentThread());
    if ( error != NO_ERROR ) {
        sprintf(EventData, "Failed to update thread for Detour transaction; error: %d\n", error);
        WriteLogFile(EventData);
        return;
    }

    pNtOpenProcessToken = DetourFindFunction("C:\\Windows\\system32\\ntdll.dll","NtOpenProcessToken");
    error = DetourAttach((PVOID *)&pNtOpenProcessToken, NtOpenProcessTokenHooking);
    if ( error != NO_ERROR ) {
        sprintf(EventData, "Failed to attach NtOpenProcessToken Detour hook function; error: %d\n", error);
        WriteLogFile(EventData);
    }

    if (!IsProcessInBlacklist(NtDuplicateTokenBlacklist, NtDuplicateTokenBlacklistSize)) {
        pNtDuplicateToken = DetourFindFunction("C:\\Windows\\system32\\ntdll.dll","NtDuplicateToken");
        error = DetourAttach((PVOID *)&pNtDuplicateToken, NtDuplicateTokenHooking);
        if ( error != NO_ERROR ) {
            sprintf(EventData, "Failed to attach NtDuplicateToken Detour hook function; error: %d\n", error);
            WriteLogFile(EventData);
        }
    }

    pNtSetInformationThread = DetourFindFunction("C:\\Windows\\system32\\ntdll.dll","NtSetInformationThread");
    error = DetourAttach((PVOID *)&pNtSetInformationThread, NtSetInformationThreadHooking);
    if ( error != NO_ERROR ) {
        sprintf(EventData, "Failed to attach NtSetInformationThread Detour hook function; error: %d\n", error);
        WriteLogFile(EventData);
    }

    pCreateProcessInternalW = DetourFindFunction("C:\\Windows\\system32\\kernelbase.dll","CreateProcessInternalW");
    error = DetourAttach((PVOID *)&pCreateProcessInternalW, CreateProcessInternalWHooking);
    if ( error != NO_ERROR ) {
        sprintf(EventData, "Failed to attach CreateProcessInternalW Detour hook function; error: %d\n", error);
        WriteLogFile(EventData);
    }

    error = DetourTransactionCommit();
    if ( error != NO_ERROR ) {
        sprintf(EventData, "Failed to commit Detour transaction; error: %d\n", error);
        WriteLogFile(EventData);
    }
}

BOOL WINAPI DllMain(HINSTANCE hinstDLL,  DWORD  fdwReason, LPVOID lpReserved) {
    switch (fdwReason)  {
    case DLL_PROCESS_ATTACH:
        ConfigureDetour();
        break;
    case DLL_PROCESS_DETACH:
    case DLL_THREAD_ATTACH:
    case DLL_THREAD_DETACH:
        break;
    }
    return TRUE;
}
```
</details>
<br>
  


<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">Note: We've placed the compiled DLL in the  <code>C:\SimpleEDR</code> folder, which is a hardcoded location for the hooking DLL and the log file.  The other files in this location include an EDR driver called <code>SimpleEDRDriver</code> and files related to the driver, which we'll develop in the next section. 
</p>
    </div>
</div>


![File explorer view showing the contents of the SimpleEDR directory, highlighting the edr.dll file among other application and system files.](images/module-313-063.png)
  
In the next section, we'll develop an example EDR driver and perform hooking to monitor for token attacks.


# EDR Kernel Driver and Hooking DLL

---

Once we have developed and compiled the hooking DLL, we need to find a way to load it into other processes. While we could use a combination of [VirtualAllocEx](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-virtualallocex)/[WriteProcessMemory](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-writeprocessmemory) and [CreateRemoteThread](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createremotethread) calls to execute the [LoadLibrary](https://learn.microsoft.com/en-us/windows/win32/api/libloaderapi/nf-libloaderapi-loadlibrarya) function in a remote process, we would still struggle with loading the DLL into newly created processes. A more reliable way is to utilize kernel callback routines. The [PsSetLoadImageNotifyRoutine](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/nf-ntddk-pssetloadimagenotifyroutine) routine registers a driver-supplied callback that is subsequently notified whenever an image (`DLL` or `EXE`) is loaded.

Let's quickly go through the most important parts of the code:

`DriverEntry` executes the `PsSetLoadImageNotifyRoutine` function to register the `pLoadImageNotifyRoutine` kernel callback routine for image load events.

```c
NTSTATUS DriverEntry(_In_ PDRIVER_OBJECT DriverObject, _In_ PUNICODE_STRING RegistryPath) {
    WDF_DRIVER_CONFIG config;
    WDF_DRIVER_CONFIG_INIT(&config, KmdfEvtDeviceAdd);
    config.EvtDriverUnload = DriverUnload;
    NTSTATUS status = WdfDriverCreate(DriverObject, RegistryPath, WDF_NO_OBJECT_ATTRIBUTES, &config, WDF_NO_HANDLE);
    DbgPrint("SimpleEDRDriverDriverEntry: Setting LoadImageNotifyRoutine\n");
    PsSetLoadImageNotifyRoutine(pLoadImageNotifyRoutine);
    return status;
}
```

The `pLoadImageNotifyRoutine` routine defines conditions for image load events: non-system, non-WOW64, non-protected processes (we will skip those for now), and the loaded DLL is `kernel32.dll`. `Kernel32.dll` is loaded after `ntdll.dll` and should be a safe option to know when to start the injection. If all conditions are met, then the `InjectDLL` function will be called.

```c
void pLoadImageNotifyRoutine(PUNICODE_STRING imageName, HANDLE pid, PIMAGE_INFO imageInfo) {
    PEPROCESS process = NULL;
    PUNICODE_STRING processName = NULL;
    UNICODE_STRING kernel32_ustr;
    if (pid != 0) {
        PsLookupProcessByProcessId(pid, &process);
        SeLocateProcessImageName(process, &processName);
        RtlInitUnicodeString(&kernel32_ustr, KERNEL32);
        if (!imageInfo->SystemModeImage &&
            !PsIsProtectedProcess(process) &&
            !PsGetProcessWow64Process(process) &&
            UnicodeStringEndswith(imageName, &kernel32_ustr)) {
            DbgPrint("%wZ (%d) loaded %wZ\n", processName, pid, imageName);
            InjectDLL(process);
        }
    }
}
```

Initially, InjectDLL switches context to the target process using the [KeStackAttachProcess](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-kestackattachprocess) call and then locates the `LdrLoadDll` function address in the target process using the `GetFunctionAddress` function.

```c
void InjectDLL(PEPROCESS Process) {
    PINJECTION_CONTEXT ctx = NULL;
    SIZE_T ctxSize = sizeof(INJECTION_CONTEXT);
    PVOID pUserApcCode = NULL;
    SIZE_T apcRoutineSize = UserApcRoutineSize();
    LdrLoadDll_t pLdrLoadDll;
    UNICODE_STRING ntdll_ustr;
    UNICODE_STRING dllpath_ustr;
    NTSTATUS status = STATUS_SUCCESS;

    DbgPrint("[+] InjectDLL execution\n");

    KAPC_STATE* apc_state = (KAPC_STATE*)ExAllocatePool(NonPagedPool, sizeof(KAPC_STATE));
    KeStackAttachProcess(Process, apc_state);
    PPEB peb = PsGetProcessPeb(PsGetCurrentProcess());
    RtlInitUnicodeString(&ntdll_ustr, NTDLL);
    pLdrLoadDll = (LdrLoadDll_t)(GetFunctionAddress(peb, &ntdll_ustr, "LdrLoadDll"));

    DbgPrint("[+] LdrLoadDll address %p\n", pLdrLoadDll);
```

`GetFunctionAddress` extracts the `InMemoryOrderModuleList` address from the Process Environment Block (`PEB`) and `LDR` structures, where `InMemoryOrderModuleList` is the head of a doubly-linked list that contains the loaded modules for the process. Then, `GetFunctionAddress` enumerates all loaded modules to find the address of `ntdll.dll` and parses the PE structure to locate the `IMAGE_EXPORT_DIRECTORY`. Finally, `GetFunctionAddress` uses the addresses of names, functions, and ordinals from `IMAGE_EXPORT_DIRECTORY` to locate the exported symbol address for `LdrLoadDll` (similar to how we enumerated the IAT).

```c
PVOID GetFunctionAddress(PPEB peb, PUNICODE_STRING ModuleName, char* SymbolName) {
    LDR_DATA_TABLE_ENTRY* ModuleListHead = (LDR_DATA_TABLE_ENTRY*)((char*)peb->Ldr->InLoadOrderModuleList.Flink);
    LDR_DATA_TABLE_ENTRY* CurrentEntry = ModuleListHead;
    do {
        if (RtlCompareUnicodeString(&CurrentEntry->BaseDllName, ModuleName, TRUE) == 0) {
            PIMAGE_DOS_HEADER dos_header = (PIMAGE_DOS_HEADER)CurrentEntry->DllBase;
            PIMAGE_NT_HEADERS64 nt_header = (PIMAGE_NT_HEADERS64)((PCHAR)CurrentEntry->DllBase + dos_header->e_lfanew);
            PIMAGE_OPTIONAL_HEADER64 optional_header = (PIMAGE_OPTIONAL_HEADER64)&nt_header->OptionalHeader;
            PIMAGE_DATA_DIRECTORY data_directory = &optional_header->DataDirectory[IMAGE_DIRECTORY_ENTRY_EXPORT];
            PIMAGE_EXPORT_DIRECTORY export_directory = (PIMAGE_EXPORT_DIRECTORY)((PCHAR)CurrentEntry->DllBase + data_directory->VirtualAddress);
            ULONG NumberOfFunctions = export_directory->NumberOfFunctions;
            ULONG NumberOfNames = export_directory->NumberOfNames;
            PULONG AddressOfFunctions = (PULONG)((PCHAR)CurrentEntry->DllBase + export_directory->AddressOfFunctions);
            PULONG AddressOfNames = (PULONG)((PCHAR)CurrentEntry->DllBase + export_directory->AddressOfNames);
            PSHORT AddressOfNameOrdinals = (PSHORT)((PCHAR)CurrentEntry->DllBase + export_directory->AddressOfNameOrdinals);

            for (ULONG i = 0; i < NumberOfFunctions; i++) {
                ULONG ordianl = AddressOfNameOrdinals[i];
                if (i >= NumberOfNames || ordianl >= NumberOfFunctions) {
                    return NULL;
                }
                PCHAR FunctionName = (PCHAR)CurrentEntry->DllBase + AddressOfNames[i];
                if (strcmp(FunctionName, SymbolName) == 0) {
                    return (PVOID)((PCHAR)CurrentEntry->DllBase + AddressOfFunctions[ordianl]);
                }
            }
            break;
        }
        CurrentEntry = (LDR_DATA_TABLE_ENTRY*)((char*)CurrentEntry->InLoadOrderLinks.Flink);
    } while (CurrentEntry != ModuleListHead);
    return NULL;
}
```

Once `InjectDLL` has found the `LdrLoadDll` address, it performs an Asynchronous Procedure Call (`APC`) injection to make the target process call the [LoadLibraryW](https://learn.microsoft.com/en-us/windows/win32/api/libloaderapi/nf-libloaderapi-loadlibraryw) function and load the desired DLL. An [Asynchronous Procedure Call (APC)](https://learn.microsoft.com/en-us/windows/win32/sync/asynchronous-procedure-calls) is a function that executes asynchronously in the context of a particular thread. When an APC is queued to a thread, the system issues a software interrupt, and the next time the thread is scheduled, it will run the APC function.

Before jumping into APC injection, let's take a quick look at Windows process initialization stages:

1. `CreateProcessInternalW()` validates parameters, converts Windows subsystem flags and options to their native counterparts, converts the attribute list to its native counterpart, and finally makes the `NtCreateUserProcess` syscall.
2. `NtCreateUserProcess()` opens the image file to be executed inside the process and creates the initial section object.
3. `NtCreateUserProcess()` creates the Windows executive process object using `PspAllocateProcess` and consists of the following sub-stages: <br>
	3.1. Setting up the `EPROCESS` object.   
	3.2. Creating the initial process address space.   
	3.3. Initializing the kernel process structure (`KPROCESS`).   
	3.4. Concluding the setup of the process address space by mapping both the image file and `ntdll.dll` into the process address space.  
	3.5. Setting up the `PEB`.   
	3.6. Completing the setup of the executive process object. <br>
4. `NtCreateUserProcess()` creates the initial thread (stack, context, and Windows executive thread object) using the internal functions `PspAllocateThread` and `PspInsertThread`.
5. Once `NtCreateUserProcess` returns with a success code, `CreateProcessInternalW()` performs post-creation, Windows subsystem–specific process initialization.
6. Start the execution of the initial thread, unless the `CREATE_SUSPENDED` flag was specified.
7. New thread starts its execution with the kernel-mode thread startup routine `KiStartUserThread`, which lowers the thread’s interrupt request level (IRQL) from the deferred procedure call (DPC) level to the APC level and calls the system initial thread routine `PspUserThreadStartup`. `PspUserThreadStartup` performs final process initialization in the context of the new process and sets up the initial thunk context to run the image-loader initialization routine `LdrInitializeThunk`, as well as the system-wide thread startup stub `RtlUserThreadStart`, where both routines are located in `ntdll.dll`.

![Diagram illustrating the stages of process creation in Windows, from parameter validation to the execution of the entry point, including Windows Subsystem setup](images/module-313-065.png)

The `LdrInitializeThunk` routine uses the `LdrpInitialize` function to initialize the loader, the heap manager, NLS tables, thread-local storage (TLS), fiber-local storage (FLS) arrays, and critical section structures, and then loads any required DLLs and calls the DLL entry points with the `DLL_PROCESS_ATTACH` function code. Right at the end, `LdrpInitialize` calls `ZwTestAlert`, which executes all queued APCs.

![IDA Pro disassembly view showing assembly instructions, including conditional jumps and a call to ZwTestAlert, with stack cleanup using pop instructions](images/module-313-064.png)

Once the function returns, `NtContinue` restores the new user context and returns to the user-mode `RtlUserThreadStart` routine, which uses the address of the actual image entry point and the start parameter to call the application's entry point.

Now, let's go back to the APC injection. `InjectDLL` allocates an `INJECTION_CONTEXT` structure in the target process, which stores the DLL path (a hardcoded value "`C:\\SimpleEDR\\edr.dll`") and a pointer to the `LdrLoadDll` function.

```c
typedef NTSTATUS(__stdcall* LdrLoadDll_t)(_In_ PWCHAR PathToFile, _In_ ULONG Flags, _In_ PUNICODE_STRING ModuleFileName, _Out_ PHANDLE ModuleHandle);

typedef struct _INJECTION_CONTEXT {
    LdrLoadDll_t pLdrLoadDll;
    UNICODE_STRING DllName;
    WCHAR Buffer[256];
} INJECTION_CONTEXT, * PINJECTION_CONTEXT;
```

Then, `InjectDLL` allocates memory for the `pUserApcCode` APC routine and uses the `RtlCopyMemory` call to copy the entire function bytecode to the target process.

```c
status = ZwAllocateVirtualMemory(NtCurrentProcess(), (PVOID*)&pUserApcCode, 0, &apcRoutineSize, MEM_COMMIT | MEM_RESERVE, PAGE_EXECUTE_READWRITE);

if (!NT_SUCCESS(status)) {
    __leave;
}
RtlCopyMemory(pUserApcCode, (PVOID*)&UserApcRoutine, apcRoutineSize);

DbgPrint("[+] Succefull RtlCopyMemory call\n");

```
  
The APC routine `pUserApcCode` executes the `LdrLoadDll` function with the target DLL path using the previously copied `INJECTION_CONTEXT` structure.

```c
VOID UserApcRoutine(_In_ PVOID NormalContext, _In_ PVOID SystemArgument1, _In_ PVOID SystemArgument2) {
    UNREFERENCED_PARAMETER(SystemArgument1);
    UNREFERENCED_PARAMETER(SystemArgument2);
    PINJECTION_CONTEXT ctx = (PINJECTION_CONTEXT)NormalContext;
    HANDLE hModule = NULL;
    ctx->pLdrLoadDll(0, 0, &ctx->DllName, &hModule);
}
```
  
Finally, `InjectDLL` initializes the APC routine using the `KeInitializeApc` call and uses `KeInsertQueueApc` to add the initialized APC routine to the current thread queue. The queued APC routine will be executed eventually by `LdrpInitialize`, which calls `ZwTestAlert` at the end of its execution. The disadvantage of utilizing `LdrpInitialize`'s `ZwTestAlert` is that it is executed at the very end of `LdrpInitialize`, and malicious code can be executed prior to the injected APC execution, for example, using TLS callbacks. The APC can also be forced to execute by making a `KeTestAlertThread(UserMode)` call, but we need to ensure that all relevant libraries of the hooking DLL are mapped and initialized before the hooking DLL is executed; otherwise, it will crash. Another restriction is related to the loader lock, which is set during `LdrLoadDll` execution and prevents the loading of other DLLs, so we can't use the `LoadImageNotifyRoutine` kernel callback to force the APC routine execution to load the hooking DLL.

```c
PKAPC Apc = ExAllocatePool(NonPagedPool, sizeof(KAPC));
KeInitializeApc(Apc, PsGetCurrentThread(), OriginalApcEnvironment, KernelApcRoutine, NULL, (PKNORMAL_ROUTINE)pUserApcCode, UserMode, ctx);

DbgPrint("[+] Succefull KeInitializeApc call\n");
if (!KeInsertQueueApc(Apc, NULL, NULL, 0)) {
    ExFreePool(Apc);
}

DbgPrint("[+] Succefull KeInsertQueueApc call\n");
```
  
Alternatively, we could implement an EDR user-mode service, which receives a signal from the driver and performs injection using available user-mode techniques (for example, using `VirtualAlloc` and `CreateRemoteThread` API calls).

---

## EDR Driver Development and Deployment

### Source Code for the driver

<details>
  <summary><code>Click here to view whole source code for the driver</code></summary>

```c
#include <Ntifs.h>
#include <ntddk.h>
#include <wdf.h>

typedef struct _LDR_DATA_TABLE_ENTRY
{
    LIST_ENTRY InLoadOrderLinks;
    LIST_ENTRY InMemoryOrderLinks;
    LIST_ENTRY InInitializationOrderLinks;
    PVOID DllBase;
    PVOID EntryPoint;
    ULONG SizeOfImage;
    UNICODE_STRING FullDllName;
    UNICODE_STRING BaseDllName;
    ULONG Flags;
    USHORT LoadCount;
    USHORT TlsIndex;
    union
    {
        LIST_ENTRY HashLinks;
        struct
        {
            PVOID SectionPointer;
            ULONG CheckSum;
        } struct1;
    } union1;
    union
    {
        ULONG TimeDateStamp;
        PVOID LoadedImports;
    } union2;

    struct _ACTIVATION_CONTEXT* EntryPointActivationContext;
    PVOID PatchInformation;
    LIST_ENTRY ForwarderLinks;
    LIST_ENTRY ServiceTagLinks;
    LIST_ENTRY StaticLinks;
}LDR_DATA_TABLE_ENTRY, * PLDR_DATA_TABLE_ENTRY;

typedef struct _IMAGE_DOS_HEADER
{
    USHORT e_magic;
    USHORT e_cblp;
    USHORT e_cp;
    USHORT e_crlc;
    USHORT e_cparhdr;
    USHORT e_minalloc;
    USHORT e_maxalloc;
    USHORT e_ss;
    USHORT e_sp;
    USHORT e_csum;
    USHORT e_ip;
    USHORT e_cs;
    USHORT e_lfarlc;
    USHORT e_ovno;
    USHORT e_res[4];
    USHORT e_oemid;
    USHORT e_oeminfo;
    USHORT e_res2[10];
    LONG e_lfanew;
}IMAGE_DOS_HEADER, * PIMAGE_DOS_HEADER;

typedef struct _IMAGE_DATA_DIRECTORY
{
    ULONG VirtualAddress;
    ULONG Size;
}IMAGE_DATA_DIRECTORY, * PIMAGE_DATA_DIRECTORY;


typedef struct _IMAGE_FILE_HEADER
{
    USHORT Machine;
    USHORT NumberOfSections;
    ULONG TimeDateStamp;
    ULONG PointerToSymbolTable;
    ULONG NumberOfSymbols;
    USHORT SizeOfOptionalHeader;
    USHORT Characteristics;
}IMAGE_FILE_HEADER, * PIMAGE_FILE_HEADER;


typedef struct _IMAGE_OPTIONAL_HEADER64 {
    USHORT                 Magic;
    BYTE                 MajorLinkerVersion;
    BYTE                 MinorLinkerVersion;
    ULONG                SizeOfCode;
    ULONG                SizeOfInitializedData;
    ULONG                SizeOfUninitializedData;
    ULONG                AddressOfEntryPoint;
    ULONG                BaseOfCode;
    ULONGLONG            ImageBase;
    ULONG                SectionAlignment;
    ULONG                FileAlignment;
    USHORT                 MajorOperatingSystemVersion;
    USHORT                 MinorOperatingSystemVersion;
    USHORT                 MajorImageVersion;
    USHORT                 MinorImageVersion;
    USHORT                 MajorSubsystemVersion;
    USHORT                 MinorSubsystemVersion;
    ULONG                Win32VersionValue;
    ULONG                SizeOfImage;
    ULONG                SizeOfHeaders;
    ULONG                CheckSum;
    USHORT                 Subsystem;
    USHORT                 DllCharacteristics;
    ULONGLONG            SizeOfStackReserve;
    ULONGLONG            SizeOfStackCommit;
    ULONGLONG            SizeOfHeapReserve;
    ULONGLONG            SizeOfHeapCommit;
    ULONG                LoaderFlags;
    ULONG                NumberOfRvaAndSizes;
    IMAGE_DATA_DIRECTORY DataDirectory[16];
} IMAGE_OPTIONAL_HEADER64, * PIMAGE_OPTIONAL_HEADER64;


typedef struct _IMAGE_NT_HEADERS64 {
    ULONG                   Signature;
    IMAGE_FILE_HEADER       FileHeader;
    IMAGE_OPTIONAL_HEADER64 OptionalHeader;
} IMAGE_NT_HEADERS64, * PIMAGE_NT_HEADERS64;

typedef struct _IMAGE_EXPORT_DIRECTORY
{
    ULONG   Characteristics;
    ULONG   TimeDateStamp;
    USHORT  MajorVersion;
    USHORT  MinorVersion;
    ULONG   Name;
    ULONG   Base;
    ULONG   NumberOfFunctions;
    ULONG   NumberOfNames;
    ULONG   AddressOfFunctions;
    ULONG   AddressOfNames;
    ULONG   AddressOfNameOrdinals;
}IMAGE_EXPORT_DIRECTORY, * PIMAGE_EXPORT_DIRECTORY;


typedef struct _PEB_LDR_DATA {
    BYTE       Reserved1[8];
    PVOID      Reserved2;
    LIST_ENTRY InLoadOrderModuleList;
} PEB_LDR_DATA, * PPEB_LDR_DATA;


typedef struct _PEB {
    BOOLEAN InheritedAddressSpace;
    BOOLEAN ReadImageFileExecOptions;
    BOOLEAN BeingDebugged;
    BOOLEAN Spare;
    HANDLE Mutant;
    PVOID ImageBaseAddress;
    PPEB_LDR_DATA Ldr;
} PEB, * PPEB;


typedef enum _KAPC_ENVIRONMENT
{
    OriginalApcEnvironment,
    AttachedApcEnvironment,
    CurrentApcEnvironment,
    InsertApcEnvironment
}KAPC_ENVIRONMENT, * PKAPC_ENVIRONMENT;

typedef VOID(NTAPI* PKNORMAL_ROUTINE)(PVOID NormalContext, PVOID SystemArgument1, PVOID SystemArgument2);
typedef VOID KKERNEL_ROUTINE(PRKAPC Apc, PKNORMAL_ROUTINE* NormalRoutine, PVOID* NormalContext, PVOID* SystemArgument1, PVOID* SystemArgument2);
typedef KKERNEL_ROUTINE(NTAPI* PKKERNEL_ROUTINE);
typedef VOID(NTAPI* PKRUNDOWN_ROUTINE)(PRKAPC Apc);

void KeInitializeApc(
    PRKAPC Apc,
    PRKTHREAD Thread,
    KAPC_ENVIRONMENT Environment,
    PKKERNEL_ROUTINE KernelRoutine,
    PKRUNDOWN_ROUTINE RundownRoutine,
    PKNORMAL_ROUTINE NormalRoutine,
    KPROCESSOR_MODE ProcessorMode,
    PVOID NormalContext
);


BOOLEAN KeInsertQueueApc(
    PRKAPC Apc,
    PVOID SystemArgument1,
    PVOID SystemArgument2,
    KPRIORITY Increment
);

DRIVER_INITIALIZE DriverEntry;
EVT_WDF_DRIVER_DEVICE_ADD KmdfEvtDeviceAdd;

#define IMAGE_DIRECTORY_ENTRY_EXPORT 0
#define NTDLL L"ntdll.dll"
#define KERNEL32 L"kernel32.dll"
#define EDRDLL L"C:\\SimpleEDR\\edr.dll"


NTKERNELAPI PPEB NTAPI PsGetProcessPeb(_In_ PEPROCESS Process);
NTKERNELAPI PVOID PsGetProcessWow64Process(__in PEPROCESS Process);
NTKERNELAPI BOOLEAN NTAPI PsIsProtectedProcess(PEPROCESS Process);


typedef NTSTATUS(__stdcall* LdrLoadDll_t)(_In_ PWCHAR PathToFile, _In_ ULONG Flags, _In_ PUNICODE_STRING ModuleFileName, _Out_ PHANDLE ModuleHandle);

typedef struct _INJECTION_CONTEXT {
    LdrLoadDll_t pLdrLoadDll;
    UNICODE_STRING DllName;
    WCHAR Buffer[256];
} INJECTION_CONTEXT, * PINJECTION_CONTEXT;


VOID UserApcRoutine(_In_ PVOID NormalContext, _In_ PVOID SystemArgument1, _In_ PVOID SystemArgument2) {
    UNREFERENCED_PARAMETER(SystemArgument1);
    UNREFERENCED_PARAMETER(SystemArgument2);
    PINJECTION_CONTEXT ctx = (PINJECTION_CONTEXT)NormalContext;
    HANDLE hModule = NULL;
    ctx->pLdrLoadDll(0, 0, &ctx->DllName, &hModule);
}


VOID UserApcRoutineEnd() {
    // Dummy function
}


SIZE_T UserApcRoutineSize() {
    return (SIZE_T)((ULONG_PTR)(UserApcRoutineEnd)-(ULONG_PTR)(UserApcRoutine));
}


VOID KernelApcRoutine(_In_ PVOID context, _In_ PVOID arg1, _In_ PVOID arg2, _In_ PVOID arg3, _In_ PVOID arg4) {
    UNREFERENCED_PARAMETER(arg1);
    UNREFERENCED_PARAMETER(arg2);
    UNREFERENCED_PARAMETER(arg3);
    UNREFERENCED_PARAMETER(arg4);
    ExFreePool(context);
}


BOOLEAN UnicodeStringEndswith(PUNICODE_STRING FullString, PUNICODE_STRING SubString) {
    if (FullString && SubString && SubString->Length <= SubString->Length) {
        int offset = FullString->Length - SubString->Length;
        if (RtlCompareMemory((PVOID)((PUCHAR)FullString->Buffer + offset), SubString->Buffer, SubString->Length) == SubString->Length) {
            return TRUE;
        }
    }
    return FALSE;
}


PVOID GetFunctionAddress(PPEB peb, PUNICODE_STRING ModuleName, char* SymbolName) {
    LDR_DATA_TABLE_ENTRY* ModuleListHead = (LDR_DATA_TABLE_ENTRY*)((char*)peb->Ldr->InLoadOrderModuleList.Flink);
    LDR_DATA_TABLE_ENTRY* CurrentEntry = ModuleListHead;
    do {
        if (RtlCompareUnicodeString(&CurrentEntry->BaseDllName, ModuleName, TRUE) == 0) {
            PIMAGE_DOS_HEADER dos_header = (PIMAGE_DOS_HEADER)CurrentEntry->DllBase;
            PIMAGE_NT_HEADERS64 nt_header = (PIMAGE_NT_HEADERS64)((PCHAR)CurrentEntry->DllBase + dos_header->e_lfanew);
            PIMAGE_OPTIONAL_HEADER64 optional_header = (PIMAGE_OPTIONAL_HEADER64)&nt_header->OptionalHeader;
            PIMAGE_DATA_DIRECTORY data_directory = &optional_header->DataDirectory[IMAGE_DIRECTORY_ENTRY_EXPORT];
            PIMAGE_EXPORT_DIRECTORY export_directory = (PIMAGE_EXPORT_DIRECTORY)((PCHAR)CurrentEntry->DllBase + data_directory->VirtualAddress);
            ULONG NumberOfFunctions = export_directory->NumberOfFunctions;
            ULONG NumberOfNames = export_directory->NumberOfNames;
            PULONG AddressOfFunctions = (PULONG)((PCHAR)CurrentEntry->DllBase + export_directory->AddressOfFunctions);
            PULONG AddressOfNames = (PULONG)((PCHAR)CurrentEntry->DllBase + export_directory->AddressOfNames);
            PSHORT AddressOfNameOrdinals = (PSHORT)((PCHAR)CurrentEntry->DllBase + export_directory->AddressOfNameOrdinals);

            for (ULONG i = 0; i < NumberOfFunctions; i++) {
                ULONG ordianl = AddressOfNameOrdinals[i];
                if (i >= NumberOfNames || ordianl >= NumberOfFunctions) {
                    return NULL;
                }
                PCHAR FunctionName = (PCHAR)CurrentEntry->DllBase + AddressOfNames[i];
                if (strcmp(FunctionName, SymbolName) == 0) {
                    return (PVOID)((PCHAR)CurrentEntry->DllBase + AddressOfFunctions[ordianl]);
                }
            }
            break;
        }
        CurrentEntry = (LDR_DATA_TABLE_ENTRY*)((char*)CurrentEntry->InLoadOrderLinks.Flink);
    } while (CurrentEntry != ModuleListHead);
    return NULL;
}


void InjectDLL(PEPROCESS Process) {
    PINJECTION_CONTEXT ctx = NULL;
    SIZE_T ctxSize = sizeof(INJECTION_CONTEXT);
    PVOID pUserApcCode = NULL;
    SIZE_T apcRoutineSize = UserApcRoutineSize();
    LdrLoadDll_t pLdrLoadDll;
    UNICODE_STRING ntdll_ustr;
    UNICODE_STRING dllpath_ustr;
    NTSTATUS status = STATUS_SUCCESS;

    DbgPrint("[+] InjectDLL execution\n");

    KAPC_STATE* apc_state = (KAPC_STATE*)ExAllocatePool(NonPagedPool, sizeof(KAPC_STATE));
    KeStackAttachProcess(Process, apc_state);
    PPEB peb = PsGetProcessPeb(PsGetCurrentProcess());
    RtlInitUnicodeString(&ntdll_ustr, NTDLL);
    pLdrLoadDll = (LdrLoadDll_t)(GetFunctionAddress(peb, &ntdll_ustr, "LdrLoadDll"));

    DbgPrint("[+] LdrLoadDll address %p\n", pLdrLoadDll);

    __try {
        DbgPrint("[+] Allocating ctx memory\n");
        status = ZwAllocateVirtualMemory(NtCurrentProcess(), (PVOID*)&ctx, 0, &ctxSize, MEM_COMMIT | MEM_RESERVE, PAGE_READWRITE);
        if (!NT_SUCCESS(status)) {
            DbgPrint("[-] Failed to allocate ctx memory:0x%x\n", status);
            __leave;
        }

        DbgPrint("[+] Initializing ctx structure values\n");
        ctx->pLdrLoadDll = pLdrLoadDll;
        RtlInitEmptyUnicodeString(&ctx->DllName, ctx->Buffer, sizeof(ctx->Buffer));
        RtlInitUnicodeString(&dllpath_ustr, EDRDLL);
        RtlCopyUnicodeString(&ctx->DllName, &dllpath_ustr);

        DbgPrint("[+] Allocating pUserApcCode\n");

        status = ZwAllocateVirtualMemory(NtCurrentProcess(), (PVOID*)&pUserApcCode, 0, &apcRoutineSize, MEM_COMMIT | MEM_RESERVE, PAGE_EXECUTE_READWRITE);

        if (!NT_SUCCESS(status)) {
            __leave;
        }
        RtlCopyMemory(pUserApcCode, (PVOID*)&UserApcRoutine, apcRoutineSize);

        DbgPrint("[+] Succefull RtlCopyMemory call\n");
        PKAPC Apc = ExAllocatePool(NonPagedPool, sizeof(KAPC));
        KeInitializeApc(Apc, PsGetCurrentThread(), OriginalApcEnvironment, KernelApcRoutine, NULL, (PKNORMAL_ROUTINE)pUserApcCode, UserMode, ctx);

        DbgPrint("[+] Succefull KeInitializeApc call\n");
        if (!KeInsertQueueApc(Apc, NULL, NULL, 0)) {
            ExFreePool(Apc);
        }

        DbgPrint("[+] Succefull KeInsertQueueApc call\n");
    }

    __finally {
        KeUnstackDetachProcess(apc_state);
    }
}


void pLoadImageNotifyRoutine(PUNICODE_STRING imageName, HANDLE pid, PIMAGE_INFO imageInfo) {
    PEPROCESS process = NULL;
    PUNICODE_STRING processName = NULL;
    UNICODE_STRING kernel32_ustr;
    if (pid != 0) {
        PsLookupProcessByProcessId(pid, &process);
        SeLocateProcessImageName(process, &processName);
        RtlInitUnicodeString(&kernel32_ustr, KERNEL32);
        if (!imageInfo->SystemModeImage &&
            !PsIsProtectedProcess(process) &&
            !PsGetProcessWow64Process(process) &&
            UnicodeStringEndswith(imageName, &kernel32_ustr)) {
            DbgPrint("%wZ (%d) loaded %wZ\n", processName, pid, imageName);
            InjectDLL(process);
        }
    }
}


void DriverUnload(IN WDFDRIVER Driver) {
    DRIVER_OBJECT* DriverObject;
    DbgPrint("DriverUnload: Removing LoadImageNotifyRoutine\n");
    PsRemoveLoadImageNotifyRoutine(pLoadImageNotifyRoutine);
    DriverObject = WdfDriverWdmGetDriverObject(Driver);
    UNREFERENCED_PARAMETER(DriverObject);
}


NTSTATUS DriverEntry(_In_ PDRIVER_OBJECT DriverObject, _In_ PUNICODE_STRING RegistryPath) {
    WDF_DRIVER_CONFIG config;
    WDF_DRIVER_CONFIG_INIT(&config, KmdfEvtDeviceAdd);
    config.EvtDriverUnload = DriverUnload;
    NTSTATUS status = WdfDriverCreate(DriverObject, RegistryPath, WDF_NO_OBJECT_ATTRIBUTES, &config, WDF_NO_HANDLE);
    DbgPrint("SimpleEDRDriverDriverEntry: Setting LoadImageNotifyRoutine\n");
    PsSetLoadImageNotifyRoutine(pLoadImageNotifyRoutine);
    return status;
}


NTSTATUS KmdfEvtDeviceAdd(_In_ WDFDRIVER Driver, _Inout_ PWDFDEVICE_INIT DeviceInit)
{
    UNREFERENCED_PARAMETER(Driver);
    NTSTATUS status;
    WDFDEVICE hDevice;
    status = WdfDeviceCreate(&DeviceInit, WDF_NO_OBJECT_ATTRIBUTES, &hDevice);
    return status;
}
```

</details>
  
<br>

---

This code is already compiled on the target (VM). To compile the driver code, we can create a driver project using `Visual Studio`, where we need to select the `Kernel Mode Driver, Empty (KMDF)` project type and set the project/solution name and location.

![Visual Studio interface for creating a new project, showing recent project templates for Kernel Mode Driver (KMDF) and User Mode Driver (UMDF V2) in C++](images/module-313-069.png)

In the `Solution Explorer` window, right-click the project, choose `Add`, and then select `New Item`. In the `Add New Item` dialog, enter "`Driver.c`" for the name, which will be the name of our simple driver.

![Visual Studio Solution Explorer showing the SimpleEDRDriver project, with the context menu open to add a new item](images/module-313-068.png)

Now, we can add our driver code (e.g., the example provided earlier). Before we can compile and deploy our project, we need to make a few adjustments:

1. We need to either install Spectre-mitigated libraries using the Visual Studio Installer or simply disable it (use the `Solution Explorer` window, right-click the project, choose `Properties`, navigate to `Configuration Properties` -> `C/C++` -> `Code Generation`, and select `Disabled` for `Spectre Mitigation`).

![Visual Studio Property Pages for SimpleEDR, showing the configuration to disable Spectre mitigation under C/C++ Code Generation settings](images/module-313-067.png)

2. To simplify, let's also disable the `Control Flow Guard` exploit mitigation, which inserts an additional call to a dedicated validation routine before every indirect function call and would break the injected APC call to `LdrLoadDll`.

![Visual Studio Property Pages for SimpleEDR, showing the configuration to set Control Flow Guard (CFG) to "No" under C/C++ Code Generation settings](images/module-313-066.png)

On the target machine, we use the following command to enable the loading of test-signed drivers and then reboot the computer.

```shell
C:\> bcdedit /set testsigning on
```

We proceed to build the driver solution, and we should get the following files:

- `SimpleEDRDriver.sys` - the kernel-mode driver file.
- `SimpleEDRDriver.inf` - an information file that Windows uses when you install the driver.
- `simpleedrdriver.cat` - a catalog file that the installer uses to verify the driver's test signature.



---

<u>Within the test VM, we can locate the compiled sample program, and tools at the following path:</u>

- **SimpleEDRDriver**: `C:\SimpleEDRDriver\`

---

Navigate to the following directory on the target (VM) to view the driver files. 

![File explorer view showing the contents of the SimpleEDR directory, showing the edr.dll file among other application and system files.](images/module-313-070.png)
  
  
We use the following command to install the `SimpleEDRDriver` driver:


```shell
C:\> devcon.exe install SimpleEDRDriver.inf Root\SimpleEDRDriver
```

We should see a warning message because our driver doesn’t have a valid driver signature. We need to select "`Install this driver software anyway.`"

![Windows Security warning dialog indicating that the publisher of the driver software cannot be verified, with options to not install or install the driver software anyway](images/module-313-078.png)

Within the output of the `devcon` command, we should see a confirmation of successful installation.

![Command prompt showing the installation of SimpleEDRDriver using devcon.exe, indicating successful driver installation from SimpleEDRDriver.inf](images/module-313-077.png)

After installation, we can open the log file from the path `C:\SimpleEDR\log.txt`. We can see that the driver started loading the hooking DLL into each process. We can see logs for hooked functions in the log file.

![Simple EDR Driver Log file in Notepad showing repeated entries for consent.exe, detailing process IDs and functions like NtDuplicateToken and NtSetInformationThread with associated token addresses](images/module-313-076.png)


## Verify that the hooking DLL works
  
To debug target processes, we will use a user-mode debugger. For example, let's load a `notepad.exe` process into `x64dbg`. Before loading `notepad.exe`, we must configure an additional breakpoint on `System DLL Load` using `Options` -> `Preferences`. Once the `notepad.exe` image is loaded, the debugger should hit the breakpoint at the `ntdll.dll` load.

![x64dbg interface showing the disassembly of ntdll.dll in notepad.exe, highlighting the RtlUserThreadStart function with registers and memory dump](images/module-313-075.png)

We continue the execution, and the next breakpoint will be reached at the `kernel32.dll` load.

![x64dbg interface showing the disassembly of ntdll.dll in notepad.exe, highlighting syscalls like NtAccessCheckAndAuditAlarm and ZwUnmapViewOfSection, with register and memory dump details](images/module-313-074.png)

This breakpoint corresponds to the `LoadImageNotifyRoutine` callback execution when `kernel32.dll` is loaded. We will navigate to the `Memory Map` tab, and we should notice the allocated memory region with `ERW` (Execute-Read-Write) protection.

![x64dbg memory map view showing various memory regions, including KUSER_SHARED_DATA and reserved areas, with details on size, protection, and type](images/module-313-073.png)

The allocated memory region is our injected APC routine. We right-click and select "`Follow in Disassembler`" to view its assembly code. By pressing `F2`, we insert a breakpoint at the `call qword ptr ds:[rax]` instruction, which corresponds to the `LdrLoadDll` invocation.

![x64dbg disassembly view showing assembly instructions with a call to a pointer in rax, highlighting the flow of execution and conditional jump.](images/module-313-072.png)

We continue execution (at this point, we can turn off the break on `System DLL Load` setting) until we reach the breakpoint we just set. We can confirm that the `rax` register indeed points to `ntdll.LdrLoadDll`.

![x64dbg disassembly view showing assembly instructions with a call to a function pointer in rax, highlighting the execution flow and register values](images/module-313-071.png)

Now that we have the Hooking DLL and EDR Driver, we'll use them to monitor for `Token Theft` attacks.


# Demo of detection using Driver and DLL

---

The compiled DLL and files related to the driver are in the `C:\SimpleEDR` folder, which is a hardcoded location for the hooking DLL and the log file. 

First, we'll go to the following location to run the EDR driver with the hooking DLL.

```shell
C:\> cd C:\SimpleEDR
```

We can see that the DLL and driver-related files are present in this location.

```shell
C:\> dir c:\SimpleEDR
 Volume in drive C has no label.
 Volume Serial Number is 099A-8B65

 Directory of c:\SimpleEDR

09/16/2025  11:34 PM    <DIR>          .
04/01/2024  10:32 AM           120,248 devcon.exe
11/07/2024  12:45 PM           168,960 edr.dll
11/03/2024  01:52 PM             2,466 simpleedrdriver.cat
11/03/2024  01:52 PM             1,875 SimpleEDRDriver.inf
11/03/2024  01:52 PM            12,568 SimpleEDRDriver.sys
               5 File(s)        306,117 bytes
               1 Dir(s)   6,074,253,312 bytes free
```

We can install the driver using the `devcon` tool. We ensure that test-signing is enabled using the `bcdedit /set testsigning on` command on the target.

```shell
C:\SimpleEDR> devcon.exe install SimpleEDRDriver.inf Root\SimpleEDRDriver
```

Once we install the driver, this is the output we expect to receive.

![Command prompt showing the successful installation of SimpleEDRDriver using devcon.exe, with confirmation of driver installation from SimpleEDRDriver.inf](images/module-313-080.png)

Now, the driver should start loading the hooking DLL into each process, and we should start seeing log messages for hooked functions in the `C:\SimpleEDR\log.txt` file. 

![Log file in Notepad showing repeated entries for consent.exe, detailing process IDs and functions like NtDuplicateToken and NtSetInformationThread with associated token addresses](images/module-313-079.png)

Very quickly, we will notice that the more an API is used by the operating system, the more logging data it produces, and the greater the impact on system performance it could have. For example, the process `mousocoreworker.exe` makes thousands of `NtDuplicateToken` calls, and we may decide to exclude it. In the code example, this is implemented as the function `IsProcessInBlacklist`.


```c
if (!IsProcessInBlacklist(NtDuplicateTokenBlacklist, NtDuplicateTokenBlacklistSize)) {
    pNtDuplicateToken = DetourFindFunction("C:\\Windows\\system32\\ntdll.dll","NtDuplicateToken");
    error = DetourAttach((PVOID *)&pNtDuplicateToken, NtDuplicateTokenHooking);
    if ( error != NO_ERROR ) {
        sprintf(EventData, "Failed to attach NtDuplicateToken Detour hook function; error: %d\n", error);
        WriteLogFile(EventData);
    }
}
```

## Demo of Token Attacks

Then, we can open another CMD and perform a token duplication attack using the following sample.

```shell
C:\> C:\Users\Administrator\Desktop\Payloads\DuplicateTokenEx.exe
[+] SeDebugPrivilege enabled!
[+] OpenProcess!
[+] OpenProcessToken!
[+] Access Token handle 0xe8 at 0xFFFFE58D8F7B8060
[+] DuplicateTokenEx!
[+] Access Token handle 0xf4 at 0xFFFFE58D905D9900
[+] Process spawned!
```

And we can see that a new process is spawned by duplicating the token of `NT AUTHORITY\SYSTEM`.

![Command prompt showing the execution of DuplicateTokenEx.exe, enabling SeDebugPrivilege, and spawning a process with elevated privileges, confirmed by the whoami command outputting "nt authority\system".](images/module-313-081.png)

We can disable the `SimpleEDRDriver` so we don't receive more logs.

```shell
C:\> C:\SimpleEDR> devcon disable Root\SimpleEDRDriver
ROOT\SYSTEM\0001                                            : Disabled
1 device(s) disabled.
```

We can open the log file now and look at the details. Open the `C:\SimpleEDR\log.txt` file in a text editor such as `Notepad++`. 

![Notepad++ view of log.txt showing entries for DuplicateTokenEx.exe, detailing process IDs, token addresses, and target users, including NT AUTHORITY\SYSTEM and winlogon.exe](images/module-313-082.png)

Here, we can notice a successful `NtDuplicateToken` event for token `0xFFFFE58D8F7B8060`, which was obtained from the SYSTEM process with PID `672`.


# Log Windows API Calls with Parameters

---

## Introduction

API logging is the process of recording calls made by a program to operating system Application Programming Interfaces (APIs), along with their parameters and return values.

For example, when a program calls `CreateFileA()` with the parameter "`newfile.txt`", an API logger can record the following:

```shell
CreateFileA("newfile.txt",GENERIC_WRITE | GENERIC_READ,0,NULL,CREATE_ALWAYS,FILE_ATTRIBUTE_NORMAL,NULL);
```

API logging usually focuses on API calls on Windows that are used for file operations, process creation, registry access, network communication, etc. Adversaries don't always write custom implementations of functions. They tend to use Windows APIs to perform malicious actions, such as:
- Creating a process (e.g., `CreateProcessW`)
- Injecting into another process (e.g., `WriteProcessMemory`, `CreateRemoteThread`)
- Modifying registry keys (e.g., `RegSetValueExW`)
- Dropping files (e.g., `CreateFileW`, `WriteFile`)

By logging these calls, defenders can detect how malware operates, obtain a comprehensive summary of different API calls used throughout the program, and filter for interesting ones. API logs show a chronological sequence of what a process did. For example, if ransomware encrypts files, we’ll see a lot of repeated `CreateFile` → `WriteFile` → `CloseHandle` patterns.

Detection engineers analyze unusual API usage to create hunting queries. For example, a normal app shouldn’t call `VirtualAllocEx` + `WriteProcessMemory` + `CreateRemoteThread` (a classic injection pattern). Learning different API sequences helps us differentiate between normal and suspicious API sequences.

---

## How API Logging works?

An API logger works by intercepting (or “hooking”) the API calls and capturing details such as the function name, function parameters, return value, and the calling process. It then forwards the call to the original API, so the execution continues normally.

In short, an API logger inserts itself between the application and the actual API call, records everything, and then forwards the call to the real API, so the OS can handle the call as usual.

![Flowchart of API call interception: application.exe calls CreateFileA(), intercepted by API Logger. Parameters, return value, and context are captured. Call is then forwarded to the original API.](images/module-313-083.png)

Let's discuss the steps involved in API logging.

#### Step 1. Application calls an API

Let's assume the application calls the following Windows API function (`CreateFileA`), for example:

```c
hFile = CreateFileA(
    "newfile.txt",          	  // File name
    GENERIC_WRITE | GENERIC_READ, // Desired access
    0,                            // Share mode
    NULL,                         // Security attributes
    CREATE_ALWAYS,                // Creation disposition
    FILE_ATTRIBUTE_NORMAL,        // Flags and attributes
    NULL                          // Template file
);
```

From the application’s perspective, this is a normal function call into a system DLL (such as `kernel32.dll`).

Normally, execution would jump directly into the API implementation inside `kernel32.dll`, and then transition into `ntdll.dll`, and finally into the kernel.

#### Step 2. Interception (Hooking the API)

The API call is intercepted (hooked) when the API logger inserts itself before the real API runs. 

There are different types of API hooking techniques that can be used by an API logger, such as:
- `IAT hooking`: Each process has an Import Address Table that maps DLL exports (like `CreateProcessA`) to function pointers. The logger replaces the function pointer in the IAT with its own function. Any future calls go to the logger first.
- `Inline hooking`: The logger overwrites the first few bytes of a target API function (e.g., `CreateFileW`) with a jump (`jmp`) instruction to its own handler. When the application calls the API, execution first goes to the logger. After logging, control is passed to the original function.
- `Detours`: Detours work by rewriting function entry points at runtime, so that when a target API is called, execution is redirected to a custom “detour” function.
- `Export Address Table (EAT) Hooking`: Similar to IAT hooking, but it is done at the DLL’s export level instead of at the per-process imports.

Different tools use different techniques for hooking. For example, the [API Monitor](http://www.rohitab.com/apimonitor) tool uses IAT hooking.

#### Step 3. Capturing Parameters, Return Value and Context

The logger inspects the function arguments of the `CreateFileA` function. 

```c
HANDLE CreateFileA(LPCWSTR lpFileName, DWORD dwDesiredAccess, ...);
```

The logger records the parameters, such as `lpFileName` and `dwDesiredAccess`. It can also capture the calling process/thread ID, timestamps, and stack trace (to see who called it). The logger also captures the return value (e.g., handle, error code).

Here is an example log entry:

```shell
[api_log.exe] [0x418] CreateFile (
        LPCTSTR lpFileName = "newfile.txt",
        FILE_ACCESS_MASK dwDesiredAccess = GENERIC_READ | GENERIC_WRITE,
        FILE_SHARE_MODE dwShareMode = 0x0,
        LPSECURITY_ATTRIBUTES lpSecurityAttributes = 0x0,
        CreationDisposition dwCreationDisposition = CREATE_ALWAYS,
        FlagsAndAttributes dwFlagsAndAttributes = FILE_ATTRIBUTE_NORMAL,
        HANDLE hTemplateFile = 0x0
) -> 0xd4 [0x1d6 µs]
```

Here, we can see the values of the parameters (such as `lpFileName`, `dwDesiredAccess`, etc.) of the API call `CreateFile` being logged. 

These logs can either be written to a file or a database. Additionally, they can be sent to a central server for monitoring, similar to what EDRs do. API loggers can also display the logs in real-time, as tools like API Monitor or xLogger do.

#### Step 4. Forward the call to Real API

After logging, the logger calls the original API function (whose address was saved before hooking). The original function executes normally, returning a success or failure and a return value.

In the next sections, we'll cover the implementation of API logging functionality and the use an API logger on a target process.


# Implementation of an API Logger

---

## Introduction

In this section, we'll learn how to implement a simple API logger and use it to hook some Windows API functions in real time.

We'll work on an API logger solution with the following components:

- `SimpleAPILogger-Hooks.dll` – An injected DLL that contains Windows API prototypes and type definitions. It then hooks the APIs and logs details.
- `Logger Injector` – Injects the hooks DLL into the target process.
- `Log Writer` – Writes timestamped logs into a log (.txt) file.

Let's start by implementing this and checking the logs.

## Implementation Logic

We'll start by creating the logic for the Hooks DLL. This section explains how Windows APIs are called and intercepted. Additionally, the parameters are logged into a log file in real time. We'll learn how API logging can be used for security research and to understand the flow of a process.

### Function pointers

First, let's create function pointers for the APIs that we want to hook. For example, the following code snippet shows the function pointer for the `CreateFileA` API.

```cpp
typedef HANDLE(WINAPI* CreateFileA_t)(LPCSTR, DWORD, DWORD, LPSECURITY_ATTRIBUTES, DWORD, DWORD, HANDLE);
CreateFileA_t OriginalCreateFileA = NULL;
```

### Hooked Function

Next, we'll implement the corresponding `Hooked` function called `HookedCreateFileA()` that intercepts the original API call to `CreateFileA`.

```cpp
static HANDLE WINAPI HookedCreateFileA(LPCSTR lpFileName, DWORD dwDesiredAccess, DWORD dwShareMode, LPSECURITY_ATTRIBUTES lpSecurityAttributes, DWORD dwCreationDisposition, DWORD dwFlagsAndAttributes, HANDLE hTemplateFile) {

    char logDetails[1024];

    snprintf(logDetails, sizeof(logDetails),
        "FileName: %s, DesiredAccess: %u, ShareMode: %u, "
        "SecurityAttributes: %p, CreationDisposition: %u, "
        "FlagsAndAttributes: %u, TemplateFile: %p",
        (lpFileName ? lpFileName : "NULL"),
        dwDesiredAccess,
        dwShareMode,
        lpSecurityAttributes,
        dwCreationDisposition,
        dwFlagsAndAttributes,
        hTemplateFile);

    LogAPICall("CreateFileA", logDetails);

    return OriginalCreateFileA(lpFileName, dwDesiredAccess, dwShareMode, lpSecurityAttributes, dwCreationDisposition, dwFlagsAndAttributes, hTemplateFile);
}
```

### Install Hooks

Next, we have a function `InstallHook` that installs a hook on the `CreateFileA()` API using Microsoft’s Detours library.

```cpp
static BOOL InstallHook() {
    
    OriginalCreateFileA = CreateFileA_t(GetProcAddress(GetModuleHandleA("kernel32.dll"), "CreateFileA"));

    if (DetourTransactionBegin() != NO_ERROR) return FALSE;
    if (DetourUpdateThread(GetCurrentThread()) != NO_ERROR) return FALSE;
    DetourAttach(&(PVOID&)OriginalCreateFileA, HookedCreateFileA);
    return DetourTransactionCommit() == NO_ERROR;
}
```

It first retrieves the address of the real `CreateFileA` function from `kernel32.dll`. It then casts this address to the function pointer type `CreateFileA_t`, storing it in `OriginalCreateFileA`. 

<div class="card bg-light mt-2">
    <div class="card-body">
        <p class="mb-0">
            Note: This is done because the hook will need to call the original function after intercepting it.
        </p>
    </div>
</div>


### Main Function

The main function is as follows:

```cpp
BOOL APIENTRY DllMain(HMODULE hModule, DWORD ul_reason_for_call, LPVOID lpReserved) {
    if (ul_reason_for_call == DLL_PROCESS_ATTACH) {
        char processPath[MAX_PATH];
        GetModuleFileNameA(NULL, processPath, sizeof(processPath));
        DWORD processID = GetCurrentProcessId();
        CreateLogFile(processPath, processID);

        InstallHook();
    }
    else if (ul_reason_for_call == DLL_PROCESS_DETACH) {
        UninstallHook();
        if (logFile) fclose(logFile);
    }
    return TRUE;
}
```

## Demo

We will use the injector to inject the Hooks DLL into the target process. For this demo, we have kept the hooks only for three APIs: `CreateFileA`, `MessageBoxA`, and `CreateProcessA`.

Let's say that we have a program that uses some Windows APIs (including `CreateFileA`, `MessageBoxA`, and `CreateProcessA`, which we have hooked) to perform some operations.

If we run the sample program normally, it just displays a message box.

![Command prompt running api_log.exe. Popup message: "HTB API Logging Demo. Windows APIs are used! Check details in API logs file." OK button present.](images/module-313-084.png)

Now, we'll run the sample using the `Simple-API-Logger`. We need to provide the path of the sample to the API logger. First, let's navigate to the Simple-API-Logger directory.

```shell
C:\> cd C:\Users\Administrator\Desktop\api-logging\Simple-API-Logger
```

Then, we run the command to execute the sample using `SimpleAPILogger.exe`, which will log the API calls to a text file:

```shell
C:\Users\Administrator\Desktop\api-logging\Simple-API-Logger> SimpleAPILogger.exe C:\Users\Administrator\Desktop\api-logging\Samples\api_log.exe
```

![Command prompt running SimpleAPILogger.exe. Popup message: "HTB API Logging Demo. This message is altered by SimpleAPILogger!" OK button present.](images/module-313-086.png)

As we can see, the `MessageBox` call is altered this time. This is done by our Simple-API-Logger. 

Click "`OK`" on the `MessageBox`, and check the log file created at the path mentioned in the console output.

![Notepad displaying log details: CreateFileA with filename newfile.txt, CreateProcessA launching notepad.exe, and MessageBoxA with text "Windows APIs are used!" and caption "HTB API Logging Demo".](images/module-313-085.png)

As we can see, the timestamps and the names of APIs, including their parameters are logged in the `.txt` file. This is just the concept, and we can keep adding more Windows API functions that we want to hook.

In the next section, we'll use [xLogger](https://github.com/d35ha/xLogger) to log Windows API calls with more information.


# API Logging Demo with Return Values

---

In the previous section, we executed a custom sample program (`api-log.exe`) that uses various Windows API calls to perform different steps, such as:

- Create a file
- Read/write text into a file
- Create a new process
- Sleep for some time
- Terminate a process
- Display a MessageBox

When we executed this program, it performed these activities in the background while showing a message box.

![Command prompt running 'api_log.exe' with an HTB API Logging Demo pop-up message](images/module-313-087.png)

This time, we'll start this process using `xLogger`. `xLogger` is a simple Windows API logger that logs the API calls along with the parameters, name of the calling module, thread ID, return code, last status/error, etc. It is based on EAT hooking. Let's navigate to the xLogger 64-bit directory.

```shell
C:\> cd C:\Users\Administrator\Desktop\api-logging\xLogger_win64
```

Now, we can display the `xLogger` help menu to view various options by using the `-h` option in a Command Prompt window. 

![Command prompt displaying xLogger usage instructions and options.](images/module-313-093.png)

We need to specify  `-c` for the command-line of the target executable and `-l` for the log file. The API logs are saved in the `logs.txt` file that we'll specify. Let's open the file and check the logs.

![Command prompt showing xLogger execution with API logging details and a pop-up message](images/module-313-092.png)

One important thing to note is the return value here. The return value of `CreateFile()` is actually a handle to the file. This returned handle is passed to the next API call, `WriteFile()`. 

![Notepad++ displaying API log details with annotations on file handling and syntax.](images/module-313-091.png)

We can also track the same handle value as it is passed to various API calls.

![Notepad++ showing API log entries for file operations with highlighted handles](images/module-313-090.png)

Here's an example of the `CreateProcess` API showing the name of the application that is launched.

![Notepad++ displaying API log for CreateProcess function with parameters for launching notepad.exe](images/module-313-089.png)

Overall, this log file shows a summary of the API calls made by the application, one by one, until the end of the process. This can be helpful when investigating the behavior of suspicious processes.

![Notepad++ displaying API log entries for process termination, sleep, and message box functions.](images/module-313-088.png)


# Skills Assessment - Splunk Investigation

---

You have been contracted by `CORP Studios` to perform a compromise assessment in order to identify attackers, malware, and unauthorized access that have bypassed existing security controls. The organization has provided you with the EDR security logs. Use log analytics and filtering techniques to find privilege escalation and token stealing attempts in the data. Based on your findings, answer the questions asked at the end of this section.

The logs have been ingested into the Splunk Instance running on the target (VM). You can start the `splunkd` service manually or run the following command:

```shell
C:\> "C:\Program Files\Splunk\bin\splunk.exe" start
```

Splunk can be accessed in a web browser like MS Edge or Chrome on the target (VM). The URL to access Splunk is as follows:

`Splunk url`: [http://127.0.0.1:8000/en-US/app/search/search](http://127.0.0.1:8000/en-US/app/search/search)

Splunk has two indices which you can access and investigate.

|**Data**|**index**|
|-|-|
|`Windows Security & Sysmon`|main|
|`Simple EDR hooking data`|edr|


