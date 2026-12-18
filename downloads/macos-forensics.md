<!-- htb-academy-module: 401 -->

# Introduction
---


![](images/module-401-001.png)


MacOS is the standout platform for digital forensics researchers. Its distinctive architecture, file system, and built-in security features present both challenges and opportunities for digital forensics. It is essential for anyone involved in digital investigations, whether in law enforcement, corporate security, or independent research, to understand the nuances of this operating system.

MacOS is widely used in both personal and professional environments, making it a critical platform that digital forensics experts must master. Digital forensics professionals will inevitably encounter macOS systems in their work, given the popularity of Apple devices across various sectors, from creative arts to tech startups. It is therefore essential for digital forensics experts to possess in-depth knowledge of macOS forensics to uncover hidden data, understand user activities, and conduct thorough investigations.

The successful investigation of macOS requires the use of a combination of open-source tools, commercial software, and manual techniques. Tools like Autopsy, BlackLight, and macOS's command-line utilities are vital to the digital forensics process. Furthermore, proficiency in using the macOS terminal for data extraction and analysis will undoubtedly enhance a researcher's capabilities.

As digital forensics professionals, you must develop a solid understanding of macOS. This module will provide you with the knowledge and skills necessary to conduct effective investigations within this unique operating system. You will learn how to perform comprehensive and effective digital forensics on macOS platforms, from fundamental concepts to advanced techniques.

This section provides a brief introduction to macOS forensics. The next section will cover `MacOS File Systems`."


# macOS File Systems
---

Today, macOS utilizes a file system known as `Apple File System (APFS)` . APFS was introduced with macOS High Sierra in 2017 and replaced HFS+ (the previous file system used in Mac OS X). While the primary motivation for Apple's transition from HFS+ to APFS was enhanced encryption and, consequently, increased security, various improvements and enhancements have also been made across different areas. These improvements include:

- `Improved Reliability:` APFS is more resistant to file system corruption, reducing the likelihood of data corruption.

- `Improved Performance:` APFS performs better when working with large files and multiple drives.

- `Increased Storage Capacity:` APFS supports a storage capacity of up to 8 exabytes, which is significantly greater than that of the HFS+ file system.

- `Encryption:` APFS provides built-in encryption for files and folders.

- `Enhanced File Sharing:` APFS facilitates easier sharing of files and folders with others.

MacOS now uses APFS by default since the High Sierra version, but it still supports other file systems. MacOS can read and write the following file systems, allowing you to seamlessly exchange data with other operating systems:

- `HFS+:` It is the older file system still used in earlier versions of macOS.

- `ExFAT:` It is a file system compatible with Windows.

- `FAT32:` It is a file system used in older devices like USB drives and other devices.

- `NFS:` It is a file system used for sharing files over a network.

- `SMB:` It is a file system used for sharing files with Windows.

`Note:` It is recommended to complete the "Basics of Hard Disks and File Systems" module for detailed information about file systems.

`Basics of Hard Disks and File Systems:`

https://app.letsdefend.io/training/sections/basics-of-hard-disks-and-file-systems

To determine which file system is used on your macOS device, use the "Disk Utility" tool. To open Disk Utility, you can type "Disk Utility" in Spotlight search.


![](images/module-401-005.png)


To view your file system, simply open “Finder”, go to the “Go” menu, then “Computer”, select the hard drive, and follow the path "File > Get Info."


![](images/module-401-004.png)


---
## APFS Containers

As we said earlier, APFS is a modern file system. The "Container architecture" is one of the key features that justifies the "modern" label.

In APFS (Apple File System), a container is the fundamental building block in modern disk partitioning systems. It provides a dynamic and flexible way to create logical disk partitions. You can create multiple logical structures across different disks, with files and folders stored in various areas independently of the physical structure.

Flexible Space Sharing allows each volume to take a portion of the container's total storage space as needed. This allows for a more flexible and efficient use of total disk space.

Think of an APFS container as an apartment to better understand.

`Apartment Building:` The apartment building represents the physical hard drive.

`Rooms:` Each room is an APFS volume. You can view the rooms as separate units or areas.

`Flexible Walls:` The walls between rooms are flexible. If more people go into a room (if the data volume increases), the walls can expand to take up more space from the container without 'stealing' space from other apartments.


![](images/module-401-003.png)


The advantages of APFS's container structure can be summarized in four main points:

- `Efficient Space Utilization:` As volumes grow and shrink within the container space, the waste of space is minimized.

- `Security Measures:` The container holds metadata that manages all volumes for data protection and crash recovery.

- `Duplication and Booting:` Multiple volumes within a container can share the same operating system, making it easy to boot with different versions of macOS.

- `Snapshots:` APFS has a snapshot feature that allows you to take a fixed image of a volume at a specific moment in time. The snapshot feature is an invaluable tool for tracking changes over time and restoring the system to a specific state.

APFS containers are the ideal solution for testing multiple operating system versions on a single physical drive, organizing data backups, and partitioning your storage unit more efficiently.


---
## MacOS Directory Structure

MacOS uses a directory structure that is identical to that of Unix-based systems and is based on Unix architecture so everything begins at the root directory (/). The root directory contains the following directories:


![](images/module-401-002.png)


This section of the module discussed the macOS file systems, APFS containers, and the directory structure in MacOS. The next section of the module will cover the topic `Copy and Duplicate on MacOS` ."


# Copy and Duplicate on macOS
---

Before starting a digital forensics analysis on a MacOS system, you need to create a copy of the system to be examined.

In digital forensics, it is essential to ensure that the data remains unaltered – maintaining data integrity is critical. You must maintain data integrity to preserve the reliability of evidence and the validity of forensic examinations. If data is altered or corrupted, it will lead to faulty conclusions. Furthermore, the process must be repeatable so that different forensic experts analyzing the same data can arrive at the same conclusions.

Many factors can affect data integrity. Hardware failures, software bugs, intentional tampering, and accidental changes will lead to data loss or corruption. These risks can be minimized by taking various precautions.

The creation of backup copies of data provides a means of recovering the original data in the event of its loss or corruption. The use of hash values enables the verification of whether the data has been altered. Additionally, tools designed to protect against alteration of data and those employed for forensic examination are also beneficial for the maintenance of data integrity.

The issue of data integrity is not merely a technical concern; it is also a matter of legal significance. A significant number of countries have enacted legislation to safeguard the integrity of digital evidence. The regulations define procedures for the collection, storage, and analysis of evidence, and forensic examination experts are required to comply with the regulations set forth.

To conclude, data integrity is the fundamental aspect of digital forensics examinations. It is essential to consider both the technical and legal implications of maintaining data integrity and to take the appropriate precautions. This approach ensures the reliability of evidence and the validity of forensic examinations.

With this in mind, one of the first things we should do on a MacOS device we are examining is to take a complete copy of the system. Let's explore how to do this:


---
## Disk Utility

Disk Utility is a sophisticated software utility that is pre-installed on Mac computers. It is used for the management of storage devices on the system. The tool can be accessed by typing "Disk Utility" into the Spotlight search bar or by following the path "Go -> Utilities -> Disk Utility" in Finder. With Disk Utility, you can view, obtain information about, and organize containers, volumes, and snapshots on their current disk(s) (for modern systems using APFS).


![](images/module-401-010.png)


In this section, we will use the feature that allows us to create images of disks or specific folders.

First, let's take an image of the entire disk on the system. Select the top disk from the tree structure on the left side. If you only see volumes and not the disk, select "Show All Devices" from the "View" menu.

Then select "File," > "New Image," and finally "Image From <DiskName>."


![](images/module-401-009.png)


If you see that this option is greyed out, you must boot the system in recovery mode and run the Disk Utility application again from the recovery mode screen. The exact steps will vary depending on the MacBook device you're using. For detailed instructions, refer to Apple's official documentation. For example, on MacBook devices with Intel processors, you must hold down the COMMAND + R keys until you see the Apple logo after issuing the reboot command.


![](images/module-401-008.png)


Run Disk Utility in Recovery Mode and you will see that the previously greyed-out option is now active.


![](images/module-401-007.png)


We recommend that you connect the external storage device to where you'll save the disk image to the MacBook you are examining now. In the next step, you will be asked where to save the disk image.


![](images/module-401-006.png)


Name the disk image, then select the connected disk. Click Save to create the disk image.


---
## dd Command

The “dd” command is commonly used in Linux systems and performs copying at bit level. It is included in macOS as well. Before starting to create a disk image with the “dd” command, you can see an output of our current disk structure by using the “diskutil list” command:

```txt
diskutil list
```

![](images/module-401-011.png)


In the output above, you can see that the internal disk is '/dev/disk1', and the external disk we mounted to save the disk image is '/dev/disk2'.

Before starting to create the disk image, you need to unmount the disk that you will be imaging. Use the diskutil command again:

```txt
diskutil unmount /dev/diskX
```

Next, use the “dd” command to specify the source and destination and start the disk imaging process.

```shell
sudo dd if=/dev/diskX of=/dev/disk3s1/backup_diskX.dd bs=512
```

The "if" parameter (input file) indicates the disk from which you are making a copy, and the "of" parameter (output file) specifies where the copy will be written. In this example, we are writing the file to the APFS volume section of the external disk, which is the "disk3s1" part.

To save storage space by compressing the disk image, use the following command, which combines the “dd” command with gzip:

```shell
sudo dd if=/dev/diskX bs=64K | gzip -c > /dev/disk3s1/backup_diskX.dd.gz
```

Finally, we have demonstrated the versatility of the “dd” command in its simplest form. For more complex needs and scenarios, you should refer to the “dd” command documentation.

This section demonstrated how to create a disk image on macOS systems using either the Disk Utility tool or the “dd” command. The next section will cover `Evidentiary Data on MacOS` ."


# Evidentiary Data on macOS
---

In the x86 version of Mac OS X, Apple removed the "/dev/mem" and "/dev/kmem" devices from the system. This was done in order to clean the interface, facilitate portability between system versions, enhance security, and potentially address some ambiguity. Consequently, the process of taking a memory image on a MacOS system is not as straightforward as it is on Linux and Windows.

It may be possible to make the "/dev/mem" device traceable again by using the "kmem=1" boot-time parameter, depending on the version of MacOS being used. If your kernel supports this argument (Apple kernels support it at the time of this writing), setting it will re-enable the kernel memory device, allowing you to take a memory image with tools like LiME.

It should be noted, however, that this operation requires rebooting the system at least once, which renders this process unnecessary from a DFIR perspective. This is because, following a reboot, the data in question will no longer be present in memory.

For these reasons and others, this section will focus on the collection of data that could serve as evidence of digital crimes on MacOS.

First, let's take a look at which directory we can find useful data on a running macOS system.


---
## Installed Application Information

On Mac OS, installed applications are copied to their directories under the '/Applications' directory.


![](images/module-401-015.png)


These application directories provide us with a lot of information about the installed applications, such as when they were installed and their version information. The "Info.plist" file located under each application directory's "Contents" directory serves as a database that contains all the information and configuration settings for that application.


![](images/module-401-014.png)


---
## User Application Directories

On MacOS, each application is kept and run in a separate sandbox for each user. You can access the data and settings available to an application for a user by navigating to “/Users/<UserName>/Library/Containers/<bundle_id>/". While the ".plist" files under this directory hold a lot of useful information related to the application, you can access many runtime-related data under "/Users/<UserName>/Library/Containers/<bundle_id>/Data".


![](images/module-401-013.png)


---
## User Application Configurations

Each user's configuration settings of applications they use are stored in the `/Users/<UserName>/Library/Preferences/<bundle_id>.plist` file.


![](images/module-401-012.png)


---
## User Application Cache Files

You can find cache files used by applications and information related to data utilized at runtime in the following directories:

- /Users/<UserName>/Library/Containers/<bundle_id>/Cache/*

- /Users/<UserName>/Library/Caches/


---
## Keyboard Dicts

MacOS analyzes text entered by users to suggest completion. The data is in "/Users/<UserName>/Library/Spelling/*.dat". This directory might contain evidence for digital forensics.


---
## AutoRun Applications

As with all operating systems, MacOS has a structure that allows certain applications to run automatically at system startup. As we all know, one of the most commonly used methods by attackers during the Persistence stage is this AutoRun structure. You can find applications set to run automatically in the ".plist" files located in the following directories:

- /System/Library/LaunchAgents/*.plist

- /Library/LaunchAgents/*.plist

- /Users/<UserName>/Library/LaunchAgents/*.plist

- /System/Library/LaunchDaemons/

- /Library/LaunchDaemons/

It is important to distinguish between LaunchAgents and LaunchDaemons. LaunchAgents are "user" processes initiated automatically at startup, whereas LaunchDaemons are "system" processes initiated automatically at startup.


---
## Saved States

When MacOS reboots for any reason, it saves the status information of the user's applications in "state" files, allowing them to resume where they left off when the system restarts. Users can choose to continue from these saved states. You can access this data from the following paths:

- /Users/<UserName>/Library/Saved Application State/<bundle_id>.savedState/

- /Users/<UserName>/Library/Containers/<Bundle ID>/Data/

- /Library/Application Support/<App Name>/Saved Application State/<bundle_id>.savedState/


---
## Notifications

The MacOS operating system displays a series of notification messages to users and maintains them in a database. The history of these messages can contain valuable data for digital forensics and is stored in the following database file:

- /private/var/folders/<DARWIN_USER_DIR>/com.apple.notificationcenter/db2/db


---
## ThirdParty Kernel Extensions

Despite the rigorous security protocols in place on MacOS that regulate the execution of third-party applications, user consent remains an essential factor. In many cases, users are unaware of the permissions they are granting, which can potentially lead to unintended consequences. The examination of such extensions is vital to gain insights into the methods employed by malicious software for the infiltration of systems, as is frequently the case. The following directories and files are therefore subject to examination in this context:

- /private/var/db/loadedkextmt.plist

- /Library/Apple/System/Library/Extensions/

- /System/Library/Extensions/

- /Library/Extensions/

- /Library/StagedExtensions/

- /Library/SystemExtensions/

- /Library/<Filesystems/macfuse.fs/Contents>/Extensions/


---
## Network Configuration

MacOS stores network devices and their configurations in the following files:

- /Library/Preferences/SystemConfiguration/NetworkInterfaces.plist

- /Library/Preferences/SystemConfiguration/preferences.plist


---
## DHCP Leases

In macOS, a series of files containing the Dynamic Host Configuration Protocol (DHCP) history of network devices is stored in a directory designated by the interface name. This directory, represented as <interfaceName>.plist, contains information of great significance, including the date on which a particular network device received an IP address from a DHCP server.

- /private/var/db/dhcpclient/leases/


---
## WiFi Connections

The following files contain data that is useful for digital forensics purposes, including information such as the identity of the wireless network to which a device is connected, the user who connected it, and the duration of the connection:

- /Library/Preferences/com.apple.wifi.known-networks.plist

- /Library/Preferences/SystemConfiguration/com.apple.airport.preferences.plist


---
## Network Usage

To examine the network usage statistics of the system you are investigating, you can perform a log query like the following:

```shell
log show  –predicate 'senderImagePath contains[cd] "IPConfiguration" and (eventMessage contains[cd] "SSID" or eventMessage contains[cd] "Lease" or eventMessage contains[cd] "network changed")'
```


---
## CLI History

To examine users' CLI command histories, you can look at the following files:

- /Users/<UserName>/.bash_history

- /Users/<UserName>/.zsh_history


---
## Application Usage Statistics

The following database file contains information on when each user ran which application and how long they used it.

- /Users/<UserName>/Library/Application Support/Knowledge/knowledgeC.db


---
## System Logs

MacOS stores system events in the "/private/var/log" directory as "asl" files, utilizing the format "YYYY.MM.DD.[UID].[GID].asl" for each file. To collect these files in a format suitable for examination, simply run the following command:

```shell
syslog -F raw -T utc -d /private/var/log/asl/ > asl.log
```

Afterward, you can display the newly created "asl.log" file using the cat command:

```txt
cat asl.log
```


---
## Audit Logs

MacOS stores audit logs in text files named according to time intervals in the "/private/var/audit" directory.

For example, let’s assume an audit log file is named "20240228071643.20240228072117", then that file will contain all the audit events occurring between 7:16:43 and 7:21:17 on 28/02/2024. The times here are in UTC format. To see all events along with local time, collect all audit events into a file using the following command:

```shell
praudit -xn /private/var/audit/*.* > audit.log
```

This command creates a file in XML format and presents content like the following:


![](images/module-401-016.png)


This section has covered the files that need to be examined for digital forensics on MacOS systems. In the next section, ' `MacOS Forensic Tools` ' will be explained.


# macOS Forensics Tools
---

Depending on the characteristics of the system under investigation and the nature of the case, it may be necessary to include various additional data in the analysis. In particular, files under user directories should be examined in detail. The files discussed in the previous section contain important records that could provide valid evidence on any MacOS system and shed light on the incident being investigated.

Performing such analysis manually can be both time-consuming and distracting. Therefore, using toolkits developed for this purpose will not only speed up the process but also allow us to shift our focus from collecting content to analyzing the collected content.

In addition, it's important to note that the tools are not limited to the one shown as an example below; there are many commercial and non-commercial options available in this field.


---
## mac_apt

"mac_apt” is a DFIR (Digital Forensics and Incident Response) tool used to process disk images (or live machines) of Mac systems and extract useful data/metadata for digital forensics. It is a Python-based framework with plugins for analyzing user activities (such as Safari browsing history, network interfaces, recently accessed files and devices).

To install it, first clone the relevant repository, then browse to the project directory, install the required Python packages using "pip", and finally run the application.

```shell
git clone https://github.com/ydkhatri/mac_apt.git
cd mac_apt
pip3 install -r requirements
python3 mac_apt.py
```

When the tool is run for the first time, it is normal to see an error like the following:


![](images/module-401-017.png)


This isn't really an error; it's a message indicating that more input needs to be provided to the application. First, let's create a directory where we will collect the results, and then tell “mac_apt” to store the output in that directory, using the current system as input:

```shell
mkdir forensic_out
python3 mac_apt.py -o forensic_out -x MOUNTED / FAST
```

Once the process is complete, the output directory will look like this:


![](images/module-401-023.png)


Inside the "Export" directory under this path, you will find subdirectories containing artifacts collected from the system:


![](images/module-401-022.png)


The files located in the Firefox directory are as shown in the following image:


![](images/module-401-021.png)


In just a few minutes, the "mac_apt" tool analyzed the entire system and prepared the data for analysis that would otherwise take us hours to collect.

Let’s take a closer look at the capabilities of the "mac_apt" tool. First, it’s worth noting that “mac_apt” is a plugin-based application. At the time this module was prepared, the existing plugins for the “mac_apt” tool are shown in the table below:


![](images/module-401-020.png)


![](images/module-401-019.png)

![](images/module-401-018.png)

Furthermore, "mac_apt" can operate not only on live systems but also on any disk image you obtain. It means you can run “mac_apt” on a different system from the one you are investigating and instruct it to collect information from the disk image of the system you are examining. We previously covered how to obtain these disk images.

It's also worth noting that other image formats supported by “mac_apt” include E01, VMDK, and AFF4.


---
## Conclusion

We have covered a lot of information about MacOS forensics in this section. Now we know what to look for and where to find information on MacOS systems. The next step is to carefully analyze and conclude what we have found.


# macOS Forensics
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/macos-forensics"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


