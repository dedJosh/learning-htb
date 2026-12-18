<!-- htb-academy-module: 521 -->

# Introduction to Practical Windows Forensics
---

As the digital world continues to expand, there has been a significant increase in cybercrime and security breaches. This further increases the importance of digital forensics, which involves collecting, analyzing, and reporting digital evidence. This module is designed to equip learners with the skills to apply digital forensics techniques on Windows, one of the most widely used operating systems in the world. During this module, you will learn the fundamentals of digital forensics and gain an in-depth understanding of the forensic analysis methods and tools that are specific to the Windows operating system.


![](images/module-521-001.png)


This module is designed for those interested in learning the fundamentals of digital forensics and gaining the ability to perform forensic analysis on the Windows operating system. In addition to the fundamentals, the module covers the following topics in detail.


---
## Windows Live Response

It is becoming increasingly important in digital forensic investigations to collect data from a live system. In this module, you will learn how to collect critical information from a live Windows system, the forensic value of that information, and the technical aspects of the process. This information is essential for incident response teams to understand the incident and determine response procedures.


---
## Windows File Systems

The Windows operating system supports several file systems; NTFS, FAT, and exFAT. This module focuses on the structure and characteristics of these file systems and how to analyze them in forensic investigations. It will also cover how file systems can be used in forensic investigations and how to access hidden data in file systems.


---
## Analyzing Disk Images

Analyzing disk images is critical to forensic investigations because these images serve as complete copies of the original media to help preserve the integrity of criminal evidence. Techniques such as data recovery, deleted file recovery, and system log analysis are used to obtain information from disk images.


---
## Windows Event Log Analysis

Windows event logs provide detailed information about system errors, security breaches, system alerts, and other important events that occur. This section focuses on the role of event logs in forensic investigations, how to analyze log files, and how to obtain forensic evidence from log files. Learners will gain the skills to effectively use log files to create a chronology of events and identify the source of security breaches.


---
## Windows Registry Forensics

The Windows registry holds rich information about the operating system, applications, and user activities. This section covers the structure of the registry, how to use it in forensic analysis, and the registry keys that are important in forensic investigations. So, participants will learn how to extract critical details about system configuration, user activity, and program installations by diving deep into the registry.


---
## Windows Evidence Acquisition Tools & Techniques

This section covers the tools and techniques for collecting digital evidence in the Windows operating system. Topics such as disk imaging, memory dumping, and data collection from a live system are covered in detail. By learning how to use various tools and techniques, learners will develop effective skills for collecting evidence in any scenario.

Throughout the module, the above titles are covered as the fundamental cornerstones for performing digital forensic analysis on Windows. Each section is prepared to provide learners with in-depth knowledge through practical applications and real-world scenarios, as well as theoretical knowledge. Upon completion of this module, you will be able to perform effective and comprehensive digital forensic examinations on the Windows operating system.

This section was a brief review of the module content. In the next section, `Windows Live Response` will be explained.


# Windows Live Response
---

Windows Live Response is critical in detecting, responding to, and analyzing cybersecurity incidents. When a security threat or breach is detected, this process is essential to quickly mitigate the impact of the incident, eliminate the threat, and understand the root cause of the incident. Windows operating systems are widely deployed around the world, making them a popular target for cyber-attacks. The significance of Live Response in Windows environments is escalating every day due to the widespread use of the operating system and the importance of the critical business applications that run on it. Implementing an effective Live Response strategy in Windows environments is key to quickly detecting threats, mitigating damage, and ensuring business continuity.


---
## System Time

The system time is critical to accurately determine the timeline of events. In order to determine the timing of events, it is necessary to understand the sequence of events and the timing of potential security breaches.

In Windows, you can use the PowerShell “date” or “Get-Date” command to view the system time. In addition, you must verify the accuracy of the system time and time zone. You can do this by going to the Time and Language settings. To get the system time zone information, use the "Get-TimeZone" PowerShell command.

```txt
date
```

```powershell
PS C:\> Get-TimeZone
```


![](images/module-521-003.png)


---
## Running Processes

Analysis of running processes is necessary to detect abnormal or suspicious activity on the system. Among the processes running on the system, you can often find malware or malicious processes.

You can view the processes running on your system by using Task Manager, `Tasklist`, or the PowerShell `Get-Process` commands. These tools display process names, IDs, and resources used.

The following illustration shows how you can examine processes via Task Manager:


![](images/module-521-002.png)


You can use the PowerShell “Get-Process” command to view processes, as shown in the following figure:

```powershell
PS C:\> Get-Process
```

![](images/module-521-004.png)


`In addition` : You can use the "Get-Process | findstr <process_name>" command to display only the information for the searched process.

For example, to find a process named "mimikatz", use the following command:

```powershell
PS C:\> Get-Process | findstr mimikatz
```

![](images/module-521-006.png)


---
## Clipboard

Clipboard data can reveal what information users are copying and the risk of exploiting potentially sensitive information. Malware can take advantage of the clipboard to intercept sensitive information.

In Windows, PowerShell scripts and third-party tools can be used to view the contents of the clipboard, although there are limited options for viewing the clipboard using direct commands.

In Windows 10 and above, you can view the clipboard by selecting Start > Settings > System > Clipboard, or as a shortcut using the Start button -> V shortcut.


![](images/module-521-005.png)


---
## Logged Users

Identifying the users who are logged into the system helps to identify unauthorized access or insider threats, and is also necessary to understand who was active on the system during the incident.

The "whoami" command can be used to obtain account information for the logged on user, while the "quser" command can be used to list the active users.

```txt
whoami
```

```txt
quser
```

![](images/module-521-007.png)


To view the users' last logon data, you can run the following command in PowerShell:

```txt
"Get-ADUser -filter * -Properties "LastLogonDate" | select name, LastLogonDate"
```

![](images/module-521-008.png)


---
## Command History

Command history is a critical part of understanding system operations and potential malicious activity. Malicious user/software commands can be analyzed to understand attack vectors.

You can display command history by using the “Get-History” command on PowerShell and the “doskey /history” command on CMD during the session.

```powershell
PS C:\> Get-History
```

![](images/module-521-009.png)


This command displays the command log for the active session only.

To find the file that stores commands executed in all sessions, you can run the following command and view the file contents as output.

```powershell
"(Get-PSReadlineOption).HistorySavePath"
```

![](images/module-521-010.png)


To specify the command you're looking for, add "| findstr <command_name>" after the command above.

```shell
C:\> type C:\Users\Administrator\AppData\Roaming\Microsoft\Windows\PowerShell\PSReadLine\ConsoleHost_history.txt | findstr "quser"
```

![](images/module-521-011.png)


---
## Open Files

Open Files shows what applications and files are in use, which is critical for detecting file-based malicious activity or data leaks.

`Note-1:` To enable “openfiles”, you need to open Powershell with admin rights and run the command “openfiles/local on” and restart the system.

`Note-2:` Then open the PowerShell command line with admin rights to use the “openfiles” command.

The "openfiles" command provides a list of open files on the system. It provides details on file paths, how files are accessed, and which process uses which files.

The "openfiles" command has 3 parameters:

`/query:` Displays open files and the processes using them. It is useful for understanding which user/process is in use of the files.

`/disconnect` : Ends open file connections. It is used to disconnect open files that are connected to a specific file, user, or session.

`/local:` Displays locally open files and is useful for monitoring file usage on the local system.

```txt
openfiles /query /fo list /v
```

![](images/module-521-012.png)


---
## Network Status & Connections

The status of the network and its connections are essential for monitoring external communication channels and potentially malicious network activity. Suspicious network traffic plays a crucial role in identifying attacks, data leaks, or unauthorized access attempts.

The “ipconfig” command displays network interface information, while the “netstat -ano” command displays active connections and listening ports. For detailed output about TCP and UDP connections, use the “Get-NetTCPConnection” and “Get-NetUDPConnection” cmdlets in PowerShell.

You can use the following command to get a list of all the connections:

```txt
netstat -ano
```

![](images/module-521-013.png)


Use the "ESTABLISHED" filter to list the active connections. In this way, we can see the process, protocol, and IP address through which outgoing accesses are made from the system examined.

```txt
netstat -ano | findstr ESTABLISHED
```

![](images/module-521-014.png)


Add the "LISTEN" filter to command to see the listening ports. This is important to check if the server has an open port.

```txt
netstat -ano | findstr LISTEN
```

![](images/module-521-015.png)


---
## Memory Forensics

Memory forensics analyzes data in system memory and provides access to deleted or hidden information. Running processes, open files, network connections, and other sensitive information can be found in system memory, which is essential for analyzing malware, tracing abuse, and getting a snapshot of system health.

In Windows, tools such as Task Manager, WinDbg, or DumpIt can be used to take a memory dump. The memory dump can be analyzed using memory forensics tools such as Volatility and Rekall. These tools are used to analyze items, processes, and other important information in memory.

We will mention this topic briefly in this module because there is a very detailed separate "Windows Memory Forensics" module which you can check it out by clicking on the following link: [Windows Memory Forensics](https://app.letsdefend.io/training/sections/windows-memory-forensics)


---
## Conclusion

A detailed examination of Windows Live Response and related components is critical to improving the ability to respond quickly and effectively to cybersecurity incidents on the Windows operating system. System time, running processes, clipboard data, logged-on users, command history, open files and their connections, and network status provide irreplaceable insight into an in-depth understanding of security breaches and response strategies. By providing access to deleted or hidden information, memory analysis offers great potential for detecting malware and traces of abuse.


# Windows File Systems
---

Filesystems in Windows OS provide data storage, data management, and data access information critical to digital forensics. Effective Windows forensics analysis requires understanding how these file systems function, their basic properties, and how they can be used for forensic investigations.

A large number of users worldwide prefer the Windows operating system. Such widespread use makes the role of file systems important. Notably, Windows supports two basic file systems: NTFS (New Technology File System) and FAT (File Allocation Table). NTFS is the preferred file system for modern versions of Windows because of its advanced features and security options, while FAT and its enhanced version, exFAT, are the file systems of choice for older systems and portable media. File systems organize the storage, management, and access of data, making it easier for users to interact with data and for the operating system to run efficiently.

NTFS and FAT file systems are the foundation of data management and security in Windows environments and play a central role in the collection and analysis of digital evidence in forensics. Digital forensics examiners can effectively and accurately collect evidence and uncover the truth with a thorough understanding of these file systems.

You can view the file system types on your system using the Windows Powershell “Get-Volume” command:


![](images/module-521-016.png)


---
## NTFS

NTFS (New Technology File System) is a file system developed by Microsoft for Windows OS. It offers high performance, reliability, and efficient use of hard disk space. It supports large disk partitions and large files, uses disk space more efficiently, and provides extensive options for file access permissions. It also has advanced features such as file compression, disk quota management, and symbolic links.


#### Security Features

`Access Control List (ACL)` : NTFS uses Access Control Lists to control access to files and folders. These lists define and manage permissions for users and groups to access files. Permissions for files and folders can be set for specific actions such as read, write, execute, and delete.

`Encrypting File System (EFS)` : An encryption feature built into the NTFS file system. EFS protects users' sensitive files from unauthorized access by encrypting them. Only the encrypting user or an authorized recovery agent can access files encrypted with EFS.


#### File and Folder Journaling in the NTFS File System

NTFS can maintain its consistency even after sudden system failures with its file system journaling feature. This feature ensures that file system operations can be securely reversed or completed even after a system crash or power failure.


#### Using NTFS Metadata for Digital Forensics

NTFS maintains a large amount of metadata about files and folders. This data is critical to digital forensics investigations.

`MFT (Master File Table):` Contains a record for every file and folder. It includes file name, creation date, modification date, access date, size, and location.

`USN (Update Sequence Number) Journal:` Tracks changes made to the file system. It is used to track file creation, modification, and deletion.

Digital forensics uses this metadata to create event timelines, detect deleted files, and track file access and modification. The detailed set of information that NTFS provides is crucial to solving crimes and in-depth security breach investigations. These features make NTFS one of the most preferred file systems for modern Windows forensics.


---
## FAT and exFAT

FAT32 (File Allocation Table) and exFAT (Extended File Allocation Table) are two common file systems supported by Windows operating systems. FAT32 is an older and more widely used file system offering greater compatibility. However, with a maximum file size limit of 4 GB and a maximum partition size of 8 TB, more is needed for today's large data requirements. However, exFAT is designed to overcome these shortcomings of FAT32. exFAT supports much larger file and partition sizes and is ideal for large files and portable storage devices. However, while exFAT provides an improved file system structure, it may not be as compatible as FAT32.


#### Applications and Limitations of FAT and exFAT

FAT and exFAT file systems offer simplicity and broad device support, but both have limitations. As mentioned in the previous section, FAT32 provides compatibility with older devices and operating systems, but it is limited when it comes to supporting large files and storage. exFAT solves this problem, but it still has issues with compatibility with older systems and may not be supported by default on some operating systems. In addition, FAT32 is typically used for USB drives, SD cards, and other portable media, whereas exFAT is preferred for large file transfers and large-capacity storage devices.


#### Significance of FAT and exFAT file systems in Digital Forensics

In digital forensics, the FAT and exFAT file systems play an important role, especially when examining data contained in media such as portable storage devices and digital camera cards. FAT32's broad compatibility facilitates forensic data recovery from a variety of devices. exFAT allows large file and partition sizes, enabling forensic analysis of large video and high-resolution media files. Both are used in forensic processes like recovering deleted files, examining file timestamps, and tracking user activity. Understanding the data structures and metadata in these file systems is essential for effective forensic analysis, and FAT and exFAT are critical for analyzing data on portable media devices, which are commonly encountered in digital forensics.


#### FAT and exFAT Digital Forensics Investigation Strategies

`Recovering deleted files:` In FAT file systems, recovering deleted files is relatively easy because the bookmarks of deleted files are preserved for some time. In contrast, exFAT provides more advanced file management but has a different management structure that makes recovering deleted files more difficult.

`Analysis of time stamps and metadata:` Both file systems record when files are created, accessed, and modified. These timestamps play an important role in digital forensics investigations. In FAT file systems, the resolution of timestamps may be lower than in exFAT, so be careful with the details when analyzing time.

`Support for large files and partitions:` exFAT, unlike FAT32, supports large files and partitions. When analyzing devices used for transporting and storing large amounts of data, this feature is advantageous.


#### Limitations of FAT and exFAT File Systems

Using FAT and exFAT for forensic purposes has some limitations. Specifically, FAT does not support some of the security features employed in modern operating systems and applications. In digital forensics investigations, this can result in incomplete data or misleading information. While the exFAT file system offers newer and more advanced features, it may be incompatible with older devices and operating systems.


---
## Conclusion

To summarize, NTFS/FAT file systems are fundamental to data management and information security on Windows systems and play a central role in the collection and analysis of digital evidence in digital forensics investigations. Digital Forensics experts can effectively and accurately gather evidence and uncover the truth by mastering the specifics of these file systems.


# Analyzing Windows Disk Images
---

Windows file systems are of great importance in digital forensics investigations. NTFS, FAT, and exFAT are widely used in Windows operating systems. Digital forensics analysis of these file systems is critical in various scenarios, including criminal investigation, security breach detection, and lost data recovery.


---
## Creating a Disk Image

Disk imaging is the process of creating a bit-for-bit copy of a physical or logical drive. During this process, tools used by digital forensics analysts (such as AccessData FTK Imager) duplicate all data on the disk, including file system structures, deleted files, and even free space.

`Tool Selection:` Reliable and industry-recognized tools ensure the accuracy of the disk image and its usability in digital forensics investigations.

`Integrity Verification:` Once the image is created, the integrity of the image should be verified using hash algorithms such as MD5 or SHA-1.

Creating an image of your hard drive with AccessData FTK:

After opening the application, click "File" -> "Create Disk Image":


![](images/module-521-032.png)


Select the source (continue by selecting the appropriate option as needed).

`Physical drive:` Allows you to create a bit-level copy of an entire storage device (for example, a hard disk or a USB flash drive). It is a complete copy of the device, including all its partitions, even free space and deleted data.

`Logical drive:` Allows you to create a copy of a specific partition or logical drive (such as the “C:” drive). It will include only the selected partition’s file system and data. If you want to focus on the data in a particular partition of the disk, you can select this option.


![](images/module-521-031.png)


Select the imaging drive:


![](images/module-521-030.png)


Select where the disk image will be saved:


![](images/module-521-029.png)


Select the type of image to be saved:


![](images/module-521-028.png)


Enter the details of the evidence.


![](images/module-521-027.png)


Select the image destination folder.


![](images/module-521-026.png)


Click Start to begin the image creation process.


![](images/module-521-025.png)


When the process is complete, close the screen that shows the amount of time it took. The image is ready.


![](images/module-521-024.png)


Disk imaging is a fundamental step in digital forensics to preserve and analyze evidence. This process enables digital forensics experts to perform comprehensive data analysis while preserving data integrity using powerful tools such as AccessData FTK Imager. This makes digital forensics investigations more effective and accurate. It also provides access to critical information in criminal investigations.


---
## Analyzing Disk Images

Disk image analysis allows digital forensics analysts to examine in detail the events that took place in the system. Several tools are used in this analysis phase.

`Working with file systems` : The analysis process examines data from Windows file systems such as NTFS, FAT, and exFAT. This provides important details such as file attributes, timestamps, and metadata.

`Recovering deleted files:` The analysis of hard disk images makes it possible to recover files that have been deleted but are still physically present on the disk.

`Analyze system and application logs:` Valuable information about user activity, system errors, and security breaches is stored in the logs of the Windows operating system.

The basic analysis operations you can perform with FTK Imager are listed below:

`View and analyze disk images:` FTK Imager allows users to open created or existing disk images and view their contents, allowing the examination of file systems, files, and folder structures.

`Recover deleted files:` FTK Imager can detect and, if possible, recover files that have been deleted but still have physical traces on the disk. This feature is often required in digital forensics investigations.

`Analyze files and folders in detail:` FTK Imager displays the properties, contents, and metadata (such as creation, modification, and access times) of files and folders in detail.

`Use the hexadecimal editor:` FTK Imager allows you to analyze the raw (hexadecimal) data of files. This will help you find hidden or deleted data and more information inside the file.

`Calculate hash values:` To verify the integrity of a file or disk image, hash values can be calculated using hash algorithms such as MD5, and SHA1 to prove that the file has not been altered.

`Examine files shared over a network:` FTK Imager can also be used to gather information about folders and files shared on the network.

`Export and report:` Easily export and report on analysis results, reports, or specific files. This is important for sharing findings and using reports for legal purposes.

`Navigate between image files:` Save time when working with large and complex data sets by quickly switching between multiple image files and comparing data within those images.

`Preview file contents:` FTK Imager provides a direct preview of file contents, allowing analysts to quickly see the contents of files without opening them.

Tools like FTK Imager give digital forensics professionals flexibility and capacity to analyze disk images and uncover potential evidence.

To analyze a disk image with AccessData FTK Imager:

After you open the application, select "File" -> "Image Mounting":


![](images/module-521-023.png)


After specifying the details such as "Image File", "Mount Method", and "Drive Letter", press the "Mount" button. The image will be mounted to the selected drive.


![](images/module-521-022.png)


To review/open an image on the FTK Imager, select "File -> Add Evidence Item". Then select the image type to import and click the "Next" button.


![](images/module-521-021.png)


Select the image source and click “Finish”:


![](images/module-521-020.png)


FTK Imager provides content in 4 different sections to analyze the uploaded image file, as shown below:


![](images/module-521-019.png)


Detailed information about each numbered section can be found below:

`Evidence Tree (1):` This is a feature of the digital forensics software that displays the directory structure of the attached image file or device in the form of a hierarchical tree view. This feature allows users to easily explore the data structures under analysis and quickly access specific files or folders.

`File List (2):` This feature lists all files and folders within a selected directory or subdirectory. The list provides quick access to the files or folders being examined, allowing users to see the type of data in which location. The file list allows analysts to quickly and efficiently navigate through the data set and can include details such as file names, file types, modification dates, and file sizes.

`Custom content sources (3):` This feature allows users to import image files from specific data sources, edit existing images, and create custom data sources. For example, users can take a data image from a hard drive or USB drive associated with a specific criminal case, make the necessary edits to the image, and then add that data to the digital forensics software for further analysis. This feature allows for flexible and targeted digital forensics investigation processes.

`Hex value (4):` When a file or folder is selected, the contents of that item will be displayed in a hexadecimal (hex) format. The hexadecimal view provides the raw data form of the file contents, which is especially valuable for digital forensics experts who want to analyze the structure of the file system, deleted data, or sub-level details of the file contents. With the hexadecimal view, the structure of a particular file, file headers, metadata, and even potentially hidden data can be identified.

For example, when examining an image with a FAT file system, deleted data can be found in "$RECYCLE_BIN".

When you examine a disk image with a forensic tool such as FTK Imager, the names of the deleted files will be different in the "$RECYCLE.BIN" or "Recycler" directory on a Windows operating system. The reason for this is that Windows handles deleted files specially. When users delete files, Windows does not immediately delete them completely from the hard drive, but first moves them to the $RECYCLE.BIN directory. This directory acts as a sort of "Recycle Bin" so that the user can restore the files.


![](images/module-521-018.png)


To get the hash of a file in the image, right-click the file and export the hash information in CSV format using "Export File Hash List".


![](images/module-521-017.png)


Tools such as the FTK Imager allow digital forensics professionals to perform in-depth analysis of file systems, deleted data, and metadata, preview the contents of files, and create digital forensics reports.


---
## Conclusion

Windows file systems and disk imaging are a cornerstone of digital forensic investigations. In-depth analysis of file systems such as NTFS, FAT, and exFAT, as well as disk imaging processes, help digital forensics experts with the critical tasks of security breach identification, data recovery, and criminal activity analysis. Tools such as the AccessData FTK Imager offer a range of features to accomplish these complex tasks, including data integrity preservation, deleted file recovery, and system log analysis. The broad range of analysis capabilities provided by these tools enables digital forensics experts to work effectively and efficiently on large data sets, thereby increasing the success rate of digital forensics investigations. To conclude, analyzing Windows file systems and disk images plays an essential role in modern forensics, and the tools used maximize the accuracy and digital forensic value of the findings.


# Practical Windows Forensics
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/practical-windows-forensics"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


