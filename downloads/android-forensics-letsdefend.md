<!-- htb-academy-module: 535 -->

# Introduction to Android Forensics
---


![](images/module-535-001.jpg)


`Mobile Digital Forensics and Incident Response (DFIR)` has become a critical component of modern investigations. As smartphones and mobile devices continue to play an integral role in our daily lives, they have also become vital sources of evidence in criminal cases, cybersecurity incidents, and internal investigations.

Mobile DFIR involves the collection, analysis, and preservation of digital data from devices such as smartphones, tablets, and wearables. It employs a range of techniques and tools to extract information, including call logs, text messages, emails, social media activities, location data, and app usage.

The importance of mobile DFIR in today’s digital landscape cannot be overstated because it enables investigators to uncover crucial evidence that can be pivotal in solving cases. Whether recovering deleted files or analyzing encrypted communications, mobile DFIR experts have the expertise to navigate complex digital environments.

Moreover, the applications of mobile DFIR extend beyond law enforcement agencies. Various organizations rely on these specialists to mitigate cybersecurity incidents and respond effectively to potential threats. By using advanced forensics tools and methodologies tailored to mobile devices, professionals in this field can detect security breaches or unauthorized access attempts while maintaining the integrity of digital evidence.

As technology advances rapidly and we rely on mobile devices more and more, the role of mobile DFIR becomes increasingly important. It is a key component in both criminal investigations and proactive measures against cyber threats. Mobile DFIR experts provide invaluable insights that help resolve cases efficiently while ensuring the preservation of digital evidence.


`Android Forensics` involves the process of collecting and analyzing data from Android devices to reveal valuable information for legal purposes. It includes retrieving data such as call logs, messages, emails, browsing history, social media activities, and location information.

Android Forensics experts use a variety of techniques and tools specifically designed for mobile device analysis. They utilize both software and hardware tools tailored for digital forensics investigations. The tools enable data extraction from locked or damaged devices while ensuring that the evidence remains intact and admissible.

The role of an Android Forensics expert goes beyond just extracting data; it also involves analyzing and interpreting the information collected, requiring a deep understanding of mobile operating systems and their underlying architectures.

Findings from Android Forensics can be crucial in both criminal investigations and civil litigation. These findings provide help to establish timelines, identify suspects or victims, prove intent or causation, and even disprove false alibis.

As technology continues to evolve, so does the field of Android Forensics. Each new operating system release and mobile device model brings new challenges. Therefore, professionals in this field need to stay updated with the latest advancements in technology and digital forensics tools.

In summary, Android Forensics plays a vital role in modern investigations. It provides critical insight into digital evidence found on Android devices. It ensures accurate data extraction and reliable evidence collection for legal proceedings by combining the expertise of a skilled Android forensics expert with advanced forensics tools.


# Android File System
---

In this section, we will take a broad look at the file system used in the Android operating system and learn the basics. Like all OSes, the Android OS (based on the Linux kernel) has a file system, and files and folders on this file system are hierarchically organized.

In other words, the Android file system is a hierarchical directory structure used for storing applications and data. Standardization in this area ensures that application developers use the same language, thus ensuring that applications operate reliably and healthily on every Android device.

The open-source nature of Android allows users to actively participate in the development of the ecosystem, providing access to its inner workings and adjustments, thereby creating a dynamic application ecosystem. To combine this flexibility with security, there are certain design rules that applications must follow when accessing files/directories or, more broadly, data.


![](images/module-535-004.jpg)


---
## File System Metadata

The Android file system is optimized to allocate storage and manage space efficiently. Android uses EXT4 (the fourth extended file system) for performance and reliability; efficient block allocation helps minimize fragmentation, while the journaling mechanism preserves data integrity during power failures. As a result, it provides a significantly more stable and robust structure compared to previous file systems like EXT3 and EXT2.

Android is built on Linux (as the main storage format) and uses the EXT4 file system. Thanks to the advantages of EXT4, Android scales to larger devices and offers superior performance compared to older formats. The EXT4 file system is a journaling file system where each file or directory has a unique inode number, and details like access/permissions are tracked through these inode numbers.

In Android, file access is controlled through application permissions, so that unauthorized changes are prevented by applications operating in isolated sandboxes. There is a separate virtual environment for each application. In these virtual environments, each application only has access to its own files, data, and resources. Other applications cannot access the system’s files, data, or resources. This way, even if an application runs faulty or malicious code, it can not cause harm to other applications or the system.

Additionally, memory management techniques such as caching and swapping are used to ensure that foreground applications have sufficient RAM to function optimally.


---
## Hierarchy of Directories

The Android file system is divided into the following sections:

- `Boot Partition (/boot):` When your phone starts, the bootloader first loads the kernel and recovery loader from the boot partition. The kernel is responsible for the core functions of the operating system, and the recovery loader allows you to reset your phone to factory settings or access other advanced options.

- `System Partition (/system):` The system partition contains the files necessary for the Android operating system to function properly. These files include applications, frameworks, fonts, and settings.

- `Data Partition (/data):` The data partition contains all user-installed applications and data. This includes downloaded applications, photos, music, videos, and other files.

- `Storage Partition (/storage):` The storage partition contains external storage devices such as SD cards or USB drives. These devices can be used to provide additional storage space when the internal storage of your phone is full.

- `Recovery Partition (/recovery):` The recovery partition is a special partition that allows you to boot your phone into recovery mode or bootloader. Recovery mode lets you reset your phone to factory settings or access other advanced options.


![](images/module-535-003.png)


---
## Media Scanner

The Android operating system includes many specialized tools tailored to the needs of mobile device users. One of these tools is the Media Scanner. The Media Scanner maintains a database that indexes multimedia content on the device. It regularly scans physical storage locations, detects media files, and updates the Media Store database. For example, the Media Scanner is responsible for extracting details such as artist name, title, duration, file size, etc. from a newly added music file and storing them in the Media Store database.

Multimedia applications loaded on the Android device access multimedia content by communicating with the Media Scanner instead of indexing the file system, ensuring security.

In addition, this component allows applications to create and maintain symbolic links to external storage devices, enabling effective content indexing with reliable access to files stored off-device.

Android devices support several file systems, including EXT2, EXT3, and FAT32. Depending on the manufacturer, some phones may also support open-source Linux file systems such as JFFS2 or YAFFS2.


---
## File System Encryption

The Android operating system uses various data encryption methods to protect user data in case the device is physically compromised by malicious actors. In simple terms, this means that the data in memory is only meaningful to the operating system if it is unlocked with a password known only to the user.

Older versions of the Android operating system used Full Disk Encryption (FDE). However, it was found that there were practical issues with encrypting the entire disc in terms of performance and usability. Performance issues arose because the entire storage had to be decrypted when the device was turned on, which was time-consuming, used significant system resources, and drained battery life.

This is why File-Based Encryption (FBE) was introduced in Android 7.0. This option allows only certain files to be encrypted.

In systems with FDE, the device could not perform almost any function without user key entry, whereas in systems with FBE, this disadvantage has been eliminated. With the Direct Boot approach, the device can boot up to the lock screen without requiring a key or authentication from the user.

There are two types of encrypted storage in FBE systems:

`CE storage (Credential Encrypted Storage):` This is storage encrypted with credentials such as a lock screen password or fingerprint scan. This is where most of the data used by applications and users is stored. Data in CE storage is accessible once the device is unlocked. For example, to access photos, messages, and contacts stored by an application, you need to unlock the device.

`DE storage (Device Encrypted Storage):` This is storage that is encrypted by the device's secure hardware (Trusted Execution Environment - TEE). It provides a higher level of security than CE storage. It stores system data, critical data from some applications, and other important information managed by the TEE. Even after the device is unlocked, accessing data in DE storage requires the TEE verification process. In other words, accessing critical data such as the device's operating system or an application's encryption key requires operations on the hardware where the data resides. Not all devices may support the TEE feature and therefore DE. The device hardware must support this feature.

In some Android devices with Qualcomm Snapdragon processors, TEE is provided by Qualcomm's dedicated Secure Element (SE) chip.

In some Android devices with Samsung Exynos processors, TEE is provided by Samsung's dedicated Knox Vault chip.

On some Android devices with MediaTek Helio processors, TEE is provided by MediaTek's dedicated TrustZone chip.


---
## File System Permissions

On Android, file systems generally have a Unix-like structure, and file permissions are based on the UNIX model. In this model, there are three types of permissions for each file or directory: read, write, and execute. These permissions can be assigned differently to the file owner, the file's group, and other users.


![](images/module-535-002.png)


Android file system permissions have been significantly modified from those found in the Linux kernel adapted for mobile devices. Applications run in isolated sandboxes that restrict access to other applications' data and system resources.

The Android operating system uses a virtual file system (VFS) to work with storage devices that may have multiple and/or different file systems. The VFS provides a virtual interface for common file system operations (such as read/write/open/close) and provides developers with familiar APIs and directory structures, reducing code complexity. Back-end operations are handled by the VFS using the FUSE (Filesystem in Userspace) feature commonly used in Linux systems.

FUSE (Filesystem in Userspace) is a component of VFS that allows applications to use external storage environments and handles associated complexities such as device compatibility and permission management.


---
## Android SandBox

In Android, sandboxing is a security measure used to protect applications or critical parts of the operating system from other applications. Each Android application runs in its own virtual environment (sandbox) and is restricted to prevent it from affecting other applications or parts of the operating system. Each Android application operates within its own process. These processes are isolated from each other, which means there is no direct access to an application's memory or data from other applications.

This section has covered the structure and features of the Android file system. The next section will cover the topic of `Handling Locked Devices`.


# Handling Locked Devices
---

Modern Android devices use hardware-based methods to secure rich personal data, such as personal photos, and prevent unauthorized disclosure of this sensitive information.

To fully understand the device we are investigating, we need to be familiar with its technical specifications. Details such as whether it uses FDE (Full Disk Encryption) or FBE (File Based Encryption), which we discussed in the previous section, are crucial at this stage.

In other words, accessing a locked Android device and examining its data will require different techniques and approaches depending on the manufacturer, the ROM, and the Android version. At this stage, the most important thing is to be patient and careful. Any mistake could corrupt the data on the device or destroy its evidential value.


---
## Preparation

Security should always be a top priority, whether you are an IT manager or a user of devices such as Android phones and tablets. Google has taken many steps to make the platform as secure as possible. One of these measures is Lock Mode, which disables fingerprint sensors and facial recognition features, making PIN or pattern the only way to unlock the device.

Another feature designed to protect data on Android phones is Application SandBox. SandBox assigns a unique UID to each application and operates within its CPU and RAM space. This feature prevents malicious applications from trying to access other applications or the operating system. In addition, Android supports SELinux (Security-Enhanced Linux), which is also widely used in the Linux ecosystem and provides additional protection.

Android Device Manager (ADM) is another useful tool for locating and recovering lost or stolen smartphones. ADM makes it possible to remotely locate and wipe a phone. It is therefore important to be cautious before bringing the device online for examination.

When an Android device is delivered to you for digital forensics analysis, the first thing you need to know is whether the access information for the device was provided by the user of the device. This situation can vary depending on the type of case. For example, a person who has been the victim of a cyber attack is likely to cooperate with you in examining their device. However, if the device in your possession belongs to an attacker rather than a victim, you are unlikely to have access to any credentials for the device.

If the seizure occurs while the device is turned on, you should immediately isolate the device from network connections.

The next step should be to disable features that would restrict your access, such as the device PIN and screen lock, from the device's settings menu. At this point, it is important to remember that depending on the Android version, manufacturer, etc., you may also need to perform verification to disable such security measures. We cannot guarantee the results, but it is worth a try.

Another detail to keep in mind is that digital forensics requires some basic steps that we have discussed in previous sections. To recap, these steps include establishing a chain of custody, minimizing third-party interference, and documenting all actions.


---
## Getting Data From a Locked Device

Just because you can't bypass screen locks, device PINs, or fingerprint security doesn't mean all is lost.

Android is a large ecosystem with different applications from different manufacturers. Each user also has different configurations. This is where ADB (Android Debug Bridge) could be a tool to get us some results.

ADB (Android Debug Bridge) is a command-line tool that allows you to connect your Android device to your computer, allowing you to develop and debug on the device.

We'll explain how to set up and use ADB in later sections of this module, but first, let's look at what ADB can do:

`Application Installation and Removal` : Allows you to install or remove Android package files (APKs) directly from a connected device.

`File Transfer` : Enables copying and transferring files between your computer and Android device.

`Shell Command Execution` : Provides access to the command line on your Android device, allowing changes at the operating system level.

`Logcat Viewing` : Helps with debugging by allowing you to view system and application logs in real time.

`Screenshot and Screen Recording` : Allows you to capture screenshots or record the screen of your device.

Normally, connecting to an Android device using ADB requires several security steps: First, the device must be in 'developer mode', then USB debugging must be enabled, and finally the computer to which the device is connected must be authorized. However, to ensure that the device meets these requirements, all we have to do is try. If we are lucky, we may find a version of Android that does not require device authentication or a debugger feature that is already enabled by the user. After connecting the device to a computer with the Android Platform Tools installed, we can start with the below command:

```txt
adb devices
```

![](images/module-535-005.png)


Unfortunately, as shown in the screenshot, we are faced with a device that requires "Device Auth" even though Developer Mode is enabled. In this case, we need to unlock the device and accept the 'Device Auth' on the screen in order to proceed. We will not be able to proceed if we do not have the information to unlock the device.

Once we have completed this step, we can connect to the device using the `'` adb shell' command to access the data on the device:

```txt
adb shell
```

![](images/module-535-006.png)


Another useful feature on Android devices is MTP (Media Transfer Protocol). MTP is usually used to easily copy files from an Android device to a computer. This feature behaves differently depending on the Android version, user preferences, and manufacturer settings. On some devices, you can access files as soon as you connect the device to a computer via USB, while on others you need to unlock the device screen to allow access. To check if we can access files after connecting the device via USB to a Linux system, we can use the `mount | grep gvfs` command to see if the MTP device is mounted:

```txt
mount | grep gvfs
```

![](images/module-535-007.png)


The device is recognized by the operating system and mounted in the directory "/run/user/1000/gvfs/". To confirm, let's list this directory:

```txt
ls -h /run/user/1000/gvfs
```

![](images/module-535-008.png)


The Dooge X95, the device used in this lab, appears to be connected under the directory `mtp=DOOGEE_X95_TE585B1ZM11097115`. We can now access the files:

```shell
ls -al /run/user/1000/gvfs/mtp\:host\=DOOGEE_X95_TE585B1ZM11097115/
```

![](images/module-535-012.png)


As you can see, we were lucky this time and were able to access the file system without the need for authentication. This access is not as useful as the system-level access provided by ADB, but it is still quite valuable for digital forensics as it allows access to a significant amount of data.

We have used Linux for the example here, but you will often be able to access the device's files similarly if you connect an Android device to a Windows or MacOS system. One important detail to note is that this method connects the device's memory to the computer in read/write mode, which could potentially lead to a chain of custody issues due to activities performed by the operating system or any security applications. Therefore, it is recommended to configure the operating system to mount MTP devices in RO (read-only) mode before connecting a digital forensics device. For example, on Linux systems, MTP devices are mounted as RW (Read-Write) only for root users and RO (Read-Only) for other users. It is therefore important to connect the device in a normal user session and not as root for digital forensics purposes.


![](images/module-535-011.png)


If the methods described here do not yield results, the best module of action would be to seek assistance from specialized commercial companies or to use software designed for this purpose. For example, Tenorshare 4uKey for Android can help you bypass the lock and unlock your phone and it works with major brands such as Samsung, LG, Motorola, Xiaomi, and Google. Due to the nature of the Android ecosystem, with many manufacturers and different security mechanisms, we cannot cover them all here, but you can find a suitable option based on your hardware.

Alternatively, Google's Android Device Manager can be an effective option for remotely changing lock codes. However, you will need the login details for the Gmail account installed on the device.


---
## Unlocking the Android Pattern Lock

Let's start by repeating something we said before. Android gives manufacturers lots of flexibility, so they can use different software and hardware security measures. There is no single method for Android devices. We can still discuss some general methods.

To bypass an Android pattern lock, delete the "gesture.key" file via ADB and restart the device. To do this, you need to enable developer mode and turn on USB debugging. If these conditions are met, we can delete the file as follows:


![](images/module-535-010.png)


---
## Andriller

Andriller is a free and open-source tool developed in Python 3 that runs on Ubuntu systems. It features a graphical user interface and can bypass Android security using brute force. In the next section, we will look at how to use this app to get past the lock on the device.


![](images/module-535-009.png)


Now that we have successfully accessed the device, we can move on to how to analyze the data.

In this section, we have covered digital forensics analysis of locked Android devices. The next section will cover ' `Evidential Data on Android` '.


# Evidentiary Data on Android
---

Android devices are becoming more and more widespread, and as their capabilities grow, they are better able to meet users' needs. As a natural consequence of this process, a large amount of data is processed by these devices. User data collected on the device, such as location data, messages from various instant messaging applications, photos, videos, emails, call logs, and SMS records, is becoming highly valuable for digital forensics. Let's take a closer look at the processes involved in collecting and processing this data.


---
## Identifying the Device

The Android ecosystem does not revolve around standard hardware from a single manufacturer like the iPhone and iOS. The Android operating system released by Google is offered to users on different hardware options developed by multiple manufacturers, including Samsung, Google, Huawei, LG, and Sony. The differences go beyond hardware. The modifications and enhancements made by manufacturers to the "Base Android" system released by Google also vary, creating a world with a multitude of different options.

The security of user data on mobile devices, one of today's most important promises, is also an area where manufacturers' solutions differ. In other words, each manufacturer adds its own security options on top of the basic Android security features provided by Google, offering customized solutions to their customers.

It does not stop there. Android users have an active network, and many enthusiastic volunteers share various modifications of different sizes and levels online so that other users can benefit from them. Components such as different ROMs from the manufacturer's distributed ROM and different bootloaders are widely used.

While these differences may not be very noticeable from the end user's perspective, they often become quite confusing when it comes to digital forensics.

Therefore, when performing digital forensics on an Android device, the first step is to determine the characteristics of the hardware and software at hand. The following information is essential to get started:

- Device Model

- Serial Number

- IMEI Number

- Operating System Version

- Security Patch Level

- Whether the Device is Rooted

- User Profile

- Device Lock Status

Once we have gathered information about the device, we can move on to the data analysis phase.

The first step in digital forensics investigation is to take a system image and process that image to maintain the integrity of the evidence chain.


---
## Physical Imaging

The most reliable way to create a digital forensics image of an Android device is to take a physical image. A physical image is a bit-for-bit copy of the device's memory areas and contains all the data on the device. This type of image is the most reliable and comprehensive data source for forensic investigations. However, there are two different methods for creating such an image, each with its own challenges and risks:

The first method involves accessing the system in a laboratory environment using specialized hardware to copy the memory chips. This method requires advanced expertise and equipment and carries the risk of causing irreparable damage to the device being examined.

The second method involves accessing the device using ADB, as described in the previous section, and then installing packages or sets of packages that allow us to operate as the 'root' user. This method involves copying files and writing data to the device, which poses risks to the chain of evidence. However, it is a simpler and faster method than the first.


---
## Logical Imaging

The second option is logical imaging if a physical image cannot be obtained. Logical imaging involves connecting the device to a computer and copying the files from the file system. While this method is relatively simpler, it provides limited access to the file systems (we cannot access system areas) and only allows us to work with user space data. One way to access files is to use MTP, as described in earlier sections. Below is a screenshot of a device accessed in this way.


![](images/module-535-014.png)


Another way is to copy specific files and directories using the adb command. As shown in the screenshot below, we first create a directory into which we will copy the data from the device. Using the `adb pull` command, we copy the files from the "/ `storage` directory on the device to the newly created directory. The `adb pull` command recursively copies the data to the destination directory without requiring any additional parameters.


![](images/module-535-013.png)


In this section, we have discussed some procedures for digital forensics on Android devices. The next section will cover `Android Forensics Tools`.


# Android Forensics Tools
---

Instead of manually advancing Android forensics processes, you can also use software specifically designed for this purpose. Many of these tools are commercial and require payment. Examples of such software include X-Ways Forensics, Mobiledit, MSAB, and Magnet. Although each of these products has different features, they generally come with toolsets that facilitate "imaging" and "analysis".

In keeping with our tradition, we will continue to discuss open-source solutions in our modules. These solutions are freely available to everyone.


---
## Andriller

The first tool is "Andriller", which has been mentioned in previous sections.

Andriller is a Python3-based tool with a graphical user interface, available for free in its community edition, and runs on Ubuntu systems.

To install Andriller:

First, you need to install the "adb" package, which Andriller uses to communicate with Android devices, and the "python3-tk" package, which is needed for Andriller's graphical interface:

```txt
sudo apt-get install android-tools-adb python3-tk
```

Then, download the Andriller repository from GitHub:

```txt
git clone https://github.com/den4uk/andriller.git
```

Next, navigate to the downloaded repository directory and use the “pip” command to install the required Python libraries:

```txt
cd andriller
```

```txt
pip3 install -r requirements.txt
```

After these steps, you can run the Andriller tool:

```txt
python3 -m andriller
```

If all goes well, you should see an interface like the one below:


![](images/module-535-022.png)


The first thing you need to do is select the directory where Andriller will store the collected data. Click the 'Output' button in the 'Global Output Location' section and select a directory.

After connecting your device to the computer, click the 'Check' button in the 'Extraction (USB)' section. If Andriller successfully connects to the device, the serial number of the connected device will appear next to the button as "Serial ID", indicating that everything is proceeding correctly:


![](images/module-535-021.png)


You can now start the data extraction process by clicking the 'Extract' button. Andriller will attempt to retrieve files using the 'Device Backup' method and will ask you to allow the device to perform a backup. At this stage, you will need to go to the device and authorize.


![](images/module-535-020.png)


You will see output similar to the following in the information area of the screen when the copy process is complete:


![](images/module-535-019.png)


When the process is complete, you will see a directory called "DEVICESERIAL_BACKUPDATE" under the initial "Output" directory we defined:


![](images/module-535-018.png)


Within this directory, you will find an HTML summary of the operation in the file "REPORT.html", a list of exported files in the file "REPORT.xlsx" and the "data" directory containing information about the applications on the Android device.


![](images/module-535-017.png)


In the next step, you can use the 'Parse (TAR)' and 'Parse (AB)' fields in Andriller to extract the 'DataStore.tar' and 'Backup.ab' files from the obtained image. These folders will also be created in the 'Output' directory:


![](images/module-535-016.png)


Under these directories, you can obtain important database files for Digital Forensics, such as:


![](images/module-535-015.png)


In addition to these, you can also find relevant data in the folders of installed applications under the “/data” directory.


---
## Androidqf

Another application we can use for Android forensics is “Androidqf.” Named after Android Quick Forensic, this application does not offer as much detail as other tools but aims to quickly provide the essential data needed for a digital forensics operation.

To install Androidqf, clone the repository from GitHub:

```txt
git clone https://github.com/botherder/androidqf.git
```

After downloading the repository, navigate to the “build” directory of this GO language-based application and run it:

```txt
cd androidqf/build
```

```txt
androidqf_linux_amd64
```

![](images/module-535-026.png)


When you run the application, it automatically connects to the device connected to the computer and starts collecting information about it. The information collected is written to a directory with the same name as the "acquisition id" specified in the "Starting a new acquisition" section.

You will then be asked if you wish to make a backup of the system before proceeding. You can choose using the up/down arrows and continue by clicking Enter.

We chose 'No backup' and Androidqf started collecting system logs, then information about applications installed on the device, and finally asked if we wanted copies of applications found.


![](images/module-535-025.png)


As we selected 'Do not download', it finished the process at the next stage.

The contents of the directory it created for us are as follows:


![](images/module-535-024.png)


In this directory:

- The file "dumpsys.txt" contains the output of the "adb shell dumpsys" command. This file contains information about active and past activities, current windows and their states, battery status and history, and memory usage (meminfo).

- The 'getprop.txt' file contains the output of the 'adb shell getprop' command, which provides detailed information ranging from the device's serial number and model to its current hardware configuration.

- The 'logcat.txt' file contains the output of the 'adb shell logcat' command, which provides system log records.

- The “packages.json” file lists the APKs installed on the system and their details.

- The “processes.txt” file lists the running processes on the system and their details:


![](images/module-535-023.png)


The “Settings_” files contain database dumps related to system settings.


---
## Conclusion

Digital forensics on Android systems is a complex process that must be approached with care. To achieve accurate results, it is crucial to initially determine the software and hardware we are dealing with and work with appropriate tools while maintaining records and backups at every stage to prevent data loss and preserve the integrity of the evidence chain.


# Android Forensics
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/android-forensics"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


