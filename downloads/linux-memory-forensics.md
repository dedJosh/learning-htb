<!-- htb-academy-module: 513 -->

# Introduction to Linux Memory Forensics
---

In the ever-evolving landscape of the digital age, cybersecurity and forensics have become more important than ever. In this fast-paced environment, "Memory Forensics", or memory forensic analysis, has emerged as an indispensable tool in the investigation of cybercrimes and security breaches. Developing memory forensics skills, especially on systems running Linux operating systems, allows professionals to more effectively identify, analyze, and mitigate these threats.

Memory Forensics involves the examination of a system's physical memory (RAM). This is vital to understanding what a computer is currently doing or has done in the past. In the event of a system crash, malware infection, or other security breach, the data stored in RAM can be extremely valuable information. The Linux Memory Forensics module provides a comprehensive guide to accessing, analyzing, and reporting this valuable information.


![](images/module-513-001.png)


Memory forensics is primarily used for malware analysis, debugging, analyzing system performance issues, detecting data leaks, and monitoring user activity. It is also critical for root cause analysis of system crashes and understanding of attackers' actions during a security breach.


---
## Required Tools

LiME (Linux Memory Extractor) and Volatility for Linux Memory Forensics are essential tools that are widely used for memory analysis. The purpose and use of each tool is described in detail below:


#### LiME (Linux Memory Extractor)

LiME is a tool designed for use in Linux operating systems to create a secure copy of the system's RAM. It works as a kernel module and can export the contents of memory in various formats (e.g. raw, lime format) to a disk file.

LiME is used during forensic analysis and security investigations to collect data from system memory. This includes valuable information about running system processes, network connections, user sessions, and even potentially malicious software. LiME allows retrospective analysis of events that occurred while the system was down or active by creating a complete and unaltered copy of the data.


#### Features of LiME:

- Hash of dumped memory

- Acquisition via network interface

- Minimal process footprint

- Full Android memory capture

LiME can be installed on Ubuntu Linux distribution as shown in the screenshot below. These commands will create the required LiME module for the system. In Linux, the module is used for memory dumping.

# The 'lime' repository is downloaded.

```shell
git clone https://github.com/504ensicsLabs/LiME.git
```

# You change to the 'lime/src' directory.

```shell
cd LiME/src/
```

# The code is compiled with the make command.

```shell
make
```

# The 'lime' is searched for within the kernel modules using the lsmod command.

```shell
lsmod | grep -i lime
```


![](images/module-513-002.png)


This concludes the Linux LiME installation and the Linux LiME tool is ready to use. We will explain how to use it in the next sections.


#### Volatility

Volatility is an open-source memory analysis framework. It is available for both Linux and Windows environments. Volatility is a powerful tool for analyzing the information contained in the RAM of operating systems. Compatible with a wide range of operating systems and memory dump formats, Volatility provides a comprehensive framework for memory analysis. It is written in Python and has an extensive library of plug-ins.

Volatility is used to analyze memory dump output from tools such as LiME. It allows users to list processes in RAM, DLLs, network connections, open files, registry keys, and more. It is also used to detect malware, reveal hidden codes, and examine general user activity on the system. Volatility is one of the most widely used memory forensics tools and is essential for performing detailed memory analysis.

Volatility supports several sample file formats and can convert one to another. The supported file formats are listed below:

- Raw linear sample (dd)

- Hibernation file (from Windows 7 and earlier)

- Crash dump file

- VirtualBox ELF64 core dump

- VMware saved state and snapshot files

- EWF format (E01)

- LiME format

- Mach-O file format

- QEMU virtual machine dumps

- Firewire

- HPAK (FDPro)

Installing Ubuntu 22.04 Volatility3 can be done as shown below.

Python3 or higher is required to use Volatility3.

# The latest version of Volatility is downloaded from the official repository.

```shell
git clone https://github.com/volatilityfoundation/volatility3.git
```

# You change to the 'volatility3' directory

```shell
cd volatility3/
```

# Run "python3 setup.py build" command

```shell
python3 setup.py build
```

# Run "python3 setup.py install" command

```shell
python3 setup.py install
```

# To install the most minimal set of dependencies use a command such as

```shell
pip3 install -r requirements-minimal.txt
```


![](images/module-513-003.png)


The installation of Volatility3 is now complete and the tool is ready for use. We will explain how to use Volatility3 in the next sections.


---
## Conclusion

In the digital age, cybersecurity, and forensics have become increasingly important, and memory forensics has become a fundamental tool for analyzing cybercrimes and security breaches, especially on Linux systems. At its core, LiME is a memory dump collection and analysis tool that securely retrieves valuable data from system memory, while Volatility provides detailed analysis of that data. Both tools are valuable resources for forensic analysts and are used in a variety of areas including malware detection, debugging, and user activity monitoring. Effective use of these tools allows for more detailed and accurate forensic analysis.

In the next section, we will discuss creating a memory dump using the LiME tool.


# Capturing Memory Dumps
---

On Linux systems, "memory dumping", that is, taking a snapshot of system memory (RAM) and saving it to disk for later analysis, is extremely important, especially for forensics and troubleshooting.

This is especially important when the system is rebooted. When the system is rebooted, the information stored in memory is lost. Thus, it is important to take a snapshot of memory and store it securely for anyone who needs to access this information later for debugging or forensic investigation.

Memory data can contain critical information about the running programs, user activity, system status, and potentially malicious software. Securely storing this information in memory before it is lost is a fundamental step in maintaining its integrity and enabling future analysis.


![](images/module-513-004.png)


Some memory dump tools that can be used for memory forensics on Linux systems are:

`LiME (Linux Memory Extractor):` LiME is a kernel module designed specifically for Linux operating systems that can safely transfer the contents of memory to a disk file.

`Fmem:` Fmem is a simple kernel module for Linux operating systems that can export system memory in raw format.

`Avml:` Avml is a portable memory dump tool for Linux-based systems, designed to create Volatility-compatible memory images.

`Crash:` Crash is a tool for analyzing kernel crashes on Linux systems, and can also be used to get memory dumps from live systems.

`Memdump:` Memdump is an old process dump tool on Linux systems; it is used to dump the memory of a given process.

`Coredump:` Often used for debugging and system analysis, coredump is a mechanism unique to Linux systems that records the memory state of a program at the time it crashes.

Memory dumping is important in forensic analysis for several reasons. Forensics is the process of collecting, preserving, analyzing, and reporting data from digital devices for use in forensic investigations. In this process, a memory dump provides a frozen snapshot of the system's current state, which contains:

`Running programs and processes:` A memory dump contains a detailed list of all programs and processes running on a system. This information can be used to detect the presence of malware or malicious processes on the system.

`System failures:` When system failures or crashes occur, the memory dump can provide critical information to understand the causes of these events. Faulty code pieces, memory leaks, or incompatible drivers can be the cause of these problems.

`Network Connections:` Network information such as active network connections and open ports can be extracted from the memory dump. Note that this is important to determine what external servers the system is communicating with or to identify malicious network activity.

`User activity and session information:` User activity such as system logins, file access, and session information can be stored in the memory dump. This can be particularly valuable for unauthorized access or insider threat analysis.

`Cryptographic keys and sensitive data:` In some cases, cryptographic keys, passwords, and other sensitive information can be retrieved from the memory dump and used to gain access to protected data or decrypt encrypted communications.

`Malware analysis:` Malware often uses various techniques to hide from detection. Memory dump provides a rich resource for analyzing the presence and behavior of such software.

Memory dump is extremely valuable in digital forensic investigations to gather the above information, understand criminal activity, assess system security, and respond to potential security breaches. Thus, it can be said that memory dumps play a critical role in forensic analysis.


---
## Extracting Memory Dumps from Linux systems with LiME (Linux Memory Extractor)

LiME (Linux Memory Extractor) is a tool for the extraction of memory dumps from Linux-based systems. Memory dumps contain a copy of the system's current memory state and are essential for forensic investigations. LiME can provide valuable information about running processes, network connections, user sessions, and potential malware that may be present. For debugging, malware detection, and forensic investigations, it plays a critical role.

After the installation of the LiME module, you can start the memory dump process. To obtain the memory dump, you can specify various parameters and formats. For example, you can follow the path below to dump:

# The disk usage status and total memory size are checked. There must be as much free space on the disk as the total memory area.

```shell
df -h
```

```shell
free -m
```

# You switch to the Lime/src directory.

```shell
cd tools/LiME/src/
```

# The name of the lime kernel module file is found.

```shell
ls -l lime*.ko
```

# This command loads the LiME kernel module named 'lime-6.5.0-25-generic.ko' into the Linux kernel and initiates a memory dump

```shell
insmod lime-6.5.0-25-generic.ko "path=/var/dumps/ubuntu-memdump.lime format=lime"
```

# The created memory dump is checked.

```shell
ls /var/dumps/
```

```shell
du -sch /var/dumps/ubuntu-memdump.lime
```


![](images/module-513-005.png)


As you can see in the image above, the total size of the memory is 4 GB and the size of the image is 4 GB.

Using the lime kernel module with the "insmod" command, a memory dump of the system "/var/dumps/ubuntu-memdump.lime" was created in lime format.


---
## Conclusion

Memory dumping on Linux systems is a fundamental step in forensic and technical troubleshooting. In this section’s example, the disk space and memory size were checked first, then the LiME module was loaded, and a memory dump was created in the specified format and directory. For forensics and troubleshooting, the memory dump is a valuable resource. The next section will provide information on how to analyze this memory dump.


# Analyzing the Memory Dump
---

Analyzing memory dumps is a critical part of forensic investigations and gathering diagnostic information for troubleshooting. A memory dump of a system provides detailed information about running processes, active user sessions, network connections, and potentially malicious software. This section explains how to analyze a memory dump step-by-step.


![](images/module-513-006.png)


Here are the tools that can be used for memory forensics on Linux systems and their brief descriptions:

`Volatility:` An open-source memory analysis framework that supports a wide range of operating systems and memory dump formats. It offers various features such as malware analysis and user activity analysis.

`Rekall (or GRR):` Similar to Volatility, Rekall (or GRR) is a memory analysis tool primarily developed by Google with a wide range of analysis features; it is known for its timeline analysis and fast data collection features.

`Redline:` A tool for analyzing memory and file systems; offers a user-friendly interface and allows examination of various indicators and artifacts.

`Memoryze for Linux:` Another tool used for memory analysis and malware detection; it offers various memory analysis features, but can be more technical to use.

`Linux Memory Grabber:` A scripting tool used to take a memory dump from the system and gather the necessary tools for analysis; it can be used swiftly by forensic analysts.

Before memory dump analysis can be performed, the appropriate tools must be installed and configured. Volatility, one of the most popular memory analysis tools, is generally preferred because of its compatibility with a wide range of operating systems and memory dump formats.


---
## Key Differences Between Volatility 2 & 3

Volatility is a well-known open-source memory forensics tool, and there are two versions, Volatility 2 and Volatility 3, with different features. Here are some of the key differences between Volatility 2 and Volatility 3:


#### Software Architecture

`Volatility 2:` Has a more traditional architecture based on Python 2. It uses a plugin-based structure and includes a set of scripts and modules for memory forensics analysis.

`Volatility 3:` Has a completely redesigned, modular, and flexible architecture. It is based on Python 3 and offers improved performance and extensibility.


#### Supported Operating Systems and Memory Formats

`Volatility 2:` Compatible with memory dumps from various Windows, Linux, Mac OSX, and other operating systems, but has limitations in supporting newer operating systems and memory formats.

`Volatility 3:` Supports a wider range of operating systems and memory dump formats. Offers faster updates and support for new operating systems and memory formats.


#### User Interface and Usability

`Volatility 2:` Has a familiar command line interface for its early users, but the learning curve for new users can be high.

`Volatility 3:` Offers a more intuitive user interface and improved command-line interface. It also provides better error messages and documentation to help users perform analysis more effectively.


#### Analytic Capabilities and Performance

`Volatility 2:` Has strong analysis capabilities, but may experience performance issues when working with large memory dumps.

`Volatility 3:` Provides improved performance and scalability. It can work more effectively with large dumps and perform more complex analyses faster.


#### Development and Community Support

`Volatility 2:` Due to the end of Python 2 and reduced community support, development and update support has decreased.

`Volatility 3:` Actively developed and supported. As an open-source project supported by a large community, it often gets new plugins, updates, and fixes.

Overall, Volatility 3 is a newer, faster, and more flexible tool for modern memory forensic analysis. However, some users may still prefer Volatility 2 for specific scenarios or older systems. Both versions have their own strengths and weaknesses, and the choice should be made based on the user's needs.


---
## About Volatility 3

Volatility divides memory analysis into several components. The main ones are as follows:

- Memory Layers

- Templates and Objects

- Symbol Tables


#### Memory Layers:

Memory layers are one of the basic components that Volatility 3 uses for memory analysis. They represent different memory resources such as physical memory, virtual memory, file system, etc. These layers provide abstraction between different parts of the analyzed memory image, allowing the tool to access the memory image at different levels. For example, a physical memory layer provides direct access to the raw memory image, while a virtual address translation layer mimics the virtual memory layout of the operating system. This gives Volatility more flexibility to handle different types of memory structures and operating systems.


#### Templates and Objects:

Volatility 3 uses templates and objects to represent memory structures. Templates contain definitions of in-memory data structures, while objects are concrete examples created according to the templates. For example, the process list of an operating system can be defined using a template, and each process can be constructed as an object that conforms to that template. This structure allows Volatility to understand and present complex in-memory data structures to the user. Objects and templates provide consistency and clarity when accessing data in the memory image.


#### Symbol Tables:

Symbol tables contain the addresses and layouts of data structures and functions used by operating system kernels and other system components. These tables allow Volatility to recognize and interpret specific structures within the memory image. For example, the locations of syscalls, operating system objects, and other important kernel structures can be found in a Windows symbol table. Volatility 3 uses these symbol tables to determine which data structures to use in-memory image analysis and how to interpret them.

Volatility 3 stores all this in a context that serves as a container for all the different layers and tables required for memory analysis.

The wide range of plug-ins and commands provided by Volatility meet various memory analysis needs and allow users to perform in-depth system analysis. However, it must be noted that effective memory dump analysis requires an understanding of the operating system and the structure of the system from which the memory dump is taken.

Below are some of the basic Volatility3 commands and their application to Linux memory dumps:

Displays the operating system, version, and other basic information from the memory dump file:

```shell
python3 vol.py -f <memory_dump> banner
```

Displays a list of processes running on the system:

```shell
python3 vol.py -f <memory_dump> linux.pslist
```

Displays the tree structure of processes, showing parent and child relationships:

```shell
python3 vol.py -f <memory_dump> linux.pstree
```

Lists all processes in memory. Unlike Pslist, it also lists processes that have been killed but still have traces in memory:

```shell
python3 vol.py -f <memory_dump> linux.psscan
```

Displays the bash commands and history that are executed on Linux systems:

```shell
python3 vol.py -f <memory_dump> linux.bash
```

Lists open file objects on Linux systems:

```shell
python3 vol.py -f <memory_dump> linux.lsof
```

Lists installed Linux kernel modules:

```shell
python3 vol.py -f <memory_dump> linux.lsmod
```

Lists all network connections for all processes:

```shell
python3 vol.py -f <memory_dump> linux.sockstat
```

Allows you to search Linux memory dumps using YARA rules:

```shell
python3 vol.py -f <memory_dump> linux.vmayarascan --yara-rules "/path/to/yara_rules.yar"
```

You can learn more about Volatility 3 at: https://volatility3.readthedocs.io/en/latest/basics.html


---
## Memory Dump Analysis with Volatility 3

For memory dump analysis with Volatility, we will analyze the "ubuntu-memdump.lime" memory dump from the previous section.

First, we will use Volatility to get the operating system and version information from the dump file.

Banner information will be extracted from this memory dump file:

```shell
python3 vol.py -f /var/dumps/ubuntu-memdump.lime banner
```

Based on this information, the appropriate Volatility symbol is determined. The analysis continues.


![](images/module-513-008.png)


![](images/module-513-007.png)

( Image Source : https://volatility3.readthedocs.io/en/latest/basics.html#symbol-tables )


Check whether the symbol is the correct symbol for the operating system and kernel version.

```shell
ls -l volatility3/symbols/
```

![](images/module-513-012.png)


#### Please Note Below About Linux ISF:

Previously, Volatility 2 used the concept of a "profile". However, with the advent of Volatility 3, a "symbol table" was introduced as a new method to replace the profile. Essentially, this approach interprets the Linux kernel's symbol information based on stored tables, allowing the meaning of values in memory to be revealed. Volatility performs the analysis of the kernel's symbol table and stores the data in a unique format known as the ISF (Intermediate Symbol Format) file format. Thus, the analysis of a Linux memory dump can be performed using an "ISF" file instead of the traditional "profile".

There are two ways to get an ISF file. One is to use an existing file, the other is to create one yourself.

You can obtain existing ISF files from the Volatility3 Linux ISF server: https://isf-server.techanarchy.net/

You can search this address for the kernel version in the banner information of the memory dump file we obtained above, or you can search for the kernel version you obtained using the "uname -r" command on the system in question.

When we searched for the kernel version of the system from which we obtained our memory dump, no ISF file was found.


![](images/module-513-011.png)


If the ISF file is found, it can be downloaded for one hour, after which it should be searched for again to obtain the download link. The downloaded file should be placed in the "/volatility3/symbols" directory within the Volatility3 directory.


![](images/module-513-010.png)


If no symbol format is available, we have to create an ISF file ourselves to analyze the memory dump.

`Note:` If you try to analyze the corresponding memory dump without an ISF file, you will see an output like the one below:


![](images/module-513-009.png)


Dwarf2json is a utility that processes files containing symbol and type information to produce Volatility3 Intermediate Symbol Format (ISF) JSON output suitable for Linux and MacOS analysis (Go 1.14 or later is required to use it).

You can create a custom ISF file using the "dwarf2json" utility.


#### Installing dwarf2json on Ubuntu 22.04

# The latest version of “Dwarf2json” is downloaded from the official repository.

```shell
git clone https://github.com/volatilityfoundation/dwarf2json.git
```

# You change to the dwarf2json directory

```shell
cd dwarf2json/
```

# We use the go build command to perform the compilation process.

```shell
go build
```

# Check the command

```shell
./dwarf2json --help
```

![](images/module-513-013.png)


# To install debug symbols packages etc.

```shell
echo "deb http://ddebs.ubuntu.com $(lsb_release -cs) main restricted universe multiverse
deb http://ddebs.ubuntu.com $(lsb_release -cs)-updates main restricted universe multiverse
deb http://ddebs.ubuntu.com $(lsb_release -cs)-proposed main restricted universe multiverse" | \
sudo tee -a /etc/apt/sources.list.d/ddebs.list
```

```shell
sudo apt install ubuntu-dbgsym-keyring
```

```shell
sudo apt-key adv --keyserver keyserver.ubuntu.com --recv-keys F2EDC64DC5AEE1F6B9C621F0C8CAB6595FDFF622
```

```shell
sudo apt-get update
```

![](images/module-513-014.png)


Now you can load the dbgsym information for the kernel image version that you want to use:

# Check kernel version

```shell
uname -r
```

# Install dbgsym

```shell
apt install linux-image-6.5.0-25-generic-dbgsym
```

# Check vmlinux file

```shell
ls -lh /usr/lib/debug/boot
```

![](images/module-513-015.png)


As shown above, the vmlinux file containing the kernel debugging symbols is located in the '/usr/lib/debug/boot' folder. Based on the vmlinux file, you can use the dwarf2json tool to extract the ISF "output.json" file.

```shell
./dwarf2json linux --elf /usr/lib/debug/boot/vmlinux-6.5.0-25-generic > /root/tools/volatility3/volatility3/symbols/vmlinux-6.5.0-25-generic.json
```

![](images/module-513-016.png)


Repeating the step we tried a few steps ago and got an error, we see that we can now analyze the memory dump file.

```shell
python3 vol.py -f /var/dumps/ubuntu-memdump.lime linux.pslist
```

![](images/module-513-017.png)


The following is an example of some Linux memory dump analysis output.

The Linux Sockstat memory dump output:

```shell
python3 vol.py -f /var/dumps/ubuntu-memdump.lime linux.sockstat
```

![](images/module-513-018.png)


The "Linux Bash History" dump output is shown in the figure below:

```shell
python3 vol.py -f /var/dumps/ubuntu-memdump.lime linux.bash
```

![](images/module-513-019.png)


At this point, you are familiar with Volatility's memory analysis capabilities. We have also shown you how to create an ISF file, which is not included with Volatility.


---
## Conclusion

This section covered the analysis of the memory dump extracted in the previous section and demonstrated how to create an ISF file in Volatility, one of the most commonly used analysis tools. Volatility 3 goes beyond traditional profile-based approaches. It provides users with flexible analysis based on the symbol information of the Linux kernel. Specifically, this new method includes the use of the Intermediate Symbol Format (ISF) and allows forensic analysts to analyze systems in detail. This advanced approach contributes to a comprehensive understanding and resolution of incidents on Linux systems by enabling a thorough examination of malware, user behavior, and network activity. Volatility 3 provides a deeper understanding and a clearer perspective on forensics through these analysis techniques.

In the next section, we will discuss the basics of Memory Forensics.


# Basic Memory Analysis
---

Memory Forensics Fundamentals is an essential aspect of digital forensics, providing critical information for understanding potential security breaches or system failures. Analyzing the extracted memory dump file is a fundamental part of the forensics process and is performed with advanced tools such as Volatility.

Before moving on to the memory dump analysis process, let's look at the plug-ins that can be used for Linux memory forensics with the Volatility 3 tool:

```shell
python3 vol.py --help | grep -i linux.
```

![](images/module-513-020.png)


To get detailed information about a plugin, look at the output of the help command for that plugin.

```shell
python3 vol.py -f /var/dumps/ubuntu-memdump.lime linux.sockstat --help
```

![](images/module-513-021.png)


---
## Memory Dump Analysis

A basic "Linux memory dump analysis process" should consist of the following steps:

- Image Identification

- Processes and Threads

- Network Connections

- Linux Bash History / User Activities

- File Analysis

- Malware Analysis


#### Image Identification

First, verify the type and format of the memory dump. Choosing the right profile affects the reliability of the results, so this is a critical step for the accuracy of the analysis. Factors such as operating system version, architecture, and kernel version must be correctly identified.

It is also necessary to take the hash information of the memory dump and check the hash on the system we are going to analyze, because usually the memory capacities of the systems are large (8-16-24-32 GB). You should take into account the possibility of corruption when transferring a file of this size between systems.

Using commands that use md5sum or other hashing algorithms, you can quickly hash the memory dump file.

```shell
md5sum /var/dumps/ubuntu-memdump.lime
```

![](images/module-513-022.png)


#### Processes and Threads

Next, obtain a comprehensive list of processes and threads running on the system. This can help identify suspicious or malicious processes and distinguish between normal and abnormal activity on the system. In addition, the process tree and parent-child process relationships can provide important clues for tracking down malware.

The "linux.psaux", "linux.pstree", and "linux.psscan" plugins included in Volatility 3 allow you to view and analyze the processes running on the memory dump file. The details of the information in this output are as follows:

`PID:` Process Identifier is a number that uniquely identifies each process.

`PPID:` Parent Process Identifier refers to the identifier of the parent process of a process that was started.

`COMM:` The Command Name is the name of the program that the process is running.

`ARGS:` Arguments is the set of command line arguments used in the process startup.

Based on this information, the commands executed on the system are analyzed one by one, and if there are abnormal or suspicious commands, the forensics process proceeds for those commands.

```shell
python3 vol.py -f /var/dumps/ubuntu-memdump.lime linux.psaux
```

![](images/module-513-023.png)


The details of the "linux.psscan" plugin output are as follows:

`OFFSET (P):` Specifies the position (offset) of the process in memory in the physical address space.

`PID:` Process Identifier is a number that uniquely identifies each process.

`TID:` Thread Identifier identifies each thread within the process.

`PPID:` Parent Process Identifier is the identifier of the parent process from which a process was created.

`COMM:` Command Name is the name of the program that the process is executing.

`EXIT_STATE:` Indicates the exit state of the process, i.e. whether the process has been killed or is still running.

The details of the most important EXIT_STATES are as follows:

`TASK_RUNNING:` The process is actively running and does not specify an exit state.

`EXIT_DEAD:` The process has ended and is no longer running. This indicates that the process has ended and its resources have been reclaimed by the operating system.

`EXIT_ZOMBIE:` The process has ended, but is still listed in the operating system logs because an exit code has not yet been received from the parent process.

`EXIT_TRACE:` The process has been stopped for monitoring or debugging purposes and is waiting for an exit state.

`TASK_STOPPED:` The process was stopped by a signal and is no longer running.

`TASK_TRACED:` The process is being traced by a debugging tool.

```shell
python3 vol.py -f /var/dumps/ubuntu-memdump.lime linux.psscan.PsScan
```

![](images/module-513-024.png)


#### Network Connections

Examine active and past network connections to understand which external servers the system is communicating with. This analysis is critical for identifying potential data leaks or connections to command and control (C&C) servers. Open ports and network traffic can help identify external attacks or remote access attempts.

The "linux.sockstat" plugin included with Volatility 3 allows you to view and analyze currently active network accesses on the memory dump file. The information in the details of this output is as follows:

`NetNS:` Network Namespace Number, refers to the network namespaces used for isolation, routing and management in Linux.

`Pid:` Process Identifier, a number used to uniquely identify each process.

`FD:` File Descriptor, refers to a process file descriptor associated with a socket or other file type.

`Sock Offset:` Specifies the physical location (offset) of the socket structure in memory.

`Family:` Specifies the socket family (for example, AF_INET is used for IPv4 Internet protocols).

`Type:` Specifies the type of socket (for example, STREAM is used for connection-oriented communication such as TCP).

`Proto:` Specifies the protocol used (for example, TCP).

`Source Addr:` Indicates the local source address, i.e. the local IP address to which the socket sends or receives data.

`Source Port:` Indicates the local source port, i.e. the local port number to which the socket sends or receives data.

`Destination Addr:` Specifies the remote destination address, i.e. the destination IP address to which the socket sends or receives data.

`Destination Port:` Specifies the remote destination port, i.e. the destination port number to which the socket sends or receives data.

`State:` Indicates the current state of the socket (e.g. ESTABLISHED indicates that the connection is established, LISTEN indicates that the socket is listening).

`FilterRAW:` Indicates the raw data filtering status (if any), usually including information about firewall or packet filtering rules. This column indicates whether or not a particular filter is applied.

In this example, only the connections of processes with PID numbers 829 and 907 are filtered and output.

```shell
python3 vol.py -f /var/dumps/ubuntu-memdump.lime linux.sockstat --pids 829 907
```

![](images/module-513-026.png)


#### Linux Bash History / User Activities

In this step, examine the command line activity performed on the system. The bash history is an important resource for detecting malicious commands, suspicious activity, or changes to the system because it reveals what commands users run and what types of operations they perform on the system.

With the "linux.bash" plugin included in Volatility 3, you can view and analyze the linux bash history on the memory dump file. The details of this output are as follows:

`PID:` Process Identifier refers to the unique identifier number of the process being analyzed.

`Process:` This is the name of the process with a particular PID.

`CommandTime:` This is the date and time when the command was executed.

`Command:` Displays the command that was executed.


![](images/module-513-025.png)

```shell
python3 vol.py -f /var/dumps/ubuntu-memdump.lime linux.bash
```


#### File Analysis

Analyze file and directory structures on the system. Files left behind by malware, temporary files, or files that have been deleted but still exist in memory can be critical to understanding how a security incident unfolded.

With the "linux.lsof" plugin included in Volatility 3, you can see and analyze which process is associated with which file on the memory dump file.

In this example, only the file activity of the nginx process with PID 838 was filtered and output. The details of this output are as follows:

`PID:` Process Identifier is the unique number of the analyzed process.

`Process:` This is the name of the process. That is, the name of the process with a particular PID.

`FD:` File Descriptor is a number that identifies a specific file or socket used by the process.

`Path:` This is the path in the system to the file or resource that the file descriptor (FD) points to.


![](images/module-513-027.png)

```shell
python3 vol.py -f /var/dumps/ubuntu-memdump.lime linux.lsof --pid 838
```


#### Malware Analysis

The next step is to look for malware artifacts in the memory dump. Malware often uses sophisticated techniques to disguise itself. You should perform a detailed scan for signatures, hidden processes, or malicious installation mechanisms. The presence of rootkits, backdoors, and other malware is a serious threat to system security.

The "linux.vmayarascan" plugin included in Volatility 3 is an invaluable plugin for detecting potential threats or important information on a memory dump file.


#### Uses include:

`Malware Analysis:` It can be used to detect malware samples, hidden processes, or rootkits from memory.

`Pattern Search:` It can be used to find specific patterns or strings (such as sensitive information or encryption keys) in system memory.

As shown in the command image below, specific strings were searched in process 838 PID, and the output in HEX form was decoded with the "xxd" tool and displayed as a string.

```shell
python3 vol.py -f /var/dumps/ubuntu-memdump.lime linux.vmayarascan --pid 838 --yara-file /root/tools/yara-rules/custom/string_search.yar
```


![](images/module-513-028.png)

```shell
echo “6572726f72” | xxd -r -p
```

Thanks to the custom rule "string_search.yar", the expressions "error" and "access" were searched as strings in the analyzed memory dump.

```shell
cat ../yara-rules/custom/string_search.yar
```

![](images/module-513-029.png)


#### Drawing Conclusions and Writing a Report

Finally, all information gained from the analysis should be reported in an understandable and actionable format. This report should include the timeline of the incident, systems affected, threats identified, and recommended actions to be taken. Effective reporting is a key resource for further incident response and potential legal proceedings.


#### Conclusion

Memory dump analysis is performed using tools such as Volatility 3 and reveals potential threats, anomalous behavior, and user activity on the system. The basic Linux memory dump analysis process includes examining processes, network connections, user activity, file analysis, and malware analysis. Each step provides a detailed examination of activity on the system, helping forensic experts uncover the truth behind the incidents. The results are reported in detail to help determine the nature of the incident and the security-related issues.


# Case Studies and Practical Examples
---

This module covers real-world scenarios and practical examples related to Linux memory forensics. The focus will be on how forensics processes are implemented, how various challenges are overcome, and how results are evaluated.


---
## Example-1


#### Case: Monitoring Suspicious User Activity

System administrators have a suspicion of unauthorized access to the system where they are investigating a service crash. As part of this investigation, they begin to examine the commands and user activity that were executed on the system using bash commands from the memory dump.

The first step in the investigation is an examination of the bash history output in the memory dump. In such cases, since too many commands will have been executed first, it will be useful to quickly search for commands that the attackers are likely to run using the Mitre Attack Framework.

Examples of these commands include:

`T1105 - Ingress Tool Transfer":` Uses the Linux 'wget' command. Attackers can use this command to download tools or malware to the target system.

`T1021.001 - Remote Services: SSH":` Uses the Linux 'ssh' command. An attacker could use the "ssh" command to remotely access the system and execute commands.

`T1070.004 - Indicator Removal on Host: File Deletion":` Uses the Linux 'rm' command. Attackers can use this command to cover their tracks or remove malicious files.

`T1046 - Network Service Scanning":` Use of the Linux 'nmap' command. Attackers can use the nmap command to discover other devices and open ports on the network.

`T1562.001 - Impair Defenses: Disable or Modify Tools":` Uses the Linux 'chmod' command. Attackers can use this command to modify or disable the permissions of security tools.

`T1037.004 - Boot or Logon Autostart Execution: .bashrc":` Modifies the Linux ".bashrc" file. Attackers can modify this file to ensure that any malware they inject into the system is executed at login.

`T1027.004 - Obfuscated Files or Information: Compile After Delivery":` Compiles source code using the Linux "gcc" command. Attackers can first transfer obfuscated source code that is difficult to understand and detect to the target system. They then use compilers such as gcc to convert the source code into binary files on the target system.

In this case, when the activity before and after the wget command that stood out in the memory dump was filtered, it was found that the attackers gathered information about the system using commands such as "whoami" "uname -a", likely discovered a vulnerability in the kernel version and downloaded the exploit to the system using "wget".

The attackers then adapted the exploit code, made it executable, and ran it.

```shell
python3 vol.py -f /var/dumps/test-memdump.lime linux.bash | grep wget
```

![](images/module-513-030.png)


`In summary:` You can quickly identify the security incident by examining the history output associated with suspicious situations. Just look for infrequently used commands whose use might be suspicious.


---
## Example-2


#### Case: Leaked passwords and sensitive information

Based on the data leak information reported by the Cyber Threat Intelligence solution used by the organization, an investigation was initiated by taking a memory dump from the server containing the data exposed in the leak. The leak detail shows that there are "/etc/shadow", "/etc/passwd" files belonging to a server.

During the investigation, the bash history, network activity, and file movements in the memory dump need to be checked.

On the received memory dump, it first examines the activities related to these files from the history.

Then, among these activities, the network activity of the data transfer process with "scp" is checked.

Finally, the file movements are examined to ensure that the corresponding files are actually read and transferred by "scp".

Below is a step-by-step view of the output of these checks. Analysis of the output shows that the files '/etc/shadow' and '/etc/passwd' were transferred from the server to the IP address '8.7.6.5'.

```shell
python3 vol.py -f /var/dumps/ubuntu-memdump.lime linux.bash | egrep "passwd|shadow"
```

![](images/module-513-031.png)


---
## Conclusion

This section presents 2 different perspectives on what and how to view a dump analysis of a suspicious event. In general, you can detect suspicious situations by examining the path taken for such situations, executed commands, network activity, and file activity.


# Linux Memory Forensics
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/linux-memory-forensics"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


