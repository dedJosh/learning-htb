<!-- htb-academy-module: 433 -->

# MUICache
---

MUI stands for Multilingual User Interface. It is a technology that allows Windows systems to have a single application localized for multiple languages. Developers create a .MUI file for each language supported by the application and these files enable the user to switch the language. The MUI files generate the MUICache key in the registry. MUICache key contains information about the files that are executed on the system which the operating system extracts when a new application is used.

MUICache artifact can provide useful information regarding applications and tools installed and run via a user account. This artifact may also provide an indication of malicious activities on the system; as the information within the MUICache key is maintained even if the malicious actor has deleted the applications from the device. In addition, if the values for an app were deleted from the key, they will reappear again when the next time the user runs that application.

Another important thing about MUICache artifact is that it displays the original application name and the original company name which created the executable. Even if we the application is renamed on the system and then executed the MUICache data, it will still show the corresponding original application name. We know how much threat actors love to rename malicious tools to something less shady, for instance they can rename sharphound tool to “WindowsCleaner” name, but the MUICache artifact will have a data column which will display the original exe file name which the developer intended. Let's discuss this more in depth.

MUICache is located in USRCLASS.dat hive which indicates that it’s an artifact unique to each user on the system. The path of this artifact is:

`Local Settings\Software\Microsoft\Windows\Shell\MuiCache`

MUICache have 2 records for every .exe executed, one with the data containing application company name and one with the data containing friendly application name which is the original .exe file name. Let's open up the USRCLASS..dat with the registry explorer and navigate to the path.


![](images/module-433-005.png)


![](images/module-433-004.png)


Now let's explore the key value pairs in the MuiCache subkey.


![](images/module-433-003.png)


Here we can see that there are 2 records for every executed file, one is friendly app name and the other one is the name of the application company.


![](images/module-433-002.png)


And here we see the corresponding data to that executable. Let's take a specific example to expand upon.


![](images/module-433-001.png)


Here we see that the app name is gkape.exe and this is also the original executable for GUI Kape interface. We can also see the company name “Kroll” which is indeed the company who made Kape.

Now let's discuss about `muicache_view` by NirSoft which is another tool that shows us MUICache entries automatically. You can get it at the following link: (https://www.nirsoft.net/utils/muicache_view.html)

Note: muicache_view tool works on the live systems only meaning when we run it, it fetches muicache from the registry hive of the running system automatically. If we have acquired registry hives we can’t use this tool there.

All we did was to execute the tool and it displays all the entries from the live system.


# User Assist
---

UserAssist is a key in a part of the Registry that contains a record of programs frequently executed by a user. Values such as file name, the time of last execution, and the number of times executed can be found within the UserAssist key. Every GUI-based programs launched from the desktop are tracked in this registry key.

The artifact is located at:

`HKCU\Software\Microsoft\Windows\CurrentVersion\Explorer\UserAssist\{GUID}\Count`

`Note:`HKCU is the NTUSER.dat file

This key contains two `GUID` subkeys, a subkey starting with value `CEBFF5CD` which contains Executables File Execution records, and another subkey starting with value `F4E57C4B` which contains Shortcut File Execution or lnk files.

One important thing to note is that the data is rot13 encoded so we cannot just simply read the key values directly. The records with .rkr extension are exe records so if we do rot13 exe we’ll get rkr. Similiarly records with .yax are lnk records

Let’s navigate to the path by opening NTUSER.dat file in registry explorer.


![](images/module-433-012.png)


These subkeys can be expanded further and contain a count subkey which stores all the values we are interested in. Below are the subkeys we discussed above which stores both .exe and .lnk files records.


![](images/module-433-011.png)


Now let’s see both .exe and .lnk file records in their rot13 format and see the rot13 extensions we discussed above.


![](images/module-433-010.png)


These records are for .exe files and are rot13 encoded. Let’s fetch an encoded value and decode it to see it in action. You can go to any online rot13 decoder just like the one below: https://cryptii.com/pipes/rot13-decoder


![](images/module-433-009.png)


Now, we have seen that the values are rot13 encoded and manually decrypting all of them doesnt look practical. There are 2 versions of registry explorer, 1 is 1.6.0.0 and other is 2.0.0.0.


![](images/module-433-008.png)


For above examples we showcased using 1.6.0.0 and that doesnt decode the rot 13 values. If you go to the artifact registry location on registry editor which is default in Windows, the values are still rot13 decoded. If you want all values to be decoded automatically, then you can use registry explorer 2.0.0.0 which will show the decoded values instead of rot13 encrypted ones. In lab, we will provide both versions for you to practice. Let's go to the same path using the 2.0.0.0 version.


![](images/module-433-007.png)


Here we can see the proper file paths, registry explorer 2.0.0.0 decoded them automatically.

We can see the last executed timestamp of the file, run count for the file and focus time which shows for how long the file was used.


![](images/module-433-006.png)


In this section we have covered the importance of userassist artifact and what insights it offers us to help in our forensics investigations. In the next section, we will discuss the Windows explorer search history which provides us keywords and path search , accessed through file explorer search bar.


# Windows TypedPaths and Search Keywords
---

We can identify recent activities of a user account by analyzing what paths and keyword searches were made using file explorer. This artifact becomes really handy during the incident investigations because it can reveal the intentions of the malicious actors as they can use the search option to find their target information.

Let's first explain what we are talking about. We use this feature on a daily basis and this is a normal part of operations. Let's say we are interested in a file or folder named `secret` and we search it in a file explorer.


![](images/module-433-020.png)


If any file or folder exists, we’ll get a result back. We can see that we have a file result back named Secret.txt.txt. The keywords searched in this bar are written to a registry key, which is located at:

- `NTUSER.DAT\Software\Microsoft\Windows\CurrentVersion\Explorer\WordWheelQuery`

Let's open up NTUSER.DAT file in the registry explorer to analyze the results.


![](images/module-433-019.png)


![](images/module-433-018.png)


Here, we can see we have some results for searches like “secret.txt” as well as “LetsDefend Forensics” which we conducted afterwards.

So this artifact becomes really handy, especially when we investigate insider threats where the threats are not as tech savvy so they just follow some instructions and may use file explorer search option to look for information to leak instead of using sophisticated custom scripts.

Now let's discuss another artifact which is related to file explorer. We can see an address bar in the file explorer which holds the path of the directory in which we reside. For example if I go to program files folder we can see the full path of the current folder.


![](images/module-433-017.png)


This is the address bar where we can put any local folder path or even a network share/UNC path to navigate to. These artifacts are called “typedpaths” because the registry key name which stores this information is called “typed paths”. The registry key stores last 25 records of typed paths and it starts to override the oldest value once this number is exceeded. The location for this artifact in the registry is:

- `NTUSER.DAT\Software\Microsoft\Windows\CurrentVersion\Explorer\TypedPaths`


![](images/module-433-016.png)


We have input the path manually to showcase the artifact output. We have also navigated to a network file share to showcase that it also records UNC paths.


![](images/module-433-015.png)


Now let’s go to the artifact registry key and see what are recorded there.


![](images/module-433-014.png)


![](images/module-433-013.png)


Here, we can see both local and remote paths in the registry, which we input above as an example. This artifact becomes handy during our investigations as it can show what local and remote files, directories an attacker or insider threat were interested in.

In this section we have covered Windows Search keywords and typed paths to see the artifacts' importance in forensics investigations.


# Internet Explorer History
---

Internet Explorer was decommissioned and came to end of life on June 14, 2022. That means the product is not recommended to use any more and it was actually replaced by Microsoft Edge. So the artifact we are going to discuss in this section is more or less obsolete nowadays but it is still important to know that it may still become handy during our investigations because we can never know how attackers design their attack plans. Any URLs and websites browsed through Internet Explorer are stored in a registry key named “

typedpaths

”.

As we mentioned, even though the Internet Explorer is not recommended to use, this artifact may be important in cases where attacker uses Internet Explorer in order to evade defenses as no one looks at Internet Explorer or its history anymore. They can freely use the browser and no one would think to give it a second look

The Path for the artifact is:

- `NTUSER.dat\Software\Microsoft\Internet Explorer\TypedURLs`

Let’s visit letsdefend website on internet explorer.


![](images/module-433-022.png)


Now let’s load up NTUSER.dat hive in registry explorer to analyze the artifact.


![](images/module-433-021.png)


Here we can see the timestamp when that URL was visited and the URL value is:


# Background Activity Moderator
---

Background Activity Moderator is a Windows service that controls activity of background applications. The service was first introduced on Windows 10, specifically, after the Fall Creators Update (version 1709). BAM provides the full path of the executable files that was run on the system as well as the last execution date and time of these files.

BAM provides the evidence of program execution by listing executables under the:

- HKLM\SYSTEM\ControlSet00X\Services\bam\State\UserSettings\SID\

(where X is usually “1”) registry key. Each user specific executable is stored under the corresponding user’s SID entry. BAM entries are only populated for locally run executables. Launching executables on network shares or removable media will not generate BAM entries. Similarly, console applications aren't stored on the BAM entry. In addition, BAM entries are removed if an executable is removed from its original location; and entries older than 7 days are removed when Windows boots.

Let’s open up SYSTEM Hive in registry explorer and analyze the artifact.


![](images/module-433-024.png)


Here we can see different user SIDs. Bam artifact gives us more granular evidence of execution as it distinguishes which application was executed by which user whereas some other evidence of execution artifacts like prefetch just give overall executions on the system.

Let's navigate to the LetsDefend user SID and analyze the results:


![](images/module-433-023.png)


Here we see that an .exe file named “WindowsService” was ran from Sharphound named folder which is surely a suspicious activity. We get the full path of the executable and also the timestamp of when the file was executed.


# Services and Startup Persistence
---

Adversaries may create or modify Windows services to repeatedly execute malicious payloads as part of persistence. When Windows boots up, it starts programs or applications called services that perform background system functions. Windows service configuration information, including the file path to the service's executable or recovery programs/commands, is stored in the “

Windows Registry

”.

Adversaries may install a new service or modify an existing service to execute at startup in order to persist on a system. Service configurations can be set or modified using system utilities (such as sc.exe), by directly modifying the Registry, or by interacting directly with the Windows API.

Let’s simulate creating a malicious Windows service using command line built in tool called “sc.exe”.

Let's start by creating a service. Let's suppose we have a binary named “LetsDefend_Persistence” which we want to register as a Windows service for persistence. We do it with the following command:


![](images/module-433-031.png)


Command: sc create letsdefend binpath="cmd.exe /k C:\users\letsdefend\desktop\LetsDefend_Persistence" start="auto" obj="LocalSystem"

Now how can we detect this technique? There is a registry location which saves this information for systemwide services at the following path:

- SYSTEM\ControlSet00x\Services (x gets a number value depending on the service but it is usually “1”)

Let’s open SYSTEM Hive in registry explorer to get right into it.


![](images/module-433-030.png)


Here we get a lot of services which is an expected Windows operating system activity as it requires many services to operate.


![](images/module-433-029.png)


Well how do we find what we are after. For ease of access and basic analysis, let’s search for all the services which uses .exe files under any user’s folder. Since most of windows services run from system root, we have more chances to find malicious services which have .exe under user’s directory. That doesn't mean that attackers cannot create services with .exe files under system root, they absolutely can and often do that to blend in the environment. It’s just the matter of spotting the evil and that relies on other forensics artifacts to correlate the creation of an incident timeline. Just to mention a logic on how to detect blended evil services, we can find the malicious service on the basis of timestamp. We might have an idea of incident timeframe like date and time and we can focus on that timeframe. Any services and files created during and/or around the timeframe should always be looked into.

Anyway let's start by searching \Users\Letsdefend since we know that the only user on the computer is letsdefend and administrator user accounts. We will start by Letsdefend user.


![](images/module-433-028.png)


Simply searching for users directory we get a single result and that is our malicious service we created earlier. We can see the name of the service, description (if any), creation timestamp of the service and the image path.


![](images/module-433-027.png)


Now let’s discuss the startup execution persistence. Startup is a Windows feature that allows applications and programs to automatically execute whenever the computer is rebooted. These programs can be configured in the Registry through Run keys. The path to these keys are:

- HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Run

Lets add a malicious c2 .exe file to run keys and then we will analyze the registry to detect it.


![](images/module-433-026.png)


Command: reg add "NTUSER.dat\Software\Microsoft\Windows\CurrentVersion\Run" /v LetsDefend_RunKey /t REG_SZ /d "C:\Users\LetsDefend\Documents\LetsDefend_Stealthy.exe"

Now let’s open up registry explorer and load NTUSER.dat


![](images/module-433-025.png)


Here we can see that the malicious .exe file is added. Attackers can name this anything like, Windows Service, Onedrive Service or anything that resembles other legitimate software being used in the environment to blend in easily. The most important thing to keep an eye out is the `Data Field` that contains the path of the executables.


# USB and External Connected Devices
---

Universal Serial Bus flash drives, commonly known as USB flash drives are the most common storage devices which can be found as evidence in Digital Forensics Investigation. The usage of USB and external drives in the workplaces may give the threat insiders to exfiltrate company sensitive or confidential data or information from a system without any authorization. Forensic examination of systems are crucial to investigate and resolve these type cases.


In this section, we will cover a few registry paths which store the usb related information.

The first registry path we will discuss is USBSTOR key which only holds information about external storage medias/drives like usb, hard drive etc. and is located at:

- `HKLM\SYSTEM\CurrentControlSet\Enum\USBSTOR`

Lets open up the SYSTEM hive with registry explorer.


![](images/module-433-037.png)


We can see that the device in question is manufactured by Transcend. Now, let’s expand this key.


![](images/module-433-036.png)


We see the detailed information regarding this device in the selected key.


![](images/module-433-035.png)


We have the friendly name of device which is storejet transcend usb device. We can also find the last connected timestamp of the device by expanding the key more to a subkey named “83daxxxxx”.


![](images/module-433-034.png)


Now check all the subkeys of this. In our case we get the timestamp in 0064 subkey.


![](images/module-433-033.png)


Another registry key we need to cover is:

- `HKLM\SYSTEM\CurrentControlSet\Enum\USB`

This key will give us information about all the devices connected through usb like keyboard, mouse, microphone etc.


![](images/module-433-032.png)


By checking this registry key, we can get an idea about the type of devices and when they were last connected on the system. Also, if we click on the USBSTOR key itself, it will give us a summary information of all devices under it.


# Remote Desktop Connection Artifacts
---

The Microsoft Remote Desktop Connection (RDC) allows users to connect and gain access to other Windows systems over a network. It is a built-in application that implements Remote Desktop Protocol (RDP) through the Terminal service or Remote Desktop Service to access and control all apps, files, and network resources on a remote system.

RDC is commonly used by system administrators to perform administrative tasks such as configuring computers and solving computer and network issues. However, it can also be used by threat actors to perform malicious activities on remote Windows systems. Thus, Remote Desktop Connection MRU artifact is crucial in determining the systems an attacker has accessed.


The location of this artifact in registry is stored in the following path:

- `NTUSER.DAT\Software\Microsoft\Terminal Server Client`

The values beneath this key start with “MRU” followed by a number value. The numbers indicate the order in which these systems had been accessed. Every new connection is given the value of “MRU0” and sequentially all the other values will increase in number. The data associated with MRU value can contain the name or the IP address of the system that the user had accessed.

Let’s open up NTUSER.dat in registry explorer and navigate to the path.


![](images/module-433-040.png)


Here, we can see some information regarding the connection such as the IP addresses, usernames, and last modification times indicating which user logged in to the system and it’s connection time.


![](images/module-433-039.png)


This is extremely important information and we cannot get any other information about the RDP activities from event logs just because attackers clear the event logs.

This registry key also saves hostname, if the target remote device is connected by using hostname instead of IP which is also recorded.


![](images/module-433-038.png)


Another great thing about the list of rdp connected devices is that they are sorted in order of the most recent one to the older ones in the bottom by default.


