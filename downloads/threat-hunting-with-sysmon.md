<!-- htb-academy-module: 494 -->

# Deploying Sysmon
---

System Monitor (Sysmon) is a Windows system service and device driver that, once installed on a system, remains resident across system reboots to monitor and log system activity to the Windows event log. Sysmon is very verbose and performs excellent visibility on an endpoint. It provides visibility in process executions, file system activities, network level events, Windows registry events and other Windows specific processes like named pipes. This makes sysmon a good data source during incidents because if sysmon was configured correctly, we can get the most of the incident events from this source.

Deploying Sysmon is straight forward. We will download the package from Microsoft website, then download a very good config file for sysmon. Sysmon requires a config file so it knows how and what to monitor on the system. We can create our own sysmon config too, but there are very well known configs that are specifically tailored for security incidents and mapped to Mitre techniques as well.

Sysmon can be downloaded from here:

`Sysmon` : https://docs.microsoft.com/en-us/sysinternals/downloads/sysmon

We will be using olaf hartongs sysmon config:

`Sysmon Config` : https://github.com/olafhartong/sysmon-modular

Other well known sysmon config includes SwiftOnSecurity config.

Lets deploy sysmon.

1- First download the sysmon from official website. Then unzip the archive and open powershell as admin and navigate to the sysmon directory. We recommend unzipping the sysmon files under “C:\Windows\”, so the sysmon path becomes “C:\Windows\sysmon”.


![](images/module-494-001.png)


2- Download the sysmon config. Either do it manually by visiting github or we can also use powershell to directly download it. You can use the following command to do it:

```powershell
PS C:\> Invoke-WebRequest -Uri https://raw.githubusercontent.com/olafhartong/sysmon-modular/master/sysmonconfig.xml -OutFile C:\Windows\\Sysmon\config.xml
```


![](images/module-494-002.png)


3- Then run the following command to register sysmon as a service:

```txt
Sysmon64.exe -accepteula -i config.xml
```


![](images/module-494-003.png)


4- Verify that service is running on the system. We can do it using the Get-Service powershell cmdlet:

```powershell
PS C:\> Get-Service -name Sysmon64
```


![](images/module-494-004.png)


This part of the training explains how to deploy sysmon. The next part of the training covers `Hunting Malwares with Process Execution`.


# Hunting Malwares with Process Execution
---

Sysmon Event ID 1 denotes process execution. Whenever a new process is spawned in memory, an event with id 1 is logged in Sysmon. This event is very crucial for security incidents as getting visibility on which programs or malware ran in memory provides more context important for analysis.

Sysmon will not only show what processes are being run, it will also show when they are ended, as well as a lot of information about the executable or binary itself. It also provides hashes for all of the binaries that are run on the system and lists if they are signed or not, making it easy to see if malicious code is attempting to mimic legitimate programs such as PowerShell or other built-in Microsoft tools. It also shows the timestamps in UTC , so forensics analysts can make a timeline when a process was spawned.

For example if a malware or a ransomware was executed on an endpoint, Event ID 1 will log all the details of that malicious process. These details will make the forensics analysis easy and provide rich context and data easier to correlate with.

Let's discuss this with an example.

Suppose mimikatz was used on an endpoint.


![](images/module-494-010.png)


We can see how much details are logged about the process. Of course in this example we can clearly see that the tool ran is called mimikatz, but soon we will discuss other use cases using the same tool. In the above example we can see some important fields which provides value during analysis phase:

- `Mitre Technique ID`

- `Process ID` (This can be used as an IOC and correlated with memory analysis.)

- `File metadata` (This can be used in cases where file is renamed or tampered with but metadata remains intact.)

- `CommandLine` (The most useful field in this event. This provides the full command line including the arguments if any.)

- `Hashes` (The hash of the process executed. This is also useful as using this we can automatically verify using Threat intelligence platforms like virustotal, whether the file is known malicious or not.)

- `Parent process` (This includes parent process id and the file which spawned the malicious process in question. This is also very useful as this provides the context of how a malicious process was executed. In our example we can see that powershell was responsible for spawning mimikatz, which is a big red flag.)


Lets rename the mimikatz file and move it to some other location. Then we will execute it, then discuss how to spot the anomaly.


![](images/module-494-009.png)


Here we can see a file named WinSvc in Windows folder. Threat actors love to setup their tools in legitimate file system locations in order to evade defenses. In our case, the file metadata immediately gives it away that the process spawned is actually mimikatz. Adversaries often make their own custom tools or strip the known default metadata like in our case it shows the companyname,description of tool etc. For a second assume that there's no file metadata or the metadata is also tampered and makes the tool look like a legitimate tool. In such cases we can make use of hashes using threat intelligence vendors. It may be that the same tool is used by different threat actors in various campaigns and its a known malicious tool.


![](images/module-494-008.png)


![](images/module-494-007.png)

https://www.virustotal.com/gui/file/92804faaab2175dc501d73e814663058c78c0a042675a8937266357bcfb96c50


The power of Sysmon Event ID 1 is the commandline visibility of the spawned processes. Commandline will offer visibility, even TTPs of threat actor. Specific threat actors are known to use specific tools with specific arguments. We can use sysmon command line visibility to monitor this behavior, which then makes threat attribution easier. Threat attribution is out of scope for this module, but essentially it is a research where we analyze the techniques/tactics and then attribute the campaign to threat groups based on those analytics.

Anyways, back to our topic. Let's assume a powershell payload was executed on the endpoint which reached back to a command and control channel. If powershell logging is not enabled, how can we know what payload was executed which established the remote access for the attackers.


![](images/module-494-006.png)


Here we can see the full command line. The first thing this event does is make it obvious that something fishy is going on. Secondly, we can now add this to TTPs being used by attackers. We can decode the command get useful information like the variables used, IP address etc. which can then be used to hunt across your environment in case same attacker has breached other systems which remained undetected so far.


![](images/module-494-005.png)


Here we used cyberchef to decode this command, and it gave us important pieces about this incident.

In this part of the training, the Process Execution example via Sysmon is mentioned. In the next part of the training, `Hunting Malicious C2 IPs and Domains` is explained.


# Hunting Malicious C2 IPs and Domains
---

We will discuss 2 event ID in this section: Event ID 3 and 22


---
## Event ID 3: Network connection

Sysmon event ID 3 event logs TCP and UDP connections. Each network event is mapped with a process ID and ProcessGUID (To make correlation easy).

These events can be useful in detecting https://www.blumira.com/glossary/command-and-control/ [command and control](https://www.blumira.com/glossary/command-and-control/) traffic (which may indicate that attackers are sending commands that steal data, spread https://www.blumira.com/glossary/malware/ [malware](https://www.blumira.com/glossary/malware/) , etc.), as well as giving visibility into what applications are accessing certain internet resources.

Lets directly dive in and showcase an event. We selected an event which was recorded when a metasploit payload was executed on an endpoint.


![](images/module-494-013.png)


We can see that this logs the full path of the file, the IP address of the source machine from where connection was made, the destination IP address which will be of the most importance to us in this event. We can develop list of IOCs and malicious IPs for threat hunting and future detection purposes. We get these fields from this configured event ID:

- `Mitre Technique ID`

- `ProcessID` : Process ID of the file responsible for making the connection.

- `Image` : Full path of the file which made the question.

- `User` : User context, responsible for making the question.

- `Source IP` : IP Address of the machine making the connection. For example if we receive a connection from malicious IP address, then source IP address will be the malicious one as we are on the receiving side.

- `Destination IP` : IP Address of the machine receiving the connection. In C2 cases and reverse shell cases, this field will be of the malicious IP address.

- `Port` : Determining the source or destination port is important because we may get an idea what kind of service/program/framework we are dealing with. In our example we see the port 4444 which is a known metasploit port and definitely a thing to lookout for.

We can pivot from this information to further proceed with our investigation. For example we would be now interested in the file which made this suspicious connection. Why is notepad(a second copy of the file because of the ending “1” in naming convention) making a suspicious question, that too from uncommon path. Let’s filter for the event ID 1 to showcase how we would react in real incident scenario.


![](images/module-494-012.png)


We can see the verbose information which we already had discussed in section 2. We would acquire this file for malware analysis and reverse engineering and also check for hash in Threat intelligence vendors like virustotal.


---
## Event ID 22: DNSEvent (DNS queries)

Now let's discuss Event ID 22 which is used for events related to DNS. This event is generated when a process executes a DNS query, whether the result is successful or fails. There are several benefits to logging DNS traffic, such as finding malicious remote access tools, security misconfigurations and command and control traffic.


![](images/module-494-011.png)


Here we see an event which is an interesting one. IT shows the DNS query, and the file full path which was responsible for the connection. In our case we visited the site via microsoft edge hence the “msedge.exe”.

Real malware often time uses DNS to communicate to C2 server, DNS is also used in DNS tunneling technique which is a data exfiltration technique using DNS queries to blend in. If we see a lot of abnormal requests to a domain and its randomized subdomains, then its definitely a sign of DNS tunneling.

In this event we get information regarding:

- `DNS Query` : This displays the full DNS query made by the application.

- `Image` : The full path of the file responsible for making the DNS connection.

- `User` : The user context under which that DNS query was made. This helps in user attribution.

In this section we discussed Network connections, specifically TCP/UDP and DNS query. We discussed how these can be utilized for detection or threat hunting purposes and how we should maximize these data sources to aid us during incidents.

From next sections we will expand upon the same scenario as we discussed above, which includes the malicious C2 stager acting as notepad.


# Hunting File System Changes
---

We will discuss 2 event ID in this section : 11, 15


---
## Event ID 11 : File create

Event ID 11 records File creation events. File create operations are logged when a file is created or overwritten. This event is useful for monitoring autostart locations, like the startup folder, as well as temporary and download directories, which are common places malware drops during initial infection.

We can also utilize this event ID to monitor odd named files, files in uncommon locations etc. For example if we see files being created by an odd named file we can also use this event ID to correlate the relation between those files and create a timeline.

Let's start by directly diving in.


![](images/module-494-018.png)


This event was logged when our C2 stager “notepad(1).exe” was created on the disk. Interesting thing about it is that we get to see the program or file which was responsible for creating this file. We can see that in our case the malicious C2 payload was downloaded from microsoft edge browser. We also get UTC timestamps in this event, just like all of the sysmon events. This helps us create a timeline of the incident.

The event fields we get to see in this event are:

- `Image` : The full path of the file which was responsible for creating the file for which the event was generated.

- `TargetFilename` : Full path of the file which was created and creation was logged.

One interesting thing to note is that after the file extension we see “Zone.Identifier” keyword. This is an Alternate Data Stream. This also indicates that this file was most probably downloaded using the browser. We will expand upon the Alternate Data Stream in next event.


---
## Event ID 15 : FileCreateStreamHash

This event logs when a named file stream is created, and it generates events that log the hash of the contents of the file to which the stream is assigned (the unnamed stream), as well as the contents of the named stream. There are malware variants that drop their executables or configuration settings via browser downloads, and this event is aimed at capturing that based on the browser attaching a Zone.Identifier "mark of the web" stream.

This event records mostly the records of file being downloaded using browsers. Lets dive in and see a practical example.

Before we proceed, there are more than 1 event recorded consecutively for this event ID. The key to identifying them is that they are clustered and all logged at the same timestamp.


![](images/module-494-017.png)


![](images/module-494-016.png)


We can see the file responsible for creating this filestream which is microsoft edge in our case. We again see the Target File name as the full path of the file for which the event is being logged. We also see the hashes. These hashes will be different in all the 3 consecutive events we will be discussing. The correct hashes will be in the event where there is no “Zone identifier” keyword which denotes thats the original file without any additional data streams.We will expand on that in a bit. We also see the Contents which shows ZoneID 3. This means that file was downloaded from internet as internet is zone id 3.

Let's move on to the second follow up event.


![](images/module-494-015.png)


All of the information is exactly same as from the previous event, only the contents section is missing. This event contains the correct hashes as we see only the file name, theres no zone identifier data stream which naturally alters the hash of the file.

Now we move on to the final follow up event of this cluster.


![](images/module-494-014.png)


We see again, all the information is same except an additional verbose content field value which contains the exact URLl from which this file was download. This information is stored in the aforementioned zone.identifer data stream. This event is also critical as we get full URL including the URI/Path of the URL.

The field we see in this event is:

- `Mitre Technique ID`

- `Image` : The full path of the file which was responsible for creating the file for which the event was generated.

- `TargetFilename` : Full path of the file which was created and creation was logged.

- `Hash` : The Hash of that file or the data stream. It's important to look out for the file name whether there is any data stream or not in the event. Because the true correct hash of the file will be in the event where there's no zone identifier data stream.

- `Contents` : This field may be empty, may contain Zone ID information and the full URL from where the monitored file was downloaded.

In this section we discussed how to monitor file system changes and lookout for any malicious indicators.


# Hunting Registry Tampering
---

We will discuss Event ID 12 and 13 which are related to registry operations.


---
## Event ID 12: RegistryEvent (Object create and delete) and Event ID 13 (Setting Registry value):

Registry key and value create and delete operations map to this event ID which can be useful for monitoring for changes to Registry autostart locations, or specific malware registry modifications.

Whenever a key value pair is created or deleted anywhere in registry, that is recorded here. This is very crucial as attackers often tamper and manipulate registry for persistence, defense evasion etc.

Let's dive into an example. We will hunt for a malicious event which was using getsystem module in metasploit. We first see a service being created and then deleted.


![](images/module-494-022.png)


Now to explain how this is a malicious event, let's open up event id 13 event just before this one.


![](images/module-494-021.png)


We can see that the execution of the service is redirected towards a named pipe(More details on this in next section). The above command line argument is suspicious and this is behavior of metasploit. This type of artifacts are create whenever get system is used in metasploit for privilege escalation.

Now for service creation for persistence. We created a service called letsdefend service via metasploit session. Services are used for means of persistence.


![](images/module-494-020.png)


We can see the service name under the Services Registry key. The subkey “ImagePath” holds the value of path of the executable which would be used to execute the service.

The image path looks very suspicious as the path and the name of the executable is fishy.

We would definitely be looking more into such executables as its a higher chance that a malware is residing in her.

If we look into another Event ID 13 event, immediately followed by above event we can see it shows another subkey of the target service.


![](images/module-494-019.png)


We can see here the subkey is “DisplayName” which holds the value for the displaying name of the service. The Display name is also another red flag here as its random characters.

In this part of the training, the RegistryEvent example on Sysmon is mentioned. The next part of the training covers `Hunting Malicious Named Pipes`.


# Hunting Malicious Named Pipes
---

## Event ID 17

This event is generated when a named pipe is created. Malware often uses named pipes for interprocess communication. Its like network sockets, and can be used to send and receive information between hosts and processes.

For example, if one process wants to communicate with another, it can send a message over the network or by using a file, where one process writes the message to that file and the other one reads it. This makes it a valuable target to be abused by malicious actors and tools.

We can use sysmon event ID 17 to monitor for any pipe creations. Pipe creation is a legitimate use case in Windows, as Microsoft and many other 3rd party apps use these regularly. So we need to monitor for any named pipe which are created by programs we would not expect to create pipes. We will also share some known bad names of named pipe like those used in cobalt strike.

Let's start analyzing the logs.


![](images/module-494-026.png)


We see a pipe being created by the same malicious binary we have been using from section 3. We can see the pipe name and the image which was responsible for generating this named pipe. We also get UTC timestamps to help us aid in timeline generation.


![](images/module-494-025.png)


We can see another named pipe immediately after previous discussed event.


![](images/module-494-024.png)


Here, again we see another name pipe. One Pattern to note is that they all are created with milliseconds of difference. As we already discussed that malwares use named pipes to communicate either at host level or memory level.

In previous section we briefly talked about a named pipe and service being created. That's how metasploit escalate its privileges. It executes the code via a service which is communicated via named pipes for evading defensive tools.


![](images/module-494-023.png)


Here we can see that this named pipe was created by the same binary. Now this specific event (for \hnrmmr named pipe)is not much useful without the event ID 12 and 13 events we discussed in previous section.

In this section we discussed about named pipes and how to spot out malicious named pipes and catch any running malware on the system. Now in next section we will provide you a practical case for you to analyze where you will evaluate skills gained throughout the section.


# Practical Analysis Case - Sysmon
---

In this section we are providing you a dataset of sysmon logs. Your goal is to answer all the questions, evaluating your knowledge gained from all the previous sections.


---
## Scenario

LetsDefend Co was recently attacked. One of their IT Admin made a mistake which led to an incident. SOC team reported that all they know so far was that their was a ransomware attempt on the endpoint but the ransomware failed and did not execute, thankfully. Analyze the artifacts and perform root cause analysis so you can find out what happened.


# Threat Hunting with Sysmon
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/threat-hunting-with-sysmon"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


