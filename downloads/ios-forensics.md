<!-- htb-academy-module: 388 -->

# Introduction
---

Digital forensics on Apple mobile devices such as iPhones and iPads is a complex process. On iPhones, digital forensic evidence is typically stored in devices equipped with NAND flash memory. Using physical copying methods, bit-by-bit copies of this NAND can be obtained.

iOS devices can provide researchers with a wealth of useful data, including physical and logical data, iTunes/iCloud backup information, Wi-Fi/GPS location data, and Wi-Fi/GPS connection details. Therefore, it is crucial to follow specific procedures when examining iOS devices, and having multiple tools for data extraction and analysis will provide a comprehensive view of the data.

The study of iOS forensics fundamentally begins with creating a backup of the device on which digital forensics will be performed. Although many paid and free utilities are available for creating this backup, the quickest and easiest method is to use the iTunes software that comes with MacOS. iTunes allows you to create backups of iPhone or iPad devices seamlessly and quickly on both Windows and MacOS systems. It copies everything to your computer and extracts files using a special protocol, making it a safer, less intrusive alternative to physical copying.

Apple iPhones are powerful mobile devices that can store significant evidence/data to support forensic investigations. From images and videos to documents and emails, iPhones contain invaluable data that can help security forces identify suspects and build cases against them.

Digital Forensics on an iPhone can be performed in three steps: logical data acquisition, physical data acquisition, and file system data acquisition. Logical acquisition exploits vulnerabilities in the iPhone boot process to create a special RAM disc and access the operating system. Physical data acquisition uses the volatile nature of NAND memory to transfer a complete copy of the operating system to physical memory cards. On the other hand, file system acquisition involves taking a backup of the device and working from that backup.

This section briefly introduced iOS Forensics. The next section will cover the topic '`iOS File System`'.


# iOS File System
---

The iOS file system used by Apple devices is proven and reliable today. Unfortunately, this complex and robust design does not make digital forensics easier, but rather more complicated. It is essential that a digital forensics analyst fully understands the iOS file system to overcome the challenges they face during analysis.


---
## File System Hierarchy

The file system hierarchy represents the structure of the directories and files on a computer. The top-level directory, known as the root folder, contains files and subdirectories that are divided into domains based on usage (such as System, Library, Users, and Shared Folders). Accessing these domains using file paths that begin with a forward slash (/) makes it easy to navigate through the hierarchy, simplifying navigation through parent-child relationships in directory structures for applications and file systems.

Each storage unit is divided into 512-byte logical blocks used by the file system to store and process metadata. Their sizes can be adjusted through partition table settings; furthermore, sparse files allow empty blocks to be used in certain circumstances, which can improve performance on certain systems.

Files are organized in a tree-like structure, each level representing different granularities. This hierarchical organization allows the file system to provide various file attributes, including permissions and ownership information, to ensure that no information is lost while managing access to files. It also helps track changes made to files to prevent accidental deletions.

Apple uses a hierarchical file system that combines OS X directories, visible through the Finder, with Unix directories behind the "/bin", "/usr" and "/var" hierarchy. This approach provides user-friendly names for these directories while maintaining the standard Unix file system structure for system software and tools.

The "APFS B-tree" is a type of Btrfs B-tree. While Btrfs uses a set of manipulation codes for its B-tree, APFS supports multiple B-trees for different types of metadata and includes a `space map overflow` file that keeps track of which allocation blocks are assigned to which files.


---
## File System Structure

The iOS file system is a fundamental component of Apple’s mobile operating system, designed to manage data efficiently while ensuring security and enhancing the user experience. It has evolved significantly over time, moving from the Hierarchical File System Plus (HFS+) to the Apple File System (APFS), which was introduced in iOS 10.3. APFS offers a range of improvements in data integrity, speed, and storage efficiency, enabling faster and more reliable copying of files and better overall storage management.

One of the standout features of the iOS file system is its strong emphasis on security and data isolation. Each iOS app operates within its own sandbox, which means it can only access its own files and limited system resources. This isolation not only protects user data but also minimizes the impact of potential malware, safeguarding privacy across the device.

Data encryption is another key aspect of the iOS file system. iOS automatically encrypts all data stored on devices, working alongside technologies like Touch ID and Face ID to provide an additional layer of security. This encryption ensures that user information remains safe, even if a device is lost or stolen.

Additionally, iOS supports seamless data backup through iCloud. This feature allows users to easily restore their data, synchronize information across devices, and ensure that important files—such as photos, documents, and app data—are securely stored. The automatic backup functionality enhances the overall user experience, making it simple to keep data safe.

In summary, the iOS file system is a vital part of Apple’s mobile ecosystem, prioritizing security, data isolation, and user performance. By continually developing its file management technologies, Apple enables users to protect their information effectively and maximize the benefits of their iOS devices. To fully grasp the intricacies of the iOS file system, it’s also helpful to understand the macOS file directory structure, as there are many similarities between the two.


---
## Local macOS File System

The macOS file system is designed to provide both users and applications with seamless access to files and resources. Users typically interact with the file system through Finder, which offers a user-friendly interface that simplifies navigation by hiding or renaming certain files and directories. Applications, on the other hand, access the file system through system interfaces that represent the complete structure as it exists on disk.

The macOS file system is organized into distinct domains, which separate files and resources based on their intended use. This organization helps users focus on specific subsets of files, while also allowing the system to enforce access permissions to protect against unauthorized modifications.

The `User Domain` contains resources for logged-in users. This area only shows the current user's home directory. User home directories are in the computer's boot volume or on a network drive. Each user can access and control the files in their home directory.

The `Local Domain` contains computer-specific apps and is shared among all users. The local area includes the boot and root directories. The system manages this area, but users with admin rights can add, remove, or modify items.

The `Network Domain` contains shared resources like apps and documents. Items in this area are on network file servers and are managed by a network administrator.

The `System Domain` includes Apple software. System resources are essential for the system to work. You can't add, remove, or modify items in this area.

The diagram below shows how the local, system, and user areas relate to the local file system of a macOS installation. (The Network Domain is similar to the local area.) This diagram shows the visible directories. Other directories may be visible or hidden, depending on the user's system.


![](images/module-388-003.png)

( Image Source : https://developer.apple.com/library/archive/documentation/FileManagement/Conceptual/FileSystemProgrammingGuide/FileSystemOverview/FileSystemOverview.html )


As described above, this structure is divided into logical domains and looks like the table below on disk:


![](images/module-388-002.png)


A directory is created under “/Users” for each user in the system. This directory also contains the following default folders:

- `Applications` : Contains user-specific applications.

- `Desktop` : Contains items on the user’s desktop.

- `Documents` : Contains the user’s documents and files.

- `Downloads` : Contains downloaded files.

- `Library` : Contains user-specific application files (hidden in macOS 10.7 and later).

- `Movies` : Contains the user’s video files.

- `Music` : Contains the user’s music files.

- `Pictures` : Contains the user’s photos.

- `Public` : Contains content the user wishes to share.

- `Sites` : Contains web pages used by the user’s personal site. (Web Sharing must be enabled to view these pages.)

As may be observed in the descriptions above, a system directory for the library is provided, as are directories for each user. This structure serves as the foundation for Apple's sandbox application.


---
## App Sandbox

The App Sandbox is a security mechanism Apple uses in its iOS and macOS operating systems to ensure application security and protect user data. It gives applications limited and controlled access to system resources, other applications' data, and user data. The sandbox runs each application in its isolated environment, preventing potentially harmful activity from affecting others and maintaining the system's overall security.

The App Sandbox allows each application to have its own file system space, network access, and permissions to use user data and other system resources. However, these permissions are restricted within predefined rules according to the application's needs. For example, an application that wants to access a user's photos must first obtain the user's permission. Furthermore, access is limited to the permitted data.

The sandbox enforces the following security principles:

- `Principle of Least Privilege`: Applications have access rights only to the minimum system resources necessary to perform their functions, reducing the potential for applications to harm the system.

- `Protection of User Data`: Access to users' personal data is granted only with the user’s explicit consent and when necessary. Inter-application data sharing is done through secure mechanisms controlled by the user or the system.

- `Isolation`: Applications are isolated from one another and the system, preventing one application from accessing other applications' data or critical system components which helps limit the damage from security vulnerabilities that may occur in one application.

- `Firewall`: The sandbox controls data exchange over the network, allowing only secure and permitted connections. This helps prevent malicious network activities.


![](images/module-388-001.png)


App Sandbox enables developers to design secure and user-friendly applications while protecting user privacy and data security. It is a cornerstone of the security architecture in Apple’s iOS and macOS ecosystems and plays an important role in building user trust. The sandbox mechanism is an effective method developed to meet the complex security needs of modern operating systems and serves as a bridge that builds trust between users and developers.

On the other hand, the sandboxing mechanism also complicates the digital forensics analysis processes, making it challenging for analysts to access the data they need.


---
## Conclusion

Understanding and mastering this structure is important since all Apple devices use the same file system and file/directory structure. This section covered the hierarchy, structure, and App Sandbox feature of the iOS file system. The next section will discuss `Handling Locked Backups.`


# Handling Locked Backups
---

Apple devices provide a highly secure working environment. Data security is one of Apple's most important commitments, so they employ advanced security algorithms. These methods and algorithms offer users high-level security, but they complicate matters for digital forensics analysts.

In these cases, it is essential to obtain the required legal authorisation before beginning the analysis process. Otherwise, in the attempt to uncover a cyber incident, we risk becoming complicit in the incident ourselves. Privacy and data protection legislation must be complied with. The applicable laws may differ depending on location. It is therefore advisable to research these in advance and ensure that all conditions are met.


---
## Passwords for Backups

To access an encrypted backup, one must first know or bypass the password. In such a case, the first approach is undoubtedly to ask the device owner for access approval and credentials. If the device you are examining is one that has been subjected to a cyber attack, obtaining this information may not be a problem. On the other hand, if the device you are examining has been used by an attacker for cyber attack purposes, it is likely that accessing these credentials will not be easy.

For an iOS backup, you will probably need two different passwords. The first is the password of the device from which the backup was taken. This password is also used by the user to unlock the screen. In addition, Apple allows for a second password protection for encrypting the backup data when taking a backup which can be seen below:


![](images/module-388-006.png)


Backups taken with this option cannot be opened without knowing the password. Therefore, the data inside cannot be examined. It is important to note that since iOS 13, if you take a backup without selecting the "Encrypt local backup" option, the following data will not be included in the backup:

- Your saved passwords

- Wi-Fi settings

- Website history

- Health data

- Call history

Therefore, especially for digital forensics, it is crucial to check the "Encrypt local backup" option to obtain data such as "Call History" and "Website History."


#### BruteForce Attacks

In any situation where the password is unknown, the only method left is brute force attacks. At this stage of the process, it would be wise to consult professional companies that offer such services as a service model. Apple explains this situation in its documentation as follows:

`“` `Backup keybag is created when an encrypted backup is made by iTunes and stored on the computer to which the device is backed up. A new keybag is created with a new set of keys, and the backed-up data is re-encrypted to these new keys. As explained previously, non-migratory Keychain items remain iOS Security wrapped with the UID-derived key, allowing them to be restored to the device they were originally backed up from, but rendering them inaccessible on a different device.`

`The keybag is protected with the password set in iTunes, run through 10 million iterations of PBKDF2. Despite this large iteration count, there’s no tie to a specific device, and therefore a brute-force attack parallelized across many computers could theoretically be attempted on the backup keybag. This threat can be mitigated with a sufficiently strong password.`

`If a user chooses not to encrypt an iTunes backup, the backup files aren’t encrypted regardless of their Data Protection class, but the Keychain remains protected with a UID-derived key. This is why Keychain items migrate to a new device only if a backup password is set.“ (Source: apple.com)`

To summarize, the keys used when taking a backup are stored in a file called "Manifest.plist," and the password used when taking the backup only encrypts these keys. In other words, the data that needs to be decrypted is not a backup file that is gigabytes in size, but a few kilobytes of a key file.

So, where can we find this file? In current MacOS versions, backup files are stored in the directory: “/users/<user name>/Library/Application Support/MobileSync/Backup”.


![](images/module-388-005.png)


In each folder of this directory, there is a different backup content, and as seen in the image below, one of these is the “Manifest.plist” file:


![](images/module-388-004.png)


We must extract the required hash from this "Manifest.plist" file. Open your Kali machine and download the Perl script from “ https://github.com/philsmd/itunes_backup2hashcat ”. This script will generate the hash that will be used in the brute force attack on the "Manifest.plist" file. Copy the downloaded script file and the “Manifest.plist” file to the same directory. Then, execute the following command:

```txt
./itunes_backup2hashcat.pl Manifest.plist | tee captured_hashes.txt
```

The hash file will be saved as "captured_hashes.txt" if everything goes well.


![](images/module-388-008.png)


A close examination of the initial segment of the hash file reveals a value beginning with "$itunes_backup$9." The '9' here indicates the iOS version to which the backup belongs. We must keep this information in mind and look at the Hashcat documentation we will use for password cracking.

There is a list of which algorithm Hashcat should use for which mode at the following web address:

`Hashcat Documentation` : https://hashcat.net/wiki/doku.php?id=hashcat

The key part of this documentation is shown below:


![](images/module-388-007.png)


We must use attack mode 14700, which corresponds to the hash we have for brute force attacks with HashCat. Use the command below to perform the brute force attack:

```txt
hashcat -a 3 -m 14700  --increment captured_hashes.txt
```

![](images/module-388-009.png)


At this point, the hash cracking process will begin, and the time it takes can vary significantly based on the length and complexity of the password. Additionally, the performance of the hardware you’re using for cracking can also impact how long it takes—both positively and negatively. To speed things up, you can use hashcat's mask parameters or create your own wordlists to guide the cracking process. It's important to note that standard desktop systems are often inadequate for these kinds of operations. In professional environments, powerful setups with multiple GPUs running in parallel are typically used for such tasks.

Next, let’s explore how we can work with the backup files we've successfully accessed using the methods we've discussed.


---
## Conclusion

Apple devices have robust data protection, so accessing the data may require very advanced hardware or significant processing power in some cases. In such situations, you should definitely seek professional help. If you don't know what you're doing, you could make the data inaccessible.

In this section, we discussed digital forensics work on locked iOS backup files. The next section will cover the topic of `Handling iCloud Data`.


# Handling iCloud Data
---

Apple utilizes iCloud, a cloud service designed to store and synchronize user information, including media files, app data, device backups, and health information. Given the sensitive nature of this data, Apple employs robust encryption methods and offers two-factor authentication (2FA) on its servers. However, it's important to note that not all iCloud data is protected by end-to-end encryption; Apple retains access to certain sections when necessary.

With Advanced Data Protection enabled, encryption keys are stored on a trusted device instead of iCloud. This means that account access is contingent on having the physical device or the iCloud account credentials. While this enhances privacy, it can create challenges when applications do not fully support iCloud integration. For example, Apple's Notes app will not upload data if it exceeds the storage quota, which is a common issue given that many users have less than 5GB of free space available in their accounts.

All these features can significantly hinder a DFIR analyst’s ability to conduct forensic work on iCloud, as they may prevent experts from downloading iOS backups and accessing critical information.

Apple places several requirements on accessing iCloud services, such as signed certificates and approved developer status, leaving no open-source or free options available. You can apply to the “Apple Developer” program to obtain the necessary signatures and access rights for developing and distributing your applications, but this option won’t be available for those not registered in the Developer program.

For these reasons, turning to commercial products is often a quicker and more cost-effective solution. Some of these products are detailed below:


---
## ElcomSoft Phone Breaker


![](images/module-388-011.png)

( Image Source: elcomsoft.com)


By default, iCloud backups are enabled and automatically created each day when users charge their devices while connected to Wi-Fi. These backups store a significant amount of data, including information from third-party applications. Unlike local backups created by iTunes, iCloud backups cannot be encrypted with passwords. Apple does not provide a direct way to download iCloud backups other than by restoring them to a new device. However, users can retrieve backups from their Apple account using third-party tools such as Elcomsoft Phone Breaker.

Downloading a large iCloud backup for the first time can take several hours, but subsequent updates are faster due to their incremental nature. For those who need faster access, Elcomsoft Phone Breaker allows users to selectively capture specific data, bypassing files that take longer to download, such as music and videos. Essential information such as messages, attachments, phone settings, call logs, contacts, notes, calendar, email settings, and camera roll data can be pre-selected and downloaded in minutes, providing investigators with near real-time access to critical information. (Source: elcomsoft.com)


---
## Magnet AXIOM

Performing forensic examinations on Apple devices is often challenging for digital forensics specialists due to the high level of security implemented on Apple devices. Consequently, the security measures and features protecting these devices limit analysts' ability to perform thorough analysis. Apple maintains a strict stance on unlocking its devices, even in legal cases. However, analysts need to continue their investigation, which creates a need for various tools that can bypass security barriers. One such tool is commercial software called Magnet AXIOM.

Magnet AXIOM provides comprehensive support for multiple legal avenues to assist forensic examiners in acquiring and analyzing data from Apple devices. Since AXIOM 3.5, the software has supported Apple Warrant Returns, and with the release of AXIOM 5.9, examiners can now acquire [iCloud backups](https://www.magnetforensics.com/blog/forensic-analysis-of-icloud-backups-up-to-ios15/) for devices up to and including iOS 15 using user credentials. By accessing these iCloud backups, investigators could find data related to the following:

- App data

- Apple Watch backups

- Device settings

- Home screen and app organization

- iMessage, SMS, and MMS messages

- Photos and videos on your iPhone, iPad, and iPod touch2

- Purchase history from Apple services

- Ringtones

- Visual Voicemail password


![](images/module-388-010.png)

( Image Source : https://www.magnetforensics.com )


Now that the methodology for accessing backups on both physical devices and in the Apple Cloud environment has been established, the next step is to analyze the backup files obtained.

In this section, we introduced the subject of digital forensic investigations involving iCloud data. In the upcoming section, we will explore the topic of `Files in Backup Data` in detail.


# Files in Backup Data
---

In this section, we will examine what is included in the backups obtained from physical devices or iCloud. There are various methods and many applications you can use for this analysis. After reviewing the files within the backup, we will use the “iOSbackup” library developed for Python3 in the next section.

Let's begin by exploring the files contained in an iOS backup. In an iOS backup directory, you will find the following files in addition to the data areas:

- Info.plist File

- Manifest.plist File

- Status.plist File

- Manifest.db File


---
## Info.plist File

It contains device details such as the device name, build version, IMEI, phone number, last backup date, product version, product type, serial number, synchronization settings, and the names of installed applications, all stored in cleartext. The image below shows the top section of the “Info.plist” file content:


![](images/module-388-012.png)


---
## Manifest.plist File

The "Manifest.plist" file contains information about the backup itself. This file is typically in binary format, so you can't examine it with a text editor. However, if you want to inspect it manually, you can convert it to XML format using the "plutil" command in macOS. Once converted to XML, you can examine it with a text editor. Run the following command in the directory where the file is located to perform the conversion:

```txt
plutil -convert xml1 Manifest.plist
```

To convert it back to binary format, execute this command:

```txt
plutil -convert binary1 Manifest.plist
```

Now, let's inspect the file content.

Information about the applications on the device is organized under the “Applications” key:


![](images/module-388-017.png)


Further down in the file, you’ll find details related to the backup, such as whether the backup is password-protected and whether a PassCode is set on the device, stored within the “BackupKeyBag” structure.


![](images/module-388-016.png)


The “Lockdown” key section contains data such as the device's name, model, software, and build versions. There are also entries related to installed applications.


![](images/module-388-015.png)


---
## Status.plist File

The “Status.plist” file is also in binary format, and contains information about whether the backup is full or partial, the version number of the backup created, and the device UUID.

It’s worth noting that iOS backups have different versions, each with its specifications. The version number here hints at how to interpret the rest of the backup. For example, in version “2.4,” all files are stored in the same directory, whereas in version “3.2,” files are organized into directories that start with the first two characters of the file name.


---
## Manifest.db File

The “Manifest.db” file is an SQLite database that contains two different tables:

- Files

- Properties


![](images/module-388-014.png)


The `Files` table holds information about each file copied from the device during the backup process, including the source file, location within the backup, domain information of the file, and whether the item is a file or a directory.


`Note` : In the image below, those with “flags=1” indicate files, while “flags=2” indicates directories.


![](images/module-388-013.png)


In this section, we have discussed the files included in an iOS backup. The next section in the module will be titled `Handling Backup Data".`


# Handling Backup Data
---

## iOSbackup Library

The iOSbackup library is designed to work with Python versions 3.7 and above. At the time of writing, it works seamlessly with backups from iOS 10 to iOS 15, making it a very useful tool.

Before getting started with iOSbackup, you will need to install the library on your system. You can do this by running one of the following commands:

```txt
pip3 install iOSbackup --user
```

```txt
pip3 install iOSbackup
```

![](images/module-388-018.png)


Once installed, open the Python 3 interactive console and verify everything is set up correctly. You can launch the interactive console by typing `python3`

and press Enter. The console will then wait for user commands:

```python
Python 3.11.7 (main, Dec 15 2023, 12:09:04) [Clang 14.0.6 ] on darwin
Type "help", "copyright", "credits" or "license" for more information.
>>>
```

The first step is to import the previously installed iOSbackup library into your project. Type the following command at the console prompt (indicated by >>>) and press Enter:

```python
from iOSbackup import iOSbackup
```

```python
Python 3.11.7 (main, Dec 15 2023, 12:09:04) [Clang 14.0.6 ] on darwin
Type "help", "copyright", "credits" or "license" for more information.
>>> from iOSbackup import iOSbackup
>>>
```

If the command executes correctly without error messages, the console will prompt you again for user input. The next step is to call the “getDeviceList()” function of the iOSbackup library to display the list of backups on the system.

```python
iOSbackup.getDeviceList()
```

After running the command, the output will display a list similar to the following:

```python
Python 3.11.7 (main, Dec 15 2023, 12:09:04) [Clang 14.0.6 ] on darwin
Type "help", "copyright", "credits" or "license" for more information.
>>> from iOSbackup import iOSbackup
>>> iOSbackup.getDeviceList()
[{'udid': '00000000-000000040FF300DD', 'name': 'iPad (3)', 'ios': '17.0.3', 'serial': 'LETSDEFEND001', 'type': 'iPad8,3', 'encrypted': False, 'passcodeSet': True, 'date': datetime.datetime(2024, 2, 15, 11, 53, 43, 299197, tzinfo=datetime.timezone.utc)}, {'udid': '00000000-00000004DD50CDDE', 'name': 'iPhone-1', 'ios': '17.1.1', 'serial': 'LETSDEFEND02', 'type': 'iPhone15,3', 'encrypted': False, 'passcodeSet': True, 'date': datetime.datetime(2024, 1, 31, 11, 8, 58, 816014, tzinfo=datetime.timezone.utc)}]
>>>
```

A careful examination of the output reveals that there are two backups in the system: one associated with the device named "iPad (3)" with the serial number "LETSDEFEND001," and the other with the device called "iPhone-1" with the serial number "LETSDEFEND02."

After viewing the device backup list, you can proceed to the information-gathering phase for the identified device. First, specify the device you are working with:

```python
bck=iOSbackup(udid="00000000-00000004DD50CDDE")
```

```python
Python 3.11.7 (main, Dec 15 2023, 12:09:04) [Clang 14.0.6 ] on darwin
Type "help", "copyright", "credits" or "license" for more information.
>>> from iOSbackup import iOSbackup
>>> iOSbackup.getDeviceList()
[{'udid': '00000000-000000040FF300DD', 'name': 'iPad (3)', 'ios': '17.0.3', 'serial': 'LETSDEFEND001', 'type': 'iPad8,3', 'encrypted': False, 'passcodeSet': True, 'date': datetime.datetime(2024, 2, 15, 11, 53, 43, 299197, tzinfo=datetime.timezone.utc)}, {'udid': '00000000-00000004DD50CDDE', 'name': 'iPhone-1', 'ios': '17.1.1', 'serial': 'LETSDEFEND02', 'type': 'iPhone15,3', 'encrypted': False, 'passcodeSet': True, 'date': datetime.datetime(2024, 1, 31, 11, 8, 58, 816014, tzinfo=datetime.timezone.utc)}]
>>> bck=iOSbackup(udid="00000000-00000004DD50CDDE")
>>>
```

After running this command, you can use the “bck” object to access the device associated with the UID "00000000-00000004DD50CDDE."


`Note` : If the backup file is not in the standard directory or you are working with a backup directory moved to another location, you will need to specify the directory using the “backuproot=” parameter.

```python
bck=iOSbackup(
                    udid="00456030-000E4412342802E",
                    cleartextpassword="mypassword",
                    backuproot='/path/to/backup/directory'
)
```

To retrieve information about the device, you first need to define a key file containing the names of the fields for the required information. Then, you can print the content of these keys to the screen:

```python
Python 3.11.7 (main, Dec 15 2023, 12:09:04) [Clang 14.0.6 ] on darwin
Type "help", "copyright", "credits" or "license" for more information.
>>> from iOSbackup import iOSbackup
>>> iOSbackup.getDeviceList()
[{'udid': '00000000-000000040FF300DD', 'name': 'iPad (3)', 'ios': '17.0.3', 'serial': 'LETSDEFEND001', 'type': 'iPad8,3', 'encrypted': False, 'passcodeSet': True, 'date': datetime.datetime(2024, 2, 15, 11, 53, 43, 299197, tzinfo=datetime.timezone.utc)}, {'udid': '00000000-00000004DD50CDDE', 'name': 'iPhone-1', 'ios': '17.1.1', 'serial': 'LETSDEFEND02', 'type': 'iPhone15,3', 'encrypted': False, 'passcodeSet': True, 'date': datetime.datetime(2024, 1, 31, 11, 8, 58, 816014, tzinfo=datetime.timezone.utc)}]
>>> bck=iOSbackup(udid="00000000-00000004DD50CDDE")
>>> infoKeys=[
...   'Build Version', 'Device Name', 'Display Name', 'GUID', 'ICCID',
...   'IMEI', 'IMEI 2', 'Last Backup Date',  'Phone Number',
...   'Product Name', 'Product Type', 'Product Version', 'Serial Number',
...   'Target Identifier', 'Target Type', 'Unique Identifier',
...   'macOS Build Version', 'macOS Version'
... ]
>>> for i in infoKeys:
...     print(f'{i}: {bck.info[i]}')
...
Build Version: 21B91
Device Name: iPhone-1
Display Name: iPhone-1
GUID: LETSDEFEND_REDACTED
ICCID: 89_LETSDEFEND_REDACTED_11
IMEI: 000000000000000
IMEI 2: 000000000000000
Last Backup Date: 2024-01-31 11:09:06
Phone Number: +1 (555) 555 55 55
Product Name: iPhone 14 Pro Max
Product Type: iPhone15,3
Product Version: 17.1.1
Serial Number: 1234567890
Target Identifier: 00008120-00C4C4C4C4C4C4C4
Target Type: Device
Unique Identifier: 00008120-00C4C4C4C4C4C4C4
macOS Build Version: 22F82
macOS Version: 13.4.1
>>>
```

As shown above, we have accessed a wealth of information about the device. You can also access these details individually using the LockDown keys in the “bck” object's Manifest list, as shown in the example below.

```python
>>> bck.manifest['Lockdown']['ProductType']
'iPhone15,3'
>>> bck.manifest['Lockdown']['ProductVersion']
'17.1.1'
>>>
```


---
## Listing Installed Applications

To display the list of applications installed on the device, execute the following command:

```python
bck.info['Applications'].keys()
```

```python
>>> bck.info['Applications'].keys()
                    dict_keys(['com.apple.Keynote', 'com.apple.Numbers', 'com.apple.Pages', 'com.apple.clips', 'com.apple.iMovie', 'com.apple.mobilegarageband', 'com.apple.store.Jolly', 'com.atebits.Tweetie2', 'com.burbn.instagram', 'com.checkpoint.CheckPoint-VPN.app', 'com.digiturk.iq', 'com.disney.disneyplus', 'com.dsmart.D-Smart-BLU-iPhone', 'com.gingerlabs.Notability', 'com.google.Maps', 'com.google.Translate', 'com.google.ios.youtube', 'com.google.podcasts', 'com.karnaval.Spectrum', 'com.microsoft.Office.Outlook', 'com.microsoft.skype.teams', 'com.netflix.Netflix', 'com.trivago.iphone', 'com.tureng.sozluk', 'com.turkcell.upcall', 'us.zoom.videomeetings'])
```

For a more detailed application list, you can print the data stored under the "Applications" key in the Manifest file:

```python
bck.manifest['Applications']
```

```python
>>> bck.manifest['Applications']
{'com.apple.DiagnosticsService.Diagnostic-8374': {'CFBundleIdentifier': 'com.apple.DiagnosticsService.Diagnostic-8374', 'Path': '/Applications/DiagnosticsService.app/PlugIns/Diagnostic-8374.appex', 'ContainerContentClass': 'Data/PluginKitPlugin'}, 'com.apple.Home': {'CFBundleVersion': '825.2.8', 'ContainerContentClass': 'Data/Application', 'CFBundleIdentifier': 'com.apple.Home', 'Path': '/var/containers/Bundle/Application/A098580E-E755-4531-8ADF-67C710174AFC/Home.app'}, 'com.apple.smsFilter.extension': {'CFBundleIdentifier': 'com.apple.smsFilter.extension', 'Path': '/Applications/SMS Filter.app/PlugIns/extensionFilter.appex', 'ContainerContentClass': 'Data/PluginKitPlugin'}, 'com.google.Maps': {'CFBundleVersion': '6.84.4', 'ContainerContentClass': 'Data/Application', 'CFBundleIdentifier': 'com.google.Maps', 'Path': '/var/containers/Bundle/Application/74DC3DCB-9089-4BBC-8F6B-93FA35B1A8A1/maps.app'}, 'com.apple.ax.KonaTTSSupport.KonaSynthesizer':{...

…
>>>
```

This section discussed how to analyze an iOS backup file using the iOSbackup library and covered several analysis points. The next section, `Handling Backup Data - 2`, will provide further details on this topic.


# Handling Backup Data - 2
---

## Analyzing Call History Records

One of the most important records in digital forensics is “call history”. The Handling Locked Backups module mentioned that from iOS 13, if the “Encrypt local backup” option is not used, Call History is not included in the backup. If this option is used when taking a backup, the steps to access call history are as follows:

```python
>>> file=bck.getFileDecryptedCopy(relativePath="Library/CallHistoryDB/CallHistory.storedata")
>>> file
{'decryptedFilePath': 'HomeDomain~Library--CallHistoryDB--CallHistory.storedata',
                     'domain': 'HomeDomain',
                     'originalFilePath': 'Library/CallHistoryDB/CallHistory.storedata',
                     'backupFile': '5a4935c78a5255723f707230a451d79c540d2741',
                     'size': 1228800}
```

First, a decrypted copy of the "CallHistory.storedata" file, where the Call History is stored, is created and assigned to the "file" variable. Then, the value of the "file" variable is printed on the screen.

After this operation, a decrypted copy of the Call History will be saved as "HomeDomain~Library--CallHistoryDB--CallHistory.storedata." Since this file is an SQLite file, its content can be easily viewed with any tool with a graphical interface capable of parsing such files. However, to do this within the iOS backup, the following steps must be implemented:

```python
>>> calls = sqlite3.connect(file[''HomeDomain~Library--CallHistoryDB--CallHistory.storedata'])
>>> calls.row_factory=sqlite3.Row
>>> calllog = calls.cursor().execute(f"SELECT * FROM ZCALLRECORD ORDER BY ZDATE DESC").fetchall()
>>> for row in calllog:
...     print(f"Date: {row['ZDATE']}, Status: {row['ZANSWERED']}, Duration: {row['ZDURATION']}")
```

First, using the SQLite3 library, a connection is made to the decrypted database file obtained in the previous step, and then data is fetched from the 'ZCALLRECORD' table in that database. Instead of fetching all columns, the "SELECT" command with the following parameters can be used to list columns in a specific way as required:


`Z_ENT:` Type of call (1=Incoming Call, 2=Outgoing Call)

`ZDATE:` Date and time of the call.

`ZDURATION:` Duration of the call in seconds.

`ZADDRESS:` Contains information such as the phone number, email address, or FaceTime ID of the person being called or who called.

`ZNAME:` If associated with a contact from the contacts list, the person's name is stored in this field.

`ZISO_COUNTRY_CODE:` Country code associated with the number.

`ZSERVICE_PROVIDER:` Contains information related to the provider (e.g., Vodafone, T-Mobile, etc.).

`ZANSWERED:` Indicates whether the call was answered (1=Answered, 0=Not Answered).

`ZCALLTYPE:` Specifies the type of call (0=Third-Party App, 1=Standard Call, 8=Full AV Facetime Call, 6=Facetime Audio Only Call).

`ZDISCONNECTED_CAUSE:` A code indicating the reason for call disconnection (0=Ended, 6=Rejected).

`ZORIGINATED:` Indicates whether the call was initiated by the user (1=Outgoing, 0=Incoming).

`ZREAD:` Indicates whether the call was viewed by the user (1=Viewed, 0=Not Viewed).

`ZDEVICE_ID:` Device ID of the phone making or receiving the call.

`ZLOCATION:` Approximate geographic location information (filled only if location services are enabled).


---
## Analyzing the Pictures on the Device

To obtain a copy of the photos on the device, execute the following command:

```python
>>> bck.getFolderDecryptedCopy(
                    'Media',
                    targetFolder='restored-photos',
                    includeDomains='CameraRollDomain',
                    excludeFiles='%.MOV'
)
>>>
```

Running this command copies all files found in the device's CameraRollDomain (note that .MOV files are excluded) to the “restored-photos” directory in the directory where the command line is executed. You can view these files via “restored-photos/CameraRollDomain/Media/DCIM/100APPLE” directory once the process is complete.


![](images/module-388-019.png)


---
## Application-Specific Search

To search for all files related to a specific application and review the identified ones, execute the following command:

```python
>>> [s for s in list(bck.manifest['Applications'].keys()) if "skype" in s]
['com.microsoft.skype.teams.TeamsSiriExtension', 'com.microsoft.skype.teams', 'com.microsoft.skype.teams.extScreenShare', 'group.com.microsoft.skype.teams', 'com.microsoft.skype.teams.extNotificationService', 'com.microsoft.skype.teams.extshare']
```

As seen above, all content containing "skype" in its name, including files, groups, plugins, etc., was searched, resulting in a list. Now you can decrypt and copy these files to a directory for examination:

```python
>>> for id in [s for s in list(bck.manifest['Applications'].keys()) if "skype" in s]:
...    for prefix in ["AppDomain", "AppDomainGroup", "AppDomainPlugin"]:
...        bck.getFolderDecryptedCopy(targetFolder='skype_data-folder', includeDomains=prefix + '-' + id, )
>>>
```

The above command has the following explanation:

The first line is the same as the previous command. It searches for the keyword "skype" under the "Application" key in the "Manifest" file. In the next for loop, it decrypts the records that contain the keywords 'AppDomain', 'AppDomainGroup', and 'AppDomainPlugin' and copies them into the 'skype_data-folder'.

When the process is complete, the resulting screenshots are shown below:


![](images/module-388-020.png)


If you remember the section on iOS files and directory structures, the topic of sandboxing was covered. The screenshot above shows an example of this. The Skype directory within the “AppDomain” contains application-specific Library and Documents folders.


---
## SMS Analysis

iOS devices store SMS messages in a SQLite database file, and the path to this file is "Library/SMS/sms.db". As with the CallHistory data extraction, the first you need to get a decrypted copy of this file:

```python
>>> file=bck.getFileDecryptedCopy(relativePath="Library/SMS/sms.db")
>>> file
{'size': 417792, 'created': datetime.datetime(2023, 3, 20, 0, 4, 9, tzinfo=datetime.timezone.utc), 'lastModified': datetime.datetime(2024, 1, 31, 0, 3, 54, tzinfo=datetime.timezone.utc), 'lastStatusChange': datetime.datetime(2024, 1, 31, 0, 3, 54, tzinfo=datetime.timezone.utc), 'mode': 33188, 'isFolder': False, 'userID': 501, 'inode': 213165, 'completeManifest': {'LastModified': 1706659434, 'Flags': 0, 'GroupID': 501, 'LastStatusChange': 1706659434, 'RelativePath': 'Library/SMS/sms.db', 'Birth': 1679270649, 'Size': 417792, 'InodeNumber': 213165, 'Mode': 33188, 'UserID': 501, 'Digest': b'T&D\xcd\xa9X@\xd1\xcb\xea\xdf\xb4\x82\x84k\xe4\xa5\xdf\x88M', 'ProtectionClass': 3}, 'decryptedFilePath': 'HomeDomain~Library--SMS--sms.db'}
>>>
```

The output indicates that the decrypted file has been saved as “HomeDomain~Library--SMS--sms.db,” as seen in the “decryptedFilePath” key value.

The next step is to run the correct queries on the database to retrieve the data:

```python
>>> smsdatas = sqlite3.connect('HomeDomain~Library--SMS--sms.db')
>>> smsdatas.row_factory=sqlite3.Row
>>> smsdata = smsdatas.cursor().execute(f"SELECT * from message';").fetchall()
>>> for row in smsdata:
...     print(f"Date: {row['date']}, Read_Date: {row['date_read']}, Message: {row['text']}")
```

In the SQL query above, an attempt is made to print the content of all SMS messages, but as shown in the image below, no data is printed because there are no SMS messages available.


![](images/module-388-023.png)


---
## Analyzable iOS Backup Files

It's not possible in this module to analyze thousands of files within an iOS system one by one. However, the information provided so far explains how to access the data within a backup file. For a more detailed analysis, here are some paths and descriptions of files to examine:


![](images/module-388-022.png)


![](images/module-388-021.png)


---
## Conclusion

Because of their focus on security, Apple devices can appear to be quite complex. However, with some understanding of the logic and some practical experience, you will find that they are simpler than they first appear. This section concludes the module content.


# iOS Forensics
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/ios-forensics"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


