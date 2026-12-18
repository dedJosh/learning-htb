<!-- htb-academy-module: 514 -->

# System Architecture and Hardware Security
---

The primary area of concern for information security is IT systems. Because, except for some applications with limited scope, information that needs to be protected is stored and processed by IT systems.

IT systems are generally managed or coordinated by computer systems. At this point, the concept of a computer system should not be considered as a specific device such as a "PC-Personal Computer", but as units that manage IT systems in general. Accordingly, a wide scale should be considered, from embedded systems to huge servers.

From this standpoint, understanding the architectural structure of computer systems becomes crucial for information security experts as computer systems are essential components of the field of information security.

However, IT systems operate at a hardware level, implying that ensuring security at the hardware layer, particularly within key components such as the CPU and memory units, is essential for ensuring information security.

Hence, it is crucial for information security experts to have a thorough understanding, particularly of CPU and memory architectures.

This module will cover "Computer System Architecture and Hardware Security" with sufficient depth to equip information security experts with the necessary knowledge.

In this context, first of all, architectural models that are basic for computer systems will be mentioned. Subsequently, the CPU structure, the center of computer systems, and its special application derivatives will be mentioned.

In the last part of the module, memory structures, the problem of data residue in memories, and safe memory-cleaning methods will be discussed.


# Computer Architecture Models
---

Although computers have various structures and capacities, they have common architectural models. These systems, based on basic architectural models, evolve specifically for their application areas. They serve end users in different structures, from mini-smart devices to huge server systems.

In this section, we will provide some information about the architectural models that form the basis of today's computer systems and are still valid.


---
## Von Neumann Architecture

Von Neumann Architecture is a model of computer architecture that establishes the basic design principles of modern computers. This model was first proposed by mathematician and computer scientist John von Neumann in 1945. According to this model, a basic computer architecture consists of a central executive unit, a memory structure that collects data, and input/output (I/O) units.


![](images/module-514-004.png)


Below is a brief overview of the fundamental components of the structure proposed under the framework of Von Neumann Architecture:

- `Central Processing Unit (CPU):` The CPU is the central processing unit of Von Neumann Architecture and computer systems. By coordinating the peripheral units, in terms of the operation of the computer system; it reads instructions, interprets them, and processes data. It includes the CPU, ALU (Arithmetic Logic Unit), and CU (Control Unit) subunits.

- `Memory:` Programs and data are stored in the computer's memory. Memory serves for both instructions and data, enabling simultaneous storage of programs and data. The processor reads from and writes to memory.

- `Instruction Set:` It refers to the set of instructions that the computer processor can understand. These instructions are read from memory, interpreted, and executed by the processor.

- `Data Bus and Address Bus:` The data bus allows data to be transported within the computer. The address bus allows memory addresses and instructions to be transmitted.


![](images/module-514-003.png)

( `Image Source` : Eleventh Hour CISSP Study Guide)


- `Input and Output Devices:` Input and output devices, such as a keyboard, mouse, monitor, printer, and other external devices, allow the computer to communicate with the outside world.

Von Neumann Architecture proposed a structure ideal for programmability, flexibility, and general use. This basic model laid the foundation for the design of modern computers and is still widely used. Based on these basic principles, computers can be operated by various operating systems, applications, and programs, enabling them to perform a wide variety of tasks.


---
## Harvard Architecture

Harvard Architecture, like Von Neumann Architecture, is a model that defines basic computer architecture. Although it is based on Von Neumann Architecture in terms of design, it proposes some improvements.

Below, differences within Harvard Architecture are summarized:

- `Memory Management:` Harvard Architecture proposes a structure in which data and instructions are stored in separate physical memories. It facilitates swift access to various data through two distinct memories: Data Memory and Instruction Memory.

- `Speed and Performance:` The different memory structures proposed within Harvard Architecture make it possible to process both instructions and data at the same time, increasing the speed of the processor.

- `Parallel Processing:` Harvard Architecture proposes separate paths and processing units for instructions and data. This facilitates parallel processing and allows the processor to run faster.

Harvard Architecture has fostered the development of a faster and more efficient model through its enhancements to Von Neumann Architecture. It has established a robust framework within modern computer architecture.


![](images/module-514-002.png)


---
## Instruction Set Architecture

Instruction Set Architecture (ISA) defines the instructions of computer systems, their functionality, and how they operate. In this context, it offers an interface and model for software and system developers. It determines the interaction between the processor and software.

Instruction Set Architecture is not an alternative approach to Von Neumann and Harvard Architecture. It is an architectural approach that models the processing of instruction sets within architectures based on them.

Although there are different sub-architectures within Instruction Set Architecture, they are primarily categorized into two groups: CISC and RISC architecture. The main features of the two architectures are given below:


#### CISC (Complex Instruction Set Computer) Architecture

The CISC architecture offers more generality and flexibility in handling a wide variety of instructions. This architecture is used in the processors of modern general-purpose computers (Intel x86 etc.).

The main features of this architecture are given below:

- `Complex Instruction Set:` CISC architecture employs an instruction set containing a wide array of complex instructions, which encompass multiple operations and execute various tasks within a single instruction.

- `Less Register Usage:` CISC processors generally use fewer processor registers and some of the instructions operate in memory. This can lead to frequent memory accesses.

- `Complex Addressing Modes:` CISC processors can have complex addressing modes, making memory access more flexible and complex.

- `High-Level Dependencies:` CISC instructions may be interdependent, necessitating sequential processing of instructions. This can sometimes lead to processors taking more time.


#### RISC (Reduced Instruction Set Computer) Architecture

RISC architecture is especially preferred for high-performance computers and mobile devices. Processors such as ARM, and PowerPC, which are used especially in mobile systems and specific applications, are examples of this. RISC architecture processors are generally used in modern mobile phones and smart devices.

The main features of this architecture are given below:

- `Simple Instruction Set:` RISC architecture uses a limited and simple instruction set. Each instruction is designed to perform a basic operation.

- `More Register Usage:` RISC processors typically use more processor registers and operate instructions on these registers. This reduces memory access.

- `Simple Addressing Modes:` RISC processors have simple and direct memory access modes, making memory access faster and more consistent.

- `Less Dependency:` RISC instructions generally do not depend on each other, and processors can process instructions more independently.


---
## Protection Ring Architecture

Protection Ring Architecture is a computer security mechanism that segments the operating system and applications based on their trust level. Each level is called a ring and has its own set of privileges and access rights. While Ring 3 has the lowest level of authority, the authority level increases towards Ring 0.

Thanks to this architecture, if a malicious program takes control of a process in Ring 3, it cannot access more privileged rings such as Ring 0. This helps prevent malicious programs from taking over the entire system.

- `Ring 0:` This ring contains the most privileged code, such as the operating system kernel and hardware drivers. The code in ring 0 can access all hardware and memory resources.

- `Ring 1:` This ring contains less privileged code, such as device drivers and system services. The code in Ring 1 cannot access all hardware resources, but it can still access a wide range of resources.

- `Ring 2:` This ring contains user applications. Code in Ring 2 has the least privilege and can only access a limited set of resources.

- `Ring 3:` This ring is not actually a hardware ring, but is used to identify user applications running in protected mode.


![](images/module-514-001.png)


Protection Ring Architecture was first proposed by Maurice Wilkes, who worked at IBM, in 1967. Wilkes suggested that the Protection Ring architecture could be an effective way to protect computer systems from unauthorized access and malicious attacks.

Wilkes's suggestion was adopted by IBM's System/370 processor family in 1974. The System/370 was the first large-scale implementation of the Protection Ring architecture.

Protection Ring architecture is a widely used computer security mechanism today. Processor manufacturers such as Intel and AMD also support protection ring architecture in their processors.

In this part of the module, Von Neumann architecture, Harvard architecture, Instruction Set Architecture, and Protection Ring Architecture were mentioned. In the next part of the module, the subject `CPU and Execution Types` will be explained.


# CPU and Execution Types
---

## CPU and Structure

CPU, also known as Microprocessor, is the central unit of computer systems. It Directly performs or coordinates complex calculations that enable computer systems to perform their intended tasks. Due to its critical role in the functioning of the CPU and the emphasis on different operating modes, it is explained under a separate section heading.


![](images/module-514-010.png)

( `Image Source` : https://www.geekawhat.com/the-intel-vs-amd-cpu-rivalry-is-about-to-enter-a-new-dimension/ )


Although CPUs are quite complex structures, 3 components form the basic structure:

- ALU

- control unit

- registers

Below is information about these components and their functions within the CPU:


![](images/module-514-009.png)


#### ALU

ALU (Arithmetic Logic Unit) is the subsystem of a processor that performs basic mathematical and logical operations.

ALU is the building block of all processors, ranging from those performing the simplest operations to the most complex computer systems. Modern computers contain highly complex and powerful ALUs within their microprocessors and graphics cards.

The ALU consists of two main parts:

- `Arithmetic unit` : Performs arithmetic operations such as addition, subtraction, multiplication, and division.

- `Logic unit` : Performs logical operations such as logical AND, OR, NOT.


![](images/module-514-008.png)

( Image Source : www.wikipedia.com )


#### Control Unit

The Control Unit (CU) retrieves instructions from memory, sends them to ALU, and transmits the results back to memory during the operation of the processor. In summary, it acts as a bridge between the CPU and memory.

The responsibilities of the Control Unit are outlined below:

- `Reading and interpreting instructions:` The CU receives instructions from memory and interprets them. This involves determining the function of the instruction.

- `Execution of instructions:` CU sends instructions to ALU. The ALU executes them and returns the results to the CU.

- `Ordering of instructions:` CU puts the instructions in order. This ensures that they are executed in the correct order.

- `Interrupting instructions:` CU can interrupt instructions. This allows the CPU to execute another task.


#### Registers

Registers are small, high-speed memory units located inside the CPU. They hold data and addresses that the CPU uses to execute instructions.

Registers improve the performance of the CPU by reducing the need to access memory. Registers, instead of accessing memory, allow the CPU to store instructions and data within them. This allows the CPU to execute instructions faster.

Registers are generally fixed in size. For example, in a 32-bit CPU, each register can store 32 bits of data.


---
## CPU Execution Types

Processor structures have a general operating principle. However, the way they work or coordinate processes may vary. These ways affect the performance of end-user systems, especially personal computers. Below, these modes of operation and their distinctions from each other are given with examples:


#### Multiprocessing

Multiprocessing is a design that combines two or more processors to perform tasks faster. It is anticipated that multiple processors will be faster than a single processor. Challenges in processor design have made multiprocessing necessary.


![](images/module-514-007.png)


#### Multitasking

Multitasking is the execution of more than one task or program simultaneously by a CPU system. The main difference between multitasking and multiprocessing is that tasks are implemented by a single processor core in multitasking. A seamless transition between tasks is achieved in such a manner that end users do not perceive it. This creates the illusion that different tasks are operating simultaneously. However, separate memory and resources are used for each task in all instances, leading to increased memory requirements.

If we were to give an example from end-user systems, the ability of a computer to simultaneously run applications such as Word, Excel, player, and browser is an example of multitasking.


![](images/module-514-006.png)


#### Multiprogramming

Multiprogramming, like Multitasking, involves the simultaneous execution of two tasks on a single processor. However, there are some differences as given below:

- Multiprogramming applies to large-scale systems such as mainframes while multitasking is widely used in end-user systems.

- Multitasking is coordinated by common operating systems. Multiprogramming, on the other hand, is coordinated with specifically written applications.

- While multitasking gives the user the feeling of managing multiple tasks simultaneously, multiprogramming aims to keep the processor continuously active and efficiently use resources without concern for this in systems where it is used.


#### Multithreading

Multithreading, beyond the parallel execution of multiple processes or tasks, is the concept of running multiple operations within a single task in parallel.

An example could be given with the common MS Office Word application running on end-user computers, where typing text and simultaneously performing spell-checking can occur.


![](images/module-514-005.png)

( Image Source : www.wikipedia.com )


In this section of the module, the concept of the CPU, its structure, and various types of CPU execution are discussed. The next part of the module will cover the topic of `Application Specific CPU Structures` ."


# Application Specific CPU Structures
---

CPUs are the basic executive component of all computer systems, especially PCs and server systems. However, information systems encompass various forms beyond just PCs and server systems. CPUs are also developed and used in diverse forms based on specific requirements. Below, the most significant CPU structures, their basic features, and usage areas will be outlined.


---
## Microcontroller

Microcontrollers are specialized structures that contain many components such as memory, input/output (I/O) ports, timers, counters, and sometimes communication interfaces, in addition to the CPU structure within an integrated circuit (IC).

They generally possess features such as low power consumption, low cost, and compact size. Microcontrollers are programmable and customizable. The software installed on microcontrollers is designed to meet the needs of a specific application.


![](images/module-514-015.png)


On the other hand, this flexible and user-friendly microcontroller structure causes a loss in speed and performance compared to microprocessors (CPUs). In this context, they cannot be used in environments that require high processing power, such as computer or server systems.


![](images/module-514-014.png)


Microcontrollers are frequently used in embedded systems and are designed for devices that perform a specific function. Examples include IoT structures, automotive systems, and medical devices.

Below are examples of the most well-known microcontroller families:

- Microchip Technology's PIC 12/16/18 & PIC32 Series. ...

- Texas Instruments MSP430 Series. ...

- Renesas' Synergy S1/S3/S5/S7, RA, & RX Series. ...

- NXP's LPC1100 & S32K Series. ...

- STMicroelectronics' STM32 Series.


![](images/module-514-013.png)

( `Image Source` : https://eu.mouser.com/ )


---
## FPGA

FPGA (Field-Programmable Gate Array) is a type of integrated circuit that contains programmable logic gates. These logic gates can be reprogrammed using software.

Although FPGAs are similar to microcontrollers in terms of programmability at first glance, there is a fundamental difference between them. While the microcontroller has a fixed CPU and hardware structure, in FPGA, customized CPU structures and peripherals can be created through programming.

Unlike microcontrollers, Verilog and VHDL (Very High Speed Integrated Circuit Hardware Description Language) programming languages are used in FPGA programming.

FPGAs require higher costs than microcontrollers, both in terms of procurement and implementation. Accordingly, they are preferred in specific situations where speed and security are needed rather than general use.

Below are examples of these areas of use:

- Military Systems

- Satellite Systems

- Signal Processing Systems Requiring High Speed

FPGAs are slightly behind in terms of prevalence compared to microcontrollers. It does, however, have the support of strong suppliers.

Listed below are the most well-known FPGA suppliers:

- Xilinx Inc.

- Lattice Semiconductor.

- Intel Corporation (Formerly Altera)

- Microsemi Corporation (Formerly Actel)

- Microchip Technology

- QuickLogic Corporation


![](images/module-514-012.png)

( `Image Source` : [www.xilinx.com](http://www.xilinx.com) )


---
## ASICs

ASICs (Application-Specific Integrated Circuits) are integrated circuits crafted and fabricated for a particular application. Unlike FPGAs, ASICs are tailored and manufactured to be optimized for a specific application, hence typically offering superior performance and efficiency.

ASIC circuits cannot be programmed like FPGAs or Microcontrollers. They can undergo specific enhancements or limited configurations. As a result, the design phases necessitate thorough research and high expertise. There is no room for errors during production.

Due to their costs, ASIC structures are generally designed and produced specifically for applications and systems.

The most common commercial production and use of ASIC circuits is smart cards since they are typically used for applications such as identity, passport, and credit cards, which do not require extensive programming and are used in similar ways worldwide.


![](images/module-514-011.png)

( `Image Source` : Wikipedia)


Microcontrollers, FPGAs, and ASICs are mentioned in this part of the module. In the next part, the topic `Memory Types and Usage Area` will be explained.


# Memory Types and Usage Area
---

Memory structures are one of the fundamental components of both processors and computer architecture. Furthermore, they serve as the storage repositories for data intended to be safeguarded. Therefore, understanding memories and their security sensitivities is one of the important focal points of information security.

Memory can vary in types based on specific needs, and security concerns are also contingent upon these types. Thus, it is essential to first comprehend the various types of memory.

Memories can be categorized in various ways. The most widely accepted classification is as follows:


![](images/module-514-020.png)

( `Image Source` : Wikipedia)


---
## Volatile Memories

Volatile memory is a type of memory where data is erased when the power to the memory circuit is cut off. It is utilized for fast access and the temporary storage of data.

The most known and used types of volatile memories are RAM (Random Access Memory) and Cache memories.


#### Random Access Memory (RAM)

Random Access Memory (RAM) is a type of memory where data that needs to be accessed quickly and temporarily is stored in computer systems. Thanks to Random Access Memory (RAM), applications and systems can be launched and accessed quickly.

They are classified as Random Access Memory (RAM), SRAM, and DRAM.

- `DRAM (Dynamic Random Access Memory):` It contains capacitors that need to be electrically refreshed continuously. Therefore, it is called "dynamic." The advantage of DRAMs is that they are offered at relatively larger capacities and economical prices. However, due to the need for periodic refreshing, they have slower access times. They are common in PCs and similar computer systems that require high-capacity RAM.


![](images/module-514-019.png)

( `Image Source` : [www.amazon.com](http://www.amazon.com) )


- `SRAM (Static Random Access Memory):` SRAM is faster than DRAM because the data does not need to be refreshed continuously. It utilizes flip-flop circuits and is hence referred to as "static." SRAM offers faster access times but is more expensive and has lower capacity. As a result, it is commonly used not in general-purpose computers but in specific embedded systems where speed is more crucial.


![](images/module-514-018.png)

( `Image Source` : [www.westfloridacomponents.com](http://www.westfloridacomponents.com) )


#### Cache Memories

Cache memories are memories used for data that needs to be accessed quickly during the operation of computer systems and used to temporarily store data. It is one of the most basic components of the CPU and similar management tools.

Cache memories are used to increase the data access speed between RAM and the processor. In this way, data and instructions frequently used by the processor are provided quickly and the processors operate more efficiently. Cache memories have a volatile structure, meaning that data loss is expected when power is cut off.


---
## Non Volatile Memories


#### Read-Only Memory (ROM)

Read-only memory (ROM) is a type of memory in computer systems on which data cannot be written or changed. These memories allow data to be stored permanently and preserved even when power is lost.

Read-only memory (ROM) is defined as non-writable/non-programmable in name and basic definition, but it has been developed over time and writable/programmable types have been produced.

However, since basic integrated circuit structures develop on the first ROM type, they are still defined under the ROM group. The memory types collected under the ROM group are summarized below:

- `Mask ROM` : Mask ROM is programmed during production and lacks the capability to overwrite or modify data subsequently. It is often used to permanently record data on special integrated circuits (IC). The fact that the Mask ROM is immutable increases the reliability of the data it contains.

- `PROM:` PROM is a type of ROM that can be written once by the user. The content of PROM is typically permanently set during the initial writing process in a fabrication environment. PROM is commonly employed to store small amounts of data, such as firmware.

- `EPROM:` EPROM is a type of ROM that can be programmed and written by the user. EPROM memory cells can be erased and reprogrammed with ultraviolet light. In this context, it mechanically has a window. Through this window, the memory cells are treated with ultraviolet light.

- `EEPROM:` EEPROM is a type of electrically erasable and reprogrammable ROM. Because it is relatively easy to program and write, it is used to store application data and user data that require frequent changes.


![](images/module-514-017.jpg)

( `Image​`

`Source:`

[www.atariprojects.org](http://www.atariprojects.org) )


- `Flash Memory:` Flash memory has a structure similar to EEPROM. However, it has larger capacities and faster data reading and writing capabilities because, in Flash Memory structures, writing and reading are done in blocks. Flash memory is widely used for a multitude of applications. USB sticks used for data transfer and storage, and SD cards used as additional storage units in mobile systems are the most well-known examples.


#### HDD Memory

HDD (Hard Disk Drive) is a data storage memory that stores data magnetically and has traditional mechanical moving parts.

HDDs have been widely used in computers and other storage devices for many years. Due to its large capacities and relatively low costs, it is still preferred in data centers, servers, and devices such as desktop computers. However, due to their advantages such as faster data access, low power consumption, and durability, SSDs are becoming increasingly popular as an alternative to HDDs.


#### SSD Memory

SSD (Solid State Drive) memories, like HDD memories, are memory structures that permanently store relatively large amounts of data.

SSD memories, unlike HDDs, do not have a magnetic structure but are similar to Flash memory structures. For this reason, in some classifications, they can be grouped together with Flash memories under the ROM category.

SSD memories are a newer technology than HDD memories and have many advantages as exemplified below:

- Faster access times

- Low power consumption

- Quieter operation

- Smaller size and weight

However, since it still lags behind HDD in terms of price, its usage has not surpassed that of HDD (2023).


![](images/module-514-016.png)

( `Image Source` : https://softwarekeep.com/blog/ssd-vs-hdd-difference )


#### Optical Memories

Optical memory is a type of data storage in which data is stored using optical technology. This type of memory does not use magnetic or electronic fields like magnetic or electronic memories. Instead, it uses laser light or optical disciplines. They are generally used for external data storage.

The most important examples of optical memories are CD (Compact Disc) and DVD (Digital Versatile Disc) memories. The use of optical memories has been quite limited due to the developments in other memories and the increase in the possibility of data transfer over the internet.

In this part of the module, volatile memories and non-volatile memories are mentioned. In the next part, the subject `Data Remanence Problem and Data Sanitization` will be explained.


# Data Remanence and Data Sanitization
---

The typical usage scenario of memory structures involves storing data temporarily and then removing it from memory. This deletion can occur for various reasons, as given below:

- The renewal status of data due to the operation of memory in computer architecture

- The need to store new data to replace old data depending on user needs

- The need to destroy data in memory due to malfunction or legal reasons

Whatever the purpose of data cleaning, it is critical to eliminate the deleted data so that it cannot be obtained again. This situation brings up the concepts of `Data Remanence` and `Data Sanitization` .

`Data Remanence` is the problem of partially or fully accessible data after deleting data from memories. This may cause critical security vulnerabilities depending on the level of data accessed.

`Data Sanitization` is the process of permanently and securely removing sensitive data from storage devices.

In this section, the methods applied within the scope of data remanence problem and data sanitization for different memory types and their security will be discussed.


---
## Power Cut-Off Method

In some memory types, when the power supplying the memory is cut off, the data on them disappears. Volatile (RAM, Cache) memories are the best examples of these types.

Accordingly, data remanence problems are not expected to occur in Volatile Memories. For this reason, there is no need for extensive work on deleting data on volatile memories and destroying memories.

However, there is an attack method known as "Cold-Boot Attack" in the literature that should be considered in volatile memories.


#### Cold Boot Attack

"Cold Boot Attack" is a type of attack that aims to ensure that data is permanent in memory by spraying physically freezing sprays on actively working RAM and Cache memories in systems.

`Preliminary Information:` In computer systems, especially end-user PCs, sensitive data such as passwords are generally kept in permanent memories with cryptographic precautions. Therefore, people who physically access these memories can only access the encrypted version of the data.

On the other hand, during the operation of the systems, the data in question is moved to RAM and Cache memories in cleartext mode due to operational requirements. This data, which is in cleartext in the memories during system operation, must be lost when the system power is cut off. This behavior is already a characteristic feature of volatile memories.


#### Attack Steps

Cold boot attack generally occurs with the following steps:

1. The attackers physically access a PC or similar information system whose power has not yet completely diminished (sleep mode, rest mode, etc.).
2. It can be assumed that the attackers do not have the opportunity to use the device by normal means, such as the user, due to the operating system password or similar measures.
3. The attackers access the RAM and caches of the system (without removing the memory and cutting off its power) and spray freezing spray materials (Liquid nitrogen etc.) on the memory.
4. After waiting a while, they remove the memory. In this process, even if the power of the Volatile memory is cut off, the data is frozen on the memory with the freezing spray effect.
5. When the attackers move to a safe area, they insert the memory into another system and steal the sensitive data in it.

A demo of the attack is available at the link below:

`Attack Demo`


#### Precaution

The most basic precautions for a cold boot attack are given below:

- In environments where physical security cannot be guaranteed, computer systems should not be left without their power completely cut off.

- In critical systems tools that can perform encryption on RAM memories (Microsoft Xbox, VeraCrypt, etc.) should be used.


---
## Deleting/Reformatting

Deletion is performed through commands given via the operating system or equivalent software. Triggers are initiated through commands or keys such as "delete" or "erase." With deletions done in this manner, it may be possible to access this data through system commands provided by interfaces or additional software interventions. Therefore, this method can only be preferred when there is no sensitivity to the data.

Deleting/Reformatting is widely used in HDD, SSD, and Flash Memory structures that store similarly comprehensive data.

In EEPROM and EPROM memories, which are relatively less common, deletion is carried out through mechanisms specifically developed for these systems.


---
## Overwriting

Overwriting is used to clean HDD, SSD, and Flash memories containing sensitive data. In this method, tools developed for memory cleaning write additional data layer by layer onto the memory from which the data has been deleted. These data can be "0", "1", or "random" depending on the tool.

Overwriting is performed using memory-cleaning tools designed for this purpose. These tools can be custom-developed or commercially available. Examples of such tools include BitRiser, BitWiper, CCleaner, and DBAN.

In the commercial procurement of these tools, determining which ones are reliable can also pose a separate issue. At this point, the tools being NIST-certified can be considered as a criterion.


![](images/module-514-025.png)

( `Image Source` : https://techbaked.com/bitraser-file-eraser-review/ )


---
## Degaussing

Degaussing is a method used to neutralize the magnetic field. In this context, it is also used to clean magnetic-based storage memories such as HDD.

Degaussing is a more reliable method than Deleting/Reformatting and Overwriting. It is also preferred when other methods cannot be used due to disk failures.


![](images/module-514-024.png)

( `Image Source` : [www.bitraser.com](http://www.bitraser.com) )


When choosing degausser tools, choosing models approved by NIST or NSA for reliability will contribute to the safety of the process.


---
## Destruction

The main motivation for Deleting/Reformatting, Overwriting, and Degaussing is on the reuse of memories from which data has been cleared. However, if the memories that process data with a very high level of sensitivity become out of use, the memories that store the data are expected to be destroyed in the safest way and not reused in any way.

In addition, destruction is necessary in the following cases:

- If there is a malfunction in the memories that need to be cleared and software access is not possible. (In this case, Deleting/Reformatting and overwriting cannot be applied.)

- If it is not possible to access the systems needed for degaussing applied to HDD memories.

The destruction method is applied to all types of memory, including HDD, SSD, Flash, and ROM Memory. Especially for Mask ROM memories, where data deletion is not possible, it is the only alternative. It is also necessary for the secure destruction of EPROM and EEPROM memories, where effective deletion is not possible by overwriting.

The ideal method for Destruction is to use tools designed and approved for safe destruction, similar to the Degausser. However, if access to these tools is not possible, memories may be destroyed using primitive methods so that they cannot be recovered.


![](images/module-514-023.png)

( `Image Source` : [www.mobilerecordshredders.com](http://www.mobilerecordshredders.com) )


Another group of memories where the destruction method is applied is optical-based memories (CDs, DVDs, etc.). This is because writing or erasing operations on optical-based memories are generally very limited. Therefore, when the data and memories inside are desired to be destroyed, "destruction" is preferred.

Shredder tools are commonly utilized for destroying optical-based memories and are commercially available.


![](images/module-514-022.png)

( `Image Source` : https://www.kobra-shredder.com/products/kobra-shredder-400-hs-om-auto-oiler )


In optical memories, organizations handling critical data may find it beneficial to consider the "DIN 32757-1" standard along with the security levels defined when procuring shredder tools.

The standard can be accessed for a fee through the official web portal

( https://www.en-standard.eu/din-standards/ ).

Access to brief and summarized information on security levels is available via the following diagram:


![](images/module-514-021.png)

( `Image Source` : https://www.reddit.com/ )


In this part of the module, the data retention problem and the methods used to solve it are mentioned.


# System Architecture and Hardware Security
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/system-architecture-and-hardware-security"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


