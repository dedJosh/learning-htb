<!-- htb-academy-module: 531 -->

# Introduction to DFIR on Linux
---

The Linux operating system is widely used by organizations and individuals all over the world. Powerful, flexible, and open source, Linux is an ideal choice for many applications, making it an ideal platform for digital forensics. Digital forensics involves the collection, preservation, analysis, and reporting of digital evidence in the aftermath of cybercrime and security breaches. To solve crimes, close security gaps and prevent future breaches, this process is essential. With this in mind, this module aims to provide students with the skills to effectively conduct forensic investigations.


![](images/module-531-001.png)


This module is designed to give students thorough knowledge and practical skills in conducting forensic analysis on the Linux operating system, covering basic topics including Linux live response techniques, Linux file systems, Linux file system analysis, and obtaining digital evidence from configuration and system files in Linux.

After completing this module, students will be capable of thoroughly analyzing security incidents on Linux systems, properly collecting and preserving evidence, and uncovering the truth behind complex incidents. This module is a valuable resource for security professionals, system administrators, and forensic specialists, providing them with the ability to work effectively in a Linux environment and enhancing their career opportunities in this field.

The next part of the module will cover `Linux Live Response` .


# Linux Live Response
---

Linux Live Response is a procedure for gathering forensic information on a computer with a Linux OS after a security incident. This process focuses on collecting and analyzing temporary data that may be lost, particularly in the event of a power failure. This data can be used to determine a system's condition when a failure occurs.

In Linux systems, "volatile data" refers to data that is lost when the computer's power supply is interrupted, which reflects the state of the system at the time of operation and is found in memory (RAM), CPU registers, network connections, and other temporary storage. Volatile data is of great importance in forensic investigations because it can contain information about the activities of the end-user on the system, process information, network connections, and other important information stored in memory.

`Note:` As volatile data can be in a constant state of flux, it is useful to review it quickly to understand what is happening in the system as soon as the event is noticed.

In the following, you will find information about volatile data on Linux systems:


---
## Running Processes

Running processes on the system provide vital details about active applications and services in the system. The 'ps' command lists all the processes that are running and shows details such as process IDs (PIDs), users, CPU usage, and memory usage. The 'top' command is a real-time system monitoring tool that shows the usage of system resources as well as processes, helping to identify processes that are slowing down the system or performing suspicious activities. For example, you can detect a ransomware process that performs encryption by observing high resource usage.


#### The “ps” command

By default, the 'ps' command only displays the processes of the current terminal session.

The user can customize the output using various parameters, but when used as such it provides limited information.

The output typically includes only the process ID (PID), terminal ID (TTY), run time (TIME), and command name (CMD).


#### The “ps aux” command

The "ps aux" command shows all processes running on the system, regardless of whether they are user, terminal sessions, or background processes.

Output includes the username (USER), process ID (PID), CPU and memory usage (%CPU, %MEM), virtual memory size (VSZ), physical memory size (RSS), terminal ID (TTY), process status (STAT), start time (START), total CPU usage time (TIME), and command name (COMMAND).


![](images/module-531-004.png)


In addition, third-party tools such as “htop” can be used for more advanced process monitoring.


---
## System Time

When creating a timeline of events, the current system time and time zone are critical. The 'date' command will display the system time and the time zone that is set. You can use this command to compare log entries with time stamps and to determine the order in which the events took place. On Linux systems, you can use the ' `date` ' command to find out the current system time and the ' `timedatectl` ' command to find out the time zone.


![](images/module-531-003.png)


---
## Logged on users

The users logged onto the system, and their logon times are important for monitoring user activity. Details of logged-on users, logon times, and logged-on terminals can be obtained using the 'who', 'w', and 'last' commands. These commands help to detect unauthorized access by showing who has accessed the system and when they accessed the system.


#### “who” command

It displays a list of users logged on to the system, providing basic information such as username, name of the terminal (TTY) from which the user is logged on, and the date and time of logon.


![](images/module-531-002.png)


This section introduced commands for gathering information about a live Linux system. The next section is called `Linux Live Response - 2`, which will continue from where we left off.


# Linux Live Response - 2
---

## Open Files and Network Connections

The files and network connections open on the system provide details of active data flows and application interactions. The 'lsof' command can list open files, and show which process is accessing those files, file type, and file identifiers.

The 'netstat' command shows active network connections, listening ports, and network protocols. This information can be useful for the analysis of suspicious file access or network traffic.


#### The “lsof” Command (List Open Files)

On Linux and UNIX systems, the “lsof” command lists open files and the processes using those files. It provides details such as file names, process IDs (PIDs), user names, file types, device numbers, and file locations. "lsof is a very versatile command and has a wide range of uses for understanding what is going on in the system. Here are a few examples of how to use "lsof" to find open files:

If you want to find open files for a file or directory, you can enter the file or directory path as a parameter to lsof:

```txt
lsof /path/to/file_or_directory
```

```txt
lsof /tmp/.test.txt.swp
```


![](images/module-531-005.png)


To list the files opened by a particular process, use the "-p" parameter. Enter the process's PID value as the parameter:

```txt
ps aux | grep nginx
```

```txt
lsof -p 980
```


![](images/module-531-006.png)


To list files opened by a specific user, the "-u" parameter is used with the “lsof” command. Enter either the username or User ID (UID) value in the "-u" parameter:

```txt
lsof -u vivek
```


![](images/module-531-007.png)


#### The “netstat” Command

The “netstat” command provides detailed information about active connections, listening ports, protocols in use, and associated processes, offering crucial clues during forensic investigations. These details help security experts and system administrators determine how and when a system might be compromised, thereby strengthening defenses against future threats. Therefore, using the “netstat” command in Linux forensics analysis is vital for comprehensively examining events over a network and ensuring system security.

Here are some basic parameters and their explanations for the “netstat” command:

`-a, --all` : Show both listening and non-listening sockets.

`-l, --listening` : Show only listening sockets.

`-t, --tcp:` Display TCP connections.

`-u, --udp:` Display UDP connections.

`-4, --inet:` Show only IPv4 connections.

`-6, --inet6:` Show only IPv6 connections.

`-n, --numeric:` Display numerical addresses instead of resolving host, port, or user names, which speeds up output generation.

`-p, --program:` Show the PID and name of the program to which each socket belongs (PID/Program Name). Root privileges are typically required to view this information.

For example, to list all active TCP connections, use the following command:

```txt
netstat -at
```


![](images/module-531-008.png)


For example, to list only listening TCP ports, use the following command:

```txt
netstat -lt
```


![](images/module-531-009.png)


---
## Network Status

Commands like “ifconfig” or “ip addr” show network interface configurations and IP addresses, while “ss” or “netstat” provide detailed information about active connections and listening ports, which is instrumental in detecting network attacks or intrusions.

For example, network status commands such as “ip addr” or “ifconfig” can be used to detect the creation of a new network interface for DNS tunneling.

```txt
ip addr
```


![](images/module-531-010.png)


---
## Command History

The history of commands executed by users at the command line is an important source for monitoring user behavior and actions. The “~/.bash_history” file for users records the commands executed. The command history is used to track changes made to the system or to identify potentially malicious commands.

There are several ways to view the command history in Linux, easily through terminal and shell features, providing valuable insight into user activity.


#### The “history” Command

The simplest and most common way is to execute the “history” command in bash, which lists a user's command history.

```txt
history
```


![](images/module-531-011.png)


#### Viewing “~.bash_history” file directly

For users using Bash, command history is typically stored in the “.bash_history” file in the user's home directory, which can be viewed directly.

```txt
cat ~/.bash_historynetstat -at
```


![](images/module-531-012.png)


---
## RAM Content

Memory (RAM) data provides rich information about open applications, user activity, and sensitive information. A memory dump captures a copy of the data stored in RAM for detailed analysis, which is critical for detecting malicious software, hidden commands, or sensitive data.

Various tools can be used to obtain a memory dump. A popular tool in Linux is LiME (Linux Memory Extractor), which is used to save the system's current state to a file. This dump file can then be analyzed using specialized tools such as Volatility, an open-source memory analysis framework that examines memory contents such as processes, network connections, open files, and user sessions.

`Note` : Linux memory forensics is covered as a separate module on LetsDefend, focusing on theory only. For a more detailed module, please see the following link:

[Linux Memory Forensics](https://academy.hackthebox.com/app/module/513)


---
## Conclusion

The collection and analysis of volatile data plays a crucial role in forensic investigations, helping to understand security breaches, detect malware, and effectively monitor user activity. Therefore, it is critical for Linux forensic experts to accurately collect and analyze volatile data. The next section of the module will cover `Linux File Systems`.


# Linux File Systems
---

In forensic investigations within Linux computing, understanding and analyzing file systems are crucial for accurately interpreting acquired data. Linux supports various file systems, each with unique characteristics. Forensic examinations on these file systems can provide a broad spectrum of information ranging from recovering deleted files to tracking system modifications.

Linux supports many file systems such as EXT2, EXT3, EXT4, XFS, Btrfs, and ReiserFS. Each file system offers distinct advantages in terms of performance, reliability, and features.

`EXT2 (Second Extended File System)` is an older Linux file system known for its simple and robust structure, lacking journaling support. While it poses challenges for file recovery and forensic analysis, it is still used in some systems today.

`EXT3 (Third Extended File System)` is an enhanced version of EXT2 with journaling support. Journaling helps maintain data integrity in the event of system crashes and facilitates tracking changes during forensic analysis.

`EXT4 (Fourth Extended File System)` builds upon EXT3, supporting large files and disks, offering faster disk access and efficiency. EXT4 provides broader capabilities for data recovery and analysis in forensic investigations.

`XFS` is designed for large-scale file systems and files, offering high-performance operations and scalability. In digital forensics, it is useful for managing and analyzing large data sets.

`Btrfs (B-tree File System)` is a modern file system with advanced features such as snapshotting, data backup, and data integrity checks. These features are valuable tools for monitoring and restoring data modifications in forensic investigations.

`ReiserFS` is optimized for efficient management of a large number of small files but has decreased in popularity due to technical and legal issues.

To view the usage and types of current disks in Linux systems, you can use the "df -hT" command:

```txt
df -hT
```

![](images/module-531-013.png)


This section has covered the file systems supported by the Linux operating system. The next section will delve into `Linux File System Forensics` ."


# Linux File System Forensics
---

Linux file system analysis plays a critical role in digital forensics investigations, aiding in the resolution of crimes, understanding security breaches, and detecting potential malicious activities. Linux supports various file systems, each presenting unique data and challenges during forensic analysis. The forensic process typically begins with acquiring an image of the target system or storage device, preserving the original data, and allowing analysis without altering the system.


---
## Imaging Tools

In Linux forensic analysis, capturing disk or partition images and preserving on-scene data is crucial for examination. Imaging tools create bit-level copies of disks or partitions, enabling forensic experts to examine data without modification.


#### dd Command

The “dd” command is one of the most fundamental and powerful commands in Linux and Unix systems. It is used for file and disk content conversion and copying. In short, the “dd” command can create a complete disk image at the bit level.


#### Basic dd Command Syntax

```shell
dd if=<source> of=<destination> bs=<block_size> status=progress
```

Parameters in the command and their meanings are as follows:

`if=:` Input File specifies the source (e.g., a disk partition) to be copied.

`of=:` Output File specifies the destination (e.g., a file) where the image will be written.

`bs=:` Block Size specifies the block size to be used during data transfer. Choosing an appropriate value is important for efficiency.

`status=progress:` It shows the progress of the operation, providing real-time information to the user.


#### Example:

To capture an image of a hard disk partition (such as /dev/sdb1) and save it to a file named "disk_image.img," you can use the following command:

```shell
sudo dd if=/dev/sdb1 of=/path/to/disk_image.img bs=4M status=progress
```

![](images/module-531-014.png)


This command captures the image of the /dev/sdb1 partition into the "disk_image.img" file. The parameter “bs=4M” shows that a 4 MB block is in use, which generally improves data transfer speed. “status=progress” displays the real-time progress of the operation.


#### Mounting Images

Directly mounting an image provides access to files within the file system. This should be done for read-only purposes, ensuring the integrity of the image.

```shell
dd if=/dev/sda1 of=/tmp/sda1.img bs=4M status=progress
```

![](images/module-531-016.png)


![](images/module-531-015.png)

```txt
mount -o ro /tmp/sda1.img /mnt/image
```

This command mounts the "sda1.img" image to the "/mnt/image" directory in read-only mode as a loop device. This allows access to file system structures and files within the image.


#### dc3dd Tool

The “dc3dd” is an enhanced version of “dd” specifically designed for digital forensics purposes. It includes additional features such as progress indicators, the ability to output hash values, and writing to multiple output files simultaneously. For example, when capturing a disk image using “dc3dd” you can simultaneously generate MD5 and SHA-256 hash values.


---
## Calculating Hash Value

When disk or partition images are acquired, hash values are calculated to ensure data integrity and reliability for subsequent analysis. Hash values are unique character strings computed from a data block, so even the smallest change in data results in a significantly different hash value.


#### MD5

MD5 (Message Digest Algorithm 5) is a widely used hash algorithm, producing a 128-bit hash value. While quick to compute, MD5 may not be sufficient in highly sensitive situations due to its collision vulnerabilities.


#### SHA-1

SHA-1 (Secure Hash Algorithm 1) is stronger than MD5, producing a 160-bit hash value. However, SHA-256 is preferred over SHA-1 today due to its higher security level.


#### SHA-256

SHA-256, part of the SHA-2 family, produces a 256-bit hash value. It is the preferred hash algorithm in digital forensics today, ensuring high data integrity and security. Examples of calculating the hash value for the phrase "letsdefend" using the MD5, SHA-1 and SHA-256 hash algorithms are shown below. The hash values for the file "sda1.img" created in the previous section are also displayed:


![](images/module-531-018.png)


![](images/module-531-017.png)


With hash values, we can verify data integrity between the acquired disk or partition image and its copy during subsequent analysis stages. Matching hash values confirm that data remains unchanged, and it is crucial for proving the accuracy and reliability of findings in digital forensics investigations.


---
## Recovering Deleted Files

When files are deleted on a Linux operating system, their data is not immediately physically erased from the disk; instead, the file system marks the space occupied by the file as "free" and available for new data to overwrite. This feature allows forensic experts to recover deleted files before new data is written over their space.


#### How to Recover Deleted Files?

- `Imaging Process:` The first step is to acquire an image of the target disk or partition to minimize the risk of damaging the original media. “dd”, “dc3dd” and others can be used to capture disk images.

- `Selecting Tools:` Various open-source and commercial tools are available for recovering deleted files. The Sleuth Kit (TSK), TestDisk, Photorec, Foremost, or tools specific to disk types (e.g., ext3grep) are commonly used in Linux for recovering deleted files.

- `File System Analysis:` Tools scan the disk image to find deleted files, examining file system tables and allocation markings.

- `Detecting and Recovering Deleted Files:` When deleted files are located, recovery tools can restore them to a secure location for analysis. This process depends on whether the physical data of the file still exists on the disk and if it has been overwritten.


#### Data Recovery from a Disk in "Ext3" Format

“Ext3grep” is a file recovery tool designed specifically for Ext3 file systems used in Linux operating systems. This tool can recover deleted files, directories, and their contents based on parameters such as specific timestamps, file names, or file types. During the file recovery process, “ext3grep” searches for deleted data and restores found files.

Install the “ext3grep” package.

```txt
apt install ext3grep
```

Capture an image of the disk where deleted files will be recovered.

```shell
dd if=/dev/sdb1 of=/root/forensic.dd status=progress bs=8k
```

```txt
uname -a
```

```txt
df -hT
```

![](images/module-531-019.png)


Use the “--dump-name” parameter to view all files in the image.

```txt
ext3grep --dump-name forensic.dd
```

![](images/module-531-020.png)


Use the “--restore-all” parameter to recover all files from the image.

```txt
ext3grep --restore-all forensic.dd
```

Recovered files are added under the "RESTORED_FILES" directory.


![](images/module-531-021.png)


After the file recovery with “ext3grep” on a Linux system, critical data can be successfully restored, significantly reducing the risk of data loss in digital forensic scenarios where accidentally deleted or damaged data needs to be recovered.


---
## Conclusion

Linux forensic investigations require in-depth analysis and understanding of various file systems. During these investigations, “dd” and “dc3dd” capture disk or partition images, and critical operations like recovering deleted files are performed on these images. Hash values and forensic imaging techniques play crucial roles in maintaining the integrity of acquired data, enhancing the accuracy and effectiveness of digital forensics investigations on Linux systems.

This section covered tools for imaging on Linux, hash calculation on Linux, and recovery of deleted files on Linux. The next section will cover `Linux Configuration Files` ."


# Linux Configuration Files
---

Linux system files are crucial for the operation, configuration, and management of Linux operating systems. In forensic analysis, these files provide critical information to understand system activities, user behaviors, and potential security breaches. This section will explain important Linux systems and configuration files that must be examined during forensic analysis.

In addition to the key system files that need to be examined to understand activity and security violations on the system, several other files and directories are important in Linux forensic analysis for additional depth and context.


---
## /etc/passwd

This file contains basic details about user accounts on the system, such as username, UID, GID, home directory, and default shell, to facilitate the configuration and definition of user accounts.

`Detecting Unauthorized User Accounts:` The /etc/passwd file contains all the user accounts defined on the system and helps identify which users have created accounts. If a malicious user has been added or a user account has been suspiciously changed, this could be an indication of a security breach.

`Monitoring User Activities on the System:` Operations performed via user accounts help understand system activities and potential malicious usage.

`User Environment and Behavior:` /etc/passwd provides information about user home directories and default shells. This can be used to understand how users interact with the system and what activities they perform.

Example file content is as shown in the image below:


![](images/module-531-022.png)


Each line in the "/etc/passwd" file has the following structure:

```txt
username:x:user_id:group_id:real_name:user_home_directory:user_shell
```

- `username:` The name used by the user to log into the system.

- `x:` Placeholder where the encrypted password used to be stored in earlier times. For security reasons, it is mostly represented by “x” now, with actual encrypted passwords stored in the "/etc/shadow" file.

- `user_id (UID):` Unique identifier for each user. For the “root” user, this value is typically "0".

- `group_id (GID):` Number of the user's primary group. User groups and permissions are managed using this number.

- `real_name:` User's real name or description. This field is optional and can contain additional information about the user.

- `user_home_directory:` Path to the user's home directory. When a user logs in, this directory is automatically set as the working directory.

- `user_shell:` Path to the user's command-line shell. This determines the command-line interface the user will use when accessing the system.


---
## /etc/shadow

It stores hashed versions of user passwords and is only accessible by root. Analysis of the “/etc/shadow” file is important in digital forensic investigations.

`Password Security Analysis` : The adequacy of password policies and the complexity of passwords are fundamental to system security. The use of weak or default passwords can indicate potential security weaknesses.

`Attempts to Crack Hash Values:` Examines situations where attackers may have obtained password hashes and attempted to crack them.

`Account Status:` The "/etc/shadow" file also includes the status of user accounts, such as temporarily disabling accounts, expired passwords, or locked accounts. These details are crucial to understanding changes made during or after an attack.

`Unauthorized Access or Modifications:` Unexpected changes in the file, unauthorized access, or malicious activities can be signs of malicious intent. For example, an attacker gaining access to the system may attempt to gain persistent access by altering password hashes.

Example file content is as shown in the image below:


![](images/module-531-023.png)


Each line in the "/etc/shadow" file has the following structure:

```txt
username:password_hash:time:minimum:maximum:warning:inactivity:expiration_date
```

- `username:` The name of the user on the system, matching the contents of the "/etc/passwd" file.

- `password_hash:` The user's encrypted password. This is not the actual password, but a hash value calculated using a hash function.

- `time:` Total number of days since 1 January 1970 when the password was last changed (Unix timestamp).

- `minimum:` Minimum number of days a user must wait before changing their password.

- `maximum:` Maximum number of days a user can keep the password before changing it.

- `warning:` Number of days before password expiry when the user is warned.

- `inactivity:` Number of days after password expiry before the account becomes inactive.

- `expiration_date:` The date on which the account will expire, expressed as the number of days since 1 January 1970.


---
## /etc/group

It lists the groups on the system and the users belonging to each group. Each group has specific permissions over system resources.

In digital forensics analysis, it is used to examine group memberships and potentially unauthorized group assignments.

`Detecting Unauthorized Group Assignments:` Investigates situations where attackers may have added themselves to privileged groups to elevate their permissions.

`Examining Group-Based Access Controls:` Detailed examination of group memberships helps understand who has access to system resources and detect unauthorized access.

Example file content is as shown in the image below:


![](images/module-531-024.png)


Each line in the "/etc/group" file has the following structure:

```txt
group_name:x:group_id:group_members
```

- `group_name:` The name of the group, which must be unique on the system.

- `x:` In the past, this field used to contain the group password. In modern systems, it is typically filled with the 'x' character, and group passwords are stored elsewhere.

- `group_id (GID):` Unique identifier for each group, used to manage group-based permissions on the system.

- `group_members:` Comma-separated list of usernames of a group identified by “group_id”. These users are the members of the group.


---
## /etc/sudoers

It defines which commands users or groups can execute with "root" privileges using the "sudo" command. Usually, it is examined to understand authorization policies on the system and identify potentially unauthorized sudo authorizations.

`Examining Authorization Policies:` Understanding authorization levels and user permissions on the system is critical to identifying security breaches.

`Detecting Unauthorized "sudo" Authorizations:` Use it to investigate added or modified authorizations that could affect control levels on the system.

Example file content is as shown in the image below:


![](images/module-531-027.png)


---
## /etc/crontab

It defines scheduled tasks (cron jobs) on the system and contains commands and scripts that will automatically run at specific times.

/etc/crontab is essential for detecting automatically executed malicious or suspicious scripts and commands. Attackers often use scheduled tasks to maintain long-term access to the system or automate malicious activities.

`Detecting Malicious Automated Tasks:` Malicious scripts or commands added by attackers may be stored in this file.

`Understanding Automated Activities on the System:` Detailed analysis of automated processes on the system is vital for tracing attacker traces and understanding changes made to the system.

`Malware and Backdoors:` Attackers may add hidden tasks to the "/etc/crontab" file to maintain persistence on the system and regularly engage in malicious activities. Therefore, suspicious entries in the file can indicate the presence of malware or backdoors.

Example file content is as shown in the image below:


![](images/module-531-026.png)


`SHELL:` Specifies the shell where cron jobs will be executed. For example: “/bin/sh”.

`PATH:` Specifies the paths where command files will be searched for when cron jobs are executed.

`minute:` Specifies the minute (0 - 59) of each hour when the cron job will run.

`hour:` Specifies the hour (0 - 23) of the day when the cron job will run.

`day of month:` Specifies the day of the month (1 - 31) when the cron job will run.

`month:` Specifies the month (1 - 12 or simply displayed as Jan, Feb, Mar, Apr, etc.) when the cron job will run.

`day of week:` Specifies the day of the week (0 - 6, where Sunday can be 0 or 7, or simply displayed as Sun, Mon, Tue, etc.) when the cron job will run.

`user-name:` Specifies under which username the cron job will run.

`command to be executed:` Specifies the command or script to be executed.

Examples are displayed below:


![](images/module-531-025.png)


In this section, we have covered the system/configuration files that should be examined in digital forensics processes on Linux systems. The next section of the module will discuss `Linux System Files` ."


# Linux System Files
---

In Linux operating systems, several system files need to be analyzed for digital forensic investigations. Analysis of these system files can provide information about activity on the system. In the previous section, we explained various configuration files under the "/etc" directory. This section focuses on various Linux system files and commands that can be used for forensic analysis.


---
## “.ssh/authorized_keys”

In digital forensics, analyzing the "~/.ssh/authorized_keys" file plays a critical role in detecting potential security vulnerabilities, unauthorized accesses, or attempted attacks. This file, located in the user's "home" directory, reveals which users and which keys are authorized for remote access.

The "authorized_keys" file contains public keys authorized for remote SSH access. Adding a public key to a user's "~/.ssh/authorized_keys" file allows the corresponding private key owner to access the user account without using a password.

`Unauthorized Access Detection:` The ".ssh/authorized_keys" file contains public keys granted SSH access to the user's system. If an unexpected or unidentified public key is added to this file, it may indicate unauthorized access or an attempt to gain access by an unauthorized individual.

`System Security Assessment:` The number and type of keys in the file can provide insights into the system's security status. For example, keys using weak or outdated algorithms may indicate potential security risks.

`Misuse or Malicious Activities:` Attackers can gain and maintain remote access by adding their public keys to compromised user accounts. Such modifications can be considered evidence of abuse or malicious activities.

Sample file content:


![](images/module-531-028.png)


The content of the ".ssh/authorized_keys" file follows this format for each line:

```txt
<key_type> <key_value> <comment>
```

- `key_type:` Specifies the type of SSH key, such as ssh-rsa, ssh-dss, ecdsa-sha2-nistp256, ssh-ed25519.

- `key_value:` Displays the base64-encoded value of the user's public key, which is a long string of text.

- `comment:` An optional comment indicating who or which device the key is used for, often used as the owner's email address.


---
## “.bashrc”

In digital forensics, the ".bashrc" file provides valuable information to understand a user's behaviors, customizations made on the system, and potentially malicious commands. For instance, commands indicating the execution of specific scripts at each terminal session or the establishment of certain network connections can be found in the ".bashrc" file.


#### Examining the “.bashrc” File

- `User Customizations:` Users personalize workflows by defining aliases, functions, and environment variables. These customizations can provide clues about how users interact with the system.

- `Automatically Executed Commands:`.bashrc" may contain commands set to execute automatically. This is crucial in digital forensics to identify potential automatic actions or traces left by the user on the system.

- `Malicious Actions:` There are instances where users or attackers may modify the ".bashrc" file to leave a lasting impact on the system. For example, commands for initiating malicious software at startup may be added.

- `Access and Modification Dates:` The last access and modification dates of the ".bashrc" file can be used to create a timeline of user activities, which is particularly useful in determining when a security breach occurred.


#### Usage of ".bashrc" File in Digital Forensics

- `Content Examination:` The command "cat ~/.bashrc" or a text editor can be utilized to examine the file content.

- `Checking Modification Dates:` The command "ls -la ~/.bashrc" shows the file's last modification date and time.

- `Comparison Across User Accounts:` Comparing ".bashrc" files across different user accounts can help detect anomalies or differences.

In conclusion, the ".bashrc" file is a critical component in Linux forensic analysis for understanding user behaviors and system interactions. Its contents provide deep insights into forensic investigations, revealing how the system is used and potentially exposing malicious activities.


---
## systemd and service

"systemd" is an init system and service manager used in modern Linux distributions. It is more functional than the traditional "SysV" init system, streamlining the system boot and managing dependencies more effectively. In digital forensics, systemd and its associated commands provide important tools for managing services and units, logging system events, and examining system startup processes.

With systemd, system services are managed using files with a “.service” extension. Forensic analysis can examine information such as the list of running services, their status, and start times (including whether they start automatically on reboot) to identify potentially malicious activity or unusual system behavior.

Here are some commands related to services:

`systemctl status:` Shows the status of all services and units on the system.

`systemctl list-units --type=service:` Lists all running services.

`journalctl -u <service-name>:` Displays log entries related to a specific service.


---
## /tmp or /var/tmp

Attackers often use the "/tmp" or "/var/tmp" directories to conduct malicious activities on the system. These directories typically have looser write permissions, making it easier for attackers to upload malicious software, tools, or scripts. Such files can provide clues about the nature and methods of an attack.

Examples of commands that can be used for the Linux operating system include:

`ls:` Lists directory contents. When used with the "-lart" parameters, it shows a detailed list of files sorted by creation/modification times:

- `Command:` ls -lart /tmp

- `Command:` ls -lart /var/tmp

`find:` Looks for files of a specific type. For example, files with extensions like .php, .py, or .sh are frequently used by attackers:

- `Command:` find /tmp -name '*.php'

- `Command:` find /var/tmp -name '*.sh'

`grep:` Looks for specific words or strings within file contents. This is useful for finding files containing malicious commands, IP addresses, or particular usernames:

- `Command:` grep -R "malicious_code" /tmp

- `Command:` grep -R "192.168.1.1" /var/tmp

`find:` Looks for files based on their last modification or access times. This helps filter files based on a specific time frame of an event:

- `Command:` find /tmp -mtime -2 # Files modified in the last 2 days

- `Command:` find /var/tmp -atime -2 # Files accessed in the last 2 days

`find:` Finds large files consuming disk space. This can be useful for detecting large malicious files or data collection files installed by attackers:

- `Command:` find /tmp -size +10M # Find files larger than 10MB

- `Command:` find /var/tmp -size +10M

`find:` Finds files with incorrect permissions (e.g., globally writable). This is important for detecting security vulnerabilities:

- `Command:` find /tmp -type f -perm -o=w

- `Command:` find /var/tmp -type f -perm -o=w


![](images/module-531-029.png)


These commands are powerful for investigating potential security threats, malicious activity, and temporary file usage on Linux. Each command serves a specific purpose during analysis. Together, they provide a comprehensive view of suspicious or malicious activity on the system.


---
## Conclusion

To understand system changes, unauthorized access, and potential security breaches, a thorough analysis of each file plays a vital role. This is why a thorough examination of the contents of these files is essential in Linux forensic examinations.


# Digital Forensics on Linux
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/digital-forensics-on-linux"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


