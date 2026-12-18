<!-- htb-academy-module: 396 -->

# Introduction
---

It is impossible to achieve 100% security given that new vulnerabilities emerge daily. Although implementing security best practices such as access control lists, permissions, system hardening, patches, and firewalls can help protect systems, determined hackers can still compromise them if given enough time.

As a security professional, it's crucial to adopt the mindset, "What can I do if someone bypasses all my security measures?" It is essential to be prepared for the possibility of security breaches and to have a strategy in place for when security controls fail.

It's crucial to ensure your company has effective logging and auditing mechanisms in place so that any unauthorized activity can be detected through log and audit files.

In this module, we'll explore auditing and logging and discuss tools available to monitor network activity.


#### Table of Contents

- Monitoring with IDS

- Monitoring Commands and Tools

- Monitoring Commands and Tools - 2

- Auditing and Logging

- Recap of Monitoring and Auditing for Security+

The next section will cover `Monitoring with IDS`.


# Monitoring with IDS
---

A key aspect of the monitoring activity is the use of intrusion detection systems (IDS) on the network. Below are some of the key points about each type:

- `Host-based IDS (HIDS):` Installed on a single system, it monitors activity on that system. A HIDS typically detects suspicious activity by analyzing system logs.

- `Network-based IDS (NIDS):` Monitors network traffic and analyzes it to identify suspicious patterns. A NIDS compares traffic against known attack signatures.


![](images/module-396-002.png)

( Image Source : https://www.temok.com/blog/nids-vs-hids/ )


For the Security+ exam, remember to distinguish between these types of IDSs. A host-based IDS focuses on the activity of a single system, while a network-based IDS monitors all network traffic.

An IDS can detect intrusions based on signatures or anomalies:

- `Signature-based Monitoring:` Captures activity and compares it to a database of known malicious patterns (signatures). For example, a system might alert you if it detects multiple SYN messages from a single IP to different ports on a target system in a short period of time, indicating a potential port scan. The advantage of this method is the low rate of false positives because it looks for specific known threats.

- `Anomaly-based Monitoring:` Establishes what normal activity looks like (a baseline) and flags anything out of the ordinary as suspicious. This is known as behavior-based anomaly monitoring. The system learns normal patterns based on user behavior. While it doesn't require preconfigured definitions of suspicious activity, this method can produce many false positives because anything out of the ordinary is considered a potential threat.


![](images/module-396-001.png)

( Image Source : https://www.researchgate.net/figure/Signature-based-detection-vs-anomaly-based-detection-the-console-By-default-Snort-only_fig2_362776840 )


In addition to the above, honeypots are also relevant. A honeypot is a decoy system designed to attract attackers. It is hardened to make intrusion difficult and includes extensive logging and auditing to track the attacker's activities.

Alternatively, a single file can be used as bait, also known as a honey file. For example, a file named "password.txt" can be placed on a system's desktop to bait an attacker. By auditing this file, you can track when and by whom it is accessed.

The next section in the module will cover `Monitoring Commands and Tools`.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/monitoring-with-ids"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Monitoring Commands and Tools
---

Beyond automated intrusion detection systems, security professionals should be proficient with various manual monitoring tools. As you develop system expertise, these tools will become increasingly valuable for identifying and addressing security issues.


---
## Useful System Commands

Every operating system provides built-in commands for troubleshooting and security monitoring. Below are key Windows commands for effective system monitoring:


#### Windows Commands

Several Windows commands are useful for monitoring system activity. Becoming familiar with these commands will increase your ability to effectively monitor Windows systems.

`netstat` : This command displays details of protocol connections. For instance, using “netstat -n” allows you to view TCP connections in a numeric format, displaying IP addresses and port numbers instead of names. The “netstat -na -o” command is particularly useful for viewing all listening ports on the system, along with the process ID (PID) of the program that opened the port. Here are the command you should practice:

```shell
C:\> netstat -an
```

![](images/module-396-005.png)

( Image Source : https://amaotaiwo08.medium.com/netstat-utility-explained-589cef76fe42 )


`net session` : This Windows command shows the computers connected to your system through Windows file sharing. It provides the IP addresses of connected clients and the usernames they used to authenticate.


![](images/module-396-004.png)

( Image Source : https://www.lifewire.com/net-command-2618094 )


`tasklist` : This command is great for monitoring the processes running on your system. When you use “netstat -ano”, it shows the process ID (PID) of the program that opened each port. You can then use the “tasklist” command to identify the executable file associated with that PID. This helps in pinpointing which program is responsible for specific network activities.


![](images/module-396-003.png)

( Image Source : https://medium.com/@boutnaru/the-windows-process-journey-tasklist-exe-149d99caf5a9 )


By combining “netstat” and “tasklist”, you can effectively trace network connections back to the specific processes responsible for them, enhancing your ability to monitor and troubleshoot your system.

`taskkill` : This command allows you to terminate processes running on your system. You can use taskkill to forcefully end a process if you determine it’s causing performance or security issues. Without the “/F” parameter, Windows will prompt you to save open documents in the application before closing it. Use “/F” only if you’re certain you want to terminate the process immediately without saving data. The “/IM” parameter lets you specify the name of the process you want to terminate.

```shell
C:\> taskkill /IM [program_name]
```

```shell
C:\> taskkill /PID [process_id] /F
```

`whoami` : This command shows the currently logged in user name. It's useful for determining which user account is active, especially when troubleshooting access control issues. You can also use the “/groups” parameter to list the groups you belong to or the “/LOGONID” parameter to view your logon ID.

```shell
C:\> whoami
```

```shell
C:\> whoami /groups
```

```shell
C:\> whoami /LOGONID
```

Using "taskkill" helps manage processes that may be problematic, while "whoami" provides important user information that is critical for troubleshooting and security auditing.

`net statistics` : This command is useful for monitoring your server's activity. Using “net statistics server”, you can view details such as the number of sessions accepted, password violations (failed login attempts), permission violations (access attempts denied due to insufficient permissions), and print jobs spooled to the system.

```shell
C:\> net statistics server
```

For information about client software and network resource requests on your system, use the “net statistics workstation” command. This command also provides information about failed network resource requests.

```shell
C:\> net statistics workstation
```

These commands help you keep a close eye on your server and workstation activity so that you can more effectively identify and resolve security and performance issues.

The next section will cover `Monitoring Commands and Tools - 2`.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/monitoring-commands-and-tools"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Monitoring Commands and Tools - 2
---

Several Linux commands are available for monitoring system activity. Below are some of the most commonly used commands:

`ps` : The ps command displays a list of currently running processes, similar to the tasklist command in Windows. To view all running processes with detailed information, use:

```txt
ps aux
```

This command provides a comprehensive list, including user, process ID (PID), CPU and memory usage, and the command name.


![](images/module-396-006.png)

( Image Source : https://stackoverflow.com/questions/52576609/what-is-the-command-bash-after-running-ps-aux-grep-bash )


`kill` : If an unwanted running process is identified, it can be terminated using the “kill” command. The syntax for terminating a process with a specific PID (e.g., 3139) is as follows:

```txt
kill 3139
```

![](images/module-396-007.png)

( Image Source : https://www.geeksforgeeks.org/kill-command-in-linux-with-examples/ )


`ls` : The “ls” command lists files in a directory. Adding the “-l” parameter provides a detailed view, including permissions, ownership, size, and modification time.

```txt
ls -l
```

![](images/module-396-008.png)

( Image Source : https://medium.com/@cscurvin1/what-happens-when-you-type-ls-c-7f6621a9d92b )


`last` : It shows the last login times for users. It's useful for monitoring user activity:

```txt
last
```

`lastlog` : It displays the last login time for all users on the system, helping you track user access:

```txt
lastlog
```

These commands are crucial for monitoring processes, files, and user activity on a Linux system. With them, you can effectively manage and secure your environment.


---
## SNMP

The Simple Network Management Protocol (SNMP) has long been a standard for managing and monitoring network devices. SNMP can gather detailed information about a device's status, including memory and processor usage and the number of users connected. It also collects data about the device's configuration and settings. To use SNMP to monitor or manage a device, the device must support SNMP, which most routers, switches, and printers do.

Administrators use an SNMP application to connect to SNMP-enabled devices and retrieve information. For security, it is critical to use SNMPv3, the most secure version of SNMP. While SNMPv1 had minimal security, transmitting usernames and passwords in clear text, SNMPv2 offered some improvements. However, SNMPv3 provides the best security by encrypting credentials and using security models to configure policies.


---
## Performance Monitor

Monitoring a system includes using tools to identify performance-related issues. Windows systems offer a robust tool called Performance Monitor, for this purpose. “Performance Monitor” allows you to add counters to monitor various system characteristics. For example, the “% Processor Time” counter shows the percentage of CPU usage at any given time.


![](images/module-396-011.png)

( Image Source : https://www.mssqltips.com/sqlservertutorial/9182/analyze-windows-performance-monitor-counters-using-perfmon/ )


When monitoring system performance, focus on four key areas: memory, disk, processor, and network interface.


---
## Linux System Monitor

Linux also has a performance monitoring tool, accessible via the System menu under Administration, called the System Monitor. The System Monitor has three tabs:

- `Processes` : Displays a list of running processes and their process IDs. You can kill a process using the End Process button.

- `Resources` : Shows line graphs of memory usage, processor usage, and network activity history.

- `File Systems` : Displays available file systems and their associated devices.


![](images/module-396-010.png)

( Image Source : https://www.ubuntubuzz.com/2021/05/how-to-use-ubuntu-system-monitor.html )


---
## Sniffer

A protocol analyzer, also known as a network sniffer, is an excellent tool for monitoring network traffic. While the two terms are often used interchangeably, a protocol analyzer may focus on a specific protocol, while a network sniffer captures and analyzes all network traffic regardless of the protocol used.

Some of the most popular network sniffers are Wireshark and Microsoft Network Monitor.

- `Wireshark` : A widely used, free tool available for download at http://www.wireshark.org [www.wireshark.org](http://www.wireshark.org) . It can be installed on various platforms, including Windows and Linux.

- `Microsoft Network Monitor` : The last version released was 3.4, after which Microsoft discontinued its development.

These tools allow you to capture and analyze network packets, helping you to effectively diagnose and troubleshoot network problems.


---
## Syslog

Syslog is an industry-standard protocol used to centralize log messages from different systems, devices, and applications. By configuring syslog on your switches, routers, servers, firewalls, and intrusion detection systems (IDSs), you can send logged events to a central syslog server. This centralization allows for efficient log review and management.

Syslog's ability to aggregate logs from multiple sources into a single location makes it an invaluable tool for monitoring and troubleshooting network and system problems.


#### Syslog Message Types and Log Levels

Syslog messages are categorized into different log levels, each representing the severity of the message. Here is a table showing the common syslog log levels and their corresponding messages:


![](images/module-396-009.png)

( Image Source: https://last9.io/blog/what-are-syslog-levels/ )


These log levels help you prioritize and respond to log messages based on their severity, ensuring that critical issues are addressed promptly.


---
## SIEM

Security Information and Event Management (SIEM) systems are software products that enable real-time monitoring of security information and events from a single system. They provide centralized monitoring and reporting across multiple devices on the network, providing a comprehensive view of security-related activity.

SIEM systems provide several features that facilitate centralized monitoring of security events, including:

- `Log Aggregation` : Collects log files from multiple systems and network devices, allowing them to be analyzed in one place.

- `Correlation` : Compares events from different log files to link them together as security-related events.

- `Automated Alerting and Triggers` : Sends alerts based on specific events configured by the administrator that occur within the log files.

- `Time Synchronization` : Ensures that time is synchronized across devices so that security events are recorded consistently.

- `Event Deduplication` : Reduces redundancy by preventing the same event from being logged multiple times, saving log space.

- `Logs/WORM` : Utilizes a write-once, read-many (WORM) approach, ensuring log entries are written once but can be read many times.


---
## SOAR

When discussing enterprise security event monitoring solutions, it's important to consider Security Orchestration, Automation, and Response (SOAR). SOAR is more than just a monitoring tool; it is a truly good security management solution. It focuses on three main areas: threat and vulnerability management, security incident response, and security operations automation.

Key features and benefits of SOAR include:

- `Threat and Vulnerability Management` : Collects security event data from various sources to identify and manage threats and vulnerabilities.

- `Security Incident Response` : Detects security threats and coordinates an automated response to mitigate them.

- `Security Operations Automation` : Streamlines and automates routine security operations, improving efficiency and consistency.

SOAR helps organizations not only detect security threats, but also automate responses to those threats, enabling faster and more effective remediation.

The next section of the module will cover `Auditing and Logging`.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/monitoring-commands-and-tools-2"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Auditing and Logging
---

As a security professional, it's important to evaluate the level of auditing and logging enabled on your systems and applications. Here's a brief overview of the difference between the two:

- `Auditing` : Monitoring specific actions on a system or application for security purposes. For example, you might audit user account management on a system or the deletion of customer records in an application.

- `Logging` : Recording all activities that occur in an application or on a system. For example, you can log all requests to a website and review these logs later.


---
## Configuring Auditing

As a security professional, it's important to enable auditing on all critical systems and devices and determine the scope of the configuration. Proper training on how to review and archive audit logs is vital for future reference. Here are the four key steps to configuring auditing:

- `Decide Which Events to Audit` : Identify the specific events you need to audit. It could be user logins, file accesses, or system changes. Be selective, as auditing too many events can generate excessive data and obscure critical information.

- `Determine Event Importance` : Decide whether you need to audit both successful and failed attempts for each event. This will help you focus on what's necessary for security analysis.

- `Configure Auditing` : Set up auditing based on the policies you have defined. In Windows, you can configure auditing through local security policies or deploy settings across multiple systems through group policies in Active Directory.

- `Review Audit Logs Regularly` : Review collected audit logs on a regular basis to ensure that the auditing configuration is effective and that any anomalies or problems are addressed promptly.


---
## Configuring Auditing in Windows

To implement auditing in Windows, use one of the following tools, depending on your needs:

- `Local Security Policies` : Access via “Start -> Administrative Tools -> Local Security Policies” to configure auditing on a single, standalone system.

- `Domain Controller Security Policy` : Access via “Start → Administrative Tools → Domain Controller Security Policy” to configure auditing on all domain controllers.

- `Domain Security Policy` : Access via “Start → Administrative Tools → Domain Security Policy” to configure auditing across all systems in the Active Directory domain.


![](images/module-396-012.png)

( Image Source : https://www.lepide.com/how-to/audit-who-logged-into-a-computer-and-when.html )


---
## Linux Auditing

In Linux, activity auditing is managed by the syslogd daemon. A daemon is a background program that runs continuously on a system, similar to a Windows service. The syslogd daemon reads its configuration from “/etc/syslog.conf” to decide what activity to monitor and whether to alert administrators about suspicious events.

Linux administrators have access to several useful commands for monitoring system activity:

- `last` : Lists users who are currently logged in.

- `lastlog` : Displays the last login time for all users.

Here are some key log files in Linux:

- `/var/log/faillog` : Records failed login attempts. Use the “faillog” command to view this information on most Linux distributions.

- `/var/log/lastlog` : Provides a list of users and their last login times. The “lastlog” command displays the contents of this file.

- `/var/log/wtmp` : Logs user logins and logouts. You can view this log with the “last” command.

- `/var/log/messages` : Contains details about various system events.

- `/var/log/auth.log` : Used by some Linux distributions to record authentication attempts and events.

Enabling auditing on a system and critical applications is essential, but it's equally important to review the logging levels across all systems and applications. Logging captures both access and activities related to specific services or devices.

In Windows, logs for various services, including FTP, web, and mail services, are stored in the “C:\windows\system32\logfiles” directory.


---
## Audit Focus

It is important to ensure that auditing and logging are enabled for all critical applications and devices, and to explore auditing and logging capabilities for different areas of the network. Here are additional areas where auditing or logging should be enabled:

- `Security Applications` : Make sure any security devices or applications have auditing capabilities enabled. Most will allow you to track who has accessed the device and record any administrative changes.

- `DNS` : Enable auditing for DNS changes, as this area is often targeted by attackers aiming to redirect users to malicious sites.

- `Performance` : Performance problems can indicate security issues. For example, if a system is unusually slow, it could be due to a virus or unauthorized use. Use performance monitoring tools to determine the cause of any slowdowns.

- `Access` : Many devices and services provide logs of user access. This information can be critical in tracking who had access during incidents such as theft or other unauthorized activity.

- `Firewalls` : Regularly review firewall logs to monitor traffic passing through the firewall, including source IP addresses and reasons for dropped packets.

- `Antivirus` : Check antivirus logs to confirm that software updates are occurring as expected and to monitor for detected threats.

- `Proxy Servers` : Proxy server logs provide detailed information about Internet usage, including the sites users are visiting.

- `Wireless Access Points` : For wireless routers, review logs for security-related events and enable logging to track Internet activity of internal users.

- `User Access and Rights Review` : Periodically review user rights and permissions on the system. This includes reviewing user rights assignments and administrative group memberships to ensure proper access controls.

- `Storage and Retention Policies` : Companies often have policies that require the retention of documents and e-mail for specific periods of time. Review these policies to ensure compliance and confirm that they are being followed by all employees.

- `Group Policies` : Use group policies to enforce auditing across the entire network from a central location. Group policies allow you to enable auditing and manage the Security log size to prevent it from becoming too full and ceasing to record events.

For exam preparation, remember that firewall logs are typically used to monitor inbound communications, while proxy server logs are used to track user internet activity.

The next section will cover `Recap of Monitoring and Auditing`.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/auditing-and-logging"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Recap of Monitoring and Auditing
---

## Key Takeaways on Monitoring Systems

In this module, you learned about the critical role of monitoring systems and the various tools available for tracking activity on a system or network.

﻿Here are the key takeaways to keep in mind:

- `Enable Logging for Core Services:` Ensure that logging is enabled for core services such as Web and FTP on servers and devices.

- `Log Activity on Network Devices:` Ensure that devices such as firewalls, proxy servers, and wireless access points have logging enabled to track their activity.

- `Configure and Assess Auditing:` Set up auditing on your systems and regularly review the auditing settings to confirm they remain active and have not been disabled by administrators.

- `Use Local and Group Policies for Auditing:` On Windows systems, use local security policies for standalone systems and group policies to configure auditing across multiple systems in an Active Directory environment.

- `Monitor System Health with Performance Monitor:` Use Windows Performance Monitor to keep an eye on system health, including processor and memory usage.

- `Employ Packet Sniffers for Network Traffic Analysis:` Use tools such as Message Analyzer/Network Monitor and Wireshark to analyze network traffic and identify any security issues.

- `Leverage Command-Line Utilities:` Both Windows and Linux offer command-line tools to help with system monitoring and activity analysis.

By reviewing the topics covered in this section, you'll be well prepared for monitoring-related questions on your exam.


---
## Monitoring with IDS

Monitoring systems involves tracking activity to ensure security and performance. Here’s an overview of key concepts and tools:


#### Host-Based IDS vs. Network-Based IDS

- `Host-Based IDS (HIDS):`Monitors activities on a specific system.

- `Network-Based IDS (NIDS):`Monitors activities across the entire network.


#### Signature-Based vs. Anomaly-Based Systems

- `Signature-Based Systems:`Detects suspicious activity based on known signatures or patterns.

- `Anomaly-Based Systems:`Identifies deviations from normal behavior, but may generate false positives or “false alarms” due to unfamiliar activity.


---
## Monitoring Commands


#### Windows Commands

- `netstat`and`net session”:`Show current connections to your system.

- `tasklist:`Lists running processes.

- `net user:`Displays a list of user accounts.

- `net share:`Shows shared folders.

- `taskkill:`Terminates a running process.


#### Linux Commands

- `ps:`Lists running processes.

- `kill:`Terminates a process.


---
## Auditing and Logging

- `Auditing:`Tracks security-related events.

- `Logging:`Records all activity, regardless of its nature.


#### Configuring Auditing in Windows

- Use security policies to set up and configure events for auditing.

- Regularly review the Security log in Event Viewer.


#### Enabling Logging

- Investigate and enable logging for all services and devices on the network, including applications such as databases and mail servers.


# Monitoring and Auditing
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/monitoring-and-auditing"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


