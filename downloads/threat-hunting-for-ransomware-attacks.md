<!-- htb-academy-module: 338 -->

# Introduction
---

Ransomware is a type of malicious software that infects computer systems, encrypts users' data, and demands a ransom in exchange for restoring access to the data. These attacks are typically carried out using social engineering techniques or by exploiting security vulnerabilities. Ransomware encrypts critical files on the target system and demands a specific amount of cryptocurrency, usually Bitcoin, in exchange for providing the decryption key.



---
## How Is It Carried Out?

- `Infiltration`: Ransomware typically infiltrates a system through phishing emails, malicious websites, security vulnerabilities, or malicious advertisements (malvertising).

- `Encryption`: Once inside the system, ransomware begins encrypting specific file types on the target device. These files often include personal and business-critical documents, databases, and system files.

- `Ransom Demand`: After encryption is complete, the ransomware attacker displays a ransom note on the victim's screen. This note states that a ransom must be paid to decrypt the encrypted files.

- `Payment`: If the victim pays the ransom, the attacker usually provides the decryption key. However, this does not always work reliably, and there is a possibility that the data may not be recovered.


![](images/module-338-001.png)
( Image Source : https://www.extrahop.com/blog/ransomware-explanation-and-prevention )



This section has provided an introduction to the topic. The next section will cover "`Understanding the Ransomware Attack Lifecycle.`”


# Ransomware Attack Lifecycle
---



The ransomware attack lifecycle is a comprehensive set of steps that describe how a cyberattack begins, spreads across a target system, and concludes in its final stage. Understanding this lifecycle is critical for developing effective defense strategies against such threats. The typical ransomware attack lifecycle is as follows:



![](images/module-338-002.png)
( Image Source : https://www.cert.govt.nz/information-and-advice/guides/how-ransomware-happens-and-how-to-stop-it/ )



---
## Reconnaissance

In this phase, attackers gather information about the target system or network. This information includes system vulnerabilities, network configurations, employee credentials and other potential weaknesses. Reconnaissance is often conducted through social engineering, phishing, open source intelligence (OSINT), or by exploiting poorly secured networks.



#### Duties of the Threat Hunter

- They monitor connections to abnormal external IP addresses using network traffic analysis tools (e.g., SIEM).

- They track phishing emails and other attack attempts to detect social engineering attacks.

- They investigate the company’s publicly available information using OSINT to identify potential weak points attackers might target.


---
## Initial Access

In this phase, attackers gain their first access to the target system. Access is typically achieved through malware droppers, phishing emails, malicious attachments, exploiting vulnerabilities, or compromised user accounts. A foothold is established on the targeted device or system.



#### Duties of the Threat Hunter 

- They investigate unexpected login activities using network and endpoint monitoring tools to identify entry points.

- They analyze logs to detect common initial access methods, such as phishing emails, malicious attachments, or exploited vulnerabilities.

- They monitor the installation of new or unrecognized applications and services.


---
## Execution
Attackers execute the ransomware code on the target system. At this stage, the ransomware performs specific tasks, such as encrypting files, spreading to other devices on the network, or blocking certain processes. The execution process is usually automated and fast.



#### Duties of the Threat Hunter

- They use endpoint protection systems (EDR) and threat intelligence tools to search for signs of ransomware execution.

- They analyze system logs to detect suspicious file and process execution activities.

- They scan file systems for known ransomware file types and hash values.


---
## Persistence

Ransomware uses various techniques to maintain persistence on the system. These techniques ensure the attack remains undetected for an extended period. For example, ransomware may create backdoors, embed itself into critical system files, or configure itself to reactivate after a system reboot.



#### Duties of Threat Hunter
- They scan the system for potential backdoors and unauthorized scheduled tasks that could enable persistence.

- They monitor changes to critical system files. 

- They track system reboot logs and process continuity to detect persistence attempts.


---
## Privilege Escalation
In this phase, ransomware attackers attempt to escalate their privileges on the system to gain greater control. Their goal is to gain administrator-level privileges, which will allow them to access more files, perform more extensive encryption, and bypass security measures.



#### Duties of the Threat Hunter

- They investigate abnormal privilege requests from non-administrator user accounts.

- They monitor system and security logs for privilege escalation attempts.

- They regularly review patch management to defend against zero-day exploits.


---
## Lateral Movement

During this phase, attackers begin to spread to other systems on the network. Lateral movement is the process of gaining access to other devices, accelerating the spread of ransomware, and encrypting more data. This is often done using administrator accounts or stolen credentials.



#### Duties of the Threat Hunter

- They monitor the network for unusual lateral movement, such as unexpected connections between devices.

- They review and enforce segmentation policies to limit potential spread.

- They track attack attempts targeting devices with administrative privileges.


---
## Data Encryption
This is the primary objective of a ransomware attack. Attackers encrypt critical files on the target system, and a decryption key is required to restore access. Encryption typically uses strong modern cryptographic techniques, making manual decryption nearly impossible.



#### Duties of the Threat Hunter 

- They monitor file systems for abnormal file changes to detect encryption processes.

- They investigate temporary file types created by ransomware during encryption.

- They implement security policies to limit or stop encryption activities on critical systems.



---
## Exfiltration and Data Theft
Modern ransomware attacks often go beyond encryption and exfiltrate data from the system. Attackers threaten to publicly release or sell this data, adding additional pressure on the victim to pay the ransom. This phase increases the risk of data breaches and legal consequences.



#### Duties of the Threat Hunter 

- They use Data Loss Prevention (DLP) systems to detect abnormal outbound data transfers.

- They analyze network egress traffic to identify large data leaks.

- They check whether sensitive data is being transmitted to external systems or suspicious IP addresses.


---
## Ransom Demand
Once the encryption and data exfiltration is complete, the attackers send a ransom demand to the victim. The demand is usually delivered via a text file or a message displayed on the system screen. The victim is given a specific timeframe to pay the ransom, or else they risk permanent data loss or leakage.



#### Threat Hunter Actions

- They search system logs for ransom notes or files containing payment instructions.

- They perform root cause analysis to identify and isolate processes leading to the ransom demand.

- They identify where ransom-related data is stored on the system and the communication channels used.


---
## Cleanup and Evasion

In the final phase, attackers perform cleanup operations to cover their tracks. They remove installation trails, logs, and other evidence. These actions make it difficult to determine the origin and methods of the exploit. In addition, attackers attempt to prevent the victim from resuming normal operations.



#### Duties of the Threat Hunter 

- They use forensic tools to recover deleted files and logs.

- They conduct in-depth analysis of system records and logs to detect attempts to erase traces.

- They perform a comprehensive security assessment of the system and network to enhance post-attack security.


---
## Summary

Understanding each phase of the ransomware attack lifecycle is critical to effectively combating these threats. Developing appropriate defense strategies for each phase will help organizations become more resilient to these attacks. The ransomware attack lifecycle outlines the steps attackers take to achieve their goals, and provides opportunities for defense teams to disrupt these processes.



In this section, each step of the ransomware attack lifecycle and the corresponding threat hunting actions have been discussed. The next section will cover " Threat Hunting Techniques for Ransomware .”


# Threat Hunting Techniques for Ransomware
---



To develop an effective defense against ransomware attacks, threat hunting plays a critical role. Threat hunters use various techniques to detect and prevent potential attacks in advance. Below are the most effective techniques for ransomware threat hunting:


![](images/module-338-003.png)
( Image Source : https://logrhythm.com/blog/top-ransomware-detection-techniques/ )



---
## Process Execution Monitoring
Ransomware attacks often use specific command-line tools (e.g., taskkill.exe, net stop, sc.exe) to terminate critical processes. Create advanced hunting queries to detect unusual usage of these tools.

- `Threat Hunting`: For early detection of ransomware, it is important to monitor processes initiated from the command line. Events such as suddenly stopping a large number of processes or disabling system services can be a sign of ransomware activity.


---
## File Manipulation Detection
Ransomware attacks often use tools like cipher.exe to encrypt or delete files. The use of such tools indicates encryption activities.

- `Threat Hunting`: Early detection of suspicious encryption activity can be achieved by monitoring specific file manipulation commands (e.g. the use of 'cipher.exe'). Tools such as 'wevtutil.exe' should also be monitored for deletion of logs.


---
## Network Traffic Analysis
Ransomware communicates with command-and-control (C2) servers to retrieve encryption keys or exfiltrate data.

- `Threat Hunting`: Ransomware activity over the network can be detected by monitoring connections to known malicious IP addresses or by tracking unusual traffic.


---
## Persistence Techniques Detection
Ransomware may use persistence mechanisms to remain active after a system reboot.

- `Threat Hunting`: Monitoring processes that create unauthorized scheduled tasks, services or startup programs can reveal such persistence attempts.


---
## Credential Dumping Detection
Ransomware attacks often use stolen credentials to spread across the network and access other systems. These credentials are typically stolen from memory (RAM) or other sensitive systems.



#### Threat Hunting
- `Monitoring the LSASS Process`: The Local Security Authority Subsystem (LSASS) service is often targeted because it processes credentials. Look for unusual memory access or dump operations in the LSASS process. Credential dumping tools attempting access to this process is a potential threat indicator.

- `Advanced Queries`: Look for signs of the use of credential stealing tools such as Mimikatz. Create advanced queries in EDR and SIEM systems, looking specifically for attempts to extract credentials from memory, unusual process accesses, and unexpected administrative operations.


---
## Data Exfiltration Monitoring
Ransomware attacks not only encrypt data but also exfiltrate it to exert additional pressure on victims. Data exfiltration is used to strengthen ransom demands.



#### Threat Hunting
- `Monitoring of data traffic`: Monitor large data transfers with data loss prevention (DLP) systems. In particular, monitor large data outflows at unusual times or to unexpected IP addresses.


---
## Lateral Movement Detection
Ransomware uses lateral movement to spread across the network and gain access to other systems. It allows the attacker to access more systems on the network and encrypt more data.



#### Threat Hunting
- `Anomalous Access Attempts`: Look for unusual connections between compromised systems or using administrator accounts. In particular, look for failed logon attempts or new logon attempts from one system to another.

- `Monitoring Administrator Permissions`: Ransomware attackers attempt to reach other devices on the network to gain administrative privileges. Use EDR systems to track unexpected traffic between devices to detect this lateral movement.


---
## Registry Changes Monitoring
Ransomware attackers can make changes to the Windows registry to ensure system persistence. These changes allow the ransomware to run automatically when the system is rebooted.



#### Threat Hunting
- `Threat Hunting Registry Monitoring`: Monitor specific registry keys and values to detect unauthorized registry changes made by ransomware. For example, changes to startup programs can indicate an attacker's efforts to ensure persistence.

- `Monitoring Tools`: Create security policies and use registry checking tools to enforce those policies. These tools should focus in particular on startup keys, autorun services, and system configuration settings.


---
## Detection of Shadow Copy Deletion 
Ransomware deletes shadow copies to eliminate recovery options and force victims to pay the ransom. Shadow copies allow access to previous versions of files, enabling data recovery.



#### Threat Hunting
- `Monitoring commands`: Monitoring commands such as "vssadmin delete shadows" is important to detect ransomware attempts to delete these critical backup files. You can set alerts for early intervention if these commands become more common.

- `Monitoring backup systems`: Use monitoring tools to detect unexpected deletion of shadow copies or anomalies in backup processes.


---
## Top MITRE ATT&CK Techniques
Ransomware groups often use MITRE ATT&CK techniques to increase their effectiveness and execute successful attacks. These techniques are used to exploit system vulnerabilities, steal credentials, encrypt data, and perform lateral movement within the network. Many of the most commonly used techniques are monitored by Automatic Incident Escalation (AIE) rules in security systems, while new detection methods are continually being developed for others. Understanding and monitoring these techniques is key to building an effective defence against ransomware threats.



The MITRE techniques most commonly used in ransomware attacks are listed below:

- `T1027`: Obfuscated Files or Information

- `T1059.001`: PowerShell

- `T1059.003`: Windows Command Shell

- `T1082`: System Information Discovery

- `T1083`: File and Directory Discovery

- `T1106`: Native API

- `T1489`: Service Stop

- `T1490`: Inhibit System Recovery

- `T1562.001`: Disable or Modify Tools


---
## Summary
Advanced threat hunting techniques for early detection and prevention of ransomware attacks are explained. Each technique targets different attack vectors to ensure system security.


This section discussed threat hunting techniques for detecting ransomware. The next section will cover the “ Abnormal File Changes and Process Activity Hypothesis ”.


# Abnormal File Changes and Process Activity
---


#### Hypothesis
Abnormal file modifications and system process observed on an internal IP address may indicate a ransomware attack.


![](images/module-338-004.png)

( Image Source : https://www.wallarm.com/what/explained-ransomware-attack )



---
## Data Sources

- `EDR Logs`: Process and file changes on endpoint devices.

- `SIEM Logs`: Centralized collection of security events.

- `File Integrity Monitoring (FIM)`: Changes made to the file system.

- `Antivirus/Antimalware Logs`: Detected suspicious files and processes.


---
## Analysis Steps
- Collect EDR and SIEM logs on a centralized platform.

- Analyze unusual file changes using File Integrity Monitoring (FIM) systems.

- Investigate suspicious processes and commands in EDR logs.

- Identify normal process behavior patterns.

- Detect abnormal process activities and file changes.

- Correlate security logs to determine if suspicious activities indicate a potential ransomware attack.


---
## Expected Results
- Unusual file changes and process activity will be detected on the internal IP address.

- Correlation of this activity with SIEM and EDR logs confirms the early stages of a potential ransomware attack.

- Necessary response steps will be identified and implemented.


---
## Summary
This analysis provides strategies for early detection of ransomware attacks. EDR, FIM, and SIEM logs are critical data sources for monitoring and detecting such anomalous activity. Detected anomalies provide early warning of potential attacks and enable rapid response. This process plays a critical role in ensuring system security and proactively managing threats.


# Practical Lab
---

#### Hypothesis
Note: The questions in this section are prepared for Threat Hunting based on the following hypothesis:

Hypothesis: An employee could plug an infected USB drive into a corporate device, causing the ransomware to encrypt the system's data.



---
## Threat Hunting Lab Environment
- SIEM (Wazuh)
	- Navigate to `https://<TARGET_IP>/` and log in using the `letsdefend:letsdefend123` credentials.
- EPP Events (SentinelOne)
- Windows Application Events


#### Lab Notes
- Analyze the logs between "Aug 19, 2024 00:00 - Aug 23, 2024 00:00" to answer the questions below.

- Subsequent questions require correct answers from previous ones. Answer all questions strictly in the order they appear.


# Threat Hunting for Ransomware Attacks (Quiz)
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/threat-hunting-for-ransomware-attacks" style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


