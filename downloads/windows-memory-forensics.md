<!-- htb-academy-module: 515 -->

# Introduction to Windows Memory Forensics
---

In the ever-evolving landscape of the digital world, cybersecurity and forensics have become more critical than ever. In this dynamic environment, Memory Forensics" has emerged as an indispensable tool for investigating cybercrimes and security breaches. The development of memory forensics capabilities on Windows operating systems has provided professionals with the ability to identify, analyze, and respond to these threats more effectively.

Memory forensics refers to the detailed examination of a system's physical memory (RAM) and is critical to understanding the current state of a computer or what operations it has performed in the past. In situations such as system crashes, malware attacks, or other security breaches, data stored in RAM can contain vital information. The Windows Memory Forensics module provides a comprehensive understanding of how to access, analyze, and report on this valuable data.


![](images/module-515-003.png)


Windows memory forensics involves retrieving data from memory on on-site or remote systems, performing memory analysis using available tools and techniques, and processing and interpreting the results according to digital forensics standards. This process often helps to uncover critical data in a variety of scenarios, such as when processes contain malware, extracting encryption keys from memory, gathering transaction information, and monitoring other user activity. To be effective and successful, forensic analysts must understand the memory structures and processing mechanisms specific to the Windows operating system.


---
## Required Tools

In this Windows memory forensics module, the AccessData FTK Imager is used to capture a memory dump, and Volatility3 tools are used to analyze the memory dump. The purpose and installation of these tools are provided below.


#### AccessData FTK Imager

AccessData FTK Imager is an industry-standard software product that provides digital forensic professionals with a powerful suite of tools. It allows users to create, examine, and analyze data images from a variety of media and file systems, including hard drives, USB sticks, CD/DVDs, SAN, RAID, Jaz/Zip disks, and even RAM. Images created with FTK Imager allow for detailed examination of digital evidence while preserving its integrity. This is critical in forensic processes because the admissibility of the data as evidence in court depends on how it was collected and processed.

The FTK Imager has an easy-to-use interface that saves forensic experts time and effort in collecting, analyzing, and reporting digital evidence. With the ability to open image files, view their contents, and extract critical data, the software helps users complete their work quickly and efficiently. In addition, FTK Imager has the ability to verify file integrity using MD5 and SHA1 hash values, which plays an important role in proving the integrity and authenticity of the data collected.

The installation of Volatility3 on Windows Server 2019 can be done as shown in the screenshot below:

The installation file can be obtained by filling out the form at the following address:

https://www.exterro.com/digital-forensics-software/ftk-imager

`Note` : Since the installation steps are simple, they will not be listed in detail.

In short, the installation steps are as follows:

- Launch the installation wizard.

- Accept the license agreement.

- Choose the installation directory.

- The installation is completed.

After the installation, you can open the application and start using it.


![](images/module-515-002.png)


We will discuss image acquisition with the AccessData FTK Imager in the next section.


#### Volatility3

Volatility is an open-source memory analysis application. It is available for both Linux and Windows environments. Volatility is a powerful tool for analyzing the information contained in the RAM of operating systems. Compatible with a wide range of operating systems and memory dump formats, Volatility provides a comprehensive framework for memory analysis. It is written in Python and has an extensive library of plug-ins.

Volatility is used to analyze memory dumps obtained with tools such as LiME. It allows users to list DLLs, processes in RAM, network connections, open files, registry keys, and more. It can also be used to detect malware, search for hidden code, and analyze general user activity on the system. Volatility is one of the most widely used memory forensics tools and is essential for performing detailed memory analysis.

Volatility3 can be installed on Windows Server 2019, as shown in the screenshot below:

`Note` : Python3 or a higher version of Python must be installed on the system to use Volatility3.

First, install python3.

`Note:` This section does not describe the installation process in detail, as it consists of simple steps.

After having installed Python, please check the version:


![](images/module-515-001.png)


Install the Python "snappy" module. You can download the built version from: https://pypi.org/project/python-snappy/#files

To install, use the following command:

```txt
pip install .\python_snappy-0.7.1-py3-none-any.whl
```


![](images/module-515-004.png)


Then download Volatility3.

`Download Volatility3` : https://github.com/volatilityfoundation/volatility3/releases/tag/v2.5.2

The contents of the “requirements.txt” file located in the Volatility installation folder must be installed before using Volatility. Use the following command to install:

```txt
pip install -r .\requirements.txt
```


![](images/module-515-005.png)


To verify that the Volatility tool has been successfully installed, use the following command:

```txt
python.exe .\vol.py -h
```


![](images/module-515-006.png)


This section covered installing the necessary tools. We will discuss analyzing the received memory image in the next section.


# Capturing Memory Dumps
---

On Windows systems, memory dumps, which are snapshots of the system memory (RAM) stored on disk for later analysis, are essential for forensics and debugging.

This is especially important when the system is rebooted because the information stored in memory is lost when the system is rebooted. Therefore, it is important to take a snapshot of memory and store it securely for later access for error analysis or forensic investigation.

Memory data can contain critical information about running programs, user activity, system status, and potentially malicious software. Therefore, a fundamental step in preserving the integrity of information for future analysis is to securely store it in memory before it is lost.

Some memory dump tools that can be used for memory forensics on Windows systems include:


#### WinDbg (Windows Debugger)

It is a tool developed by Microsoft that offers in-depth debugging and analysis capabilities in the Windows operating system. It provides extensive features for opening and analyzing memory dump files.


#### Volatility Framework

An open-source memory analysis framework whose plugins can examine Windows memory dump files and provide a variety of analysis options to extract OS-specific artifacts.


#### Magnet RAM Capture

It is a fast and efficient memory dump capture tool. Thanks to its simple interface, it can be easily used by all user levels and can quickly capture the contents of RAM.


#### Belkasoft Evidence Center

It is a comprehensive digital forensic tool that can analyze a wide range of digital artifacts, including memory dump files.


#### AccessData FTK Imager

Known for its disk imaging and analysis capabilities, it can also view memory dump files and perform simple analysis.


#### Rekall (previously Volatility Fork)

An open source and advanced memory forensics framework branched off from Volatility, known for its more advanced analysis capabilities.


#### MemDump

It is a simple command-line tool that can quickly dump the contents of RAM to disk in raw format.

There are several reasons why memory dumping is critical to forensic analysis. Digital forensics is about collecting, preserving, analyzing, and reporting data from digital devices for forensic analysis. When doing so, taking a memory dump provides a frozen snapshot of the current state of the system that contains important information on several fronts. The information includes:

`Running programs and processes:` A memory dump contains a detailed list of all programs and processes running on a system. This information can be used to detect the presence of malware or malicious processes on the system.

`System errors:` When system errors or crashes occur, the memory dump can provide critical information to understand the causes of these events. Faulty code pieces, memory leaks, or incompatible drivers can cause these problems.

`Network Connections:` Network information such as active network connections and open ports can be extracted from the memory dump. This is important to determine which external servers the system is communicating with or malicious network activity.

`User activity and session information:` User activity such as system logins, file access, and session information can be stored in the memory dump. This can be particularly valuable in analyzing unauthorized access or insider threats.

`Cryptographic keys and sensitive data:` In some cases, cryptographic keys, passwords, and other sensitive information can be extracted from the memory dump and used to gain access to protected data or decrypt encrypted communications.

`Malware analysis:` To avoid detection, malware often uses a variety of techniques. Memory dump provides a rich resource for analyzing the presence and behavior of such software.

In summary, Memory dumps are invaluable for digital forensic investigations, understanding criminal activity, assessing system security, and responding to potential breaches. Therefore, it is possible to say that memory dump plays a critical role in forensic analysis.


---
## Using FTK Imager to Capture Memory from Windows System

After opening the AccessData FTK Imager application, select "File" -> "Capture Memory" to start the image capture process.


![](images/module-515-009.png)


To start the memory dump process, specify the path and name of the memory image to be captured and click the Capture Memory button.

`Include Pagefile` : In Windows operating systems, when there is not enough space in physical RAM, the operating system uses a file on disk (usually C:\pagefile.sys) as virtual memory. So if you want to include this area in the image, the "Include pagefile" option should be selected.


![](images/module-515-008.png)


You can access the dump file by going to the path you specified after the image import is complete.


![](images/module-515-007.png)


---
## Conclusion

Memory dump is important for detecting and analyzing malware and security breaches because it contains critical information about running programs, user activity, system errors, and network connections. Various tools (WinDbg, Volatility Framework, Magnet RAM Capture, etc.) can be used for memory forensics analysis and detailed system examination. Tools such as AccessData FTK Imager allow for more comprehensive analysis by taking a memory dump and including the pagefile file with the "include pagefile" option. Forensics utilize these tools to understand criminal activity, assess system security, and respond to potential security breaches.

In the next section, we will discuss how to analyze the image we took in this module.


# Analyzing the Memory Dump
---

Memory dump analysis plays a critical role in both forensic investigations and system troubleshooting. A memory dump obtained from a system provides comprehensive information about currently running processes, active user sessions, network connections, and possible malware. This section provides a step-by-step guide to analyzing a memory dump in detail.

Below are the tools that can be used for memory forensics on Windows systems and their brief descriptions:

`Volatility` : Volatility is an open-source memory analysis framework that supports a wide range of operating systems and memory dump formats. It provides a wide range of features for user activity and malware analysis.

`Rekall` : Another open-source tool designed to capture and analyze memory dumps. Similar to Volatility, Rekall has broad operating system support and allows for detailed analysis.

`Belkasoft Evidence Center` : Belkasoft Evidence Center, a comprehensive digital forensics investigation platform, can collect and analyze data from various digital data sources as well as memory dumps. It can analyze user activity, Internet history, and social media.

Before memory dump analysis can be performed, the appropriate tools must be installed and configured. Volatility, one of the most popular memory analysis tools, is preferred because it is compatible with a wide range of operating systems and memory dump formats.


---
## Volatility 3

Volatility manages the storage analysis process in 3 key dimensions:

- Memory Layers

- Templates and Objects

- Symbol Tables


#### Memory Layers

Memory Layers is one of the main building blocks that Volatility 3 uses to perform memory analysis. Memory layers represent different memory resources such as physical memory, virtual memory, and the file system. These layers provide abstraction between different parts of the analyzed memory image, allowing the tool to access the memory image at different levels. For example, a physical memory layer provides direct access to the raw memory image, while a virtual address translation layer emulates the virtual memory layout of the operating system. This allows Volatility to be more flexible in dealing with different types of memory structures and operating systems.


#### Templates and Objects

Volatility 3 uses both Templates and Objects to represent in-memory structures. Templates contain definitions of in-memory data structures, while Objects are concrete instances created according to the templates. For example, an operating system's process list can be defined using a template, and each process can be created as a corresponding object. This structure allows Volatility to recognize complex data structures in memory and present them to the user. Access to data in the memory image is consistent and understandable through objects and templates.


#### Symbol Tables

Symbol tables contain the addresses and layouts of data structures and functions used by operating system kernels and other system components, and allow Volatility to recognize and interpret specific structures within the memory image. For example, a Windows symbol table may contain the locations of system calls, operating system objects, and other important kernel structures. Volatility 3 uses these symbol tables to determine which data structures to use when analyzing the memory image and how to interpret them.

Volatility 3 stores all this in a context that acts as a container for all the different layers and tables required for analyzing memory.

The wide range of plug-ins and commands provided by Volatility meet various memory analysis needs and allow users to perform in-depth system analysis. To perform effective dump analysis, however, users must have a good understanding of the operating system and the structure of the system from which the dump is taken.

Some of the basic Volatility3 commands and their use in Windows memory dump analysis are shown below:

To view the operating system, version, and other basic information from the memory dump file:

```shell
python vol.py -f <memory_dump> windows.info
```

To get user account hashes from the SAM database:

```shell
python vol.py -f <memory_dump> windows.hashdump
```

To display a list of processes running on the system:

```shell
python vol.py -f <memory_dump> windows.pslist
```

To list DLLs loaded by running processes:

```shell
python vol.py -f <memory_dump> windows.dlllist
```

`Note` : It's important to see what libraries processes are using.

To look for memory segments containing potentially malicious code:

```shell
python vol.py -f <memory_dump> windows.malfind
```

Displays the tree structure of processes and shows parent/child relationships:

```shell
python vol.py -f <memory_dump> windows.pstree
```

To scan and list the drivers on the system:

```shell
python vol.py -f <memory_dump> windows.driverscan
```

To list the driver modules installed on the system

```shell
python vol.py -f <memory_dump> windows.drivermodule
```

It scans all processes in memory, unlike pslist, it also lists processes that have terminated but still have traces in memory:

```shell
python vol.py -f <memory_dump> windows.psscan
```

Lists the command line arguments of running processes. This can be used to understand how processes are started.

```shell
python vol.py -f <memory_dump> windows.cmdline
```

To list registry hives:

```shell
python vol.py -f <memory_dump> windows.registry.hivelist
```

To perform a scan of the registry hives:

```shell
python vol.py -f <memory_dump> windows.registry.hivescan
```

To list installed Windows kernel modules:

```shell
python vol.py -f <memory_dump> windows.modules
```

To list all network connections for all processes:

```shell
python vol.py -f <memory_dump> windows.netscan
```

Allows you to scan Windows memory dumps using YARA rules:

```shell
python vol.py -f <memory_dump> yarascan.YaraScan --yara-rules "/path/to/yara_rules.yar"
```

To learn more about Volatility 3, you can visit: https://volatility3.readthedocs.io/en/latest/basics.html


---
## Memory Dump Analysis with Volatility 3

As an example of memory dump analysis with Volatility, we will analyze the memory dump "LD-DC01-memdump.mem" from the previous section.

First, we must use Volatility to retrieve the operating system and version information from the memory dump file.

The following command retrieves summary information from the memory dump file:

```txt
python.exe .\vol.py -f LD-DC01-memdump.mem windows.info
```

Based on this information, determine the appropriate volatility symbol and continue the analysis.


![](images/module-515-010.png)


Below is an example of Windows memory forensics analysis output:


#### List of Processes

You can view a list of running processes from the memory dump:

```txt
python.exe .\vol.py -f LD-DC01-memdump.mem windows.pslist
```

![](images/module-515-011.png)


#### Running Process Arguments

You can list running processes' command line arguments in the dump:

```txt
python.exe .\vol.py -f LD-DC01-memdump.mem windows.cmdline
```

![](images/module-515-012.png)


#### DLL List

You can also list DLLs loaded by running processes:

```txt
python.exe .\vol.py -f LD-DC01-memdump.mem windows.dlllist
```

![](images/module-515-013.png)


So far we have learned how to use Volatility for memory analysis. This section covered analyzing the memory dump file we received in the previous section. In the next section, we will discuss the Basics of Memory Forensics.


# Basic Memory Analysis
---

Memory Forensics Fundamentals is an essential aspect of digital forensics, providing critical information for understanding potential security breaches or system failures. Analyzing memory dump is a fundamental part of the digital forensics process and is performed with advanced tools such as Volatility.

Before proceeding with the memory dump analysis process, you can access the list of Volatility 3's plug-ins available for Windows memory forensics by running the following command:

```txt
python vol.py --help | findstr windows.
```


![](images/module-515-014.png)


Check the help output of a plugin for detailed information about that plugin:

```txt
python vol.py windows.pslist.PsList -h
```


![](images/module-515-015.png)


---
## Process of Memory Dump Analysis

A basic "Windows Memory Dump Analysis" should include below steps:

- Image Identification

- Processes and Threads

- Network Connections

- Registry Analysis

- File Analysis

- Malware Analysis

- Service Analysis


#### Image Identification

The first step is to verify the type and format of the memory dump file to be analyzed. This step is critical to the accuracy of the analysis because the selection of the appropriate profile affects the reliability of the analysis results directly. Factors such as operating system version, architecture, and kernel version must be correctly identified.

To verify the integrity of your memory dump file, you can use “md5sum” or alternative hashing algorithms to quickly obtain the hash value of the file.

```txt
CertUtil -hashfile .\mimi.mem MD5
```

![](images/module-515-016.png)


#### Processes and Threads

At this step, a comprehensive list of processes and threads running on the system is obtained. This list will help to identify suspicious or malicious processes and distinguish between normal and abnormal activity on the system. In addition, the process tree and parent-child relationships can provide valuable clues for tracking down malware.

With Volatility 3 "windows.pslist", "windows.pstree", "windows.psscan" plugins you can view and analyze running processes.

The information in the details of the Windows.pslist plugin output is as follows:

`PID:` Process Identifier is the unique number of the process.

`PPID:` Parent Process Identifier is the PID of the parent process that started the process.

`ImageFileName:` The name of the process.

`Offset(V):` The virtual offset value that indicates the location of the process in memory in the virtual address space.

`Threads:` The number of threads contained in the process.

`Handles:` The number of references to system resources like open files, registry keys, network connections, etc.

`Session:` The session number the process belongs to.

`Wow64:` Shows whether the process is running on the Windows-on-Windows 64-bit subsystem. This usually indicates whether a 32-bit application is running on a 64-bit system.

`CreatedTime:` The date and time when the process was created.

`ExitTime:` If the process was killed, this field displays the time at which the process was killed. If the process is still running, this field contains "N/A" (not available).

`File Output:` Shows whether exported file information about the process is available or not. A status of "Disabled" indicates that the export of this information is blocked.

Using all the above details, the executed commands need to be analyzed one by one, and if there are abnormal commands, the digital forensics process is continued specifically for those commands.

```txt
python.exe .\vol.py -f ..\mimi.mem windows.pslist
```

![](images/module-515-017.png)


#### Network Connections

By examining active and past network connections, it is possible to determine which external servers are communicating through the system. This type of analysis plays a critical role in detecting data breaches or connections to command and control (C2) servers. A detailed examination of open ports and network traffic can detect external cyber-attacks or unauthorized remote access.

With the “windows.netscan” plugin included in Volatility 3, you can view and analyze currently active network accesses on the memory dump. The details of this output is as follows:

`Offset:` The hexadecimal offset that indicates the location of the network connection object in memory.

`Protocol:` The protocol in use (e.g., TCPv4, UDPv4, etc.).

`LocalAddr:` The IP address of the local machine.

`LocalPort:` The port number used by the local machine for communication.

`ForeignAddr:` The IP address of the remote machine.

`ForeignPort:` The port number of the remote machine.

`State:` The state of the network connection (e.g. "ESTABLISHED" means that the connection is active, "LISTENING" means that the port is in listening mode).

`PID:` The process identifier number of the process that established the connection.

`Owner:` The file name of the process that established the connection.

`Created:` The date and time the connection was created.

```txt
python.exe .\vol.py -f ..\mimi.mem windows.netscan
```

![](images/module-515-018.png)


For example, the "findstr" command can be used to apply a filter to find the process communicating with a specific IP address.

```txt
python.exe .\vol.py -f ..\mimi.mem windows.netscan | findstr "172.16.8.132"
```

![](images/module-515-019.png)


#### Registry Analysis

Registry analysis is critical in the digital forensics process because the registry contains extensive information about operating system configuration, system and user settings, installed applications, and hardware. Malicious software and user activities often leave traces in the registry, so registry analysis plays a critical role in helping to trace system changes, user activities, and system events and identify malicious actions. Registry information is also used to create a timeline of events and gather important system information such as user accounts and network settings.

The “windows.registry.hivelist” plugin lists the registry hives that are active in memory. A hive is a file that contains a specific part of the registry (for example, HKEY_LOCAL_MACHINE or HKEY_USERS). The HiveList plugin provides the physical addresses of these hives in memory, what files they correspond to, and their paths in the system. In short, it is used to determine which registry files are loaded in memory and where they are located.

The “windows.registry.hivescan” plugin scans the registry structure in memory and detects potentially unusual or hidden hives. The plugin is used to find hives that are not loaded or visible when standard listing techniques are used. This is especially important in cases where malware or the user attempts to erase its traces, as such actions can leave hidden or half-erased hives in the registry structure.

```txt
python.exe .\vol.py -f ..\memdump.mem windows.registry.hivelist
```

![](images/module-515-020.png)


Important registry values should be checked and examined for anomalies during the digital forensics process.

Some registry values that are considered to be important are as follows:

`Run keys:` The programs that start automatically when the user logs on or during system startup (HKLM\Software\Microsoft\Windows\CurrentVersion\Run, HKCU\Software\Microsoft\Windows\CurrentVersion\Run).

`Services:` Details of system services and drivers. Malicious services can be hidden here (HKLM\System\CurrentControlSet\Services).

`Shell extensions:` The items that are added to the system shell. They can be checked to verify that they are not malicious. (HKLM\Software\Microsoft\Windows\CurrentVersion\Shell Extensions)

`Mounted devices:` The records of mounted devices in the system that help identify mounted devices. (HKLM\System\MountedDevices)

`UserAssist Keys:` A list of programs started by users, which can be used to analyze user behavior. (HKCU\Software\Microsoft\Windows\CurrentVersion\Explorer\UserAssist)


#### File Analysis

The next step is the examination of the file and directory structures on the system. Files left behind by malware, temporary files, or files that have been deleted but are still in RAM can be critical to understanding how the incident unfolded.

Volatility3 uses the “windows.filescan” plugin to scan file objects in the memory dump. This plugin lists the file objects managed by the operating system and provides the analyst with the file objects' in-memory addresses, file names, and other associated information. In addition, you can get information about files that are deleted or hidden, when these files were created, modified, or accessed, and where these files are located in memory.

```txt
python.exe .\vol.py -f ..\memdump.mem windows.filescan
```

![](images/module-515-021.png)


#### Malware Analysis

At this step, the memory dump is examined for malware artifacts. Malware often uses sophisticated techniques to disguise itself, so a detailed scan for signatures, hidden processes, or malicious loading mechanisms is a must.

The “windows.vmayarascan” plugin included in Volatility 3 is a vital plugin to check for potential threats or important information in the memory dump.

```txt
python.exe .\vol.py -f ..\memdump.mem yarascan.YaraScan --yara-file .\yara\search_mimikatz.yar
```

![](images/module-515-023.png)


The contents of "search_mimikatz.yar" are as shown below:


![](images/module-515-022.png)


#### Service Analysis

On Windows systems, services typically run as background processes that keep the operating system and applications running properly.

However, malware can masquerade as legitimate services or modify legitimate services to create malicious functions. Therefore, it is critical to perform a "service analysis" in Windows forensics to identify malicious or suspicious service configurations, modified service paths, services from unknown distributors, and services that are causing unusual network activity.

Volatility 3's “windows.svcscan” plugin lists all system services and their information, service file path, configuration details, and status. It provides important information such as the running state of services, startup types, binary file paths, and service names. It is also used to detect malicious or suspicious service configurations.

The following details are included in the output of this plugin:

`Offset:` The address of the service in the registry or system memory. This address can be used to directly access the service's structural information.

`Order:` The order in which services are started. Specifies the order in which services are started when the system is initialized or when services are started on demand.

`PID:` The process ID (PID) of the service. An "N/A" means that the service has no process ID or is running as a system service in the background.

`Start:` The start type of the service. Examples are given below:

- `SERVICE_DEMAND_START:` The service is started manually when required.

- `SERVICE_SYSTEM_START:` The service starts automatically at system startup.

`State:` The current state of the service. Examples are given below:

- `SERVICE_STOPPED:` The service is currently stopped.

- `SERVICE_RUNNING` : The service is running.

`Type:` The type of service that determines the category in which the service operates. Examples are given below:

- `SERVICE_KERNEL_DRIVER:` A driver running at the kernel level.

- `SERVICE_FILE_SYSTEM_DRIVER:` A driver that handles file system operations.

- `SERVICE_WIN32_SHARE_PROCESS:` A Win32 service where multiple services run in the same process.

`Name:` The system-defined name of the service. It usually refers to the functions of the service or the components it handles.

`Display:` The name of the service as it is presented in user interfaces. It is the more comprehensible name that appears in service management tools or system configuration panes.

`Binary:` The path to the executable file for the service. N/A means that no executable file exists for the service or that this information cannot be accessed. For service drivers, paths such as "\Driver\" or "\FileSystem\" are usually displayed.

```txt
python.exe .\vol.py -f ..\mimi.mem windows.svcscan
```

![](images/module-515-024.png)


The various factors to look for to detect abnormal services are as follows:

`Abnormal behavior:` Anomalies such as a service that would normally start with 'SERVICE_SYSTEM_START' being set to 'SERVICE_DEMAND_START' can be indicative of malicious changes. In particular, watch for changes in critical system service startup types.

`Unexpected situations:` The unexpected stopping (SERVICE_STOPPED) of services, especially security-related services, may indicate malicious activity on the system.

`Abnormal service types:` If critical service types such as SERVICE_KERNEL_DRIVER or SERVICE_FILE_SYSTEM_DRIVER have unexpected names or configurations, you should investigate their behavior.

`Suspicious names:` Unknown or unusual service names, especially if they are spelled similarly to known service names (e.g., "Netmaan" instead of "Netman"), can be a sign that malware is attempting to impersonate these services.

`Invalid paths:` Check the paths where the service executables are located. If these paths are outside the system directories or in unusual locations (such as temporary file directories), this may indicate the presence of a malicious service.

`Unusual services:` In order to detect anomalous services, familiarity with the normal state of the system is critical. For example, you can identify suspicious services that have been added or modified by comparing them to a list of default services that are expected to run after installing an OS.


---
## Conclusion

Memory dump analysis reveals potential threats, anomalies, and user activity on the system using tools such as Volatility 3. The findings should be reported in detail to determine the nature of the event and security-related issues.


# Case Studies and Practical Examples
---

In this section, we will examine real-world scenarios and practical examples related to Windows memory forensics. This chapter uses real-world cases to demonstrate how digital forensics processes are implemented, how various challenges are overcome, and how the results are evaluated.


---
## Use Case-1

`Case` : Detecting Port Scan Activity

`Details` : Port scanning is a technique used to determine which ports are open on devices on a network. Malicious actors can use this information to identify vulnerabilities in target systems and expand their attack surface.

`Detection` : To detect port scanning activity during memory dump analysis, the "windows.pslist", "windows.cmdline", or "windows.netscan" plugins can be used with Volatility3.

When analyzing processes with the “windows.pslist” plugin, the "nmap.exe" process stands out, which can be used for "port scanning".

```txt
python.exe .\vol.py -f ..\nmap.mem windows.pslist
```

![](images/module-515-025.png)


All the details of the nmap command can be viewed by examining the PID (process ID) number "7356" of the associated "nmap.exe" process with the "windows.cmdline" plugin.

```txt
python.exe .\vol.py -f ..\nmap.mem windows.cmdline --pid 7356
```

![](images/module-515-026.png)


---
## Use Case-2

`Case` : Detecting Brute Force Attacks

`Details` : As the name implies, brute-force attacks use brute-force methods to guess credentials such as usernames and passwords. This type of attack typically involves many rapid and successive login attempts.

`Detection` : The "windows.cmdline" and "windows.netscan" plugins can be used with Volatility3 to detect brute-force activity during memory dump analysis.

Upon execution of the "netscan" plugin and examination of the output, it is apparent that there are too many SYN_SENT packets. This may be port scan activity, but the associated PID should be analyzed to be sure.

```txt
python.exe .\vol.py -f ..\thc.mem windows.netscan
```

![](images/module-515-027.png)


An SSH brute-force attack using the "hydra" tool is detected by examining the PID that generated the relevant network packets.

```txt
python.exe .\vol.py -f ..\thc.mem windows.cmdline --pid 7176
```

![](images/module-515-028.png)


---
## Use Case-3

`Case` : Detecting Credential-Dumping

`Details` : Credential dumping is the process of obtaining credentials (such as passwords and keys) from a system. Malware and attackers can use this information to gain access to other systems.

`Detection` : To detect credential dumping activity during memory dump analysis, the “windows.pslist” and “windows.cmdline” plugins can be used with Volatility3.

When examining the processes with the “windows.pslist” plugin, the process "mimikatz.exe" that may be used in the "credential dumping" activity is conspicuous.

```txt
python.exe .\vol.py -f ..\mimi2.mem windows.pslist
```

![](images/module-515-029.png)


Examining the PID (process ID) number "6676" of the corresponding "mimikatz.exe" process with the "windows.cmdline" plugin shows all the details of the "mimikatz" command. The "privilege::debug" and "sekurlsa::logonpasswords" parameters indicate credential dumping activity when the command args are examined.

```txt
python.exe .\vol.py -f ..\mimi2.mem windows.cmdline --pid 6676
```

![](images/module-515-030.png)


Real-life scenarios and practical examples of Windows Memory Forensics are covered in this section.


# Windows Memory Forensics
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/windows-memory-forensics"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


