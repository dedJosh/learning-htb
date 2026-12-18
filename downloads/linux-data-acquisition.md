<!-- htb-academy-module: 407 -->

# Introduction
---

The Linux data acquisition process enables organizations or individuals to proactively address security breaches, system errors, and performance issues.

This process is critical for detecting security breaches. Security breaches can cause significant damage if not detected early, especially in the case of advanced persistent threats (APTs) and malware. The Linux data acquisition process allows for early detection of suspicious activity and vulnerabilities in the system.

Additionally, collecting data such as system resource utilization, application performance, and system errors helps system administrators quickly identify and resolve performance issues.

System crashes, application errors, and other technical issues cannot be diagnosed or resolved without detailed data acquisition and analysis processes. Linux data collection facilitates these processes.

Linux is an excellent platform for data acquisition due to its open-source nature, extensibility, and high degree of customization. The Linux ecosystem includes powerful command-line utilities such as “grep”, “awk”, “sed”, “tcpdump”, etc., along with numerous tool options for every process, thanks to a robust developer community. When combined with automated scripts, these tools enable fast and flexible data acquisition.

The Linux data acquisition process holds significant value, as it is more than just a technical requirement. It is one of the cornerstones of a secure and robust information technology infrastructure. To minimize risks and optimize system performance, it is essential to adopt an efficient data acquisition approach.

The Linux data acquisition process is subject to strict ethical and legal requirements, especially when personal or sensitive information is involved.

It is an ethical obligation to protect the confidentiality and privacy of the data collected. The collection of user information should be carried out in compliance with relevant laws and regulations.

Only authorized users and processes may perform data acquisition. Unauthorized data access can lead to severe legal consequences.

Data collection processes should be clearly communicated to participants, and their consent should be obtained if necessary.

Maintaining data integrity during the acquisition and analysis process is crucial for ensuring the reliability of the results obtained. The collected data should not be modified in any way. It is critical for the accuracy and validity of the analysis to maintain data integrity and demonstrate that the originality of the data has been preserved when necessary.

Therefore, the data acquisition process should be recorded with timestamps and detailed logs. This allows for an audit of the related process and ensures that the data is legally valid.

Additionally, the collected data should be backed up as an extra security measure and stored in a safe place for use in case of damage to the original data.

This section is a brief introduction to the topic. The next section will cover `Volatile and Non-Volatile Data on Linux`.


# Volatile and Non-Volatile Data on Linux
---


![](images/module-407-002.png)


`Note` : This section is very similar to Section 2 of the Windows Data Acquisition module as they cover the same aspect of the topic. For this reason, common points will be included in this section as well.


---
## Volatile Data

Volatile data is data that is lost when the source of power to the computer is interrupted. Examples of this type of data include information stored in random access memory (RAM), CPU caches, system logs, and network connection information.

Volatile data contains valuable information about events and processes that occur while the system is running. This data is critical in digital forensics investigations and system security analysis. During the live data collection process, this information must be collected while the system is still running.

Volatile data is collected using special tools and commands. For example, tools such as "memdump" or "dd" can be used to copy the contents of RAM. In addition, tools such as "tcpdump", "ps", "dd", "rsync", and "foremost" help gather information about network connections and running processes.


![](images/module-407-001.png)


---
## Non-volatile Data

Non-volatile data refers to data that is stored even when the power source is interrupted. Hard disks (HDD, SSD), USB drives, and CD/DVDs are storage devices used to store such data.

Non-volatile data includes a wide range of information such as system configurations, user files, log records, and application data. This information is essential for long-term analysis, trending, and digital forensics investigations.

In general, non-volatile data is collected while the system is in a power-down state. Special software can be used to collect it when the system is live. To maintain data integrity, bit-level copy tools such as "dd" or forensic duplicators are used during the copy process. Hash values of the copied data are recorded to prove the originality of the data and that it has not been altered.


---
## Conclusion

When collecting data on Linux operating systems, it is important to properly understand and collect both volatile and non-volatile data for information security, systems management, and digital forensics analysis. Collecting both types of data requires specialized techniques and tools, and special care must be taken to ensure data integrity and security during these processes.

This section has discussed the concept and importance of volatile and non-volatile data. The next section will cover `Live Data Acquisition on Linux`.


# Live Data Acquisition on Linux
---

Live data acquisition is crucial during incidents such as security breaches or performance monitoring to capture the current state of the system while it is running.

Live data acquisition is essential for collecting volatile data (RAM contents, active network connections, operating system temporary files, etc.) that may be lost when the system is shut down.


---
## Collection of RAM Content

System RAM contains important information such as running processes, open files, and system and application settings. RAM dump tools are used to create a copy of this volatile data.

- `Physical Memory Capture`:A copy of the memory chips is created directly from the motherboard using this method. This is considered the most comprehensive method but requires expertise and specialized equipment.

- `Memory Capture with Software`: A copy of the memory is created by a program running within the operating system with this method. This is a less complex method, but it may not copy all the data in memory as access to some data may be blocked by the operating system.


---
## Monitoring Network Traffic

Active network connections and network traffic are monitored and recorded during live data acquisition. This is important for analyzing potential security threats and network activities on the system.


---
## Collection of System and Application Logs

Log files generated by running systems and applications can be collected during live data acquisition. These logs provide valuable information for event monitoring and troubleshooting.


---
## Volatile Data Capture


#### Memory Dump

This procedure generates a copy of particular data sets from memory, such as all the data matching a specific keyword or the memory of a particular process.


#### Analysis of Configuration Files

Linux systems have many files that contain information about system settings and user preferences. Copying these files provides useful information about the state of the system at the time of inspection. There is a high probability that these files may be modified due to a system reboot, an application running, etc. Therefore, it is essential to copy these files as soon as possible.

These files and their locations may vary across different versions of various Linux distributions. Therefore, it is important to check the documentation of the system you are working on before starting to work on it. However, there are some standard configuration files in almost every Linux distribution.

There are basic configuration and log files that contain important information about system configuration and user activity. These files can be useful in digital forensic investigations of Linux systems, as they can help to understand what is happening on the system, detect potential security breaches, and monitor user behavior. Below are some configuration files that are useful for computer forensics:

- `/etc/passwd:`Contains a list of user accounts. It includes details such as user name, user ID (UID), group ID (GID), real name, home directory and shell information. In some cases, attackers may add an account to the system for themselves. If they have done this, the related account can be detected in this file.

- `/etc/shadow:`Contains hashes of users' passwords. This file can only be read and written by the “root” user. It includes information such as password policies, the frequency of password changes, and the time of the last change. It is important to check this file carefully as attackers can manipulate these hashes to achieve persistence.

- `/etc/group:`Contains a list of groups in the system. It provides information about the group name, group password, group ID (GID), and the users included in the group.

- `/var/log/auth.log” or “/var/log/secure”:`Records security-related events such as authentication attempts, successful logins and failed login attempts. It contains important information about system security`.`

- `/var/log/syslog” or “/var/log/messages”:`It is the log file where system events and errors are recorded. It contains records of events that occur during the operation of the system and applications.

- `/etc/sudoers:`Defines which commands users or groups can run with root privileges using the “sudo” command. It contains information about privilege escalation policies on the system and authorized users. The presence of a user who should not be in this file can be an important clue to a security breach.

- `/etc/ssh/sshd_config:` It is the configuration file of the SSH daemon. Remote access policies, permitted authentication methods, and other security-related settings are defined in this file.

- 

- `/home/<username>/.bash_history or /root/.bash_history:`Contains a history of commands run by users in shell sessions and provides information about user activities and commands.


#### Capturing System Processes

This process creates a copy of information about the system, such as running processes, open network connections, and installed drives.

This section has discussed the issues associated with collecting volatile data on Linux systems. The next section will cover `Live Data Acquisition Tools for Linux”.`


# Live Data Acquisition Tools for Linux
---

There are many different tools available in Linux systems for live data acquisition and analysis of the collected data. Some of these tools can be used for similar tasks. In this part of the module, we will cover some common live data acquisition tools for Linux systems.

- `Digital Forensics Tools:` Various digital forensics tools are designed for live data acquisition. These tools collect data by minimizing user intervention and impact on the system as much as possible.

- `System Management Tools:` System management and monitoring tools developed for the Linux operating system can also be used for live data acquisition.

The main tools that can be used for live data acquisition are as follows:


![](images/module-407-004.png)


![](images/module-407-003.png)


---
## Memdump

Memdump is a powerful tool for dumping the memory of a running system. If it is not currently installed on the system, it can be easily installed with the help of the package manager:

```txt
apt install memdump
```

![](images/module-407-005.png)


As seen in the image above, the installation of Memdump has been completed successfully.

You can direct the output of the memdump command to a file to write the memory dump to a file. The following command saves the memory dump to the file “memdumptest”:

```shell
memdump > memdumptest
```

You can start analyzing this file with a hex editor tool or with the “strings” command.


![](images/module-407-006.png)


---
## LiME (Linux Memory Extractor)

Linux Memory Extractor (LiME) is a tool that runs on Linux and is used to extract memory dumps. You can install the LiME tool and get a memory dump by following the steps below:

```txt
git clone https://github.com/504ensicsLabs/LiME.git
```

```txt
cd LiME/src; make
```

```shell
insmod ./lime-5.15.0-97-generic.ko "path=/home/letsdefend/memdumps/test1.img format=lime"
```

`Note` : Since the kernel version 5.15.0.97 is available on the system where this module is prepared, the execution of the "make" command results in a kernel object (.ko) file named "lime-5.15.0-97-generic.ko". This file will have a different name and structure for different systems.

```shell
insmod ./lime-5.15.0-97-generic.ko "path=/home/letsdefend/memdumps/test1.img format=lime"
```

When the command is executed, the LiME tool will take a memory dump of the system and save it in the path specified in the parameter with the name “test1.img”.

`Note` : Ensure that the file size of the saved memory dump is the size of the system RAM.


![](images/module-407-007.png)


---
## Volatility

One of the most useful tools for advanced memory analysis is “Volatility”.

Volatility can work on all platforms that run Python, as it is developed with the Python programming language.

In the Ubuntu 20.04 LTS version, the commands to run for installation are as follows:

```shell
apt update
apt upgrade
apt install -y git build-essential git libdistorm3-dev yara libraw1394-11 libcapstone-dev capstone-tool tzdata yara python2.7 python3-pip python-setuptools build-essential python-dev-is-python2 dwarfdump bison
pip install distorm3 yara pycrypto pillow openpyxl ujson pytz ipython capstone yara pycrypto
git clone https://github.com/volatilityfoundation/volatility3.git
chmod +x volatility/vol.py
mv volatility /opt
ln -s /opt/volatility/vol.py /usr/bin/vol.py
vol.py --info
```

Volatility has dozens of plugins for memory dump analysis. The list of these plugins can be found at the following address:

`Volatility Plugins (for Linux)` : https://github.com/volatilityfoundation/volatility/wiki/Linux#using-the-plugins

The list of commonly used volatility plugins for live data acquisition is as follows:


![](images/module-407-008.png)


In this section, tools used for live data acquisition, such as Memdump, LiME, and Volatility, have been introduced and explained in detail. The next section will cover `Live Data Acquisition Example`, which is a practice-oriented section.


# Live Data Acquisition Example
---

In the previous section, we discussed the tools used for Live Data Acquisition. In this section, we will explain how to use the tools with an example.


---
## Taking a Memory Dump

First, you should take a memory dump of the system to be analyzed. For this, you can use the “memdump” tool described in the previous section as well as the “LiME” tool. The LiME tool is used in the example below.

Download the LiME tool:

```txt
wget https://github.com/504ensicsLabs/LiME/archive/refs/heads/master.zip
```

Then, extract the downloaded zip file. Go to the “src” directory of the extracted project and compile LiME with the “make” command:

```shell
unzip master.zip
cd LiME-master/src
make
```

When the “make” command is executed, the LiME source code will be compiled and a kernel object (.ko) file will be created:


![](images/module-407-009.png)


In the next step, load this kernel module into the kernel with the “insmod” command to take the memory dump:

```shell
insmod lime-6.2.0-32-generic.ko "path=/home/letsdefend/memdumps/memdump1.dmp format=lime"
```

It may take some time to create the memory dump, but after a short while, the memory dump will be saved in the path specified in the command:


![](images/module-407-010.png)


---
## Preparations Before Analysis

The volatility tool will be used to analyze the memory dump. In order to analyze the memory dump of Linux systems with Volatility, some files needed by the Volatility tool must be created or supplied.

For a smooth analysis, it is necessary to obtain the current debug headers of the Linux distribution from which the memory dump was taken. Then, these should be converted into a format that the Volatility tool can understand and that matches the memory dump. This section describes the specific steps for “Ubuntu 22.04”. The commands and methods for different Linux distributions may differ, but the steps below should be followed in all cases:

1. Installing the debug packages of the Linux Distribution
2. Creating debug and map JSON files with the “dwarf2json” tool
3. Copying the generated JSON files to the Volatility Symbols directory

`Note` : Debug symbols were also included in the kernel package in older Linux versions and could be retrieved from the "vmlinux-<kernel_version_build>" file in the "/boot" directory. As the packages of kernel files became larger, this file was compressed and the name “vmlinuz-<kernel_version_build>” was used to indicate this. However, the debug symbols were later removed from this file when the compressed version of this file reached a significant size. So, it is not possible to access debug symbols from the “vmlinuz-*” file in any current Linux distribution, as was done in older versions.

First, we will install the Debug Symbols packages for “Ubuntu 22.04”. The first thing to do for this is to introduce the repositories where these packages are located to the system:

```txt
echo "deb http://ddebs.ubuntu.com $(lsb_release -cs) main restricted universe multiverse
deb http://ddebs.ubuntu.com $(lsb_release -cs)-updates main restricted universe multiverse
deb http://ddebs.ubuntu.com $(lsb_release -cs)-proposed main restricted universe multiverse" | \
sudo tee -a /etc/apt/sources.list.d/ddebs.list
```

The next step is to install the Debug Symbols keyring package and add the relevant key to the system:

```shell
apt-key adv --keyserver keyserver.ubuntu.com --recv-keys F2EDC64DC5AEE1F6B9C621F0C8CAB6595FDFF622
apt install ubuntu-dbgsym-keyring
apt-get update
```

After completing these steps, the current kernel version can be obtained and the Debug Symbols package for this kernel can be installed. First, you need to find out the current kernel version with the “uname -r” command:


![](images/module-407-011.png)


The current “Ubuntu 22.04” Kernel version is “6.2.0-32” at the time of this module, so install the Debug Symbols package (“linux-image-6.2.0-32-generic-dbgsym”):

```shell
uname -r
apt install linux-image-6.2.0-32-generic-dbgsym
```

The next step is to install the “dwarf2json” tool. This is a free and open-source application distributed by the Volatility Foundation, the developer of the Volatility Framework. Since this application is developed with the Go programming language, you should first install the Go compiler from the package repository and then compile “dwarf2json” with Go:

```shell
apt install golang-go
git clone https://github.com/volatilityfoundation/dwarf2json.git
cd dwarf2json
go build
```

After this process is successfully completed, create the necessary files for Volatility3 using the "dwarf2json" tool.

The “linux-image-6.2.0-32-generic-dbgsym” package installed in the previous steps saved the required Debug Symbols under the “/usr/lib/debug/boot” directory.

`Note` : This path may differ in the version being used or reviewed.


![](images/module-407-012.png)


Now, we will create a Debug Symbol file by using this file with the Dwarf2json tool:

```shell
./dwarf2json linux --elf /usr/lib/debug/boot/vmlinux-6.2.0-32-generic > linux-6.2.0-32amd64-dbg_6.2.0-32_amd64.json
```

The operations related to the Debug Symbols file are completed with the execution of this command. You also need the "SystemMap" file. You should create the "SystemMap" output so that Volatility 3 can understand what to look for and where to look for it when analyzing the memory dump.

The “System.map” file in Linux distributions is a map that contains important information about the kernel. This file contains the addresses and names of the components (functions, variables, etc.) of the kernel symbols.

The “System.map” file also contains symbols that identify where the kernel is located in memory. It allows debugging tools (such as kdump, crash, etc.) to collect the correct debugging information, especially during kernel panics or other system errors, and therefore a corresponding “System.map” file is kept along with the current “vmlinuz” file in the “/boot” directory.

A separate “System.Map” file is created for

each kernel build because each kernel configuration and version contains different symbols and addresses. Therefore, a separate "System.Map" file must exist for each kernel if there is more than one kernel on the system.

Volatility3 needs the information in this file when analyzing the memory dump. The current "System.Map" file in the "/boot" directory can be converted to JSON format for Volatility3 with the following command:

```shell
./dwarf2json linux --elf /usr/lib/debug/boot/vmlinux-6.2.0-32-generic --system-map /boot/System.map-6.2.0-32-generic > linux-6.2.0-32amd64-dbg_6.2.0-32_amd64-SystemMap.json
```

As seen in the image below, two files required for the analysis are ready.


![](images/module-407-013.png)


These files need to be copied to the appropriate location under the Volatility3 symbols directories:

```shell
mkdir /opt/volatility3/volatility3/symbols/linux
cp *.json /opt/volatility3/volatility3/symbols/linux
```


---
## Memory Dump Analysis

The memory dump was saved in the directory “/home/letsdefend/memdumps/” as “memdump1.dmp”. We can move on to the analysis phase as all the necessary files have been created. You can see a list of the processes running on the system as follows:

```txt
python3 vol.py -f /home/letsdefend/memdumps/memdump1.dmp linux.pslist.PsList
```

![](images/module-407-014.png)


You can see a list of mounted file systems as follows:

```txt
python3 vol.py -f /home/letsdefend/memdumps/memdump1.dmp linux.mountinfo.MountInfo
```

![](images/module-407-015.png)


As a final example, you can see the command line history as follows:

```txt
python3 vol.py -f /home/letsdefend/memdumps/memdump1.dmp linux.bash.Bash
```

![](images/module-407-016.png)


`Important Note` : In a system on which digital forensics work is performed, activities that may cause some changes (such as installing packages, creating files, etc.) should not be performed unless necessary. Therefore, it is important that MemoryDump is moved from the live system to another one and the analysis is performed on this machine.

The platform-independent nature of Volatility 3 allows a Memory Dump from a Linux operating system to be analyzed on a Windows or MacOS system. Conversely, a Memory Dump from a Windows system can also be analyzed on a Linux system.

The most significant factor that complicates memory analysis on Linux systems is the absence of Debug Symbols on the system being examined. This can be settled by installing a comparable Linux system to the one from which the memory dump was taken and then obtaining the necessary files from this new system.


---
## Conclusion

Live data acquisition is an indispensable method for collecting volatile data on the Linux operating system, especially in digital forensics and security analysis. This process ensures the secure collection of critical data while preserving system performance and user privacy as much as possible.


# Dynamic Acquisition on Linux
---

Dynamic Acquisition is a data collection technique in digital forensics that aims to capture the events taking place in a live system and the current state of the system. This method focuses on acquiring volatile data, particularly system memory. Considering that such valuable data can be lost when the system is shut down, Dynamic Acquisition is of great importance. The goal of dynamic acquisition is to provide a comprehensive record of malware, user activity, open network connections, and other volatile system information. With this technique, forensic experts can get their hands on valuable information to understand how an attack occurred, how malware was introduced into the system, and how vulnerabilities in the system were exploited. In addition, Dynamic Acquisition data can be used as evidence during forensic analysis because it provides a detailed snapshot of the events and interactions that occurred in the system. This process plays an important role in forensic investigations because it allows experts to focus not only on the permanent data stored on the hard drive but also on the temporary data available in system memory, enabling a much broader and deeper analysis.

Although similar in methodology, Live Data Acquisition and Dynamic Acquisition are two different approaches in terms of their focus. The table below provides a better understanding of the differences:


![](images/module-407-018.png)


---
## Dynamic Acquisition Methods

- `System and Application Logs:` System, application, and security logs are essential components of the dynamic acquisition process. They contain detailed information about system events, error messages, user activities, and security breaches.

- `Network Monitoring:` Network traffic and connections are monitored with dynamic data collection tools. This is critical for detecting potential security threats and anomalous behavior on the network.

- `Performance Monitoring:` System and application performance is monitored through metrics such as CPU utilization, memory usage, and disk I/O operations. This information is used for system optimization and capacity planning.


---
## Dynamic Acquisition Tools

Each operating system has its own dynamics, such as file directory structures. Therefore, the dynamic acquisition tools used on different systems vary. This section, and the one that follows, will describe some of the dynamic acquisition tools that can be used on Linux systems:


#### top command

The “top” command is built into all Linux systems and provides detailed information about the processes currently running on the system, including their resource usage and consumption.

When the “top” command is typed in the command line and executed, a dynamic output appears, displaying real-time data. The command will continue to run and display data until the user presses "q" or interrupts it with the Ctrl+C key combination.


![](images/module-407-017.png)


When the “top” command is executed, it opens a dynamic screen like the one shown above, which displays data about the system and processes. While this dynamic screen is open, several keyboard shortcuts can be used to improve navigation. Some of these shortcuts and their descriptions are listed below:

- `h:` Opens the Help screen, which displays all available shortcuts and commands.

- `m:` Toggles between different display modes in the Memory pane.

- `t:` Toggles between different display modes in the CPU section.

- `z:` Toggles the color display on/off.

- `x:` Selects the sort criterion.

- `y:` Toggles the bold display of running processes.

- `P:` Sorts processes by CPU usage.

- `M:` Sorts processes by memory usage (RES).

- `N or #:` Sorts processes by PID.

- `T:` Sorts processes by elapsed time.

- `u:` Displays processes that belong to a specific user. The user name is required.

- `L:` Searches for a string. The entered text is searched within the process table.

- `V:` Displays processes in a tree view.

- `c:` Displays the complete command line. Displays or hides the full command and argument list of processes.

- `d or s:` Changes the screen refresh rate. The user is prompted for a new duration (in seconds). The default is 3 seconds.

- `R:` Toggles reverse sort mode. Reverses the sorting order.

- `k:` Terminates a process. The PID and signal number (usually 9) are required.


#### ps Command

The “ps” command, like the “top” command, provides information about running processes. The main difference is that the “ps” command produces output based on the parameters provided at the time of execution, rather than providing an interactive interface like ”top”.

The ps command has many parameters, and it's not possible to cover them all in this section. The following are some of the most commonly used ps parameters:

- `-a:` Displays processes from all users, excluding the session host's processes.

- `-u:` Displays process information in a user-oriented format, including user name and CPU usage.

- `-x:` Displays processes that do not have a controlling terminal (e.g. system services, cron jobs, background processes).

- `-e:` Shows all processes, including environment variables.

- `-f:` Uses the full format, displaying a process tree.

- `-l:` Use long format, showing detailed process information.

- `-o <columns>:` Produces customized output with the specified columns. For example, “ps -o pid,tt,user,fname,stime” displays the PID, terminal, user name, process name, and start time.

- `-r:` Displays running processes only.

- `-T:` Displays all processes associated with the current terminal.

- `-N:` Invert the specified options. For example, exclude processes from a specific user.

- `-C <cmdlist>:` Displays processes that match a specific command name or list of command names.

- `--forest:` Displays the process hierarchy using ASCII characters.

- `-p <pidlist>:` Displays processes with the specified PID(s).

- `--sort key:` Sorts processes by the specified key. For example, use “--sort=-pcpu” to sort by CPU usage.

- `-F:` Uses the full listing format, including more details.

- `-H**:` Displays the process hierarchy, showing parent/child relationships.

- `-L:` Lists column headers.

The ps command and its parameters are indispensable tools for process management and monitoring on Linux and Unix-like systems. By combining these parameters, the desired output can be obtained quickly. Understanding at least these basic parameters will speed up the process of gathering the necessary information.

To use these switches/parameters with the ps command, simply type “ps -<switch>”.

```txt
ps -a
```

These switches/parameters can be used separately or in combination:

```txt
ps -a -u -x
```

For example, the following will also provide the same output:

```txt
ps -aux
```

![](images/module-407-019.png)


To save the output of the ps command to a file, redirect the output to the desired file:

```shell
ps -aux > process_list.txt
```

The results of the analysis can be saved to files for later review.

This section has discussed dynamic acquisition methods and some dynamic acquisition tools. The next section, `Dynamic Acquisition on Linux - 2` ," will continue the discussion of the topic.


# Dynamic Acquisition on Linux - 2
---

## netstat Command

The netstat command is used for displaying and filtering network activity on a Linux system in real time.

`Note` : Although netstat is a useful and well-established command/tool, it is no longer actively developed. As a result, it may not be included by default in some Linux distributions and may need to be installed using the package management tool. For example, on Ubuntu use “apt install net-tools”, on Red Hat based systems use “yum install net-tools” or “dnf install net-tools”.

Some commonly used parameters of the netstat command and their explanations are as follows:

- `-a` : Lists all sockets (including active and listening sockets).

- `-r` : Displays the routing table.

- `-n` : Displays addresses and port numbers in numeric format (without name resolution).

- `-t` : Lists TCP connections.

- `-u` : Lists UDP connections.

- `-l` : Displays listening sockets only.

- `-p` : Displays the PID and name of the program that opened each socket (usually requires root privileges).

- `-s` : Displays network statistics, providing detailed statistics for protocols such as TCP, UDP, ICMP, and IP.

- `-c` : Refreshes netstat output continuously. Useful for monitoring network status over time.

- `-i` : Displays a list of network interfaces with basic statistics.

- `-e` : Displays extended information with additional details; sometimes -ee can be used for more detailed output.

- `-o` : Displays timer information for sockets, specifically TCP socket timeouts and retransmission timers.

As with almost all Linux commands, netstat can be used with multiple parameters:

```txt
netstat -l
```

This command shows all listening sockets.

```txt
netstat -lt
```

This command shows only TCP sockets that are listening.

A common use of the netstat command is as follows:

```txt
netstat -tunlp
```

This command shows all TCP and UDP sockets in listening state, along with the interfaces they are listening on and the processes controlling them:


![](images/module-407-021.png)


In the netstat output above, no specific parameter was used to display the interfaces, and in fact no interface is shown in the output. To determine which process is listening on which socket and interface, examine the system interfaces:


![](images/module-407-020.png)


As shown in the figure above, the system has two network interfaces: one named "lo" with an IP address of 127.0.0.1.

The output of the netstat command shows several sockets listening on the IP address 0.0.0.0. The 0.0.0.0 address is a special notation that represents all interfaces. So both 127.0.0.1 (lo) and 192.168.207.129 (ens33) are listening. The netstat output shows that the process with PID 12187 (nc) is listening on port 6666 only to the IP address 192.168.207.129 (i.e., the ens33 interface).

To save the output of the netstat command for later examination, the following command can be used:

```shell
netstat -tunlp > netstat_out.txt
```


---
## ss Command

The “ss” command is used in Linux to display socket statistics and is a more modern alternative to the netstat command. “ss” quickly and efficiently displays open sockets on the system, providing information such as network connections, listening ports, and socket statistics.

Some commonly used parameters of the “ss” command and their explanations are as follows:

- `-n` : Returns numeric values without resolving symbolic names (e.g., hostnames or port names).

- `-r` : Performs reverse name resolution, converting IP addresses to host names.

- `-t` : Displays TCP sockets.

- `-u` : Displays UDP sockets.

- `-l` : Displays listening sockets only.

- `-a` : Lists both active (established) and passive (listening) sockets.

- `-p` : Displays the PID and program name of the process that opened each socket. This requires root privileges.

- `-e` : Provides detailed information, showing advanced socket details.

- `-o` : Displays additional information, including timeout values for sockets.

- `-m` : Displays memory-related information.

- `-i` : Displays TCP protocol-specific fields from network packets, such as window size and number of retransmissions.

- `-4` : Displays IPv4 sockets only.

- `-6` : Displays IPv6 sockets only.

- `-s` : Summarizes socket usage statistics.

- `-d` : Lists only sockets without connections (e.g. UDP or TCP sockets that are not in LISTEN state).

- `-K` : Displays TCP keep-alive parameters.

To list both listening and established TCP and UDP sockets without symbolic name resolution, use the following command:

```txt
ss -atun
```

![](images/module-407-023.png)


For filtering and querying, the "ss" command is very flexible. By combining different parameters according to specific needs, more effective results can be obtained. For example, "ss -patun sport = :6666" can be used to show all of the TCP sockets that are listening on a specific port.


![](images/module-407-022.png)


In this example, the -p parameter was added to include the process listening on the socket, and then the “sport=:6666” filter was used to display information about the socket listening on port 6666.

Some useful filters that can be used with “ss” include:

- `sport` : Source port

- `dport` : Destination port

- `src` : Source IP address

- `dst` : Destination IP address

- `state` : Socket State (listen, established etc.)

The “ss” command is a powerful tool for monitoring network status and diagnosing issues. The examples shown here are just a few of the basic uses; exploration of advanced examples of other “ss” parameters is recommended for more in-depth learning.


---
## strace Command

The strace command is used to trace all system calls and signals made by a Linux process or command. System calls are low-level operations that programs use to request services from the operating system (e.g., open a file, send data over the network, start a new process). The strace command shows the details of these calls, the order in which they occur, their return values, and the parameters used in the calls.

For example, to trace the “nc” application (PID 12187) as shown in the output of the “ss” command, run below command:

```txt
strace -p12187
```

Once this process is started, another command line is opened and a telnet connection is made to port “6666”. After sending the message “hello from letsdefend” to the socket, the output of the “strace” command is as follows:


![](images/module-407-024.png)


As shown here, strace can be used to monitor what processes are doing in the background.

Applications that are suspected of misbehavior can also be monitored using strace. To run an application under strace and observe its real-time behavior, enter the application name as an argument:

```shell
strace ss -patun sport = :6666
```

The output shows the system calls made by the “ss” tool during execution:


![](images/module-407-026.png)


---
## ltrace Command

The ltrace command traces dynamic library calls made by programs. It shows the use of high-level library functions (e.g., printf, malloc, fopen) and their parameters and return values. While ltrace can also trace system calls, its primary purpose is to trace library function calls.

In the screenshot below, the same activity analyzed with strace on the nc process is now analyzed with ltrace:


![](images/module-407-025.png)


---
## Conclusion

Dynamic capture in Linux is a critical process for continuously monitoring system and application performance, detecting security threats, and analyzing network activity. It provides valuable insight for system administrators and security professionals to quickly identify anomalous behavior on systems.

This section discussed the netstat, ss, strace, and ltrace commands. The next section will cover `Copy and Duplicate on Linux` .


# Copy and Duplicate on Linux
---

Copy and Duplicate is an important step in digital forensics because it can be used to capture the state of the system at run-time and possible evidence in memory, resulting in irrefutable evidence.


---
## Protection of Data Integrity

In digital forensics investigations, any action taken on the original data may compromise the integrity of the data. For this reason, analysis is performed on copies.

In the field of digital forensics, it is critical to ensure that the evidence is original and unaltered, maintaining data integrity.

Data integrity is important to maintain the reliability of evidence and the validity of forensic analysis. Altered or corrupted evidence can lead to false conclusions. Moreover, repeatability is important so that different forensic experts can analyze the same evidence and reach the same conclusions.

Data integrity can be affected by many factors. Hardware failures, software bugs, intentional tampering, and accidental modifications can lead to data loss or corruption. Various measures can be taken to minimize these risks:

- `Backups` allow recovery in case of data loss or corruption.

- `Hash values` are used to verify whether data has been altered.

- `Write protection` and forensic analysis tools also help protect data integrity.

Data integrity is not only a technical issue but also a legal one. In many countries, there are legal regulations in place to protect the integrity of digital evidence. These regulations specify procedures for collecting, storing, and analyzing evidence, and forensic scientists must comply with these regulations.

In conclusion, data integrity is the cornerstone of digital forensics investigations. It is important to consider the technical and legal aspects and take the necessary measures to protect data integrity. This ensures the reliability of evidence and the validity of forensic investigations.


---
## Data Acquisition Methods


#### Bit-Level Copy

An exact copy of physical or logical disks is made at the bit level (as a disk image). This method allows copying all data, configuration files, and hidden partitions on the disk.

The copy process transfers data from a source to a destination. The source and destination can be various data storage media such as hard disk drives, memory devices, or files.

A bit-level copy operation copies each bit of data individually. A unit of data can contain multiple bits, such as a byte (8 bits), a word (16 bits) or a dword (32 bits).

Bit-level copying can be performed using various methods. The most common methods are:

- `Sector Copy:` This method copies each sector (512 bytes) on a disk one by one.

- `File Copy:` This method copies all data in a file.

- `Memory Copy:` This method copies all data in the memory of a computer system.

Errors can occur during the bit-level copy process. Error detection algorithms are used to detect and correct these errors.


#### Advantages of Bit-Level Copying

- Bit-level copying creates an exact copy of the source. This means that, unlike other copy methods, it can also copy deleted or corrupted data.

- Bit-level copying is more reliable than other copying methods. Error detection algorithms make it possible to detect and correct errors.


#### Disadvantages of Bit-Level Copying

- Bit-level copying is more complex than other copying methods. It may require specialized software and hardware.

- Bit-level copying takes more time than other copying methods. This can take a long time for large amounts of data.


#### Selective Copy

It is the process of copying specific files or folders. Important documents, emails and other critical files can be copied using this method.


---
## Duplication Tools

There are many duplication solutions offered for the Linux operating system.

`Note` : The solutions described in this module were chosen because they are widely used and require little or no installation.


#### dd Command

The "dd" command is almost as old as Linux and still successfully copies data for various purposes in countless scenarios.

It stands for "data duplicator", but is also referred to as "disk dump", "data description", etc. in various sources. The "dd" command is used for low-level data processing by converting and copying files. It is particularly effective for tasks such as directly copying byte blocks, creating disk images, transferring data between disks, making system backups, and recovering deleted files.

Before learning more about using the "dd" command, it is important to understand how Linux disks work. In Linux systems, essentially everything is a file. Therefore, the physical disks attached to the system are also treated as files in Linux. In Linux, the "lsblk" command is used to view the physical disks attached to the system:

```txt
lsblk -tf
```

![](images/module-407-027.png)


The command output shows the snap packages added to the system. There is a disk named sda and it has three different partitions, the first partition (sda1) is unused, the second partition (sda2) uses the FAT32 file system and is the boot partition, the third partition (sda3) uses the ext4 file system and is the root directory.

The "dd" command is actually very simple to use. The "if" parameter (the input file) specifies the source, and the "of" parameter (the output file) specifies the destination. In addition, the bs (block size) parameter can also be specified.

```shell
dd if=/dev/sda of=/home/letsdefend/dev_sda_image.raw
```

In the above example, the "/dev/sda" directory on the system is copied to "dev_sda_image.raw" under "/home/letsdefend", i.e. it is imaged. In this way, the entire physical disk "/dev/sda" is imaged. Another example usage is as follows:

```shell
dd if=/dev/sda3 of=/home/letsdefend/dev_sda3_image.raw
```

In this example, the directory "/dev/sda3" on the system is copied to the file "dev_sda3_image.raw" under the directory "/home/letsdefend", i.e. an image is created. This time, only one partition of the disk is imaged, not the whole disk.

When the "dd" command reads data from the source and writes it to the destination, it does so in chunks of a certain size. These chunks are called "blocks", and the block size is 512k unless otherwise specified. While this size is a very reliable value, it can increase the processing time for very large disks/files. This is because if you want to move terabytes of data in 512k blocks, the disk will have to access a significant amount of I/O (input/output).

Some hardware is optimized for certain block size values, and sizes outside of these values can cause serious performance problems.

Block sizes that are too large will cause excessive consumption of system resources. It is undesirable to quickly consume resources such as RAM, CPU, etc. in the system and cause performance problems.

On today's hardware, block sizes of 4MB give optimal results ("bs=4M").

An example "dd" command using the block size value is as follows:

```shell
dd if=/dev/sda3 of=/home/letsdefend/dev_sda3_image.raw bs=4M
```

The "dd" command has many features and parameters.

The "count" parameter specifies the number of blocks to copy. For example, a "dd" command with the parameters "bs=4M count=10" will copy 10 of the 4 megabyte blocks (i.e. the first 40 megabytes of the source) and then stop.

The "seek" parameter can be used to specify how many blocks should be left in the destination file before starting the write operation. For example, if a "dd" command is executed with the parameters "bs=4M seek=10", 10 4M spaces will be left empty at the beginning of the destination file, and then the data read from the source will be written.

The "skip" parameter can be used to specify how many blocks in the source file are skipped and then the data is read. For example, if a "dd" command is executed with the parameters "bs=4M skip=10", the data will be read after skipping 10 blocks of 4M in the source file.

The "dd" command, with its simplicity and power, is one of the DFIR analyst's greatest helpers in all copy&duplicate operations.

In practice, the system to be examined is booted with a live system that contains the "dd" command, a second disk is inserted into the system to which the copies will be transferred, and the data on the disk(s) of the suspect system is transferred to this disk.

Since the "dd" command operates at the bit level, it does not regard whether the source is a file system or not, and performs the copy operation.


#### dcfldd Command

The "dcfldd" command is a data copying tool commonly used in digital forensics, developed as a variant of the "dd" command. "dcfldd" was originally developed by the U.S. Department of Defense Computer Forensics Lab (DoD Computer Forensics Lab) and adds some important features that can be useful for digital forensics.

These features are:

- `Hash Support` : "dcfldd" can calculate the hash of the data (MD5, SHA-1, SHA-256, etc.) in real time during the data copy process. This feature is useful for data integrity verification purposes.

- `Multiple Output Support` : "dcfldd" can write data to multiple output points simultaneously, saving time when the same data needs to be copied to multiple locations.

- `Progress Indicator` : "dcfldd" displays progress and speed during the copy process, giving the user an indication of how long the process will take, especially for large data copies.

- `Flexible Block Sizes:`dcfldd" supports different block sizes for input and output. This provides flexibility, especially when processing data blocks of different sizes.

- `Data Validation:` After the copy operation is complete, "dcfldd" can verify the copied data against the source. This feature plays a critical role in maintaining data integrity.

The hash support alone makes 'ddfcdd' a valuable tool.However, its main drawback is that it is not included by default in many distributions. This can make it difficult to use, especially in situations where installing a tool is risky or technically impossible, such as when the system must remain operational without shutdown.


#### CloneZilla

Clonezilla is free and open-source software designed for cloning partitions or full disks. It can be used for various tasks such as system backups, full system recovery, disk cloning, and distribution. There are two main versions: “Clonezilla Live” and “Clonezilla SE (Server Edition)”. “Clonezilla Live” runs from a live CD/USB for single-computer cloning, while “Clonezilla SE“ enables cloning of multiple computers simultaneously.


![](images/module-407-028.png)

( Image Source : https://clonezilla.org/screenshots/?in_path=/00_Clonezilla#07_clonezilla-live-image-or-onthefly.png )


In digital forensics, preserving the integrity of potential evidence is critical. Clonezilla ensures this by performing bit-by-bit copying to create exact, unchanged copies of disks or partitions, safeguarding the original data during analysis.

`Hash Verification` : Clonezilla can generate hash values (e.g., MD5 or SHA256) of the disk images it creates. This verification is vital for ensuring the integrity of the image, confirming that it has not been altered, and maintaining its admissibility in forensic processes.

Clonezilla supports multiple file system formats, allowing it to clone disks from various operating systems. This versatility is beneficial for DFIR (Digital Forensics and Incident Response) experts, who can collect data across different platforms.

The disk images created by Clonezilla can be safely analyzed, enabling forensic experts to perform necessary investigations without the risk of tampering with original evidence. These images are also crucial for incident response and recovery efforts.

This section has discussed copy and duplication operations on Linux systems using tools like “dd”, “dcfldd”, and “Clonezilla”. The next section `Secure Data Copy Tools for Linux,` will further explore these concepts.


# Secure Data Copy Tools for Linux
---

In some cases, it may be necessary to copy individual files or folders rather than entire disks or partitions. This process may also need to be done over a network. Tools such as “rsync” and “scp” can help perform these tasks safely and reliably.


---
## rsync

rsync (remote synchronization) is a command-line tool for Unix and Unix-like systems, used to efficiently synchronize files and directories between two locations. It can operate on both local and remote file systems.

The use of delta copy is one of the key features of rsync. This technique minimizes bandwidth by transferring only the changes made to files, rather than copying entire files. rsync calculates the differences between the source and destination files, sending only the modified parts.

Some other important features of rsync include:

- Customization options for excluding files, preserving file permissions, and setting various transfer parameters.

- Secure file transfers via SSH (Secure Shell), which ensures that data is transmitted over an encrypted channel.

- The ability to resume interrupted transfers from where they left off.

Here is an example of how to use rsync to copy a directory to a remote server:

```txt
rsync -avz -e ssh  /home/letsdefend/ ldadmin@192.168.100.1:/letsdefend/backups/
```

Explanation of the parameters used in the command:

- `-a (archive):` Recursively copies directories and preserves attributes like permissions, symbolic links, and file properties.

- `-v (verbose):` Provides detailed information about the transfer process.

- `-z (compress):` Compresses the data during transfer to save bandwidth.


---
## scp

scp (Secure Copy Protocol) is a command-line tool for securely copying files between two computers on a network. It encrypts the file transfer using the SSH (Secure Shell) protocol, ensuring the security and privacy of the files. "scp” can be used to transfer both files and directories, and is often preferred by users who want to secure file transfers. Below are two usage scenarios:


#### Scenario 1: Copying a directory from a target system to your local machine

Suppose your system is at IP address “192.168.1.1” and you want to copy the `forensic_files` directory from a system under investigation with IP address “192.168.1.2”. The command would be:

```txt
scp -r root@192.168.1.2:/root/forensic_files/  forensic_files_from_192_168_1_2
```

This command copies the `forensic_files` directory from the /root directory of the inspected machine to your local working directory. The `-r` flag ensures that subdirectories are included in the transfer.


#### Scenario 2: Sending a directory from your local system to a target system

Now suppose you want to send the `forensic_tools` directory from your system to the target system. The command is:

```txt
scp -r  forensic_tools root@192.168.1.2:/root/
```

This command will send the entire `forensic_tools` directory (with all subdirectories) to the `/root` directory of the target system under investigation.


---
## Conclusion

Data copying and duplication are essential components of data collection and management, especially in the context of Linux systems and digital forensics. These operations play a key role in maintaining the integrity of data while ensuring that backup and disaster recovery plans are effectively implemented.

It's equally important to preserve the forensic value of the data that is copied or duplicated. Different countries have varying rules regarding how forensic data should be handled, so it’s crucial to familiarize yourself with these regulations before performing any digital forensics tasks. Ensuring proper handling of evidence is vital for its admissibility in legal processes.


# Linux Data Acquisition
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/linux-data-acquisition"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


