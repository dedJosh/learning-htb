<!-- htb-academy-module: 424 -->

# Introduction to Windows Forensics
---

In this section we are going to discuss various different Windows artifacts and forensics procedures to conduct Windows forensics. Windows is a major operating system that is being used in both home and enterprise environments. As majority of market share of the world’s computing is Windows operating system, it's the one targeted most by adversaries.


Windows forensics involves the process of collecting and analyzing digital evidence (artifacts) from computers running Windows operating systems. This is crucial in investigating cybercrimes, incidents, and other security-related incidents involving Windows-based systems.


When conducting Windows forensics, forensic investigators focus on identifying and analyzing various artifacts left behind by user activities, system events, and applications. These artifacts can provide valuable insights into user actions, system configuration, and potential security breaches.


We will discuss acquisition and triage of artifacts in Windows systems before moving on to the actual forensics sections.


# Acquisition
---

Let's briefly discuss how to acquire artifacts from a system automatically. Instead of manually acquiring each artifact from different places on a file system we can use triage tools like Kape to collect all of our artifacts at once automatically and safely without tampering the data integrity. We recommend you to check our other module (

Forensic Acquisition and Triage

) which covers all about acquisition and triage in detail.


You can download Kape at the following link for free: https://www.kroll.com/en/services/cyber-risk/incident-response-litigation-support/kroll-artifact-parser-extractor-kape.


We have conveniently placed Kape on Desktop so so you can follow along with the Kape process easily.

Kape has GUI and CLI versions available. We will use GUI for its convenience.


![](images/module-424-006.png)


Run gkape.exe as administrator.


![](images/module-424-005.png)


This is what the Kape interface looks like. Check the use target options in the top left corner. In target source select the drive from where you want to acquire artifacts. We will select local disk C. In the target destination select the output folder where you want to save those acquired artifacts. We created a folder “acquisition” on the desktop where we want artifacts to be saved.


![](images/module-424-004.png)


Now its time to select what kind of artifacts we want to acquire. If i want to select multiple artifacts all at once like MFT, registry, browser data, event logs, and etc. there are a few targets in Kape like SANS_TRIAGE or KAPE_TRIAGE.


![](images/module-424-003.png)


These will acquire most of the relevant artifacts. But let's say you are only interested in registry acquisition, we can also do that.


![](images/module-424-002.png)


Here, we searched for registry targets and we can see that we have multiple options like RegistryHives which will acquire all available registry hives. If we are only interested in System registry hive we will select RegistryHivesSystem and so forth. We need to check the box on the artifact we are interested in.


![](images/module-424-001.png)


Then, we simply need to execute and Kape will start doing its magic, so click execute.


In this section, we have discussed how to acquire various Windows artifacts easily and securely. We will start discussing various valuable artifacts and how we can use them in our forensics investigations at our next section.


# MFT
---

The first artifact we will discuss is Master File Table (MFT) according to Microsoft documentation. (Source:

https://learn.microsoft.com/en-us/windows/win32/fileio/master-file-table

)

“The NTFS file system contains a file called the master file table, or MFT. There is at least one entry in the MFT for every file on an NTFS file system volume, including the MFT itself. All information about a file, including its size, time and date stamps, permissions, and data content, is stored either in MFT entries, or on a space outside the MFT that is described by MFT entries.”

MFT is a very important source of information during forensics investigations as it includes almost all the activities that occur on the disk. MFT stores the file metadata like its full path, entry number, file extension and most importantly, all associated timestamps. MFT is the main source of creating timeline during investigations which is a key to understand how and when security incidents occurred. MFT also stores the metadata even if the file itself has been deleted, making it a useful artifact. Another interesting thing about MFT is that if a file is smaller in size, like lower than 1kb in size, it will be stored inside the MFT itself meaning we can get contents of that file from MFT. These are called MFT resident files.

MFT can also be a good source for finding malicious URLs/domains that the files were downloaded from. MFT stores information known as Zone.Identifier stream which contains the URL that the files were downloaded from. This can be useful in investigations in cases where the threat actors downloaded some tools from their own hosted domains. We can then get those URLs from the MFT and add it to our list of indicator of compromise (IOC).

Now that we know how important the MFT is, let's parse and analyze MFT to see interesting results. There are many good tools for this purpose like (MFTECmd, MFTExplorer by EZTools), analyzeMFT, MFTBrowser etc. We will be using both MFTExplorer and MFTECmd during section. Both tools were created by the same team, but we prefer the MFTECmd because its faster than the MFTExplorer and it produces quick results regardless of how big the MFT size is. The MFTExplorer on the other hand has a limitation that it’s not optimized for big MFT files. It's great for smaller MFTs. We will first showcase MFT data using MFTExplorer so you can see what kind of value MFT provides during the analysis and then we will discuss MFTECmd.


`Note`: In the section lab questions, it's recommended to use MFTECmd as it produces faster results whereas MFTExplorer may take at least 30 minutes or more and is not stable relatively.


We are going to Analyze the MFT of a Windows system to find information about a malicious tool which runs on the system. We acquired the MFT and placed it under a folder called “Acquisition”.


![](images/module-424-020.png)


Now lets run MFTExplorer


![](images/module-424-019.png)


Go to file -> Load MFT and then select the MFT file to analyze.


![](images/module-424-018.png)


It takes for a few minutes for the tool to deliver us the results so we’ll have to wait until the results are generated. We can see the MFT explorer conveniently recreated the FileSystem hierarchy upon the processing is complete.


![](images/module-424-017.png)


Let's navigate to our “LetsDefend” user directory.


![](images/module-424-016.png)


We will check the downloads directory to see if user has downloaded any malicious file.


![](images/module-424-015.png)


As we can see in the image below, malicious file names are displayed along with their associated timestamps that shows when they were downloaded on disk, when they were modified, and when they were accessed/executed, etc.


![](images/module-424-014.png)


Let’s see MFTExplorer.zip file too. When we click on the file name, we can see its associated data in ascii and hex formats. We can spot the ZoneID stream in hex, which indicates the URL from that the file was downloaded from.


![](images/module-424-013.png)


Let's explore further into the MFT Resident files. We see there's a note in the user’s desktop.


![](images/module-424-012.png)


Let’s click on the name of the file to see if we can get the contents of this file as this is an MFT Resident file.


![](images/module-424-011.png)


We can see the contents of the file in hex data. The message.txt file says “Hello LetsDefend”.

Now let’s discuss how to parse and analyze MFT using MFTECmd. The tool will parse MFT and give the results in a CSV file which we can then analyze in TimelineExplorer.


![](images/module-424-010.png)


`Command`: MFTECmd.exe -f “Path of acquired MFT" --csv “Path where to save results”.


![](images/module-424-009.png)


As the results gets ready quickly, we can now analyze the results in TimelineExplorer.


![](images/module-424-008.png)


Here, we can see the paths of the files, file names extensions, etc. If we scroll to the right, we have a field called “Zone ID Contents” which will show us the download URLs of the files with this attribute set. We also have all the timestamps.


![](images/module-424-007.png)


`Note`: For lab questions below, you are recommended to use MFTECmd to answer the questions as GUI version may not be stable and will take hours to analyze.


# USN Journal
---

The Update Sequence Number (USN) Journal, or Change Journal,[1] is a feature of the Windows NT file system (NTFS) which maintains a record of changes made to the volume. (

Source:

https://en.wikipedia.org/wiki/USN_Journal

)

What makes USN journal a great source of data for forensics investigation is the granularity it provides. It basically keeps track of all the operations (like rename, unarchive, deletion, creation, move etc.) that occur to files on the file system. For example, when we rename a file, this change of record is recorded or journaled in the USN journal. This allows us to see the original file name and the renamed file name and also timestamps to when a specific change was made to a file.

USN journal comes handy in many cases, for example it helps investigators uncover a data exfiltration which they didn't know before. If we see few files being moved/copied to a new folder and then those files are archived or zipped which means a new zip file will be created, followed by deletion of files from their original location, this all may indicate that an attacker has performed data extortion and is about to perform data exfiltration.

Let's start by analyzing the USN journal and see how it looks. Let's suppose an attacker downloaded sharphound and renamed it to blend in the environment and not to raise any suspicions. We can find all this from the USN journal.

The USN journal is a file in Windows environment that is named as “$J”. It can be analyzed with MFTECmd tool which we mentioned in the previous section.


![](images/module-424-028.png)


`Command:`MFTECmd.exe -f "Path to acquired $J file" --csv "Path to where save the analysis csv file".

Now, let's open up the csv file in timeline explorer to see the results.


![](images/module-424-027.png)


Here’s how the results look like. Let's break the output a bit to understand the important fields.


`Update Timestamp:` Shows the time in UTC when the change is occurred.


`Name:` Name of the file/object


`Update Reasons:` The reason for the change was recorded.


Now, let's hunt for evil in this file. We see the first references to the tool sharphound. This gives us the timestamp too which will help us create a timeline and narrow down the incident timeframe for more effective analysis.


![](images/module-424-026.png)


Now, let's continue to scroll above to see more results. As the USN journal is a system wide file the results will be very busy and there will be lots of noise in there.


![](images/module-424-025.png)


![](images/module-424-024.png)


And now, we see that there were many files and a directory written on the disk because the threat actor unzipped the sharphound zip file.

Moving on a bit more, we see that the attacker renamed the sharphound directory to “Legit Files”.


![](images/module-424-023.png)


We know these are directories because of the file attribute value is “Directory”.

Another interesting thing we see is the evidence that the original sharphound zip file was deleted. We see that sharphound zip file was renamed to $Rxxxxxx.zip and few new files were also created with name $Ixxxxx.zip.


![](images/module-424-022.png)


The $I and $R files are other artifacts that we will discuss in part 2 of the Windows Forensics module. However, just know that this is yet another artifact which helps us build context around the incident and now, we can definitely say that the attacker deleted the original zip file.

A little bit further, we also see that Sharphound.exe was renamed to "Legit File.exe", in order to blend in.


![](images/module-424-021.png)


In this section, we have discussed how the USN journal can help us in providing visibility which we don't often have during forensic investigations. We have also learned how to track malicious files and changes attributed to them, utilizing only $J file.


# LNK Files
---

Whenever a user opens any file on their system, a LNK file for that file is created by the Windows OS itself. Shortcut files are also LNK files. Have you installed any software on your computer and see a shortcut on your desktop? That’s an LNK file.

LNK files are important for forensics investigations because they act as evidence of access. We can analyze LNK files to determine when and where a file was executed from. This can help us find more about the incident and allow us to perform investigations more efficiently.

LNK files are located at: "C:\Users\%USERNAME%\AppData\Roaming\Microsoft\Windows\Recent" in Windows 10.

LNK files are also important as they may provide attackers a means of initial access, persistence, defense evasion, etc. We will also discuss this case at the end of the section as well as how to detect malicious LNK files.

Let's first discuss how we can analyze LNK files on the system. We will use LECmd which is another tool that Eric Zimmerman developed (https://ericzimmerman.github.io/#!index.md).


![](images/module-424-033.png)


`Command:` LECmd.exe -d "Path to the LNK files" --csv "Path where to save analysis csv"


Here, we ran LECmd against my live system instead of acquiring LNK file. The commands remain the same. Now let's analyze the csv file to see what data we have.


![](images/module-424-032.png)


We have evidence and timestamps of different files and folders which we can use as a proof either in court or during corporate incidents that a certain file was accessed on a system and when was it accessed.

We can also see the Local path of the item in question.


![](images/module-424-031.png)


Using LNK files, timestamps and paths, we can correlate the activity with other artifacts like MFT or USN journal to find more important information.

Now let's discuss how LNK files can be weaponized by attackers and how we can analyze the malicious LNKs in order to strengthen our defenses. We will discuss a case of persistence in our example where a threat actor uses LNK files for persistence.


`Scenario:` A threat actor has established persistence on a system. A security analyst responsible for analysis of system couldn't find the persistence mechanism and asked for your assistance. You suspect that LNK files are being used for persistence. You collect all LNK files from the system and narrow them down to 1 of them.


We can analyze the malicious LNK files with LECmd as we mentioned, we can do that manually as well.


![](images/module-424-030.png)


Here we see a Microsoft Edge shortcut. If we double click on it instead of opening the browser, this will execute the attacker’s persistence backdoor. If we right click and go to properties, we can see a field called “target”.


![](images/module-424-029.png)


We should see the path of Microsoft Edge executable in a legitimate Microsoft Edge shortcut, but here, we see a file called C2 in desktop. So, the shortcut has icon and name looks like Microsoft Edge but it’s running some a totally different file. That means the attacker is using this as a persistence method not to lose his connection. LNK files can also be used for initial access purposes and LNK files are often sent through phishing emails.


# Prefetch Files for Forensics
---

Prefetch is a Windows feature which stores information about programs that were previously ran on the system. The purpose of prefetch in Windows is to improve the performance and launch time of applications. But like many other Windows features, this feature also acts as an important artifact for security investigations.

Prefetch files store information about the programs such as how many times they were executed, and timestamps of the last 8 executions of a file. This makes the artifact important because we can create a timeline and understand when the malicious program was executed in the last few days. Prefetch files also store information about the files and objects accessed by the program. This is invaluable as it allows us to see which program interacted with which files. For example, if a threat actor ran a powershell script with powershell, we will find the reference and path of the powershell script from the powershell.exe prefetch file.

We can get important information li program names and timestamps as they can help us build context around the incident and uncover any malwares as well as anti forensics tools being ran. It provides a pivot point in investigations as we can pivot or turn our focus to other artifacts based on the information gained from prefetch.

We will use PEcmd tool that Eric Zimmerman developed.


![](images/module-424-041.png)


![](images/module-424-040.png)


`Command`: PECmd.exe -d "C:\Windows\Prefetch" --csv "Path where to store data"

`Note`: In “-d” switch we have to provide a path where prefetch files to be analyzed are stored. In this case we are analyzing prefetch from a live system but if you have acquired prefetch file, we will input that path.


Let's open the prefetch files result.


![](images/module-424-039.png)


There’s a lot of columns and rows containing valuable information. We ran mimikatz in MFT section, let's look for those results.


![](images/module-424-038.png)


We can see important information such as the run count, timestamps for the last and previous runs.


![](images/module-424-037.png)


We see that only Last Run and a run before that have a timestamp, third last run timestamp is empty. This is because the executable was run twice so there are only 2 timestamps.

Last but not least, we can find directories and the files opened by the mimikatz.


![](images/module-424-036.png)


We can also see important information such as the Downloads directory, which was the original path of the file as well as the files accessed by the program.These information will be found in the last column of the csv.


![](images/module-424-035.png)


Double click on it and we will get to read the contents.


![](images/module-424-034.png)


We see the path of the binary and the DLLs it accessed. This is very useful in understanding advanced malware behavior in endpoints and what kind of DLLs and files it interacts with. Often times malware drops other binaries and DLLs on the endpoint to perform some function and then delete it afterwards. Prefetch can be an excellent source of information in uncovering these artifacts and help analysts respond to incidents more quickly before it cause any more damage.


# Windows Notification DB
---

Windows notifications were first introduced on Windows 8 and continued with Windows 11. The feature provides real-time notifications of a variety of events such as email alerts, applications’ updates, security alerts, reminders, and other application specific notifications. Windows notifications are usually displayed at the bottom right side of the screen and can be viewed when clicked on the “Date and Time” icon on Windows 11 Operating Systems.

Notifications on Windows can hold useful data. Through these notifications, we can retrieve valuable details such as the text or content of the notification that was displayed to the user, the date and time when the notification was received, notification expiration date, and other details. This feature enables investigators to track and recover events on the user device even if the source has been deleted.

This can be a very good artifact especially in cases of insider threats which is an arising problem in today’s landscape. Let's start discussing and exploring this artifact. This is a database (db) file and can be analyzed by any database viewer tools easily. It is located at the following path:

- C:\Users\%USER%\AppData\Local\Microsoft\Windows\Notifications\wpndatabase.db


This artifact can come in handy as it can store various type of data like text messages which can include sensitive information. If a user was using WhatsApp application on the system and someone sent them a message, it would be stored in this db if notifications are not turned off. Typically retrieving a WhatsApp message is nearly impossible but this way, we can get the contents of any kind of application.

We will use DB Browser for SQLite to analyze this database. You can download this free software at https://sqlitebrowser.org/dl/

Let's open the database.


![](images/module-424-048.png)


Then, go to Browse Data.


![](images/module-424-047.png)


Then, select the table dropdown and select notification table as the data we are interested in will be found here.


![](images/module-424-046.png)


This is what it looks like:


![](images/module-424-045.png)


We can analyze all of them if we want to but since this is a lab machine most of these entries are Windows default notification entries. For this example, we created an alarm with a custom message. When that alarm goes out, it showed up in our notification tray and so it got stored in this database.


![](images/module-424-044.png)


![](images/module-424-043.png)


We can see that alarm was set for 1:33 AM and the alarm text was “Good morning from Letsdefend”.

This way we can find any data in this database if there were any notifications for it. If you perform this analysis on your main host, you will definitely find some goodies from apps you use regularly.

We can also get the timestamp of the notification.


![](images/module-424-042.png)


We are interested in the “Arrival Time” field. The time is in Windows filetime format and we need to convert it into UTC. We can go to any Windows filetime to UTC/GMT converter online, like this one: https://www.epochconverter.com/ldap. Lets take the first value and convert it.


# Windows Forensics
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/windows-forensics"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


