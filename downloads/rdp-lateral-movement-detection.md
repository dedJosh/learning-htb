<!-- htb-academy-module: 376 -->

# Introduction
---

Remote Desktop Protocol (RDP), originally developed by Microsoft for remote system administration, has become one of the most abused protocols for lateral movement during network intrusions. While RDP provides legitimate graphical remote control of Windows systems, attackers exploit it to expand their access within compromised environments.

Lateral movement refers to techniques attackers use to move a network horizontally after gaining initial access. Unlike vertical movement (penetrating deeper into a single system), lateral movement targets systems at the same trust level to:

- Access valuable data

- Establish persistence

- Evade detection

RDP is prevalent in corporate environments due to its convenience for remote work. It is used to fix system issues and install updates. However, this also makes it a prime target for attackers because:

- It provides full GUI control of remote systems.

- Attackers can operate undetected without physical access.

- Legitimate usage masks malicious activity.


---
## How RDP Works

To understand how attackers exploit RDP for lateral movement, we must first examine the protocol's technical operation. An RDP connection establishes a remote graphical session through these sequential steps:

- `Connection Initiation:`The client machine connects to the target server via TCP port 3389 (RDP's default port).

- `Security Negotiation:`The server and client establish encryption protocols and exchange digital certificates to create a secure channel.

- `Authentication:`The client provides valid credentials (username/password) for server verification.

- `Session Establishment:`After authentication, the server transmits graphical interface data to the client while receiving keyboard and mouse inputs in return.

This process creates a fully interactive session that provides complete GUI control of the remote system - functionality that benefits both administrators and attackers alike.


---
## Why RDP is the Most Abused Remote Access Protocol

Remote Desktop Protocol (RDP) is a common target for attackers because it serves a legitimate and essential role. Employees and system administrators use it regularly for remote access. The key to identifying potential threats lies in establishing a baseline of normal RDP usage.

Consider this example: if employees use RDP to connect to their workstations remotely, their activity typically follows a regular pattern, such as standard business hours from 9 AM to 5 PM. While connections outside this timeframe might not be immediately suspicious, they should still be reviewed. An employee may simply be working late or meeting a critical deadline.

However, if RDP activity occurs at 3 AM on a weekend or public holiday, the context becomes much more suspicious. Attackers often take advantage of non-working hours to avoid detection and reduce the chances of raising alerts.

In addition to unusual timing, other anomalies can signal malicious activity. For example, if a computer in the human resources department attempts to authenticate to a system in the finance department using RDP, that would be highly irregular and should prompt further investigation.

By monitoring these behavioral patterns, organizations can more effectively detect and respond to malicious RDP activity.


---
## Common RDP Lateral Movement Techniques


#### Credential Theft and Reuse

The most common approach to RDP lateral movement involves stealing credentials and using them to authenticate to other systems. Attackers employ multiple methods to harvest credentials:

- `LSASS Memory Extraction:` Tools like Mimikatz recover plaintext passwords from system memory.

- `Keystroke Logging:`Capturing credentials during legitimate authentication.

- `Credential Cache Attacks:` Exploiting Windows' credential storage mechanisms.

A common tactic is Pass-the-Hash (PtH), where attackers use captured NTLM hashes to authenticate to systems without needing to crack the password.

Once credentials are obtained, attackers use standard RDP clients to connect to other systems where the credentials are valid.


#### RDP Session Hijacking

Instead of establishing new connections, attackers may hijack existing RDP sessions. This technique involves the following steps:

- Identifying active RDP sessions on a compromised system

- Elevating privileges to the SYSTEM level

- Taking control of the session token

- Redirecting the session to the attacker's client

This method is particularly stealthy because it does not generate new logon events and can bypass certain monitoring controls. It is difficult to detect and falls outside the scope of this module.


#### Exploiting RDP Vulnerabilities

The RDP protocol has vulnerabilities that have enabled lateral movement without requiring valid credentials. The most infamous example is BlueKeep (CVE-2019-0708), a remote code execution vulnerability that affects older Windows systems. Similarly, vulnerabilities like DejaBlue allow attackers to move between systems by exploiting RDP security flaws.


---
## Real-World Attack Scenario

To understand how attackers use RDP for lateral movement, consider the following scenario:

- An attacker gains initial access to a workstation through a phishing email.

- Using privilege escalation techniques, the attacker obtains administrative access to the workstation.

- The attacker runs Mimikatz to extract credentials from memory, retrieving the password hash of a domain administrator who previously logged into the system.

- With these credentials, the attacker establishes RDP connections to other systems within the network.

- Each compromised system yields new credentials, allowing access to additional systems.

- Eventually, the attacker reaches the domain controllers and gains persistent control over the entire network.

This example illustrates how a single compromised endpoint can lead to a full-scale network compromise through RDP-based lateral movement.

In this module, we will explore various Windows artifacts and data sources that help identify patterns of RDP lateral movement within an environment. We will take an in-depth look at digital forensics techniques and examine key artifacts such as Event Logs, the Windows Registry, Bitmap Cache, and process execution evidence including Prefetch files and Amcache data.

The next section will cover `Detecting RDP Activity via Event Logs`.


# Detecting RDP Activity via Event Logs
---

In this section, we will explore how event logs can help us understand and investigate Remote Desktop Protocol (RDP) connections within a network. We will examine multiple event log sources, as it is essential to become familiar with all available sources. This is especially important because threat actors may clear specific logs. However, if one log source is cleared, it is often still possible to retrieve useful information from others.

When analyzing RDP-related events, it is important to understand that both the source computer (the system initiating the RDP session) and the destination computer (the system being accessed) store logs related to the session. This dual logging is critical for detecting lateral movement within a network.

- In cases of internal RDP activity, such as an attacker moving laterally between internal workstations, logs from the source computer become especially valuable.

- For external attacks, where a threat actor connects to an internet-facing RDP server, we typically only have logs from the destination system, as we do not have access to the attacker's machine.


---
## Visualizing RDP Lateral Movement

Let’s look at a visual representation of the RDP lateral movement chain:


![](images/module-376-024.png)


![](images/module-376-023.png)


![](images/module-376-022.png)


![](images/module-376-021.png)


---
## Exploring Terminal Services Remote Connection Logs

Before we dive deeper into more verbose log sources, let's first examine a key event log source:

- Microsoft-Windows-TerminalServices-RemoteConnectionManager/Operational

This event log is particularly useful as it captures RDP connection attempts regardless of whether the connection was successful or not. This makes it a valuable indicator when investigating potential RDP activity.

One important Event ID from this log is 1149. Event ID 1149 is recorded every time an RDP connection attempt is made, whether it results in a successful connection, a reconnection, or even a failed attempt. Because of this, Event ID 1149 should be interpreted as an indicator of an attempted RDP connection, not definitive proof of a successful logon.

Here’s an example of what you might see in Event ID 1149:


![](images/module-376-020.png)


`Note:` The phrase "User authentication succeeded" in the event description refers to network-level authentication (NLA), not full user logon.

You will see this event again when we cover RDP brute-force attacks.


---
## Successful Session Logon

Windows Security event logs are one of the most comprehensive sources of event data, especially for authentication activities.


#### Event ID 4624 – "An account was successfully logged on"

This event includes important contextual information such as:

- Timestamp in UTC

- User account performing the logon

- Domain or Computer Name

- Source IP Address

- Logon Type

- Source Computer Name


![](images/module-376-019.png)


To effectively identify potential RDP lateral movement in an investigation, security analysts must understand Windows logon types. Windows Event Logs record nine distinct logon types, with these being particularly relevant for RDP investigations:

- `Logon Type 2 - Interactive:` Occurs when a user physically logs on to a computer locally using the keyboard and screen.

- `Logon Type 3 - Network:` Generated when a user or computer logs on the system remotely over the network.

- `Logon Type 4 - Batch:` Used by batch servers. Scheduled tasks are executed on a user's behalf without human intervention.

- `Logon Type 5 - Service:` Initiated when Windows services authenticate to run background processes under service accounts.

- `Logon Type 7 - Unlock:` Recorded when a user unlocks a previously locked workstation.

- `Logon Type 10 - RemoteInteractive:` Specific to remote desktop sessions, occurring when users connect via RDP, Remote Assistance, or Terminal Services.


---
## Understanding Logon Types

There are several logon types in Windows. For RDP analysis, we focus on:

- `Logon Type 2:` Interactive (physical logon)

- `Logon Type 3:` Network logon (used in conjunction with others)

- `Logon Type 7:` Unlock (session unlock)

- `Logon Type 10:` Remote interactive (RDP or Terminal Services)

Logon Type 10 occurs only when a user connects to a system using RDP and the account is not already logged in.


#### Example

- Let’s consider that Alice is already logged in (or the session is locked), and someone RDPs using Alice's credentials. It means that Logon Type 7 is recorded.

- If a different user logs in via RDP, Logon Type 10 is recorded.

In both cases, Logon Type 3 (network logon) is also logged just before either type 7 or type 10.

As you can see in the following screenshot, this event tells us that the user account “LD-LAB\LetsDefend” logged in at “2025-03-24T11:30:40.0245917Z”.


![](images/module-376-018.png)


![](images/module-376-017.png)


The Logon Type 3 event provides the source workstation name, which helps identify the origin of the RDP connection—critical for tracing lateral movement.


![](images/module-376-016.png)


Here we can see that the workstation name “DESKTOP-JKSHT8L” is the system from which the logon was initiated. This is useful in identifying lateral movement, as it shows the origin of the RDP session. The naming convention of machines can also provide helpful context when analyzing events.

These events are followed by entries from another event log source:

- Microsoft-Windows-TerminalServices-LocalSessionManager/Operational

`Note:` In all events from the Terminal Services logs, the Session ID is important to track, as it uniquely identifies a session. This is different from the Logon ID found in the Security event logs.


![](images/module-376-015.png)


We should focus on two important Event IDs here: 21 and 22.


![](images/module-376-014.png)


`Event ID 21` : Remote Desktop Services: Session logon succeeded.


![](images/module-376-013.png)


`Event ID 22` : Remote Desktop Services: Shell start notification received.


![](images/module-376-012.png)


These events confirm that the user session has started and a shell (e.g., Windows Explorer GUI) has been initialized for the user.


---
## Session Reconnect

Now, instead of signing out of a remote session, if a user simply disconnects—such as by closing the RDP client—the session is not terminated but remains active in a locked state. If the user reconnects to that session later, a full new login is not initiated.

In this case, `Logon Type 10 will not be recorded.` Instead, `Logon Type 7` , indicating a session unlock, will be recorded. As with all logons, this will be preceded by `Logon Type 3 (network logon)` .


![](images/module-376-011.png)


As you can see in the image below, Logon Type 7 signifies that an existing session was reconnected rather than a new session being started.


![](images/module-376-010.png)


This is a key distinction because threat actors often keep reconnecting to compromised sessions. In such scenarios, you'll often see repeated Logon Type 7 events rather than Type 10, making this an important behavior to monitor.

In our earlier discussion on session logons, we introduced events from this log source:

- Microsoft-Windows-TerminalServices-LocalSessionManager/Operational

In the case of RDP session reconnects, we are interested in a different set of Event IDs.

`Event ID 25 –` Remote Desktop Services: Session reconnection succeeded.


![](images/module-376-009.png)


`Event ID 40` : SESSION X has been disconnected.


![](images/module-376-008.png)


---
## Session Disconnect

Session disconnect occurs when a user ends the RDP session without signing out. Instead of terminating the session, it remains in memory in a locked state, ready for reconnection. This is a normal behavior but can also be leveraged by attackers to maintain persistent access.

From the “Microsoft-Windows-TerminalServices-LocalSessionManager/Operational” source, we are interested in the following Event IDs: 24, 39, and 40.

`Event ID 24` : Session has been disconnected.


![](images/module-376-007.png)


`Event ID 39` : Session X has been disconnected by Session X (This is useful in cases where one user session forces another session to disconnect—often seen when a new user logs in and terminates an existing RDP session.)


![](images/module-376-006.png)


`Event ID 40` : Session X has been disconnected, reason code X (This event gives a reason code explaining why the session was disconnected (e.g., user action, timeout, etc.).


![](images/module-376-005.png)


This sequence of events is often followed by Event ID 4634 in the Security event log, which confirms that the account was logged off.


![](images/module-376-004.png)


---
## RDP Session LogOff

When a user completely signs out of the RDP session, rather than simply disconnecting, the session is fully terminated. This generates a slightly different pattern of events.

We need to focus on:

- `Event ID 23` from “Microsoft-Windows-TerminalServices-LocalSessionManager/Operational”

- `Event ID 4634` and `4647` from Security event logs.

`Event ID 23` : Remote Desktop Services: Session logoff succeeded:


![](images/module-376-003.png)


`Event ID 4634` : An account was logged off.


![](images/module-376-002.png)


`Event ID 4647` : User initiated Logoff.


![](images/module-376-001.png)


In corporate environments where RDP is widely used, it can be difficult to determine whether a session is legitimate or potentially malicious. However, as discussed in the introductory section, we can combine multiple contextual clues to form hypotheses and investigate further.

Let’s walk through an example:

You are analyzing Security event logs for unusual RDP activity. Most logon events occur during normal business hours, which forms a behavioral baseline. Any RDP activity occurring outside of this baseline—such as in the middle of the night or on weekends—warrants closer inspection.

Additionally, you should consider whether the source and destination machines make sense for the context. For instance, a connection from an IT administrator’s machine to an HR workstation may be routine. However, a connection from an HR workstation to a domain controller or IT system is much more suspicious.

In external attack scenarios, workstation names can also serve as indicators of compromise. For example, the machine name `mikespc` is known to be associated with the Conti ransomware group, who have used it as a staging system for RDP connections into victim networks.

By correlating unusual event patterns, odd workstation names, off-hours logons, and unexpected session behaviors, analysts can detect potential RDP-based lateral movement and identify malicious activity.

`Note` : If Network Level Authentication (NLA) is enabled, you will typically observe Logon Type 3 followed by either Type 10 (for new sessions) or Type 7 (for reconnections).


---
## Summary

In this section, we thoroughly explored how to use event logs to investigate and understand different types of RDP activity. We covered the logon process, session reconnects, disconnects, and full logoffs using various log sources.

In the next section, we will examine process execution artifacts, which can provide additional evidence of RDP usage and help complete the picture of an attacker’s movement through the network.


# Detecting RDP Activity via Process Execution
---

In this section, we will discuss and analyze the processes related to RDP activity and the process execution artifacts that provide evidence of their use.

We'll approach this from two perspectives:

- `The Source Machine:` Where the RDP session was initiated.

- `The Target Machine:` The system that was accessed remotely.

This distinction is critical during lateral movement investigations, as we need to determine both ends of the RDP connection to map the path an attacker may have taken through the network.


---
## Source Computer

Let’s walk through a practical example to understand the importance of identifying process execution artifacts. Suppose an attacker already has access to a workstation inside the corporate network, perhaps through social engineering or some other initial access vector. The attacker identifies a Windows server that is reachable from their current access point.

When they initiate an RDP session, the process “mstsc.exe” is executed. This is the Microsoft Remote Desktop Client, used to connect to and control remote computers or Remote Desktop Session Host (RDSH) servers.

We can find process execution evidence of “mstsc.exe” through various artifacts such as:

- RecentApps

- Prefetch

- UserAssist

- BAM (Background Activity Moderator)

It’s important to note that when examining the source system, we rely heavily on GUI-based execution artifacts (UserAssist, RecentApps), as RDP clients are typically launched through the GUI. We also consider general execution artifacts like prefetch, which log background and command-line executions.

In contrast, the target system receives the RDP session passively. RDP-related processes are initiated in the background by the system, not the user—so GUI-focused artifacts like UserAssist won't log them. Instead, we focus on prefetch and other system-level artifacts.

In this section, we will examine UserAssist and BAM artifacts to identify execution of “mstsc.exe”, or its registered name, Microsoft.Windows.RemoteDesktop.

In our scenario, the attacker initiates an RDP session to the IP address “172.17.79.143”.


![](images/module-376-030.png)


After conducting activity on the remote system, the attacker moves on. During post-incident analysis, we investigate the source system for process execution of “mstsc.exe”.

The `UserAssist` artifact is stored in the user's “NTUSER.DAT” registry hive. Open it with Registry Explorer to examine the path:

- Software\Microsoft\Windows\CurrentVersion\Explorer\UserAssist


![](images/module-376-029.png)


Here we see the program name instead of the exact executable (mstsc.exe). In this case, Microsoft.Windows.RemoteDesktop.

- `Run Counter:` Indicates how many times the app has been executed.

- `Focus Time:` Shows how long the app's GUI was active (in focus).

- `Last Executed:` Shows the most recent timestamp of execution.

From this data, we confirm that the RDP client was last run at: `2025-04-07 05:40:30`.

Next, we examine the `BAM (Background Activity Moderator)`, which is stored in the SYSTEM registry hive at:

- SYSTEM\bam\State\UserSettings\<USER-SID>


![](images/module-376-028.png)


![](images/module-376-027.png)


The BAM entry also shows “mstsc.exe” and a matching timestamp, reinforcing the finding from “UserAssist”.


![](images/module-376-026.png)


---
## Target System

On the target system, we look for execution of the following RDP-related processes:

- rdpclip.exe – Manages clipboard redirection during RDP sessions.

- tstheme.exe – Handles remote desktop theming.

These processes are spawned by the system, not manually executed by a user. Therefore, artifacts like “UserAssist” or “RecentDocs” will not contain evidence of their activity.

Instead, we turn to the prefetch artifact.

`Note:` Windows Server often has prefetch disabled by default, in which case we can use other artifacts like “Shimcache” or “Amcache”. In this example, we use Prefetch.

We will continue to use the same machine as in our previous example: the one accessed remotely via RDP. The execution timestamps here should align with the evidence found on the source machine.

To parse prefetch data, we use PECmd by Eric Zimmerman.


![](images/module-376-025.png)

```txt
PECmd.exe -d "C:\Windows\Prefetch\" --csvf targetsystem.csv --csv .
```

This command parses all prefetch files located at “C:\Windows\Prefetch” and exports the results to “targetsystem.csv”. You can also parse individual prefetch files if needed.

We find evidence of “TSTHEME.exe” in prefetch.


![](images/module-376-032.png)


Note the last run timestamp is: `2025-04-07 05:42:22`

This matches the expected timeline. The RDP session was initiated at 05:40:30 (from the source), and the connection was fully established by around 05:40:38. The later timestamp likely reflects the end of the session.

The 7-second gap between source and target logs is normal and represents the time it took to establish the session.

We also check for evidence of RDPClip.exe, which similarly gets executed during RDP sessions. Again, look for this in `prefetch` `, “Shimcache` `,` or `Amcache` depending on the system configuration.


![](images/module-376-031.png)


Evidence of `rdpclip.exe` found in process execution artifacts.


---
## Summary

In this section, we discussed how to use process execution artifacts from the source and target systems to determine when RDP activity began and ended. We investigated UserAssist, BAM, and prefetch artifacts to ascertain this, and conversed about RDP associated processes such as "mstsc.exe," "tstheme.exe," and "rdpclip.exe."

The next section will cover the `Detecting RDP Activity via Registry`.


# Detecting RDP Activity via Registry
---

In this section, we will explore the Windows Registry and review a registry key that helps identify RDP activity, which can aid in mapping lateral movement within a network.

We will focus on the Remote Desktop Connection MRU (Most Recently Used) artifact, located in the following registry path:

- NTUSER\Software\Microsoft\Terminal Server Client\Servers

Since this key resides within the user account’s “NTUSER.DAT” hive, it provides direct user attribution—an essential detail when building a timeline of attacker activity.

This artifact is only available when the connection is made using the default Windows RDP client: “Microsoft Remote Desktop Connection (RDC)”.


![](images/module-376-036.png)


This is the built-in RDP client for Windows, which leverages the Remote Desktop Protocol through Terminal Services (or Remote Desktop Services) to provide remote access to systems, applications, and files.

This artifact is located on the source system—the system from which the RDP session was initiated. Let’s open the “NTUSER.DAT” registry hive for the “letsdefend” user account using “Registry Explorer”.


![](images/module-376-035.png)


Under the default key, you'll find entries beginning with “MRU” followed by a number (e.g., MRU0, MRU1). These entries represent a list of RDP connections in the order they were made.

- `MRU0` is the most recent connection,

- Subsequent numbers represent older connections.

Each MRU entry contains the hostname or IP address of the system the user connected to.


![](images/module-376-034.png)


If you click on the “Terminal Server Client” root key, you’ll see a summary of RDP connection history. This includes:

- The hostname or IP address

- The user account used to initiate the connection

- The last write timestamp of the key


![](images/module-376-033.png)


In this example, there are two different RDP connections:

- On March 24 at 11:13:01 UTC, the user “letsdefend” connected to host “LD-LAB”.

- On April 14 at 03:39:19 UTC, a connection was made to “172.17.79.144”.

Although this artifact is relatively simple, it is highly valuable for tracking RDP usage and correlating it to specific user accounts. This is especially important because RDP activity is often legitimate by design—so context and attribution are critical when investigating potential abuse.

In this section, we examined a registry key that helps identify and attribute RDP activity. In the next section, we will explore a lesser-known artifact that can provide visual confirmation of remote desktop sessions.


# Detecting RDP Activity via Bitmap Cache
---

In this section, we will examine an artifact called the “Bitmap Cache”, which can provide visual insight into Remote Desktop Protocol (RDP) sessions. According to Microsoft documentation:

“Bitmap caches are used by the client and server to store graphic bitmaps. Each bitmap cache holds bitmaps of a specified size in pixels (known as the ‘tile size’). If a bitmap does not fit into a single cache entry, the server uses a tiling algorithm to divide the bitmap into tiles that will fit into the cache entries so that they can be stored separately into the cache.”

In simpler terms, this caching mechanism helps improve the performance of RDP sessions by storing frequently used graphical elements.

Bitmap cache files are located at:

- `Bitmap Cache` : C:\Users\[Username]\AppData\Local\Microsoft\Terminal Server Client\Cache\


![](images/module-376-039.png)


In this example, we observe three cache files with numerical suffixes like “00”, “01”, and “02”. These represent different RDP sessions, with the highest number (e.g., “02”) typically being the most recent.


---
## Parsing Cache to Extract Bitmap Images

The cache files by themselves aren't very readable. To extract usable images from them, we can use a tool called [BMC-TOOLS](https://github.com/ANSSI-FR/bmc-tools) , available on GitHub. This tool converts raw bitmap cache data into actual image files.


![](images/module-376-038.png)


Let’s run the tool to extract the bitmaps.


![](images/module-376-037.png)

```shell
python3 bmc-tools.py -s "C:\Users\LetsDefend\AppData\Local\Microsoft\Terminal Server Client\Cache" -d "C:\Users\LetsDefend\Downloads\bitmap_parsed_LetsDefend" -b
```

- `-s` : Source directory containing the bitmap cache files.

- `-d` : Destination directory where the extracted images will be saved.

- `-b` : Creates a collage of the extracted bitmaps for easier review.


![](images/module-376-049.png)


Since we're primarily interested in the most recent RDP session, we will focus only on images extracted from the “Cache0002” file.


![](images/module-376-048.png)


---
## Analyzing the Bitmap Images

Now that we have extracted hundreds of bitmap images from the cache files, we need to analyze them to understand what happened during the RDP session. These individual image tiles are often fragmented and not meaningful on their own. To help reconstruct them into readable screenshots, we will use a powerful tool called [RDP Cache Sticher](https://github.com/BSI-Bund/RdpCacheStitcher) .

Before using the tool, let’s briefly review the collage image generated during extraction. This provides a rough overview by combining all tiles into a single large image.


![](images/module-376-047.png)


![](images/module-376-046.png)


By zooming into parts of the collage, we can start identifying specific behaviors. Here, we notice suspicious activity: Microsoft Defender is visible, along with a GitHub repository for a post-exploitation tool called `SeatBelt`.

To further enhance the visibility of the session, we use a tool called “RDP Cache Stitcher”.


![](images/module-376-045.png)


Launch the application and click “New Case”. Then navigate to the folder containing your extracted images.


![](images/module-376-044.png)


![](images/module-376-043.png)


Once loaded, you’ll see stitched images that provide a much clearer view of the RDP session activity. Although the order may not be perfect, the accuracy is quite high (around 90%).


![](images/module-376-042.png)


From the reconstructed images, we can draw several conclusions about the session:

- The user opened `Microsoft Edge` and visited the `GhostPack` GitHub repository.

- The specific `SeatBelt` repository was accessed and the binary was downloaded.

- `Windows Defender` initially blocked the binary.


![](images/module-376-041.png)


Afterward, the user disabled Windows Defender and re-downloaded the tool successfully.

There is also PowerShell activity, a ping to the letsdefend domain.


![](images/module-376-040.png)


This exercise demonstrated the forensic value of the bitmap cache artifact, offering a visual replay of user actions during an RDP session, which is something that is rarely possible using traditional forensic artifacts alone.


---
## Summary

In this section, we examined the Bitmap Cache artifact, which provides a visual representation of RDP session activity. We explored how to extract and reconstruct images using forensic tools, which helped us piece together user behavior during remote access.

In the final section, we will revisit event logs, focusing on a common threat actor technique: password spraying and brute-force attacks.


# Detecting RDP Bruteforce Activity
---

In this section, we’ll discuss a universal, old technique still used by attackers today: bruteforce/password spraying. These attacks remain extremely common in enterprise environments, especially by ransomware groups or opportunistic attackers who prioritize achieving their goals over stealth or evading security operations (SecOps).

Many organizations lack security policies or mechanisms to detect these attacks on their internal networks, often due to a false sense of security (e.g., "This is our internal network—no one can access it").


---
## How Attackers Exploit Weak Credentials

Attackers may gain initial access via a low-privilege domain or local account.

They then use tools like Hydra or simple PowerShell scripts to launch bruteforce attacks across the subnet accessible from their compromised machine.

Weak credentials remain a critical vulnerability, enabling lateral movement once valid credentials are obtained.

In this section, we’ll discuss:

- How attackers execute these attacks.

- How to detect them using event logs.

- How to automate detection/hunting with DeepBlueCLI.


---
## Performing a Bruteforce Attack

If the attacker plans to use RDP as part of their attack, their first step is to identify hosts with port 3389 open. They can do this using tools such as Nmap or basic PowerShell scripts.


![](images/module-376-053.png)


Here, a basic Nmap scan was run against the subnet, and a few systems with open RDP ports were identified. Let's target the host “172.17.79.144.”

First, a userlist file is created containing possible usernames that might exist on the target system. In real-world attacks, this list is often generated through OSINT—harvesting employee names, emails, and constructing common username variations.

You can see the entries in userlist below:


![](images/module-376-052.png)


Similarly, there is a password list as well.


![](images/module-376-051.png)


Next, we use a tool called Hydra, which supports multithreaded brute-force attacks across various protocols.


![](images/module-376-050.png)

```shell
hydra -L [userlist] -P [passwordist] protocol://[IP_Address]
```

![](images/module-376-059.png)


Hydra reports that there is a valid set of credentials for RDP on the target host.


---
## Detecting RDP Bruteforce Attacks

First, open Windows Event Viewer and filter the Security event logs using two important Event IDs:

- 4624

- 4625

`Note:` Filter for 4625 first to see the total number of failed attempts, and then add 4624 as a filter.


![](images/module-376-058.png)


Here, we see 179 failed logon attempts in under a minute. Note that no account lockout policy was triggered. This is common in environments with default configurations.

Add the 4624 filter to see successful logons. Start reviewing from the bottom (earliest) entries.

`Note` : In real-world situations, you will need to add a time filter to determine when brute-force activity began. This is because there are many legitimate successful logins, and filtering solely based on the event ID is no longer practical.

Let’s analyze a failed logon event. It reveals:

- Username: admin

- Source Workstation: kali

- Source IP address: 172.17.79.135

The hostname “kali” is a red flag, as it indicates a potential attacker system. Even if the hostname was internal, that system would now fall under incident response scope. In the real world, this is still very common, as adversaries use their infrastructure, which is connected via a compromised VPN or a network tunnel.


![](images/module-376-057.png)


We also observe a successful logon event from the same workstation (kali).


![](images/module-376-056.png)


This logon is of type 3 (network). As discussed in previous sections, RDP logon done by brute force tools are recorded as network logons first, then type 10 follows.


![](images/module-376-055.png)


The screenshot reveals that the workstation name is not "kali," but rather the target system where the user logged on. This is due to the way Windows processes logons. Initially, it occurs at the network level (type 3), and then the local system handles it as a local remote logon. However, we can see that the IP address is still malicious. Also, this event is recorded at the same time as the previous Type 3 login, so we know it is related to the previous one.


---
## Using DeepBlueCli

The manual log review process can be automated using a tool called “DeepBlueCLI”, a PowerShell-based log parser for detecting suspicious Windows logon activity.

Before using it, you may need to enable script execution:


![](images/module-376-054.png)


#### Command for Enabling Script Execution:

```txt
powershell -ep bypass
```


#### Command for Using Deepblue to Process Logs

```shell
C:\> .\deepbluecli.ps1 -log Security
```

DeepBlueCLI organizes logon events and highlights anomalies, such as:

- Multiple logons to one account (e.g., LetsDefend)

- High volume of failed logon attempts for several accounts (letsdefend, gunal, umut etc.)


![](images/module-376-061.png)


It also provides a unified summary showing patterns and outliers across all logon attempts.


![](images/module-376-060.png)


In this section, we explored how attackers use brute-force and password spraying to target RDP. We looked at how these attacks are carried out, how to detect them using event logs, and how tools like DeepBlueCLI can simplify detection. This technique remains common and highlights the importance of monitoring internal activity and enforcing strong credential policies.


# RDP Lateral Movement Detection
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/rdp-lateral-movement-detection"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


