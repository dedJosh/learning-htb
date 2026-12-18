<!-- htb-academy-module: 422 -->

# Introduction
---

Welcome to the Dynamic Code Analysis module, a program designed to equip cybersecurity professionals with the skills needed to analyze and uncover the true behavior of malicious programs. In today’s rapidly evolving threat landscape, understanding how malware behaves at runtime is essential for detecting and mitigating threats effectively. This module provides practical tools and techniques for observing, debugging, and interpreting malware behavior in a controlled environment.

`Note`: This module is a continuation of the`Static Code Analysis` module. It is recommended that you complete the "[Static Code Analysis](https://app.letsdefend.io/training/sections/static-code-analysis)" module first.


---
## What This Module Is About

Dynamic code analysis involves running a program in a controlled environment to observe its behavior in real time. Unlike static code analysis, which examines code without executing it, dynamic code analysis focuses on understanding how malware interacts with the system, makes decisions, and executes its payloads.

In this module, you’ll learn to apply debugging techniques to dissect malware, bypass anti-analysis methods, and uncover hidden functionality. By the end, you’ll feel confident using debugging tools to identify malicious behavior and gain deeper insights into how malware operates.


---
## Who This Module Is Aimed At

This module is designed for:

- `Malware Analysts`: Professionals looking to enhance their skills in analyzing real-world malware samples.

- `Incident Responders`: Experts tasked with detecting and mitigating active cyber threats.

- `Cybersecurity Enthusiasts`: Individuals seeking to understand the inner workings of malware.

- `Reverse Engineers`: Those interested in uncovering the structure and behavior of malicious code.


---
## Final Thoughts

By the end of this module, you’ll have a comprehensive understanding of how to perform dynamic code analysis using advanced debugging tools. You will learn to navigate malware behavior, bypass anti-analysis techniques, and uncover hidden payloads. Whether you’re building new skills or refining existing ones, this module will prepare you to tackle advanced malware threats with confidence and expertise.


# Fundamentals of Dynamic Code Analysis
---

Dynamic code analysis refers to the process of examining a program by executing it in a controlled environment using techniques like debugging to closely observe the functionality of each instruction and its effects on the system. This approach allows analysts to see the malware’s runtime behavior, including how it manipulates memory, interacts with the operating system, or uses external resources like the network.

Unlike static code analysis, which examines code without running it (e.g., by disassembling or decompiling), dynamic code analysis uncovers the true runtime behavior of the program. This is especially crucial for analyzing obfuscated or encrypted code, where malicious functionality is often hidden until execution. By observing each instruction's functionality, analysts gain insights into the malware’s logic, identify triggered events, and examine conditional branches that may only activate under specific circumstances. This granular level of detail enables a deeper understanding of complex or evasive malware, uncovering behaviors that static code analysis alone may not reveal.

In simple terms, static code analysis is like reading a set of instructions without executing them, while dynamic code analysis involves running the code and observing its behavior step by step. For example, if a suspicious program hides its true purpose using encryption, static code analysis might reveal the use of encryption. However, only through dynamic code analysis—by watching the program in action—can we uncover its decrypted, true behavior.


---
## Why is Dynamic Code Analysis Important?

Malware authors often use techniques like obfuscation or encryption to hide the true functionality of their code. This makes it difficult for static code analysis to reveal all aspects of the code’s behavior. Dynamic code analysis bypasses these barriers by directly observing what the code does at runtime, giving us a clear view of its actions and the impact it has on the system. By analyzing each instruction as it executes, analysts can identify conditions that trigger malicious behavior and explore branches of code that might only activate under certain circumstances. This granular view helps uncover sophisticated techniques that static code analysis alone may not reveal, such as hidden payloads, encryption keys, or anti-analysis mechanisms.


---
## What happens when a program is executed?

When a program is normally executed, the operating system loads it from storage into memory. During this loading phase, the program's code, data segments, and any necessary libraries are mapped into the process’s address space in memory. The CPU starts executing instructions from the program’s entry point. As the program runs, it interacts with system resources like memory, files, and network interfaces, and it may make system calls to perform privileged operations.


---
## What is debugging?

Debugging is the process of observing and controlling a program’s execution to understand its behavior and locate issues. In malware analysis, debugging is like shining a flashlight on each step of the malware’s path. Using a debugger, analysts can pause execution (set breakpoints) to examine the program’s state at specific points, inspect memory, and observe register values. This step-by-step examination can reveal hidden functionality, encrypted code, or obfuscation tactics.

The entry point of a program isn’t necessarily where the main action begins. Before control reaches the “main” function, the program goes through an initialization phase called the startup routine. This routine is like a stage crew working behind the scenes, setting up everything the program needs to run smoothly, initializing variables, preparing memory, and configuring the environment. In the eyes of a debugger, this startup routine is the true “entry point” of the program, as it’s the first code that gets executed. Think of it as a warm-up act, ensuring the program’s environment is fully ready before handing off control to the main function, where the primary operations of the program begin.


---
## What happens when a program is loaded into the debugger?

When a program is loaded into a debugger, it doesn’t start executing immediately. Instead, the debugger loads the program’s executable file into memory and sets up an environment that allows the analyst to control the execution. The debugger provides detailed visibility into the program’s structure, including disassembly of the code, memory layout, and access to the program’s entry point. This allows the analyst to set breakpoints, inspect variables, and monitor memory regions before any code runs.

In this section, we covered the fundamentals of Dynamic Code Analysis, focusing on the role of debugging in malware analysis. In the next section, we’ll delve into the features and controls offered by a debugger.


# Debugging with x32dbg_x64dbg
---

As we’ve discussed the importance of debugging in malware analysis and how it reveals a program’s true behavior, in this module, we’ll be using x64dbg as our primary debugger. While there are many debuggers available, each with its strengths and specialized features, x64dbg is widely favored for its balance of power, user-friendly interface, and robust features tailored for analyzing both 32-bit and 64-bit applications. Its open-source nature and active development make it particularly suitable for malware analysis.

In this section, we will explore the features and controls of x64dbg debugger, focusing on the primary components and how they support various aspects of analysis. By the end of this section, you will be able to navigate the interface confidently, set up basic configurations, and locate essential controls to support your debugging tasks.


---
## Download x32dbg/x64dbg Debugger

To get started, visit the [x64dbg download page](https://x64dbg.com/) and download the executable for your system.


![](images/module-422-012.png)


---
## Load the HelloDefenders Sample in the Debugger


#### Identify the Architecture of the Binary

x64dbg tool provides separate executables for 32-bit and 64-bit binaries. To use the correct tool, you first need to identify the architecture of the program you’re analyzing.


![](images/module-422-011.png)


#### Open the HelloDefenders Binary in x32dbg

Since the “HelloDefenders” binary is 32-bit, we will use x32dbg, the 32-bit version of the debugger. Load the binary into x32dbg to begin analysis.


![](images/module-422-010.png)


---
## Overview of x32dbg Interface


![](images/module-422-009.png)


#### Execution Controls


![](images/module-422-008.png)


- `[1] - Open File:` Loads an executable file into the debugger for analysis.

- `[2] - Restart:` Restarts the current debugging session, allowing you to begin from the start of the program.

- `[3] - Stop:` Stop the execution and debugging of the program.

- `[4] - Run:` Starts or resumes program execution until a breakpoint or the program’s end is reached.

- `[5] - Pause:` Pauses the program’s execution at its current state, allowing you to examine memory, registers, and more.

- `[6] - Step Into:` Steps into the next instruction, including function calls, allowing examining of code execution within functions.

- `[7] - Step Over:` Steps over the next instruction, executing function calls as a single step rather than entering them, allowing you to skip over functions without diving into them.

- `[8] - Trace Into:` Steps into the next instruction while also keeping a log of each executed instruction, providing a detailed trace of code execution flow.

- `[9] - Trace Over:` Similar to “Trace Into,” but skips stepping into functions, allowing you to trace the program’s flow without entering each function.

- `[10] - Execute Till Return:` Continues execution until the current function returns, pausing at the return address. This is useful for quickly moving out of a function.

- `[11] - Run to User Code:` Runs the program until it reaches user-defined code, skipping over system and library code. This is helpful to focus on the user-written sections of the code.


#### Data and View Tabs


![](images/module-422-007.png)


The Data and View tabs in x32dbg provide a range of essential panels and tools that facilitate a comprehensive debugging experience. From the CPU panel where we examine disassembled code and registers, to the Memory Map and Call Stack that reveal memory layouts and function calls, these features give us critical insights into the program’s behavior. Other panels, such as Log for debugging messages, Breakpoints for execution control, Symbols for identifying functions, and Threads for managing concurrent operations, each serve unique purposes in dissecting the target program. While these tools cover various aspects of analysis, we’ll focus on the most important ones as we delve deeper into specific malware behavior and explore how each of these can reveal hidden patterns and functions within malicious code.


#### Disassembly Window


![](images/module-422-006.png)


In the CPU Instruction Window, we can see a detailed breakdown of the disassembled code. Key elements include the EIP (instruction pointer) marker, which highlights the current instruction that the CPU is set to execute. The arrows indicate jumps or branches in the control flow, visually mapping out the code’s execution path. Each line shows the memory address of the instruction, followed by its opcode in hexadecimal format, and the assembly instruction with its operands. Additionally, next to each instruction, we have a breakpoint indicator that allows you to easily set or clear breakpoints at specific instructions to pause execution at those points for closer inspection. On the far right, we see comments or contextual information, often showing referenced data such as strings, file paths, or function names.


#### Registers and Flags Window


![](images/module-422-005.png)


The Registers and Flags window provides a real-time view of the CPU's state during debugging. The Registers section shows values in key CPU registers, essential for tracking data flow, function calls, and program control. The Flags section displays the status of CPU flags, which affect conditional operations like jumps and comparisons. This window updates continuously as the program runs, enabling analysts to trace data manipulation, monitor decision-making logic, and observe code interactions with system resources.


#### Stack Window


![](images/module-422-004.png)


The Stack window shows the current contents of the stack, a memory area used to store temporary data like function arguments, return addresses, and local variables. Each entry in the stack window displays an address, the value stored at that address, and often the data type or content it represents. The stack grows and shrinks as functions are called and returned, with new data being “pushed” onto the stack and removed or “popped” off as needed.

The additional window, which we will address as the Arguments window, interprets and displays function arguments based on the selected calling convention (e.g., stdcall). This helps identify parameters passed to functions for easier understanding. The drop down allows changing the calling convention, and the number next to it controls how many stack entries are displayed. The "Unlocked" checkbox lets you fix the view to focus on specific entries as the stack changes.


#### Memory Dump Window


![](images/module-422-003.png)


The Memory Dump (Heap) Window displays the raw contents of a memory region, often used to examine data in the heap, stack, or other memory sections. Each line shows an address, followed by the hexadecimal representation of the data at that address, and an ASCII representation if the data is printable. The Dump tabs (e.g., Dump 1, Dump 2) allow users to view different memory regions simultaneously, making it easy to switch between and analyze multiple sections of memory. This window is essential for analyzing memory layout, identifying embedded strings, and tracking data values during runtime in malware analysis.


#### Current Instruction Info Window


![](images/module-422-002.png)


The Current Instruction Information Window (or Context Pane) provides information about the currently selected instruction, including memory values, register contents, and any referenced strings or symbols. It displays contextual data such as whether a jump is taken or not taken, associated module names, and source information if available. It offers immediate insights into the purpose and effects of an instruction, allowing for quick understanding of its role in the program’s execution flow.


#### Command and Status Bar


![](images/module-422-001.png)


- `Command Bar:` Allows to enter custom commands to control the debugger, execute assembly instructions, or query information. Commands are typically separated by commas, allowing you to execute individual instructions, modify register values, set breakpoints, or alter memory directly.

- `Status Bar` : Located below the Command Bar, the Status Bar shows the current state of the debugger.

In this section, we explored the interfaces, features, and controls of the x64dbg Debugger. In the next section, we will cover the general concepts of debugging, building a solid foundation before we start analyzing malicious programs.


# General Debugging Concepts
---

In this section, we’ll explore foundational debugging concepts that are essential for analyzing malicious programs. Understanding these core principles will provide a strong foundation for understanding and uncovering malware behavior effectively.


---
## Loading the Program

When analyzing malicious programs in a debugger, there are two primary methods for loading the program: attaching to an active process or launching the program directly within the debugger.


#### Attach to Active Process

Attaching to an active process means linking the debugger to a program that is already running on the system. This method is useful if the malware is already executing and you want to analyze its behavior or if you want to debug a process that has been affected by the malware, such as when the malware injects itself into another application.


![](images/module-422-017.png)


To attach to an active process, go to “File > Attach” (or press “Alt + A”). This opens a dialog displaying all currently running processes on your system. From this list, select the process you want to debug and click Attach. Once attached, it will pause or "suspend" the selected process, allowing you to investigate its current state.

Keep in mind that if you close the debugger while attached to a process, the process will also terminate. To prevent this, you can detach from the process by going to “File > Detach” (or pressing “Ctrl + Alt + F2”). Detaching ensures that the process will continue running normally even after the debugger is closed.

`Note:` x64dbg is used here because the operating system is 64-bit, allowing it to handle 64-bit processes. It's crucial to match the debugger's architecture with the OS and target process to access process data accurately. Additionally, ensure the debugger has the necessary privileges, as elevated permissions are often needed to fully analyze certain processes.


#### Launching in Debugger

This approach is ideal if you want to see everything the malware does from the very beginning, from its initial setup and configuration to its early-stage behaviors. Many pieces of malware perform critical actions right at startup, like unpacking or decrypting themselves to bypass detection.


![](images/module-422-016.png)


To launch an executable in the debugger, go to “File > Open” and load the file you want to debug. Once selected, the debugger will start the program and automatically pause it at the entry point, allowing you to begin your analysis from the very first instruction.


---
## Program Entry Point

When a program is loaded in a debugger, it experiences several pauses before reaching the “main” function. The first pause typically occurs at the entry point, which is the initial setup or startup routine—not necessarily the “main” function of the program. This routine configures the runtime environment, handling tasks like memory setup, library loading, and system variable initialization. Debuggers pause here, allowing you to examine these foundational tasks. Additional brief pauses may follow as the debugger and OS manage system-level setup, such as module loading and dependency resolution, providing insight into pre-execution steps before “main” function is reached.


![](images/module-422-015.png)


To have the debugger jump directly to the program’s main entry point, go to “Options > Preferences > Events” and uncheck all options except for Entry Breakpoint. This configuration will skip pauses at system functions, TLS callbacks, and other preliminary steps, allowing the debugger to stop directly at the program's entry point when the executable loads. This configuration works well for most malware analysis tasks unless the malware uses specific anti-debugging techniques in the early stages.


---
## Single Stepping

Single-stepping is a debugging approach that allows you to advance through code one instruction at a time, giving you precise control over the program’s execution. By pausing after each command, you can observe changes in memory, registers, and control flow with exceptional detail. This technique is valuable for investigating specific parts of a program where you suspect important actions occur or where complex behavior needs close inspection.

However, single-stepping is best used selectively. In large or complex programs, stepping through every line would be overwhelming and time-consuming. Instead, it’s often more efficient to focus on critical sections or suspicious areas of code that are central to understanding the program’s function. Single-stepping offers a microscope into the code, but it’s essential to know when to zoom in and when to pull back to maintain a clear view of the program’s overall behavior.


---
## Step Over and Step Into

“Step Over” and “Step Into” are two essential commands in debugging that allow you to control how deeply you inspect a program's execution, especially when it comes to functions.


#### Step Over

“Step Over” executes the current line of code and moves to the next one, but if the current line includes a function call, it will complete the entire function in one step without entering it. This command is useful when you’re not interested in the inner workings of a function and only want to observe its impact on the program as a whole.


#### Example


![](images/module-422-014.png)


If you choose to “Step Over” the call instruction, the debugger will execute the entire “URLDownloadToFileA” function without going into its internal details. After execution, it will pause at the next line (sub esp,14), allowing you to continue analyzing the code flow after the function call.

Step Over is useful here if you’re only interested in seeing whether the function succeeds and what effect it has on the program’s state (e.g., if a file was downloaded successfully) without examining how the function performs the download.


#### Step Into

“Step Into” allows you to enter a function and examine each line within it. When you use “Step Into” on a function call, the debugger moves into the function and pauses at its first line, allowing you to step through each instruction within that function. This command is useful when you need to investigate the details of the function’s operations.


#### Example


![](images/module-422-013.png)


Alternatively, if you choose “Step Into” on this call, the debugger will take you inside the “URLDownloadToFileA” function, letting you examine each instruction within the function. This approach is useful if you suspect that function might contain additional layers of functionality, such as custom code injections or obfuscation, that require closer inspection.

Typically, “Step Over” is used for Windows API calls, as their functionality is well-documented and predictable, allowing you to skip their internal details and focus on the result. “Step Into” is preferred for custom or unfamiliar functions, as it lets you examine each instruction within the function, which is crucial for understanding unique or potentially malicious behavior.


---
## Breakpoints

Breakpoints are a debugging feature that allows you to pause the execution of a program at specific instructions. They enable a debugger to halt the program’s flow temporarily, giving you the opportunity to inspect the state of variables, memory, CPU registers, and the call stack at that exact moment. Multiple breakpoints can be set throughout the code, and the program will pause execution each time it encounters one, providing granular insights across different stages of execution.


#### Software Breakpoints

x64/x32dbg inserts a “0xCC” (INT 3) interrupt instruction at the specified address in the code. When execution reaches this address, the program halts. Software breakpoints are ideal for general-purpose debugging and can be set on any executable instruction. They’re easy to set and remove dynamically. However, since software breakpoints modify code, they may be detected by anti-debugging mechanisms.


#### Hardware Breakpoints

Hardware breakpoints use the CPU’s debug registers to monitor memory addresses without modifying code. They can be set on read, write, or execution specific addresses. It is useful when you need a stealthier option, as they do not alter program code and are harder for anti-debugging techniques to detect. They are also ideal for monitoring memory accesses. However, the CPU supports only a limited number of hardware breakpoints (typically 4), so they’re often reserved for critical sections.


#### Memory Breakpoints

Memory breakpoints monitor memory accesses by setting the memory protection on a specific region. When the malware or program tries to access this memory, an exception is raised.


#### Conditional Breakpoints

x64dbg allows you to set conditions for breakpoints, which means the program will only pause when a specific condition is true (e.g., when a register or variable holds a certain value). It is useful for targeting very specific situations, such as when a variable equals a particular value or a specific branch of code is reached. This reduces interruptions and helps focus on critical points in the code.


---
## Modifying Execution

A debugger gives you the ability to modify a program’s behavior while it’s running. By altering instructions, variables, or memory values, you can bypass restrictions, explore alternate code paths, or test how the program behaves under different conditions. Common techniques include:

- `Instruction Patching` : Modify jumps or conditions to control program flow, useful for bypassing checks or anti-debugging measures.

- `Variable and Register Modification` : Set values to meet conditions or unlock hidden behaviors, revealing restricted parts of the code.

- `API Call Redirection` : Redirect functions (e.g., network calls) to safely observe and control program actions.

- `Skipping Instructions` : Bypass delays or anti-debugging routines by advancing past specific code sections.

In this section, we covered the core concepts of debugging. In the next section, we’ll apply these concepts by analyzing the “HelloDefenders.exe.bin” file using a debugger, gaining deeper insights through hands-on practice.


# Debugging HelloDefenders Sample
---

## Locating Main Function

When you load the “HelloDefenders” binary in x32dbg, the program would usually pause at the system breakpoint during the startup phase-unless you've already adjusted the “BreakOn” settings, as we covered in the last section.


![](images/module-422-032.png)


To jump to the program's main function, you can either adjust the BreakOn settings and restart debugging, or directly enter the main function's starting address (identified from static code analysis) using the "Goto Expression" feature.

Press the “CTRL+G” key to open the “Enter expression to follow” dialog box. Then, type in the address you want to go to - in this case, the first instruction of the main function, which is “0040157B”.


![](images/module-422-031.png)


We can see that this code matches the main function of the program we viewed earlier in the Cutter disassembler. This is where the core functionalities of the program are residing.


---
## Referencing Strings

Similarly, if we've identified an interesting string within the program, we can use the string references feature to locate it and set a breakpoint at that location. This way, we can catch the program as it accesses that specific string.


![](images/module-422-030.png)


In the disassembly window, right-click and choose “Search for > All Modules > String References” to bring up all the strings present in the program. Find the string "Hello, LetsDefenders!" and set a breakpoint on it by pressing F2 or by right-clicking and selecting “Toggle breakpoint”.

Now, when we run the program in the debugger, it will pause at the CPU instruction where the specified string is referenced.


![](images/module-422-029.png)


If we step over two instructions, stopping just before the puts function is executed, we’ll see that the instruction where we set the breakpoint has moved the string value from address “0x40405F” into the stack (esp). The next instruction, “call puts”, prints the string to the console. We can confirm this by checking the terminal console, where the string appears. Additionally, we can see that the EAX register holds the value 0, indicating that the [puts function](https://learn.microsoft.com/en-us/cpp/c-runtime-library/reference/puts-putws?view=msvc-170#:~:text=Returns%20a%20nonnegative%20value%20if%20successful) call executed successfully.


---
## Manipulating Memory Data


![](images/module-422-028.png)


Restart the program and let it run until it pauses at the same "Hello, LetsDefenders!" string reference breakpoint. Right-click on the instruction, then go to “Follow in Dump > *.0040405F”. This will display the ASCII value of the data stored at that memory address, allowing you to directly view the string in the memory dump.


![](images/module-422-027.png)


We can change this value to make the program print a different output. Right-click on the ASCII value in the memory dump window, go to “Binary > Edit”, and modify the ASCII content.


![](images/module-422-026.png)


Now, if we step over the print instruction, we'll see that the program's output has changed to reflect our modified string. This is just one way we can alter the program’s content for various purposes, as we discussed in the previous section. By modifying specific values in memory, we can influence how the program runs and interacts, opening up a range of possibilities for testing and exploration.


---
## Analyzing Further

So far, we've seen that the program displays a greeting on the console, which we've been able to modify. Let’s dive deeper into the analysis to uncover more about its functionality and behavior.


![](images/module-422-025.png)


If we keep stepping over the instructions until the value “0” is moved into the EAX register, we'll notice that the program performs a comparison, followed by a conditional jump. After this, it prints a message to the console and calls the function at address “0x401530”. This function initiates a file download and corresponds to the “_downloadFile” function we identified during static code analysis in Cutter disassembler.

The program’s default behavior is to always take the jump because the cmp instruction at “0040159D” is hard-coded in the program. To change this, we can modify the instructions to force the program into the "false" branch of the conditional code block. This will allow us to explore how the program behaves when the condition is not True.


---
## Manipulating Program Logic


![](images/module-422-024.png)


There are several ways to force the program to execute the false branch. Since the program compares the value “1” to the value at the address “esp+1c”, one approach is to manipulate the value at “esp+1c”, as shown in the image above.


![](images/module-422-023.png)


Another way to execute the false branch is to modify the comparison value “1” itself, so it no longer matches the value at “esp+1c”, as shown in the image above. Alternatively, we can alter the flow by manipulating the JMP instruction—specifically, by setting the ZF (Zero Flag) to 0, which will make it appear that the comparison was false.


![](images/module-422-022.png)


After applying any of these modifications, if we continue executing the program, we’ll see that the false branch simply prints a different message to the console, then proceeds to the epilogue and exits, as illustrated in the image below.


![](images/module-422-021.png)


---
## Program Patches

We've seen that debugging often involves restarting the program multiple times. If you've made changes to the program and want to keep them for future sessions, the patch feature in x32dbg is incredibly useful.

So far, we’ve updated the string to “abcde, LetsDefenders!” and changed the comparison value to “0”. Let’s export these modifications as a patch file, so we can easily import them whenever needed. This way, our changes will load automatically, saving us the time of reapplying them manually.


![](images/module-422-020.png)


Once you've made the modifications, go to “File > Patch file”. In the patches window, select the specific changes you've made, then choose to “Export” the file.


![](images/module-422-019.png)


Now, when we restart the program, we can go to “File > Patch file” and import the patch file we previously exported. This will automatically reapply all the modifications we made, so our changes are instantly in effect without needing to redo them manually.

`Note:` We can also save our modifications directly as a binary file by choosing the “PatchFile” option instead of “Export”. This way, we can load the modified binary itself in future sessions, with all changes already applied.


---
## Mnemonic Brief

In x32dbg, the "Show Mnemonic Brief" option provides a concise summary of each instruction’s purpose directly within the disassembly view.


![](images/module-422-018.png)


When enabled, this feature shows brief descriptions or hints for instructions like MOV, PUSH, CALL, etc. allowing you to quickly grasp what each instruction does without having to look up individual opcodes.

In this section, we explored key debugging concepts while analyzing the functionality of the “HelloDefenders” program. In the next section, we’ll apply these concepts to the debugging of a malware sample.


# Debugging a Sample
---

In this section, we’ll examine a sample malicious executable to further explore the functionality of a debugger while analyzing common malware techniques. The sample, "Debugging_Sample.exe," is included in the lab machine. (C:\Users\LetsDefend\Desktop\CourseFiles\Debugging_Sample.exe)

`Note` : Please ensure you are working in a secure, isolated environment designed for malware analysis to prevent any potential risks.


---
## Sample Execution


![](images/module-422-043.png)


If we run the “Debugging_Sample.exe” program by simply double-clicking it, we’ll only see a calculator app open. No malicious activity seems to occur, not even in the background. But does this mean the sample is a legitimate file? By the end of this section, we’ll have the answer.


---
## Load the Program in Debugger

To start debugging the “Debugging_Sample.exe”, load it into x32dbg. Since we've already configured the Break On preference, the debugger will stop at the program's AddressOfEntryPoint.

To locate the program's crucial functionalities, you can either begin by identifying suspicious intermodular calls and set breakpoints on them.

- Right-click in the disassembly window.

- Navigate to “Search for > All Modules > Intermodular Calls”.

- Look for API calls like “IsDebuggerPresent”, “GetTickCount”, “GetFileAttributesA”, etc., and set breakpoints on these instructions.


![](images/module-422-042.png)


Another option is to use Cutter disassembler to find the “main” function and start debugging directly from its address. However, keep in mind that many malicious programs have important and interesting code in their initialization phase. While jumping straight to the “main” function can make things easier to understand, it’s still a good idea to pay attention to what happens during initialization to get a full picture of the program’s behavior.

You can use the “Goto” feature by pressing “CTRL + G” or entering the command “g 0x004018e2” in the command bar to jump directly to the instruction.


![](images/module-422-041.png)


If you switch to the Graph View (Shortcut: G), you can observe the program's flow more clearly. From the graph, it appears that this sample may include a potential kill switch right at the start of its main functionality. Let’s keep this in mind as we proceed with debugging the program.


![](images/module-422-040.png)


---
## Anti-VM Code


![](images/module-422-039.png)


Examining the code, we can see that the call to “debugging_sample.4019D0” is primarily for initialization. The actual kill switch logic resides in the function “debugging_sample.4015AF”.

If you step into “debugging_sample.4015AF”, you’ll notice the program checks for Virtual Machine-related file paths in the file system using “GetFileAttributesA”. If “GetFileAttributesA” succeeds, it sets the EAX register to “1”. The program then compares EAX with itself (test EAX, EAX) to decide whether to jump.

In this case, since EAX is set to “1”, the Zero Flag (ZF) is cleared (set to 0), which means the program does not take the jump. Instead, it proceeds to call the function “debugging_sample.401658”. This indicates that the program detects a virtualized environment and takes a specific execution path based on this check.


![](images/module-422-038.png)


If we step into the “debugging_sample.401658” function, we can observe that it simply creates a process to launch the “calc.exe” program and then exits gracefully. This is a simple technique used to detect the presence of a Virtual Machine. In the following module in this Malware Analysis path, we will explore more advanced and sophisticated Anti-Analysis techniques designed to bypass detection and hinder analysis.


---
## Anti-Debugging Code

Let’s modify the Zero Flag (ZF) after the Anti-VM function call to force the program to continue its execution instead of exiting.

With this change, the program will proceed to call the function “debugging_sample.401564”. Upon examining the code in this function, we can see that it simply calls the “IsDebuggerPresent” API. This indicates that the program is attempting to detect if it is being executed in a debugger environment.


![](images/module-422-037.png)


Based on the result of “IsDebuggerPresent”, the program makes a jump decision similar to the Anti-VM check.

To bypass this, we can modify the Zero Flag (ZF) again, forcing the program to continue its execution rather than taking the Anti-Debug jump. This allows the program to proceed and execute the next function, “debugging_sample.401573”.


![](images/module-422-036.png)


In the “debugging_sample.401573” function, the program uses a timing discrepancy check to detect if it's being debugged.

- It calls the “GetTickCount” API to get the system uptime in milliseconds.

- Then, it pauses for 120 milliseconds (0x78 in hex) using the Sleep function.

- After that, it calls “GetTickCount” again to check the updated system uptime.

- Finally, it compares the two values. If the difference is more than 120 milliseconds, the program assumes it's being debugged, since stepping through instructions in a debugger often causes delays.

You can test this behavior by stepping into the code and using “Run Until Return” to allow the function to execute naturally. Then, compare the results with stepping through each “GetTickCount” call to observe how debugging affects the timing. After the “movzx eax, al” instruction, check the EAX register to see the result of the time difference. This value will indicate whether the program considers the timing discrepancy acceptable or if it has detected a debugger.

If you step over the “debugging_sample.401573” function, the program won’t detect debugging. This is because the detection is limited to the function’s execution and doesn’t impact the overall debugging session unless the check is specifically triggered.


---
## Deceiving MessageBox

If we step into the “debugging_sample.401573” function and trigger the debugging detection, the program flow will lead to the “debugging_sample.401626” function. This function contains the code that is executed if either the “IsDebuggerPresent” or the “GetTickCount” check detects the presence of a debugger.


![](images/module-422-035.png)


The “debugging_sample.401626” function triggers an error message, as shown in the image above, and then terminates the program.

From this, we understand the program's behavior:

- `Anti-VM Check:` First, the program checks if it is running in a Virtual Machine. If it detects a VM, it attempts to mislead the analyst by opening the Calculator app.

- `Anti-Debug Check:` Later, if the program detects that it is being debugged, it tries to deceive the analyst further by displaying an error message and gracefully exiting the program.

This demonstrates how the program employs simple anti-analysis techniques to evade debugging and hinder anyone attempting to analyze its behavior.


---
## Malicious Function

Once we bypass the anti-analysis techniques, we can proceed to examine the “debugging_sample.401725” function, which is responsible for carrying out the program's malicious operations.


![](images/module-422-034.png)


The “debugging_sample.401725” function simulates a Command and Control (C2) server operation. It begins by initializing the IP address and port, setting the target server to 127.0.0.1 on port 4444, as shown in the image. Next, it sets up the Winsock environment by calling “WSAStartup”, preparing the system for network communication. The function then creates a TCP socket and attempts to connect to the C2 server at the specified IP and port. Once the connection is established, it transmits system information to the server. Finally, it cleans up by closing the socket and releasing Winsock resources.


---
## C2 Simulation


![](images/module-422-033.png)


We can demonstrate this behavior by using the [netcat](https://nmap.org/ncat/) tool to set up a network listener on port “4444” on the same machine, as the program uses the loopback address “127.0.0.1” as the C2 Server. By stepping over the “debugging_sample.401725” function, we can trigger the Command and Control (C2) simulation, allowing us to observe the connection and capture the transmitted data, as shown in the image.

In this section, we demonstrated the debugging of a binary that utilized anti-analysis techniques to evade detection and deceive analysts. This highlights the power of debugging as a critical tool for exposing a program’s hidden functionality and uncovering its true behavior.


# Practical Lab
---

## Scenario

An employee at your organization reported downloading an “archiver tool” from an unverified source. According to the report, when the program was launched, a terminal window briefly appeared on the screen before closing. Shortly afterward, a “ransom note” window appeared, as shown in the image below, demanding a key to unlock their data. The employee, unsure of what happened or if any files were affected, immediately reached out for help. As a malware analyst, your task is to investigate the program and determine if it poses a threat.


![](images/module-422-044.png)


---
## Available Resources

- `Debugger:` x32dbg

- `Binary:` Challenge.exe


---
## Lab Notes

- Use the file "Challenge.exe" to solve all the questions.

- `File Location` : C:\Users\LetsDefend\Desktop\QuestionFiles\Challenge.exe


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/practical-lab-b3b375a9"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Dynamic Code Analysis
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/dynamic-code-analysis"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


