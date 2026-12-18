<!-- htb-academy-module: 333 -->

# Introduction
---

Today's organizations face a wide range of security threats that can disrupt operations, compromise sensitive data, and damage reputations. Understanding these threats-and implementing effective mitigation strategies-is critical for both real-world security and CompTIA Security+ certification.


This module covers the major security threats organizations face, from cyber attacks (e.g., malware, phishing, ransomware) to physical security vulnerabilities. You'll learn proactive defense measures to mitigate risk and build organizational resilience.


# System Vulnerabilities and Security Measures
---

Recognizing different threats to a system is an essential skill for any security professional, and this knowledge is heavily tested in the CompTIA Security+ certification exam. This module will examine common threats affecting various devices and systems, including the different types of malicious software you need to know for the exam.

In this section, you will learn why these vulnerabilities exist and what proactive measures you can take to reduce risks within a system. Our primary focus will be on vulnerabilities found in on-premises systems (those hosted on your local area network or LAN) rather than cloud-based environments. However, if your organization utilizes cloud resources, it is equally critical to understand the unique vulnerabilities associated with cloud infrastructure.


---
## Zero-Day Vulnerabilities: A High-Risk Threat

One of the most critical vulnerabilities to understand is the zero-day vulnerability. The term refers to a security flaw that is unknown to the software vendor, meaning no official patch or fix is available. When attackers exploit such a vulnerability, it results in a zero-day attack, which is particularly dangerous because defenses are not yet in place.


To protect against zero-day threats, organizations should implement a layered security approach, including:

- `Regular Patching`: Ensure all systems and applications are up to date to minimize exposure.

- `Application-layer Firewalls`: Deploy firewalls that filter traffic at the application level to block malicious activity.

- `Intrusion Prevention Systems (IPS)`: Use IPS solutions to monitor network traffic, detect suspicious behavior, and prevent attacks in real time.


---
## How Do Vulnerabilities Arise?

Vulnerabilities—weaknesses in a system that attackers can exploit—can emerge from multiple sources. Below, we break down the most common causes:


#### Weak Configuration

Poor configuration is a leading cause of system vulnerabilities. Key examples include:

- `Open Permissions`: Failing to restrict access properly can leave systems exposed. Always ensure guest or anonymous accounts cannot modify critical data.

- `Unsecure Root Accounts`: Default administrator accounts (e.g., Linux’s root or Windows’ Administrator) should be renamed, secured with strong passwords, and limited in number.

- `Errors`: Configuration errors can leave the system open to attack. For example, not limiting zone transfers on a DNS server could expose DNS data to attackers.

- `Weak Encryption`: Data—both at rest (stored) and in transit (being transmitted)—must use strong, modern encryption standards.

- `Unsecure Protocols`: Always opt for secure protocol versions (e.g., HTTPS over HTTP, SSH over Telnet).

- `Default Settings`: Examine the default configuration of a system or application and look for settings that could put the system at risk. For example, older versions of Windows Server had Microsoft web server software installed by default, making it vulnerable to web attacks. Administrators should remove unneeded web server software after installation.

- `Open Ports and Services`: Reduce the attack surface by disabling unused services and ports.


#### 3rd Party Risks

Collaborating with external vendors introduces additional vulnerabilities:

- `Vendor Management`: The way a vendor manages its products can introduce vulnerabilities into your environment. For example, how does a vendor's system integrate with your network? Does it use secure protocols? Does it require an account on the network? If a product is old, the vendor may no longer support it. A product without support won't get patched, which can leave you open to zero-day attacks.

- `Supply Chain`: If you work with a vendor that doesn't follow security best practices, you could end up with a compromised product that you connect to your network.

- `Outsourced Code Development`: Non-secure application code is a major source of vulnerabilities. Outsourcing development to a company that doesn't follow secure coding practices can make your applications insecure.

- `Data Storage`: You may store data with a third party, such as for backups. Make sure the third-party company secures the system that stores your data. Also, make sure your data is encrypted and only your company can decrypt it.


#### Patch Management

Not having a patching strategy is a major cause of vulnerable systems, as patches provide security fixes for known vulnerabilities. Ensure that the following patches are applied on a regular basis:

- `Firmware`: Update the firmware on devices such as servers, routers, switches, and other hardware within your company.

- `Operating System (OS)`: Regularly patch the operating system and consider using patch management software to automate patch deployment.

- `Applications`: Ensure applications are patched. A vulnerability in an application can make the entire system vulnerable to attacks.


#### Vendor Support

Legacy systems are something to look out for on the network because many are no longer supported by the vendor, which means they are likely no longer patched. In addition, a legacy system may use older, non-secure protocols. If you have legacy systems on your network, consider putting them on their own network segment to reduce the risk of attack.


---
## Potential Impacts of Unaddressed Vulnerabilities

Failing to manage system vulnerabilities can have severe consequences, including:

- `Data Loss`: Attackers may delete or encrypt data (e.g., ransomware attacks).

- `Data Breaches`: A data breach occurs when an unauthorized person gains access to confidential information. Also known as a data leak or data spill, a data breach can include information such as health records, financial data, and intellectual property. The impact can be catastrophic due to the cost of investigation and recovery, as well as the potential damage to your company's reputation.

- `Data Exfiltration`: This occurs when someone transfers data from a computer or network without permission. Sensitive data that could be targeted includes financial data (such as credit card numbers), personally identifiable information (PII), and user names and passwords. To prevent this, you can disable USB ports to prevent the use of portable storage devices, or use data loss prevention (DLP) features to prevent sensitive data from being copied or emailed outside the organization.

- `Identity Theft`: Compromised personal data can be used for fraudulent activities.

- `Financial Loss`: Vulnerabilities can cause financial loss for a number of reasons. They allow attackers to crash production systems, resulting in lost revenue, as well as the cost of recovering systems and the intangible cost of reputational damage.

- `Damage to Reputation`: If a vulnerability is exploited, leading to a system compromise, it could damage the company’s reputation. Customers may stop doing business with the company if they feel their data is not secure.

- `Availability Loss`: A vulnerability could result in the loss of availability of a system or service. For example, a vulnerability in a back-end database could prevent an e-commerce web application from displaying products or taking online orders.


`Note`: Remember that data exfiltration is the unauthorized transfer of data from a computer. You can reduce the risk of data exfiltration by disabling USB drives and using data loss prevention (DLP) solutions.


Systems and networks can be compromised in many ways, but most exploits and attacks focus on a few identifiable security issues that we can address. In this module, you will learn strategies for troubleshooting common security issues and understand typical results of various security technologies. You will also explore common security frameworks and guidelines that organizations use to shape their security strategies.

The Security+ certification exam expects you to understand common causes of security incidents, such as hackers exploiting systems, users accidentally or intentionally deleting files, or users emailing sensitive data outside the organization.


---
## Weak Configuration or Misconfiguration

Many security incidents are the result of misconfiguration or weak security settings. For example, a small business might set up a wireless network using a router without changing any of the default settings. Here are some common misconfigurations that cause security problems:

- `Unencrypted Credentials/Cleartext`: Many Internet technologies and protocols do not encrypt network traffic by default, including usernames and passwords. Use encryption technologies such as SSL/TLS, VPNs, and secure versions of protocols whenever possible.

- `Logs and Event Anomalies`: Review event logs for anomalous events. Investigate any suspicious activity. Make sure logging is enabled and you know where logs are stored for your systems and devices.

- `Permission Issues`: Not setting proper permissions on resources is a common reason for successful internal attacks. Regularly review resource permissions and apply the principle of least privilege.

- `Access Violations`: An access violation occurs when unauthorized users gain access to a system. Require authentication before accessing a network or system, and ensure that login traffic is encrypted. Configure resource permissions to prevent unauthorized access.

- `Certificate Issues`: Certificates contain keys that encrypt communications. Use certificates to secure Web, e-mail, and server-to-server traffic. Ensure that certificates are valid (not expired or revoked) and issued by a trusted Certificate Authority (CA).


This section introduced various aspects of vulnerability management and common security issues, including zero-day vulnerabilities, weak configurations, third-party risks, and more. The next section continues with an exploration of strategies for managing data exfiltration, device misconfigurations, employee issues, and application security.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/system-vulnerabilities-and-security-measures"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Key Threats and Mitigation Strategies
---

## Data Exfiltration

Data exfiltration occurs when someone transfers data from a system without authorization. To prevent it, disable USB ports or use Data Loss Prevention (DLP) features to block sensitive data from being copied or emailed outside the organization.


---
## Misconfigured Devices

Misconfigured devices are a common entry point for attackers. Ensure proper configuration of the following:

- `Firewall`: Segment the network and verify rules to prevent unauthorized access to restricted segments. Ensure each firewall is set up correctly to control traffic to its specific segment.

- `Content Filter`: Content-filtering devices control Internet access. Enforce correct rules to block unsafe websites that could execute malicious code.

- `Access Points`: Secure wireless routers and access points with MAC filtering, WPA2/WPA3 encryption, strong encryption keys, and changed default admin passwords.

- `Weak Security Configurations`: Review all security settings, including access control lists (ACLs), passwords, encryption keys, algorithms, and filtering features, to avoid vulnerabilities like weak encryption methods.


---
## Employee Issues

Even with strong security measures, untrained employees can introduce risks. Address insider threats and reinforce security awareness:

- `Policy Violation`: Security incidents often occur due to employees violating company policies. Educate employees on these policies, explaining their importance and how they protect company assets. Understanding reduces the likelihood of policy violations.

- `Insider Threat`: Use authentication, permissions, and access control lists to manage employee access. Deploy anti-malware software to protect internal systems from viruses.

- `Social Engineering`: Train employees to recognize phishing, baiting, and other social engineering tactics.

- `Social Media`: Educate employees on what information can and cannot be shared on social media. Restrict sharing workplace photos or sensitive data that could be exposed in the background.

- `Personal Email`: Employees may use personal email accounts at work, posing a risk of data being emailed outside the company. Enforce DLP policies to block unauthorized data transfers. Restrict personal cloud storage access via firewalls or content filters.


---
## Application Security

Security in software is crucial. Consider these key issues related to applications:

- `Unauthorized Software`: Establish strict policies for allowed software on corporate systems. Application whitelisting defines what software can run. Tools such as Windows AppLocker help enforce this policy.

- `Baseline Deviation`: A security baseline is a set security state that systems must maintain. Any changes that could weaken security should be reviewed and closely monitored. Use technologies such as PowerShell Desired State Configuration (DSC) to prevent changes that deviate from the baseline.

- `License Compliance Violation (Availability/Integrity)`: Failure to comply with software licensing can result in fines. Use tools to track software installations and ensure that you do not exceed the number of licensed installs.

- `Asset Management`: Maintain system security by keeping systems up to date. Centralized management is key. Use tools such as Group Policy Objects (GPOs) and Microsoft Endpoint Configuration Manager (MECM) to manage configurations, patches, drivers, and applications.

- `Authentication Issues`: Ensure that applications are securely configured for authentication to prevent attackers from intercepting authentication traffic. Use unique accounts for applications, not default accounts such as System or "sa" when connecting to a database.


---
## Analyzing and Interpreting Outputs

Various security technologies provide output that can help you identify and respond to potential security incidents. Here's how to interpret output from various security technologies:


#### HIDS/HIPS (Host-based Intrusion Detection/Prevention Systems)

- `Output`: Notifications of potential threats within applications or via designated emails.

- `Action`: Review the date, time, event source, and account involved to assess if configuration changes are needed.


#### Antivirus

- `Output`: Logs and notifications on scan results, including malware found, infected file names, and actions taken (e.g., quarantine).

- `Action`: Monitor for malware detection and response activities.


#### Advanced Malware Removal Tools

- `Output`: Detailed notifications on detected malware, actions taken (removal/quarantine), and status updates.

- `Action`: Analyze the detailed malware information and ensure effective containment.


#### Patch Management Tools

- `Output`: Reports on required patches, deployment status, and notifications of failed patch applications.

- `Action`: Ensure all systems are up-to-date with critical patches and investigate failures.


#### UTM (Unified Threat Management) Systems

- `Output`: Suspicious traffic alerts, blocked virus/spam reports, and content filter violation summaries.

- `Action`: Review alerts and reports to maintain network security and compliance.


#### DLP (Data Loss Prevention) Solutions

- `Output`: Alerts or messages when attempts to transfer sensitive data are blocked (e.g., USB copy, email send).

- `Action`: Configure policies to prevent unauthorized data transfers and monitor policy violations.


#### DEP (Data Execution Prevention)

- `Output`: System status on DEP configuration, indicating protection level (0 - always off, 1 - always on, 2 - on for Windows binaries, 3 - on for all programs/services).

- `Action`: Verify DEP settings to prevent malicious code from executing in memory.


#### Web Application Firewall (WAF)

- `Output`: Logs of blocked malicious traffic and allowed requests to web applications.

- `Action`: Review firewall logs to detect and respond to potential web-based attacks.


Understanding and effectively interpreting the output of these security technologies is critical to maintaining a secure IT environment and responding quickly to security incidents.


---
## Cloud vs On-Premises

When transitioning to cloud environments, it's critical to address vulnerabilities that can arise from configuration errors. Key considerations for cloud-based vulnerabilities compared to on-premises setups:


#### Open Ports

- `On-Premises`: Avoid opening unnecessary ports on LAN devices to mitigate external threats.

- `Cloud`: Similarly, ensure that virtual machines (VMs) or applications in cloud environments do not have unnecessary ports open. For example, use the Azure Bastion host rather than opening RDP ports directly on each VM.


#### Authentication Methods

- `On-Premises`: Typically secured within LAN boundaries, authentication can be based on local networks or domain controllers.

- `Cloud`: Due to global accessibility, enforce multi-factor authentication (MFA) for cloud applications. MFA increases security by requiring additional verification (e.g., SMS code) for logins, reducing the risk of unauthorized access.


#### Conditional Access Policies

- `On-Premises`: Limited to local network policies, often controlled by Active Directory (AD) group policies.

- `Cloud`: Utilize conditional access policies to enforce stricter security measures based on user attributes, device state, and location. This helps mitigate risks associated with weak passwords or compromised accounts accessing cloud resources.


#### Privilege Management

- `On-Premises`: Manage user privileges locally or through domain controllers, limiting access based on role-based access control (RBAC).

- `Cloud`: Be vigilant against granting excessive privileges within cloud environments. Avoid adding unnecessary users to highly privileged roles such as global administrators, which could lead to unauthorized access or configuration changes.


This section explored strategies for managing data exfiltration, device misconfiguration, employee issues, and application security. The next section will cover physical security.

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/key-threats-and-mitigation-strategies"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Physical Security Threats
---


As we delve into the topic of physical threats, it’s important to understand the real-world risks organizations face. This section covers common physical threats to systems and devices, along with strategies to mitigate them.


---
## Snooping

A common physical threat is snooping, in which unauthorized individuals gain access to confidential information through various means. For example, hackers may dumpster dive to retrieve discarded documents that could be used maliciously. In addition, employees may engage in unauthorized snooping by rummaging through other people's desks or filing cabinets, potentially exposing sensitive information.

To mitigate the risk of snooping attacks, it is essential to implement a clean desk policy. This policy requires that sensitive documents are not left unattended and are properly secured when not in use. In addition, storing sensitive information in locked filing cabinets in secure areas helps prevent unauthorized access.

![333_image4_1.jpg](images/module-333-003.jpg)
( Image Source : https://telanganatoday.com/is-someone-snooping-on-your-phone )


Also, all documents should be shredded before disposal to prevent snooping or dumpster diving.

Educate all employees in your company about the importance of shredding all documents before disposal. Never throw unshredded documents directly into the trash or recycling bin.


---
## Asset Lost

Many physical security risks stem from lost or stolen equipment, such as laptops or mobile devices (smartphones, tablets, etc.). Companies often enforce policies that require employees not to leave company laptops or mobile devices in plain view in vehicles to prevent smash and grab theft. Some policies make employees financially responsible for replacing lost or stolen laptops or electronic devices left in vehicles. Employees are encouraged to securely store all electronic devices in the trunk of their vehicle rather than leaving them in plain view on the seat.

In the office, theft of devices such as laptops, flat screen monitors, projectors and desktop computers can be deterred by using lockdown cables. These small cables are connected to the devices and securely locked to desks. While not resistant to determined theft attempts, lockdown cables act as a deterrent and prevent opportunistic theft by passersby.

![333_image4_1.jpg](images/module-333-002.jpg)
( Image Source : https://www.amazon.com/Kensington-Microsaver-Slim-Security-Cable/dp/B00006B8NO )


---
## Remote Device Reset

Employees should promptly report lost or stolen mobile devices, as this enables immediate remote wiping of the device. Remote wiping, where a signal from the server instructs the device to erase all data and configurations, ensures that lost or stolen devices do not contain sensitive information.


---
## Device Security Measures

Implementing robust security on mobile devices is critical to making it difficult for unauthorized users to access stolen or lost devices. Most devices support setting passwords or PIN codes, so anyone who steals a device must know the access code to use it. Mobile devices such as iPhones and Androids also support autolocking after a period of inactivity, ensuring that stolen or lost devices require an unlock code to access. In addition, enabling device tracking capabilities helps locate lost or stolen devices.

For laptops, setting a BIOS power-on password and customizing the boot order are essential security measures. It prevents unauthorized users from booting the laptop from external media, such as CD-ROMs, to install their own operating systems. Setting an administrator password for BIOS access further protects against unauthorized changes.

If the BIOS does not support boot passwords, consider using full-disk encryption, such as BitLocker, which is available on Windows systems. BitLocker encrypts the entire drive contents and acts as a boot password, increasing security against unauthorized access.

![333_image4_1.jpg](images/module-333-001.jpg)
( Image Source : https://ashokveda.com/mobile-device-security )


---
## Employee Mistakes

A critical physical security threat to systems is human error. For example, an employee attempting to upgrade a system-such as adding memory or replacing a hard drive-may accidentally damage the motherboard through electrostatic discharge (ESD). ESD occurs when static electricity accumulates on a person and is discharged into a computer component upon contact. This transfer of static electricity can be fatal or severely damaging to computer components.

To prevent such incidents, it's important to educate the desktop support team about ESD and emphasize the use of anti-static wrist straps to ground themselves before servicing systems.


---
## Malicious Interference

Another significant threat to systems is sabotage, often, but not always, from a disgruntled employee. It's critical to identify vulnerabilities in corporate assets that are susceptible to sabotage. There are many cases where a company's database has been compromised by a disgruntled employee.

To prevent this from happening, identify systems that are vulnerable to sabotage and make sure there's a robust recovery plan in place. A recovery plan provides detailed steps for restoring systems and ensures that adequate spare parts are stocked in the server room.

Understanding and mitigating physical threats to your organization's systems and devices is critical. By addressing risks such as snooping, asset loss, employee error, and malicious interference, you can create a more secure environment. Implementing policies such as clean desk practices, securing devices, and educating employees about potential threats can help you effectively mitigate these risks.


The next section will delve deeper into malicious software and explore how privilege escalation can be exploited by attackers, examine different types of viruses and their impact on systems, and provide practical troubleshooting steps for dealing with Trojan viruses.

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/physical-security-threats"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Understanding Malicious Software
---

 Now that we know about some common physical threats to systems, let's look at different types of malicious software that can harm systems. Malicious software, or malware, is any program that damages or abuses a system. The actions of malware can range from deleting files, to spying on system activity, to simply making the system run slower.


---
## Privilege Escalation

Privilege escalation occurs when a hacker exploits a vulnerability in the operating system or installed software to gain higher levels of access. It allows attackers to elevate their privileges from a regular user to an administrator. With administrator access, the attacker can change the system at will, including installing a backdoor for future access.


There are three kinds of privilege escalation:

- `Vertical Privilege Escalation`: When a regular user elevates their access to administrative levels.

- `Horizontal Privilege Escalation`: When access level remains the same, but different resources are accessed.

- `Privilege De-Escalation`: When an admin lowers their privilege level to access data meant for a specific user.


---
## Viruses

A major security concern is system infection by viruses - malware that targets computers, tablets, or smartphones. Viruses can corrupt data, prevent system booting, or consume resources, causing slowdowns. This section covers common virus types.


#### Executable Virus

Primarily found in older systems, these viruses attach to executable files (.exe, .com) but only activate when the file runs. They spread through shared media like floppy disks, USB drives, or network shares.


#### Boot Sector Virus

It is a severe virus type that overwrites the boot sector code - the disk's first sector containing OS loader instructions. Infection prevents the system from booting from the affected disk.


#### Macro Virus

Many applications today support macros, which automate tasks within the software. For example, in the Microsoft Office suite, you can create macros using Visual Basic for Applications (VBA), a powerful programming language that can manipulate both the application and the operating system. A macro virus is written in a macro language and performs malicious actions such as deleting files or sending emails to everyone in your address book. The macro is typically embedded in a file and is triggered automatically when someone opens the file.


#### Logic Bomb Virus

A logic bomb is a type of virus that hides in software that you install. The software works normally until a certain event occurs, such as a certain date. Each time you run the software, it checks for this event. When the event occurs, the virus activates and performs its malicious act. Disgruntled employees often use this method to sabotage company data after they quit or are fired. They program the software, which is usually running fine, to delete data on a specific date.


Note: Remember that a logic bomb virus waits for a specific event, such as a certain date, before it activates. The virus of this type hides in the software and behaves normally until the triggering event occurs. Once triggered, it performs its malicious action, such as deleting data or causing other damage to the system.


#### Worm Virus

A worm virus is a particularly harmful and common type of malware today. It can replicate itself without any user intervention and can spread in various ways such as network protocols, email, etc.

A worm can automatically replicate over a network by using standard network protocols and exploiting vulnerabilities in network applications. Worm viruses can also spread via email. Usually, the virus is sent to a user in an email message and when the user opens it, the virus executes and sends itself to all the contacts in the user's email list.

Flash drives (thumb drives) are a newer method of worm virus propagation. Once a worm virus infects a system, it waits for someone to insert a flash drive and then replicates to the drive. When the infected flash drive is plugged into another system, the virus spreads from the drive to the new system.


#### Trojan Virus

A Trojan horse is a type of malware that tricks users into installing it by masquerading as a useful program. Once installed, however, it infects the system. Often, a Trojan virus will open a TCP/IP port, allowing a hacker to connect and take control of the system.

Trojans can do more than just open a port. Now that most people use firewalls to block such access, Trojans often install adware or keyloggers instead. Adware displays unwanted advertisements, while a keylogger records keystrokes to capture sensitive information such as passwords.

![333_image5_1.jpg](images/module-333-005.png)
( Image Source : https://docs.trendmicro.com/all/ent/officescan/v10.5/en-us/osce_10.5_olhcl/osce_topics/what_are_trojan_ports_.htm )


A "Trojan" typically opens a TCP/IP port on the system to act as a backdoor for the hacker, allowing the hacker to connect and take control of the system. However, since most people use firewalls to block these ports, Trojans can also install adware or keyloggers on the system.

Because "worms" are self-replicating viruses, unlike other types of viruses, they can spread over networks, email, or flash drives without any user action, making them particularly dangerous and widespread.


---
## Troubleshooting Trojan Viruses

Before moving on from Trojan viruses, let's discuss some common Windows commands that can help you track down and remove a Trojan virus if you suspect an infection. The goal is to find and stop the program that opened the port, thereby closing the port.

The first command to use is “netstat”. By running “netstat -na”, you can see a list of local ports that are in a listening state. "Listening" means the port is open and waiting for a connection, even if no one is currently connected. This can help identify any suspicious activity associated with a Trojan virus.

![333_image5_1.jpg](images/module-333-004.jpg)
( Image Source : https://wi-fiplanet.com/spot-malware-on-your-windows-hosts-with-netstat/ )


Use the “tasklist” command to see a list of running processes. This can help you identify any suspicious processes that might be associated with a Trojan virus.

- `Example` : tasklist | findstr /i "suspiciousprocess" to search for a specific process name.


Once you've identified a suspicious process, you can use the “taskkill” command to stop it.

- `Example` : “taskkill /F /PID 1234” where 1234 is the Process ID (PID) of the suspicious process.


Malicious software can have a significant impact on system security, with different types of malware targeting different aspects of your system.

This section has covered viruses, and the next section will continue with the different types of malicious software.

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/understanding-malicious-software"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Various Types of Malicious Software
---

In addition to viruses, there are several types of malicious software, or malware, that are important to understand for both real-world scenarios and the Security+ certification exam. Let's explore spyware, adware, and rootkits, among other common threats to systems.


## Spyware

Spyware is covert software designed to monitor and collect information about user activity, which it then sends to a remote system for attackers to exploit. For example, spyware can track a user's browsing habits. In addition to monitoring, spyware can also change system settings, such as redirecting a browser to different websites or slowing down a network connection.


## Adware

Adware automatically displays advertisements on screens, often in the form of pop-up windows. These advertisements aim to persuade users to purchase products or subscribe to services.


## Spam

Spam refers to unsolicited commercial emails that flood inboxes. These messages are typically sent en masse to promote goods or services. Spammers often obtain email addresses from websites or newsgroups where users have publicly posted comments. They may also purchase email lists from companies that compile such information.

To collect email addresses, spammers use automated programs called spambots. These bots crawl websites and extract visible email addresses. Organizations can mitigate spamming by avoiding direct posting of email addresses on websites. If displaying an email address is necessary, using a graphic file can prevent harvesting, as spambots cannot extract text from images.

To protect against spam, organizations should implement email server filters and avoid publicly posting email addresses where they can be harvested.


## Rootkit

A rootkit is malicious software installed on a system to grant privileged access while evading detection. There are five primary types of rootkits:

- “Application-level rootkits” are executable files that operate in user mode, such as Trojan viruses, enabling hackers to access the system discreetly.

- “Library-level rootkits”, on the other hand, are DLL (Dynamic Link Library) files that run in user mode and replace existing DLLs to remain concealed.

- “Kernel-level rootkits” are loaded by the operating system kernel, often by replacing device driver files. They operate in kernel mode, granting extensive system access and the potential for significant damage.

- “Virtualized rootkits” load before the operating system starts, creating a virtual environment where the actual operating system runs unknowingly. Their stealth lies in the fact that the operating system remains unaware of this virtualization.

- “Firmware rootkits” are embedded in firmware of devices or systems, independent of the operating system. Detecting them is particularly challenging due to their deep integration into hardware-level operations.

---
## Botnet

A botnet is a network of compromised systems manipulated by a hacker to execute various types of attacks. These compromised systems, known as zombie systems or bots, operate under the hacker's control without autonomy, obediently carrying out commands issued by the hacker.

To prepare for the Security+ exam, it's important to understand that a botnet is a group of systems under the control of a hacker that are used to launch attacks against various systems over the Internet.

Once the attacker gains control of a botnet, it can be used for various purposes, such as sending email spam or launching a denial-of-service (DoS) attack against a specific target. With control over multiple systems within the botnet, the attacker can even rent out the services of the botnet to orchestrate attacks from all compromised systems simultaneously.


---
## RAT

A Remote Access Trojan (RAT) is malicious software that typically infiltrates a user's system without their knowledge, often through seemingly innocent downloads such as games or email attachments. Once installed, the RAT creates a hidden backdoor for attackers to access the system remotely at a later time. This malware allows the attacker to connect to the compromised system and execute commands remotely. If a system with a RAT is present on a network, it could potentially be used by the hacker to compromise other systems, effectively creating a botnet.


---
## Keylogger

A keylogger, on the other hand, can be either a software or hardware tool designed to capture all keystrokes made on a system. As a hardware device, a keylogger is a small device that sits between the keyboard and the computer and secretly records all keystrokes made on that system. The attacker usually installs this device discreetly in a physical location, and retrieves it later to access the captured data.

Alternatively, a keylogger can appear as software installed on the system itself. This software works discreetly in the background and logs all keystrokes to a file on the hard drive or transmits them to a remote system controlled by the hacker. This allows the attacker to see every character typed on the system, potentially exposing sensitive information such as usernames and passwords.

![333_image6_1.jpg](images/module-333-006.jpg)
( Image Source : https://www.keelog.com/usb-keylogger/ )


For the Security+ exam, it's important to understand that a Remote Access Trojan (RAT) is malicious software used by attackers to remotely connect to a system and execute commands. Additionally, a keylogger is either malicious software or hardware designed to record keystrokes entered on a system.


---
## Back Door

When attackers breach a system, they often implant a backdoor to ensure future access. This alternative method bypasses potential blocks at the original point of entry. Attackers can use Trojan viruses to create back doors, open ports through software, or create user accounts for later access.


---
## Ransomware

Ransomware is a common type of malware that encrypts the contents of a victim's hard drive. The hacker holds the decryption key and demands payment (often in bitcoin for traceability) to release the data. If the victim refuses to pay, they must completely wipe the system and restore it from backups.


---
## Potentially Unwanted Program (PUP)

PUPs are software installed alongside desired programs but unwanted by the user. They can display ads, install toolbars, slow down your computer, and potentially collect private information. To prevent PUPs, carefully review each installation screen and disable any additional software options. Regularly running anti-malware software helps mitigate their impact.


---
## Fileless Virus

Fileless viruses operate without leaving any files on the system; instead, they run directly in memory. They're typically associated with other programs and load into memory when those programs are run.


---
## Command and Control (C&C)

In C&C attacks, attackers compromise systems and install malware. They then use a command-and-control server to send instructions to these compromised systems. C&C servers allow attackers to steal sensitive data, disrupt system functionality, and execute other malicious tasks.


---
## Crypto Malware

Cryptomalware is a type of malicious software that encrypts a user's files without their consent. It often acts as ransomware, demanding payment from the user to decrypt their files. Users are usually tricked into installing cryptomalware on their systems. Once installed, the software encrypts files and prevents users from accessing them until the ransom is paid and the files are unlocked.


---
## Polymorphic Malware and Armored Virus

- Polymorphic Malware: Polymorphic malware is a type of malicious software that changes its own code to evade detection by antivirus programs that rely on predefined malware definitions. By constantly changing its appearance, polymorphic malware renders traditional antivirus definitions ineffective against it.

- Armored Virus: An armored virus is designed to resist analysis by security professionals. Typically, security analysts decompile the virus code to understand its operations and develop countermeasures. Armored viruses use techniques that make their code difficult to decompile and analyze, complicating efforts to understand and neutralize them.


---
## Protecting Against Malicious Software

For the Security+ certification exam, it's crucial to understand how to defend against various types of malicious software.

- `Use Antivirus Software`: Deploy antivirus software on all desktops and servers, ensuring it supports real-time protection to scan files and memory for viruses during data access.

- `Keep Virus Definitions Updated`: Regularly update the virus definition database of your antivirus software to detect and protect against the latest threats.

- `Monitor Listening Ports`: Use commands like “netstat” in Windows and Linux to monitor listening ports for suspicious activity.

- `Monitor Running Processes`: Use commands like “tasklist” in Windows or “ps -A” in Linux to monitor running processes and identify any suspicious activities or unauthorized applications.

- `Practice Safe Browsing Habits`: Educate users to avoid unknown websites and refrain from opening email attachments from unfamiliar sources.


#### Recommended Tools

Free tools you can use to protect or remove malicious software:

- `Windows Defender`: Included in supported Microsoft operating systems, Windows Defender offers real-time protection against viruses, spyware, and other malware.

- `Microsoft Malicious Software Removal Tool`: A downloadable tool from Microsoft updated regularly to help remove malicious software from infected systems.


#### Handling Infected Systems

When dealing with an infected system:

- `Boot from Live OS`: If you suspect an infected system, boot from a live disk or USB with its own operating system and antivirus software. This isolated environment helps to safely scan and remove viruses without relying on potentially compromised software on the infected system.


Different types of malicious software are critical to both real-world scenarios and the Security+ certification exam. For effective protection, it's important to use antivirus software, keep virus definitions updated, and practice safe browsing habits. Tools such as Windows Defender and the Microsoft Malicious Software Removal Tool are valuable resources for identifying and removing threats.


This section has introduced and explained different kinds of viruses. The next section will cover hardware security.

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/various-types-of-malicious-software"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Hardware and Device Considerations
---

When securing systems, protection extends beyond malicious software to include critical hardware security considerations. This section covers essential hardware features that contribute to overall system security.


---
## BIOS Settings

The BIOS chip contains fundamental code enabling hardware communication and includes the CMOS setup program for configuring hardware settings (e.g., memory, drives, system date/time).

From a security perspective, the CMOS setup program allows control over which devices can be used to boot the computer. Make sure that systems can only boot from the local hard disk, and not from other sources such as network cards, USB drives, or optical disks. Allowing booting from these devices can be risky because someone could use a live disk (a USB drive or DVD with a bootable operating system) to access the system. To prevent this, configure the CMOS settings to boot only from the hard disk if possible.

![333_image7_1.png](images/module-333-007.png)
( Image Source : https://www.asunsoft.com/bios/how-to-set-phoenix-bios-setup-boot-computer-from-usb-flash-drive.html )


---
## USB Security

It's important to keep your security policies up to date and to inform users about the types of data that can be stored on USB drives. Because it's easy for employees to take data with them using flash drives, your security policy should clearly state what types of data are allowed on these devices. In high-security environments, it may be necessary to disable USB ports altogether to prevent their use.


---
## Phones

Smartphones and tablets have become an integral part of modern business operations. Many employees receive these devices as part of their job, so it is critical to ensure that the data on them remains secure. Today's smartphones are much more than just calling devices-they store business contacts and sensitive documents, and have data plans that provide Internet access for checking email and browsing the Web.

From a security standpoint, it's important to ensure that employees lock their smartphones and tablets when not in use and that the data on these devices is encrypted. This helps protect the company from unauthorized access if a device is lost or stolen.

As a security professional, you should investigate the vulnerabilities of all mobile devices used in your organization. Knowing the features of these devices and understanding their potential security vulnerabilities is key.


Since most mobile devices now use Bluetooth technology, which enables wireless communication between devices within a short range, there is a risk of data theft when Bluetooth is turned on. Today's smartphones are vulnerable to several types of attacks, including:

- `Bluesnarfing`: A Bluetooth exploit where a hacker connects to a Bluetooth-enabled phone and retrieves data from it.

- `Bluejacking`: Sending unsolicited messages from one Bluetooth device to another.

- `Bluebugging`: A Bluetooth exploit that lets a hacker access the phone’s features, including making calls using AT commands.


For review, remember that bluesnarfing refers to the unauthorized retrieval of data from a Bluetooth device. Bluejacking, on the other hand, involves sending unsolicited messages from one Bluetooth device to another.


---
## Removable Storage

The main security concern with removable storage is that employees could bring a storage drive from home and connect it to the company system. This can be risky because some viruses can spread from the removable drive to the corporate system. To avoid this, it's best to prohibit the use of removable media on the corporate network and make sure the security policy reflects this.

In high-security environments, removable drives may be used with workstations. In such cases, the policy might require employees to remove the drive when they leave their workstation and lock it in a secure cabinet. The same might apply to laptops, which should be secured in a cabinet when not in use. The practice helps protect the devices from unauthorized access, such as by cleaning staff.


---
## Network Attached Storage (NAS)

A Network Attached Storage (NAS) device connects to the network and contains multiple drives, usually configured in a fault-tolerant setup such as a RAID array. It provides a central location for sharing files across the network and supports connections from different types of clients (such as Linux and Windows) using different file sharing protocols, such as Server Message Block (SMB) for Windows and Network File System (NFS) for Linux.

When a NAS is connected to the network, its settings can be managed through a web-based interface. Backing up the data on a NAS is critical because it can store all the company's data in one place. Keep the following points in mind when managing a NAS:

- `Access Control` : If someone gains access to the NAS, they could potentially access all data. Use a firewall to separate the NAS from the Internet.

- `Virus Risks` : With all data stored in one location, a virus could potentially infect all files. Scan for viruses regularly.

- `Basic Security Practices` : Implement authentication, permissions, and encryption on the NAS to control who can access the data.


---
## PBX Security

A Private Branch Exchange (PBX) is an advanced phone system used within a business to manage all internal phone calls. It allows a business to have one external phone line while supporting multiple internal phone systems and numbers. Each phone in the company is assigned a unique extension number.


There are several security concerns associated with PBXs due to their role in managing communications.

- `Access Control` : Place the PBX in a locked room with limited access to prevent unauthorized physical access. Secure hardware components and consider using anti-tamper devices to protect the PBX. Inspect the hardware regularly to ensure it hasn't been tampered with.

- `Default Settings` : Change all default settings on the PBX, including default accounts and passwords to reduce the risk of unauthorized access. If remote administration is required, use callback security so that the system can disconnect the original call and then call back to a predefined number, ensuring that an attacker cannot connect remotely.

- `Modem Risks` : Do not connect modems to the company's phone lines, as this can allow unauthorized individuals to dial in and gain remote access to the internal network. This practice is known as war dialing, where hackers dial different numbers to find a modem and then access the network. In the past, attackers used war dialing to find modems connected to PBXs to make unauthorized long-distance calls.


It's important not to confuse war dialing with war driving. War dialing involves a hacker calling various phone numbers to find a modem connected to a phone line. In contrast, war driving is when a hacker uses a wireless scanner to discover and locate wireless networks.


----
## Security Risks with Embedded and Specialized Systems


#### Mitigating Risks

Understanding and addressing security risks in various technologies is key to creating a secure environment. Here's a quick guide to common embedded and specialized systems and their risks:


#### Embedded Systems

- `Raspberry Pi` : A small board with a processor, RAM, and ports used for custom devices. Secure by disabling unused features like Bluetooth.

- `Field-Programmable Gate Array (FPGA)` : An integrated circuit that users can program for custom functionality.

- `Arduino` : A board with microprocessors and controllers for creating electronic devices, programmed in C/C++.


#### Other Embedded Technologies

- `HVAC Systems` : Include embedded computers for temperature control.

- `System-on-Chip (SoC)` : A chip embedding various functionalities like CPUs and GPUs. Example: Raspberry Pi.

- `Real-Time Operating System (RTOS)` : Operating systems on embedded devices designed to handle data in real-time.

- `Printers/MFDs` : Have memory and sometimes hard drives that store print jobs, which can be sensitive. Many are also web servers.

- `Surveillance Systems` : Include cameras with embedded systems that may connect to a central server or the Internet, posing exposure risks.

- `Drones` : Unmanned aerial vehicles controlled remotely.

- `VoIP` : Technology for voice communication over TCP/IP networks like the Internet.


---
## SCADA/ICS Systems

SCADA (Supervisory Control and Data Acquisition) systems are used in industrial environments, such as manufacturing plants, to monitor and manage operations. They help control components such as HVAC, lighting, and refrigeration. Physical security is critical to protecting SCADA systems because tampering can disrupt monitoring and alarms.

Industrial control systems (ICS) is a broader term that includes SCADA systems and other systems used to monitor or control industrial equipment. These can be found in a variety of facilities, including industrial, manufacturing, and power plants.


---
## Internet of Things (IoT)

IoT refers to devices that can exchange information with other devices and systems over the Internet. These devices can be vulnerable to attack because manufacturers often prioritize connectivity over security. Key points to remember about the IoT are:

- `Sensors` : Many IoT devices, like thermostats and security cameras, use sensors to gather data.

- `Smart Devices` : These are network-connected devices that communicate with others using technologies such as Bluetooth, Wi-Fi, or cellular networks.

- `Wearables` : Devices like smartwatches that can be worn on the body. They connect to smartphones via Bluetooth and often track fitness or health metrics.

- `Facility Automation` : Systems designed to control building elements, such as HVAC (heating, ventilation, and air conditioning).

- `Weak Defaults` : IoT devices often come with default settings that can be insecure. It's important to review and change these defaults to enhance security, as hackers are aware of these common settings.


This section covers several common threats to systems, including physical threats such as device theft, as well as malicious software and hardware threats. The next section will summarize the module.

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/hardware-and-device-considerations"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Recap the Sections for Security+
----

#### Overview of System Security Threats

The module covered diverse system threats, including physical risks (e.g., device theft) and malicious software/hardware. Here are some important points to remember about system security:

- Many organizations focus on technology in their IT strategies, but they should also consider physical security issues such as hardware theft and spying.

- To prevent unauthorized access, implement a clean desk policy and ensure employees shred unnecessary documents.

- Password-protect and encrypt mobile devices to secure their data if they are lost or stolen.

- Be familiar with different types of malicious software, including viruses, spyware, and adware.

- Protect your system from malware by installing and updating antivirus software. Use commands like “netstat”, “tasklist”, and “taskkill” to monitor system activity.

- Encrypt data on removable drives such as USB sticks to protect data if the drive is lost or stolen. Manage which drives can be connected to your network to prevent infections from external sources.

- When introducing new devices such as smartphones, check their features and disable those you don't use, such as Bluetooth. You should also understand the specific vulnerabilities of these devices.


A thorough understanding of system threats is critical for security professionals, and will help you with any related exam questions.


---
## Quick Tips for Managing Security Vulnerabilities

- Look for weak configurations in software or hardware that could expose your system to attack. These include missing privileges, weak encryption (such as DES or 3DES), and the use of insecure protocols (such as HTTP instead of HTTPS).

- Adjust system configurations from their defaults because hackers are aware of these defaults.

- Regularly apply patches, including firmware updates, OS updates, and software updates.

- Consider disabling USB ports or using Data Loss Prevention (DLP) to prevent data theft.


---
## Recognizing Physical Threats

- Ensure employees shred sensitive documents to avoid issues like dumpster diving.

- Implement a clean desk policy to prevent sensitive documents from being left out.

- Train employees properly to avoid mistakes such as accidentally deleting files or damaging equipment due to static electricity.

- Encrypt and password-protect devices to secure company data if they are lost or stolen.


---
## Understanding Malicious Software

- Privilege escalation occurs when a user gains admin access by exploiting system vulnerabilities.

- A logic bomb is a virus activated by a specific event, like a particular date.

- A worm virus replicates itself through flash drives, email, or networks to infect other systems.

- A Trojan virus appears as a legitimate program but actually provides hackers with system access (often by opening a port).

- Use commands like “netstat”, “tasklist”, and “taskkill” to troubleshoot systems infected with malware. The Microsoft Malicious Software Removal Tool can also help remove malware.

- Spyware tracks your internet activity, while adware displays unwanted ads in pop-up windows.

- Spam refers to bulk, unsolicited emails promoting products or services.

- A rootkit is software installed by hackers to gain admin access later. It can be at various levels, including application, library, kernel, or virtualized.

- Keyloggers capture keystrokes and save them for later review by hackers.


---
## Protecting Hardware

- Configure BIOS settings on workstations and servers to prevent booting from external drives like USBs or DVDs with bootable operating systems.

- Disable unused ports, such as USB ports, to prevent data theft or virus introduction.

- Research known vulnerabilities in mobile phones and turn off unnecessary features.

- Bluesnarfing involves stealing data from a Bluetooth device, while bluejacking means sending unsolicited messages to a Bluetooth device.

- Restrict the use of removable media in the workplace to reduce the risk of intellectual theft. If removable media is used in the organization, ensure that the data is encrypted in case it's lost or stolen.


# Identifying Threats and Malicious Software (Quiz)
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/identifying-threats-and-malicious-software"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


