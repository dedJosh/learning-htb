<!-- htb-academy-module: 350 -->

# About This Module
---

SOC analysts encounter many technologies and systems due to the nature of their work. They should be familiar with these systems they encounter. One of these systems is Linux. The skills of an SOC analyst without Linux knowledge may be quite inadequate as having some Linux knowledge is very important for the SOC analysts.

Being able to use Linux or run some useful Linux commands make SOC analysts’ job much easier for detecting and preventing attacks in a timely manner. The useful linux operating system strengthens the SOC analysts’ hand and increases his motivation. It saves time and provides effective solutions to problems in a short time. In addition, since there may be Linux devices in the organization, a Linux host review may be required from time to time. It is necessary to have a certain level of linux knowledge in order to carry out these examinations.

If you're familiar with how Linux works, OS fundamentals, and commands. You can quickly review and skip this training.

In this training, there are basic linux topics that all cyber security industry employees, especially SOC analysts, should know. It is highly recommended that candidates should follow all the training modules so that they can have knowledge on the basics of the Linux Operating System.


# Introduction to Linux
---

#### What is Linux?


Linux is one of the kernel software, which is the most basic part of computer operating systems. It is a free software project released under the GNU General Public License version 2 and developed under the umbrella of the Linux Foundation. The name Linux was given by its first developer, Linus Torvalds, in 1991. `(Source : Wikipedia)`


#### Purpose of Use of Linux


Linux can be used for many purposes due to its nature. Linux is free and open source software.


Free software means software that respects the freedom of users and the community. Open source means that users have the freedom to run, copy, distribute, review, modify, and improve a software. So free software is not a question of price, it's a matter of freedom.


(Source : gnu.org)


When you want to use Linux, you can install and use it without any license fee. Linux has a flexible structure. If you are wondering how the operating system works, you can examine this issue in depth with Linux. The open-source code of Linux allows you to work on it more comfortably.


#### Uses of Linux


Linux has the potential for being widely used. In the structure of Linux, it has the ability to work with processors with very high processing power, as well as limited processing power. Therefore, the usage areas of Linux vary widely. It is widely used in server systems, personal computers, devices hosting embedded systems, smart devices, and mobile devices.


#### Benefits of Linux


Linux is a user-friendly operating system that provides many benefits to its users. This training explains the importance of Linux from the cyber security perspective.


Linux is famous for its command line. The power of the command line is an opportunity for cybersecurity professionals working in the cybersecurity industry because the use of Linux's command line can make many things easier and provide flexibility in application practice in cyber security projects and operations. It can save time. SOC analysts usually work on high dimensional data and Linux can easily handle the use of high dimensional data with the command line. So, it may always be beneficial for SOC analysts to have a Linux operating system at hand.


#### Common Linux distributions


There are many different versions of Linux suitable for every type of user. Each of these versions is called a distribution, or simply a distro. The most popular and frequently used Linux distributions are as follows:


- Ubuntu

- CentOS

- Fedora

- Debian

- Red Hat Enterprise Linux

- Linux Mint

- Open SUSE

- Manjaro


There are a number of Linux distributions and the new ones keep being published day by day. In order to see and examine the Linux distributions, you can refer to the distrowatch.com web address.


This part of the training gives an overview of Linux. The next part of the tutorial describes the file system of Linux.


# Linux File System Hierarchy
---


#### What is Filesystem Hierarchy?

As in every operating system, Linux has a filing system as well. Everything in the Linux operating system consists of files. When all the files come together, they form all the components of the operating system. Files are in a grouped order by directories. In Linux, directories are in a hierarchical order. Hierarchical order means that one directory can be above or below another. In the Linux operating system, the directory structure must conform to a certain standard. The main directories in Linux and what they are used for are explained below.


#### "/" - Root Directory


The directory used as the top directory in the entire file hierarchy in Linux is the "Root Directory". The root directory is expressed with “/” and each directory to be written to the right is under the root directory. For example, the “/bin” directory means the directory named "bin” under the “/” directory. In other words, a parent directory of the "bin" directory is the "/"(root directory).


![](images/module-350-001.png)


#### /bin Directory


It is the directory where the binary files of the executable commands are located. The executable binary files of the basic commands are located under this directory.


#### /boot Directory


The files that are needed when the operating system is first turned on, during the loading of the kernel are located under the boot directory.


#### /dev Directory


The /dev directory contains the device files on the system that are recognized by Linux. Access to the disks on the system is made under this directory. For example “/dev/sda1” refers to a device. This device is a disk or a disk partition.


#### /etc Directory


The /etc directory is the directory that contains the configuration files on the system. It is one of the most important directories on Linux in terms of security. For example, the encrypted version of the users' passwords is kept under this directory. This file is explained later in the training.


#### /home Directory


The /home directory is the directory where users have various personal files. Downloaded files, documents, and user-specific files can be found under this directory. Since the files under this directory can give an idea about the user, they may be of interest to attackers in terms of security. Therefore, it is one of the directories that the SOC analyst should carefully examine. The size of this directory may vary depending on the user's activity. By default, when a new user is created, a new directory belonging to the user is created in the "/home" directory. However, because it is not mandatory, attackers do not usually create a new directory under the "/home" directory for newly created users.


#### /lib Directory


Under the /lib directory, there are the library files used by the executable binaries in the system.


#### /media Directory


The /media directory is the directory where the removable media, such as CD-ROM and USB, are mounted.


#### /mnt Directory


The /mnt directory is the directory where the temporarily mounted file systems are located.


#### /opt Directory


The /opt directory is the directory where the application software needed to be installed on the system additionally.


#### /proc Directory


The /proc directory is the directory that contains the files that hold information about the current status of the running processes on the system.


#### /root Directory


The most authorized user in Linux is the "Root" user. The root user also has a directory that contains its own files, like other users on the system. This directory is the "/root" directory. This directory can contain critical information just like any other user directory. Therefore, SOC analysts should control access to this directory separately.


The "/root" directory should not be confused with the "/" directory. The “/” directory is the topmost directory on the system. The “/root” directory is a directory under the “/” directory and belongs to the root user. Information about the root user and other users is explained in the following sections of the training.


#### /run Directory


The /run directory is the directory that holds information about the running system since the last boot of the system.


#### /sbin Directory


The /sbin directory is the directory where the binaries of executable commands are located. Usually, only the root users can run executable binaries under this directory.


#### /srv Directory


The /srv directory is the directory that contains the data for the services offered by the system. For example, the data of services such as TFTP or FTP are located under this directory.


#### /tmp Directory


The /tmp directory is the directory where temporary files are stored. Usually, the files under the "/tmp" directory are deleted during the system reboot. When analyzing a live Linux system, the cyber security specialist who responded to the incident should examine the "/tmp" directory in order to access critical data that may be deleted.


#### /usr Directory


The /usr directory is the directory containing executable binaries, libraries, and other files that all users of the system can access with read-only privileges.


#### /var Directory


The /var directory is known as the variable directory and contains system logs, files for tracking user activity, and cache files. It contains the logs that must be checked by the SOC analyst. According to the logs in the "/var" directory, the SOC analyst can see the unauthorized access to the system and take the necessary action.


In this part of the training, it is explained for what purpose each directory in the Linux file system hierarchy is used and what type of files it contains. In the next part of the training, the command line and basic commands are explained in practice.


# Basic Terminal Commands - 1
---


#### What is the Command Line?

The command line is an intermediary program that receives commands from the user via the keyboard and transfers the commands to the operating system for execution. The command line in Linux is called "shell". There are many types of shells supported on Linux.


In this training, "bash" is used as the shell type and “Debian” is used as the Linux distribution.


When a command line window is opened on Debian, the following window pops:


![](images/module-350-002.png)


#### Command Line Structure

When the command line window is opened, we see a structure with a cursor waiting for a command from the user. This structure is as follows:


```txt
username@hostname:current_directory$
```


In this structure, the part before the "@" sign represents the username. The part from the "@" sign to the ":" sign represents the hostname. The part from the “:” to the “$” sign indicates which directory it is being worked on. The "$" sign on the far right is the last element in this structure. In the command line of the root user, who is the most authorized user in the system, the "#" sign is used instead of the "$" sign at the end of this structure.


![](images/module-350-023.png)


So far, we have tried to get to know Linux, what the command line is, and its components. Now, we are ready to use the Linux command line and execute the commands. Before applying the basic commands, we need to learn those commands that Linux offers us. There are too many commands and parameters on Linux and it is not possible, and not necessary, for us to keep all these commands in mind. It is sufficient for us to see and learn detailed information about the commands in case needed.


#### whatis Command


The whatis command allows us to view a single line of brief information about commands running on the command line. For example, let's execute the whatis command itself together with the whatis command:


![](images/module-350-022.png)


As you can see in the screenshot above, we printed the one-line description of the whatis command to the screen.


#### help Command


The help command is one of the information commands that gives a more detailed output than the whatis command. For example, let's look at the help output of the "cd" command, which allows us to change the directory:


![](images/module-350-021.png)


We can see the parameters and explanations of the cd command on the screenshot above.


#### man Command


The man command is the command that provides the most detailed information about the commands and programs on the command line. It has a specific writing format. It offers very detailed content from descriptions to parameters. For example, let's see the man page of the whatis command:


![](images/module-350-020.png)


#### pwd Command


The pwd command stands for "print working directory". It is the command that shows the working directory. For example, let's run the pwd command and see the output:


![](images/module-350-019.png)


As seen in the command output, the pwd command output is "/home/debian/training".


You can use this interactive shell for practice:


<iframe src="https://bellard.org/jslinux/vm.html?cpu=riscv64&url=fedora33-riscv.cfg&mem=256" style="flex:1;" frameBorder="0" allowfullscreen></iframe>


#### cd Command


The cd command is the command to switch between directories. It stands for "change directory". When switching between directories with the cd command, the path of the target directory must be specified. There are two methods for specifying this path:


#### a. Absolute Path


Absolute path is a notation written to indicate all subdirectories from the root directory ("/") to the current directory. For example, let's say our current directory is “/home/debian/training/” and let's go to the directory named “letsdefend” with the cd command. Let's give absolute path when executing the cd command:


![](images/module-350-018.png)


As seen in the image above, the directory has been changed by giving absolute path to the cd command. The change in the path section on the command line has been seen.


#### b. Relative Path


Relative path, unlike absolute path, is to write the part after the current directory instead of typing the full path of the directory to be traversed from the root directory(“/”). If we apply the above example using relative path, we need to execute the command as follows:


![](images/module-350-017.png)


In both examples shown above, the same directory change was made, but two different methods were used as a method. These methods may not be practical sometimes and needed to apply shorter directory change commands. In this case, there are some conveniences that can be applied.


#### Changing directory with current directory (".") sign


The “.” sign indicates the current directory. For example, let's say the directory we are in is “/home/debian/training/”. To change the directory with the “.” sign, the command should be executed as follows:


![](images/module-350-016.png)


Here, our current directory in the absolute path is “.”, and we did the same directory change operation with a shorter command.


d. Changing directory with parent directory (“..”) sign


With the ".." (parent directory) sign, we can switch to a parent directory of the current directory. For example, let our current directory be “/home/debian/training/letsdefend” and move to the parent directory “/home/debian/training/” with the parent directory (“..”) sign:


![](images/module-350-015.png)


As seen above, since the ".." parent directory sign means a parent directory of the current directory, we could easily switch to a higher directory with a short command.


e. Switching to the home directory with the home directory (“~”) sign


With the "~" (home directory) sign, it is possible to switch to the home directory of the current user. For example, let our current directory be “/home/debian/training/” and change to the user's home directory with the “~” sign:


![](images/module-350-014.png)


As seen in the image above, we have provided the change to the home directory with the "~" sign.


f. Switching to the last directory with the Previous directory sign (“-”)


With the “-” (previous directory) sign, it is possible to switch to the previous directory, regardless of which directory it is. For example, let our current directory be “/home/debian/” and move to the previous directory with a “-” sign:


![](images/module-350-013.png)


As seen in the image above, we were able to switch to the previous directory with the "-" sign. The target directory does not need to be a parent or a child directory when changing the directory with this sign. It can be any directory. If the same command is applied again (cd -) it will change to the previous directory “/home/debian/”:


![](images/module-350-012.png)


#### ls Command


The ls command is the command to list directories and files. With this command, directories and files under a directory can be viewed. It is one of the most important commands. It can have a very functional use with its parameters. For example, let's run the ls command in the "/home/debian/training/" directory and see the directories and files under it:


![](images/module-350-011.png)


As seen in the image above, there are 2 files and 1 directory under the "/home/debian/training/" directory.


If we use the ls command without giving any parameters, it will list the current directory. If we give a different directory, it will list in the directory we have given:


![](images/module-350-010.png)


As seen in the image above, a listing has been made in the "/home/debian/training/letsdefend/" directory.


#### a. Viewing hidden files and directories with the ls command


The ls command does not show hidden files when used without parameters. In order to see hidden files, the ls command must be given the "-a" parameter:


![](images/module-350-009.png)


The difference between the display of hidden files and normal files is the "." sign in the beginning. As seen in the image above, hidden files were not displayed when the ls command was used without the "-a" parameter.


#### b. Getting detailed information about directories and files with the ls command


When the ls command is used with the "-l" parameter, it provides detailed information about the files/directories it lists. This information includes the permissions of the file/directory, the owner of the file/directory the name of the user, the owner of the file/directory the name of the group, the size of the file/directory, the date the file/directory was last modified, and the name of the file/directory. For example, let's execute the command in the "/home/debian/training/" directory:


![](images/module-350-008.png)


As seen in the image above, we have obtained detailed information about the files/directories. In this list form, the permissions of the file/directory can be seen in the first part (far left).


File permissions are very important in Linux. File permissions will be explained later in the training.


#### c. Using multiple parameters with the ls command


It is possible to obtain the desired output by using more than one parameter while executing the ls command. For example, we can use the "-a" and "-l" parameters together to see detailed information about both regular and hidden files:


![](images/module-350-007.png)


#### touch Command


The touch command is the command to create a new empty file via the command line.


![](images/module-350-006.png)


As seen in the image above, the directory was found to be empty with the "ls" command. A new empty file named “newfile” was created with the touch command. The output of the "ls" command shows that our file was created successfully.


#### mkdir Command


The mkdir command is the command to create a new directory. It stands for "make directory".


![](images/module-350-005.png)


As seen in the image above, the mkdir command was used to create a single directory with a single parameter. It is possible to create multiple directories at once with the mkdir command:


![](images/module-350-004.png)


As seen in the image above, multiple directories can be created at the same time with a single mkdir command. It is possible to create nested directories with the mkdir command. Nested directories can be created when the mkdir command is used with the "-p" parameter:


![](images/module-350-003.png)


As seen in the image above, the "directory5" directory in the "directory4" directory was created with the "-p" parameter.


# Basic Terminal Commands - 2
---

#### mv Command


The mv command is the command used to rename and move files. With the mv command, we can change the file name as follows:


![](images/module-350-054.png)


As seen in the image above, first, the old file name is written as a parameter after the mv command. As the second parameter, the new file name is written.


In file transfer operations with the mv command, after the mv command, the path where the source file is located is given as the first parameter, and the destination path is given as the second parameter. For example, let's move the "movedfile" file under the "soc" directory to the directory named "incident":


![](images/module-350-053.png)


As seen in the image above, the file named "movedfile" in the "soc" directory under the home directory has been moved to the directory named "incident" under the home directory.


#### cp Command


The cp command is the command used in file/directory copy operations. The first parameter in the cp command is the path of the file/directory to be copied. The second parameter is the target path. For example, let's copy the "copyfile" file under the "incident" directory to the "soc" directory:


![](images/module-350-052.png)


It is possible to copy nested directories with the cp command. The "-r" parameter should be used for this operation. For example, let's copy the "directory4" directory under the "soc" directory to the "incident" directory:


![](images/module-350-051.png)


As seen in the image above, when the cp command is executed without the “-r” parameter, a warning will appear stating that there is a directory under the target directory. When the missing parameter is added and the command is applied, the directory copying process is completed successfully.


#### rm Command


The rm command is the command used to delete files and directories. For example, let's delete the file "file1" under the "soc" directory:


![](images/module-350-050.png)


As seen in the image above, the file "file1" was given as a parameter to the rm command and the deletion was successful.


When deleting directories with the rm command, the "-r" parameter should be used additionally. For example, let's delete the directory named "directory1" under the "soc" directory:


![](images/module-350-049.png)


As seen in the image above, the "directory1" directory was successfully deleted by using the rm command with the "-r" parameter.


#### cat Command


The cat command is the command used for reading from the file. The path of the file to be read is given as a parameter. For example, let's read the file named "message":


![](images/module-350-048.png)


As seen in the image above, the content of the file named "message" has been successfully printed on the screen.


#### echo Command


The echo command is the command used for printing to the screen. For example, let's print "BlueTeam" to the screen with the echo command:


![](images/module-350-047.png)


You can use this interactive shell for practice:


<iframe src="https://bellard.org/jslinux/vm.html?cpu=riscv64&url=fedora33-riscv.cfg&mem=256" style="flex:1;" frameBorder="0" allowfullscreen></iframe>


When the echo command and redirection operators are used together, printing to the file can be done. These operators are the “>” and “>>” operators. The “>” operator prints the value of the parameter given to the echo command to the file in the parameter that follows it. For example, let's print the phrase "Hello Linux" in an empty file:


![](images/module-350-046.png)


As seen in the image above, the phrase "Hello Linux" has been successfully written to the empty file named "note". If the target file content is full, the “>” operator deletes the existing text and prints the specified new expression to the file. For example, let's print "Hello SOC Analyst" to the same file this time:


![](images/module-350-045.png)


As seen in the image above, the old text was deleted and the new text was written in its place.


When printing to a file with the “>” operator, if the target file does not exist, it is created and the content is saved in the created file.


If you want to keep the old text by adding to the end of the existing file content, the “>>” operator should be used. For example, let's do additional printing to the file used in the example above:


![](images/module-350-044.png)


As seen in the image above, the old text and the new text can be found together.


#### more Command


The more command is a command that allows reading the contents of long files. For example, let's read the file named “wordlist.txt” with the “more” command:


![](images/module-350-043.png)


After executing the more command, an environment where we can examine interactively opens:


![](images/module-350-042.png)


In this section, the beginning of the file content is on the screen. The expression “%” in the lower-left indicates which part of the file is read as a percentage. There are two conveniences for reading in this interactive environment. These are the "Enter" and "Space" keys on the keyboard. The file can be read by scrolling down line by line with the "Enter" key. A new page comes up with the "Space" button.


![](images/module-350-041.png)


Pressing the "q" key is sufficient to exit the interactive environment that opens with the application of “more” command.


#### wc Command


The wc command is a command that counts the number of lines, the number of words and the number of characters in the file content. For example, let's see the total number of lines in the file named “wordlist.txt”:


![](images/module-350-040.png)


As seen in the image above, we learned the total number of lines in the file content by using the wc command with the "-l" parameter.


Let's see the total number of words in the same file:


![](images/module-350-039.png)


As seen in the image above, we learned the total number of words in the file content by using the wc command with the "-w" parameter. The reason why the total number of lines in the previous example and the total number of words in this example are the same is that there is one word in each line in the file.


Let's see the total number of characters in the same file:


![](images/module-350-038.png)


As seen in the image above, we learned the total number of characters in the file content by using the wc command with the "-m" parameter.


#### head Command


The head command is the command used to see the lines at the beginning of the file. The “-n” parameter of the head command allows to see any number of lines. For example, let's see the first 5 lines of the file named “wordlist.txt”:


![](images/module-350-037.png)


As seen in the image above, we successfully printed the first 5 lines on the screen.


#### tail Command


The tail command is the command used to see the lines at the end of the file. The "-n" parameter of the tail command allows to see the desired number of lines. For example, let's see the last 5 lines of the file named “wordlist.txt”:


![](images/module-350-036.png)


As seen in the image above, we have successfully printed the last 5 lines on the screen.


#### grep Command


The grep command is a command to search within a file. The word/words to be searched are given as parameters. For example, let's see the lines containing the word "letsdefend" in the file named "wordlist.txt":


![](images/module-350-035.png)


As seen in the image above, the lines containing the word "letsdefend" in the "wordlist.txt" file were successfully printed on the screen.


#### sort Command


The sort command is the command to sort the contents of the file alphabetically. For example, let's have a file named "list" like the one below:


![](images/module-350-034.png)


Let's sort the contents of the "list" file alphabetically with the sort command and print it to the screen:


![](images/module-350-033.png)


As can be seen in the image above, the file content has been successfully sorted alphabetically.


#### uniq Command


The uniq command is used to reduce successive same values ​​to a single value in the file content. For example, let's execute the uniq command on the "list" file:

![](images/module-350-032.png)


As can be seen in the image above, the consecutive word "investigation" was printed on the screen once and the command ran successfully. If all repetitive words, including all non-sequential words in the file content, are wanted to be printed on the screen once, sorting should be done first by applying the sort command, and then the uniq command should be applied. It is possible to do all these operations with a single command. "|"(pipe) sign should be used to perform this operation with a single command. The pipe(“|”) sign allows you to give the output of one command as input to another command. Pipe(“|”) gives the output of the command on the left as input to the command on the right. For example, let's use the "|"(pipe) sign on the "list" file:


![](images/module-350-031.png)


As can be seen in the image above, all the repeating words in the "list" file were merged into one and successfully printed on the screen.


#### date Command


The date command is the command that displays the system's date and time.


![](images/module-350-030.png)


#### uptime Command


The uptime command is the command that shows how long the system has been up.


![](images/module-350-029.png)


As seen in the image above, the system has been operating for 18 hours and 43 minutes.


#### history Command


The history command is the command that shows the history of commands executed on the command line. For example, let's execute the history command:


![](images/module-350-028.png)


![](images/module-350-027.png)


As seen in the image above, the last command applied is the history command, and there were 1474 applied commands. Because the command history is long, only the last commands are shown. While the History command is running, it reads the list of commands executed from a file and prints it to the screen. This file is the ".bash_history" file that is hidden under the user's home directory. Obtaining the command history from this file is very important for linux host analysis. Based on which commands are executed in the system, attack can be detected and important clues about the attacker can be obtained. For example, critical information such as the IP address of the command and control server that the attacker used to send commands to the system can be found in the command history. It is recommended that the SOC analyst carefully review this file.


#### find Command


The find command is the command used in file searches. With the find command, you can find out whether the searched file exists under a certain directory. For example, let's see if the file named "message" exists under the "training" directory:


![](images/module-350-026.png)


As seen in the image above, the file named "attack", which is a non-existent file, was searched and could not be found. Then the file named “message” was searched and found. It is also possible to search for a specific file type with the find command. For this, the "-type" parameter should be used. For example, let's see if the directory named "letsdefend" exists under the "training" directory:


![](images/module-350-025.png)


As seen in the image above, it was specified that a directory(d) type search will be made for the type parameter. The searched directory was found successfully.


#### file Command


The file command is the command that shows the file type. In Linux, file extensions are represented. It is the header information of the file that determines the file type. The file command determines the file type according to the header information and prints it to the screen. For example, let's look at the type of file "letsdefend.txt":


![](images/module-350-024.png)


As seen in the image above, although the file extension is ".txt", the file is not a text file, the type of the file is seen as "JPEG".


In this part of the training, the basic commands are explained with some practices. The commands described have many parameters. If necessary, it is recommended to examine the parameters of the commands from the man pages. The next part of the training explains file permissions.


# Permissions Management
---

#### File permissions


On Linux, each file has permissions. With these permissions, users are authorized to access related files. Management of file permissions is very important for security. The permissions of the files that each user needs to access and the permissions of the user-specific files are different.


The "ls -l" command is used to see the permissions of the files. For example, let's see the permissions of the files under the "training" directory:


![](images/module-350-063.png)


In the image above, file permissions are shown in the leftmost column. File permissions have a unique representation:


![](images/module-350-062.png)


This display is divided into 4 areas: file type, user permissions, group permissions, and other permissions, respectively. For example: d | rwx | rwx | rwx


On the far left, the file type is expressed first. If it says "d" in this section, it means that it is a directory. If there is a “-” sign, it means that the file exists. The representation of the remaining 3 fields consists of the expressions “r,w,x,-”. The meanings of these expressions are as follows:


- `r` : readable

- `w` : writable

- `x` : executable

- `-` : empty


There is also a numerical representation of file permissions. The letter equivalent of the file permissions shown in the example above consists of 3 bits each. The expression “rwx” consists of 3 bits.


![](images/module-350-061.png)


In this notation, each r,w,x expression has a numerical equivalent:


- `4`: read permission (r)

- `2`: write permission (w)

- `1`: execute permission (x)

Both letter and numeric notation can be used to change file permissions.


<iframe src="https://letsdefend.org/numeric/" style="flex:1;" frameBorder="0" allowfullscreen></iframe>


#### Changing File Permissions


The "chmod" command is used when changing file permissions. The chmod command basically needs two parameters. The first of these is the parameter that contains information about the permission change. This parameter specifies which permission will be changed and whose permission will be changed. The second parameter is the file that the permissions need to be changed. For example, let's first see the permissions of the file “letsdefend.jpg”:


![](images/module-350-060.png)


You can use this interactive shell for practice:


<iframe src="https://bellard.org/jslinux/vm.html?cpu=riscv64&url=fedora33-riscv.cfg&mem=256" style="flex:1;" frameBorder="0" allowfullscreen></iframe>


As seen in the image above, the file permissions are "r w - r - - r - -". The user has read(r) and write(w) privileges on this file, but not execute(x) privileges. Let's give the user execute(x) permission with the chmod command:


![](images/module-350-059.png)


As seen in the image above, execute(x) permission has been granted to the file “letsdefend.jpg” with the chmod command. The first parameter in the command is the "u+x" parameter. In this section, the letter “u” indicates that the privileges of the user will be changed. The “+” sign indicates the change type. The “+” sign is used to authorize, if the “-” sign was used, it would mean revoking the existing authorization. The “x” sign indicates which type of authorization is used. Since "x" is included in this example, the execute permission has been changed. Instead of "x"(execute), it could be changed to "w"(write) or "r"(read).


For this example, the numeric values of the file's privileges before and after the change are as follows:


Before the Change:


r w - r - - r - -   :  6 4 4


r w -   :   110 (binary)
r w -   :   6 (numeric)
r - -    :   100 (binary)
r - -    :    4 (numeric)


After the Change:


r w x r - - r - -   :  7 4 4


r w x   :   111 (binary)
r w x   :    7 (numeric)
r - -    :   100 (binary)
r - -    :    4 (numeric)


There is another method for making authorization changes. In this method, numerical values of authorizations are used. It is possible to change more authorizations with shorter commands compared to the previous method. In the first parameter in the command in the previous method, the numerical equivalent of the authorizations of the change made this time is written. For example, let's take back the execute(x) authorization given in the previous example, using a numeric value:


![](images/module-350-058.png)


As seen in the image above, we have taken back the execute(x) authorization by giving the numerical value of the authorization to the chmod command.


#### Ownership Permissions


In Linux, each file has an owner as user and group. Ownership information can be viewed with the "ls -l" command. For example, let's see the ownership information of the file “letsdefend.jpg”:


![](images/module-350-057.png)


As seen in the image above, the owner of the file is the "debian" user. The owner as a group is also the "debian" group. The "chown" command is used to change the owner of the file. For example, let's change the owner of the file "letsdefend.jpg" to the user "letsdefend":


![](images/module-350-056.png)


As seen in the image above, the owner of the file has been changed to the "letsdefend" user with the chown command.


In the output of the "ls -l" command, the name on the left refers to the user. The one on the right represents the owner group. Since the owner group of the file has not been changed, in the example above, the group remains as "debian". If we want to change the owner group, the command we need to apply is the "chgrp" command. For example, let's change the group of the file "letsdefend.jpg" to "letsdefend":


![](images/module-350-055.png)


As seen in the image above, the group of the file has been changed to the "letsdefend" group.


Since the "chown" and "chgrp" commands are commands that can run with the permissions of the authorized user (root), they have been used together with the "sudo" command in the examples above. Details about the “sudo” command are covered later in the training.


In this part of the training, information about file permissions and changing file permissions is given. The next part of the training describes users and groups.


# User Management and Groups
---

#### Users and Groups


In order to be able to perform any operation on Linux, it is absolutely necessary to have a user. That's why Linux users are very important. The target of the attacker trying to take over the target Linux system is to seize the most authorized user account. The most authorized user on Linux is the "root" user. The root user has no restrictions on the system. The root user should be very careful while running commands on the system because if the root user runs a wrong command, it may have irreversible results that impact the system in a negative way. For example, the worst-case scenario would be to delete all files under the root directory(“/”). If the command to delete all files under the root directory(“/”) is executed with root user privileges, unfortunately, the entire system will be deleted and the command will run successfully as the command is run in root user privileges. In this case, all configurations and files will be lost instantly. If the system is not backed up, completely irreversible results will occur.


The target for attackers is always to have the privileges of the root user. Because normal users do not have read and write rights on every file on the system. The attacker, who wants to see some critical file contents, will first want to increase the privileges of the user he has obtained. So it will implement privilege escalation attack techniques. It is vital that the SOC analyst, who investigates the Linux system, monitors the user movements and commands in the system. In case of any anomaly, the analyst should be able to take the necessary actions.


#### whoami command


The whoami command is the command that shows which user is operating on the command line being worked on.


![](images/module-350-076.png)


As seen in the image above, a command-line of the Debian user is processed in the output of the whoami command. Generally, attackers use the whoami command to see which user is operating on the system they obtain from the command line.


You can use this interactive shell for practice:


<iframe src="https://bellard.org/jslinux/vm.html?cpu=riscv64&url=fedora33-riscv.cfg&mem=256" style="flex:1;" frameBorder="0" allowfullscreen></iframe>


#### The Concept of UID (User ID) ve GID (Group ID)


In Linux, each user and group has its own identification number. The identification number for users is called UID (user id) and GID (group ID) for groups.Id values ​​are used in definitions for operations on the system.


The "id -u" command can be used to learn the user's UID value. For example, let's see the UID of the debian user:


![](images/module-350-075.png)


As seen in the image above, the UID value of the debian user is 1000.


In Linux-based operating systems, the "root" user has a UID of "0" by default. Users newly added to the operating system usually start from the "1000" UID value and increase with the increments of 1. Generally, service users have a UID value between "1" and "999".


#### Finding out the groups the user belongs to


The "id" command can be used to see the groups that the user belongs to.


![](images/module-350-074.png)


The groups that the debian user is included are seen in the image above.


#### /etc/shadow File


"/etc/shadow" file is an important file on the system that keeps the encrypted versions of the passwords of the users. If the attacker can read the contents of this file, he can obtain the encrypted passwords of all the users in it. This file also contains a lot of user information.


First, let's try to read the "/etc/shadow" file with a user with normal privileges:


![](images/module-350-073.png)


As seen in the image above, the debian user receives an authorization error when he/she tried to read the contents of the "/etc/shadow" file. It is because the “debian user” is not a user with root privileges. To understand why this error is encountered, let's look at the owner and file permissions of the "/etc/shadow" file:


![](images/module-350-072.png)


As seen in the image above, the owner of the shadow file is the root user. Looking at the file permissions, read permission is not granted for other. So the file contents could not be read by the debian user. In such cases, there are some methods to read files that are accessible to the root user.


One of these methods is to apply the sudo command, which allows to act as the root user. The sudo command stands for "superuser do". The sudo command is a command that allows normal users to act as root. The user must be in the sudo group to be able to execute this command. In order to use the sudo command, it is necessary to know the password of the current user because this password information will be requested when the sudo command is executed. For example, let's read the contents of the file "/etc/shadow" using the sudo command with the debian user included in the sudo group:


![](images/module-350-071.png)


As you can see in the image above, a password is requested when the sudo command is applied. If the password entered is correct, the command is run successfully:


![](images/module-350-070.png)


As seen in the image above, the file content has been read successfully. Shadow file has a specific format. The information is contained is in an order and meaningful. The "/etc/shadow" file contains the following information, respectively:


- `Username`

- `Encrypted password`

- `Date of the last password changed` - expressed as the number of days since Jan 1, 1970. If there is a 0 that means the user should change their password the next time they log in.

- `Minimum password age` - Days that a user will have to wait before being able to change their password again.

- `Maximum password age` - Maximum number of days before a user has to change their password.

- `Password warning period` - Number of days before a password is going to expire.

- `Password inactivity period` - Number of days after a password has expired to allow login with their password.

- `Account expiration date` - the date that the user will not be able to log in.

- `Reserved field for future use`


(Source: [linuxjourney.com](https://linuxjourney.com/section/etc-shadow-file))


#### /etc/passwd File


The /etc/passwd file is a file where the entire user list in the system can be seen. It contains detailed information about users. Unlike the shadow file, the “/etc/passwd” file can be read by normal users. For example, let's see the permissions of the file "/etc/passwd":


![](images/module-350-069.png)


As seen in the image above, other has read permission, so normal users can read this file. For example, let's read this file with debian user:


![](images/module-350-068.png)


As seen in the image above, the file content of "/etc/passwd" could be read successfully with the privileges of the debian user. The "/etc/passwd" file contains the following information, respectively:


- `Username`

- `User's password` - the password is not really stored in this file, it's usually stored in the /etc/shadow file. You can see many different symbols that are in this field, if you see an "x" that means the password is stored in the /etc/shadow file, a "*" means the user doesn't have login access, and if there is a blank field that means the user doesn't have a password.

- `The user ID` - as you can see root has the UID of 0

- `The group ID`

- `GECOS field` - This is used to generally leave comments about the user or account such as their real name or phone number, it is comma-delimited.

- `User's home directory`

- `User's shell` - you'll probably see a lot of users defaulting to bash for their shell


(Source: [linuxjourney.com](https://linuxjourney.com/section/etc-passwd-file))


#### To Create a New User


It is possible to create a new user with the "useradd" command in the Linux command line:

![](images/module-350-067.png)


As seen in the image above, a new user named tempuser has been successfully created with the useradd command. When the /etc/passwd file content is checked, the new user information appears to have been added.


#### To Delete an Existing User


It is possible to delete an existing user with the command "userdel" in the Linux command line:


![](images/module-350-066.png)


As seen in the image above, the tempuser user was successfully deleted and removed from the /etc/passwd file.


#### Changing User Password


It is possible to change users' passwords with the "passwd" command. For example, let's change the letsdefend user's password:


![](images/module-350-065.png)


As you can see in the image above, the password of the "letsdefend" user has been successfully changed.


#### User Switch in Command Line


It is possible to switch the user on the command line with the "su" command. The name of the user to be actively used is entered as a parameter with the "su" command. For example, let's switch to the "letsdefend" user:


![](images/module-350-064.png)


As seen in the image above, the transition from the "Debian" user to the "letsdefend" user has been successfully done with the "su" command. After the "su" command is executed, the password of the user to be switched is requested and if the correct password is entered, the intended user is now active on the system. If the "su" command is run without parameters, it will default to root user. If the root user's password is known, the root user's command line can be obtained.


In this part of the training, information about users and user transactions are detailed. In the next part of the training, archive file types are explained.


# Archive File Formats
---

It is possible to compress and archive files individually or along with many other files on Linux. It is important what the archive file types are and how the compression processes are performed for software that is usually downloaded and installed over the internet.


#### Compressing files with gzip


gzip is one of the tools to save storage space by compressing files. For example, let's compress the "wordlist.txt" file with gzip:


![](images/module-350-084.png)


As seen in the image above, the "wordlist.txt" file has been compressed with the gzip command. When compressing with the gzip command, “.gz” is added to the file extension. Files compressed with gzip are known by this extension. It is also seen that there is a significant decrease in the size of the file before and after compression.


#### Decompressing gzip files


The "gunzip" command is used to open gzip-compressed files. For example, let's decompress the file we compressed in the previous thread:


![](images/module-350-083.png)


As you can see in the image above, the file has been successfully restored to its original uncompressed state. There is no multi-file support for file compression with the gzip command. Compressing with gzip is done on a single file.


#### Creating archives with tar


The tar command allows multiple files to be archived as a single file. When the tar command is used alone, it doesn't compress, it just makes a single archive file. For example, let's turn the "wordlist.txt" and "wordlist2.txt" files into a single archive file with the tar command:


![](images/module-350-082.png)


As seen in the image above, two files were turned into a single archive file with the tar command. The extension of files archived with the tar command is specified as “.tar”. The “c” parameter in the command indicates that there is an archive creation  operation. The “v” (verbose) parameter provides information to the user about whether the operation was successful or not. The “f” parameter is used to specify the name of the archive file to be created. If you want to compress the created file, the gzip command can be applied.


#### Unpacking archives with tar


Files that have been archived with the tar command can also be opened using the tar command. For example, let's open the "tarfile.tar" file that we created in the example above:


![](images/module-350-081.png)


As seen in the image above, the archive file with the tar extension was successfully opened with the tar command. The "x" parameter in the command indicates that there is an extract operation.


#### Creating zip files


In Linux it is possible to create zip files on the command line. For example, let's turn "wordlist.txt" and "wordlist2.txt" into archive files with the "zip" command:


![](images/module-350-080.png)


The zip file has been successfully created.


You can use this interactive shell for practice:


<iframe src="https://bellard.org/jslinux/vm.html?cpu=riscv64&url=fedora33-riscv.cfg&mem=256" style="flex:1;" frameBorder="0" allowfullscreen></iframe>


#### Unzip files


We can open zip files with the "unzip" command on the Linux command line. For example, let's open the "zipfile.zip" file created in the example above:


![](images/module-350-079.png)


The zip file was successfully opened with the "unzip" command.


#### Creating rar files


It is possible to archive files as rar in Linux. For example, let's turn "wordlist.txt" and "wordlist2.txt" into archive files with the "rar" command:


![](images/module-350-078.png)


As you can see in the image above, the rar file has been successfully created. The “a” parameter specifies that the archive will be added. In this way, the rar file is created.


#### Unrar files


In the Linux command line, we can open rar files with the "unrar" command. For example, let's open the "rarfile.rar" file created in the example above:


![](images/module-350-077.png)


As seen in the image above, the rar file was successfully opened with the "unrar" command. The “e”(extract) parameter is the parameter used to open the archive. The commands used for archive files may not always be installed in the installed Linux operating system. If it is not already installed in our Linux package, we can install it on our system later on. Program installation and package management from the command line in Linux are explained in the later parts of the training.


In this part of the training, archive file types and operations on archive file types were explained. The next part of the training covers process management.


# Process Management
---

#### What is Process?


The process is the functioning units of the commands/programs running on the operating system. While performing a live Linux host review, mainly processes are examined. Examination and analysis of memory essentially mean the analysis of processes. In Linux, each process has its own identification number. This identification number is called "Process ID" (PID). This identification number is used in the operations of the processes.


#### Listing Running Processes


The "ps" command is used to see the running processes. As we mentioned in our article titled File System Hierarchy, information about processes is stored in virtual files under the "/proc" directory. The “ps” command provides output by reading the information in these files.


For example, let's see the processes running with the “ps” command:


![](images/module-350-091.png)


You can use this interactive shell for practice:


<iframe src="https://bellard.org/jslinux/vm.html?cpu=riscv64&url=fedora33-riscv.cfg&mem=256" style="flex:1;" frameBorder="0" allowfullscreen></iframe>


As seen in the image above, we have seen the processes running with the "ps" command. In the first column, the PID values ​​of the processes are seen. The last CMD column contains the name of the running commands/programs. When the "ps" command is run without parameters, it gives a limited output. This output often does not meet the need. Therefore, we can see all processes in detail by using the command with parameters. For example, let's see all processes:


![](images/module-350-090.png)


As seen in the image above, the "aux" parameter is given to the "ps" command. In this way, detailed process information like the one in the image below can be obtained:


![](images/module-350-089.png)


As seen in the image above with the detailed output, there are many columns. The first column contains the user who owns the process. The second column contains the PID value, which is the identification number of the process. The last column contains the name of the command/program that was run. In order to better understand the subject, let's examine the most recently run processes through the image below.


![](images/module-350-088.png)


As can be seen in the image above, the ps command we run can be seen in the bottom line. We see the details of other processes, sorted by PID number in the upper rows. To find out what all the columns in this detailed output are, you can review the man page for the ps command or refer to the following address:


(Reference: https://linuxjourney.com/section/monitor-processes-ps-command)


#### Listing Running Processes with Realtime Information


Processes are functioning units that show instantaneous changes. These instantaneous changes cannot be observed in the process output of the "ps" command. The only information received is about the processes at the time the command is applied. There is a way to monitor processes interactively. With the "top" command, processes can be viewed instantly. For example, let's execute the "top" command:


![](images/module-350-087.gif)


As seen in the moving image above, processes can be followed instantly with the "top" command. The “q” key is used to exit this interactive environment.


#### Killing Processes


In some cases, it may be necessary to intervene in processes. For example, the program being worked on may consume CPU and memory, causing process congestion. In such cases, it may be necessary to terminate the process manually. The "kill" command is used to end the process. For example, let's kill a process with the "kill" command:


![](images/module-350-086.png)


As seen in the image above, a calculator process called "gnome-calculator" is running. The PID number of this process is seen as “43215”. Let's kill the process with the kill command using the PID number:


![](images/module-350-085.png)


As seen in the image above, the "gnome-calculator" process was successfully terminated by giving the "-9" parameter to the kill command.


In this part of the training, information about the management of processes was given. The next part of the training will describe network management.


# Network Management
---

What is “Network” and Why is it Important?


The network is the path to the target systems for the attackers. This path is divided into 2 parts: the path inside the organization and the interface facing outside of the organization. The network connections of the devices facing the external interface of the organization and the network connections of the devices within the organization are critical for attack detection and prevention. Network devices or servers can host Linux-based operating systems in-house. Therefore, just as it is essential to know network management in other operating systems, it is also essential to know network management for Linux. Because each device in the organization has a task and in order to perform this task, it must be in communication with many devices, especially the devices in the network where it is located.


This part of the training covers the basics of network management for Linux.


#### To Have Knowledge About the Network Interfaces in the System


On Linux, it is possible to see which network interfaces are active and which IP address they are using from the command line. For this, the "ifconfig" command is used. For example, let's see the information by executing the command:


![](images/module-350-106.png)


As seen in the screenshot above, the "ifconfig" command was run by giving the "-a" parameter, and the information about the network interfaces was displayed successfully. The “-a”(all) parameter is used to get detailed information and to see all interfaces. It is clear that there are 3 network interfaces named “docker0”, “ens33”, and “lo” interfaces and they all are active interfaces as we see the “UP” expression next to each interface.


![](images/module-350-105.png)


To access the interfaces, they must have their own addresses. These addresses are IP addresses. As seen in the image above, all 3 interfaces have their own assigned IP addresses.


You can use this interactive shell for practice:


<iframe src="https://bellard.org/jslinux/vm.html?cpu=riscv64&url=fedora33-riscv.cfg&mem=256" style="flex:1;" frameBorder="0" allowfullscreen></iframe>


#### Assigning Dynamic IP Addresses to Network Interfaces


Generally, when the system is connected to the network, an IP address is automatically assigned to the network interfaces by the network. It is the "DHCP (Dynamic Host Configuration Protocol)" protocol that provides this automatic process. One or more network devices act as DHCP servers in the current network. The DHCP server is responsible for assigning IP addresses to all devices in the network. The command that enables obtaining an IP address from the DHCP server on Linux is the "dhclient" command. For example, let's say we have a network interface named “ens33” as in the screenshot below. As you can see, this interface does not have an IP address.


![](images/module-350-104.png)


Let's assign an IP address to the "ens33" interface with the "dhclient" command:


![](images/module-350-103.png)


As seen in the image above, the name of the interface to which the IP address is to be assigned is given as a parameter to the "dhclient" command. When this command is executed, the DHCP server in the network is contacted and one of the idle IP addresses in the IP address pool is assigned.


#### Disabling Network Interfaces


A device can have more than one network interface. The need to use one or more of these network interfaces may have disappeared over time. These network interfaces may be active even when not in use. Network interfaces that are forgotten on the device in this way cause the attack surface to expand and get targeted by the attackers. Therefore, these interfaces should be disabled which mitigates the risk of attacks. On Linux, it is possible to disable network interfaces from the command line. For example, let's disable the interface named "ens33":


![](images/module-350-102.png)


As seen in the screenshot above, the "ens33" interface has been successfully disabled with the "ifconfig" command. After the "ifconfig" command, we type name of the interface that we are trying to disable following with the "down" expression. This simple command is how we disable an active interface in the Linux environment. We had a “UP” expression when the interface was active but now, we don’t see the “UP” expression so we know that the interface is now disabled and not active anymore.


#### Enabling Network Interfaces


Enabling a disabled network interface can also be done on the Linux command line. For example, let's enable the "ens33" interface, which was disabled in the example above:


![](images/module-350-101.png)


As seen in the image above, the interface was enabled by typing "up" instead of "down" in the last parameter of the command applied in the previous example.


#### Assigning a Static IP Address to the Network Interface


Some applications may use fixed IP addresses when reaching certain devices. In such cases, it is the static IP address assignment process that provides a fixed IP address. It is possible to assign fixed IP addresses to interfaces in the Linux command line. For example, let's statically assign an IP address to the "ens33" interface:


![](images/module-350-100.png)


Before assigning an IP address statically, the interface must be disabled. Then, the name of the interface to which the IP address is to be assigned is written as the first parameter to the ifconfig command along with the IP address to be assigned as a second parameter. After executing the command, the disabled interface is enabled and the static IP address assignment is successfully performed. As seen in the image above, a different IP address is statically assigned to the interface.


#### Viewing the Network Connections


In Linux, it is possible to view the current network connections and their status via the command line using the "netstat" command. Let's display the current TCP connections with the "netstat" command:


![](images/module-350-099.png)


As seen in the screenshot above, we are able to see all the existing TCP connections successfully using the "netstat" command.


The “-a”(all) parameter is the parameter used to show all the connections.

The "-t" parameter is used to show only TCP connections.

The “-n” parameter is used to show addresses numerically without resolving domain names.

The “-p” parameter is used to show the program name and PID number of the connection.


This helps us detect any suspicious traffic to any unknown or suspicious IP address during the analysis of Linux hosts.


#### Viewing the Packet Flow Instantly


It is possible to instantly monitor incoming and outgoing network packets from the command line on Linux. One of the tools that can be used for this is the "tcpdump" tool. Let's take a look at the "ens33" network interface and watch its packet flow instantly:


![](images/module-350-098.png)


As seen in the image above, the "tcpdump" tool was used with the "-i" interface parameter.


![](images/module-350-097.png)


And we have successfully produced the tcpdump output with the details of a package in each line.


#### Access Control to the Destination IP Address


We may need to check the network communication of a system using another system within the same network. It is possible to find out whether the other system is accessible using the "ping" command in the Linux command line. With the "ping" command, network packet(s) are sent to the destination and awaited a response. In this way, it can be tested whether there is network communication with the destination address.


Note: In some cases, as a security measure, the target system may be configured not to respond to the "ping" command to prevent attackers from doing network and host discovery.


Let's test whether there is an internet connection with the "ping" command:


![](images/module-350-096.png)


Any address on the internet can be used to check the internet connection. As seen in the image above, 1 package was sent to "letsdefend.io" and a successful response was received. In this case, we can say that the target network is accessible. The number of packets to be sent can be given to the "ping" command with the "-c" parameter.


#### Resolving the DNS Server IP Address of the Domain to be Accessed


In the IT world, devices communicate with each other through numerical values. Therefore, values ​​that do not correspond to numerical values ​​need to find their numerical equivalents. For example, when trying to access the “letsdefend.io”, the IP address of the target DNS server must be known or learned. It is not possible for the users to memorize all the IP addresses they need to access, therefore, we use the "DNS" (Domain Name System) protocol through DNS servers as intermediaries to perform the domain name and IP address resolution and report back to our system so we can connect to the target systems easily. There are some tools and commands used for this. Let's see the "dig" tool and find the DNS server IP address of "letsdefend.io" using it:


![](images/module-350-095.png)


As seen in the screenshot above, the DNS Server IP addresses of the target have been found. The same can be done with the "nslookup" tool:


![](images/module-350-094.png)


As seen in the image above, the DNS Server IP addresses of the target were successfully reached.


#### /etc/resolv.conf File


In the Linux operating system, the IP address of the DNS server to which the domain name resolution requests will be sent can be determined. This configuration is done in the “/etc/resolv.conf” file. For example, let's read the "/etc/resolv.conf" file contents:


![](images/module-350-093.png)


As seen in the image above, the server address to which DNS requests will be sent is typed. DNS server address can be changed by manually changing the contents of this file.


Note: Changes made in the “/etc/resolv.conf” file are deleted after rebooting the system. If permanent changes are desired, changes should be made in the “/etc/systemd/resolved.conf” file.


#### /etc/hosts File


When trying to access to a domain in Linux, the IP address of the target must be resolved first. In this IP address resolution process, local records are checked first. If the IP address of the target is known and registered on the system, the IP address of the target is obtained before a request is sent to the DNS server. These records are located in the "/etc/hosts" file in Linux. For example, let's read the "/etc/hosts" file contents:


![](images/module-350-092.png)


As seen in the image above, "localhost" and "debian" are defined in the host's content. If localhost is desired to be accessed, "127.0.0.1" will be used as the IP address. In this section, new records can be added to the file content in accordance with the format. For example, if the google.com domain is to be added to the records along with letsdefend.io IP address, requests made to google.com on the system will go to the letsdefend.io IP address instead of the google.com IP address, because google.com has been recorded as the letsdefend.io IP address.


#### File sharing with Python HTTP Server


If file transfer between devices within the same network is needed, file sharing can be opened easily by using "python" on the Linux command line. Let's share files with "Python HTTP Server":


```shell
python3 -m http.server
```

![](images/module-350-108.png)


When sharing files with Python HTTP Server, the shared files are files in the current directory on the command line. It is sufficient to run the command in the directory under which the files are to be shared. On the device that will receive the file, the IP address and port of the device sharing the file should be entered into the browser:


![](images/module-350-107.png)


We have successfully displayed the files in the directory where the file is shared are displayed by using the port information along with the IP address of the target device. Requests made to the HTTP server can be viewed under the command line run. We can see that the file named "testfile1" has been accessed in the previous image.


In this part of the training, commands and operations related to network management on the Linux command line are explained. The next part of the training describes package management.


# Package Management
---

#### Package and Package Management


The package is the downloadable files in the repositories of the distribution to install an application on Linux from the command line or the Graphical User Interface (GUI). The repositories contain installable packages of applications. It is almost the easiest way to install applications on Linux. Each Linux distribution can have a different repository. The desired application can be installed with the package manager installed on Linux, as well as the removal of applications from the system can be done with package managers. To install the application with the package manager, the installable file of the relevant application must be found in the system's repository. Applications that are not included in the repository must be downloaded and installed into the system.


Since the examples in this training are implemented on debian, the package manager of debian is used as the package manager.


Linux distributions such as Debian, Ubuntu, and Linux Mint use the same package manager. Linux distributions such as Red Hat Enterprise Linux, Fedora, and CentOS use a different package manager.


Redhat-like distributions use the "RPM (RPM Package Manager)" package manager. Debian-based distributions use the "APT" package manager. The file extension for the RPM package manager is “.rpm”. The file extension for the APT package manager is “.deb”.


#### APT Source List


When installing packages on Linux, it downloads the file from a specific source. Linux has to know where to download the file. The APT package manager has a source list that it uses to download files. This list, which is saved in a file on Linux, is located in "/etc/apt/sources.list". Let's look at the contents of this file:


![](images/module-350-123.png)


As seen in the image above, the addresses from which the packages will be downloaded are written in the "/etc/apt/sources.list" file on the system.


#### Updating Packages for a Repository


Packages in the repositories are constantly updated. In order to install the newly added packages to the system, the packages in the repository must first be updated. For example, this update can be done as follows:


![](images/module-350-122.png)


#### Updating Packages Installed on the System


There may be updates to the packages installed on the system. "apt-get upgrade" command is used to install new versions of existing packages to the system.


![](images/module-350-121.png)


When the command is executed, a list of packages that need to be updated is displayed.


![](images/module-350-120.png)


At the bottom of the list, the area to be covered on the system after the update is given. Finally, a question is asked whether it is desired to continue the process. If confirmation is given, the update is made, if not, the transaction is canceled.


#### Installing a package from a repository with APT Package Manager


Packages can be installed on the system with the APT package manager. Let's install the "chromium" browser app:


![](images/module-350-119.png)


As seen in the image above, the command used to install the chromium application on the system has been written.


![](images/module-350-118.png)


When the command is executed, the names of the packages to be installed are specified. Information about the area to be covered on the system is given. Once the requested confirmation is given, the installation is successful.


#### List Installed Packages on the System


The "dpkg" command is used to see the packages installed on the system. For example, let's see the packages installed on the system:


![](images/module-350-117.png)


As seen in the image above, the "-l" parameter is given to the "dpkg" command. When this command is run, a list of installed packages will appear:


![](images/module-350-116.png)


Note: Since the output is too long, only the beginning part is shown.


As can be seen in the image above, the output of the installed packages has been displayed. Information about installed packages can be obtained from this section.


![](images/module-350-115.png)


As seen in the image above, the "chromium" application installed in the previous example is seen in the list.


#### Remove a Package with APT Package Manager


It is possible to delete the packages installed on the system with the APT package manager. Let's delete the "chromium" application installed in the example above:


![](images/module-350-114.png)


As seen in the image above, the command used to remove the "chromium" application from the system has been written.


![](images/module-350-113.png)


When the command is executed, the details of the operations to be performed are given to the user for approval. When the requested approval is given, the application is successfully removed from the system.


#### Getting information about an installed package


It is possible to get detailed information about the packages installed in the system in Linux. For example, let's get information about the "firefox" browser installed in the system:


![](images/module-350-112.png)


As seen in the screenshot above, we can see the detailed information about the firefox web browser by typing the “apt” command and the “show” parameter followed by the name of the package for which information is requested.


#### Installing a Package with dpkg


It is possible to download and install packages on Linux externally. The extension of such files should be “.deb”. Files with the “.deb” extension can be uploaded to the system with “dpkg”. Let's install the "hwinfo" tool from the file with the extension ".deb":


![](images/module-350-111.png)


First of all, the relevant package is downloaded from the website. Then, the installation is carried out with the "dpkg" command in the directory where the downloaded file is located.


![](images/module-350-110.png)


As seen in the image above, the tool named “hwinfo” has been successfully installed on the system by giving the “-i”(install) parameter to the “dpkg” command.


#### Removing a package with dpkg


It is possible to remove the packages installed on the system with "dpkg". For example, let's remove the "hwinfo" tool installed in the previous example from the system:


![](images/module-350-109.png)


As seen in the image above, the "hwinfo" tool has been successfully removed from the system with "dpkg". The “-r”(remove) parameter indicates that it will be removed from the system.


Note: When deleting a package from the system with "dpkg", the name of the package should be written as it is in the "dpkg -l" output.


In this part of the training, package management issues such as package installation and deletion are discussed. Service management is explained in the next part of the training.


# Service Management
---

#### What is Service?


Services are programs that run or wait to run in the background in Linux. Many services can be offered as services in Linux. For example, when FTP file sharing is turned on, FTP's service is running, or when the webserver service is turned on, the webserver service starts in the background. Services are often important to cybersecurity because services that are turned on have the risk of creating security vulnerabilities. For example, when the FTP service is running on the system, the port used by this service becomes open for external scans. The attacker may be able to access the system through various brute force attacks and seize an authorized user account and eventually access the files publicly available in the system. Therefore, any service that is not needed in the system should be turned off or disabled. Security hardening of the system is vital and should be implemented to ensure the security of our systems. However, these services should still be monitored regularly by the SOC analysts to be able to detect any suspicious activities on these services.


#### Listing All Services Available in the System


It is necessary to know how to manage the services when working with these services on Linux. First, let's see all the services in the system:


![](images/module-350-130.png)


As seen in the image above, the "systemctl" command will display all the services in the system.


![](images/module-350-129.png)


When the command is executed, all the services (running or not running) on the system are listed. As seen in the image above, we have displayed the information of the services by running the "systemctl" command.


Note: Since the output is long, only the beginning part is shown.


#### Listing All the Running Services in the System


To be able to list all the running services in the system, we type the "--state=running" parameter in addition to the "systemctl" command.


![](images/module-350-128.png)


As in the image above we have typed the command to view the running services.


![](images/module-350-127.png)


When the command is executed, all services running on the system are printed on the screen. As seen in the image above, the status of all services is in a “running” state.


Note: Since the output is long, only the beginning part is shown.


#### Viewing the Status of a Particular Service


We can display the status of a single service instead of bringing up the status of all services using the "systemctl" command, the "status" parameter, and the exact name of the service that we want to display its status.


For example, let's view the status of the "apache2" service:


![](images/module-350-126.png)


We executed “systemctl status apache2.service” as our command, and the information about the "apache2" web service is displayed as “running” state as seen in the screenshot above.


#### Stopping the Service


The "systemctl" command is used to stop the running service. “stop” parameter is added to the command along with the name of the service to be stopped. For example, let's stop the "apache2" service running in the previous example:


![](images/module-350-125.png)


As seen in the image above, the status of the "apache2" service has been turned to “inactive” and that means the service has been successfully stopped.


#### Starting a Service


The service that was stopped in the previous example may need to be run again. The command to start the service is very similar to the stop command. Only if the same command is applied by typing "start" instead of "stop", the service will be operational again. For example, let's start the service that was stopped in the previous example:


![](images/module-350-124.png)


As seen in the image above, the "apache2" service has been started successfully.


In this part of the training, services and service management are explained. The next part of the training describes scheduled tasks.


# Scheduled Tasks
---

#### What is a Scheduled Task?


A scheduled task is the execution of certain operations on the system at certain times or time intervals. For example, we may need to receive some specific information from the system at certain time intervals. A “Scheduled Task” will implement this type of task in Linux. Scheduled tasks are called `cron jobs` in Linux. It is essentially the "cron" service that enables scheduled tasks to run. So if attackers accessed the target Linux system they may task the system to perform certain operations at certain time intervals by taking the advantage of cronjobs. The attackers establish persistence by adding the malware and reverse shell commands to the scheduled tasks. The SOC analyst, who monitors the Linux systems should always be alert for the scheduled tasks in case of suspicious activity. In this way, the SOC analyst can detect if the attacker has placed malicious code in the system using a “Scheduled Task”.


#### Listing All Your Cron Jobs


The `crontab -l` command is used to view the available scheduled tasks. For example, let's see scheduled tasks:


![](images/module-350-131.png)


As seen in the image above, there is 1 scheduled task in the last line. Lines starting with a "#" sign are comment lines.


#### Structure of Scheduled Tasks (Syntax of crontab)


Scheduled tasks have the following spelling format:


Example:

```txt
30 08 * * * /home/pete/scripts/change_wallpaper
```

The fields are as follows from left to right:

- `Minute` - (0-59)

- `Hour` - (0-23)

- `Day of the month` - (1-31)

- `Month` - (1-12)

- `Day of the week` - (0-7). 0 and 7 are denoted as Sunday

(Source: https://labex.io/lesson/cron-jobs)


In the example above, the meanings of the first 5 fields on the left are explained. The command should be run following these 5 fields. When adding a new scheduled task, it must conform to this format.


#### Adding, Deleting, and Editing New Scheduled Tasks


The `crontab -e` command is used for adding, deleting scheduled tasks, and changing the existing tasks. When this command is applied, an active area appears where changes can be made. Task operations are carried out in accordance with the writing format. For example, let's add a task definition to save the phrase "Hello Analyst" to the file "/home/debian/hello.txt" every 5 minutes by executing the command:


![](images/module-350-136.png)


First, We should open up the line where we can add tasks with the "crontab -e" command.


![](images/module-350-135.png)


In the screenshot above, we see that there is a scheduled task that was added before. In this scheduled task, the phrase "Hello My Friend" was requested to be recorded in the "/home/debian/hello.txt" file every 1 minute. Let's add a similar scheduled task:


![](images/module-350-134.png)


After the row of the scheduled task is added, it is saved with `CTRL + O`. Let's check if the scheduled task has been added with the `crontab -l` command.


![](images/module-350-133.png)


As we see in the screenshot above, we have successfully added the new scheduled task. Let's see if the scheduled tasks are running after the required time has passed, by checking the file contents of the printing process:


![](images/module-350-132.png)


As we see, the scheduled tasks are running successfully. In order to disable scheduled tasks, lines in the relevant file can be deleted or commented out by placing a "#" sign at the beginning.

Finally, see below a list that shows the contents of a crontab file opened in the GNU nano text editor. Each numbered line represents a scheduled cron job, all executing the same script (/home/debian/backup.sh) but at different intervals.

```txt
GNU nano 3.2

1 4 0 * * 1-5 /home/debian/backup.sh
2 0 4 * * 1-5 /home/debian/backup.sh
3 0 7 * * 2 /home/debian/backup.sh
4 */5 * * * * /home/debian/backup.sh
5 0 * * 4 0 /home/debian/backup.sh
6 0 * * * * /home/debian/backup.sh
```

In this part of the training, scheduled tasks and operations on Linux are explained.


# Linux for Blue Team
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/linux-for-blue-team"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


