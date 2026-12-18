<!-- htb-academy-module: 527 -->

# Windows Event Log Analysis
---

Examining event logs while performing digital forensic analysis on Windows systems is critical to forensic investigations because it provides a detailed record of events that occur on the system. Event logs contain traces of security breaches, system errors, user activity, and other important events that occur. This data can be used to create a timeline of events, to detect malicious activity, and to identify security vulnerabilities in the system.


---
## Event Log Categories

Windows operating systems use an extensive event log system to provide information to administrators and forensic experts. The logs are categorized into different groups, with each category being a record of specific types of events on the system. We will focus on the main categories encountered in Windows forensics analysis and provide a brief explanation of them below.


#### Security Events

Security logs record events related to system security, including successful and failed logon attempts, user permissions, policy changes, and file permissions.

The most important event IDs and their descriptions are listed below:


![](images/module-527-007.png)


#### System Events

System logs are records of events that are related to the operating system and system components. These logs contain system errors, warnings, and system changes.

The following are important event IDs and their descriptions:


![](images/module-527-006.png)


#### Application Events

Application logs are records of events related to applications. These events include application errors, warnings, and changes made to applications.

The most important event IDs and their descriptions are listed below:


![](images/module-527-005.png)


#### Powershell Events

Events related to Powershell are recorded in Powershell logs.

Important event IDs and their meanings are listed below:


![](images/module-527-004.png)


#### Other Essential Log Categories

`Microsoft-Windows-Sysmon/Operational:` Sysmon (System Monitor) provides a detailed record of system activity, including network connections, file creation, and process startup/shutdown. It is vital for the detection of malicious activity and stealth attack techniques.

`Microsoft-Windows-WMI-Activity/Operational:` Windows Management Instrumentation (WMI) activity is utilized to manage and modify configurations. Malware and cyber attacks often prefer WMI, so these logs are essential to detect malicious WMI use.

`Microsoft-Windows-TerminalServices-LocalSessionManager/Operational:` Provides information about remote desktops connected and sessions running. It is used to detect unauthorized access attempts or remote logon events.

`Microsoft-Windows-TaskScheduler/Operational:` Displays Task Scheduler activity. Malware and attack tools often utilize Task Scheduler to create malicious tasks. These logs can help you detect suspicious tasks and scripts that run automatically.

`Microsoft-Windows-SMBServer/Operational:` Displays incoming SMB requests and server responses to those requests when the Windows operating system is configured as an SMB server. It is critical for detecting potential security threats, such as attempted unauthorized file access, file sharing security breaches, and anomalous network traffic.

These categories are important for monitoring specific applications and service activity on the system for potential threats, malicious use, and configuration changes. Each provides comprehensive insight for forensic investigations, revealing details behind malicious activities.

`Note` : Examining records in event logs is an important part of the Windows forensics process. However, in cases where records are deleted, the presence of a security information and event management (SIEM) or log management system makes the process significantly faster and more convenient. These systems collect, store, and analyze event logs in a central location, making it easier for forensic experts to access potentially deleted or altered records. Such an infrastructure allows for quick detection of critical incidents, effective investigation of complex security threats, and detailed analysis of incidents. As a result, the overall efficiency and effectiveness of the forensic analysis process can be significantly improved by using SIEM or log management systems to increase the ability to obtain and securely manage detailed information during Windows forensics analysis.


---
## How to Use Windows Event Viewer

Event Viewer is a powerful tool built into the Windows operating system for viewing various event records, including system, security, and application events. For digital forensics analysis, the data obtained through Event Viewer is critical in detecting malicious activity, system errors, and security breaches.


#### Main Features and Use

`Log Categories` : Windows event logs can be divided into three main categories: "Application, Security, and System; there are also categories such as Setup and Forwarded Events. More specific application and service protocols can be found in the Application and Service Protocols section.

`Filtering Logs` : Event Viewer can filter logs by a specific event type, event ID, source, or time range, providing quick access to the information needed.

`Event Details` : Each log includes the time stamp of the event, the source, the event ID, the task category, and detailed information about the event, which is important for understanding the origin and impact of the event.

`Saving and Exporting Logs` : Important logs can be saved for later review or exported in XML, CSV, and TXT formats.


#### The Importance of Event Viewer in Windows Forensics

Event Viewer streamlines the process of unfolding events and getting results. Although its capabilities are limited, it enables analysts to quickly analyze events if they know what they are looking for. Below you see the Event Viewer interface divided into numbered sections, which we will describe in detail.


![](images/module-527-003.png)


`Section 1` : This section displays the main categories that contain event records from various components of Windows. It is divided into subcategories such as 'Application', 'Security', 'Setup', 'System', and 'Forwarded events'.

`Section 2` : This section displays the list of specific events under the selected event log category. Security event logs are displayed in this example. Users can select and view the details of a specific event log from this section.

`Section 3` : This section allows users to perform various actions such as log filtering, log cleaning, and creating a custom view. Users can use this menu to quickly perform various actions related to event logs.

`Section 4` : This section displays details about the selected event. Here you can find out what the event was, when it occurred, and other details.

`For example` : Filter Current Log allows you to search the selected source at a specified time interval, level, Event ID, or keyword.

For the important event IDs above, events can be quickly clarified through this search.

In the example below, to determine if security logs have been deleted from the system, the Event ID 1102 "Event Log Cleared" event was filtered.


![](images/module-527-002.png)


The output shows that the logs were deleted on 6/4/2024.


![](images/module-527-001.png)


As part of the digital forensics process, system logs can be examined with the help of the Event Viewer. Depending on the event and the log source, the type of search will vary. This section introduced Event Viewer and detailed what goes into what log category and what to look for.

The next section will cover `Analyzing the Windows Event Log with Event Log Explorer` ," which is the continuation of this section.


# Event Log Analysis with Event Log Explorer
---

Event Log Explorer is a tool for viewing and analyzing the event logs of the Windows operating systems. It allows users to manage event logs more effectively and efficiently, going beyond the basic functionality of the built-in Windows Event Viewer tool. Event Log Explorer's features and benefits streamline the work of forensics professionals in the Windows forensics process. It is a tool that is available with commercial or non-commercial license types.


---
## Features and Benefits of Event Log Explorer

`Advanced filtering options:` Event Log Explorer lets users filter logs by date, event type, source, specific event IDs, and even message content. This allows users to quickly find specific events they are looking for during a forensic investigation.

`Task templates:` This feature provides users with pre-defined templates that allow them to perform common event log analysis tasks quickly and easily. Using these templates in the digital forensics process streamlines searching and analyzing the results.

`Easy-to-use interface:` Event Log Explorer has an intuitive user interface. This reduces the learning curve for forensic experts and allows them to quickly review event logs.

`View multiple log files simultaneously:` The application provides the ability to open multiple event log files simultaneously and easily switch between them. This makes it easy to perform a comprehensive analysis of a wide range of events.

`Export and report on event logs:` Event Log Explorer can export event logs in various formats (e.g. HTML, Excel, PDF), making it easy to report and share findings.

`Detailed analysis of event logs:` Parameters such as event ID, user name, and computer name can be analyzed in depth. In the forensic investigation process, this allows for detailed analysis of potential security breaches or other important events.


![](images/module-527-009.png)


The numbered sections of Event Log Explorer shown in the above figure are described as follows:

`Section 1:` Event Log Categories and Templates.

`Section 2:` Events.

`Section 3:` Details of Events.


---
## How it Affects the Windows Forensics Process

`Saves time:` With Event Log Explorer's advanced filtering and search capabilities, forensic experts can quickly find the information they are looking for. This is a significant time saver, especially when analyzing huge numbers of logs.

`Perform in-depth analysis in forensics:` Identify key events such as security breaches, system errors, and user activity quickly and drill down into the information.

`Streamline your analysis:` An easy-to-use interface and the ability to view multiple log files simultaneously make it easy to analyze complex event chains.

`Report and share your findings:` Export and report findings and easily share analysis with management or legal teams.

`In-depth review:` Forensic experts can gain a clearer understanding of malicious activity or system failures by reviewing incidents in detail.

`Standardize:` Standardize incident analysis processes so different analysts can achieve similar results using the same queries.

Brief descriptions of the main "Task Templates" in the application are as follows:

`Admin Events:` Contains important events related to administration, such as system errors or warnings.

`Boot Performance Issues:` Monitors performance issues that occur during system boot.

`Shutdown Performance Issues:` Monitors performance issues during system shutdown.

`Task Scheduler:` Records control events related to the Task Scheduler.

`Windows Firewall:` Includes events related to Windows Firewall.

`Audit failures:` Records audit failures, such as attempted security breaches.

`Audit Interactive Logons:` Monitors users' interactive logons.

`Audit Logons:` Monitors system logons.

`Audit Policy Change:` Records audit policy changes.

`Audit RDP logons:` Monitors Remote Desktop Connection (RDP) logons.

`Clear Event Log:` Includes events for clearing event logs.

`Clear Security Log:` Captures events related to clearing security logs.

`File Delete:` Records events related to deleting files.

`Member Added to Group:` Records events when members are added to groups.

`New External Device:` Keeps track of newly connected external devices.

`RDP Logons and Reconnects` : Keeps track of RDP logons and reconnects.

`User Account Management:` Contains events related to user account management.

`Disk:` Contains events related to the hard drive, such as errors or warnings.

`Service:` Tracks events related to system services.

`Unexpected Shutdown` : Keeps track of unexpected system shutdowns.

To use a template, right-click the template you want to use and select Run Template Locally to run the template and examine the output. This allows you to quickly find and examine events that may be related.

If you wish, you can create a "task", run that task, and examine its output.


![](images/module-527-008.png)


Event Log Explorer is an invaluable tool that increases the efficiency and effectiveness of the Windows forensics process. It allows forensics professionals to analyze event logs faster, easily report critical information, and easily investigate complex security breaches.


---
## Conclusion

Digital forensics analysis on Windows systems involves the examination of detailed records of events that occur on the system, and event logs are of great importance in this regard. Event logs are a critical resource for forensic experts because they contain traces of various events such as security breaches, system errors, user activities, and so on. Therefore, these tools provide detailed filtering, easy-to-use interfaces, and log export features to quickly analyze and report important information. This section demonstrates that through an in-depth examination of event logs, Windows digital forensics analysis can effectively detect and investigate malicious activity and security breaches.


# Windows Registry Forensics
---

The Windows Registry is a database that stores configuration settings and options in Windows operating systems. It contains information about user preferences, system settings, installed applications, device drivers, and more. Windows Registry is constantly used by the operating system and installed applications.

Windows Registry Forensics examines the Windows registry to gain valuable information about activity and user behavior on a Windows operating system. The examination provides vital clues to malware activity, user actions, system changes, and others.


---
## Registry Hives

Registry hives are the main sections or categories in the Windows Registry where information is organized. The Windows Registry contains critical information about the operating system, applications, and user settings. In forensic analysis, the various registry keys within this structure are used to track changes made to the system, user activity, and potential malware activity.


![](images/module-527-010.png)

( Image Source : https://techcommunity.microsoft.com/t5/ask-the-performance-team/windows-architecture-registry-101/ba-p/372358 )


Below is a summary of the registry key structures:


#### HKEY_CLASSES_ROOT (HKCR)

`Purpose` : Maintains a record of file extensions and associated applications, which helps Windows determine which program will open a file when it is double-clicked.

`Significance:` Provides information about how and with what application files can be opened. In some cases, malware may attempt to hide itself by changing file associations.


#### HKEY_CURRENT_USER (HKCU)

`Purpose` : Maintains settings specific to the active user profile, such as desktop settings, browser settings, and user-specific application settings.

`Significance:` Displays the active user's activities, preferences, and configurations, including recently opened files, search history, and custom application settings.


#### HKEY_LOCAL_MACHINE (HKLM)

`Purpose` : Contains settings and information that is common to all users of the system, including the hardware configuration, the operating system settings, and the software that is installed.

`Significance:` Includes information such as overall system configuration, installed programs, system-wide security policies, and services run at startup. This area may reveal general changes made to the system by malware or users.


#### HKEY_USERS (HKU)

`Purpose:` Contains the settings for all user profiles. HKCU is actually a subkey view associated with the active user's SID under HKU.

`Significance:` Allows examination of settings and preferences for all users on the system. This section can be examined for each user if there are multiple user profiles.


#### HKEY_CURRENT_CONFIG (HKCC)

`Purpose:` Contains information specific to the current hardware profile of the system. The registry hive is a view of the details of the current hardware configuration, which is usually found under HKLM.

`Significance:` Contains settings such as the current hardware configuration and the screen resolution of the system. This key can be used to detect hardware changes made to the system.

The information contained in the structure of each key can be of value in a variety of scenarios in the forensic analysis process. It helps streamline malware detection, user activity monitoring, and system configuration changes.


#### Essential Registry Keys for Digital Forensics

When performing forensic analysis on Windows, it is important to examine certain registry values because they play a critical role in identifying user activity, system changes, and potential malware activity. The following is a summary of key registry values to prioritize during Windows forensic analysis and why they are important.

`Note:` Registry data are physically stored on disk in several files. Each of these files represents a different section of the registry's hive. The SYSTEM, SECURITY, and SAM files are specifically under the HKEY_LOCAL_MACHINE hive and are located in the “C:\Windows\System32\Config” folder.


#### Security Hive

`Path` : %SystemRoot%\System32\Config\SECURITY

`Purpose:` The Security hive contains details like Windows operating system security policies, Access Control Lists (ACLs), and granted user permissions. It also contains audit policies for security-related events and user logon information.

`Significance:` Security hive analysis is used to detect privilege escalation attempts, security policy changes, and potential security breaches. Changes in permissions and security policies can indicate cyber-attacks or malicious activity.


#### SAM Hive

`Path` : %SystemRoot%\System32\Config\SAM

`Purpose:` The Security Account Manager (SAM) hive contains the hash values of user accounts, groups, and the passwords associated with those accounts. User logons, user names, and group memberships are kept in this hive.

`Significance:` SAM hive analysis is important for understanding user accounts, group policies, and user access to the system. It provides insight into the use of potentially weak passwords, unauthorized attempts to create accounts, and user activity on the system.


#### System Hive

`Path` : %SystemRoot%\System32\Config\SYSTEM

`Purpose` : The system hive contains general details about the operating system and hardware settings, such as hardware, installed drivers, service startup settings, and boot configuration.

`Significance` : The System hive analysis provides a detailed examination of changes to the system and hardware configuration, driver installations, and startup processes. Malware traces, system changes, and potential security vulnerabilities can be detected through this hive.


#### User Activity and Behavior

#### Run” and “RunOnce” keys:

`Path` : “HKLM\Software\Microsoft\Windows\CurrentVersion\Run” and “HKCU\Software\Microsoft\Windows\CurrentVersion\Run”

`Purpose` : The keys list the programs that run automatically when the system starts.

`Significance:` Malware often uses these keys as one of its strategies for ensuring system persistence. These keys provide critical information to help detect malware or startup programs added by the user.

#### Recently Opened Files:

`Path` : HKCU\Software\Microsoft\Windows\CurrentVersion\Explorer\RecentDocs

`Purpose:` Keeps a list of recently opened files.

`Significance:` Provides details about user activity and behavior. It shows what files were accessed or executed during a given period.

#### History of connected USB devices:

`Path` : “HKLM\SYSTEM\CurrentControlSet\Enum\USBSTOR” and “HKLM\SYSTEM\CurrentControlSet\Enum\USB”

`Purpose` : Stores the history of USB devices connected to the computer.

`Significance:` It plays an important role in investigating incidents such as data theft and malware infection by providing clues to potential security breaches by showing what USB devices have been connected to the computer and when.


#### System and Security Settings

#### Windows Security Center Settings:

`Path` : HKLM\SOFTWARE\Microsoft\Security Center

`Significance:` Used to detect events such as security software disabling because system security settings may have been modified by malware.


#### Malware Detection and Analysis

#### Shell Extensions ve Explorer Add-ons:

`Path` : “HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Shell Extensions\Approved” and “HKCU\Software\Microsoft\Windows\CurrentVersion\Explorer\Browser Helper Objects”

`Significance:` Indicates where malware can be integrated into the system. By mimicking user interaction or making unauthorized changes, shell extensions and browser plug-ins can create an attack vector for malicious activity.

#### Services and Drivers:

`Path` : HKLM\SYSTEM\CurrentControlSet\Services

`Significance:` Lists the system's services and drivers. Malware can be hidden in this area or disguised as a legitimate service. System security can be seriously compromised by the presence of a malicious service or driver.


#### User Accounts

#### User profile creation and last logon time:

`Path` : HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\ProfileList

`Significance:` The creation time and last logon time of user-profiles provide information about when a particular user has been active on the system. When investigating unauthorized access or user activity, it is especially important.


#### Traces of Installation and Uninstallation

#### Installed programs:

`Path` : HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall

`Significance` : Details about the programs installed on the system and their installation and uninstallation provide insight into user activity and potential malware installations. Program installation and uninstallation dates can be used to track user changes and software changes to the system.

This section discusses registry hives and their importance to Windows registry forensics. The next section in the module, `Registry Forensics with Registry Explorer and Case Studies` , will be a continuation of this section.


# Registry Forensics with Registry Explorer
---

Registry Explorer is a robust Windows registry analysis tool preferred by digital forensics and cybersecurity professionals. It provides advanced features for examining, editing, and analyzing registry files. Its easy-to-use interface makes it simple to perform in-depth registry analysis and detect potentially malicious or suspicious attempts.

Registry Explorer includes the following features:

- Tree view of the registry structure

- Detailed examination of registry keys and their values

- Recovery and analysis of deleted registry entries

- Analyzing changes made at specific times with timeline analysis

- Various filtering and searching functions to analyze detailed configuration and system information

You can download Registry Explorer via the below link: [Download Registry Explorer](https://ericzimmerman.github.io/#!index.md )

It is a tool that does not need to be installed.

Once you have opened the application, you can load the hives by selecting "File" -> "Load Hive". -> “Load Hive”.


![](images/module-527-017.png)


In Windows operating systems, you can select several hives, such as "DEFAULT", "SYSTEM", "SECURITY", "SOFTWARE", and "SAM", which are located in "C:\Windows\System32\config" by default. You can open them using the Registry Explorer tool.


![](images/module-527-016.png)


Once the hives are loaded, the Registry Explorer application automatically starts the analysis and displays the output. An example output is shown in the image below:


![](images/module-527-015.png)


To analyze the registry hive directly on the live system, you can load the registry by selecting "File" -> "Live System" from the menu after opening the application.

“NTUSER.DAT” file contains registry settings and preferences specific to users.

“UsrClass.dat” can reveal which applications users open with certain file types, user-specific program configurations, and potentially malicious software traces.

These files play a critical role in the timeline analysis of user activity. For example, the first time a particular application was run or the last time it was used, custom settings configured by the user, and sometimes even passwords or other sensitive data can be found in these files.


![](images/module-527-014.png)


---
## Sample Scenarios


#### Scenario-1: Examination of USB Devices

- Press "Win+R" to open the Windows Registry Editor, type "regedit" and press Enter.

- Navigate to the registry key that contains the last used USB device information: "HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Enum\USBSTOR".

You will see the list of USB devices connected to the system in the right pane. It includes device identifiers, manufacturer information, and connection timestamps.

Examine the USB device identifiers to determine the most recently connected devices and their paths.


![](images/module-527-013.png)


#### Scenario-2: Monitoring User Logon Records

- Type the' regedit' command using 'Win+R' and open the Windows Registry Editor.

- Navigate to the registry key that contains the user credentials: "HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows\CurrentVersion\Authentication\LogonUI".

The right pane lists records detailing recent logon attempts, providing information about successful and unsuccessful logon attempts.

Examine these records to identify the user's most recent logon attempts and their timestamps.


![](images/module-527-012.png)


#### Scenario-3: Investigating Recently Opened Files

- Press "Win+R" to open Windows Registry Editor, type "regedit" and press Enter again.

- Navigate to the registry key that contains information about the most recently opened document: "HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Explorer\RecentDocs".

You will see a list of file shortcuts in the right pane. These are shortcuts to recently opened documents.

To identify recent files and their paths, examine the document shortcuts.


![](images/module-527-011.png)


---
## Conclusion

In summary, the Windows registry is an abundant source to obtain details of OS, applications, and user preferences. Windows registry forensics is the process of examining events and activities that occur on the Windows operating system, from malware activity to user behavior. By investigating the Windows registry, forensic experts can obtain detailed information about activities on the system and efficiently detect security breaches and potential threats.

You can benefit from the following modules for more in-depth theoretical and practical information related to Windows Registry Forensics:

- [Windows Registry Forensics](https://app.letsdefend.io/training/sections/windows-registry-forensics)

- [Registry Forensics - 2](https://app.letsdefend.io/training/sections/registry-forensics-2)

This section discussed various Windows Registry tools and scenarios for digital forensics. The next section will cover `Windows Evidence Acquisition Tools & Techniques”.`


# Windows Evidence Acquisition Tools & Techniques
---

Gathering evidence on Windows Operating Systems is the foundation of digital forensics. In fact, when performing a forensic analysis on Windows operating systems, the evidence collection process has a major impact on the accuracy and reliability of the analysis. Correct and effective evidence collection ensures a comprehensive understanding of the incident and maintains the integrity of the analysis process. This section introduces the methods and tools of the digital forensics process. These tools and techniques help to ensure that the digital evidence is collected, preserved, and analyzed securely.


---
## First Details to Examine

Forensic analysts can obtain valuable information about the system by examining some basic commands used in digital forensics on Windows operating systems and the details they provide. Although the investigation process varies depending on the incident, there are details to check that are common to all digital forensics cases. Below you will find the key points you should examine first.


#### System Time and Timezone

`Why?:` To create an accurate timeline of events, verifying the system clock and time zone is critical.

`How?:` Use the "time" and "date" commands on the Windows command line or Powershell to verify the system time and date. For time zone, use "tzutil /g".


#### User Accounts and Credentials

`Why?:` Identifying who accessed the system and what accounts were active when the incident occurred can help direct the investigation.

`How?:` The "net users" command on the Windows command line or Powershell lists user accounts on the system. For active sessions, the "quser" command can be used.


#### Network and Open Ports

`Why?:` Active network connections and open ports may indicate remote access or malware activity.

`How?:` The "netstat -ano" command can be used on the Windows command line or in Powershell to display active network connections and listening ports.


#### Running Processes and Services

`Why?:` Suspicious processes and services can indicate system security issues or malware.

`How?:` Use the "tasklist /v" command for running processes and the "sc query" command for services.


#### Event Logs

`Why?:` Important events, errors, and security breaches can be found in security, application, and system event logs.

`How?:` Use Event Viewer to examine system, security, and application logs.


#### Startup Details ve Registry Entries

`Why?:` Malware and other malicious programs often configure themselves to start automatically.

`How?:` Use the “msconfig” command or the Startup tab in Task Manager to check for startup items. For the registry, use the regedit tool and examine key paths like 'HKEY_LOCAL_MACHINE\Software\Microsoft\Windows\CurrentVersion\Run'.


#### File System and Access Times

`Why?:` File creation, access, and modification times help determine the timeline of file alterations.

`How?:` Use Windows Explorer or the "dir /T" command on the command line to check the timestamps of specific files and folders.


#### USB and Other Removable Devices Use

`Why?:` USB and removable devices are common tools used for data theft and malware injection.

`How?:` Check the “Microsoft-Windows-DriverFrameworks-UserMode/Operational” log in the Event log. In addition, third-party tools such as "USBDeview" can be used to obtain additional information about USB devices that have been connected in the past.


#### Internet History and Browser Data

`Why?:` User activity on the Internet can provide important clues, including malware downloaded or suspicious communications.

`How?:` Analyze users' browser information, including history, cookies, download lists, and more, directly from their browser settings or using a 3rd party tool.


#### Scheduled Tasks

`Why?:` Scheduled tasks are used for the automatic execution of scripts, software, and commands. Abused, they can become a tool for malware persistence, covert data collection, or other malicious activities.

`How?:` Windows Task Scheduler can be used to view scheduled tasks defined on the system. First, open the Task Scheduler application and examine the tasks listed under the Task Scheduler Library. Use the "schtasks" command on the command line to list scheduled tasks. You can also use the “Get-ScheduledTask” command in PowerShell to list all scheduled tasks that are defined on the system.


#### RAM Contents

`Why?:` When analyzing live systems, RAM contents can provide valuable information about active connections, running programs, and data stored in memory.

`How?:` Create a memory dump file using tools like WinDbg or DumpIt. The dump file can then be analyzed using tools such as Volatility.


---
## Windows Forensics with Autopsy

In today's fight against cybercrime, digital forensic investigations performed on Windows operating systems play a critical role. Choosing effective tools in this process ensures accurate evidence collection, analysis, and reporting. Autopsy is a powerful open-source tool that is widely used in Windows forensics.

It is a graphical interface to a powerful library called The Sleuth Kit (TSK). The tool is easy to use and provides a comprehensive platform for investigating forensic evidence. Autopsy excels at gathering, analyzing, and reporting data from Windows hard drives, USB flash drives, and other storage devices. With Autopsy, users can recover deleted files, examine system logs, access Internet history and email content, and analyze memory dumps.


#### How to Use Autopsy

First, visit the official website of Autopsy ( https://www.sleuthkit.org/autopsy/ ). From the "Download" section, download the appropriate version of Autopsy for your Windows operating system. Locate the downloaded .msi (Microsoft Installer) file and double-click it to start installing.

Then, follow the instructions given by the installation wizard. In most cases, it is sufficient to select the "Next" button and follow the steps. During the installation, you can choose the directory where you want to install Autopsy. The default is usually good to use but can be changed if needed. When the installation is complete, click the "Finish" button to close the installation wizard.

Once installed, Autopsy will start and you can begin analyzing by following the steps listed below.

You can create a new case by clicking on the "New Case" button:


![](images/module-527-032.png)


Pick a `Case Name` and the `directory` where the case information will be stored:


![](images/module-527-031.png)


Enter the necessary details in the `Case Number` and `Examiner` sections:


![](images/module-527-030.png)


Select `host` :


![](images/module-527-029.png)


Select the data source and type. In this example, since we are going to examine a previously created disk image, we will select `Disk Image or VM File` .


![](images/module-527-028.png)


Select the `Image Source` and `Time Zone` :


![](images/module-527-027.png)


Select which analysis modules you want to run.

`For example` :

`Recovery of Deleted Files` : Detect and, if possible, recover deleted files.

`File Type Detection` : Detects and categorizes specific file types.

`Keyword Search` : Search for specific keywords in documents, emails, and file contents.

`E-mail Content Analysis` : Analyze email accounts and their contents.


![](images/module-527-026.png)


Continue with “Next”.


![](images/module-527-025.png)


Click the "Finish" button to import the image. A window like the one below will appear at the end of the process.


![](images/module-527-024.png)


Let's take a section-by-section look at the areas on the screen:

#### Section-1

`Data Sources` : Displays the data sources (e.g. disk images, logical drives, etc.) added. Here the user can select the desired data source.

`File Views` : Offers different views of the files in the data source. For example, the user can sort the files by type, size, or time stamp.

`Data Artifacts` : Lists the data artifacts obtained by specific analysis modules (e.g. web history, emails, contact information, etc.).

#### Section-2

`Listing Tab` : Displays the contents of the selected data source in a list format. The user can view files and folders and access the details of the analysis.

`Thumbnail` : Provides a thumbnail view of files and items, particularly useful for visual content.

`Table/Summary` : Allows the user to view the data and analysis results from the data source in a table or summary format.

#### Section-3

Other tabs at the bottom of this screen include File Properties, File Metadata, User Account Information, Data Artifacts, Analysis Results, and related contextual information, additional notes, and details such as "Other Occurrences," which indicates that the file exists elsewhere in the system. This section allows the user to view more details about the selected item when an active data source or file is selected.


#### Examining Images with Windows Autopsy

You can start the examination by "Keyword List" search within relevant data.


![](images/module-527-023.png)


The results obtained are reported as a list of files matching the specified keywords.


![](images/module-527-022.png)


The files on the image are classified as "exe", "dll", etc., and can be accessed directly via "File Views" -> "File Types" -> "By Extension".


![](images/module-527-021.png)


Depending on the image content, you can quickly access and examine "Bad Items" and "Suspicious Items" with Autopsy's "Score" feature.


![](images/module-527-020.png)


Deleted files in an image can be accessed and recovered under "File Views" -> "File Types" -> "Deleted Files".


![](images/module-527-019.png)


In addition, the “Data Artifacts" section offers details that are important to check, such as the user's contact information, operating system information, recently opened documents, trash, bookmarks, cookies, downloaded files, autofill web form data, browsing history, and search history.


![](images/module-527-018.png)


---
## Conclusion

Autopsy offers professionals comprehensive data analysis features for performing digital forensics on Windows OS. These fundamental operations, such as reviewing event history, monitoring user activity, examining network connections, and restoring deleted files, ensure forensic process integrity and analysis accuracy. Installing, configuring, adding data sources, and choosing analysis tools are critical to efficiently collecting and analyzing digital evidence. Autopsy's detailed reporting and easy accessibility of analysis results in forensic analysis processes play a critical role in fighting cybercrime by saving users time and resources.


# Advanced Windows Forensics
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/advanced-windows-forensics"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


