<!-- htb-academy-module: 451 -->

# Introduction to Remote Access Techniques
---

In this section, we are going to discuss different techniques attackers leverage to remotely access compromised systems. In recent years remotely accessing digital systems has become a necessity due to its flexible and ease of use nature. Organizations worldwide have remote working employees, who need to access systems from ease of their home. This has made remote access a legitimate use case, which attackers love. Due to its adoption on such a wide scale, attackers use this as this help them blend with legitimate uses.

These techniques can be used for initial access, persistence or a form of lateral movement, that’s why its critical to understand and detect such techniques to secure your environment.

We will discuss few protocols used for remote access, like RDP and SSH, some remote management tools like anydesk and TeamViewer, C2 payloads and stagers, and psexec being used in internal network. We will talk about how adversaries utilize these techniques and we will also discuss with hands-on practical labs how to detect and analyze artifacts left behind these techniques.


# Hunting for SSH Remote Access
---

SSH is an encrypted network protocol that facilitates remote management of systems that are usually Unix-like. It’s best known for its association with the OpenSSH project and the ssh command that administrators use for text-based administration similar to Telnet. The OpenSSH project also contains scp (Secure Copy) to replace an older unencrypted copy utility and sftp to replace older unencrypted uses of ftp.

SSH is versatile as a network protocol and can encapsulate other protocols to help secure them with encryption. It’s a de facto standard of modern administration of Unix-like systems.

When using SSH, administrators usually start out using the SSH command with a username and password combination. The usernames and passwords are the same ones used for logging on to a system at the keyboard, and it quickly becomes problematic when the SSH daemon’s port (22) is exposed on a network. Especially on the internet, attackers attempt to brute force access to systems via SSH. If administrators have chosen a non-complex password for well-known user accounts, brute-force attacks will likely succeed. Unfortunately to this day, lazy sysadmins sometimes forget critical ssh servers open to the internet, and oftentimes attackers get access by brute force attempts.

In this section, we will go through a scenario where attackers bruteforce ssh service, get access to the server, and successfully login. We will then discuss how to detect these bruteforce attempts, how to detect when and from what IP attacker logged on the server.

Let's start a bruteforce attack on an SSH server


![](images/module-451-002.png)


We used a tool called Hydra to bruteforce the server. As we can see that since there was a correct password in the password list, the attacker was successful.

Now this bruteforce attempt also had some wrong tries, so we will find evidence of this in our logs on syslog. In real life, brute force attempts maybe even more loud like thousands of requests per minute , OR can be stealthy like 1 try every minute.

Now let's first analyze these bruteforce attempts. We are interested in auth logs. These are located in

- /var/log/auth.log


![](images/module-451-001.png)


Here we can see that there are multiple attempts from the ip “3.110.136.25 '' and most of these have failed.

We also obtain crucial information from a forensics standpoint like

- Timestamps

- Username

- Origin IP


Since the auth log would be noisy in a production environment since it is actively used, we can use the following command to only get failed attempts to uncover any brute force evidence.

```txt
cat /var/log/auth.log | grep "Failed password"
```


![](images/module-451-005.png)


Another crucial thing we must observe is the connection closed logs. These occur usually due to usage of automated tools like we used hydra. These tools go through the authentication process quickly.

As we can see there's a connection closed entry for each failed password entry


![](images/module-451-004.png)


Now let's discuss how to know whether an attacker got access to the system or not.


![](images/module-451-003.png)


In the same auth log, we find these entries immediately after the failed attempts entries. This indicates that the attacker indeed got successful in their bruteforce attempts.

To get entries with only successful SSH remote access, we can use the following command.

```txt
cat /var/log/auth.log | grep "Accepted password"
```

Now let's discuss another important log file which is often overlooked by investigators and SOC analysts. We are talking about wtmp log files. It is a file containing a history of all logins and logouts. Its located at

- /var/log/wtmp

This can be an important source as this log can give us a timeline in chronological order of when a user logged in remotely and the session initiated.

This file cannot be read directly by the “Cat” command. There’s a built-in utility in Linux called utmpdump which can be used to read this log file.


![](images/module-451-006.png)


As we can see , it shows what kind of event happened like reboot,shutdown or login. We also get timestamps . This can come really handy in knowing what the attacker was doing and when and from where. Keep in mind that this log keeps tracks of login sessions when those sessions are closed and reboots. It doesn't keep records of bruteforce attempts. This artifact is excellent for situational awareness and creating incident timelines.


# Hunting C2 Beacons
---

In this section, we will be discussing how to hunt C2 beacons. Command-and-control (C&C or C2) beaconing is a type of malicious communication between a C2 server and malware on an infected host. The malicious file or program conducting this communication is referred to as C2 beacon.

Let's think of a scenario. A user clicks on a phishing email which contains a malicious doc file. Upon opening of that document file, the malicious document downloads an exe file from the attacker-controlled server, and executes it. That exe file will then give remote access to the infected machine to the attacker. This exe file would be referred to as C2 beacon. C2 beacons are reverse shells but with more capabilities. There are many available C2 frameworks used by red teamers and attackers like Metasploit, Empire, Cobalt Strike, etc. Beacon is just like a reverse shell but a simple reverse shell gives the attacker only a command execution shell. C2 beacons have functions like modules for different stages of the cyber kill chain.

Lets get into practical stuff. Lets create a C2 beacon using msfvenom.


![](images/module-451-020.png)


This will create an exe file called notepad.exe which when executed on any victim computer, will give remote access on this kali machine.

Now the attacker have their C2 beacon listener ready for connections


![](images/module-451-019.png)


Lets run this exe on victim's computer


![](images/module-451-018.png)


Attacker catches C2 beacon connection


![](images/module-451-017.png)


Now attackers can execute remote commands, load malicious tools like mimikatz, run keyloggers, perform lateral movement all from this c2 connection


![](images/module-451-016.png)


Now let's talk about Detection opportunities. There are multiple sources like network firewall logs, IDS/IPS logs, endpoint artifacts like MFT, Prefetch, etc. Due to the nature of C2 beacons, its difficult to know which connection is malicious and which is not because in real life environments, there are thousands of network requests and connections going on at a time. Advanced C2 beacons are getting better and better at evading defense mechanisms.

There are tools like Rita, Zeek, AC Hunter which all are excellent for detecting malicious C2 Beacons. These tools deserve a whole other module dedicated to them as methods are extensive and cannot be covered in a single section.

So in our section, we will focus on the log side of things and will learn how to detect C2 beacons from Sysmon logs.

We will assume a scenario before going on our analysis process. We received an alert about a known malicious IP being communicated from our network. This IP is “172.17.79.133”. We will analyze the Sysmon logs from the computer which is making connections to the malicious IP.

Filter the Sysmon log with Event ID 3, which is event id for network connection details.


![](images/module-451-015.png)


![](images/module-451-014.png)


Now we see few events


![](images/module-451-013.png)


The first event catches our eye because it lists the destination IP as the malicious one.


![](images/module-451-012.png)


In real life, it can be an IP or even a Domain name. It all depends upon whether the IP or domain is known as a malicious one or entirely new. If it's not in threat intelligence feeds, then they would usually bypass defenses as we would not know whether this was malicious or legit. But there are techniques and ways to detect those too, but are out of scope for this section.

Now we know that the malicious IP is indeed communication to this system. We can see the binary name and path which makes this connection.


![](images/module-451-011.png)


Now think of it, what is notepad.exe doing on the desktop? The default path of notepad legit binary is in systemroot. Now as an analyst I have a suspicious file which I suspect to be a c2 beacon. Let's take a hash of this file and validate whether its original notepad or not


![](images/module-451-010.png)


We can see that the hashes do not match. Now we can say that this machine was infected and started the proper DFIR process.

Now we know the beacon name, we are interested in when this was created and how it landed on the system.

Lets analyze event id 11 of Sysmon to see created file history.


![](images/module-451-009.png)


As we can see there are quite a lot of events. Thankfully we know the beacon name from previous analysis, lets search on keyword basis.

We find the relevant event. From this its apparent that the file was downloaded at 11:22:13 UTC using Microsoft edge.


![](images/module-451-008.png)


Next we are interested in when this was executed on the system. We can filter for event ID 1 and look for the exe


![](images/module-451-007.png)


We can get the process id, hash of the file, the time when it was executed, and so on. This all helps give investigators more context around an incident or security event.


# Hunting for AnyDesk
---

AnyDesk is a legitimate software tool that allows people to remotely view and control computers and mobile devices. For example, if an employee at a large company has a technical issue, someone on the IT team can use AnyDesk to “take over” the device and diagnose the problem

That being said, attackers love using legitimate tools because it allows them to :

- Blend in the environment

- Evade defense mechanisms

- Ease of use

So when there's an easy-to-use tool like AnyDesk, teamviewer etc. and they have a chance to use them in their campaign, why will they skip it!!! This is why we will discuss how to analyze anydesk logs on an endpoint.

Let’s start by making a connection to an endpoint using AnyDesk. Assume that the attacker had shell access on the system, then they installed AnyDesk on the computer and added a user and password so then they can access the computer via AnyDesk anytime from anywhere. Now AnyDesk will provide them with GUI access which makes things easier for attackers.

On the victim side, attackers can install AnyDesk directly from the prompt. Here for the demo i setup AnyDesk via GUI for ease of visualization.


![](images/module-451-028.png)


Here we can see this is the address of this AnyDesk instance. Now attackers can connect to this instance from their controlled server.

On the attacker side, we see that attacker put in the victim's AnyDesk address


![](images/module-451-027.png)


![](images/module-451-026.png)


Now the attacker has GUI access to the victim server. Attackers can send chats, transfer files to and from the server. This capability is really powerful especially if the use of AnyDesk tool is a legitimate use case in that environment.

For example, there is a browse file functionality in AnyDesk


![](images/module-451-025.png)


This allows to view all files in explorer like GUI and we can easily drag and drop files to upload or download files between the attacker (Local device) and the victim (remote device)

Lets say attackers want to exfiltrate a file from the victim machine.


![](images/module-451-024.png)


They can click the download button and the selected file gets downloaded. Similarly files can be uploaded on the victim machine too. Threat actors can use this to upload their tools to carry out their operations.

Now let's start discussing how to detect these activities. AnyDesk logs location depends upon whether it is installed or not. AnyDesk can be used either by installing it or can be also used as a standalone binary. If attackers want to use AnyDesk for persistence, they install it so it automatically reboots when pc gets on, if they have a one time use then binary is used.


When installed : C:\ProgramData\AnyDesk

Standalone mode : C:\Users\Username\Appdata\Roaming\AnyDesk

We will be discussing the standalone mode. Following are few log files of AnyDesk


![](images/module-451-023.png)


The most juicy stuff is in ad.trace file. Let's mention few things to lookout for in this file

- Look for the keyword “Logged in from”. This entry contains the IP Address of the source computer from which the connection is originating from.

- We can see the timestamp for each entry. This contains the date and time in UTC

- Look for keyword “app.prepare_task” which indicates that a file is about to be downloaded from the victim remote system

- The keyword “app.local_file_transfer” indicates whether the transfer was successful or not

- Look for the keyword “Clipboard” which may indicate usage of clipboard. Analysts can then analyze the clipboard artifacts on endpoint to uncover what stuff was being copied by the threat actor


Now lets see logs in action


![](images/module-451-022.png)


This is the IP address of the attacker machine, and the time when this connection was made. This is really helpful as now as an analyst we have an IOC to hunt for and also a timestamp which makes things easier and helps us create a timeline.

We can also see the evidence of file transfers. AnyDesk does not log the file names of transferred files but records the directory from where the transfer began.


![](images/module-451-021.png)


Here we can see the full path but without the file name, and below that entry we see the status of that transfer whether it was successful or not. Since there’s no file name logged, what we can do is analyze other Windows artifacts related evidence of access/modification like MFT, USNJournal etc around the time logged in the entry in AnyDesk log. This would help us determine which file was transferred.


# Hunting for TeamViewer
---

TeamViewer is a remote access and remote control computer software, allowing maintenance of computers and other devices. Its use cases are just like that of AnyDesk. You can say they both are market competitors offering a similar kind of service. Threat actors love to use this too like anydesk. So instead of discussing the use cases again let's directly jump into the usage of the tool.

Similar to AnyDesk, TeamViewer clients have a unique session number.


![](images/module-451-041.png)


Let's assume that from the attacker machine we want to connect to the victim machine.


![](images/module-451-040.png)


Now we can access the victim machine from the attacker machine.


![](images/module-451-039.png)


TeamViewer also offers features like file transfers. Let's explore that.


![](images/module-451-038.png)


It's something similar to anydesk GUI. Now I simply drag and drop the file from the victim to my attacker server


![](images/module-451-037.png)


This can be verified now because the exfiltrated file shows up in our local computer


![](images/module-451-036.png)


Now let's discuss detection opportunities.

Teamviewer log locations are as follows

- C:\Program Files\TeamViewer\TeamViewer15_Logfile.log

- C:\Users\Username\%appdata%\Roaming\TeamViewer\Connections.txt

- C:\Program Files\TeamViewer\Connections_Incoming.txt


![](images/module-451-035.png)


![](images/module-451-034.png)


TeamViewer15_Logfile contains a wealth of verbose information like IP Addresses of remote machines and full paths of transferred files. Look for the following keywords:

- Punch received: This entry contains the IP address

- Upload from: This contains the file path of the downloaded file

- Download from: This contains the file path of the uploaded file

Let's explore this.


![](images/module-451-033.png)


We can see that we get the IP Address being used by the threat actor. We also get a timestamp here but it's important to note that this one is not in UTC but rather logged same as the local configured timezone


![](images/module-451-032.png)


Now let's see evidence of data exfiltration.


![](images/module-451-031.png)


Connection_incoming.txt and connection.txt stores a record entry of the incoming or outgoing session requests. TIt can be used to know when a connection was made to the victim machine. It stores the time in UTC format. It also stores when a session started and when it ended. These both need to be analyzed as it depends whether the threat actor created the session from their attacker server and joined from the victim, OR created the session at victim and joined from the attacker server. They both are the same things just vice versa.

Now let's start discussing these logs.


![](images/module-451-030.png)


As we can see they almost have identical information, except the timestamps. This is because these respectively contain to and from victim machine connections. If i create a session from the victim and join from the attacker then connection_incoming log from the victim machine would get populated. Similarly, the same info would be logged in the attacker server but in connection.txt log at the attacker side.

Since we are analyzing victim logs, we will focus on connections.txt log.


![](images/module-451-029.png)


We can see when the session started and when it ended. These are in UTC. Remember in previous discussed log where we found ip of the attacker, that timestamp when converted to utc matches with this one.


# Hunting for RDP Access
---

Remote Desktop Protocol is a proprietary protocol developed by Microsoft Corporation which provides a user with a graphical interface to connect to another computer over a network connection. The user employs RDP client software for this purpose, while the other computer must run RDP server software.

RDP is widely used in corporate environments as well as individuals. It's widely used because it’s a Windows feature by default and don't require any extra license. The use of RDP significantly increased after the COVID-19 pandemic due to work from home business model.

RDP is the favorite of threat actors, as it's a legitimate used utility, attackers literally don't need to do anything malicious. They can simply login to rdp using the credentials. It’s very common for attackers to get credentials from dark web leaks, and use it as initial access. This action leads to further malicious actions which cause organizations millions of dollars every year.

We will discuss what logs and evidence is left behind after a RDP session. We will also discuss a few methodologies and indications when usage of RDP can be considered as malicious instead of legitimate.

We will start by discussing the RDP event logs. Let’s first discuss Successful RDP logon.

Successful RDP logons are stored in Security logs with event ID “4624” but with logon type 10. But Windows also stores RDP logs under “Applications and Services Logs'' in an Application Log named “TerminalServices-RemoteConnectionManager”. This makes it easy to analyze RDP logs because there's a lot of unnecessary noise in Security Logs.We will be discussing these logs in the section.


![](images/module-451-050.png)


![](images/module-451-049.png)


Event ID 1149 can be used to find successful RDP connections in these event log. Lets filter this log with this event ID.


![](images/module-451-048.png)


If we see the latest event, we can see the attacker IP and the username which was used to log in


![](images/module-451-047.png)


This is an indication of successful login using RDP.

We can also analyze the firewall or some other network logs we have at hand and correlate with the above event id. This would be enough evidence about remote access using RDP.

Lets analyze Windows firewall log. Its located at

- C:\Windows\System32\LogFiles\Firewall\pfirewall.log


![](images/module-451-046.png)


We can look for the RDP port number to see any interactions with this port. If we have a suspect IP Address we can look for that too.


![](images/module-451-045.png)


Here we have timestamp in UTC, action of firewall which is allowed in this case, and the source and destination port.

Now let's talk about unsuccessful attempts. We will talk about a bruteforce attempt on the RDP port which will generate unsuccessful logs.

In “TerminalServices-RemoteConnectionManager” events there isn’t an Event ID for failed authentication. An Event ID 261 tells us that RDP port received a TCP connection. We can still deduce a failed authentication attempt by observing whether there are any successful RDP authentication events after the 261 Event ID events in a short period of time. When someone tries to connect to RDP, the computer receives a 261 Event ID event and if successfully authenticated then we see event ID 1149 which have already been discussed. However, if there's no successful authentication event, we can assume that the authentication failed. This methodology is not always 100% accurate as receiving a TCP connection does not always mean that the user is trying to authenticate. For example, if someone is performing a port scan on an RDP port, An event with event ID 261 will be recorded but there was no authentication attempt.

Assume the attacker is brute forcing the RDP machine.


![](images/module-451-044.png)


![](images/module-451-043.png)


Upon viewing event ID 261 we can see a lot of these events in a very short span of time. This is usually an indication of brute force attempts. If we see an event ID 1149 immediately after lots of 261 events, there’s a strong chance that maybe it was a brute force attempt. See the emphasis on MAYBE, because event ID 261 doesn't necessarily mean a failed attempt


![](images/module-451-042.png)


Here we can see a lot of event id 261 requests and then immediately after we spot an 1149 event. We also note there's 1 second difference between each event.

An event ID 261 does not contain much information, it just tells that a TCP connection was requested on this port


# Hunting the Remote Access Techniques
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/hunting-the-remote-access-techniques"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


