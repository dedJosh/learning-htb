<!-- htb-academy-module: 330 -->

# Introduction to DFIR with EDR
---

In today's battle against cybersecurity threats, endpoint detection and response (EDR) plays a critical role. EDR detects potential attacks early and enables incident response teams to respond quickly by providing continuous monitoring and advanced threat detection. On the other hand, EPP protects endpoints by providing malware protection and enforcing security policies.

These technologies are critical in the DFIR process, particularly in the following operations:


`Threat detection`: By monitoring suspicious behavior and known threat signatures, EDR systems quickly detect security breaches.


`Gathering forensic information`: EDR collects forensic information from affected endpoints, providing valuable information for post-incident analysis.


`Incident response`: EDR provides fast and effective incident response by isolating threats and cleaning malware.


`Long-term analysis and improvement`: Collected forensic data is used for threat hunting and continuous improvement of the security posture.


This module comprehensively covers the basic functions of EDR systems using the Sysmon and SentinelOne tools, how they play a critical role in incident detection and response, and why they are essential for forensic data collection.

Sysmon is a tool developed by Microsoft to monitor system activity on Windows-based systems. It facilitates the detection and analysis of security breaches by creating detailed event logs. During the module, you will learn how to install and configure Sysmon and how to interpret event logs so that you can maximize the effectiveness of using Sysmon in your real-time threat detection, forensic analysis, and incident response processes.


This section provided a brief introduction to the module. In the next section, we will start with "Using EDR in DFIR Plans".


# EDR Utilization in DFIR Plans
---

In the world of cybersecurity, providing rapid and effective incident response is one of the biggest challenges companies face. In an increasingly complex threat landscape, this challenge becomes even more critical. Digital forensics and incident response (DFIR) strategies play a major role in addressing these threats. However, the success of these strategies is heavily dependent on the capabilities of the tools used. Endpoint Detection and Response (EDR) security solutions enter the picture here.

Incorporating EDR into DFIR plans significantly increases the ability to detect and respond to threats quickly. EDR security solutions can detect anomalous behavior and potential breaches in real time through continuous monitoring and advanced analytics. These security solutions enable DFIR teams to act before a security incident even begins to occur.

In this section, we will look in detail at how EDR security solutions are integrated into DFIR plans, and how this integration strengthens organizations' cyber defenses and improves the processes used to respond to threats. The section will also highlight the innovations and benefits that the use of EDR brings to incident response processes, and provide real-world examples to better understand the topic.


---
## The Role of EDR in DFIR

The incorporation of EDR into the DFIR process increases the ability to respond more quickly and effectively to threats and significantly improves the cyber defense posture of organizations.


#### Incident Detection and Assessment

`Continuous monitoring and analysis`: DFIR plans use EDR tools for continuous data monitoring and analysis of potential threats. EDR security solutions continuously monitor system behavior to quickly detect anomalous activity and potential security breaches.


`Early Detection and Threat Intelligence`: EDR provides early warning with advanced threat detection algorithms and threat monitoring capabilities, enabling DFIR teams to act quickly to prevent greater damage.


#### Incident Response and Mitigation

`Automated and immediate response`: EDR tools can provide a rapid response when they automatically detect a threat. This includes actions such as killing malicious processes, isolating malware, and terminating dangerous connections.


`Coordination and Interaction`: To ensure that all response activities are coordinated and effective, DFIR plans work in an integrated manner with the information provided by EDR. This helps to ensure that security is quickly restored and the impact of the incident is minimized.


#### Recovery and Remediation

`Rapid recovery and remediation`: EDR's detailed event logs provide insight into how compromised systems and applications have been impacted. With this information, DFIR teams can bring affected systems back online more quickly and securely.


`Restarting processes and ensuring security`: EDR data enables strategic decisions about which resources to prioritize for recovery. As a result, business processes are back to normal more quickly and the risk of a recurrence of similar incidents is reduced.


---
## Conclusion

Therefore, integrating EDR into DFIR plans/processes is an important step in combating threats. EDR strengthens organizations' cybersecurity defenses and makes them more resilient to threats through continuous monitoring, rapid response, and effective remediation.


In this section, the role of EDR in DFIR processes has been outlined. The next section in the module will cover "`Configuring EDR Tools for Effective Detection`".


# Configuring EDR Tools for Effective Detection
---

DFIR is the set of methodologies, tools, and procedures used to investigate and respond to a security breach or incident. EDR plays a central role in tasks such as threat detection, isolation of affected systems, malicious activity analysis, and root cause analysis.


---
## EDR Configuration Strategies for DFIR


#### Monitoring and Recording

The primary purpose of EDR security solutions is to collect and record the data required to detect and respond to threats. To determine the right threat-hunting and response strategies, deciding what events your EDR product will record is critical. Analyses of the collected data can then be used for more effective threat detection.

For example, in the SentinelOne EDR solution, the policy settings allow you to determine what data is collected from an endpoint, as shown in the image below.

![](images/module-330-008.png)


With Sysmon, which is also an EDR solution, you will be able to record and monitor the following events:

- `ID 1 - Process Creation` : Logs process creation details; critical for detecting unauthorized or suspicious process activity.

- `ID 2 - File Creation Time Changed` : Logs file creation time changes; important for detecting file timestamp modification attempts.

- `ID 3 - Network Connection` : Tracks network connections made by processes, necessary to detect information leaks or malicious network traffic activity.

- `ID 4 - Sysmon Service State Changed` : Logs Sysmon service state changes; provides protection for monitoring tools against tampering.

- `ID 5 - Process Terminated` : Logs process terminations; useful for investigating processes that terminate prematurely or are affected by malware.

- `ID 6 - Driver Loaded` : Logs system driver loads; important for detecting unauthorized or malicious driver loads.

- `ID 7 - Image Loaded` : Logs image files loaded by processes; critical for detecting traces left by malware.

- `ID 8 - CreateRemoteThread` : Logs remote thread creation activity; utilized to detect malicious process injection.

- `ID 9 - RawAccessRead` : Logs raw disc read activity; necessary for monitoring data theft or malware activity.

- `ID 10 - ProcessAccess` : Logs all accesses to a process; important for detecting malware interference with other processes.

- `ID 11 - File Create` : Logs file creation activity; useful for monitoring unauthorized file creation or file manipulation by malware.

- `ID 12 - Registry Event` : Logs registry changes; essential for detecting unauthorized registry changes or malicious configurations.

- `ID 13 - Registry - Value Set` : This event is triggered when data is written to a registry key or value. Registry changes are often exploited by malware, so this event is important for monitoring potential threats in the system.

- `ID 14 - Registry - Object Renamed` : This event is triggered when the name of a registry key or value is modified. Renaming registry keys is sometimes used by malware to avoid detection.

- `ID 15 - File Create Stream Hash` : This event is triggered when a file stream is created or modified. It also contains the hash value of the file stream. It is used to verify file integrity, and detect potential malware.

- `ID 16 - Sysmon Configuration Change` : Logs Sysmon configuration changes; critical for forensic analysis to determine if security monitoring has been tampered with.

- `ID 17 - Pipe Created` : Logs the creation of named pipes; critical for detecting inter-process communication of malware.

- `ID 18 - Pipe Connected` : Logs connections to named pipes; critical for identifying malicious process communication channels.

- `ID 19 - WmiEventFilter activity detected` : Logs WMI filter activity; used to detect the use of WMI for malicious activity.

- `ID 20 - WmiEventConsumer activity detected` : Logs WMI consumer activity; critical for monitoring the interaction of malicious scripts with management tools.

- `ID 21 - WmiEventConsumerToFilter activity detected` : Logs the relationship between WMI filters and consumers; important for detection of complex malicious activity.

- `ID 22 - DNSEvent (DNS query)` : Logs DNS queries; used to detect queries to malicious domains on the network.

- `ID 23 - FileDelete` : Logs file deletion operations; essential for detecting malicious file deletion activity or attempts to delete traces.

- `ID 24 - ClipboardChange` : Logs clipboard data captures; helps detect information leaks or malicious data copying activities.

- `ID 25 - ProcessTampering` : Logs process modification or tampering; invaluable for monitoring malicious process manipulation.

- `ID 26 - FileDeleteDetected` : Logs traces of deleted files; critical for detecting traces of persistent malware and deleted data dumps.

- `ID 27 - FileBlockExecutable` : This event is generated when Sysmon detects and blocks the creation of executable files (PE format).

- `ID 28 - FileBlockShredding` : This event is generated when Sysmon detects and blocks file shredding by tools such as SDelete.

- `ID 29 - FileExecutableDetected` :  This event is generated when Sysmon detects the creation of a new executable (PE format).


---
## Threat Detection Rules

You can create specific threat detection rules against attack vectors and known threat behaviors during (or before or after) the DFIR process. For example, rules including malware signatures, anomalous behavior, and unauthorized system changes can prove effective. Suppose you are in a DFIR process investigating systems affected by a newly discovered vulnerability. In that case, you can define the IoC (Indicator of Compromise) and IoA (Indicator of Attack) you have obtained about the relevant threat actor as a custom rule on EDR and search retrospectively. This allows you to increase the scope of your investigation in the DFIR process. Again, you can create custom threat detection rules using the MITRE ATT&CK framework. This allows for methodically created rules to help speed up the time needed to investigate.

Please note that we recommend that you complete the “XDR/EDR Threat Analysis & Custom Rule” module to learn how to write custom rules for enterprise EDR solutions. 

These rules aim to detect security threats more effectively by focusing on attack vectors and known threat behavior. Here are some detailed strategies to consider to deepen this process:

In a corporate EDR solution, you can write your own custom rules. For example, in the SentinelOne EDR solution, you can enable the solution to generate alerts for activities that would not normally generate alerts or incidents by following the below steps.

You can create your own custom rules by going to the 'SentinelOne Console -> Sentinels -> Start Custom Rules' screen.

![](images/module-330-007.png)


The first step is to specify the 'Rule Name', 'Rule Severity', and 'Rule Type'.


`Note`: This example will focus on a custom rule for the 'Log Clear' activity using 'wevtutil.exe'.

![](images/module-330-006.png)


In the 'Condition' section, type the 'query' to be written and continue.

![](images/module-330-005.png)


The 'Response' section allows us to set the desired response we want from EDR when activity matching our query occurs. In this example, it has been set to detect the relevant event as a 'Threat' (if desired, the direct network quarantine option can also be applied).

![](images/module-330-004.png)


Review the custom query we wrote in the 'Summary' section and select the 'Activate rule immediately after saving' option to activate the rule immediately.

The process for creating custom rules on the SentinelOne EDR security solution has been described above.


On Windows and Linux systems, you can write your own custom rules using the Sysmon (system monitor) tool as follows.

The Sysmon configuration file is in XML format and contains detailed instructions on how to monitor the Sysmon service. The main sections, which may be of particular interest to security professionals, are as follows:

- `<Sysmon schemaversion="4.82">` : Specifies the schema version of Sysmon  in use, in this example 4.82.


- `<HashAlgorithms>*</HashAlgorithms>` : Allows all hashing algorithms to be captured, ensuring that all available hashes are calculated for each monitored file.


- `<DriverLoad onmatch="exclude">` : Captures events related to driver installation, but excludes signatures containing 'microsoft' or 'windows', ensuring that drives signed by Microsoft or Windows are not logged.


- `<ProcessTerminate onmatch="include">` : Include process termination events in the logging process.


- `<NetworkConnect onmatch="include">` : Logs network connect events, specifically if the destination port is 443 or 80, monitoring HTTPS and HTTP traffic.


- `<NetworkConnect onmatch="exclude">` : Excludes network traffic from Internet Explorer by not logging network connections from processes ending in the image name 'iexplore.exe'.


![](images/module-330-003.png)


There are also some operators you can use in the Sysmon ruleset:

- `contains`: Checks if a field contains a specific text.


- `equals`: Checks if a field is equal to a specific value.


- `startsWith`: Checks if a field starts with a specific text.


- `endsWith`: Checks if a field ends with a specific text.


- `is`: Checks whether a field fulfills a certain condition (usually Boolean).


- `greaterThan, lessThan`: For numeric fields, makes greater than or less than comparisons.


- `image`: Checks if it matches a specified file path or filename (usually used for paths).


---
## Alert Management

Optimize the management of alerts to filter out the excessive number of false positives. This will allow the threat hunters and incident response teams to focus their efforts on the real threats.

To manage the number of alerts and focus on real threats, streamline the alert prioritization process. Assign a criticality rating to each alarm based on its risk level to ensure that high-threat alarms are prioritized.

To optimize alarm management, it is important to develop strategies to reduce false positives and respond quickly to real threats. This involves continuous analysis of alarm data, strengthening threat-hunting processes, and improving incident response effectiveness.

You can access and manage alerts from the Incidents screen in the SentinelOne EDR solution.

![](images/module-330-002.png)

Sysmon has no centralized built-in solution to collect and manage events from many Sysmon endpoints. However, SIEM solutions are commonly used to collect Sysmon events and manage alarms.

In addition, improving alarm prioritization by applying a pre-defined risk assessment to each alarm enables faster resolution of high-risk alarms. In particular, you can reduce false alarm rates and maximize threat detection capacity by integrating EDR tools with up-to-date threat intelligence and focusing on real-time alarm analysis. These approaches increase the success of security operations by enabling threat hunters and incident response teams to work more effectively.


---
## Integration and Automation

Integration of EDR with other security tools (SIEM, SOAR, etc.) can enable threat intelligence exchange and automated incident response.

Integration and automation are important elements that increase the effectiveness of endpoint detection and response (EDR) security solutions. These processes allow EDR to work with other security tools, particularly SIEM (Security Information and Event Management) and SOAR (Security Orchestration, Automation, and Response) products, facilitating threat sharing and automated incident response.

You can view and analyze Sysmon logs in Wazuh as follows after they have been integrated with Wazuh.


![](images/module-330-001.png)

`API use`: The use of APIs for data exchange between security tools standardizes and simplifies communication between systems.


`Automated incident response`: Pre-defined response protocols are automatically activated when a threat is detected. For example, if a suspicious file is detected, it should be isolated.


`Sharing threat intelligence`: By integrating with systems such as SIEM and SOAR, information about detected threats is shared, allowing threats to be assessed from a broader perspective.


`Security Incident Overview`: Gathering information about security incidents from multiple sources into a single system provides a holistic view of the security situation.


---
## Conclusion

In the DFIR, EDR security solutions are critical in detecting, analyzing, and responding to breaches and threats. EDR's monitoring and logging capabilities provide the foundation for threat hunting and response strategies, while threat detection rules provide effective protection against attack vectors and known threat behaviors. By reducing false positives, alert management makes it easier to focus on real threats. In addition, the integration of EDR with other security tools such as SIEM and SOAR significantly improves the efficiency of security operations by increasing the circulation of threat data and the ability to respond to incidents automatically. This integrated approach strengthens the organization's cyber security posture by enabling a more rapid and coordinated response to security threats.


This section has covered EDR configuration strategies that should be considered and implemented for effective detection. The next section in the module will cover " `Incident Detection & Response with EDR` ".


# Incident Detection and Response with EDR
---

 EDR collects data from endpoints, detects a threat element if there is a threat element in that data, and has the ability to respond to it, making the DFIR process very convenient and time-efficient.


`Collecting Telemetry Data` : EDR collects telemetry (log files, process information, network traffic, etc.) from multiple sources, which is critical for incident analysis.


`Incident Detection` : EDR detects potential threats using methods such as behavioral analysis, signature-based detection, and artificial intelligence, protecting the system against both known malware and unknown threats such as zero-day attacks.


`Incident Response` : Once a threat is detected, EDR security solutions can take action. For example, they can terminate suspicious processes or malicious files can be quarantined.


---
## Incident Detection

Incident Detection protects an organization's information security by detecting security threats and incidents early.


`Signature-based detection`: This method uses signatures (i.e. identifying characteristics) of known threats. It relies on updated databases, such as virus definition files, to detect previously identified malware and attack techniques effectively.


`Behavioral detection`: This method identifies abnormal activity by analyzing user and system behavior profiles. It identifies anomalous activity by analyzing user and system behavior profiles, providing better protection against new or evolving threats.


`Anomaly-based detection`: This method detects anomalous behavior in areas such as network traffic, user activity and system performance. Anomaly-based detection is particularly important for detecting unknown threats and zero-day attacks.

For example, the SentinelOne EDR solution has several incident detection engines. You can see these detection engines below:

![](images/module-330-011.png)


Here is a brief description of what these engines do, and what kind of activity they can detect:


`Reputation`: Evaluates the reputation of files and applications. Through the use of reputation databases and various security sources, it checks whether items are trustworthy or not.


`Static AI`: Analyzes files and code to identify potentially malicious features. This is done by analyzing the structure and content of executable files.


`Static AI - Suspicious`: Detects files with highly suspicious and potentially malicious static characteristics, including files that are not necessarily malicious but have suspicious characteristics.


`Behavioral AI - Executables`: The Behavioural AI engine monitors the behavior of executable files in real-time, identifying malicious activity by analyzing the file's interactions on the system.


`Documents, scripts`: Detects malicious code hidden in documents and scripts, such as macro viruses or malicious scripts.


`Lateral movement`: Detects horizontal movement, monitoring movement within a network. Also detects if attackers, once inside the system, move to other systems and devices.


`Anti-Exploitation/Fileless`: Detects in-memory attacks and fileless malware. In contrast to traditional file-based threats, fileless malware does not require writing to the hard drive.


`Potentially Unwanted Applications (PUA)`: Identifies potentially unwanted applications, enabling users to identify software that offers no clear user benefit or exhibits undesirable behavior.


`Detect Interactive Threats`: Designed to detect interactive threats that require user interaction, or respond to manual commands from attackers.

These engines are the foundation of the SentinelOne EDR solution's threat detection and response capabilities and work together to protect against complex cyber threats.


---
## Incident Response

The incident response process consists of critical threat detection and response steps, enabling organizations to respond quickly and effectively to security incidents.


The first steps to be taken when a security threat is detected are as follows:


`Isolation` : The threat must be quickly isolated to prevent the spread of damage, whether it is the removal of malware-infected devices from the network or the termination of suspicious processes.


`Containment` : Basically, minimizing the damage caused or likely to be caused by the threat. It includes measures such as preventing data leakage, restricting user access and securing critical data.


`Telemetry Data Collection` : Gathering all relevant incident information immediately, including data such as system logs, user reports and network traffic.


`In-depth Analysis` : A detailed analysis of how the incident occurred, including determining the entry point used by the malware to infect the system, the systems affected, and how the threat spread.


`Root Cause Analysis` : Analysis is performed to determine the root causes of the incident, providing critical information to prevent similar incidents from occurring again.


`Incident Response` : This step involves taking the necessary actions to mitigate the impact of the incident and return to normal operations.


`System Optimization` : System updates and patches are applied to close any security gaps.


`Prevention of future incidents`: It includes the implementation of stronger security policies and procedures, the development of training programmes, and continuous risk evaluation.


The automatic policies that can be applied for Incident Response in the SentinelOne EDR solution are shown in the image below.


![](images/module-330-010.png)

In addition to automatic Incident Response, you can also manually apply Response.


![](images/module-330-009.png)

Here you can apply actions such as 'Kill&Quarantine', 'Add Blacklist', 'Apply Exclusion' or 'Isolate from Network'.

To summarize, EDR solutions allow for automatic or manual application of DFIR capabilities.


---
## Digital Forensics

Digital forensics is the process of examining and analyzing electronic data to help solve crimes and investigate security breaches in computer systems. It includes forensic data collection, timeline analysis and forensic evidence preservation.


#### Forensic Data Collection

Collecting all relevant data related to an incident in a secure and accurate manner is called forensic data collection. Endpoint Detection and Response (EDR) solutions play an important role here.


`Collecting data through EDR systems`: EDR systems collect information such as malware activity, user commands and system changes. This data can provide valuable insight into how and when an incident has taken place.


`Data Collection Techniques`: EDR data collection techniques include memory dumps, network traffic capture, and log file storage. In the forensic analysis process, these techniques are critical.


#### Preservation of Forensic Evidence

Preservation of forensic evidence is essential to ensure that the integrity and validity of the evidence are not disputed in legal proceedings.


`Ensuring the integrity of evidence`: Evidence must be preserved in its original and unaltered form, e.g. by hashing, sealing (signing) and securely storing the evidence.


`Preparing for legal proceedings`: Evidence needs to be collected, stored and presented in accordance with legal requirements in order to be used in a court of law. This process includes documentation of the evidence at each stage of the forensic analysis process.

These detailed processes ensure that forensic examiners' examinations are both technically and legally sound, and set out the standards and methods to be followed during digital forensic examinations.


The EDR and incident detection and response processes and their significance have been introduced in this section. In the next section, " `Advanced Analysis Techniques with EDR` " will be explained.

---
## Question Notes
Connect to the target machine via RDP and use the "C:\Users\LetsDefend\Desktop\sysmon.evtx" file for solving the questions below. Authenticate with:`LetsDefend`:`No Password Needed`


# Advanced Analysis Techniques with EDR
---

 EDR security solutions enhance the detection and response capabilities for security incidents, employing advanced analysis techniques. Anomaly detection swiftly identifies unusual activities, preempting potential threats. Integrating Threat Intelligence offers a comprehensive threat landscape by merging intelligence from diverse sources with EDR systems. Root Cause Investigation provides meticulous analysis of security breaches, aiding in future incident prevention. Strengthening threat-hunting and incident response processes fortifies an organization's cyber defense.


---
## Behavioral Analysis and Anomaly Detection

EDR security solutions can go beyond malware signature detection to detect anomalous behavior on endpoint devices. It uses user behavior models and machine learning algorithms to identify suspicious activity. For example, a user downloading large amounts of data outside normal business hours or executing commands not expected under normal conditions might trigger a security alert.

The execution of commands such as 'net users', 'net user add', and 'net localgroup administrators /add' with PowerShell on an endpoint is not always an anomaly in itself.

![](images/module-330-022.png)


However, if Shadow Copy Delete occurs immediately after these User Enumerate, User Add and Local Admin Group Member Add activities, the EDR solution will now identify this activity as anomalous.


![](images/module-330-021.png)

The SentinelOne EDR security solution evaluates and reports the results, based on the commands executed in the image above.

![](images/module-330-020.png)


On closer inspection, you will see that not only the Shadow Copy Delete event, but also User Enumeration, User Addition, and Local Admin Group Member Addition activities are included in the report.

![](images/module-330-019.png)


As shown in the figure below, SentinelOne EDR provides reports under various headings:

![](images/module-330-018.png)


---
## Threat Intelligence Integration

EDR security solutions can be fed with information - including information such as known malicious IP addresses, URLs, or malicious file signatures - from a variety of threat intelligence sources. Integrated threat intelligence provides analysts with the broader context of attacks, helping them make more informed decisions.

Advanced EDR solutions support integration with third-party CTI sources. Through these integrations, EDR solutions enhance the data collected by the CTI solution to produce more advanced and true positive results.


![](images/module-330-017.png)

Incidents are more accurate and easier to analyze because they are enriched with CTI-enabled information following the integration of threat intelligence.


---
## Root Cause Analysis

When a breach is detected, EDR security solutions provide a detailed context to understand how and why the incident occurred, including elements such as log files, transaction history, and network traffic analysis. These insights can be used to identify the causes of an event and to devise strategies to prevent similar events in the future.

For example, if we were to investigate a detected incident:


`Threat File` : mimikatz.zip

`Originating Process` : (the process that brought this mimikatz.zip to this system)

![](images/module-330-016.png)


When we look at the details of the incident in question (ie, when we do "threat hunting"), we find:

powershell.exe -> hh.exe -> relevant github address

We can see that the download attempt is for the “mimikatz.zip” file to be downloaded from the Github URL:

![](images/module-330-015.png)


Let's carry out a root cause analysis for a different case:

An incident has been detected and a detailed investigation has begun.

![](images/module-330-014.png)


The details of the incident are as follows:

We can see that malware was downloaded with "Certutil.exe" and later detected.

So how, by whom and when was 'certutil.exe' executed on this system?

![](images/module-330-013.png)


A closer examination of the related 'certutil.exe' activity reveals the following:

The process is run by 'httpd.exe' (i.e. the Apache web server process). Here, as an Incident Responder, it would be appropriate to draw the following conclusion:

"There is a vulnerability in the web application in question and by exploiting this vulnerability it is possible to execute commands on the server via the web application process".

In other words, in this case, the root cause of the detection of suspicious activity on the endpoint device is a web security vulnerability.


![](images/module-330-012.png)

Conducting root cause analysis for another case, where malware was detected post 'Certutil.exe' execution, reveals vulnerabilities in the web application. This endpoint-specific analysis clarifies how the threat infiltrated the system, crucial for implementing preventive measures.


---
## Conclusion

In essence, EDR security solutions empower advanced analysis during the DFIR process, enabling swift and effective responses to cyber threats. These systems support intricate threat scenario analysis, mitigating potential risks and minimizing impact. Robust data collection and analysis by EDR solutions bolster threat hunting and incident response, equipping analysts with insights to combat threats effectively.


This section introduced the advanced analysis techniques available in EDR security solutions. In the next section, " `Case Studies and Practical Scenarios` " will be covered.

---
## Question Notes
Connect to the target machine via RDP and use the "C:\Users\LetsDefend\Desktop\sysmon.evtx" file for solving the questions below. Authenticate with:`LetsDefend`:`No Password Needed`


# Case Studies and Practical Scenarios
---

Case studies and practical scenarios related to DFIR with EDR are listed below:


---
## Ransomware Attack Detection and Response

Manufacturer's EDR detects ransomware activity. The DFIR team quickly isolates the affected systems, restores the system using backups of the encrypted files, and determines the origin of the attack.


`Definition`: A ransomware attack is a type of cyberattack that uses malware to encrypt an organization's or individual's data, and demands a ransom to decrypt it.


#### Detection

The following events on systems are indications of a ransomware case:

- The sudden appearance of encrypted files in file systems.

- Unexpected changes to file names or extensions.

- Abnormal slowdown in system performance or unresponsive applications.


For example, a simulation of a ransomware case will be carried out by encrypting files with the extension ".txt" on the desktop.

![](images/module-330-032.png)


The execution of a malicious file with the name “ransomrun.exe” has been detected. The data has been encrypted as well.

![](images/module-330-031.png)

![](images/module-330-030.png)


As the EDR policy was only in detection mode, it did not prevent the execution of the executable, it just detected and reported it.

From the 'Classification' details in EDR, you can see that the type of malware is 'Ransomware'.

![](images/module-330-029.png)


---
#### Response

In response, you can:

- If the attack is detected: Immediately isolate the network to prevent the attack from infecting other systems.

- Restore data from backups.

- Do not pay the ransom and notify the authorities.

- Apply security patches regularly and keep firewall settings up to date.


Use advanced EDR software that can ensure 'kill, quarantine' actions are taken on the malicious executable. You can also use the 'remediate' and 'rollback' response functions to ensure that files modified by malware are restored to their original state.

![](images/module-330-028.png)


When the rollback action is complete, you will see that the data has been correctly restored, the relevant running process has been killed and the malware has been quarantined (status 'Kill, Quarantine').


![](images/module-330-027.png)

![](images/module-330-026.png)

If you check the relevant files in the system, you will also see that they have been restored correctly.

![](images/module-330-025.png)


To summarize, in this case, we've seen how the system was affected following a ransomware attack, and how we responded with the actions we took afterwards. Using a powerful EDR solution, we can easily analyze incidents with detection and response.


---
## Credential Dumping Detection and Response

`Definition`: Credential exfiltration is the process by which unauthorized persons or attackers acquire credentials, such as usernames and passwords, stored on systems.


#### Detection

The following events on systems indicate a case of credential exfiltration:

- Observing memory dump activities.

- Unusual attempts to escalate access or privileges by security systems.

- Unexpected authentication succeeding or failing in system logs.


In the example below, the attacker can execute commands remotely by exploiting the web application vulnerability. In this way, he was able to remotely download the "mimikatz" tool to the target system, extract this tool from the zip file, and run it with the necessary parameters to dump the passwords.

![](images/module-330-024.png)


#### Response

In response, you can:

- Isolate and investigate the affected systems.

- Immediately change the passwords of affected accounts.

- Strengthen access controls and monitoring systems.

- Establish an incident response team to manage the incident and minimize any potential damage.


---
## Detected Persistence Activity

`Definition`: By detecting persistent activity, analysts can discover methods that attackers use to regain access to systems. These activities are frequently used to create persistent access points on the system, allowing the attackers to gain access even if the system is rebooted.


#### Detection

The following events on the systems indicate persistent activity:

- Suspicious applications added to startup folders.

- Unexpected changes to the registry or scheduled tasks.

- Unauthorized changes to system configuration files.


You can see the events of adding a user and adding the added user to the Administrators group for persistence on a compromised system in the system logs below.

![](images/module-330-023.png)


#### Response

In response, you can:

- Immediately isolate systems with suspicious or unauthorized changes.

- Clean up malicious configurations by performing system restores or clean installations.

- Review and strengthen firewall and network monitoring systems.

- Enable monitoring and alerting systems to quickly detect similar attempts.

- Examine the events of the relevant user accounts and delete the user account after taking the system image.


This module concludes here.


# DFIR with EDR (Quiz)
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/dfir-with-edr"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


