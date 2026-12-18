<!-- htb-academy-module: 288 -->

# Tools and Methodologies
---

Mobile devices are integral to modern life, holding vast amounts of personal and professional data. Android devices dominate the global market, making Android forensics a crucial skill for digital investigators. Android digital forensics is a branch of forensic science that involves the recovery and investigation of data found in Android devices, such as smartphones and tablets. This field has grown significantly with the growth of mobile technology, becoming crucial for solving crimes, conducting corporate investigations, and resolving legal matters. Forensic experts analyze data from Android devices to uncover evidence that can be crucial in various contexts, from theft to cybercrime. The unique challenges in mobile forensics, such as device diversity, encryption, and the volatility of data, require specialized knowledge and tools.

#### Prerequisites

Before starting to explore the Android forensic methodologies, certain prerequisites must be met to conduct effective and efficient analyses.

|**Prerequisite**|**Description**|
|-|-|
| `Rooted Devices` | Full system access is often required to perform deep forensic analysis. Rooting devices allows investigators to bypass security measures put in place by manufacturers and access all areas of the device's file system. |
| `Data Acquisition` | This is the process of extracting data from the device. It must be done carefully to ensure data integrity and to prevent any modifications during the extraction process. |
| `Selecting the Right Tools` | A variety of software tools are essential for mobile forensics. These range from commercial forensic suites to custom scripts that assist in automating data extraction and analysis processes. |

#### Steps and Methodologies

The methodology of Android forensics typically follows several key steps.

|**Step**|**Description**|
|-|-|
| `Root Access` | Rooting the device to gain complete access to all data. This step is essential to bypass security restrictions and ensure no data is overlooked during the forensic analysis. |
| `Acquisition` | Extracting data from the device while maintaining its integrity and preventing any alterations. |
| `Analysis` | Examining the data to identify relevant information. |
| `Reporting` | Documenting the findings and the process in a clear, detailed, and reproducible manner. |

#### Tools

A variety of tools are employed in Android digital forensics, each suited for different aspects of the forensic process.

|**Tool**|**Description**|
|-|-|
| `ADB (Android Debug Bridge)` | A versatile command-line tool that allows communication with a connected Android device for various development and debugging tasks. |
| `RootAVD (GitHub project)` | An open-source project on GitHub that facilitates rooting Android Virtual Devices (AVDs) for enhanced testing and development flexibility. |
| `Magisk` | A tool for rooting Android devices that also allows for modifications without altering the system partition, enabling systemless rooting. |
| `SuperSU` | An application that manages root permissions for apps on rooted Android devices, providing control over which apps have access to elevated privileges. |
| `ALEAPP (Android Logs, Events, and Protobuf Parser)` | A tool designed to parse through Android logs, events, and Protobuf files to aid in forensic investigations. |
| `Autopsy` | A comprehensive digital forensics platform that analyzes all types of mobile devices, known for its ability to recover deleted files and investigate digital media. |

#### Concerns

Several concerns must be addressed in Android digital forensics:

|**Concern**|**Description**|
|-|-|
| `Data Loss` | There is always a risk of losing data during the forensic process, especially if proper procedures are not followed. This can compromise the investigation and the utility of the extracted data as evidence. |
| `Legal Concerns` | Legal implications are significant in Android forensics. Forensic analysts must ensure compliance with laws regarding privacy, data protection, and lawful search and seizure. It is critical to maintain a clear chain of custody and to document every step of the forensic process to uphold the admissibility of evidence in legal proceedings. |


# Rooting Android Devices
---

Rooting is the process of obtaining privileged control, often referred to as `root access`, over the Android operating system. This elevated permission level allows users and applications to perform actions that are otherwise restricted, such as modifying system files, uninstalling pre-installed apps, and accessing hardware features at a low level. In the context of Android forensics, rooting can be a valuable tool for investigators seeking to extract comprehensive data from a device.

In Unix-like operating systems, the `root` user is the superuser with unrestricted access to all system commands and files. Android, being based on the Linux kernel, inherits this permission structure. By default, Android devices operate under a set of permissions that limit user access to certain system areas for security and stability reasons. Rooting effectively elevates the user's permissions to those of the `root` user, bypassing these limitations.

---
## Methods of Rooting

#### Unlocking the Bootloader

Unlocking the bootloader is a critical initial step in the process of rooting an Android device. The bootloader is a fundamental program that executes every time the device is powered on; it initializes the hardware and loads the operating system kernel. Manufacturers often lock the bootloader to prevent unauthorized modifications to the device's firmware and operating system, thereby ensuring device security and stability. This lock serves as a safeguard against the installation of unapproved custom firmware that could compromise the device's functionality or user data.

The process of unlocking the bootloader typically involves several technical steps. In some devices, the user must obtain an unlock key or permission from the device manufacturer, which may require registering on the manufacturer's developer website and agreeing to terms that acknowledge the risks involved. Once the unlock key is obtained, the device is connected to a computer via USB, and specific command-line tools, such as Android Debug Bridge (ADB) and Fastboot (firmware flashing tool), are used to send commands to the device. These commands initiate the unlocking sequence, which modifies the bootloader to accept custom firmware and kernels. This process removes the manufacturer's restrictions, allowing deeper access to the device's system partitions.

However, unlocking the bootloader comes with significant implications.

|**Implication**|**Description**|
|-|-|
| `Warranty Voidance` | Unlocking the bootloader often voids the manufacturer's warranty due to unauthorized modifications affecting device reliability and security. |
| `Risk of Data Loss` | An automatic factory reset may lead to the loss of all user data if it's not backed up beforehand. |
| `Security Vulnerabilities` | An unlocked bootloader can expose the device to security risks by allowing the installation of unsigned or malicious firmware and apps, which could compromise the system and user data. |

#### Exploiting Vulnerabilities

Exploiting vulnerabilities is a method used to gain root access on Android devices without the need to unlock the bootloader. Applications like [KingoRoot](https://www.kingoapp.com/) and [Towelroot](https://towelroot.com/) automate this process by scanning the system for known vulnerabilities and executing code that grants root permissions. While this method can be convenient, it carries significant risks. Manipulating the operating system at such a fundamental level can destabilize the system, leading to performance issues, data loss, or even rendering the device unusable. Therefore, while exploiting vulnerabilities can lead to root access, it should be undertaken with extreme caution due to the potential security and stability implications. Below are some known vulnerabilities that are exploited by such tools.

- `Towelroot`:

  - `Exploited Vulnerability`: [CVE-2014-3153](https://nvd.nist.gov/vuln/detail/CVE-2014-3153), commonly known as the `Futex bug`.

  - `Description`: This is a flaw in the Linux kernel's futex subsystem that allows for privilege escalation. The vulnerability enables an attacker to gain higher privileges by manipulating the `futex` syscall, which handles fast user-space locking.

  - `Impact`: By exploiting this vulnerability, Towelroot can grant root access on devices running affected kernel versions, particularly those using Android versions before the vulnerability was patched in mid-2014.

- `KingoRoot`:

  - `Exploited Vulnerabilities`: KingoRoot employs multiple exploits depending on the device model and Android version. Some of the notable vulnerabilities include:
    - [CVE-2013-6282](https://nvd.nist.gov/vuln/detail/CVE-2013-6282): A vulnerability in the `put_user` and `get_user` functions, which can lead to privilege escalation due to improper input validation.
    - [CVE-2015-3636](https://nvd.nist.gov/vuln/detail/CVE-2015-3636), known as the `PingPongRoot` exploit: This flaw affects the kernel's netlink sockets, allowing for arbitrary code execution with elevated privileges.
    - [CVE-2015-1805](https://nvd.nist.gov/vuln/detail/CVE-2015-1805), referred to as the `iovyroot` exploit: A kernel vulnerability that allows attackers to write arbitrary data to kernel memory, leading to root access.

  - `Description`: KingoRoot scans the device for these and other vulnerabilities, applying the appropriate exploit to gain root access without user intervention.

  - `Impact`: By targeting unpatched security flaws, KingoRoot can root a wide range of devices without the need for unlocking the bootloader or flashing custom recovery images.

#### Custom Recovery and ROMs

Installing a custom recovery, such as [Team Win Recovery Project](https://twrp.me/) (TWRP), grants users root access over their Android devices by allowing them to flash custom firmware, rooting packages, and perform advanced system operations. A custom recovery replaces the stock recovery environment provided by the manufacturer, which typically offers limited functionality for basic maintenance tasks like factory resets or system updates. With a custom recovery installed, users gain access to a broader set of tools and features, including the ability to create full system backups (Nandroid backups), wipe specific partitions, and install [custom ROMs](https://en.wikipedia.org/wiki/List_of_custom_Android_distributions) that can significantly alter or enhance the device's performance and capabilities. The process of installing a custom recovery requires an unlocked bootloader. Once the bootloader is unlocked, users can replace the stock recovery by flashing the custom recovery image onto the device.

---
## Rooting an AVD

In the following examples, we will go through the process of rooting an Android Virtual Device (AVD) using open-source project [rootAVD](https://gitlab.com/newbit/rootAVD). This project automates the process of rooting an AVD. Rooting an AVD involves modifying its system image to include the necessary binaries and applications that grant root access, such as the `su` binary and a Superuser management app. More details about root management apps will be covered in the next section.

The rootAVD project includes a script that automates the rooting process of the AVD by modifying its system image to include root access capabilities. Once a target AVD is selected, the script locates its system image files, such as `system.img` and `ramdisk.img`, which contain the core components of the AVD's operating system. By mounting the `system.img` file to a temporary directory, the script injects root binaries like the `su` (superuser) binary into the system directories and adds a Superuser application APK to manage root permissions within the AVD. After making these modifications, the script unmounts the system image and repackages the modified files, preparing the AVD to run with the new system image. The rooted AVD can then be launched using Android Studio or command-line tools, with root access enabled.

In the following example, we will showcase a scenario where a forensic team has acquired an Android device and is tasked with examining it. For this demonstration, we will use an Android Virtual Device (AVD) to illustrate the rooting process. Let's start Android Studio and create a new virtual device. For this example, let's use a `Pixel 4 | API 29 | Google Play` configuration and name it `RootingAVD`. While creating the device, ensure that a `Google Play` Android image is selected; this will provide us with a production (unrooted) device. Also, make sure the image's architecture matches your system's architecture. Once the device is created, click the `Start` button to launch it. Once the device is launched, we can confirm that the device is running a production build.

```shell
adb root

adbd cannot run as root in production builds
```

Let's run the following command to download the rootAVD project locally.

```shell
git clone https://gitlab.com/newbit/rootAVD.git

Cloning into 'rootAVD'...
remote: Enumerating objects: 563, done.
remote: Counting objects: 100% (50/50), done.
remote: Compressing objects: 100% (38/38), done.
remote: Total 563 (delta 31), reused 19 (delta 12), pack-reused 513 (from 1)
Receiving objects: 100% (563/563), 72.46 MiB | 5.62 MiB/s, done.
Resolving deltas: 100% (343/343), done.
```

Once downloaded, let's navigate to the project's directory and execute the script.

```shell
cd rootAVD
./rootAVD.sh

<SNIP>
Command Examples:
./rootAVD.sh
./rootAVD.sh ListAllAVDs
./rootAVD.sh InstallApps

./rootAVD.sh system-images/android-34-ext8/google_apis_playstore/arm64-v8a/ramdisk.img
./rootAVD.sh system-images/android-34-ext8/google_apis_playstore/arm64-v8a/ramdisk.img FAKEBOOTIMG
./rootAVD.sh system-images/android-34-ext8/google_apis_playstore/arm64-v8a/ramdisk.img DEBUG PATCHFSTAB GetUSBHPmodZ
./rootAVD.sh system-images/android-34-ext8/google_apis_playstore/arm64-v8a/ramdisk.img restore
./rootAVD.sh system-images/android-34-ext8/google_apis_playstore/arm64-v8a/ramdisk.img InstallKernelModules
./rootAVD.sh system-images/android-34-ext8/google_apis_playstore/arm64-v8a/ramdisk.img InstallPrebuiltKernelModules
./rootAVD.sh system-images/android-34-ext8/google_apis_playstore/arm64-v8a/ramdisk.img InstallPrebuiltKernelModules GetUSBHPmodZ PATCHFSTAB DEBUG
./rootAVD.sh system-images/android-34-ext8/google_apis_playstore/arm64-v8a/ramdisk.img AddRCscripts
```

At the bottom of the output, there are some examples indicating the correct usage of the script. Issuing the following command will reveal the location of the `ramdisk.img` file, for each of the installed AVDs.

```shell
./rootAVD.sh ListAllAVDs 

<SNIP>
./rootAVD.sh system-images/android-29/google_apis_playstore/arm64-v8a/ramdisk.img
./rootAVD.sh system-images/android-29/google_apis_playstore/arm64-v8a/ramdisk.img FAKEBOOTIMG
./rootAVD.sh system-images/android-29/google_apis_playstore/arm64-v8a/ramdisk.img DEBUG PATCHFSTAB GetUSBHPmodZ
./rootAVD.sh system-images/android-29/google_apis_playstore/arm64-v8a/ramdisk.img restore
./rootAVD.sh system-images/android-29/google_apis_playstore/arm64-v8a/ramdisk.img InstallKernelModules
./rootAVD.sh system-images/android-29/google_apis_playstore/arm64-v8a/ramdisk.img InstallPrebuiltKernelModules
./rootAVD.sh system-images/android-29/google_apis_playstore/arm64-v8a/ramdisk.img InstallPrebuiltKernelModules GetUSBHPmodZ PATCHFSTAB DEBUG
./rootAVD.sh system-images/android-29/google_apis_playstore/arm64-v8a/ramdisk.img AddRCscripts
```

In this example the AVD configuration is a `Pixel 4 | API 29 | Google Play | arm64-v8a`, where `arm64-v8a` indicates the AVD's architecture, since this is the case, we'll use the `ramdisk.img` located in `system-images/android-29/google_apis_playstore/arm64-v8a/ramdisk.img` when running the `rootAVD.sh` script.

```shell
./rootAVD.sh system-images/android-29/google_apis_playstore/arm64-v8a/ramdisk.img

<SNIP>
[-] Install all APKs placed in the Apps folder
[*] Trying to install Apps/Magisk.apk
[*] Performing Streamed Install
[*] Success
[-] Shut-Down & Reboot (Cold Boot Now) the AVD and see if it worked
[-] Root and Su with Magisk for Android Studio AVDs
[-] Trying to shut down the AVD
[!] If the AVD doesn't shut down, try it manually!
[-] Modded by NewBit XDA - Jan. 2021
[!] Huge Credits and big Thanks to topjohnwu, shakalaca, vvb2060 and HuskyDG
```

Once the script is finished, the device will shut down automatically. Let's start the device again and check if everything worked as intended by executing the following commands.

```shell
adb shell
emulator64_arm64:/ $ su
```

![Superuser request for [SharedUID] Shell, granting full device access. Options: Deny or Grant.](images/module-288-001.png)

The `Superuser Request` window will pop up, asking to allow the `su` app to grant privileges. This will be achieved by tapping `GRANT`. Let’s also confirm our user level by executing the following command.

```shell
emulator64_arm64:/ # id

uid=0(root) gid=0(root) groups=0(root) context=u:r:magisk:s0
```

This confirms that our access is elevated. The forensics team can now start the examination of the application by reading data accessible only to privileged users, which would otherwise be inaccessible. The following command will make a copy of the call logs to a world-writable directory, in order to pull them to our host machine and read their contents.

```shell
cp /data/data/com.android.providers.contacts/databases/calllog.db /sdcard/
```

Then, from our host machine, we execute the following to pull the database.

```shell
adb pull /sdcard/calllog.db ./calllog.db

/sdcard/calllog.db: 1 file pulled, 0 skipped. 14.9 MB/s (32768 bytes in 0.002s)
```

Finally, let's issue the following command to read the contents of the database.

```shell
sqlite3 calllog.db "SELECT * FROM calls"

1|6505558888|1|||1729428050918|1||2|0|com.android.phone/com.android.services.telephony.TelephonyConnectionService|89014103211118510720|+15555215554|0|-1|1||||US|||California|||+16505558888|0|||1|1729428054950|||0|||||||0||0|0|0|0|0|0
2|6505551212|1|||1729428062847|3||1|0|com.android.phone/com.android.services.telephony.TelephonyConnectionService|89014103211118510720|+15555215554|0|-1|1||||US|||California|||+16505551212|0|||1|1729428068058|||0|||||||0||0|0|0|0|0|0
3|6505559990|1|||1729428074499|7||1|0|com.android.phone/com.android.services.telephony.TelephonyConnectionService|89014103211118510720|+15555215554|0|-1|1||||US|||California|||+16505559990|0|||1|1729428085753|||0|||||||0||0|0|0|0|0|0
```

#### Differences from Rooting a Real Device

When rooting a real Android device, there are key differences compared to rooting an AVD. Firstly, unlike an AVD where system images are locally accessible and can be directly modified, the necessary system images for a real device are not available on the device itself. These images are often downloaded from official sources or community forums. Once acquired, tools like [Magisk](https://github.com/topjohnwu/Magisk) are used to patch these images to inject root capabilities. Secondly, real devices have security features like Secure Boot and a locked bootloader that prevent unauthorized modifications to the system. To bypass these protections, the bootloader must be unlocked, which disables Secure Boot and allows the installation of patched or custom images.

#### Conclusion

Rooting is a powerful asset in Android forensic investigations, granting professionals access to all areas of a device's storage, including hidden directories and protected or even deleted application data. This elevated access allows investigators to bypass security measures like user locks and encryption, facilitating a thorough examination of evidence. However, rooting introduces significant risks, such as potential alterations to system files, and it raises legal and ethical considerations that must be addressed. Therefore, it is crucial for forensic experts to use trusted rooting methods, comply with legal standards, preserve data integrity by creating backups, and document every step taken.

---
## Prepare for the Questions

To answer the questions in this section, follow these steps to download and start an AVD locally:

1. Spawn the target system and download the appropriate AVD according to your CPU architecture:
   - For ARM-based systems: `http://IP:PORT/Android_Forensics_AVD_arm64-v8.zip` (MD5 Checksum: 3657A4E64E4ED0BF61D7A985B2F97768)
   - For x86-based systems: `http://IP:PORT/Android_Forensics_AVD_x86_64.zip` (MD5 Checksum: A966505E7D4C3319D63B025166228AA4)
   
   Replace `IP` and `PORT` with the actual IP address and port number provided.

2. Extract the `.zip` file and copy the files `Android_Forensics_AVD.avd` and `Android_Forensics_AVD.ini` to your local AVD directory:
   - Linux: `/home/username/.android/avd`
   - MacOS: `/Users/username/.android/avd`
   - Windows: `C:\Users\username\.android\avd`
   
   Replace `username` with your actual username on your operating system.

3. Edit the `path` parameter in the `Android_Forensics_AVD.ini` file to include the full path to the `Android_Forensics_AVD.avd` directory.
   - Linux example: `path=/home/username/.android/avd/Android_Forensics_AVD.avd`
   - MacOS example: `path=/Users/username/.android/avd/Android_Forensics_AVD.avd`
   - Windows example: `path=C:\Users\username\.android\avd\Android_Forensics_AVD.avd`
   
   Again, replace `username` with your actual username.

4. Inside the `Android_Forensics_AVD.avd/config.ini` file, update the `skin.path` variable so it matches your local path to the emulator skin.
    - Linux example: `skin.path=/home/username/Android/Sdk/skins/pixel_4`
	- MacOS example: `skin.path=/Users/username/Library/Android/sdk/skins/pixel_4`
	- Windows example: `skin.path=C:\Users\username\AppData\Local\Android\Sdk\skins\pixel_4`
	
5. Copy the extracted directory `android-29` to your local `system-images` directory:
    - Linux example: `skin.path=/home/username/Android/Sdk/system-images`
	- MacOS example: `skin.path=/Users/username/Library/Android/sdk/system-images`
	- Windows example: `skin.path=C:\Users\username\AppData\Local\Android\Sdk\system-images`

6. Start the imported AVD using Android Studio or the following command:

```shell
emulator -avd Android_Forensics_AVD
```


# Root Management Apps
---

In the previous section, we explored the process of rooting an Android device and highlighted its critical role in forensic investigations. In the field of Android forensics, gaining comprehensive access to a device's data is essential for a thorough analysis and evidence collection. Rooting an Android device is a common practice to overcome the built-in security limitations that prevent access to certain system files and data partitions. However, rooting alone is sometimes insufficient; managing root access securely and efficiently can also be important. This is where `root management apps` come into play.

Root management apps are specialized applications that oversee and control root permissions on an Android device. Once a device is rooted, these apps act as gatekeepers, allowing users (or applications) to grant or deny root access to other apps requesting elevated permissions. They provide an interface to monitor, manage, and log root access events, ensuring that only trusted applications can perform operations that require root privileges.

#### Common Root Management Apps

|**App**|**Description**|
|-|-|
| [SuperSU](https://supersuroot.org/) | One of the earliest and most widely used root management tools. It provides a user-friendly interface to manage root permissions and logs all root access events. |
| [Magisk Manager](https://github.com/topjohnwu/Magisk) | A modern alternative that not only manages root access but also allows for systemless rooting, which modifies the system without altering the system partition. |

When an app requests root access, the root management app intercepts the request and prompts the user to grant or deny permission. This mechanism relies on the installation of a `su` (switch user) binary during the rooting process, which the root management app controls. The `su` binary acts as a mediator between apps requesting root access and the root management app.

#### The Role of Root Management Apps in Android Forensics

In forensic investigations, analysts often need to access protected areas of the device's file system to retrieve critical data, such as deleted files, system logs, and application data not accessible through standard means. Root management apps facilitate this by:

|**Action**|**Description**|
|-|-|
| `Granting Forensic Tools Elevated Permissions` | Tools used for data acquisition and analysis can be granted root access to perform their tasks effectively. |
| `Ensuring Data Integrity` | By controlling which applications have root access, investigators can minimize the risk of unintentionally modifying or corrupting data, which is essential for maintaining evidentiary integrity. |

Root management apps often include logging features that record when and how root permissions are used. In a forensic context, these logs can provide insights into:

|**Insight**|**Description**|
|-|-|
| `Unauthorized Access Attempts` | Detect if malicious apps or users attempted to gain root access. |
| `Timeline Reconstruction` | Establish a timeline of events based on when root access was granted to specific applications. |

Magisk Manager's approach to systemless rooting is particularly beneficial in forensics:

|**Action**|**Description**|
|-|-|
| `Preservation of System Partition` | By not altering the system partition, the original state of the device is preserved, which is crucial for forensic soundness. |
| `Bypassing Security Measures` | Allows investigators to circumvent certain security features without triggering alarms or alerts that could compromise the investigation. |

#### Best Practices in Using Root Management Apps for Forensics

|**Practice**|**Description**|
|-|-|
| `Use Trusted Root Management Apps` | Always utilize reputable apps to avoid introducing malicious software to the device. |
| `Maintain a Chain of Custody` | Document every action taken during the rooting and root management process to ensure that all steps are accounted for in legal proceedings. |
| `Avoid Altering User Data` | Ensure that the process of granting root access does not modify user data. |
| `Disable Automatic Updates` | Prevent root management apps from updating automatically, which could change their behavior and affect the investigation. |
| `Secure the Device` | After rooting and installing a root management app, secure the device to prevent unauthorized access, such as setting strong passwords and enabling encryption if appropriate. |  

<br>
  
<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0"><b>Note:</b> To successfully follow along with the following steps and to complete the exercise at the end of this section, students must create a new Google Pixel AVD configured with API Level 25 and Google APIs (instead of Google Play Store).
    </div>
</div>

---
## Installing Root Management App in Rooted Devices

Assuming we have successfully rooted our Android device, the following section will explore how to install and use the SuperSU app to manage root access in response to various user and app requests. We will demonstrate this process on a Google Pixel AVD (API 25, Google APIs). Issue the following command to boot the emulator from a terminal with the following command.

```shell
emulator -avd AVD_Name -writable-system -selinux permissive -qemu
```

Including `writable-system`, makes the system partition writable. This allows us to make modifications to the system files directly, which is typically restricted in non-rooted devices. The argument, `-selinux permissive`, sets SELinux (Security-Enhanced Linux) to permissive mode, meaning the security mechanism will log policy violations but not enforce them. Once the emulator is started, use the following commands.

```shell
adb root
adb shell setenforce 0
adb remount

remount succeeded
```

The `adb root` command restarts the ADB daemon with root privileges, allowing us to open a shell session as root. The `adb remount` remounts the system partition as writable. Although starting the device with the `-writable-system` option should already mount the system partition as writable, running `adb remount` acts as a failsafe to ensure that the system is indeed writable should any access restrictions be encountered. Similarly, the command `adb shell setenforce 0` sets SELinux to permissive mode. Even though the device is booted with the `-selinux permissive` flag, using `setenforce 0` ensures that SELinux remains permissive against any runtime changes that might enforce stricter security settings. Next, let's download and install the latest version of [SuperSU](https://supersuroot.org/download/).

```shell
wget https://supersuroot.org/downloads/supersu-2-82.apk
adb install supersu-2-82.apk

Performing Streamed Install
Success
```

To fully utilize root management apps like SuperSU on virtual devices, a custom `su` binary is essential. Unlike the basic `su` binary pre-installed on AVDs, which primarily grants root access for command line usage, a custom `su` binary is tailored to support advanced features needed by such apps. The stock `su` binary is not accessible to apps due to Android's security configurations, lacking the necessary permissions and functionalities required by root management apps. Custom `su` binaries are designed to overcome these limitations, enhancing root management within apps. A custom version of the `su` binary is available on this [GitHub project](https://github.com/Lalmi-Issam/Rooted_AVD_Android_7). In this example, we will download the su binary built for the arm64 architecture, as we are running on an Arm64 operating system.

```shell
wget https://github.com/Lalmi-Issam/Rooted_AVD_Android_7/raw/refs/heads/master/SuperSU/arm64/su
adb push su /system/xbin/su
adb shell chmod 0755 /system/xbin/su
```

Next, we execute the following commands to install and configure the custom `su` binary and to initiate the root management daemon.

```shell
adb shell su --install
adb shell su --daemon&

[1] 29101
```

Once everything is set up, launch the SuperSU app on the device and follow the instructions in the pop-up dialogs. Click `CONTINUE` on the first dialog to update the `su` binary if necessary. Then, select `NORMAL` in the subsequent dialog and wait for the app to install the necessary files. Finally, click `OK` to complete the installation process.

![SuperSU installation successful. Recommended to reboot. Options: OK or Reboot.](images/module-288-002.png)

The device is now fully rooted, allowing apps to request higher privileges. In Android forensics, analysts often require specific apps to acquire files or disk images as part of the investigation process. Such tools typically need to access files that are otherwise inaccessible to low-privileged users. One essential app is [BusyBox](https://busybox.net/), which we will install to demonstrate the successful use of the root management app we just installed. BusyBox provides a collection of stripped-down Unix tools (e.g., `dd`, `nc`, `awk`) in a single executable, making it ideal for use in various POSIX environments, including Android. It can be downloaded and installed from this [GitHub repository](https://github.com/mirror/busybox), or from trusted third-party stores.

```shell
wget https://github.com/meefik/busybox/releases/download/1.34.1/busybox-v1_34_1-52.apk
adb install busybox-v1_34_1-52.apk

Performing Streamed Install
Success
```

Once installed, launch the app on the device, tap `GRANT` to grant the necessary permissions, and then tap `INSTALL` -> `OK` to complete the setup.

![Superuser request for BusyBox, granting full device access. Options: Deny or Grant. Ask again in 15 minutes.](images/module-288-004.png)

Upon successful installation, the screen displayed below will appear.

![BusyBox installation log showing steps: remounting, copying files, changing permissions, removing old applets, and installing new ones.](images/module-288-003.png)


# ALEAPP
---

[ALEAPP](https://github.com/abrignoni/ALEAPP) is an open-source forensic framework designed to extract and parse a broad array of artifacts from Android devices, focusing on logs, events, and protobuf (protocol buffers) files. This tool decodes complex data structures, aiding investigators in reconstructing user activities, system events, and application interactions. It operates on data extracted from Android devices, such as file system dumps and backups, using a frequently updated database to identify known artifacts. Specialized parsers manage a variety of data formats, including SQLite, XML, JSON, and protobufs. ALEAPP streamlines the forensic process, significantly reducing analysis time and improving accuracy by minimizing human error. It also uncovers hidden information that manual methods might miss and generates detailed, legally compliant documentation and reports.

#### Common Artifacts Parsed by ALEAPP

|**Artifact**|**Description**|
|-|-|
| `Call Logs and Contacts` | Details of incoming, outgoing, and missed calls, along with contact information. |
| `Messages` | SMS, MMS, and messages from popular apps like WhatsApp, Telegram, and Facebook Messenger. |
| `Browser History` | Visited websites, bookmarks, and download history from browsers like Chrome and Firefox. |
| `Location Data` | GPS coordinates from location services, geotagged photos, and app-specific location records. |
| `Application Usage` | Timestamps of app installations, updates, and usage patterns. |
| `Media Files Metadata` | Information about photos, videos, and audio recordings, including creation dates and modification history. |

#### Key Features of ALEAPP

|**Feature**|**Description**|
|-|-|
| `System Logs and Events` | Parses system-generated logs to reveal device operations and user actions. |
| `Application Data` | Extracts information from both native and third-party apps, including messaging, browsing history, and social media interactions. |
| `Protobuf Files` | Decodes protocol buffer files, a format used by many Android apps for data storage due to its efficiency and extensibility. |
| `Report` | Generates detailed HTML reports with interactive features. |
| `Categorization` | Organizes data into categorized sections for quick navigation. |
| `Normalization` | Includes timestamp conversions and time zone normalization for accurate timeline reconstruction. |
| `Extensibility` | Allows for the addition of new parsers. |
| `Portability` | Written in Python, ensuring compatibility across Windows, macOS, and Linux systems. |
| `Scripting` | Command-line interface supports automation and integration into larger forensic workflows. |

---
## Extracting Device Data

In this example, we will primarily use an Android Virtual Device (AVD), though the process is compatible with any other Android device, physical or emulated. Let's connect to the device via ADB.

```shell
adb connect
                                                             
connected to 127.0.0.1:5555
```

Android OS in AVDs and real devices is based on the Linux kernel but does not include many common Linux binaries, such as dd or nc, that are usually found in standard Linux distributions. To add similar functionalities, we can download and install the binary version of the BusyBox application from this open-source [GitHub project](https://github.com/xerta555/Busybox-Binaries) or the [official website](https://busybox.net/downloads/binaries/). For this example, we will use an `arm-64` architecture binary. Let's download the binary, push it to a world-writable directory on the device, and give it execution privileges.

```shell
wget https://github.com/xerta555/Busybox-Binaries/raw/refs/heads/master/busybox-arm64
adb push busybox-arm64 /data/local/tmp/
adb shell chmod +x /data/local/tmp/busybox-arm64
```

Since ALEAPP can read and analyze Android backup files in many formats, let's first take a backup of the Android OS and store it in a `.tar` file.

```shell
adb shell
cd /data/local/tmp
./busybox-arm64 tar -cvf /sdcard/full_backup.tar /data /system /sdcard

<SNIP>
system/xbin/xzcat
system/xbin/yes
system/xbin/zcat
system/xbin/zcip
sdcard
```

This command creates a backup archive named `full_backup.tar`, including the `/data`, `/system`, and `/sdcard` directories. The archive is stored in the device’s `/sdcard` directory. From our host machine, let's use the following command to download it locally.

```shell
adb pull /sdcard/full_backup.tar .

[  100%] /sdcard/full_backup.tar
```

Once the backup file is obtained, we can load it into ALEAPP and begin the examination.

---
## Setting Up & Analysing Using ALEAPP

ALEAPP can be downloaded from the official GitHub repository and set up using the following commands.

```shell
git clone https://github.com/abrignoni/ALEAPP.git
cd ALEAPP/
python3 -m venv aleapp
source aleapp/bin/activate
pip3 install -r requirements.txt
python3 aleappGUI.py
```

![ALEAPP interface for parsing Android logs, events, and protobufs. Options to select input file, output folder, and modules. Buttons for processing and closing.](images/module-288-026.png)

Once ALEAPP is started, select the `full_backup.tar` file we extracted earlier from the device, and a folder to create the output files. Next, click `Process`, and once the analysis is finished, click `Open Report & Close`. 

#### Saved Reports

![ALEAPP interface showing case information with device details like Android version, SIM number, and Bluetooth address. Options for script log and processed files.](images/module-288-025.png)

As shown in the image above, the left panel lists various parsed data categories, while the `Case Information` section on the right displays key device data, such as the Android version, SIM and IMSI numbers, Bluetooth details, and timestamps for the most recent boot and factory reset. Additional tabs provide further insights into device details, script logs, and a list of processed files, assisting in the analysis of device activities and connections.

#### Accounts CE / DE

Moving on to the `Accounts_ce report` section, we see an active entry, `accounts_ce_0`.

![Accounts_ce report showing 1 entry for Microsoft 365 with type "com.microsoft.office." Options to show entries and navigate pages.](images/module-288-024.png)

This section details a single recorded account entry, located at a specific path in the system. Displayed in a table format, the entry lists `Microsoft 365` under `com.microsoft.office` and includes a field for `Password`, providing key insights into application-based account management on the device. In addition to the `Accounts_ce report`, there is also an `accounts_de_0` entry that pertains to Device Encrypted (DE) storage. Unlike the Credential Encrypted data, DE storage contains information that can be accessed immediately upon device startup, before user authentication.

#### ADB Hosts & Android Notification History

The next section, `ADB Hosts report`,  includes the Android Debug Bridge (ADB) host connections.

![ADB Hosts report showing 1 entry for user "John" with hostname "PC-John.localdomain." Options to show entries and navigate pages.](images/module-288-023.png)

The report specifies a single entry associated with the username `John` and hostname `PC-John.localdomain`. This information is critical as it highlights the host machines that have been authorized or have accessed the device via ADB, offering insights into the device's external connections and interactions with computing resources. Following the `ADB Hosts` report, the next section is `Status`. Although it currently contains no entries, this section is typically used to display the notification history and system status messages, providing a chronological record of events and alerts on the device.

#### App Roles

The section `App Roles report` details the roles assigned to various apps on an Android device.

![App Roles report showing 38 entries, including roles like ASSISTANT and BROWSER with corresponding holders. Options to show entries and navigate pages.](images/module-288-022.png)

The report lists a total of 38 entries, with the data location and source file specified as `/home/bertolis/ALEAPP/output/ALEAPP_Reports_2024-10-23-Wednesday_153453/temp/data/misc_de/0/apexdata/com.android.permission.roles.xml`. The display table categorizes each entry under `Role` and `Holder`. For instance, roles like `android.app.role.ASSISTANT`, `android.app.role.BROWSER`, and `android.app.role.CALL_REDIRECTION` are assigned to specific applications, including `com.google.android.googlequicksearchbox` for the Assistant and `com.android.chrome` for the browser. This layout allows for an easy review of which applications have been granted specific roles, offering insights into app functionalities and permissions within the Android system.

#### Bluetooth Connections

The `Bluetooth Adapter Information report` in ALEAPP outlines critical Bluetooth configuration details, such as the device's address, encryption keys, and discovery settings. It helps forensic analysts understand the security and operational parameters of Bluetooth interactions on the device.

![Bluetooth Adapter Information report showing 10 entries, including address, discovery timeout, and keys. Options to show entries and navigate pages.](images/module-288-021.png)

The `Bluetooth Connections` section, although not shown here, would typically document paired devices, connection times, and types, assisting in the reconstruction of the device’s Bluetooth activity history for forensic analysis.

#### Call Logs

Looking at the `Call Logs report`, we can see call activities from the Android device, listing five entries with their information, such as call date, time, phone numbers involved, call type (all outgoing), and duration.

![Call logs report showing 5 entries with details like call date, phone number, partner, type, duration, and location. Options to show entries and navigate pages.](images/module-288-020.png)

Each entry also includes the geographic location and the ISO country code of the partner's number, whether the call was transcribed, and its deletion status. Additionally, the table specifies the source file location for each log, aiding forensic analysts in tracing call behaviors and patterns crucial for investigations.

#### Chromium

This section provides a detailed examination of data related to Chrome browser usage on the Android device. It consists of several sub-reports, each targeting specific aspects of Chrome's data and user interactions:

|**Data**|**Description**|
|-|-|
| `Chrome - Cookies` | This report details cookies stored by websites visited through the Chrome browser, including their values, expiration times, and the domains associated with them. |
| `Chrome - Detect Incidental Party State` | As depicted in your uploaded image, this report identifies incidental parties, such as bounce trackers, with details like site name, first and last storage timestamps, and interaction timestamps. |
| `Chrome - Downloads` | Lists files downloaded through the Chrome browser, showing the URLs, file names, and download timestamps. |
| `Chrome - Keyword Search Terms` | Analyzes search terms entered into the browser and links them with timestamps and the URLs where the searches were performed. |
| `Chrome - Offline Pages` | Details web pages saved for offline viewing, including their URLs and the dates they were saved. |
| `Chrome - Search Terms` | Similar to Keyword Search Terms, this provides a deeper look into the search queries made through the browser. |
| `Chrome - Web History` | Shows a full history of web pages visited, including timestamps and URLs, which can be pivotal for timeline reconstruction in forensic investigations. |
| `Chrome - Web Visits` | Focuses specifically on visit counts, durations, and the specific times of web page visits, offering insights into user behavior and site engagement. |

#### Contacts

The section `Contacts report` details the contacts stored on an Android device.

![Contacts report showing 3 entries with display names, phone numbers, and source files. Options to show entries and navigate pages.](images/module-288-019.png)

This specific report includes a total of three entries, each listing critical information, such as the contact's MIME type, display name, phone number, and email address. The entries are located in a database file specified by the directory path shown in the report. This Contacts report is essential for forensic analysts as it provides a clear view of the relationships and networks maintained by the device user, which can be crucial for investigations.

#### Device Info

The section `Device Info report` provides key information about the Android device under analysis.

![Device Info report showing 1 entry with phone number, IMSI, display name, carrier name, ISO code, and ICC ID. Options to show entries and navigate pages.](images/module-288-018.png)

This report features one entry detailing the device's phone number, IMSI (International Mobile Subscriber Identity), display name, carrier information, ISO country code, carrier ID, and ICC ID (Integrated Circuit Card Identifier). Located at a specific path in the system's telephony database, this information is crucial for forensic analysis as it helps identify the device's service provider, network details, and the associated subscriber identity, all of which are vital for tracing the device's activities and establishing connections in investigative scenarios. Alongside the `SIM_info_0` sub-section, there are two additional sub-sections within the `Device Info` section, providing a view of the device's configurations and status. The `Partner Settings` sub-section details specific configurations and settings associated with various service apps installed on the device. The sub-section `Settings_Secure_0` details essential secure settings of the Android device, such as its unique android_id, Bluetooth address, and Bluetooth name. It also indicates whether mock locations are enabled, providing insights into the device's identity and security configurations.

#### Digital Wellbeing

The `Digital Wellbeing - Events report` provides an extensive log of 814 events detailing user interactions and device activities.

![Digital Wellbeing - Events report showing 814 entries with timestamp, package ID, event type, and source file. Options to show entries and navigate pages.](images/module-288-017.png)

Located in a specified database path, this report records various event types such as notifications, device startups and shutdowns, and app activities (e.g., activity resumed, paused). Each entry includes a timestamp, the associated package ID, and the source file's location. This provides key insights into user engagement and app usage for forensic analysis. The `Account Data` sub-section in the `Digital Wellbeing` category uses Protocol Buffers (protobuf) to display structured entries of pseudonymous account information. This data is crucial for forensic analysis, providing insights into user account configurations and privacy settings on the device. It effectively decodes and illustrates how the device manages user identities and privacy.

#### Emulated Storage

The `Emulated Storage Metadata - Downloads` sub-section details files downloaded to the device’s emulated storage, providing key information such as file names, download timestamps, file paths, sizes, and the applications that downloaded them. This information is crucial for identifying the origin and nature of files within the device's storage.

![Emulated Storage Metadata - Downloads report showing 8 entries with timestamps, paths, titles, sizes, and owner package names. Options to show entries and navigate pages.](images/module-288-016.png)

The `Emulated Storage Metadata - Files`, while not specifically depicted in the above image, includes a detailed inventory of all files stored in the emulated storage, including metadata such as creation and modification dates, file sizes, and file types.

#### Gboard Keyboard

The `Gboard - Sessions report` provides a detailed log of keyboard input sessions from the Gboard app on an Android device.

![Gboard - Sessions report showing 46 entries with start and finish times, session IDs, and applications. Options to show entries and navigate pages.](images/module-288-015.png)

In this example, the report lists 46 entries, each documenting specific sessions, including start and finish times, session IDs, and the applications involved. This information helps track the timing and context of user inputs, offering potential evidence in digital forensic investigations.

#### Installed Apps

The section `Installed Apps` provides a thorough view of the applications installed on an Android device.

![Installed Apps report showing 9 entries with bundle IDs, version codes, and SHA-256 hashes. Options to show entries and navigate pages.](images/module-288-014.png)

|**Data**|**Description**|
|-|-|
| `App Icons` | This sub-section provides a visual catalog of the icons for each application installed on the device. |
| `Google Play Links for Apps` | Displays direct links to the Google Play Store pages for the apps installed on the device. |
| `Installed Apps (GMS)_0` | Contains detailed listings of all Google Mobile Services (GMS) apps installed on the device. It includes version numbers, package names, and possibly details regarding the app's permissions and settings. |
| `Packages` | Details all application packages installed, including their version codes, update dates, and any other relevant metadata. |

#### Permissions

The section `Permissions` offers insights into app permissions.

![Runtime Permissions report showing 3,112 entries with types, names, permissions, granted status, and flags. Options to show entries and navigate pages.](images/module-288-013.png)

|**Data**|**Description**|
|-|-|
| `Permission Trees` | Lists all permission trees defined on the Android device. |
| `Permissions` | Lists the permissions each application on the device has requested. It displays the permission name, the package name of the application requesting the permission, and a protection level code that describes the security level or constraints associated with each permission. |
| `Runtime Permissions_0` | Provides extensive data on permissions requested and used by apps at runtime. It shows the permissions each app has requested, whether those permissions have been granted, and additional flags that may indicate special conditions or states for those permissions. |

#### Power Events

The `Last Boot Time report` captures and displays the most recent timestamp when the Android device was powered on.

![Last Boot Time report showing 1 entry with timestamp "2024-10-09 07:49:55" and file name "last_boot_time_utc." Options to show entries and navigate pages.](images/module-288-012.png)

This report is sourced from a system file that logs the boot times and is located at a specified path within the device's internal storage. The report shows only one entry in this example, detailing the exact time the device last completed its boot sequence.

#### Privacy Dashboard

This section provides a detailed log of app activities related to privacy-sensitive operations.

![Privacy Dashboard report showing 6 entries with timestamps, bundles, modules, operations, usage in seconds, and source filenames. Options to show entries and navigate pages.](images/module-288-011.png)

It lists interactions such as camera access and location tracking, showing each operation's timestamp, the app bundle involved, specific modules used, the operation type, and duration in seconds. This data is crucial for forensic analysis as it helps to track when and how specific apps access sensitive device features.

#### Recent Activity

The `Recent Tasks, Snapshots & Images report` section lists recent activity details for applications on the Android device, specifically showing in this example the application `1000:com.android.settings.root`.

![Recent Tasks, Snapshots & Images report for application "com.android.settings.root" showing details like Task ID, Effective UID, Real Activity, and images. Snapshot image available, recent image not available.](images/module-288-010.png)

This report provides a structured view of each task, including attributes like the task ID, the last activity performed within the app, the action associated with the task, and other metadata such as timestamps and user IDs. It also includes references to images like snapshots taken by the app, although in this case, the image details are listed without an accompanying visual (marked as `NO IMAGE`).

#### SMS & MMS

The `SMS Messages Report` section provides detailed insights into text message communications on the Android device.

![SMS messages report showing 13 entries with details like date, message ID, thread ID, address, contact ID, date sent, read status, type, and message body. Options to show entries and navigate pages.](images/module-288-009.png)

In this example, this report logs a total of 13 entries. Each entry includes the date and time of the message, message ID, thread ID, sender or recipient's address, contact ID, message status (sent or received), and the content of the message body. Additionally, details such as whether the message was read and any service center information are also recorded.

#### Usage Stats

The `Usagestats report` provides an overview of app usage statistics on the Android device, featuring a detailed log of 3233 entries in this example.

![Usagestats report showing 3,233 entries with details like last time active, usage type, time active, app launch count, and package. Options to show entries and navigate pages.](images/module-288-008.png)

Each entry details the application's active times and types of usage, such as packages involved and specific events logged (e.g., activity resumed, paused, stopped). It includes metrics such as the last time active, the duration of activity in milliseconds and seconds, total times the app was visible, and the number of launches. The `OS Version` subsection provides critical information about the Android operating system installed on the device. Such information may include the Android version, the build version and the codename.

#### Wi-Fi Profiles

The `Wi-Fi Profiles report` section documents detailed information about Wi-Fi networks that the device has connected to or has profiles for.

![Wi-Fi Profiles report showing 2 entries with security mode, SSID "AndroidWifi," and default gateway MAC address. Options to show entries and navigate pages.](images/module-288-007.png)

The report contains entries showing each network's SSID (network name), security settings (e.g., NONE indicating no security), and related details like pre-shared keys and MAC addresses of the default gateway. It also includes metadata such as the creation and last update times of these Wi-Fi profiles, which can provide insights into the network connections history and patterns of the device. The subsection `Wi-Fi Hotspot` provides information about the mobile hotspot settings configured on the Android device.

![Wi-Fi Hotspot report showing 1 entry with SSID "AndroidAP_7643" and passphrase. Options to show entries and navigate pages.](images/module-288-006.png)

This report example includes a single entry, which shows the SSID (Service Set Identifier) of the hotspot named `Android_AP_7643`, along with its passphrase and security type. This information is crucial for forensic analysis as it can reveal how the device has been used to provide network access to other devices and the security measures implemented to protect those connections.

#### Wipe & Setup

The `WIPE & SETUP` section covers several aspects of device configuration and reset history.

![Factory Reset report showing 1 entry with timestamp "2024-10-08 13:41:21" and file name "factory_reset." Options to show entries and navigate pages.](images/module-288-005.png)

Together, these subsections provide a comprehensive view of how the device has been configured, reset, and reconfigured over time, which is essential for a thorough forensic investigation of the device's operational history and user interactions.

---
## Conclusion

The ALEAPP tool provides a comprehensive and detailed analysis of Android devices, crucial for forensic investigations. By systematically extracting and listing data from various subsystems such as installed apps, permissions, Wi-Fi configurations, and usage statistics, ALEAPP allows forensic experts to piece together user activities and system changes. Each report, from SMS messages to factory reset logs, offers invaluable insights into the device's operational history and user interactions. This depth of information is essential for building a clear timeline of events and understanding the context around user behaviors, which can be pivotal in legal and investigative scenarios.

---
## Prepare for the Questions

Spawn the target system and download the zip file by navigating to the following URL:
   - `http://IP:PORT/full_backup.zip`

Replace IP and PORT with the actual IP address and port number provided.


# Autopsy
---

Autopsy is a digital forensics platform that serves as the graphical user interface for [The Sleuth Kit (TSK)](https://www.sleuthkit.org/). The Sleuth Kit is a collection of command line tools and a C library that allows one to analyze data from disk images and recover files from them. Commonly used in law enforcement and private investigations, Autopsy and TSK help uncover important digital evidence by simplifying the analysis process and providing a user-friendly way to view and manage forensic data. It supports file systems such as NTFS, FAT, exFAT, HFS+, and Ext2/3/4, among others. Users can analyze file system data from Windows, Linux, and macOS systems, as well as from smartphone operating systems such as Android.

Autopsy significantly extends its capabilities to mobile device forensics, positioning it as a key tool for analyzing Android devices. Its specialized Android Analyzer Module is adept at extracting and parsing data specific to Android devices, such as contacts, SMS messages, call logs, browser history, GPS data, and data from applications like WhatsApp, Facebook, and Instagram. It also handles the parsing of SQLite databases and XML files, which are commonly used in Android applications. The tool excels in identifying and categorizing crucial artifacts like geolocation information, multimedia files, and documents, and allows for detailed file system analysis to detect unauthorized access or tampering.

#### Key Features of Autopsy

|**Feature**|**Description**|
|-|-|
| `User-Friendly Interface` | Features a graphical user interface (GUI) that simplifies digital forensic analysis, making it accessible for those less comfortable with command-line tools. |
| `Extensive File System Support` | Supports a variety of file systems (NTFS, FAT, exFAT, HFS+, Ext2/3/4, etc.) and enables data analysis from multiple operating systems, including Windows, macOS, Linux, and Android. |
| `Modular Architecture` | Offers a flexible structure that allows functionality extension through modules for tasks like keyword searching, hash analysis, and file type identification. |
| `Automated Ingest Modules` | Automates data processing to extract artifacts like emails, web history, and system logs, saving time and highlighting key information. |
| `Timeline Analysis` | Generates timelines of file system activity to help investigators track event sequences and identify data anomalies or patterns. |
| `Keyword Search and Regular Expressions:` | Provides search capabilities across all data, supporting keyword searches and regular expressions for advanced query options. |
| `Hash Set Filtering` | Employs hash databases (e.g., NSRL) for identifying known files, helping to filter out irrelevant data and focus on pertinent files. |
| `File Carving and Data Recovery:` | Enables recovery of deleted files and extraction of data from unallocated spaces, crucial for uncovering hidden or deleted evidence. |
| `Report Generation` | Produces detailed and customizable reports in formats like HTML, PDF, or Excel, allowing inclusion of findings, screenshots, and notes for comprehensive documentation. |

In the following paragraphs, we will explore a realistic forensic scenario where the forensic team is tasked with examining an Android device.

## Acquiring a Disk Image

In this example, we will primarily use an Android Virtual Device (AVD), though the process is compatible with any other Android device, physical or emulated. At this point, make sure the device is rooted and BusyBox is installed. First, let's connect to the device via ADB.

```shell
adb connect
                                                             
connected to 127.0.0.1:5555
```

Assuming the device we want to investigate is rooted, and the BusyBox app is installed, let's issue the following commands to gain root shell access to the device.

```shell
adb root
adb shell

root:/#
```

Next, we execute the `mount` command to identify the available partitions. Since we are specifically interested in the `/data` partition, we can refine our results with the following command:

```shell
root:/# mount | grep /data

/dev/block/vdc on /data type ext4 (rw,seclabel,nosuid,nodev,noatime,errors=panic,data=ordered)
```

The `/data` partition is critical in forensic analysis because it contains extensive user and application data, offering insights into user activities and interactions on the device. Once we have identified the correct partition, we execute the following command on our host machine to forward port 8888 from the Android device to the same port on the host, thereby enabling local access.

```shell
adb forward tcp:8888 tcp:8888

8888
```

Next, we use the following command on the device to initiate a data dump of the `/dev/block/vdc` partition, which is then sent over the network via `nc` (netcat), listening on port 8888.

```shell
root:/# dd if=/dev/block/vdc | nc -l 8888
```

Finally, on the host machine, we execute the following command to receive the data stream and save it into a file named disk_image.dd, effectively capturing the entire disk image for further analysis. Note that if a Windows machine is used, we must download the nc binary to pull the disk image from the AVD. We can find the nc64.exe file on this GitHub project. At this step, it's important for Windows users to use CMD and not PowerShell, since PowerShell redirects output as text rather than raw binary, which corrupts the extracted disk image.

```shell
nc 127.0.0.1 8888 > disk_image.dd
```

If we need to transfer the generated file to another system, it's better to archive it using `zip` to reduce its size, since disk images can become significantly large.

```shell
zip disk_image.zip disk_image.dd
```

---
## Setting Up the Environment

In order to analyze the disk image extracted in the previous steps, we first need to download [Autopsy](https://www.autopsy.com/download/) and install it on a Windows machine. For this example, Autopsy 4.20.0 was used on a Windows 10 operating system. Follow the installation wizard to complete the setup. Once installed, open Autopsy and click on `New Case` to begin.

![Autopsy welcome screen with options: New Case, Open Recent Case, Open Case, and Close. Logo of a dog with a magnifying glass.](images/module-288-041.png)

Next, we add a `Case Name` and click `Next`.

![New Case Information screen with fields: Case Name "Android_Forensics," Base Directory, Case Type (Single-User), and storage directory path. Options: Next, Finish, Cancel, Help.](images/module-288-040.png)

The `multi-user` feature in the above step allows multiple investigators to work collaboratively on the same case from different workstations, facilitating team-based analysis and increasing efficiency in digital forensic investigations. In the following window, we assign a unique case number which helps in tracking and managing the case efficiently. For this demonstration, let's input `01` as our case number, indicating this is our first case. After entering the case details, click `Finish` to proceed.

![Optional Information screen with fields: Case Number "01," Examiner Name "test," Phone, Email, Notes, and Organization analysis dropdown. Options: Finish, Back, Cancel, Help.](images/module-288-039.png)

Apart from the `Case Number`, we also notice the `Examiner Name` records the investigator for accountability, `Phone` and `Email` provide contact details for communications, `Notes` offer space for important remarks, and `Organization` identifies the overseeing body for the analysis. In the 'Select Type of Data Source To Add' window, click on the `Next` button to proceed.

![Add Data Source screen with options to select data type: Disk Image or VM File, Local Disk, Logical Files, Unallocated Space Image File, Autopsy Logical Imager Results, XRY Text Export. Options: Next, Back, Finish, Cancel, Help.](images/module-288-038.png)

Next, select the `disk_image.dd` file we extracted earlier and click `Next` once again.

![Add Data Source screen with fields: Path to "disk_image.dd," option to ignore orphan files, Time zone, Sector size, and optional Hash Values (MD5, SHA-1, SHA-256). Options: Next, Back, Finish, Cancel, Help.](images/module-288-037.png)

Additionally, users can set the appropriate time zone for the data, and let Autopsy automatically detect the sector size of the disk image. There are also optional fields to input hash values (MD5, SHA-1, SHA-256) for the data source, which, although optional, can help in verifying the integrity of the data. Leaving the pre-selected modules as they are, we click `Next` in the `Configure Ingest Modules` window.

![Configure Ingest Modules screen with options to run modules on all files. Modules include Recent Activity, Hash Lookup, File Type Identification, and more. Options: Select All, Deselect All, History, Next, Back, Finish, Cancel, Help.](images/module-288-036.png)

Finally, click `Finish` in the last window to complete the setup.

![Add Data Source screen indicating data source added with non-critical errors. Option to view log. Buttons: Finish, Cancel, Help.](images/module-288-035.png)

In the next window, wait for the progress bar at the bottom to complete loading.

---
## Analyzing the Disk Image

Once the disk image is imported, we are ready to begin the analysis. The following image shows the main interface of Autopsy.

![Autopsy interface showing data sources, file views, data artifacts, and analysis results. Options include Add Data Source, Images/Videos, Communications, Geolocation, Timeline, Discovery, Generate Report, and Close Case. Listing panel displays "disk_image.dd_1 Host."](images/module-288-034.png)

On the left, the navigation pane categorizes the forensic data into several sections such as `Data Sources`, `File Views`, `Data Artifacts`, and `Analysis Results`. Each category expands to show specific items like `Installed Programs`, `Messages`, `Web History`, and more, which are instrumental in forensic investigations.

The top toolbar includes shortcuts to common actions like adding data sources, searching images/videos, and generating reports. The central area of the screen, currently displaying the `Listing` tab under `Data Sources`, shows details of selected data sources, in this case, a disk image named `disk_image.dd_1 Host`. Additional tabs like `Hex`, `Text`, `Application`, and `OS Account` provide various views and analyses of the selected data.

Let's begin the analysis by reviewing any SMS messages found on the device. First, select the `Communications` tab at the top and navigate to the `Browse` tab. Choose the phone number `6505551212` from the list provided. Then, in the right-side section, click on the `Messages` tab, and then click on the second message that appears below.

![Communications Visualization Editor showing filters for account types and devices. Browse panel lists accounts and items. Message details include type, from, to, date, and subject. Text panel displays message content. Options to apply filters and view threads.](images/module-288-033.png)

Reading through the entire message thread (not shown in the image) reveals the following conversation.

- `- Did you read the hidden message?`
- `- Not yet. I am trying to extract secret.zip but I don't know the password.`
- `- Just download the file from the URL I told you. Don't forget to delete it after reading it.`

The second message reveals that the user has stored the file `secret.zip` somewhere on the device, while the third message suggests that the user may have downloaded a file from a specified URL and possibly deleted it afterward. Apart from the messages, the `Communications` tab also provides access to detailed call logs, including incoming, outgoing, and missed calls with timestamps; a comprehensive list of contacts with associated details; media attachments linked to messages such as images and videos; and, if applicable, emails, complete with their metadata. These tools can help investigators trace communication patterns and interactions across different applications and services on the device. Back in the main interface, let's navigate to the `Web History` under the `Data Artifacts` in the left side navigation pane.

![Autopsy interface showing web history data. Left panel lists data sources and artifacts. Right panel displays history entries with source name, URL, and date accessed. Visit details and source information are shown below. Options include Add Data Source, Images/Videos, and more.](images/module-288-032.png)

This reveals the suspicious URL `http://10.10.10.106/178fe7590daa4f77885016a4685a1973.txt` among other more legitimate websites visited by the owner of the phone. Besides `Web History`, we also notice `Communication Accounts` and `Messages` that we examine earlier, `Installed Programs`, showing all applications installed manually on the device; `Metadata`, providing file creation and modification details; `Web Cookies`, which help trace online activities and session authentications; `Web Accounts`, listing details of web-based accounts accessed; and `Web Search`, revealing the user’s search history. Given the suspicious URL that was revealed, we can start searching for the deleted file named `178fe7590daa4f77885016a4685a1973.txt`.

We can search for this file in several ways, including using the `Keyword Search` feature located at the top-right of the main interface, or by manually navigating through `File Views` -> `Deleted Files`. For this example, since we know it's a text file, we will manually search in `File Views` -> `File Types` -> `By Extension` -> `Documents` -> `Plain Text`.

![Autopsy interface showing plain text files. Left panel lists data sources and file types. Right panel displays file details like name, modified time, and access time. Text panel below shows file content. Options include Add Data Source, Images/Videos, and more.](images/module-288-031.png)

This file reveals the password `#YS5rzzrD6fA3qGD`. Next, let's attempt to locate the `secret.zip` file mentioned earlier in the SMS communications by navigating to `File Views` -> `File Types` -> `By Extension` -> `Archives`.

![Autopsy interface showing archive files. Left panel lists data sources and file types. Right panel displays file details like name, modified time, and access time. Text panel below indicates no indexed text. Options include Add Data Source, Images/Videos, and more.](images/module-288-030.png)

The file has been successfully revealed. To save it locally, right-click on the file and select `Extract File(s)` -> `Save`. The extracted file will be located in the project's directory, specifically under `Android Forensics` -> `Export` on the user's desktop. Next, navigate to the file, right-click on it, and choose `Extract All...`. When prompted for a password, enter `#YS5rzzrD6fA3qGD`, which was revealed from the previously found deleted file. After extraction, we have successfully retrieved the valuable information necessary for this examination. Double-click the extracted text file to read its contents.

![Notepad window displaying a file named "guiltydisk.txt" with text partially redacted. Menu options include File, Edit, Format, View, and Help.](images/module-288-029.png)

#### Timeline

The `timeline` feature in Autopsy, is a tool designed to visualize events over time. This feature aggregates data from various sources into a chronological view, allowing users to quickly identify activity patterns, detect anomalies, and pinpoint critical events that occurred on the device. The interface provides several view modes, such as `Counts`, `Details`, and `List`, which can be adjusted between logarithmic and linear scales for better visualization of data density over time.

![Timeline editor interface showing a logarithmic event count graph from 1969 to 2021, with peaks in 1969 and 2021. Filters and settings are on the left.](images/module-288-028.png)

Users can apply a range of filters to refine the timeline to show only relevant events, such as specific file types or events containing certain keywords. Additional options, like zooming in on specific dates or ranges help in examining specific details.

#### Report

The `Generate Report` feature in Autopsy is a tool that allows forensic investigators to create detailed and organized reports of their findings. The report can be found in the project's directory under `Reports`.

![Autopsy Forensic Report for Android Forensics, Case 01, with 1 data source. Image info: disk_image.dd, timezone America/Los_Angeles. Software version 4.20.0. Report navigation on the left.](images/module-288-027.png)

Users can choose from a variety of report formats, such as HTML, Excel, and others, and specify additional details such as headers and footers to customize the output. The generated report provides a structured overview of all the analyzed data. It includes sections like `Case Summary`, `Installed Programs`, `Keyword Hits`, and much more, each summarizing different aspects of the investigation. For instance, the report includes detailed metadata, file paths, timestamps, and account information, all critical for a thorough forensic analysis.


# Analyzing Android Backup Files
---

In the field of mobile device forensics, Android Backup files are invaluable assets for investigators. These files are created when a user or a forensic practitioner performs a backup of an Android device through the device's settings or using the Android Debug Bridge (ADB) or other third-party tools. The `.ab` file encapsulates a wealth of data, including application data, user settings, and, in some cases, multimedia content, all within a single archive. The `.ab` file is essentially a container that holds backed-up data in a compressed format. The backup process can be initiated in several ways:

|**Method**|**Description**|
|-|-|
| `Device Settings` | Many Android devices offer built-in backup options within the system settings that allow users to back up app data, settings, and other personal information to local storage or cloud services. |
| `Third-Party Applications` | Apps available on the Google Play Store or from other sources may provide backup functionalities that create `.ab` files without the need for ADB. |
| `ADB Tool` | Forensic practitioners often use ADB to perform comprehensive backups, especially when physical access to the device is available. |

The data within an `.ab` file is often stored in a proprietary format that may require conversion or unpacking before analysis, and users have the option to encrypt their backups with a password, which makes accessing the contents without this password significantly more challenging. Tools like `dd` and `android-backup-extractor` can be utilized to convert the `.ab` file into a more accessible format, such as a tar archive, for detailed examination. Extracting and analyzing Android Backup files is often preferred over directly interacting with the UI of the device for several reasons.

|**Reason**|**Description**|
|-|-|
| `Non-Intrusiveness` | By backing up the device using ADB, the team can make a copy of all data without any physical alterations or noticeable changes to the device's UI. |
| `Data Integrity` | Extracting data via an Android Backup file helps maintain the integrity and chain of custody of the data, as the backup can be sealed and documented from the moment of creation. |
| `Legal and Ethical Compliance` | The approach adheres to legal frameworks concerning privacy and digital evidence handling, crucial for corporate governance and any subsequent legal actions. |
| `Technical Advantages` | An Android Backup file allows forensic experts to analyze data offline in a controlled environment. This is critical for detecting hidden or deleted files, decrypting protected data, and using specialized forensic tools that require extensive processing power. |
| `Evidence Preservation` | Backup files ensure that all data, including potentially overwritten or soon-to-be-deleted files, is captured in its current state, providing a snapshot of the device's data at the time of the backup. |

---
## Extracting Android Backup Files

In this example, we will primarily use an Android Virtual Device (AVD), though the process is compatible with any other Android device, physical or emulated. Let's connect to the device via ADB.

```shell
adb connect

connected to 10.11.1.1:5001
```

Forensic teams may receive either a direct Android backup file or the entire device for examination. In cases where the entire device is provided, it is often advantageous to extract a backup file for analysis. This approach allows data to be analyzed offline in a controlled environment, helping to preserve the integrity of the data. To extract an Android backup from the device, the following command can be used:

```shell
adb backup -apk -obb -shared -all -system -f backup.ab

WARNING: adb backup is deprecated and may be removed in a future release
Now unlock your device and confirm the backup operation...
```

![Full backup request screen with options to encrypt data by entering a password. Buttons for "Do not back up" and "Back up my data" are at the bottom.](images/module-288-042.png)

When the `Full backup` screen appears on the device, tap `Back up my data` and wait for the process to complete. At this stage, you have the option to set a password to encrypt the backup, enhancing the security of the data. Ensure not to disconnect the device or interrupt the backup during this time. Once completed, a full backup of the Android device will be extracted and prepared for analysis. In the following paragraphs, we will explore how to manually examine a password-protected Android backup file.

---
## Examination

#### Analyzing the `/data/system` directory

In this scenario, we are provided with two files: a password-protected `backup.ab` file and the directory `system`, which refers to the full directory path `/data/system/`. The `system` directory usually includes critical system files and settings such as user accounts, device policies, and security-related data. Listing the contents of the `system` directory reveals the file `password.key`. This file contains the encrypted hash of the device's lock screen password or pattern, which is used by the Android operating system to authenticate the user without storing the actual password in plain text.

```shell
ls -l

total 424
-rw-r--r--@  1 bertolis  bertolis    3762 Sep 15  2022 appops.xml
-rw-r--r--@  1 bertolis  bertolis   37848 Sep 15  2022 batterystats.bin
drwx------@  2 bertolis  bertolis      64 Sep 15  2022 cache
-rw-r--r--@  1 bertolis  bertolis     424 Sep 15  2022 called_pre_boots.dat
-rw-r--r--@  1 bertolis  bertolis     228 Sep 15  2022 device_policies.xml
drwx------@ 90 bertolis  bertolis    2880 Sep 15  2022 dropbox
-rw-r--r--@  1 bertolis  bertolis     512 Sep 15  2022 entropy.dat
-rw-r--r--@  1 bertolis  bertolis     101 Sep 15  2022 framework_atlas.config
-rw-r--r--@  1 bertolis  bertolis      20 Sep 15  2022 gesture.key
drwx------@  2 bertolis  bertolis      64 Sep 15  2022 ifw
drwx------@  3 bertolis  bertolis      96 Sep 15  2022 inputmethod
drwx------@  2 bertolis  bertolis      64 Sep 15  2022 install_sessions
drwx------@  2 bertolis  bertolis      64 Sep 15  2022 job
-rw-r--r--@  1 bertolis  bertolis   20480 Sep 15  2022 locksettings.db
drwx------@  2 bertolis  bertolis      64 Sep 15  2022 netstats
-rw-r--r--@  1 bertolis  bertolis    2851 Sep 15  2022 package-usage.list
-rw-r--r--@  1 bertolis  bertolis    7150 Sep 15  2022 packages.list
-rw-r--r--@  1 bertolis  bertolis  103607 Sep 15  2022 packages.xml
-rw-r--r--@  1 bertolis  bertolis      72 Sep 15  2022 password.key
<SNIP>
```

Reading its contents reveals the following hash.

```shell
cat password.key

CF83E1357EEFB8BDF1542850D66D8007D620E4050B5715DC83F4A921D36CE9CE47D0D13C
```

This directory also includes the database `locksettings.db`, which stores various security and lock settings, such as the salt used in hashing the lock screen password, along with other device-specific security parameters. Listing the table of the database reveals the following.

```shell
sqlite3 locksettings.db ".tables"

android_metadata  locksettings    
```

Issue the following command to read the rows of this table.

```shell
sqlite3 locksettings.db "SELECT * FROM locksettings"

2|lockscreen.disabled|0|1
3|migrated|0|true
4|migrated_user_specific|0|true
5|lockscreen.enabledtrustagents|0|
6|lockscreen.password_salt|0|8045099361844315480
12|lock_pattern_autolock|0|0
14|lockscreen.password_type_alternate|0|0
15|lockscreen.password_type|0|262144
16|lockscreen.passwordhistory|0|
```

The fifth row contains the value `8045099361844315480`, which, according to the name `password_salt` included in the row, is likely the salt used in hashing the password found earlier. Another interesting file listed in this directory is the `device_policies.xml`. This file contains security policies and configurations applied to the device, such as encryption settings, password requirements, and administrative privileges. Listing its contents reveals the following.

```shell
cat device_policies.xml

<?xml version='1.0' encoding='utf-8' standalone='yes' ?>
<policies setup-complete="true">
<active-password quality="262144" length="5" uppercase="0" lowercase="5" letters="5" numeric="0" symbols="0" nonletter="0" />
</policies>
```

From examining the `device_policies.xml`, we can determine the characteristics of the enforced password policy. The file specifies that the password must be 5 characters in length, with all characters being lowercase letters, as shown by the attributes `length="5"` and `lowercase="5"`. Given that this configuration requires only lowercase letters and the password is relatively short, we can employ tools such as AndroidPINCrack or `hashcat` to attempt to crack the device's password efficiently. [AndroidPINCrack](https://github.com/PentesterES/AndroidPINCrack) is a GitHub project developed in Python that brute-forces the Android passcode using the hash and salt. Let's download this tool and apply it to crack the hash we extracted earlier.

```shell
git clone https://github.com/jselvi/AndroidPINCrack.git
cd AndroidPINCrack
sed -i "s/hashlib.sha1(salted_passcode)/hashlib.sha1(salted_passcode.encode('utf-8'))/g" AndroidPINCrack.py
sed -i "s/options.hash.upper()\[:40\]/str(options.hash.upper()\[:40\]).encode('utf-8')/g" AndroidPINCrack.py
python3 AndroidPINCrack.py -H CF83E1357EEFB8BDF1542850D66D8007D620E4050B5715DC83F4A921D36CE9CE47D0D13C -s 8045099361844315480 -l 5 -c alpha

Found! Passcode = passw
```

MacOS users will need to adjust the sed command as follows.

```shell
sed -i '' "s/hashlib.sha1(salted_passcode)/hashlib.sha1(salted_passcode.encode('utf-8'))/g" AndroidPINCrack.py
sed -i '' "s/options.hash.upper()\[:40\]/str(options.hash.upper()\[:40\]).encode('utf-8')/g" AndroidPINCrack.py
```

This process will successfully crack the password, and the message `Found! Passcode = passw` will be displayed on the screen.

#### Analyzing the `backup.ab` file

Android backup files, which include logs, databases, and system configuration files, provide detailed insights into user activities and system operations. Let's attempt to extract the contents of the `backup.ab` file using the GitHub tool [Android Backup Extractor](https://github.com/nelenkov/android-backup-extractor), along with the password `passw` that we found in the previous step.

```shell
git clone https://github.com/nelenkov/android-backup-extractor.git
cd android-backup-extractor
java -jar abe-70730dd.jar unpack backup.ab bu.tar passw

Calculated MK checksum (use UTF-8: true): F15A1F1CBC7CFA00BCD2A64DB24D2A5BF240029E59CBC7F94BBD9F93EAFC5C0A
0% 1% 2% 3% 4% 5% 6% 7% 8% 9% 10% 11% 12% 13% 14% 15% 16% 17% 18% 19% 20% 21% 22% 23% 24% 25% 26% 27% 28% 29% 30% 31% 32% 33% 34% 35% 36% 37% 38% 39% 40% 41% 42% 43% 44% 45% 46% 47% 48% 49% 50% 51% 52% 53% 54% 55% 56% 57% 58% 59% 60% 61% 62% 63% 64% 65% 66% 67% 68% 69% 70% 71% 72% 73% 74% 75% 76% 77% 78% 79% 80% 81% 82% 83% 84% 85% 86% 87% 88% 89% 90% 91% 92% 93% 94% 95% 96% 97% 98% 99% 100% 
20725760 bytes written to bu.tar.
```

This was successful, and the file `bu.tar` was created. Let’s now extract its contents by issuing the following command.

```shell
tar -xvzf bu.tar

<SNIP>
x shared/0/DCIM
x shared/0/Download
x shared/0/Movies
x shared/0/Pictures
x shared/0/Notifications
x shared/0/Alarms
x shared/0/Ringtones
x shared/0/Podcasts
x shared/0/Music
```

This reveals two key directories: `apps`, which likely contains application data, and `shared`, which stores shared resources or files. Listing the contents of the `apps` folder, we find the package name `com.whatsapp`, among others.

```shell
ls -l apps/

drwxr-xr-x  3 bertolis  bertolis   96 Oct 29 11:59 com.android.webview
drwxr-xr-x  5 bertolis  bertolis  160 Oct 29 11:59 com.cyanogenmod.filemanager
drwxr-xr-x  3 bertolis  bertolis   96 Oct 29 11:59 com.example.android.apis
drwxr-xr-x  3 bertolis  bertolis   96 Oct 29 11:59 com.example.android.livecubes
drwxr-xr-x  3 bertolis  bertolis   96 Oct 29 11:59 com.google.android.launcher.layouts.genymotion
drwxr-xr-x  3 bertolis  bertolis   96 Oct 29 11:59 com.svox.pico
drwxr-xr-x  7 bertolis  bertolis  224 Oct 29 11:59 com.whatsapp
drwxr-xr-x  3 bertolis  bertolis   96 Oct 29 11:59 jp.co.omronsoft.openwnn
```

Messaging applications usually contain invaluable information for mobile forensics, as they hold records of user communications. Further enumerating this directory reveals the file `apps/com.whatsapp/f/key`. This file contains the encryption key used by WhatsApp to secure user data, allowing access to encrypted backups of message databases stored on the device. Further enumerating this directory also reveals the unencrypted database `msgstore.db`.

```shell
sqlite3 apps/com.whatsapp/db/msgstore.db

SQLite version 3.43.2 2023-10-10 13:08:14
Enter ".help" for usage hints.
sqlite> select * from messages;
Parse error: no such table: messages
sqlite> select * from message;
1|-1|0|-1||||||||||-1||||||0
```

This database is crucial as it typically contains most of the user's message history in the `message` table. However, finding this table empty is suspicious, suggesting that the messages might have been deleted after the backup was taken. In Android backup files, the `shared` directory often correlates to the `/sdcard/` directory on the device itself. An examination of this directory reveals the encrypted database `msgstore.db.crypt14`.

```shell
ls -l shared/0/WhatsApp/Databases

total 64
-rw-r-----  1 bertolis  bertolis  30822 Sep 15  2022 msgstore.db.crypt14
```

This database file is an encrypted WhatsApp database that securely stores user message histories. To access the data, we can attempt decryption using the GitHub tool [WhatsApp-Crypt14-Crypt15-Decrypter](https://github.com/ElDavoo/WhatsApp-Crypt14-Crypt15-Decrypter).

```shell
python3 -m pip install wa-crypt-tools
wadecrypt --force apps/com.whatsapp/f/key shared/0/WhatsApp/Databases/msgstore.db.crypt14 messages.db
```

This will generate the decrypted file `messages.db`. Let’s now read its data by executing the following command.

```shell
sqlite3 messages.db "SELECT * FROM message;"

1|-1|0|-1||||||||||-1||||||0
15|2|1|CEB7EDD170A2A49DDD78622E8C0F1EA7|0|6|0|0||0|0|1663204120140|0|-1|7||0|0|0|15
16|2|1|4ED16892285DD5E9B810E2FAF0257660|0|13|0|0||0|0|1663204155269|0|1663204155000|0|Hi|0|0|0|16
17|2|0|6B88D4F12763BBA948C75EB675606226|0|0|0|0||0|0|1663204161000|1663204162013|-1|0|Error(403):
Incorrect identifier, try again...|0|0|0|17
18|2|1|7E9ADD9D0376ACE6A4D59D149EB1038E|0|13|0|0||0|0|1663204210685|0|1663204210000|0|Hi0o0|0|0|0|18
19|2|0|1D9BE5BB583B2D3B147056F1B41BFD11|0|0|0|0||0|0|1663204216000|1663204216493|-1|0|OK:
Enter your password|0|0|0|19
20|2|1|10097BEF5E4BA51A9BE64A47DC1B6ABE|0|13|0|0||0|0|1663204577005|0|1663204577000|0|passw|0|0|0|20
21|2|0|C7947CD8CA0646E40A7B24CFB50B4C8F|0|0|0|0||0|0|1663204586000|1663204586692|-1|0|OK:
Here is your secret 
HTB{Th1s_1s_@_s3cr3t_m3ss4g3!}|0|0|0|21
```


## Objective
---

You are a cyber forensics analyst assigned to a high-profile case involving a data breach. Important images have been deleted from a suspect’s Android Virtual Device (AVD). Your task is to recover these images to help advance the investigation.

---
## Prepare for the Questions

Spawn the target system and download the zip file by navigating to the following URL:
   - `http://IP:8080/Skills_Assessment_AVD_arm64-v8.zip` (MD5 Checksum: 5A5A26FBA1A65EB84A0E5AECC248BDEA)
   - `http://IP:8080/Skills_Assessment_AVD_x86_64.zip` (MD5 Checksum: 9102B2B55217ED7FA03AB4D0F4FB9219)

Replace IP with the actual IP address provided.


