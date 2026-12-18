<!-- htb-academy-module: 390 -->

# Introduction
---

## Overview

This module is designed to take you deeper into the world of binary analysis through IDA Free, the industry-standard interactive disassembler. Building on foundational reverse engineering concepts, we will explore the powerful features of IDA to transform compiled code into readable assembly language and pseudocode, utilizing its cloud-based decompiler for in-depth analysis.

The module focuses on understanding program structure and behavior through static and dynamic analysis techniques. You will learn to navigate the IDA Free interface and utilize its extensive features to examine compiled binaries. By the end, you'll have developed essential skills required for malware analysis and vulnerability research which are core competencies for professional reverse engineers.

Throughout this module, you'll engage in numerous practical exercises to apply your IDA skills to binaries. These hands-on practices will let you put techniques into practice right away as you learn them, which reinforces theoretical concepts through direct application.


---
## Prerequisites

Before diving into IDA, you should have a good grasp of the following key concepts:

- `Programming Fundamentals:` Familiarity with programming concepts in languages such as C/C++ can greatly improve your ability to identify compiled code patterns and grasp the underlying logic of the binaries you analyze.

- `Assembly Language Proficiency:` A working knowledge of x86/x64 assembly language is essential. You should be able to recognize standard instructions, addressing modes, and register purposes in order to effectively navigate through disassembled code.


---
## Installation

If you’re using Ubuntu, run the following command to reinstall `libqxcb.so` and avoid errors when running IDA.

```txt
sudo apt-get install --reinstall libxcb-xinerama0
```

To download IDA Freeware:

- Create a Hex-Rays account and log in at https://my.hex-rays.com/login https://my.hex-rays.com/login .

- Visit the IDA Free page ( https://hex-rays.com/ida-free ) and enter your email to request a license key.


![](images/module-390-003.png)


After requesting a license, you can download the "hexlic" file for the “IDA Free” license from https://my.hex-rays.com/dashboard/licenses .


![](images/module-390-002.png)


Download the IDA Free installer for your platform from https://my.hex-rays.com/dashboard/download-center/9.1/ida-free . Once you've installed it, copy the ".hexlic" file into IDA's installation directory.


![](images/module-390-001.png)


In this section, we introduced IDA and how to install it. In the next section, we will explore working with different IDA views.


# IDA Views and Cross-References
---

## Overview

Building on our previous installation of IDA, this section explores view modes and cross-references to analyze program flow effectively.


---
## Disassembly View

`Note` : Connect to the lab machine and open the example binary to start.

`File Location` : C:\Users\LetsDefend\Desktop\CourseFiles\hello\

IDA provides three primary modes for examining binaries:

- Graph View

- Linear View

- Proximity view


#### Graph View

Graph View is the default visualization mode when opening a binary in IDA. Below is the Graph View of the primary function in the provided binary:


![](images/module-390-015.png)


Graph View displays instructions organized into basic blocks, which are sequences of instructions with a single entry point and a single exit point. This layout improves control flow understanding by visually representing branches, loops, and conditional jumps as arrows between these blocks.


#### Linear View

Press Space to quickly switch between Graph and Linear view. Another way to examine the binary in IDA is through Linear View, which complements Graph View. The Graph View emphasizes control flow, while the Linear View organizes instructions and data according to their memory addresses, as the binary is laid out in memory.


![](images/module-390-014.png)


#### Proximity View

Proximity View offers a high-level visual overview of relationships between different program components, such as functions, global variables, and cross-references.

To open it:

- Right-click in the Linear View and select “Proximity browser”.


![](images/module-390-013.png)


The image below illustrates the Proximity View in IDA, which visually represents the relationships between the primary function and the other parts of the program. In this view, you can see that the “main” function is central and connects to multiple functions and variables, such as "__isoc99_scanf", "puts", "__stack_chk_fail", "unk_2008", and "aBye".


![](images/module-390-012.png)


---
## Decompiler View

Decompiler View (also called Pseudocode View) shows a C-like representation of assembly code, making it easier to understand logic and control structures.

- `Shortcut` : Press F5 while inside a function to open it.

- `Switch View` : Press Tab to toggle between disassembly and pseudocode.

This view is especially helpful for beginners and for quickly identifying loops, conditions, and the overall structure of functions.


![](images/module-390-011.png)


#### Hex View

In hex view, you can view all of the program's data.

There are two highlighting modes:

- `Text Match Highlight:` It shows matches of selected text across 3 sections.

- `Current Item Highlight` : It highlights the byte group related to the current item.


![](images/module-390-010.png)


Hex View can sync with the IDA View or Pseudocode View using the “Synchronize with” option in the context menu. When enabled, cursor positions stay aligned across views.


![](images/module-390-009.png)


#### Import and Export View

In IDA, the Import and Export views help analyze how a binary interacts with external functions and exposes its own:

- `Import View` : Lists all functions or symbols the binary imports from external libraries (e.g., Windows DLLs or shared objects). This view helps identify API calls or library functions used.


![](images/module-390-008.png)


- `Export View` : Displays functions or symbols that the binary exports for use by other programs. Common in DLLs or shared libraries that provide an Application Programming Interface (API).


![](images/module-390-007.png)


#### Strings View

The Strings View in IDA displays all the strings detected (ASCII, Unicode, etc.) in the binary. You can use it to find hardcoded messages, file paths, function names, or hints. When combined with xrefs, you can quickly jump to code using a string, which is useful for rapidly locating key functions.

- `Shortcut` : Shift + F12


![](images/module-390-006.png)


---
## Cross-References

Cross-references (xrefs) indicate where a function, variable, or address is used elsewhere in the binary. They are essential for understanding program flow and relationships between components.


#### How to Use:

- Place the cursor on a function, instruction, or variable.

- Go to Jump -> Jump to xref to operand... or press X.

- In the dialog that appears, choose an xref and click OK to navigate.

In the example below, the pseudocode for the “main” function requires the global variable “global_choice” to equal 1. We'll use xrefs to see where this variable is referenced.


![](images/module-390-005.png)


As shown, “global_choice” is referenced in both the “check” and “main” functions, helping you trace its usage across the program.


![](images/module-390-004.png)


In this section, we covered various views in IDA and techniques for cross-referencing. The next section will cover data types and structures. We'll cover topics such as creating and using structures, renaming variables, and modifying data types to improve the clarity and readability of the program.


# Data Types and Structures
---

In this section, you will learn how to create and apply structures, rename variables, and change data types to improve code readability during binary analysis with IDA.


---
## IDA Type System

IDA uses a C-like type system, which includes:

- `Structures` : Aggregate data types that group multiple members.

- `Unions` : Allow overlapping of the same memory with different data types.

- `Enums` : Provide named integer constants.


---
## Type Definitions Sources

- Built-in or custom-type libraries (til files)

- Custom types

- Debug information (e.g., PDB or DWARF)


---
## Type Libraries

IDA includes type libraries for common platforms and operating systems, providing predefined data types to facilitate analysis.

To view the loaded type libraries, open the Type Libraries window by navigating to “View → Open subviews → Type Libraries”, or by pressing “Shift + F11”.

`Load Additional Type Libraries` : Go to the “Type Libraries” window. Right-click on the libraries list and select “Load type library…”, or press the “Ins” key, and then select the type library from the list and click “OK”.


![](images/module-390-027.png)


---
## Local Types View

The Local Types View offers a centralized hub for managing and customizing type definitions directly within the IDA user interface (UI). To access this view, navigate to “View -> Open subviews -> Local Types” or press the “Shift + F1” keys.


![](images/module-390-026.png)


---
## Add New Types

You can define custom structures, unions, and enumerations or import them from the loaded libraries. To add a new type, either press the “Insert” key or right-click the types list and choose “Add Type…” from the context menu.


#### Create a Structure (struct)

To create a new structure, open the “Add Type” dialog and go to the “Struct” tab. Configure the following:

- `Name` : A unique identifier for your struct.

- `Fixed layout (Default: Enabled)` : Locks the struct's size and member layout to prevent accidental changes (e.g., while editing related types). Requires you to specify the structure size in bytes manually.

- `Make type choosable (Default: Enabled)` : Makes the struct available in the type list.

- `Pack fields (Default: Disabled)` : Removes padding between fields to reduce memory usage.

- `Create union:` Leave this `unchecked` when creating a structure. Check only if you're defining a “union” instead.


![](images/module-390-025.png)


#### Create a Union

To create a new union, open the "Add Type" dialog box and select the "Struct" tab. On the "Struct" tab, configure the union settings.

- Enter a unique name for the union.

- Check the `Create Union` checkbox.


![](images/module-390-024.png)


#### Create an Enumeration (enum)

To create an enum, open the "Add type" dialog box, switch to the "Enum" tab, and configure it:

- `Name` : Enter a unique name for your enum.

- `Size (Default: Auto)` : The memory size of the enum values. Select size (1, 2, 4, 8 bytes, or Auto). “Auto” allows the compiler to decide based on the values.

- `Number Representation` : How the enum values are displayed in IDA. Choose from Hexadecimal, Decimal, Octal, Binary, or Character (ASCII/Unicode).

- `Signed (Default: Disabled)` : Determines whether enum values can be negative.

- `Bitmask (Default: Disabled)` : When enabled, turns the enum into a bitfield, allowing multiple flags to be represented in a single value using bitwise operations (e.g., OR, AND).


![](images/module-390-023.png)


---
## Example

This example will demonstrate how adding data types and structures can make the code more organized and easier to understand, which is an important skill for any analyst to have.

`Note` : Connect to the lab machine and access the files.

`File Location` : C:\Users\LetsDefend\Desktop\CourseFiles\user\

When you open it in IDA, you’ll notice the logic is hard to understand due to an unidentified “User” struct.


![](images/module-390-022.png)


#### Modifying or Deleting Existing Types

`To modify an existing type` : Press “Ctrl+E” or right-click on the list of existing types and select “Edit type…” from the context menu.

`To delete an existing type` : Press “Del” or right-click on the list of existing types and select “Delete type…” from the context menu.


#### C Syntax Tab

The C syntax tab in IDA lets you define and edit structures, enums, and typedefs using C-like syntax. Witch C syntax tab, you can:

- Declare enums, structs, and typedefs that can be referenced throughout the disassembly.

- Use C-style syntax instead of scripting (like IDC or Python).

- Help IDA interpret custom data types used in the binary.


![](images/module-390-021.png)


---
## Renaming Variables (Stack)

To enhance readability, you can assign meaningful names to local or global variables and functions, registers, and other objects that IDA initially assigned a dummy name.

- In the IDA View, right-click on the variable you want to rename and click “Rename” or press “N” when the variable is cursor-highlighted.

- In the newly opened dialog, enter a new name and click “OK”.

To revert to the original dummy name provided by IDA, leave the field blank and click "OK." This will reset the name to the default.


![](images/module-390-020.png)


---
## Changing Data Types

You can change the data type of any variable by right-clicking on it and choosing “Set item type…” or using the shortcut “Y”.


![](images/module-390-019.png)


Then enter the desired data type you want. For example:


![](images/module-390-018.png)


Once types are applied, the pseudocode closely resembles the original source code, greatly aiding reverse engineering.


![](images/module-390-017.png)


---
## Adding Comments

Adding comments helps annotate analysis. To do this:

- Highlight the line where you want to insert a comment and press “/”:

- In the dialog box, type your comment (you can use multiple lines) and click “OK”. A regular (non-repeatable) comment will be added to the selected line or lines.


![](images/module-390-016.png)


This section focused on creating and applying custom structures and enumerations (enums), renaming variables for clarity, and changing data types to improve the readability of disassembly in IDA and to better understand memory.

The next section will cover identifying function parameters and return values, understanding calling conventions, and applying function prototypes to improve decompilation accuracy and streamline the analysis process.


# Dynamic Analysis and Customization of IDA
---

This section covers how to improve IDA's functionality by modifying its user interface, as well as how to perform dynamic analysis through debugging with IDA.


---
## User Interface (UI) Customization

IDA’s UI is highly flexible. You can rearrange and align widgets to suit your workflow and save your custom layout for future sessions.

- `Save Layout:`

Navigate to “Windows” → “Save desktop” to save your current UI configuration.

- `Change Theme or Colors:`

Go to “Options” → “Colors” to adjust the UI’s color scheme.


![](images/module-390-038.png)


To modify font size or style, go to Options → Fonts.


![](images/module-390-037.png)


---
## Dynamic Analysis with IDA Debugger

IDA includes built-in debugging capabilities that allow you to observe program behavior through local or remote debugging. With local debugging, you can run the program on your machine and trace its execution. You can also set breakpoints and inspect memory or registers in real time.


#### Common Debugging Shortcuts in IDA

- `F9 – Run/Continue` : Starts the program or continues execution after a breakpoint.

- `F8 – Step Over` : Executes the current instruction. However, if it’s a function call, it runs the entire function and then moves to the next line—great when you don’t care about what’s inside the function.

- `F7 – Step Into` : Executes the current instruction and enters the function if the instruction is a call—useful when you want to see what’s happening inside.

- `F4 – Run to Cursor` : Runs the program until it hits the line where your cursor is. It’s handy for skipping over chunks of code.

- `F2 – Toggle Breakpoint` : Adds or removes a breakpoint at the current line.


#### Local Debugging

In this module, we will be using Windows.

`Note` : Connect to the lab machine and access the files.

`File Location` : C:\Users\LetsDefend\Desktop\CourseFiles\debugging\

Open it in IDA to begin analysis.


![](images/module-390-036.png)


As you can see, the program reads your input and compares it with “check_string”. Upon inspection, "check_string" appears to be encrypted.


![](images/module-390-035.png)


To understand how it's decrypted, use xrefs to locate where “check_string” is used.


![](images/module-390-034.png)


Now let’s learn how to debug the binary and observe the decryption process.

First, set a breakpoint at address 0x140001481:

- `Method 1:` Right-click the desired line → Add Breakpoint

- `Method 2:` Click the dot at the beginning of the line


![](images/module-390-033.png)


After setting a breakpoint, you must select a debugger.

Select "Local Windows Debugger" if you're using Windows, or "Local Linux Debugger" if you're using Linux.


![](images/module-390-032.png)


Press F9, input any value, and the program will halt at the breakpoint.


![](images/module-390-031.png)


On the right, you can see the current values of the CPU registers. For instance, RDX points to "check_string," the encrypted string that we are trying to decrypt.

On the left, the program has paused right before the instruction "movzx eax, byte ptr [rdx+rcx]," meaning it is about to read a byte from "check_string."

From here, we can step through the code and observe the decryption process one instruction at a time.

If you want to see what "check_string" looks like after decryption, you can set a breakpoint on this line in the "main" function (decompiler view) and continue debugging.


![](images/module-390-030.png)


Once the program reaches the breakpoint, we can view the decrypted string in the "check_string" global variable.

The decrypted string is "Simple&Xor&Check".


![](images/module-390-029.png)


You can now enter this string into the input field, and the program will display the “Congrats!!!” message.


![](images/module-390-028.png)


This section provided valuable insights into how customizing IDA and debugging can significantly improve the analysis process. The next section will explore patching binaries to alter program behavior.


# Basic Binary Patching
---

In this section, we explore how binary patching can alter a program’s behavior during reverse engineering. By modifying a binary, you can bypass protections, fix errors, or control program flow. This is achieved by editing assembly instructions, such as changing opcodes or using NOPs (no-operations).


---
## Patching

`Note` : Connect to the lab machine and access the files.

`File Location` : C:\Users\LetsDefend\Desktop\CourseFiles\patching\

Open the “patching” binary in IDA.


![](images/module-390-045.png)


The program requires our role to be “Admin”, but as you can see, it is currently assigned as “user”. In the graph view, after calling “_strcmp”, the instruction “jnz” (jump if not zero) is executed, and “_strcmp” will return zero if the two strings are equal. Now, patching becomes a good idea to alter the program flow by changing “jnz -> jz”.


![](images/module-390-044.png)


Click on the instruction line you want to change, then go to “Edit -> Patch program -> Assemble”.


![](images/module-390-043.png)


Change “jnz” to “jz”, then click “OK”.

Lastly, apply changes to the binary via “Edit tab -> Patch program -> Apply patches to the input file”.


![](images/module-390-042.png)


Now, rerun the binary. You should see that it grants Admin access.


![](images/module-390-041.png)


---
## NOP-ing Instructions

NOP-ing instructions are a “no-op”, meaning they don't affect the program's execution in any significant way.

Instead of patching “jnz” to “jz”, an alternative approach is to NOP out the “_strcmp” call and replace “test eax, eax” with “xor eax, eax”.

After applying this method, you may encounter junk bytes that cannot be disassembled. This occurs because instructions vary in length, and when patching code with NOPs, it's crucial to maintain proper instruction alignment.


![](images/module-390-040.png)


You can change multiple bytes by selecting “Edit → Patch Program → Change Byte”.

We know that the NOP instruction corresponds to the byte “\x90”. You can check “xor eax, eax” by using: https://defuse.ca/online-x86-assembler.htm#disassembly


![](images/module-390-039.png)


`Note:` Also, you can use the radare2 tool for this operation.

```txt
rasm2 -a x86 -b 32 "xor eax, eax"
```

Change the byte sequence in the image to: `90 90 90 90 90 31 C0 75 20 48 8D 05 15 0E 00 00`.


![](images/module-390-048.png)


Click OK then apply the patch.


![](images/module-390-047.png)


Rerun the program, and you should obtain the same result as with the first method.


![](images/module-390-046.png)


In this section, we’ve now covered the basics of binary patching, including:

- Modifying assembly instructions,

- Changing opcodes,

- NOP-ing instructions to alter program behavior.

These techniques are essential for reverse engineering and customizing binaries. In the next section, we’ll explore `IDC Scripting Fundamentals`.


# IDA Scripting Fundamentals
---

IDC is IDA’s native scripting language, designed to extend basic IDA functionality. With a syntax similar to C/C++, IDC allows you to write scripts that automate complex or repetitive tasks.

[This reference documentation](https://idc.docs.hex-rays.com/) provides a detailed overview of all IDC functions (including those related to debugging), describing their parameters, return values, and usage guidelines.


---
## Creating an IDC Script

The following simple script demonstrates the essential structure of any IDC code:

- Include the IDC standard library

- Define a main function

- Use built-in functions like Message()

- Return a value


![](images/module-390-063.png)


There are two ways to run this script:

- Save it as a file, then select “File” → “Script file”

- Run it directly using “File” → “Script command”


![](images/module-390-062.png)


We will use the Script command option to execute the code.


![](images/module-390-061.png)


Now that we covered how to create a basic IDC script, next we will develop one that assists with reverse engineering.


---
## Automation with Scripting

`Note` : Connect to the lab machine and access the files.

`File Location` : C:\Users\LetsDefend\Desktop\CourseFiles\scripting\

Open the example binary and examine it. You'll notice that it is a stripped binary, which does not contain any debugging symbols.


![](images/module-390-060.png)


Decompile the "main" function. There are many function calls, but since the binary is stripped, their purpose is unclear. We will use reverse engineering to find out.


![](images/module-390-059.png)


Open the first function called in the “main” function, named “sub_1149();”. It simply executes “printf("%d", 0);”.


![](images/module-390-058.png)


Upon checking the subsequent functions, you'll notice that the printed number increases by one each time. All these functions are defined before the “main” function. So, we can write a simple IDC script to iterate over all functions in that range.


![](images/module-390-057.png)


First, we need to declare the “main” function in our script and define the following variables:

- `addr` : Current function address.

- `funcName` : Name we will assign (like "print_0").

- `Count` : Counter for naming the functions.

The first function starts at address “0x1149”, and the counter begins with “0”.


![](images/module-390-056.png)


Check all functions starting with "addr." "BADADDR" is a special constant that represents an "invalid address." Ensure that the “addr” value doesn't exceed “0x9DE9,” which corresponds to the address of the “main” function:


![](images/module-390-055.png)


Next, we check if the address contains code. If not, we tell IDA to convert the bytes at that address into code:


![](images/module-390-054.png)


First, check if a function already exists at the specified address.

If not, use "MakeFunction()" to define a function starting there and let IDA determine where it ends:


![](images/module-390-053.png)


If all checks pass, we format the name, rename the function, move to the next one:


![](images/module-390-052.png)


Finally, we print the number of renamed functions:


![](images/module-390-051.png)


The final script is as follows, with all the elements combined:


![](images/module-390-050.png)


After running the script, we get the following result.


![](images/module-390-049.png)


IDC scripting is a powerful tool for automating analysis in IDA. By mastering these fundamentals, you can develop custom scripts that significantly improve your reverse engineering speed and accuracy.


# Introduction to IDA
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/introduction-to-ida"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


