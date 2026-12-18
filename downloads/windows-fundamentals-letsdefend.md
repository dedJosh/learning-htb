<!-- htb-academy-module: 541 -->

# About the Windows Fundamentals Module
---

SOC analysts encounter many different technologies and systems due to their work. They should be familiar with all these systems they encounter. One of these systems is Windows. Windows operating system is an operating system that has been developed commercially for a long time and is becoming more common day by day. It is very important to understand the capabilities and features of the operating system so that effective steps can be taken on the defensive side in the event of attackers targeting Windows operating systems because the system could easily be compromised or critical information could be obtained from the system by abusing an existing feature of the operating system. In these types of breach incidents, SOC analysts need to have some knowledge of the operating system in order to make sense of the threats and resolve the case. In addition, since there may be many other Windows devices in the organization, a Windows host review may be required from time to time. A certain level of Windows basics is required to perform these reviews.


This training covers all the basic Windows topics that all cyber security SOC analysts should know. It is recommended that the candidates complete all the subjects in this training without skipping to be able to have practice on the basic subjects at the end of the training.


# Introduction to Windows
---


#### What is Windows?

Windows is the name of the operating system family that has many different versions developed by Microsoft.

The Windows operating system was first released in 1985. Many versions of Windows have been released since the day it was released. It has been continuously improved in every version and it still continues to be developed. Today, it is possible to come across a Windows product in every environment where technology is available.


#### Windows Versions

Some personal versions of the Windows operating system that have been released to date are as follows:


![](images/module-541-003.png)


![](images/module-541-002.png)


(Image Source: Wikipedia)

Some server versions of the Windows operating system that have been released to date are as follows:


![](images/module-541-001.png)


Please visit the following link to see all Windows versions and have detailed information:


Windows Editions:

https://en.wikipedia.org/wiki/List_of_Microsoft_Windows_versions


#### Usage Areas of Windows

The Windows operating system and its family are widely used. It is frequently used in the industrial field and mobile devices, especially in the IT sector. Different windows versions have been released according to needs and usage areas.


#### Benefits of Windows

Since Windows is one of the most established operating systems, it has had many experiences from the past to the present. Therefore, Microsoft has put a lot of importance on the graphical user interface (GUI) in order to provide the highest user experience to its users. When it comes to Windows, the first things that come to mind are its ease of use and its ability to appeal to users from all walks of life.


An overview of Windows has been provided in this part of the training and what the Windows operating system is, its versions, benefits, and usage areas are mentioned briefly. The next part of the training will cover the topic “Windows Filesystems”.


# Windows Filesystems
---


#### What is File System?

A file system is a data structure that maintains the order of digital storage areas, and whose unit is a file. The operating system cannot make sense of the spaces on the disk without the file system. It cannot know which data group is on the disk as a file. So the file system is a very important component for running the operating system. File systems have different types and data structures. This data structure can be different for each file system.


#### File Systems Used in Windows

File systems have also been developed, like every technology that has developed from the past to the present. With the development of technology, the need for new file systems has emerged due to increased processing power and storage capacity. Therefore, different file systems have been developed continuously and released to the market. Some of these file systems used in Windows operating systems are given below.


---
## 1. FAT

The File Allocation Table (FAT) file system was developed and released for personal computers in 1977. Although the purpose of its emergence was to be used on floppy disks, it was adapted to be used in hard drives and other devices over time. The FAT file system is not the default file system for Microsoft Windows operating systems today. Today, it is used in USB flash drives, flash drives, and other embedded systems.


---
## 2. exFAT

exFAT (Extensible File Allocation Table) is a file system introduced by Microsoft in 2006 and optimized for flash memory such as USB flash drives and SD cards.

(Source: Wikipedia)


---
## 3. NTFS

New Technology File System (NTFS) was announced and started to be used with the Windows NT 3.1 version in 1993. It was used as the default file system within the Windows operating system with this version and it still is. It replaced FAT file system as it is a more advanced file system that is suitable for new technologies. In addition, the NTFS file system also supports Linux and BSD systems.


It is of great importance for SOC analysts to know the technical details of the NTFS file system considering that it is predominantly used in Windows operating systems as the latest technology today. Knowing the structure of the file system ensures that the security-oriented inferences to be obtained in the analyses are more and more consistent for analysts who perform host analysis. In order to have further information on this topic, detailed information can be obtained by conducting research under the name of "Filesystem Forensics".


We covered what the file system is and the file systems used in Windows in this part of the training. We will explain the “Directory Structure” subject in the next part of our training.


# Directory Structure
---


#### What is Directory Structure?

As in every operating system, the folder and file structure in Windows takes place in a certain order from the first installation. This order is determined by the company/person that developed the operating system.


Although windows versions have similar folder structures in general, some folders and files may differ depending on the version of the operating system. The examples in this training are shown on the "Windows Server 2019 Datacenter".


In Windows, the root directory is

"drive:\"

, for example, the root directory is usually

"C:\"

. The directory separator is usually a "\", but the operating system also internally recognizes a "/". Physical and virtual drives are named by a drive letter, as opposed to being combined as one.


(Source: Wikipedia)


#### Directories in Windows

The directory structure is created as follows when Windows is first installed.


![](images/module-541-009.png)


---
## 1. PerfLogs

It is the folder created to keep Windows performance logs. It is found as an empty folder because the logging option is turned off by default.


---
## 2. ProgramData

The ProgramData folder is located as a hidden folder under the root of the disk where the Windows operating system is installed. The "Hidden Items" option must be activated under the "View" menu first to be able to see the folder. There are data belonging to the programs installed in the system, independent from the user accounts in this folder.


![](images/module-541-008.png)


You can see the contents of the "ProgramData" folder in the image above.


---
## 3. Program Files

All the programs installed in the system are located under the "Program Files" folder in a Windows operating system installed as 32-bit. In Windows operating systems installed as 64-bit, only 64-bit programs are installed under this folder.


![](images/module-541-007.png)


You can see the contents of the "Program Files" folder in the image above.


---
## 4. Program Files (x86)

This folder is only available on Windows operating systems installed as

"64-bit"

. There are programs installed on the system as

"32-bit"

under this folder. Programs installed as "64-bit" are stored in another folder named “Program Files” with a similar name.


![](images/module-541-006.png)


You can see the contents of the "Program Files (x86)" folder in the image above.


---
## 5. Users

The Users folder contains the personal folder of each user who has logged on to the system at least once. Folders and documents such as desktop folder, downloaded files, and documents are stored under this folder that belongs to each user on the system.


![](images/module-541-005.png)


You can see the contents of the "Users" folder in the image above.


---
## 6. Windows

The Windows folder is where the entire operating system is installed. It has its own structure and it contains many systemic information in a certain order. For example, the database where users' passwords are kept is located under this folder.


![](images/module-541-004.png)


You can see the contents of the

"Windows"

folder in the image above.


This section examined Windows's directory structure and looked at the directories that are created during installation. In the next section, we provide a practical explanation of the command line.


# Windows Command Line
---


#### What is the "Command Line"?

The command line is an intermediary program that receives the commands from the user via the keyboard and transfers them to the operating system for execution.


#### Basic Commands

In Windows, many operations can be done through the command line. Below are some commands that are basically used in the Windows operating system.


---
## 1. "Help" Command

The "Help" is the command that provides detailed information about the commands used on the command line. We can see the parameters of the commands that we need to get information with the "Help" command. For example, let's see the help page for the "dir" command:


![](images/module-541-030.png)


The image above shows that the help page for the "dir" command has been successfully displayed on the screen.


---
## 2. "Dir" Command

The "Dir" is the command that lists the files and the folders under the current directory. For example, let's see the files and folders under "C:\Users\LetsDefend":


![](images/module-541-029.png)


The image above shows that the existing files and folders have been successfully listed with the "dir" command.


---
## 3. "Cd" Command

The "Cd" is the command that is used for directory transitions. For example, let's switch from the "C:\Windows" directory to the "C:\Windows\system32" directory:


![](images/module-541-028.png)


The image above shows that the directory has been switched successfully.


Note:

If the "Cd" command is used without parameters, it will display the current directory on the screen.


---
## 4. "Date" Command

The "Date" is the command that is used to view and change the system's date information. For example, let's see the date information with the "date /t" command:


![](images/module-541-027.png)


The image above shows that the date information of the system has been successfully displayed on the screen.


---
## 5. "Echo" Command

The "Echo" is the command that is used to print to the screen. For example, let's print "BlueTeam" to the screen with the echo command:


![](images/module-541-026.png)


The image above shows that the printing to the screen has been successfully completed.


---
## 6. "Hostname" Command

The "Hostname" is the command that is used to see the hostname information of the system. For example, let's execute the hostname command:


![](images/module-541-025.png)


The image above shows that the hostname command has been successfully applied and the hostname of the system is displayed.


---
## 7. "Time" Command

The "Time" is the command that is used to see the system time. For example, let's see the system time with the command "time /t":


![](images/module-541-024.png)


The image above shows that the system clock has been successfully printed on the screen.


#### Network Commands


---
## 1. "Ipconfig" Command

The "Ipconfig" is the command that allows viewing information about network interfaces on the system via the command line. For example, let's see by executing the command:


![](images/module-541-023.png)


The image above shows that the information of the network interfaces in the system has been successfully displayed on the screen.


Note:

In order to get detailed information about all network interfaces, the "ipconfig" command should be used with the "/all" parameter.


---
## 2. "Netstat" Command

It is possible to view the current network connections and their statuses via the command line. For example, let's see the available network connections with the "netstat" command:


![](images/module-541-022.png)


The image above shows that the existing connections have been successfully displayed with the "netstat" command.


Note:

Since the output of the netstat command is too long, only the first part is displayed in the above image.


The explanations of the parameters applied in the command are as follows:


"-a" parameter : Displays all connections and listening ports.

"-n" parameter : Displays addresses and port numbers in numerical form.

"-o" parameter : Displays the owning process ID associated with each connection.


---
## 3. "Nslookup" Command

Devices communicate with each other through numerical values in the IT world. Therefore, values ​​that do not correspond to numerical values ​​need to find their numerical equivalents. For example, when trying to access the "letsdefend.io" domain, the IP address of the target DNS server must be known or learned. In this case, an intermediary should perform a domain name and IP address resolution and report the IP address of the DNS server of the desired domain. It is the Domain Name System (DNS) protocol that carries out this task. There are some tools and commands used for this. For example, let's find the DNS server IP address of the "letsdefend.io" address with the "nslookup" tool:


![](images/module-541-021.png)


The image above shows that the DNS Server IP addresses of the target have been found successfully.


---
## 4. "Ping" Command

It may be needed to test the network communication of two different devices within the same network. It is possible to find out whether the target is accessed with the "ping" command on the command line. Network packet(s) are sent to the destination and awaited for the response with the "ping" command. In this way, it can be tested whether there is network communication with the destination address.


Note:

As a security measure, the target system may be configured to not to respond to the "ping" command to prevent attackers from conducting network and host discovery. The examples below assume that this is not the case.


For example, let's test whether we have access to the "letsdefend.io" address with the "ping" command:


![](images/module-541-020.png)


The image above shows that 3 packets have been sent to "letsdefend.io" and a successful response has been received. In this case, it is seen that there is access to the target network.


Note:

"-n" parameter: Number of echo requests to send.


---
## 5. "Systeminfo" Command

The "Systeminfo" is the command that provides detailed information about the system. For example, let's see the results by executing the command:


![](images/module-541-019.png)


The image above shows that detailed information about the system has been successfully displayed on the screen.


Note :

Since the output of the "systeminfo" command is too long, only the first part is displayed in the image.


#### File Operations Commands

This section covers commands for operations performed on files.


---
## 1. "Type" Command

The "type" is the command that is used to print the file content to the screen. For example, let's print the contents of the file "file.txt":


![](images/module-541-018.png)


The image above shows that the content of the file "file.txt" has been successfully printed on the screen with the type command.


---
## 2. "Copy" Command

The "copy" is the command that is used in file copy operations. The first parameter in the "copy" command is the path of the file to be copied. The second parameter is the target path. For example, let's copy the file "file.txt" with a copy in the same directory:


![](images/module-541-017.png)


The image above shows that the file "file.txt" was successfully copied and a new file named "copyfile.txt" was created.


---
## 3. "Mkdir" Command

The "mkdir" is the command that is used to create a new directory. It stands for "make directory". For example, let's create a directory named "incident" with the mkdir command:


![](images/module-541-016.png)


The image above shows that the directory named "incident" has been successfully created using the mkdir command.


---
## 4. "Rename" Command

The "rename" is the command to rename files. For example, let's rename the file "file.txt" to "file2.txt":


![](images/module-541-015.png)


The image above shows that the file name has been successfully changed.


---
## 5. "Move" Command

The "move" is the command that is used to move files. For example, let's move the "file2.txt" file under the directory named "incident":


![](images/module-541-014.png)


The image above shows that the "incident" directory is empty before the file migration is carried out.


![](images/module-541-013.png)


And as seen in the image above the "file2.txt" file has been successfully moved with the "move" command.


---
## 6. "Tree" Command

The "tree" is the command that allows listing nested directories with a single command. For example, let's list the folders under the "C:\Users\LetsDefend" directory:


![](images/module-541-012.png)


The image above shows that the nested directories have been successfully listed with the "tree" command.


---
## 7. "Rmdir" Command

The "rmdir" is the command that is used to delete directories. For example, let's delete the directory named "incident":


![](images/module-541-011.png)


When "rmdir" command is run without parameters, directory deletion is not performed because the directory to be deleted must be empty in order for "rmdir" command to work without parameters. Therefore, it is necessary to use the command with a parameter. When the command is run, a warning will be prompted and if confirmed, the directory will be deleted.


![](images/module-541-010.png)


The image above shows that the directory deletion process has been successfully carried out with the "rmdir /S incident" command.


Note:

"/S" parameter: Removes all directories and files in the specified directory in addition to the directory itself. It is used to remove a directory tree.

We covered what the command line is, the importance of the command line in terms of security, and some of the basic commands in this part of the training. You can find other helpful commands and further detailed information on the Windows command line at the following addresses:


https://docs.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands

https://ss64.com/nt/


In the next part of the training, "Users and Groups" will be covered.


# Windows Users and Groups
---


#### About the Users and Groups

There are users and groups on the Windows operating system. The privileges and duties of users and groups on the system may differ. Attackers want to capture the most authorized user on the system. Therefore, the users and the groups they belong to are important from a security point of view.

Attackers targeting Windows operating systems want to know what user privileges they have when they are able to send commands to the operating system because what they can do with a lower user profile may be limited. The attacker will attempt to attack back to increase the user authority after he/she figures out that he/she has access to the system with a low user profile. On the defensive side, what the analysts should do is to monitor user activities and detect anything suspicious within a short period of time.


#### "Whoami" Command

"whoami" is the command that shows which user account accessing the system. For example, let's see the username by executing the command:


![](images/module-541-042.png)


As seen in the screenshot above the username information has been successfully displayed on the screen.


Note:

The format in the whoami command output is "domain\username". If the host that’s making this search is not included in the domain, then the hostname information is displayed instead of the domain.


#### User Management Commands

"net" is the command to manage users and groups. The "user" or "group" parameters after the "net" command indicate that a process will be executed on the users or groups.


---
## 1. "net user" command

"net user" is the command that displays the usernames within the system. For example, let's see the usernames in the system by executing the command:


![](images/module-541-041.png)


As seen in the image above, the names of the users on the system have been successfully displayed on the screen.

If detailed information is desired for a user in the system, a username should be given as a parameter to the "net user" command. For example, let's see the information of the user "LetsDefend":


![](images/module-541-040.png)


As seen in the image above, the information of the "LetsDefend" user has been successfully displayed on the screen.


---
## 2. "net accounts" command

"net accounts" command allows users to see the configurations related to password usage and logon restrictions on the system. For example, let's see the command by executing it:


![](images/module-541-039.png)


As seen in the image above, some configurations related to all of the users on the system have been successfully displayed on the screen.


---
## 3. "net localgroup" command

"net localgroup" is the command that allows us to perform operations related to groups on the system. If it is used with parameters, different operations can be executed on groups. When used without parameters, it only displays the list of groups on the system. For example, let's see the groups on the system by executing the command without parameters:


![](images/module-541-038.png)


As we can see in the image above, the command has been successfully executed and the list of groups on the system has been displayed on the screen.

If you want to see the information of a group in the system, the group name should be added as a parameter to the "net localgroup" command. For example, let's see the information for the "Administrators" group:


![](images/module-541-037.png)


As seen in the image above, the information about the "Administrators" group has been successfully displayed on the screen.


#### User and Group Management via Graphical User Interface (GUI)

Many of the operations that can be executed on the command line on Windows can also be done easily via the Graphical User Interface (GUI). It is possible to perform operations related to users and groups via the GUI. For example, let's access the program where we can see the list of users and groups:

Let's open the "Run" application with the "Windows + R" key combination and type the name of the application we want to run: "lusrmgr.msc"


![](images/module-541-036.png)


When the "Local Users and Groups" application, which is used for user and group management, is opened, the following window pops open:


![](images/module-541-035.png)


The list of the users in the system can be displayed here on this application window, by selecting "Users" on the left navigation panel:


![](images/module-541-034.png)


As seen in the image above, the user list in the system has been successfully displayed. New users can be added through the "Actions" tab on the right:


![](images/module-541-033.png)


It is also possible to see the list of groups on this application window, by selecting "Groups" on the left navigation panel:


![](images/module-541-032.png)


New groups can also be added on the "Actions" tab on the right portion of the menu.


![](images/module-541-031.png)


Detailed information can be obtained about each of the users and groups here on this application by simply double-clicking on the user/group name.


In this part of the training, we have covered the users and the groups on the Windows environment and their importance from the security aspects as well as their management via the command line and graphical user interface. In the next part of the training, the subject of "Permission Management" will be covered.


# Permissions Management on Windows
---

Permission management is one of the most important topics to ensure the overall operating system security. The system’s permissions management must be configured carefully. Each system has its own permissions management configuration. Windows has its own permissions management features as well. We will cover details about permissions management and how to manage permissions specific to Windows in this part of the training.


#### File and Folder Permissions

Each user has its own profile and permissions to prevent unauthorized access to files/folders. Normally, every file/folder gets its permissions from the parent folder in the Windows environment. This hierarchy continues up to the root directory of the hard drive. A user's ability to operate on a file is managed by the granted permissions.


---
## Viewing File permissions

File permissions operations can be performed via the Graphical User Interface (GUI) easily. For example, suppose we have a file named “file.txt” whose owner is the “LetsDefend” user. Let's right-click on the file and open the "properties" window and switch to the "security" tab:


![](images/module-541-059.png)


As seen in the image above, the file permissions have been successfully displayed. This “properties” window contains the list of users and groups and displays the permissions for the selected user/group. If the check mark indicating that the user is allowed for specific permissions types is grayed out, that means that this file inherits its permissions from another folder. If permissions are changed manually, then the checkmark will be in black color.


---
## Permissions Types

There are 6 different permissions types when managing file permissions: Full Control, Modify, Read&Execute, Read, Write, and Special permissions. The following table provides more information on the permissions types:


![](images/module-541-058.png)


(Image Source: microsoft.com)


---
## Changing file permissions

Changing the file permissions requires one to be the owner of that file. For example, let's see who owns the file “file.txt”.

Let’s right-click on the file and open the "properties" window, then click the "advanced" button in the "security" tab:


![](images/module-541-057.png)


The image above shows that the owner of the file is the "LetsDefend" user. Since we are logged into the system as the “LetsDefend” user, we can make changes on the permissions on this file. First, let's read the "file.txt" file content:


![](images/module-541-056.png)


As we can see in the image above, we are able to access the file successfully and read it. Let's remove the "Read" permissions of the "LetsDefend" user to prevent his/her access to this file. In the security tab of the file’s properties window, let's select the "LetsDefend" user and make changes to the file permissions with the "Edit" button:


![](images/module-541-055.png)


We put a checkmark for the reading abilities of this user under the “deny” column that will ensure that the files will not be accessed by the “LetsDefend” user. Let's try to read the "file.txt" after making the changes as in the image above:


![](images/module-541-054.png)


When we tried to open the file, we receive an error message indicating that we don't have permission to access the file.

Users without administrator privileges on the Windows environment are normally not able to access other directories that don’t belong to them. For example, let's login to the "user2" account and try to access the directory of the "user1" account:


![](images/module-541-053.png)


As we see in the image above, we receive an error message indicating that we don't have permission to access to this folder. When we click on the "Continue" button to access, it requires us to login with the administrator credentials:


![](images/module-541-052.png)


Even if the user logs in with the administrator credentials he/she may still not be able to access the file without the read permissions on the file. For example, let's disable all privileges for user "user2" by changing the "file.txt" permissions of the "LetsDefend" user:


![](images/module-541-051.png)


After editing the permissions as above, let's create a new file named "file2.txt" belonging to the "LetsDefend" user and leave all the permissions active for the "user2" user:


![](images/module-541-050.png)


Let's login to the system with the "user2" account and open the folder belonging to the "LetsDefend" user and try to read both files:


![](images/module-541-049.png)


As we can see in the image above, the file "file2.txt", to which the "user2" account has the access permissions, has been successfully accessed and read.


![](images/module-541-048.png)


The file "file.txt", which the user "user2" does not have permission to access, could not be accessed and read. From the security aspect of the file permissions management, the attacker would possibly try to get into the authorized users’ accounts to be able to gain the access to the target folder/file content. The SOC analyst should closely monitor the activities of users who have access to files containing critical information to be able to detect violations in a timely manner.


#### User Account Control (UAC)


---
## What is User Account Control (UAC)?

User Account Control (UAC) is a security feature in Windows operating systems to prevent unauthorized access. With this feature, certain changes and operations cannot be made without administrator permission. The error message for the administrator permission request in the example above is due to this feature. Although it increases the system security, this feature can be bypassed and violated by attackers from time to time. While it is not a good practice to rely only on this feature to ensure system security, it is also not a good practice not to use this feature. While performing security hardening of the system, "User Account Control" configurations should be applied carefully and correctly, like many other features.


---
## What is the difference among UAC levels in Windows?

We can access the UAC settings, see different levels, and make changes through the “Security and Maintenance” in the settings menu in the Windows operating system:


![](images/module-541-047.png)


UAC has 4 different levels:


1. Always notify


At this level, you are notified before applications and users make changes that require administrative permissions. This is the most secure setting and the most annoying.


![](images/module-541-046.png)


2. Notify me only when apps try to make changes to my computer (default)


This is the default level, and UAC notifies you only before programs make changes that require administrative permissions. This is less secure than the first setting because malicious programs can be created to simulate the keystrokes or mouse movements made by a user and change Windows settings.


![](images/module-541-045.png)


3. Notify me only when apps try to make changes to my computer (do not dim my desktop)


This level is identical to the previous setting except for the fact that, when a UAC prompt is shown, the desktop is not dimmed and other desktop apps can interfere with it. This level is even less secure as it makes it even easier for malicious programs to simulate keystrokes or mouse moves that interfere with the UAC prompt.


![](images/module-541-044.png)


4. Never notify me


At this level, UAC is turned off, and it doesn't offer any protection against unauthorized system changes. If you don't have a good security suite you are very likely to encounter security issues with your Windows device. With UAC turned off it is much easier for malicious programs to infect Windows and take control.


![](images/module-541-043.png)


(UAC Levels Source: https://www.digitalcitizen.life/uac-why-you-should-never-turn-it-off)


In this part of the training, the management of file and folder permissions on Windows, permission types, the User Account Control (UAC) feature, and the importance of permission management in terms of security are covered. We will continue with “Process Management” in the next chapter of our training.


# Windows Process Management
---


#### What is Process?

A process is a program under execution in an active program. Processes are the units of commands/programs running on the operating system. Mainly the processes are examined during the live Windows host review. Examination and analysis of memory essentially actually mean the analysis of processes. Each process has its own identification number in the Windows environment which is called "Process ID" (PID) and they are logged in each process operation.


#### Process Tree

Running a program is a process. From this process, another process can be created. There is a parent-child relationship between the two processes.


Process:

A process is a program under execution in an active program.


Parent Process:

In computing, a parent process is a process that has created one or more child processes.


Child Process:

A child process in computing is a process created by another process (the parent process).
A parent process may have multiple child processes, but a child process only one parent process.


Sources:


https://www.geeksforgeeks.org/difference-between-process-parent-process-and-child-process


https://en.wikipedia.org/wiki/Child_process


https://en.wikipedia.org/wiki/Parent_process


The hierarchical representation of parent processes and child processes is called the "Process Tree". There are some useful tools available for viewing the Process Tree. "Process Hacker" is one of the many of them. Process hacker is a free and open source tool. With this tool, all processes running in the Windows operating system can be monitored in real-time. The "Process Hacker" tool can be downloaded from:


Process Hacker:

https://processhacker.sourceforge.io


For example, let's see the "process tree" with the help of Process Hacker:


![](images/module-541-071.png)


As seen in the image above, The "Process Hacker" tool displays the processes in Windows in hierarchical order.


![](images/module-541-070.png)


As seen in the image above, "explorer.exe" is the parent process with the following 3 child processes:


Tvnserver.exe

ProcessHacker.exe

SnippingTool.exe


Although all of these processes are totally different processes, there is a parent-child relationship between all these. In this window, it is clearly seen that there are processes with or without child processes and even some with no child processes.


#### Windows Legitimate Processes

There are many Windows native processes with different tasks. Let’s see some of the important processes from a security point of view due to their current authorizations, and the user and system information they contain.


---
## wininit.exe

The “wininit.exe” process is known as the “Windows Initialization Process”. It is responsible for starting the Service Control Manager (services.exe), Local Security Authority process (lsass.exe), and Local Session Manager (lsm.exe). It is located under the “C:\Windows\System32” folder. It is created during system boot. It is the process that works with the privileges of the most authorized user (NT AUTHORITY\SYSTEM) on the system.


![](images/module-541-069.png)


---
## services.exe

The “services.exe” is the process responsible for starting and stopping services. “Svchost.exe”, “dllhost.exe”, “taskhost.exe”, and “spoolsv.exe” are child processes of the “Services.exe” process. It is located under the “C:\Windows\System32” folder. It is the process that works with the privileges of the most authorized user (NT AUTHORITY\SYSTEM) on the system. There should only be 1 "services.exe" process at a time in the process tree under normal conditions. If there are multiple "services.exe" processes or if there is a process with a similar name, it should be investigated further as it may be a process that belongs to a malicious activity.


![](images/module-541-068.png)


Note:

We will cover the “services on Windows” topic later in the training.


---
## svchost.exe

“Svchost.exe” is a generic host process name for services that run from dynamic-link libraries. Because DLL files are non-executable files, they are run with svchost for triggering the services of the operating system. “svchost.exe” is responsible for the usage and management of multi-dll services for the optimization of system sources. All DLL-based services share the same svchost process. Every svchost process occurs with executing unique services. It's parent process is “services.exe”. And "Services.exe" is the child process of "wininit.exe".


![](images/module-541-067.png)


(Source: https://alparslanakyildiz.medium.com/fundamental-windows-processes-6341696cf4f0)

“Svchost.exe” is located under the “C:\Windows\System32” folder. This is the process running on the system with “NT AUTHORITY\NETWORK SERVICE” or NT AUTHORITY\SYSTEM” privileges.


---
## lsass.exe

The “lsass.exe” (Local Security Authority Subsystem Service) is the process responsible for critical security operations such as confirming or rejecting users' passwords during login in the Windows operating system. In addition, this process works actively during the password changes of users. This process is critically important as it contains the user passwords in the system. The attacker gaining access to the system can obtain the user's password by leveraging this process. There is a free tool called “mimikatz” developed by “Benjamin Delpy” and users' passwords can be obtained from the "lsass.exe" process with the help of the “Mimikatz” tool. It can be accessed at the following address:


Mimikatz:

https://blog.gentilkiwi.com/mimikatz


“lsass.exe” is located under the “C:\Windows\System32” folder. It is the process that works with the privileges of the most authorized user (NT AUTHORITY\SYSTEM) on the system.


---
## winlogon.exe

The “Winlogon.exe” is the process that performs the login and logout operations of the users in the Windows operating system. It is the process that works with the privileges of the most authorized user (NT AUTHORITY\SYSTEM) on the system. “Winlogon.exe” is located under the “C:\Windows\System32” folder.


![](images/module-541-066.png)


---
## explorer.exe

The “Explorer.exe” process is the parent process of almost every process that has a graphical user interface (GUI) in the Windows operating system and opens as a window. For example, this process kicks in when Windows explorer is started. Under normal circumstances, one "explorer.exe" process is expected. “Explorer.exe” is located under the “C:\Windows\” folder. This process runs with the privileges of the user who is currently logged in to the system.


![](images/module-541-065.png)


#### Task Manager

“Task Manager" is the application that enables to see and manage the processes on Windows operating system. The processes can be viewed and terminated with the help of the “Task Manager”. It has a graphical user interface (GUI) as it is seen in the image below:


![](images/module-541-064.png)


As we can see in the screenshot, a window where you can get information about the status of the running processes has been opened. The "processes" tab of the task manager application provides limited and general information about processes. Detailed information about the processes can be viewed under the "details" tab.


![](images/module-541-063.png)


As seen in the image above, the "details" tab provides more detailed information about the processes.


#### Process Operations Commands

Windows process operations are generally performed via the Graphical User Interface (GUI). In some exceptional cases, we may need to perform process operations via the command line. Let’s see some of the important commands that we may need to use for various tasks:


---
## Tasklist command

The "Tasklist" command allows us to see the list of processes running on the system. For example, let's see the processes by executing the command:


![](images/module-541-062.png)


As seen in the screenshot above, the "Tasklist" command helps us display the information of the running processes on the system.


Note:

Only the first part is displayed in the above screenshot as the information on the running processes on the system is too long to display.


---
## taskkill command

The "Taskkill" is the command used to terminate the processes running in the system. In order to execute this command, the “PID (Process ID)” value of the process to be terminated must be known. The PID value is a numerical identification value given to the processes by the system in order to distinguish the processes from each other. For example, let's see the PID value of the "osk.exe (screen keyboard)" process we want to terminate:


![](images/module-541-061.png)


As seen in the image above, the PID value of the "osk.exe" process is seen as "2812".


Note:

The Pipe(|) sign allows you to give the output of one command as an input to another command. The “findstr” command (string search) is the command used in searches.

Let's give the PID value as a parameter to the "taskkill" command and end the process:


![](images/module-541-060.png)


As we can see in the screenshot above, the process named “osk.exe” with a PID value of 2812 was successfully terminated with the “taskkill /PID 2812” command.


We have covered the terms process, child process, parent process, and the concept of the process tree as well as some important processes running on Windows, the management of Windows processes through the graphical interface, the management of Windows processes through the command line, and the Windows processes in terms of security in this part of our training. The next part of the training will be about “Windows Services”.


# Windows Services
---


#### What are Services?

Services are programs that have their own processes running in the background on Windows. Services can run without interacting with the user and needing to open a window on the screen. Each service has its own reason for running. As the system has its own services, there may also be services belonging to the programs installed later in the system. Services running on Windows are important from the security aspect. Attackers can gather information about the system through running services or use services to infiltrate the system. If there is an incident or suspicious activity, the SOC analysts should monitor the processes of all services, including the services added to the system through the event logs to be able to detect any suspicious activities. A newly created service with a potentially suspicious name may indicate an attacker's activity.

In this part of the training, we will cover the Windows services.


Note:

Event logs will be explained in the following parts of the training.


#### Managing Windows Services with a Graphical User Interface (GUI)

It is possible to view and manage Windows services via the graphical user interface (GUI). For example, let's see the running services:

Let's open the "Run" application with the "Windows + R" key combination and type the application name we want to run: "services.msc"


![](images/module-541-081.png)


![](images/module-541-080.png)


As seen in the image above, the "services" application, which we can manage Windows services, has been opened successfully. With this application, you can have detailed information about the services. The status of the services can be seen and the services can be started and stopped. For example, let's open the "properties" window of the Windows update service:


![](images/module-541-079.png)


We can see different details about the services through the “Services” application. For example, the "Path to executable" section contains the command that will run after the service is activated. This command may have essential hints about the attacker. It is one of the most important components where we can check to understand what the attacker wants to do with the service.

The service can be started or stopped through this window. We don’t have to open this window to start or stop the service. Services can be managed without opening this window. For example, let's stop the "Windows update" service from the main window and run it again:


![](images/module-541-078.png)


![](images/module-541-077.png)


As seen in the images above, Windows services are easily manageable via the Graphical User Interface (GUI).


#### Managing Windows Services with Command Line

It is possible to manage Windows services from the command line. The "sc" command is used for this.


---
## Display all running services

We can display all running services on the command line by applying the "sc query" command. For example, let's see the running services by executing the command:


![](images/module-541-076.png)


The image above shows that all the running services have been successfully displayed.


Note:

Since the output of the command is too long, only the first part is visible in the image.


---
## View all services

We can display all services available in the system by applying the “sc query type=service state=all” command. For example, let's see by executing the command:


![](images/module-541-075.png)


The image above shows that all the running and not running services at the moment have been successfully displayed.


Note:

Since the output of the command is too long, only the first part is visible in the image.


---
## Get information about the service

We may need to request information about only one single service because it may be hard to view all services in a single window. In this case, the service name should be given as a parameter to the "sc query" command. For example, let's execute the "sc query wuauserv" command to get information about the Windows update service:


![](images/module-541-074.png)


As seen in the image above, the information on the Windows update service has been successfully displayed.


---
## Starting and Stopping the Service

We can start/stop services using the command line. For example, let's run the “Windows Update Service” that was not running in the previous example. We need to apply the "sc start wuauserv" command for this:


![](images/module-541-073.png)


As seen in the image above, the Windows update service has been successfully started. We can stop the service by using the “sc stop wuauserv” command.


![](images/module-541-072.png)


The image above shows that the service has been stopped successfully. The most important thing we should pay attention here is that the command line must be opened with administrator privileges before executing the service stop command. If the command line is not opened with administrator privileges, the service stop command will not work and will result in an authorization error.


In this part of the training, we covered what services are in Windows, their importance in terms of security as well as how they are managed via the graphical user interface and the command line. The next part of the tutorial will cover “Scheduled Tasks”


# Task Scheduler Windows
---


#### What is a scheduled task?

A scheduled task is the execution of certain operations on the system at certain time intervals or at certain times. For example, we may need to check the system information at certain time intervals. Scheduled tasks implement these types of tasks in the Windows operating system. Once an attacker gains access to the Windows system, he/she can utilize the scheduled tasks to ensure persistence by making the system send connection requests to his/her own system in order not to lose access to the system. This requires adding a new task to the scheduled tasks. When detecting threats, the SOC analyst should monitor the scheduled tasks closely to be able to detect suspicious scheduled tasks.


#### Managing Scheduled Tasks with the GUI

It is possible to view and manage scheduled tasks via the graphical user interface (GUI). For example, let's see the scheduled tasks by following the steps below:

Let's open the "Run" application with the "Windows + R" key combination and type the application name we want to run: "taskschd.msc"


![](images/module-541-095.png)


![](images/module-541-094.png)


The window on the above screenshot will open when the “Task scheduler” program is run. Let's click on the "Task Scheduler Library" on the navigation panel on the left:


![](images/module-541-093.png)


The screenshot above shows that the list of scheduled tasks in the system and the details of each scheduled task have been successfully displayed.


---
## Creating a new scheduled task

It is possible to create a new scheduled task with the task scheduler application. Click on the "Create Task" button on the navigation panel on the right to create a new scheduled task:


![](images/module-541-092.png)


After filling in the name and description of the task in the window that opens, go to the "Actions" tab and add the action that the scheduled task will do:


![](images/module-541-091.png)


If there is no "action" in this section adding a task cannot be completed. Let's add a new action with the "New" button.


![](images/module-541-090.png)


Let's type the path of the executable file belonging to the command line in the "Program/script" section of the window to ensure that the command line opens when the scheduled task runs.


![](images/module-541-089.png)


As seen in the screenshot above, the process has been completed successfully and a new scheduled task was added. To run the scheduled task, we can right click and select “Run”:


![](images/module-541-088.png)


As seen in the option to run the task above, many operations such as running, stopping, making changes to the task and deleting the task can be performed on scheduled tasks on this program. The menu on the right navigation panel contains the options for operations on this program which has a very user friendly interface.


#### Managing Scheduled Tasks with Command Line

It is possible to manage scheduled tasks via command line. For this, the "schtasks" command is used.


---
## View scheduled tasks

When the "schtasks" command is used without parameters, it will show all scheduled tasks. For example, let's see it by executing the command:


![](images/module-541-087.png)


As seen in the screenshot above, the scheduled task and all other scheduled tasks that we added via the graphical interface in the previous example were successfully displayed on the screen.


Note:

Since the output of the command is too long, only the first part is visible in the image.


---
## Getting information about the scheduled task

We can get information about specific scheduled tasks when the "schtasks" command is used with parameters. For example, let's see the information of the scheduled task we added with the command "schtasks /Query /TN TrainingTask":


![](images/module-541-086.png)


As seen in the screenshot above, only the information of the specific scheduled task is displayed on the screen. The “/TN” is the parameter that belongs to the specific task.


---
## Enable the Scheduled Task

Disabled scheduled tasks can be enabled with the "schtasks" command. For example, let's enable the task named "TrainingTask" with the command "schtasks /Change /ENABLE /TN TrainingTask":


![](images/module-541-085.png)


The screenshot above shows that the scheduled task that was disabled before has been successfully enabled (Status: Ready). The “/Change /Enable” parameters in the applied command are used to change the status of the task.


---
## Running the scheduled task via command line

Scheduled tasks can be run with the "schtasks" command. For example, let's run the scheduled task named "TrainingTask" with the command "schtasks /Run /TN TrainingTask":


![](images/module-541-084.png)


The above screenshot shows that the scheduled task has been run successfully. The “/Run” parameter in the command indicates that the scheduled task is set to execute on “run” .


---
## Terminating the scheduled task via the command line

Scheduled tasks can be terminated with the "schtasks" command. For example, let's terminate the scheduled task named "TrainingTask" with the command "schtasks /End /TN TrainingTask":


![](images/module-541-083.png)


As you can see in the screenshot above, the scheduled task has been successfully terminated. The “/End” parameter in the command indicates that the termination process will be applied on the scheduled task.


---
## Deleting scheduled task via command line

Scheduled tasks can be deleted with the "schtasks" command. For example, let's delete the scheduled task named "TrainingTask" with the command "schtasks /Delete /TN TrainingTask":


![](images/module-541-082.png)


Screenshot above shows that the scheduled task has been deleted successfully. Before deleting the scheduled task on deletion, the user is prompted as a warning to confirm the deletion. If the user confirms the action, the scheduled task is deleted. The “/Delete” parameter in the command indicates that the deletion will be applied on the scheduled task.


In this part of the training, we have covered the scheduled tasks in Windows, their structure, importance in terms of security and how they are managed via the graphical user interface as well as the command line. The next part of the tutorial will cover the “Windows Registry” topic.


# Windows Registry
---


#### What is Windows Registry?

Windows Registry is a hierarchical database that contains the operating system and system configurations related to the programs installed in the system. It keeps the information and settings of programs and hardware in this database. For example, when a program is installed on Windows, the program may choose to keep the expiry date of its license in the Windows Registry.


Windows Registry is an important component in Windows for attackers. The registry contains a lot of information about the Windows operating system. For example, information about programs that were installed on the system and uninstalled later may still remain in the registry. The information that the attackers want to obtain through the system is usually the information necessary for the continuation of the attack. For example, when the attackers seize the user accounts with limited privileges, they will probably keep hunting for those with higher privileges by collecting information about other users in the system.


The Registry contains important configurations and information about the system, as well as information about other programs installed on the system. Attackers may also want to add their own entries to the registry to be able to ensure persistence in the system. The SOC analyst should monitor suspicious changes to the registry to be able to detect any suspicious activities and behaviors of the attacker.


#### Accessing the Registry

A separate software should be used to access the registry files as they are not in a regular text-based format. "Registry Editor" that comes installed in Windows helps perform operations on the registry. For example, let's open the program called "Registry Editor":


![](images/module-541-102.png)


![](images/module-541-101.png)


As seen on the screenshot above, "Registry Editor" has a hierarchical navigation panel on the left. All entries in the registry are located under this structure.


#### Registry Structure

Windows registry entries are located at “%SystemRoot%\System32\Config”.


The registry contains two essential elements: “keys” and “values”. Registry keys are container objects similar to folders. Registry values ​​are non-container objects similar to files. Keys may contain values ​​and subkeys.


E.g. HKEY_LOCAL_MACHINE\Software\Microsoft\Windows refers to the subkey "Windows" of the subkey "Microsoft" of the subkey "Software" of the HKEY_LOCAL_MACHINE root key.


There are seven predefined root keys :


HKEY_LOCAL_MACHINE or HKLM

HKEY_CURRENT_CONFIG or HKCC

HKEY_CLASSES_ROOT or HKCR

HKEY_CURRENT_USER or HKCU

HKEY_USERS or HKU

HKEY_PERFORMANCE_DATA (only in Windows NT, but invisible in the Windows Registry Editor)

HKEY_DYN_DATA (only in Windows 9x, and visible in the Windows Registry Editor)


(Source: Wikipedia)


---
## HKEY_LOCAL_MACHINE or HKLM

It is the section where computer-specific hardware and software configuration information is kept. Settings applicable to each logged-in user are maintained in this section.

There are some important subkeys below this key:


![](images/module-541-100.png)


HARDWARE

This section contains information about the hardware devices connected to the system.


SAM

This section contains the encrypted versions of the passwords of the users.


SECURITY

It is the section that contains the security policies in the system.


SOFTWARE

This section contains the configurations of the operating system services as well as the programs installed in the system.


SYSTEM

It is the section where the configuration information of the system is kept.


---
## HKEY_CURRENT_CONFIG or HKCC

It is the section that keeps the hardware configurations during the operation of the system.


---
## HKEY_CLASSES_ROOT or HKCR

It contains software settings, shortcuts, and all other user interface-related information. If this partition is deleted, none of the files will open, even if Windows is running.


---
## HKEY_CURRENT_USER or HKCU

This is the section where the configurations of the logged-in user are kept.


---
## HKEY_USERS or HKU

It is the section where the configurations of all users registered to the system are kept.


#### Reg extension files

Files with the “Reg” extensions are the file format saved when exporting the registry files. The structure of the “Reg” extension which is a text-based file type, is as follows:


![](images/module-541-099.png)


For example, let's export the “Computer Name” as a “reg” extension file type through the registry and open and read it with the notepad:


![](images/module-541-098.png)


As seen in the screenshot above, the subkey with the “Computer Name” was found, exported, and saved to the file.


![](images/module-541-097.png)


When we accessed the saved file, the computer name in the registry was read successfully.


#### Registry Operations on the Command Line

Many operations that can be executed with the registry editor program can also be executed via the command line. Reading registry keys and values, writing values ​​to the registry, and exporting and importing keys are some of the operations that can be executed via the command line. For example, let's read the computer name we saved in the file in the previous practice from the registry using the command line:


![](images/module-541-096.png)


As seen in the screenshot above, the computer name was successfully read from the registry with the command "reg query HKEY_LOCAL_MACHINE\SYSTEM\ControlSet001\Control\ComputerName\ComputerName". There is more information at the following link on the other operations on the registry via the command line:


Reg Command:

https://ss64.com/nt/reg.html


We have covered the Windows registry, its structure, how it is accessed, what the "reg" extension files are, and the importance of the Windows registry in terms of security in this part of the training. We will cover “Windows Firewall” in the next part of our training.


# Windows Firewall
---


#### What is Windows Firewall?

Windows Firewall is a security tool that allows blocking or allowing incoming network packets to the host machine and outgoing network packets from the host machine within the framework of certain rules. This will easily block the malicious connections with rules created on the Windows firewall. At the same time, destinations that are verified as secure connections can be added to the allowed network connections through new rules.


Windows firewall is one of the most basic protection methods used to prevent attackers from accessing the system. Windows firewall offers an effective defense against threats that may be coming from outside of our network with the rules added to it. Because attackers know the Windows firewall's ability to block network connections, they often focus on disabling the firewall or try to add their own rules among the firewall rules to bypass the firewall and achieve command and control server communication. They continue the attack by sending commands to the target system from the command and control servers. Attackers often use this method to ensure persistence in the system. While detecting threats, SOC analysts should monitor the firewall rules closely to detect whether any new firewall rules have been added as a result of an attack. They should also make sure that the firewall is not disabled.


#### What is Firewall Rule?

Firewall Rule:

A rule in Windows Defender Firewall that contains a set of conditions used to determine whether a network packet is allowed to pass through the firewall.


(Source: microsoft.com)


---
## Inbound And Outbound Rules

An inbound rule filters traffic that passes from a network to a local computer based on the rules’ parameters. For outbound rules, traffic sent from local computers to the network should be filtered according to the filtering rules.


(Source: nstec.com)


#### Firewall Rules Management with the Graphical User Interface (GUI)

Windows firewall application can be used to manage Windows firewall rules. Rule management can be done easily via the graphical user interface. For example, let's open the Windows firewall application:


![](images/module-541-117.png)


![](images/module-541-116.png)


When the Windows firewall is opened for the first time, a window like the one above appears. We can see the inbound and outbound rules separately from the left-hand menu in this window:


![](images/module-541-115.png)


As seen in the screenshot above, the details about the rules written to manage the inbound traffic have been displayed successfully.


![](images/module-541-114.png)


As seen in the screenshot above, the details about the rules written to manage the outgoing traffic have been displayed successfully.


---
## Creating a new firewall rule

Creating a new rule on the Windows Firewall application is quite easy. For this, the “New Rule” option in the right-hand section of the application is used. For example, let's add a rule that blocks all incoming packets on port "TCP 4444" as an inbound traffic rule. First of all, you should go to the "Inbound Rules" section from the menu on the left, then apply the steps in order with the "New Rule" button:


![](images/module-541-113.png)


After clicking on the “New Rule” option, the necessary configuration is done respectively.


![](images/module-541-112.png)


In this section, the type of rule should be defined as "Port".


![](images/module-541-111.png)


In this section, let's mark the "TCP" option and write the port information as "4444".


![](images/module-541-110.png)


This section continues by selecting the "Block the connection" option.


![](images/module-541-109.png)


In this section, we need to verify the profiles to which the rule will be applied. Let's continue with all selected.


![](images/module-541-108.png)


In this section, the name of the rule must be entered, let's name the rule as "TCP Port 4444 Block" and continue.


![](images/module-541-107.png)


As seen in the screenshot above, the firewall rule has been added successfully. The rule is enabled when it was created and it may be disabled from the lower right section of the application window if needed.


![](images/module-541-106.png)


#### Firewall Rules Management with Command Line

Management of Windows firewall rules can also be done via the command line. For this, the "netsh" command is used. For example, let's list all firewall rules with the command "netsh advfirewall firewall show rule name=all":


![](images/module-541-105.png)


As can be seen in the image above, the details of all Windows firewall rules have been successfully printed on the screen. The firewall rule that we have added before appears at the very beginning.


Note:

Since the output of the command is long, only the first part is visible in the image.


---
## Displaying the information of the firewall rule

In order to limit the output when the command outputs are long, commands that produce shorter outputs can be applied in the operations performed via the command line. For example, instead of printing all the rules on the screen in the previous example, it is possible to see only the information of the named rule. The command to be applied for this is as follows: “netsh advfirewall firewall show rule name=”TCP Port 4444 Block””


Let's see the information about the Windows firewall rule we created earlier by applying this command:


![](images/module-541-104.png)


As seen in the image above, information about the firewall rule has been successfully printed on the screen.


---
## Deleting a firewall rule

It is possible to delete the firewall rule via the command line. For example, let's delete the rule we created from the graphical interface via the command line with the command "netsh advfirewall firewall delete rule name="TCP Port 4444 Block":


![](images/module-541-103.png)


As seen in the image above, the firewall rule has been successfully deleted.


Note: When deleting the firewall rule on the command line, the command line must be run with administrator rights, otherwise the command will not work.


Many different changes can be applied to firewall rules via the command line. For example, disable/enable the firewall rule, add a new firewall rule, or list only inbound/outbound firewall rules. For these operations, the parameters applied in the command must be changed. The address below can be used to get more detailed information about the "netsh" command and its usage.


Netsh Command:

https://ss64.com/nt/netsh.html


In this part of the training, what Windows firewall is, its structure, firewall rules management via graphical interface, Windows firewall rules management via command line and its importance in terms of security are mentioned. In the next part of the training, the subject of “Event Logs” is explained.


# Event Logs
---


#### What are Event Logs?

Event Logs are logs collected through the Windows operating system. There are various types of logs in these logs. Application logs, security logs and system logs can be given as examples. Event logs are a very important resource to understand whether many processes on the system have taken place and to have a grasp of the details. SOC analysts often make use of event logs when detecting the presence and activity of threats on the system. For example, some event logs are as follows:


Powershell activities

Deleting event logs

Starting and stopping services

Creating a new scheduled task

RDP activity

Changing user privileges

Failed login activities


These actions are among the most basic actions seen in any cyber attack. Therefore, event log analysis is really important to find the root cause of the cyber attack.


#### Event Logs Structure

The number of components of the Windows operating system is quite large. Therefore, the event logs are also in large numbers. All these records are kept in a certain order. Each record type has an "Event ID" value to distinguish it from each other. During the log analysis, filtering can be done according to the "Event ID" value in order to work with fewer logs and to work on a simpler output.


In Windows systems, there are three main event log titles as "Application", "System" and "Security".


![](images/module-541-126.png)


---
## Application

It provides log records related to the applications in the system. For example, you can find errors received by an antivirus application running on the system.


---
## System

It is the area where the logs created by the basic components of the operating system are located. For example, logs for a driver loads and unloads operations can be found here.


---
## Security

Records regarding authentication and security are kept here.


#### Viewing Event Logs with Event Viewer

Using the graphical user interface (GUI) while working on event logs can provide great convenience. The "Event Viewer" program is used to view event logs from the graphical user interface on Windows. For example, let's open the "Event Viewer" program:


Let's open the "Run" application with the "Windows + R" key combination and write the application name we want to run: "eventvwr"


![](images/module-541-125.png)


![](images/module-541-124.png)


When the "Event Viewer" program is opened, a window like the one above appears.


![](images/module-541-123.png)


In this window, the log type in the desired category can be selected from the left section and the analysis can be performed. For example, let's examine the logs of failed logins:


![](images/module-541-122.png)


For successful and unsuccessful login logs, the "Security" section should be opened under the "Windows Logs" tab. As seen in the image above, a failed login log has been recorded in the event logs. The "Event ID" value for unsuccessful login attempts is "4625". It is not easy to keep in mind the Event ID values ​​of all logs. Therefore, an Event ID list that can be viewed if needed will be useful. As an example, a list such as the following address can be used:


Event ID List:

https://andreafortuna.org/2019/06/12/windows-security-event-logs-my-own-cheatsheet/


---
## Filtering Event Logs

Since the number of event logs recorded on the system can be very large, it will be easier to examine by filtering. For example, with the "Filter Current Log" option on the right, let's see only the logs of failed login attempts:


![](images/module-541-121.png)


![](images/module-541-120.png)


"4625" Event ID value is written in the place seen in the image above.


![](images/module-541-119.png)


As seen in the image above, only logs with Event ID value of "4625" are displayed.


#### Viewing Event Logs via Command Line

Event log analyzes can also be done via the command line. It is the "wevtutil" command that allows to examine event logs via the command line. For example, let's examine the event logs with the Event ID value of "4625":


Note:

When performing event log inspections on the command line, the command line must be run with administrator rights, otherwise it will give an authorization error.


![](images/module-541-118.png)


Note:

Since the output of the command is long, only the first part is visible in the image.


As seen in the image above, a log with Event ID value of "4625" was successfully printed on the screen. The command used in this process is as follows:


Command:

```shell
wevtutil query-events Security /rd:true /count:1 /format:text /q:"Event[System[(EventID=4625)]]"
```


The explanations of the parameters applied in the command are as follows:


"query-events" parameter : Query events from a log or log file.

"/rd" parameter : Reverse direction.

"/count" parameter : Log count.

"/format" parameter : Output format.

"/q" parameter : XPathQuery.


Many other operations can be performed on event logs using "Wevtutil". For example, event logs can be deleted via the command line. For more detailed information, you can visit the following address:


Wevtutil:

https://ss64.com/nt/wevtutil.html


In this part of the training, it is mentioned what Event Logs are, their structure, how they are examined through the graphical user interface, how they are examined via the command line, how to filter the logs and their importance in terms of security. The next part of the tutorial covers the topic of "Windows Management Instrumentation (WMI)".


# Windows Management Instrumentation (WMI)
---


#### What is Windows Management Instrumentation (WMI)?

Windows Management Instrumentation (WMI) is a feature used to access components of the Windows operating system. WMI allows local and remote access. That's why it's one of the Windows features that attackers often use. Attackers can use WMI for reconnaissance as well as for "Lateral Movement" purposes.


Lateral Movement:

It is called the attackers' movement by gaining access on other machines in the same network after obtaining the first access on the target system.


WMI is often preferred by attackers because it is readily available on the Windows operating system and has wide usage features. For example, attackers could remotely run executable files this way.


#### Using WMI

When obtaining information on the system using WMI, the "wmic" command on the command line is used. For example, let's see the information about the operating system using WMI:


![](images/module-541-128.png)


As can be seen in the image above, information about the operating system has been successfully printed on the screen using WMI with the "wmic os list brief" command.

As another example, let's see the names of the users in the system with WMI:


![](images/module-541-127.png)


As can be seen in the image above, the names of the users in the system were successfully printed on the screen using WMI with the "wmic useraccount get name" command.


The number of operations that can be done with WMI is quite large. For detailed information, you can use the following address:


WMIC:

https://ss64.com/nt/wmic.html


In this part of the training, what the "Windows Management Instrumentation (WMI)" feature is, its importance in terms of security and its use are mentioned.


# Windows Fundamentals Quiz
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/windows-fundamentals-quiz"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


