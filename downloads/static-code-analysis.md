<!-- htb-academy-module: 416 -->

# Introduction
---

## Overview

This module is designed to take you deeper into the intricacies of malware analysis and reverse engineering. Building on foundational knowledge from previous modules, we will explore complex code analysis techniques and dissect real-world malware examples using disassembler tools like Cutter. The focus will be on understanding the functionalities of malware behavior through static code analysis and honing the skills necessary to perform expert-level malware investigations.


---
## Prerequisites

Before we get started, it’s important that you have a good grasp of a few key concepts covered in earlier modules of this Malware Analysis Path:

- `Knowledge of Operating Systems:`A solid understanding of operating system principles, especially Windows, is essential for comprehending how malware interacts with system resources and APIs.

- `Registers and CPU Instructions:` Familiarity with how CPU instructions interact with registers to process data is important. This knowledge is vital for understanding the low-level workings of a system.

- `Basics of Assembly Language:`A foundational understanding of x86 assembly language is necessary. This includes recognizing common instructions and knowing the responsibilities of different registers.

- `Basic Understanding of Programming:`Familiarity with programming concepts and constructs, particularly in languages like C or C++, will aid in understanding how malware is written and functions.

This module will build on these fundamentals and go into greater detail, particularly focusing on the aspects that are most important for static code analysis. If you’re comfortable with these topics, you’ll find it much easier to follow along and get the most out of the material that will be covered in this module.


---
## Hands-On Participation

In addition to covering theoretical aspects, this module encourages active participation through practical exercises. You’re expected to follow along with guided hands-on analysis, applying what you learn by dissecting samples in a controlled environment. This approach not only reinforces the material but also enhances your analytical skills in real-world scenarios. So, be prepared to dive in and get your hands digitally dirty, it’s the best way to truly grasp the intricacies of static malware analysis!


---
## Final Thoughts

As we embark on this journey through static code analysis, remember that patience and persistence are key. Analyzing malware at a low level can be challenging, and it’s easy to get lost in the details of each instruction. However, the goal is not to understand every single line but rather to interpret the program as a whole. Focus on grasping the overall functionality and behavior of the code, this approach will lead to more efficient and insightful analysis. By the end of this module, you’ll have not only a solid foundation in static code analysis but also practical experience in uncovering and interpreting malware functionality.


# Fundamentals of Code Analysis
---

Up to this point, we've covered basic static and dynamic analysis techniques to gain an understanding of malware's behavior and functionality. However, there are still areas that remain unclear—such as the specific actions the malicious file performs behind the scenes. To address these uncertainties, we'll now transition into code analysis. This phase involves examining the internal structure and code of the malware to uncover its true intent and any hidden operations. By doing so, we'll gain a deeper, more accurate understanding of its behavior at the code level.

Starting with basic static and dynamic analysis is important because it helps us get a good grasp of the malware's features and observable behavior. This initial step also points us in the right direction, showing which parts of the code deserve closer attention as we move forward with deeper analysis.


---
## Different Methods of Code Analysis

- `Static Code Analysis` : This method involves examining the malware’s code using a disassembler and decompiler without executing the file. It provides insight into the program’s structure, logic, and functionality at the code level.

- `Dynamic Code Analysis` : Dynamic code analysis takes things a step further by using a debugger to observe the malware’s execution in real-time. This approach allows analysts to step through the code, inspect the flow of execution, set breakpoints, and examine memory and register states. It offers a detailed look at how the malware operates, including behaviors like data manipulation and anti-analysis techniques that may be hidden from static analysis alone.


---
## Key Terminologies

- `Disassembling` : Disassembling is the process of converting binary machine-level instructions into low level assembly language, which is easier for humans to interpret. Disassemblers are tools designed for this task and go beyond basic translation by distinguishing between code and embedded data, adding comments, labels, and other helpful annotations for reverse-engineering.

- `Decompiling` : Decompiling takes it a step further by attempting to recreate the original high-level source code from the binary. It provides a more readable approximation of the program, usually in languages like C or C++. However, decompilers can struggle with complex or heavily obfuscated malware, which is why a strong understanding of assembly language remains crucial for in-depth analysis.

- `Debugging` : Debugging enables analysts to execute the code step by step, set breakpoints, and inspect memory, registers, and variables in real-time. This functionality helps in closely monitoring the program's behavior, identifying bugs, vulnerabilities, or malicious operations that aren't apparent through static analysis alone.


---
## Lifecycle of a Malware


![](images/module-416-001.png)


The lifecycle of malware outlines the various stages that malicious software (or any software) undergoes, from its creation as source code to its execution on a target system.

- `Source Code:` The life cycle begins with the malware being written as source code by the attacker. This source code is written in a programming language like C, C++, Python, or assembly and includes the logic and instructions that define the malware’s intended behavior, such as payload delivery, propagation mechanisms, and evasion techniques.

- `Compiler/Assembler` : Once the source code is ready, it must be transformed into a format the computer can execute. For higher-level languages (like C or C++), this is done through a compiler, while assembly language code is processed by an assembler. The output is machine code, which the computer can understand. This machine code is stored in an object code format, which is a low-level, binary version of the malware’s instructions.

- `Object File:` At this stage, the malware exists as an object file, which is an intermediate binary file. The object file contains machine-level instructions but is not yet executable. It may include references to external libraries or functions that are needed for the malware to operate, but it still requires linking to become a complete program.

- `Linker:` The linker combines one or more object files, resolves external references, and links in required libraries to create an Executable File. The output is a standalone executable program or malware binary ready for execution.

- `Executable File:` The final output is the executable file. This file contains all the necessary code, data, and instructions for the malware to carry out its malicious actions, such as infecting the system, spreading to other systems, stealing information, or performing destructive activities.

- `Load into Memory:` When the malware runs, it may load dynamic libraries (e.g., DLLs) to access system functions like networking or file handling. These libraries are loaded during execution, allowing the malware to remain compact and utilize system resources without embedding all functionality in the executable.


---
## Conclusion

In this section, we examined the fundamentals of code analysis, emphasizing the importance of various analysis methods and the overall lifecycle of malware. In the next section, we will review the key concepts of x86 assembly language, including its structure and common instructions.


# x86 Assembly Recap
---

## What is Assembly Language?

Assembly language is a low-level programming language used to communicate with a computer’s hardware. Unlike high-level languages such as Python or Java, assembly is much closer to the machine’s native language (binary code). While this makes it highly efficient and powerful, it is also more challenging to read and understand due to its complexity.


![](images/module-416-015.png)


Malware is typically written in high-level languages like C or C++, but once compiled, it’s transformed into machine code (a set of binary instructions). These instructions are executed by the CPU. To analyze and understand the actions of malware, analysts often use disassemblers to convert the machine code back into assembly language, making the malware's behavior more interpretable for human analysis.


![](images/module-416-014.png)


---
## Key Reasons for Using Assembly in Malware Analysis


#### Understanding Low-Level Operations

Assembly language provides insight into how malware interacts with system resources like memory, files, and networks at the machine level. It allows analysts to see precise instruction sequences, function calls, and memory operations that are often hidden or abstracted away in high-level languages. This low-level view is essential for understanding how malware manipulates the system.


#### Identifying Malicious Intents

In malware analysis, the source code is almost never available. To uncover the malware's purpose, analysts must reverse engineer the compiled binary code into a readable form, typically Assembly. Tools like Ghidra or Cutter are used to disassemble machine code back into Assembly. By analyzing the Assembly instructions, analysts can understand logic flows, identify functions, and determine the specific tasks the malware is programmed to perform.


#### Detecting Obfuscation and Anti-Analysis Techniques

Malware often employs obfuscation and anti-analysis methods such as packing, encryption, and code mutation to make analysis more difficult. These techniques operate at the machine code level, where Assembly knowledge becomes crucial. Analysts skilled in Assembly can spot control flow manipulations, jumps, and patterns of obfuscation, enabling them to bypass these barriers and reveal the malware’s true behavior.


---
## Why don’t we just Decompile the Binary?

- `Loss of High-Level Information:` When source code is compiled into machine code, key details like variable names and function structures are stripped away. Decompilers struggle to recover these, making the resulting code less readable and lacking important context.

- `Obfuscation Techniques:` Malware authors use techniques like encryption, packing, and instruction substitution to hide their code. These distortions can confuse decompilers, while assembly gives a clearer look at what’s really going on under the hood.

- `Compiler Optimizations:` During compilation, optimizations are applied that change the structure of the code, making it harder for decompilers to recreate an accurate high-level version.

- `Anti-Decompilation Techniques:` Many malware samples include techniques specifically designed to break decompilers, such as junk code or complex control flows. These tactics are easier to recognize and bypass when analyzing assembly.

- `Granular Control and Precision:` Assembly offers a detailed view of the malware’s behavior at the instruction level, allowing analysts to trace its execution flow and uncover hidden operations. This level of precision is crucial for fully understanding malicious functionality.

Assembly is the closest approximation to the "source of truth" in reverse engineering, providing essential insights into how malware interacts with hardware and system resources. Understanding assembly is crucial for deep code analysis, reverse engineering, and uncovering the behavior and intent of malware.


---
## Syntax Styles

Assembly language syntax can vary based on the platform, assembler, and CPU architecture. The two most prevalent syntax styles for x86 assembly are “Intel” and “AT&T” syntax. In this module, we'll focus only on Intel syntax to simplify our discussions and to focus on the core concepts of code analysis.

The key takeaway is to prioritize mastering the principles of code analysis itself. While differences between syntax styles and tools exist, they are relatively minor and can be learned as you progress.


---
## Intel Instruction Format


![](images/module-416-013.png)


`Note` : Here, the Square brackets ([ ]) depict that the component is optional. Mnemonic is the only mandatory component in an assembly instruction.


![](images/module-416-012.png)


#### Label (Optional Component)

- Labels are used to mark specific points in the code, such as loops, jump targets, or function entry points.

- Labels typically end with a colon ( `:` ) and are used by jump or call instructions to identify where to jump or branch.

Labels are displayed differently depending on the disassembler being used. For example, in Ghidra, labels may appear as “someLabel: `` or in hexadecimal format, such as “0x00401234:”. In Cutter, labels are typically prefixed with “sym.”, and are displayed as “sym.someLabel”.


#### Mnemonic

- The mnemonic is the instruction that tells the CPU what operation to execute, such as MOV (move data), ADD (addition), or JMP (jump).


#### Operands (Optional Component)

- Operands are the data or addresses on which the mnemonic (instruction) operates. The number of operands depends on the instruction type (0, 1, 2, or even 3 operands).

- In x86 assembly, operands are usually registers (e.g: EAX), immediate values (e.g: 0x1044), or memory location (e.g: [1234h]).


#### Comments (Optional Component)

- Comments start with a semicolon ( `;` ) and everything following the semicolon on the same line is ignored by the assembler.

- Comments are used to explain the code, making it easier to understand and maintain.


#### Operand Order

The operand order specifies where the data should go and what data should be used. Intel syntax uses the “Destination, Source” format. This means that the first operand is the destination, and the second operand is the source.

In the above example, EAX

is the Destination and 5

is the Source. This instruction will move the value 5 into EAX register:

- `MOV:` The mnemonic (instruction) that tells the CPU to move data.

- `EAX:` The destination register — this is where the value will be stored.

- `5:` The source value — this is the value that will be moved into EAX.


---
## Memory Addressing Modes

A pointer is a variable or register that holds the memory address of another value. Instead of holding the value itself, it "points" to the address where that value is stored in memory.

Accessing the value at that address is called dereferencing. In x86 assembly, dereferencing is done using square brackets [ ].

Let’s understand how it is different from immediate or register operand with an example:


#### Register to Register Instruction


![](images/module-416-011.png)


In the above example, This instruction copies the value stored in the EBX register directly into the EAX register. It simply copies data between two registers without interacting with memory.

After executing these instructions:

- `EBX = 10`

- `EAX = 10`


#### (Indirect) Memory to Register Instruction


![](images/module-416-010.png)


In this example, the last instruction dereferences [EBX], treating it as a pointer to a memory address. It moves the value stored at the memory location pointed to by EBX

into EAX.

The instruction does not move the value of EBX itself but rather moves the value stored at the memory address contained in EBX.

After executing these instructions:

- EBX contains the address “0x1000”.

- The memory at address “0x1000” contains the value 20.

- EAX now contains the value 20, which was read from memory at “0x1000”.


#### (Direct) Memory to Register Instruction


![](images/module-416-009.png)


In this example, the instruction accesses the direct memory address “0x1000” and moves the value stored at that address into EAX. This is referred to as direct memory addressing because the address is specified directly in the instruction without using any registers.

After executing this instruction:

- If memory location “0x1000” contains the value 10, then EAX will be equal to 10.


#### Effective (Calculated) Addressing Instruction

Effective Addressing (or calculated addressing) is used to compute memory addresses dynamically based on one or more registers and optional constants. The effective address is calculated using the following formula:


![](images/module-416-008.png)


- `Base:` A register that holds the base address, usually containing a starting address.

- `Index:` A register that holds an offset value, often used to step through elements in an array. (e.g: ESI)

- `Scale:` A constant multiplier (1, 2, 4, or 8) used to scale the index. (e.g: 4 for 4-byte integers).

- `Displacement:` A fixed constant value added to the address. (e.g: 8)


#### Example


![](images/module-416-007.png)


In this example, the effective address is calculated using a base register EBX, an index register ESI multiplied by 4, and a displacement value of 8.


![](images/module-416-006.png)


This instruction will access memory at address “0x1010” and move its value into EAX.

You'll frequently come across effective (calculated) memory addressing while analyzing malware. This addressing mode is commonly used and is important to understand when performing reverse engineering.


---
## Common CPU Instructions


#### Data Movement and Manipulation Instructions


![](images/module-416-005.png)


#### Arithmetic Instructions


![](images/module-416-004.png)


#### Control Flow Instructions


![](images/module-416-003.png)


![](images/module-416-002.png)


---
## Conclusion

In this section, we took a fresh approach to revisit the essential concepts of x86 assembly, deepening our understanding of its intricacies. In the next section, we will install and explore the features of a disassembler, equipping ourselves with the tools necessary for effective code analysis.


# Binary Analysis with Cutter
---

In this section, we’ll start our exploration of binary analysis with an introduction to Cutter, a powerful disassembler tool. Cutter helps us translate a binary file into assembly language, enabling us to examine the program's structure and functionality more closely.

`Download and Install Cutter:` Visit the https://cutter.re/ [Cutter disassembler download page](https://cutter.re/) and download the installer version that matches your analysis machine’s operating system. After downloading, run the installer and follow the prompts to complete the installation.


---
## Load the Sample “HelloDefenders” Binary


![](images/module-416-027.png)


![](images/module-416-026.png)


With Cutter open, load the "HelloDefenders" sample binary file available in the “C:\Users\Letsdefend\Desktop\CourseFiles” folder to begin the analysis. This file will serve as our initial hands-on example for exploring Cutter’s interface and its capabilities.


---
## Overview of the Cutter Interface


![](images/module-416-025.png)


#### Top Menu Bar

The top menu bar provides access to Cutter's settings and configuration options.


#### Toolbar

Just below the menu bar, the toolbar includes a search field labeled "Type flag name or address here". This field helps you navigate to specific functions, memory addresses, or flags within the binary. The toolbar also includes controls for adjusting views, stepping through code, and managing the analysis process.


#### Side Panel

The side panel displays a list of functions identified within the binary. A “Quick Filter” field at the bottom of the panel allows you to filter functions based on text input, helping you quickly locate specific functions.


#### Window (View) Tabs

The tabs at the bottom provide access to essential tools and views for detailed analysis:

- `Dashboard:` Offers an overview of the binary’s properties and attributes.

- `Strings:` Lists all the strings found within the binary. It is particularly useful for pivoting to interesting areas of the code by identifying suspicious strings that may indicate malicious intent.

- `Imports:` Shows the functions or APIs the binary imports, which can reveal system calls and dependencies.

- `Search:` Enables searching within the disassembled code or data, making it easier to locate specific instructions or values.

- `Disassembly:` Displays the binary’s disassembled code, which enables it to analyze its assembly instructions and control flow.

- `Graph:` Provides a graphical view of the code’s control flow, visualizing loops, branches, and function calls.

- `Hexdump:` Displays a raw hexadecimal view of the binary, providing low-level data access for deeper analysis.

- `Decompiler:` Provides a higher-level view of the code, resembling languages like C or Python, to simplify understanding compared to raw assembly.

Additional window tabs can be accessed by navigating to the "Windows" option in the top menu bar, allowing further customization of Cutter's layout.


---
## Dashboard View


![](images/module-416-024.png)


The Dashboard Window provides an at-a-glance summary of essential information of the binary:


#### File Information

- `Architecture (x86) and Subsystem (Windows CUI):` Indicate the target system architecture and whether it’s a console-based or GUI application.

- `Compilation Date:` Shows when the binary was created, which can correlate with known malware campaigns or the timing of emerging threats.


#### Hashes

- `MD5, SHA1, and SHA256:` Unique identifiers for the file, allowing analysts to compare and classify malware samples using threat intelligence databases.


#### Entropy

Measures the randomness within the binary, where high entropy often suggests packing or obfuscation techniques, indicating attempts to evade detection or hinder static analysis.


#### Libraries

Lists imported DLLs (ex: kernel32.dll, urlmon.dll), which indicate system functions used by the binary, such as file handling, memory management, and network communication, hinting at the malware’s capabilities.


#### Stripped

If a binary is stripped of symbol information, it lacks function names and metadata that aid analysis. This absence complicates efforts to identify functions and analyze capabilities, requiring more advanced techniques to understand the binary’s structure and purpose.


#### Analysis Info

The number of Imports and Functions can show the complexity and capabilities of the malware.

Strings often uncover embedded data such as URLs, IP addresses, or commands, providing critical clues about malware’s communication channels and control mechanisms.


---
## Functions Panel


![](images/module-416-023.png)


The Functions Panel categorizes functions by prefixes, helping analysts quickly identify and interpret key areas of code.

- `dbg_ Functions:` These functions are often related to debugging or initialization routines. In most real-world malware samples, dbg_ functions are unlikely to appear, as attackers commonly strip out debugging symbols to hinder analysis. However, if present, they may reveal setup operations or anti-debugging techniques.

- `sym. Functions:` Symbolic functions represent known libraries or system calls. For instance, functions like “sym.URLDownloadToFileA_20” suggest network activity, such as downloading files remotely, and can provide insights into the malware’s interactions with system APIs.

- `main Function:` The primary entry point of the executable, where the core logic resides. Analyzing this function is essential to understanding the primary behavior and intent of the malware.

- `Fcn. (unnamed) Functions:` These generic functions lack identifiable names, either because the disassembler couldn’t determine them or due to missing symbol information. They may still play crucial roles in the malware’s operation and warrant further investigation.


---
## Strings View


![](images/module-416-022.png)


The Strings tab displays a list of strings found within the binary, similar to results obtained during basic static analysis. By filtering this view to the “.rdata” section, which stores read-only data, you can often uncover key strings such as URLs, file paths, or command strings embedded within the malware.


![](images/module-416-021.png)


Double-clicking a string takes you to its memory address in the disassembly view, allowing you to observe where it’s stored in the binary. In this example, the string (URL) is located at the virtual memory address “0x00404000” in the “.rdata” section, which is typically reserved for read-only data.


#### X-Refs (Cross-References)

X-Refs shows where a specific element (ex: function, string, or variable) is used within the binary.


![](images/module-416-020.png)


In the example above, the X-Refs window shows that the string located at address “0x00404000” (a URL) is referenced at “0x00401536” within the “_downloadFile()” function. This helps to understand how the program interacts with resources.

As previously mentioned, strings are often an effective starting point for malware analysis because they can provide immediate insights into the binary’s behavior. Strings such as APIs, URLs, file paths, IP addresses, or commands serve as entry points, guiding analysts to relevant sections of the code. By examining X-Refs, analysts can trace the usage of these strings, uncovering further details about the malware’s functionality, communication channels, and internal processes.


---
## Disassembly View

To begin analyzing the program's flow, select the “main” function from the “Functions” panel and navigate to the “Disassembly” tab. The disassembly view presents low-level assembly instructions, providing an in-depth look at the binary’s execution path.


![](images/module-416-019.png)


In the Disassembly Window:

- `Comments:` Annotated comments provide additional context about the code.

- `Memory Address:` Each instruction is linked to a memory address (ex: 0x0040157b), which helps track the sequence of code execution.

- `Operation (mnemonic):` The assembly operation (ex: push, mov, call) specifies the action taken, such as data manipulation or function calls.

- `Source and Destination Operands:` Instructions like MOV involve a source operand (the data to be moved) and a destination operand (where the data will be placed).

- `Control Flow Arrows:` Colored arrows illustrate the control flow paths, showing how execution jumps or branches between different code sections. These paths help visualize loops, conditionals, and function calls within the program.


---
## Graph View

The Graph View offers a visual representation of a function's control flow, making it easier to understand the program’s structure and logic. When you select the “main” function and open the “Graph” tab, Cutter organizes the code into a flowchart-like layout, where basic blocks are connected by arrows. This visualization is especially helpful for tracing execution paths in complex binaries.


![](images/module-416-018.png)


- `Basic Blocks` : Each rectangular box in the graph represents a basic block, which is a sequence of instructions with a single entry and exit point.

- `Control Flow Arrows` : Colored arrows indicate how control flows between blocks. Green arrows represent successful branches, while red arrows indicate failed conditions.


---
## Hexdump View

The Hexdump View shows the raw hexadecimal representation of the binary, alongside its ASCII equivalent and memory addresses:


![](images/module-416-017.png)


- `Packed or Encrypted Sections:` The Hexdump view can help detect packed or encrypted areas by revealing irregular byte patterns or sections with high entropy. Such patterns often indicate attempts to obfuscate or conceal malicious functionality.

- `Manual Inspection and Byte Modification:` Analysts can inspect specific byte sequences manually or even modify certain bytes to test changes in program behavior, useful for exploring how the binary responds to altered data.


---
## Decompiler View


![](images/module-416-016.png)


The Decompiler translates low-level assembly or machine code back into a high-level language by inferring data types, control flow, and logic.

However, due to the nature of compilation and optimization:

- `Original Source Code Information is Lost` : Variable names, comments, and some structural information are removed during compilation, making it difficult for decompilers to recreate the exact source code.

- `Control Flow and Functionality Gaps` : Decompilers can misinterpret or simplify control flow statements, especially with complex branching or jumps (ex: goto statements or dynamic function calls), resulting in inaccuracies.

While decompiled output is invaluable for understanding a binary’s overall logic, it is an approximation rather than an exact replica of the original code. These limitations mean that the Decompiler View should be used alongside other analysis methods, as it may not fully capture or may even alter certain behaviors of the program.


---
## Conclusion

In this section, we explored the interfaces and functionalities of the Cutter disassembler, gaining valuable insights into its tools and features. In the next section, we will delve into how various code constructs are represented in assembly language, enhancing our ability to interpret and analyze the code effectively.


# Interpreting Code Constructs
---

In this section, we’ll examine how common C code structures translate into assembly language. Since a significant amount of malware is written in high-level languages, recognizing these patterns in assembly will be invaluable for understanding malware behavior.


---
## Global and Local Variables

In C language, global and local variables are declared similarly, but their representation in assembly differs significantly due to how they are stored and accessed in memory.


#### Local Variable


![](images/module-416-034.png)


Local Variables are defined within functions and are accessible only within that specific function. In assembly, these variables are stored on the stack, with their addresses relative to the base pointer (EBP register).

In the above example C program, we have two local variables: “attack_count” and “stealth_factor”. When we analyze the disassembled code, comments (highlighted in pink) indicate where these variables are stored in the stack.

The disassembler uses labels such as “var_*” to represent these local variables:

- “var_8h” corresponds to “attack_count”, stored at “stack - 0x8 ([ebp - 0x8])”

- “var_ch” corresponds to “stealth_factor”, stored at “stack - 0xC ([ebp - 0xC])”

These labels allow reverse engineers to identify and track local variables without needing to recalculate stack offsets repeatedly. Instead of repeatedly calculating memory offsets like “[ebp - 0xC]”, the disassembler provides a label (like “var_ch”) to represent the memory location, simplifying the analysis process.

The following instructions assign values to these variables in memory:

- mov dword [var_8h], 5

- mov dword [var_ch], 3

These instructions are used to assign the values “5” and “3” to the local variables “var_8h” and “var_ch” at their respective memory offsets (“[ebp-0x8]” and “[ebp-0xC]”).


#### Global Variable


![](images/module-416-033.png)


Global Variables are declared outside of functions and can be accessed by any function within the program. In assembly, these variables are stored at fixed memory addresses rather than on the stack, making them accessible throughout the program.

- The first instruction “mov edx, dword [data.00403004]” loads the value stored at memory address “0x403004” into the EDX register. This address corresponds to that global variable.

- Similarly, “mov eax, dword [data.00403008]” loads the value from memory address “0x403008” into the EAX register, representing another global variable.

Unlike local variables, these global variables are accessed directly via their fixed memory addresses (“data.0x403004” and “data.0x403008”) without referencing the stack. This difference highlights that global variables can be modified or read by any function within the program, as they exist outside the scope of individual functions.


---
## Arithmetic Operations


![](images/module-416-032.png)


In this example, the variables “a” and “b” are local variables that are stored on the stack. The disassembler has labeled these variables as “var_8h” and “var_ch” respectively, where “var_8h” corresponds to “a” and “var_ch” corresponds to “b”.


#### Initialization of Variables (1 & 2)

- The value “10” is assigned to “var_8h” (corresponding to “a”).

- The value “20” is assigned to “var_ch” (corresponding to “b”).

- The variable “c” (represented as “var_10h”) will be used to store the results of the subsequent arithmetic operations.


#### Addition Operation (3)

- To perform the addition, the value of “a” (“var_8h”) is moved into the EDX register, while the value of “b” (“var_ch”) is loaded into the EAX register.

- The “add” instruction is used to add the contents of EDX (value of “a”) to EAX (value of “b”), storing the result in EAX.

- The result of EAX (which is now “a + b”) is then stored in “var_10h”, corresponding to the variable “c” in the C program.


#### Division Operation (6)

- The value of “b” is loaded into EAX, and the “cdq” instruction is used to extend the sign of EAX into the EDX register. This sets up the “edx:eax” register pair for division, where EDX will hold the high-order 32 bits and EAX will hold the low-order 32 bits of the dividend.

- The “idiv” instruction divides “edx:eax” by the value of “a” (from “var_8h”). The quotient of the division is stored in EAX, and the remainder is stored in EDX.

- The quotient (result of the division) is then saved into “var_10h” (variable “c”).


#### Other Operations (4,5, & 7)

The subtraction (c = a - b), multiplication (c = a * b), and Modulus (c = b % a) operations follow a similar pattern:

- Values of “a” and “b” are loaded into the registers EAX and EDX.

- The corresponding arithmetic instruction (sub, imul, or idiv) is executed.

- The result is then stored in “var_10h” (which corresponds to “c”).


---
## If Statements


![](images/module-416-031.png)


This example illustrates how a basic if-else conditional statement from C is translated into assembly instructions.


#### [1] Initialization of Variable

The instruction “mov dword [var_8h], 1” sets the value of the variable “virtual_machine” to “1”.

Here, “[var_8h]” is the local stack variable corresponding to “virtual_machine”.


#### [2] Decision Maker

The CMP instruction compares the value of “virtual_machine” (which is “1”) with “0”. This corresponds to the “if (virtual_machine == 0)” condition in the above C code.

- The comparison instruction is used to set the condition flags, which are then evaluated by a subsequent jump instruction to determine the next execution path based on the comparison result.

JNE stands for Jump if Not Equal. This instruction will jump to the address “0x40155b” if the “virtual_machine” is not equal to 0 (ZF = 0).

- In this example, since “virtual_machine” is 1 (not 0), the JNE will jump to address “0x40155b”, bypassing the code block associated with the if statement.


#### [3] If True

This block executes “if virtual_machine == 0”, but it’s skipped in this example.

If the condition were true, the following would occur:

- The mov instruction would prepare the string "virtual_machine is 0.\nEncryption begins!" to be printed by pushing it onto the stack ([esp]).

- The “Call” instruction would invoke printf function to print the prepared string.

- The JMP instruction would skip the “else” block and jump to the end of the function at address “0x401567”.


#### [4] Else

If JNE jumped to address “0x40155b” (which it does in this example because the virtual_machine variable is 1):

- It prepares the string "virtual_machine is 1.\nSelf Destruct!" to be printed by pushing it onto the stack.

- Calls the printf function to print the message, "virtual_machine is 1.\nSelf Destruct!".

`Graph View Representation:` We can view the same code in Graph view which represents the branching decisions made by the program, making it easier to visualize the conditional paths:


![](images/module-416-030.png)


In this illustration, the arrows indicate the flow of execution based on different conditions.

- `Green Arrow (True Branch):` Indicates the path taken when JNE evaluates as true, meaning “virtual_machine” is not zero.

- `Red Arrow (False Branch):` Represents the path for the condition “virtual_machine == 0”, which leads to the “if” block.


---
## Loops


![](images/module-416-029.png)


This example shows how a “for” loop from C translates into assembly code, using comparison and jump instructions to control loop execution.


#### Initialization and Condition Check

- The initial value of the loop counter (“var_8h”) is set to “1”, matching the initialization statement “int i = 1” in the C code.

- The loop counter (“var_8h”) is compared to “5” using the CMP instruction. This corresponds to the “for” loop condition check (“i <= 5”) in C.

- If the counter exceeds “5”, the JG (Jump if Greater) instruction breaks the loop by jumping to address “0x401568”, exiting the loop.


#### Loop Body

If the condition is met (counter is not greater than 5), the loop body executes. The current value of the counter is printed by calling printf, displaying the counter value.


#### Counter Increment and Loop Continuation

- After printing, the counter is incremented by “1” using the ADD instruction.

- An unconditional JMP instruction then jumps back to the comparison instruction, forming a loop structure.

- This loop continues until the counter exceeds “5”, after which the loop exits to address “0x401568”.


#### Graph View Representation


![](images/module-416-028.png)


In the Graph View, the structure of the loop is visually represented:

- `(A)` : Indicates the Initialization of the Counter.

- `(B)` : Represents the Comparison and Decision-Making Block.

- `(C)` : Shows the Loop Body Block where the core operations occur.

- `(D)` : Marks the Exit Block, where the loop terminates.


---
## Conclusion

In this section, we analyzed how various code constructs are represented in assembly language, enhancing our understanding of the translation from high-level code. In the next section, we will explore the intricacies of functions in assembly, including different calling conventions and methods for passing arguments, further deepening our understanding of assembly language dynamics.


# Intricacies of Functions in Assembly
---

A function in computing is a self-contained block of code designed to perform a specific task. When using a function, there are three key elements involved:

- `Arguments:` These are the data passed into the function, usually via registers or pushed onto the stack by the calling code. The arguments provide the necessary information for the function to operate effectively.

- `Function Body:` This section contains the code that defines what the function does. It includes the logic and steps that will be executed to complete the desired task using the provided arguments.

- `Return Value:` After the function completes its execution, it typically places the result in a register (often EAX in x86 architecture) so the calling code can access the function's output.

When a function is called, the CPU uses a jump instruction to branch to the function's code. Before jumping, it saves the current address (the return address) on the stack. After the function executes, the CPU retrieves this address to continue processing from where it left off.


---
## Example Function


![](images/module-416-042.png)


This program demonstrates a simple function that prints an employee's details (name, age, and ID) using the “EmployeeDetails” function. The “EmployeeDetails” function receives a string (for the name) and two integers (for age and ID), then prints them in a formatted manner.


#### Assembly Representation of the EmployeeDetails Function


![](images/module-416-041.png)


The corresponding disassembled code for the “EmployeeDetails” function illustrates how this operation is implemented at the assembly level. Let's delve into the different sections of the disassembled code for a deeper understanding of how each part functions.


#### Prologue

The prologue consists of a set of instructions executed at the start of a function. Its primary purpose is to establish the function's environment by creating a stack frame for it to operate in.

A stack frame is a section of the stack memory that holds all the information needed for a function to execute.


![](images/module-416-040.png)


- `Save the Old Base Pointer (EBP):` The current value of the base pointer (EBP) is pushed onto the stack. This action preserves the previous stack frame, allowing the calling function to restore it later.

- `Set Up the New Base Pointer:` The base pointer is updated to the current stack pointer (ESP), indicating the start of the new function's stack frame. This update simplifies the referencing of function arguments and local variables throughout the function.

- `Allocate Space for Local Variables:` The stack pointer is adjusted (typically by subtracting a specified value) to reserve space for the function's local variables. This allocation ensures that the function has the necessary memory to store temporary data during execution.


#### Epilogue

The epilogue consists of a set of instructions executed at the end of a function. Its primary responsibility is to clean up the stack frame and return control to the caller.


![](images/module-416-039.png)


- `Deallocate Local Variables:` The stack pointer (ESP) is restored to its original state, releasing the space used by local variables.

- `Restore Registers and Clean Up the Stack Frame:` The base pointer (EBP) is popped from the stack, restoring the previous stack frame.

- `Return to the Caller:` The return address (stored on the stack) is popped, and the RET instruction is executed, transferring control back to the calling function.

The LEAVE instruction is shorthand for two actions:

- mov esp, ebp (restores the stack pointer to its original value)

- pop ebp (restores the base pointer to its previous state)

The RET is shorthand for:

- pop eip (pops the return address from the stack)


---
## Call Conventions

Function call conventions define how functions receive arguments, return values, and manage resources like the stack and registers during a function call. These conventions ensure proper interaction between functions, even when compiled by different compilers or adhering to different standards. The most common call conventions in assembly include cdecl, stdcall, and fastcall.


#### Argument Passing

- `cdecl and stdcall` : In both of these conventions, arguments are pushed onto the stack from right to left. This means the last argument is pushed first, allowing the function to access the arguments in the correct order.

- `fastcall` : This convention optimizes argument passing by using registers (typically ECX and EDX) for the first few parameters. Any remaining arguments are passed on the stack, combining the benefits of both methods for efficient calling.


#### Stack Cleanup

- `cdecl:` The caller is responsible for cleaning up the stack after the function call. This allows for more flexibility, especially with functions that have variable arguments.

- `stdcall and fastcall:` The callee (the called function) handles stack cleanup. This simplifies the caller's code but requires that the function adhere strictly to the convention.

In all three conventions, the return value is stored in the EAX register. Cdecl is commonly used in C libraries and for functions with variable arguments, stdcall is mainly used by the Windows API, and fastcall is used in performance-sensitive scenarios to minimize function call overhead.


#### Right to Left Argument Passing

In the right to left argument passing convention, function arguments are pushed onto the stack in reverse order. This means the last argument is pushed first, followed by the second-to-last, and so on, until the first argument is pushed last.

For example, consider the “EmployeeDetails(char *name, int age, int id)” function. In this case, the id argument will be pushed onto the stack before age or name.


![](images/module-416-038.png)


In the above image, you can observe that the last argument (1) is pushed onto the stack first, followed by the second-to-last argument (44), and finally the first argument (LetsDefend).


![](images/module-416-037.png)


(Stack)

This order ensures that when the function accesses its arguments via the stack, the first argument (for “name”) is at the highest address, followed by “age”, and then “id”. This aligns perfectly with how the function expects to access these arguments based on their stack offsets.


---
## MOV vs PUSH

In assembly language, function arguments are often placed on the stack before a function call. There are two primary methods to achieve this: using the PUSH instruction or the MOV instruction. Each approach has distinct characteristics and implications for how the stack is managed during function calls.


#### MOV

The MOV instruction provides direct control over where data is placed, but it does not automatically adjust the stack pointer. This means that when MOV instruction is used to place arguments onto the stack, the stack pointer (ESP) must be manually adjusted beforehand using the SUB or ADD instructions to reserve the necessary space.


![](images/module-416-036.png)


- `Adjust the stack pointer manually:` The SUB instruction is commonly used to reserve the necessary space for the arguments.

- `Store the value:` The arguments are placed at the appropriate memory address relative to the adjusted stack pointer.


#### PUSH

Unlike MOV, the PUSH instruction automatically decrements the stack pointer (ESP), moving it down by the size of the operand (usually 4 bytes for a 32-bit architecture). The operand (argument) is then stored at the new location pointed to by the stack pointer.


![](images/module-416-035.png)


The choice between MOV and PUSH to pass arguments ultimately depends on the compiler used to compile the program. Different compilers might generate different assembly instructions based on optimization settings and calling conventions. Understanding both methods is essential for malware analysts, as it enables accurate interpretation of the assembly code.


---
## Conclusion

In this section, we explored the core aspects of functions in assembly language, gaining insights into their structure and conventions. In the next two sections, we will dive into dissecting a sample HelloDefenders binary, allowing us to examine additional elements of code while reinforcing the concepts we have learned thus far.


# Analyzing HelloDefenders Sample
---

Now that we've equipped ourselves with essential concepts for understanding disassembled code, we can begin analyzing binaries. While the concepts we've covered are crucial, they do not encompass every aspect of binary analysis. You will likely encounter various code constructs that extend beyond our previous discussions, but with your newfound knowledge of interpreting instructions, you’ll be able to make sense of the new elements.

Throughout this module, your primary goal is to grasp the overall functionality of the program, rather than scrutinizing every single instruction. Avoid getting caught up in the minute details; instead, focus on understanding how programs operate as a whole. Analyzing malware behavior does not require examining each instruction unless absolutely necessary. Given that disassembled programs can contain thousands or even millions of instructions, such an approach would be impractical.

As a malware analyst, you should concentrate on understanding the code's overall functionality by analyzing instructions in groups. This method will help you uncover patterns and identify key behaviors that are critical for your analysis.


---
## Main Function

When a program runs, it doesn’t immediately jump to the main function. Instead, it starts with a setup phase known as startup routine. This routine handles essential tasks like memory setup, loading necessary libraries, and configuring system resources. Only after completing this setup does the program move control to the “main” function, where the core execution begins.

In debugging, this initial setup is designated as the entry point. So, while we often think of "main" as the start, the actual entry point in memory is this setup phase. In Cutter, for example, the entry point is often labeled as “entry0” or “_start”.

For our analysis of the “HelloDefenders” program, we’ll focus our attention directly on the main function, bypassing the initial setup phase to dive straight into the core logic and behavior of the program.


![](images/module-416-051.png)


#### Function Declaration


![](images/module-416-050.png)


- `[1] Start of the Main Function:` The comment “ ;-- _main: ” marks the beginning of the main function. This label is used by the disassembler to indicate the start of the main function within the program.

- `[2] Function Prototype Representation:` It reflects a prototype-like representation of the main() function in C, showing the parameters the function accepts.

- `[3] Local Variable Usage:` A comment which indicates that a local variable named “var_8h” is being used on the stack. “var_8h” is a temporary label assigned by the disassembler to a variable at the offset of “-0x8” (8 bytes) from the base of the stack frame. (esp - 0x8)


#### Prologue


![](images/module-416-049.png)


- `[1] Pushes the Base Pointer (EBP) onto the Stack:` This is standard practice for setting up a stack frame.

- `[2] Sets the Base Pointer (EBP) to the Current Stack Pointer (ESP):` By updating EBP to ESP, the main function can use EBP to access its arguments and local variables in a structured manner, enabling easier reference throughout the function.

- `[3] Aligns the Stack Pointer (ESP):` The stack pointer is adjusted to align to a 16-byte boundary. This is a common optimization technique.

- `[4] Allocates Space on the Stack:` The prologue allocates 32 bytes of space on the stack for local variables or temporary storage.


#### Main Body


![](images/module-416-048.png)


- `[1] Function Call to dbg.__main:` The code begins by calling the “dbg.__main” function, which is typically used for initial setup tasks, such as constructor calls or global initialization. The call instruction also pushes the address of the next instruction (the value of EIP) onto the stack. This ensures that when the “dbg.__main” function completes, control will return to the instruction located at “0x00401589”.

- 

- `[2] Storing Value in Local Variable:` The instruction stores the value 1 in the memory location represented by “var_8h” (located at esp -0x8). This variable is later used in a conditional check.

- 

- `[3] Preparing the String Argument:` The address of the string "Hello, LetsDefenders" (located at memory address “0x40405f”) is moved into the stack pointer (ESP). This prepares the string to be passed as an argument to the next function call (“_puts”). If you navigate to the address “0x40405f” (either through the X-ref or by double-clicking the address), you can see the actual string stored in memory.


![](images/module-416-047.png)


- `[4] Calling puts():` The code then calls the puts() function to print the string "Hello, LetsDefenders!" to the console. Upon reviewing the documentation for the [puts()](https://learn.microsoft.com/en-us/cpp/c-runtime-library/reference/puts-putws?view=msvc-170) function, we find that it takes a single argument, which is a pointer to a null-terminated string (const char *s). This argument was prepared in the previous instruction.


![](images/module-416-046.png)


#### Comparison Block


![](images/module-416-045.png)


![](images/module-416-044.png)


- `[1] Comparison:` The first instruction compares the value of “var_8h” (located at “esp - 0x8”) with “1”. This determines the next execution path based on whether the value is equal to “1”. In this case, the result of this operation sets the Zero Flag (ZF) to “1”, indicating that the condition is true.

- `[2] Conditional Jump:` The JE instruction stands for "jump if equal". In this case, it will perform a jump to the address “0x4015b7” because the result of the previous comparison was equal. (the ZF is set to 1) This can be interpreted as: "if var_8h == 1, go to the code at “0x4015b7”.


#### True Block


![](images/module-416-043.png)


- `[1] Jump to Address:` Since the comparison is true, the JE instruction causes a jump to the address “0x004015b7”.

- `[2] NOP Instruction:` The nop (no operation) instruction does nothing and is typically used as a placeholder or for alignment purposes in the code.

- `[3] Loading the String:` The program loads the string "Jumped to the skip label." onto the stack, preparing it for the upcoming puts() function call.

- `[4] Calling puts():` Similar to what we saw earlier, the function prints the message "Jumped to the skip label." to the console.

- `[5] Invoking a Custom Function:` The instruction “call _downloadFile” invokes a custom function named “_downloadFile”.


---
## Conclusion

In this section, we analyzed the first part of the HelloDefenders binary, laying the groundwork for our understanding of its functionality. In the next section, we will continue our analysis by examining the custom “downloadFile” function call, ultimately uncovering the overall functionality of this binary.


# Analyzing HelloDefenders Sample - 2
---

## Analyzing “_downloadFile” Function


![](images/module-416-061.png)


In this section, we'll break down each component of the custom “_downloadFile” function, which is invoked by the true block of the program.


#### Function Declaration


![](images/module-416-060.png)


This section of the disassembly presents the declaration of the custom “_downloadFile” function, along with the details of the local variables allocated on the stack. Following the declaration, you'll find the function prologue, which is structured similarly to the one observed in the main function, establishing the necessary environment for the function’s execution.


#### Core of the Function


![](images/module-416-059.png)


`[A] Calling the Windows API Function:` This instruction calls the “URLDownloadToFileA” Windows API Function. According to the Microsoft [documentation](https://learn.microsoft.com/en-us/previous-versions/windows/internet-explorer/ie-developer/platform-apis/ms775123(v=vs.85)) , this function takes five arguments.


![](images/module-416-058.png)


`[B] Initializing Local Variables:` The address “0x404000” and “0x40404b” are stored in the local variables “var_10h” and “var_14h”, respectively.

These addresses point to a URL and a filename that will be used to carry out “URLDownloadToFile” operation.


![](images/module-416-057.png)


`[C] Loading the Filename:` The value of “var_14h” (which points to the string "downloaded_file.txt") is loaded into “var_34h”.

`[D] Loading the URL:` Similarly, the value of “var_10h” (which points to the URL) is loaded into “var_38h”. The code copies values from into new stack variables to ensure proper argument passing for the “URLDownloadToFileA” function.

`[E] Preparing Function Arguments:` The arguments for the “URLDownloadToFileA” function are prepared in the “Right-To-Left Argument passing order”.


![](images/module-416-056.png)


From this analysis, we understand that the “_downloadFile” function downloads a file from the specified URL and saves it as "downloaded_file.txt" using the “URLDownloadToFileA” Windows API function.


#### _downloadFile - Epilogue


![](images/module-416-055.png)


In the epilogue of the “_downloadFile” function, the value in the EAX register is checked to determine the success or failure of the previous operation. If EAX is non-zero, AL is set to 1, indicating success; if zero, AL is set to 0, indicating failure. The leave instruction then cleans up the stack frame by restoring the previous base pointer and deallocating local variables. Finally, the function returns to its caller, with the result—either 1 for success or 0 for failure.

This marks the end of the “_downloadFile” function.


---
## Main Epilogue


![](images/module-416-054.png)


After the execution of the “_downloadFile” function, control returns to the “main” function, where the program transitions to its epilogue. In this section, the final cleanup tasks are performed before the program terminates.


---
## False Block

The “false block” refers to the portion of code that was skipped because the conditional jump evaluated to true, resulting in the program taking a different execution path.


![](images/module-416-053.png)


- `[A] Preparing the String Argument:` The address of the string "The program did not make a jump." (located at “0x404078”) is moved into the stack pointer (ESP), preparing it as an argument for the “puts” function.

- `[B] Calling puts():` The program then calls the puts() function to print the string "The program did not make a jump."

- `[C] Setting the Return Value:` After printing the message, the return value of the function is set to 0.

- `[D] Unconditional Jump:` Finally, the code performs the unconditional JMP instruction to address “0x4015ce”. This jump leads to the main function’s epilogue, where the cleanup tasks are performed before the program terminates.


---
## Decompiled Code


![](images/module-416-052.png)


The decompiled code of the program can be a helpful reference for understanding some assembly instructions. By looking at the high-level code, you can get a clearer picture of what each assembly instruction is doing. This comparison allows you to see how the program's logic translates from a more human-readable format to the lower-level assembly language. It makes it easier to grasp how the various parts of the code work together and can clarify the overall behavior of the program.


---
## Summary of HelloDefenders Binary

In summary, the HelloDefenders binary performs the following actions:

- `Condition Check:` The program evaluates a condition based on the comparison.

- `True Condition:` If the condition is true, the program prints the message “Jumped to the skip label.”. Then, it downloads a file from the URL “https://file-examples[.]com/wp-content/storage/2017/02/file-sample_100kB.doc” and saves it locally as "downloaded_file.txt".

- `False Condition:` If the condition is false, the program prints the message "The program did not make a jump" and then exits.


---
## Conclusion

Analyzing disassembled code can be overwhelming, even for a relatively simple program like “HelloDefenders”. Examining every single instruction of a malicious program is often impractical. Instead, concentrating on the overall functionality of the program proves to be much more effective.

In this section, we successfully completed our analysis of the HelloDefenders binary, consolidating our understanding of its functionalities. In the next two sections, we will begin exploring a real ransomware sample, which will allow us to understand the workings of malware directly from its original code.

`Disclaimer:` The malware samples we’ll be using in the next two sections are inherently malicious. Please make sure to access them only on your dedicated analysis machine and keep them away from your personal or work devices.


# Dissecting a Ransomware
---

`Disclaimer:` The malware sample used in this section is inherently malicious. Accessing it on your personal or work devices could lead to serious consequences. Please make sure to only work with it on a secure analysis machine.

In this section, we will delve into the analysis of a ransomware sample. To follow along, locate the binary file named “C:\Users\Letsdefend\Desktop\CourseFiles\RansomwareSample.malz” in the lab machine.

Typically, we would gather as much information as possible about the malware using basic static and dynamic analysis methods before diving into the disassembled code. This preliminary analysis aids in understanding the disassembled code and the malware's behavior. However, in this section, we will skip the initial phase and dive straight into analyzing the disassembled code.


---
## Main Function


![](images/module-416-073.png)


Let’s start our analysis at the “main” function of the malware. At the beginning of the main() function, we can observe the stack layout and the usage of local variables.


---
## Prologue


![](images/module-416-072.png)


#### Stack Allocation and Register Saving

- The program allocates 80 bytes of space on the stack using the instruction “sub esp, 0x50” for local variables.

- Registers ESI and EDI are pushed onto the stack, which is a common practice to preserve their values for later restoration.


---
## Load URL into Memory


![](images/module-416-071.png)


- [1] The instruction moves the value “0xe” (which is 14 in decimal) into the ECX register. This register will be used as a counter in the later operations.

- [2] The address of the URL string (“0x004313d0”) is loaded into the ESI register. By navigating to this address, we can see the full URL and the length of the string.


![](images/module-416-070.png)


- [3] The effective address of the local stack variable “[var_8h]” is loaded into the EDI register. This register will later be used as a destination pointer for copying the URL.

- [4] This instruction performs an exclusive OR (XOR) operation on the EAX register with itself, which effectively sets EAX to “0”. This is a common practice for operations like string handling or clearing memory.


![](images/module-416-069.png)


- `[1] Rep (repeat)` : Implicitly uses the ECX register to determine the number of iterations, repeating the following string operation (such as movsb, movsd, etc.) until ECX reaches zero.

- `[2] MOVsb/MOVsd:` Moves single/double byte from source to destination.

Repeats the movsd

operation (moving 32-bit dwords) from the source (pointed to by ESI, which contains the URL) to the destination (pointed to by EDI, the local buffer [var_8h]). This repeats 14 times (as set by ecx = 0xe), moving 14 dwords (56 bytes) from ESI to EDI.

As observed earlier, the address “0x004313d0” indicates that the length of the string is 57 bytes. The next instruction will move the last (null) byte to the local buffer, completing the transfer of all the 57 bytes of the string. After this operation, the local buffer (at [var_8h]) will contain the URL string.

Finally, a single byte is moved from the address in ESI (the source URL) to the address in EDI (the local buffer). This instruction copies the null terminator (\0), marking the end of the string.

The corresponding decompiled code provides a clearer understanding of the operations performed:


![](images/module-416-068.png)


---
## Network Initialization


![](images/module-416-067.png)


This section of the code prepares for establishing an HTTP connection using the Windows WinInet API. To fully understand the parameters required by the API, we can refer to the https://learn.microsoft.com/en-us/windows/win32/api/wininet/nf-wininet-internetopena [Microsoft documentation](https://learn.microsoft.com/en-us/windows/win32/api/wininet/nf-wininet-internetopena) .


![](images/module-416-066.png)


First, the code pushes several NULL values (eax = 0) onto the stack for optional parameters like additional flags, proxy settings, and proxy bypass rules, indicating that no specific values are provided for these options. Next, it pushes the value “1”, which corresponds to direct internet access ( [INTERNET_OPEN_TYPE_DIRECT](https://learn.microsoft.com/en-us/windows/win32/api/wininet/nf-wininet-internetopena#:~:text=Meaning-,INTERNET_OPEN_TYPE_DIRECT,-Resolves%20all%20host) ), meaning the malware will connect directly to the internet without a proxy. Finally, another NULL value is pushed for the user agent string (lpszAgent), and then the “InternetOpenA”

function is called.


---
## Opening the URL


![](images/module-416-065.png)


In this section, the malware prepares to open the specified URL by pushing various parameters onto the stack before invoking the “InternetOpenUrlA” function. The malware first pushes various arguments onto the stack, including NULL values for context, headers, and header length, indicating it doesn't need special headers or context for this request. It then sets the flags to “0x84000000”, which is a

combination of [INTERNET_FLAG_NO_CACHE_WRITE](https://learn.microsoft.com/en-us/windows/win32/wininet/api-flags#:~:text=INTERNET_FLAG_DONT_CACHE)

and [INTERNET_FLAG_RELOAD](https://learn.microsoft.com/en-us/windows/win32/wininet/api-flags#:~:text=INTERNET_FLAG_RELOAD) . This setting prevents the result from being cached, meaning the content fetched from the URL will not be stored locally.

Next, the URL, which is stored in the local variable “var_14h”, is passed as an argument. Then, the internet session handle, which was returned by the previous “InternetOpenA” call and is stored in the ESI register, is also pushed onto the stack as part of the function's arguments. Finally, the “InternetOpenUrlA” function is invoked to open the specific URL using the arguments that have been prepared on the stack.


---
## ClosingHandle


![](images/module-416-064.png)


The last part of the internet operation, the malware prepares to clean up the connection by calling “InternetCloseHandle”. After attempting to open the URL using the “InternetOpenUrlA” function, the malware stores the resulting handle in the EDI register, which indicates whether the URL connection was successful or not. It then prepares to close the internet session by pushing the session handle received from “InternetOpenA” (stored in ESI) onto the stack and then moves the “InternetCloseHandle” function’s address into the ESI register.


---
## Decision Maker


![](images/module-416-063.png)


In this segment of the code, the EDI register holds the return value from the “InternetOpenUrlA” function, which attempts to open the specified URL. The code checks if the URL was successfully opened by testing whether EDI contains a non-zero value (JNE). If the URL was successfully opened (indicated by a non-zero value in EDI), the program jumps to a section of the code, where it will perform resource cleanup and exit from the program. However, if the connection to the URL fails (when EDI contains zero), the program continues its execution without jumping, proceeding with its malicious activities.


![](images/module-416-062.png)


In the accompanying graph view, we can better understand the flow of the program. The JNE instruction determines whether the URL was successfully opened. If the JNE condition is true (the URL was opened successfully), the program jumps to the block on the right, where it performs resource cleanup and exits gracefully, avoiding any malicious activity. However, if the JNE condition is false (the URL could not be opened), the program proceeds with the block on the left. Here, we observe a “call fcn.00408090” instruction, which is responsible for executing all the malicious operations.

From this analysis, we can conclude that the attempt to access the specified URL functions as the kill switch of the program. This kill switch mechanism acts as a safeguard, allowing the malware's activities to be stopped under certain conditions.


---
## Conclusion

In this section, we initiated our analysis of the ransomware binary, uncovering its foundational elements. In the next section, we will delve deeper into its operations by examining the nefarious function responsible for the malicious activities.


# Dissecting a Ransomware - 2
---

`Disclaimer:` The malware sample used in this section is inherently malicious. Accessing it on your personal or work devices could lead to serious consequences. Please make sure to only work with it on a secure analysis machine.


---
## Nefarious Entry Point


![](images/module-416-082.png)


In the previous section, we explored how ransomware makes an “InternetOpenUrlA” API call to check if a domain is operational. If the domain is not accessible, the execution flows into the block of code where the function “fcn.00408090” resides. We will refer to this function as the “Nefarious Entry Point”.

When we take a closer look at the “Nefarious Entry Point” in the Graph view, we notice a variety of function calls and conditional jumps. This function essentially acts as the gateway to the malicious activities that the ransomware intends to carry out.


#### Retrieve Path of the Executable


![](images/module-416-081.png)


In the beginning of the function, the program prepares to call the “GetModuleFileNameA” function, which is used to retrieve the full path of the executable file for a specified module, or the current process if no module is specified.

To set up this “call”, the program first pushes three arguments onto the stack:

- `Buffer Size:` It specifies the size of the buffer (260 bytes) that will hold the filename.

- `Filename Address:` The address “0x70f760”, where the filename will be stored, is also pushed onto the stack.

- `Module Path:` A NULL handle (0) is provided, indicating that the program is querying information about its own module–the currently running executable.

Once all the arguments are in place, the “GetModuleFileNameA” function is called. This function retrieves the full path of the current executable and stores it in the specified buffer at address “0x70f760”.


#### Argument Check


![](images/module-416-080.png)


This section of the code checks the number of command-line arguments passed to the program. First, the “__p___argc” function is called to retrieve the count of arguments (argc). The program then compares the value of argc to 2.

If there are less than two arguments, the program follows the path on the left side of the graph, calling a function at “fcn.00407f20”, performing stack cleanup, and returning, which likely corresponds to its default behavior.

However, if there are at least two arguments (Jump if Greater or Equal), the program jumps to a different section of the code at “0x4080b9”.


#### The fcn.00407f20 Function


![](images/module-416-079.png)


The function “fcn.00407f20” appears to act as an intermediary or utility function. It invokes two other functions (“fcn.00407c40” and “fcn.00407ce0”) and then returns control to the caller. Let’s delve into the first function “call” “fcn.00407c40”.


#### The fcn.00407c40 Function


![](images/module-416-078.png)


In this section, the program prepares to format a string using the sprintf function. It utilizes the format string "%s -m security", located at the address “0x431330”, and inserts the full path to the executable, which was previously stored at “0x70f760” using “GetModuleFileNameA” function. The resulting formatted string will look something like "path\to\the\executable.exe -m security". The final formatted result will be stored in the buffer pointed to by EAX.


![](images/module-416-077.png)


Following the formatting of the string, the program calls “OpenSCManagerA” to obtain a handle to the Service Control Manager (SCM) on the local machine. It requests full access rights ( [0xf003f](https://learn.microsoft.com/en-us/windows/win32/services/service-security-and-access-rights#:~:text=SC_MANAGER_ALL_ACCESS%20(0xF003F)) ), which allows it to manipulate services, such as creating or modifying them. After the function call, the handle returned by the “OpenSCManagerA” is moved from EAX into the EDI register.


![](images/module-416-076.png)


If EDI is zero, indicating that the “OpenSCManagerA” call failed and the handle to the Service Control Manager (SCM) was not obtained, the program jumps to the instruction at address “0x407cca”. In this block, the program performs cleanup tasks, including resetting the EAX register to zero, deallocating the stack space used, and returning control to the caller.

However, if the “OpenSCManagerA” call succeeds (meaning EDI contains a valid handle), the program proceeds to create a new service.


![](images/module-416-075.png)


The address of the “lpBinaryPathName”, located at “esp+0x54” as indicated by the comment at the start of the function, is loaded into ECX and then pushed onto the stack. This is the path to the executable file that the new service will run.

- `dwErrorControl = 1:` This indicates that if the service fails to start, the system will log an error but continue with the boot sequence.

- `dwStartType = 2:` Indicates that the service will be started automatically during system startup.

- `dwServiceType = 0x10:` Represents a WIN32_OWN_PROCESS service type, meaning the service will run in its own process.

- `dwDesiredAccess = 0xf01ff:` Indicates full access rights for the new service.

- `lpDisplayName = "Microsoft Security Center 2.0 Service":` This is the display name of the service as shown in the Services control panel.

- `lpServiceName = "mssecsvc2.0":` This is the name of the service’s registry key.

- `SC_handle = edi:` Passes return value of “OpenSCManagerA” as the handle to the SCM.

The “CreateServiceA” function creates a new service with the service name “mssecsvc2.0”, the display name “Microsoft Security Center 2.0 Service”, and a configuration that grants full access and ensures the service starts automatically on boot. Afterward, the address of “CloseServiceHandle” is stored in EBX, and the result of the “CreateServiceA” call (the service handle) is saved in ESI for further use.


![](images/module-416-074.png)


The program then checks whether “CreateServiceA” successfully created the new service. If the result in ESI is zero (indicating failure), the program jumps to “0x407cbb” to perform cleanup tasks and return without attempting to start the service.

However, If ESI is non-zero value, signifying that the service was successfully created, the program proceeds to start the newly created service.

- `lpServiceArgVectors = NULL”:` No command-line arguments will be passed to the service upon startup.

- `dwNumServiceArgs = 0”:` Specifies that there are no command-line arguments to provide.

- `hService = esi”:` This assigns the handle of the newly created service from ESI.

After starting the service, the program pushes the handle to the service (ESI) onto the stack and calls “CloseServiceHandle” (using the address stored in EBX). This ensures that the handle is closed and the resources associated with the service are released. Finally, the program performs cleanup tasks and returns control to the caller.


---
## Conclusion

In this section, we continued our analysis of the ransomware sample by examining its nefarious entry point, identifying the pivotal moment where the binary creates a new service within the system. We encourage you to explore this malware further, deepening your understanding of its operations and the various malicious activities it employs.


# Practical Lab
---

## Scenario

At Avenger Corp, an employee from the finance department noticed that some important files were suddenly inaccessible, showing errors when attempted to be opened and displaying an unfamiliar extension. Alarmed, they reached out to the IT department, who discovered that several workstations were experiencing similar behavior. The incident was immediately escalated, triggering an internal investigation.

The Incident Response Team's initial assessment indicated that this activity might be linked to a ransomware attack, characterized by file tampering, downloading external resources, and establishing persistence. You, as a malware analyst, have been called in to dissect the ransomware sample and assist in mitigating the threat.


---
## Available Resources

- Cutter Disassembler, IDA Free, x64dbg, ImmunityDebugger

- “Raveng.bin” malicious file


---
## Lab Notes

- Use the file "Raveng.bin" to solve all the questions.

- File Location`:` C:\Users\LetsDefend\Desktop\QuestionFiles\Raveng.bin


# Static Code Analysis
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/static-code-analysis"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


