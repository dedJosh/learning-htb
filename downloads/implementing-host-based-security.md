<!-- htb-academy-module: 374 -->

# Introduction
---

In the "[Hardening Strategies for Security+](https://app.letsdefend.io/training/sections/hardening-strategies-for-security-plus)" module, we learned how to reduce common risks to systems and devices. This module will explain important security features that are installed and set up on systems to make them more secure, such as:

- Endpoint Protections

- Boot Security

- Database Security

- Firewalls

- HIDS / HIPS

- Patch Management

- Mobile Device Security

The next section of the module will cover `Securing Host and Applications`.


# Securing Host and Applications
---

A core Security+ exam objective involves identifying system risks and implementing appropriate mitigations. For example, an organization might have worries about sensitive data being leaked or stolen, and need help to reduce that risk. In this case, you can suggest turning off USB ports on computers so that removable drives can't be used, and using a data loss prevention (DLP) solution to monitor emails.

This section covers host system and application security using critical tools like endpoint protection, boot integrity mechanisms, and database security features.


---
## Endpoint Protection

Endpoint protection, also called endpoint security, refers to technology that protects client devices like desktops, laptops, tablets, and mobile devices (these devices are called endpoints). Here are some examples:

- `Antivirus:` Viruses were discussed in the "[Identifying Threats and Malicious Software](https://app.letsdefend.io/training/sections/identifying-threats-and-malicious-software)" module. To protect against various types of viruses, install antivirus software on client endpoints and keep the virus definitions up to date.

- `Anti-Malware:` To protect against other types of malware, install anti-malware software. In most cases, this will also be your antivirus software.

- `Endpoint Detection and Response (EDR):` EDR is a security technology that monitors activity and events on endpoint devices, sends collected data to a central database, analyzes it, and finds any possible cybersecurity threats. If EDR software identifies a threat, it notifies the user with instructions on how to address the issue.

- `Data Loss Prevention (DLP):`DLP was covered in the “[Identifying Threats and Malicious Software](https://app.letsdefend.io/training/sections/identifying-threats-and-malicious-software)” module. DLP monitors sensitive data to prevent it from being leaked outside the organization. For example, you could set up a DLP solution in your email software to stop employees from sharing credit card numbers in an email.

- `Host-Based Firewall:` A host-based firewall is software on the computer that controls what traffic can reach the system. For example, if there is a server on the network that delivers web pages to clients, you could enable a host-based firewall on that system to only allow HTTP or HTTPS traffic. This protects the system from malicious traffic caused by attackers or malware on the system. You can also use it when connecting your laptop to untrusted networks, like wireless networks or those found in coffee shops.

- `Host-Based Intrusion Detection System (HIDS):`A HIDS looks at logs and events on a system to see if there is an attack. The intrusion detection system sends a notification that a possible attack happened but does not try to fix the problem.

- `Host-Based Intrusion Prevention System (HIPS)`: A HIPS is similar to a HIDS because it detects possible attacks on the system. However, HIPS can also take action to stop the attack, such as blocking connections from the IP address causing the suspicious traffic. HIDS and HIPS will be explained in detail later.

- `Next-Generation Firewall (NGFW)`: NGFW works similarly to a traditional firewall by filtering traffic, but it also has features like intrusion prevention and deep packet inspection, which examines the content of the packet.

It's important to note that each security solution strengthens your endpoint devices in its own way, making them more secure for your Security+ exam preparation.


---
## Boot Integrity

Attackers can get sensitive data by finding or stealing a laptop and then using a different operating system from a bootable USB drive or DVD drive to start the laptop. Once they start their own system, they can look at the files on the laptop (if it's not encrypted). To prevent this type of attack, you should use full disk encryption (FDE) and boot integrity features to ensure that the boot environment hasn't changed (booting from a USB or live disk changes the boot environment). Here are some solutions to ensure boot integrity:

- `Boot Security/Unified Extensible Firmware Interface (UEFI) Secure Boot`: Secure Boot is a feature in UEFI BIOS systems that detects changes to the boot environment. If changes are detected, it halts the boot process. This feature ensures startup security by storing cryptographic hash values of boot files and verifying them during system initialization.

- `Measured Boot`: Similar to Secure Boot, Measured Boot verifies boot environment integrity before system startup. However, Measured Boot stores these verification hashes in the system's Trusted Platform Module (TPM) chip.

- `Boot Attestation`: Boot Attestation occurs when a system provides remote verification of its software's trustworthiness. Unlike Secure Boot or Measured Boot, this process confirms verification after the software is already running.


---
## Database

For the Security+ exam, candidates must understand database security solutions for sensitive data, including tokenization, hashing, and salting.


#### Tokenization

Tokenization involves storing sensitive data with a dedicated token service rather than directly in applications. The service generates substitute values that conceal the original data while maintaining a secure reference between tokens and actual values. Here’s how a website might use tokenization for online purchases:

- The website requests the user's credit card number.

- Upon entry, the website transmits the number to the token service via a secure connection.

- The token service generates a substitute value and returns it for storage in the e-commerce database.

- The original credit card number remains securely stored in the token service's database.

- For subsequent purchases, the e-commerce system uses the token to retrieve the actual card number.

The advantage of tokenization is that e-commerce data doesn't store the actual credit card number; it's kept in the token service. The tokenization system and its database (where the credit card number is stored) are on a secure network that only the website and authorized applications can access. This lowers the risk of your credit card information being stolen if the e-commerce site is hacked, because if the database is hacked, the token service database is not.

Security+ Exam Note: Tokenization is essential for protecting reusable sensitive data like credit card information.


#### Hashing

Hashing applies cryptographic algorithms to convert data into fixed-length hash values. Common applications include password storage, where systems store password hashes instead of plaintext credentials.

`Authentication Process`:

- User enters password during login

- System hashes the input using the same algorithm

- Compares the generated hash with the stored value

- Grants access if values match

Unfortunately, attackers use tools that use words from a dictionary file to crack a password and find a match in a database to pass this authentication process. These tools hash the words, and then compare the hash values to the ones in the database.


#### Salting

Salting is a way to make hashed passwords more secure. It adds a random value to the plain text password before hashing it. The combination of the salt and password is hashed, and this result is stored in the database. The salt value is stored separately. When a user logs in, their password is combined with the salt value and hashed again. If this new hash matches the one in the database, the user is authenticated.

For the Security+ exam, Remember to always protect database passwords using hashed values with salting.

In summary, Salting is a security measure that protects against password cracking without the knowledge of the salt value. Additionally, it guarantees that authentication is executed only if the application logic includes the salt value.

The next section of the module will cover `Host-Based Firewalls`.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/securing-host-and-applications"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Host-Based Firewalls
---

Creating a secure environment means making sure every system is securely set up—this includes desktops, servers, mobile devices, and especially laptops used by employees moving between different networks.

One of the first security measures to set up on a system is a host-based firewall, also called a personal firewall. A host-based firewall is software that controls incoming and outgoing communication to the system. Most networks have a firewall at the edge to control what traffic enters and leaves, but you should also set up host-based firewalls on workstations and servers.

Many network administrators do not configure host-based firewalls on all systems in the network, and I understand why. Configuring a host-based firewall on all systems can make it hard to remotely connect and solve issues. The host-based firewall should allow proper inbound traffic in a corporate environment.

Still, it is important that certain systems have a host-based firewall installed and configured. For example, if an employee travels a lot and connects their company laptop to hotel or airport networks, you should set up a host-based firewall on that laptop to protect it from malicious activity on those networks.

For the exam, remember that a system connected to an untrusted network, should be protected by a host-based firewall.

You can also install a host-based firewall on a specific server to make sure only certain types of traffic are allowed. For example, if you have an FTP server and its only job is FTP, you can enable a host-based firewall and open only the FTP ports. This helps protect the server from any malicious traffic.

Most host-based firewalls have some common features:

- `Block incoming traffic` : Packets sent to the system from the network or Internet can be blocked.

- `Block outgoing traffic` : Packets leaving the system to the network or Internet can be blocked.

- `Notification` : Host-based firewalls can show a message if someone tries to connect to your system or if a program on your system tries to send data out.

- `A default rule` : Most firewalls deny all traffic unless you allow it. You can change this to allow all traffic except specified packets, but this is rare.

- `Create rules` : Most firewalls let you add rules on top of the default rule to customize what traffic is allowed or denied.


---
## Configuration Overview

When setting up a host-based firewall, you either install the software from a third-party company or enable the firewall that comes with the operating system.

When the firewall is enabled, it usually denies all traffic unless it is a response to a request from the system with the firewall. For example, you can still browse the Internet with Windows Firewall enabled because you request the web page by typing the URL of a website (sending an HTTP GET request), so the response (the web page) is allowed through the firewall.

If you are hosting services on the system, you need to open the ports on the host-based firewall to allow those requests through. For example, if you want to access a server by remote desktop and have enabled the host-based firewall, you will need to open the remote desktop port (TCP port 3389).


#### Open Windows Firewall:

- Press “Win + R”, type “control”, and press Enter to open the “Control Panel”.

- Click on “System and Security”.

- Click on “Windows Defender Firewall”.


#### Allow an App or Feature Through the Firewall:

- Click on Allow an app or feature through Windows Defender Firewall in the left pane.

- Click on Change settings.

- Check the boxes for the apps or features you want to allow, both on private and public networks.

- Click OK.


#### Create an Inbound or Outbound Rule:

- In the Windows Defender Firewall window, click on Advanced settings in the left pane.

- In the Windows Firewall with Advanced Security window, click on Inbound Rules or Outbound Rules in the left pane.

- Click on New Rule... in the right pane.

- Follow the wizard to create a rule. You can specify the rule type (program, port, predefined, or custom), and define the action (allow, block, or allow if secure).

Windows is not the only operating system with a firewall feature; most operating systems let you enable a host-based firewall. If you want to enable the firewall feature in Linux, you can follow these steps:


#### Install TCP Wrappers (if not already installed):

```txt
sudo dnf install tcp_wrappers
```


#### Edit “/etc/hosts.allow” file to Allow Specific Services:

```txt
sudo nano /etc/hosts.allow
```


#### Add lines for the services you want to allow. For example:

```yaml
sshd: 192.168.1.0/24
httpd: ALL
```


#### Edit “/etc/hosts.deny” file to Deny All Other Services:

```txt
sudo nano /etc/hosts.deny
```


#### Add a line to deny all other services:

```yaml
ALL: ALL
```


#### Restart Services to Apply TCP Wrappers Rules:

```txt
sudo systemctl restart sshd
sudo systemctl restart httpd
```

By properly configuring and managing these firewalls, you can control traffic, protect against malicious activities, and maintain a security posture. For the Security+ exam, remember the importance of host-based firewalls and their configuration to secure endpoints and servers effectively.

The next section of the module will cover `Host-Based Intrusion Detection and Prevention Systems`.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/host-based-firewalls"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# HIDS and HIPS
---

Another important part of system security is installing and setting up a host-based intrusion detection system (HIDS) or a host-based intrusion prevention system (HIPS) on the computer.

- `Host-Based IDS (HIDS)` : This watches the system for any suspicious activity and alerts you if something unusual happens.


![](images/module-374-001.png)

( Image Source : https://www.geeksforgeeks.org/difference-between-hids-and-nids/ )


- `Host-Based IPS (HIPS)` : This also watches for suspicious activity but takes action, like locking the system or stopping network connections, if something bad is detected.

`Important to Remember` : HIDS/HIPS only works on the system where it is installed. If you want to monitor five systems, you need to install HIDS/HIPS on each one of them.

`What HIDS/HIPS Monitors` :

- `Memory` : It checks memory for suspicious programs running on the system.

- `System Files` : It creates and stores hash values of system files. If a file is accessed or run, it calculates a new hash and compares it with the stored hash to see if the file has been changed.

- `Log Files` : It reads log files from applications to find any suspicious activity.

- `File System` : It monitors changes to files, such as changes in permissions, owner, size, and last access time.

- `Connections` : It checks network connections to the system for unauthorized access or port scans.

For the certification exam, remember that a network-based IDS (NIDS) cannot analyze encrypted network traffic because it cannot decrypt it. This is a limitation of NIDS.

A Host-Based IDS (HIDS) is software installed on a system. It can monitor encrypted communication to or from the system because the system decrypts the communication. The HIDS then checks the unencrypted logs to find any suspicious activity.

The next section of the module will cover `Securing Systems`.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/hids-and-hips"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Securing Systems
---

With the increasing prevalence of malicious software—including viruses, spyware, and spam—it is essential to implement robust protections. This includes blocking disruptive ads and pop-ups that degrade the user experience.

Patch management plays a critical role in preventing systems against vulnerabilities. Software and operating systems often contain vulnerabilities that attackers can exploit. To mitigate these risks, vendors like Microsoft release fixes, patches, or updates. Regularly applying these updates (e.g., via Windows Update) ensures systems remain secure by addressing known vulnerabilities, maintaining integrity, and preventing breaches.


![](images/module-374-003.png)

( Image Source : https://cocosenor.com/articles/windows-7/what-should-i-do-before-upgrade-windows-7-to-windows-10.html )


Windows Update delivers various types of updates to enhance and secure your system. These include:

- `Security Hotfix:` This is a critical update aimed at addressing severe security vulnerabilities. It should be applied immediately to protect your system from potential threats and breaches.

- `Patch:` A patch is designed to fix specific issues in software or operating system code that do not pose a security risk but may cause functionality problems within the system or application.

- `Service Pack:` Bundles all updates (patches, hotfixes) released up to its publication. Installing a service pack eliminates the need for individual patches, though subsequent updates must still be applied separately.


---
## Managing Updates with Windows Server Update Services (WSUS)

Managing updates across a large network of systems can be challenging. To streamline this process, Microsoft offers Windows Server Update Services (WSUS). WSUS enables administrators to create a central WSUS server that downloads updates from the Internet. These updates can be tested on a subset of systems to ensure compatibility before being deployed network-wide.

The WSUS server provides a web-based management interface, allowing administrators to manually approve updates. Once approved, updates are distributed from the WSUS server to the various systems in the network. WSUS also supports the creation of computer groups, enabling tailored update deployment to different segments of the network. This centralized approach helps ensure that all systems remain current with necessary patches and hotfixes, enhancing overall network security and efficiency.


![](images/module-374-002.png)

( Image Source : https://www.itarian.com/patch-management/wsus-patch-management.php )


Windows Server Update Services (WSUS) provides several benefits for managing updates over a network. By centralizing the update process, WSUS reduces the amount of bandwidth that would otherwise be consumed by each system individually downloading updates from the Internet. Clients receive only those updates that have been approved by administrators because they are configured to obtain updates only from the WSUS server, not directly from the Internet. This setup ensures that only approved updates are installed, and the installation process is handled automatically by the system, bypassing the need for user intervention-who typically do not have the necessary privileges to install software.

To install WSUS on a Windows server, navigate to Server Manager and use the Add Roles and Features wizard. After WSUS is set up and updates are downloaded, administrators must approve the updates before they are deployed. The final step is to configure client systems to connect to the WSUS server for updates, so that they no longer need to obtain updates from the Windows Update site. It's important to note that WSUS is designed to work only with Microsoft software updates.


---
## Utilizing Antivirus and Anti-Spam Software

Installing antivirus software on all client and server systems is essential to protecting against malicious software. Each system, from individual desktops to specialized servers such as email servers, should have antivirus software tailored to its specific role. For example, email servers require specialized anti-virus protection, not standard desktop solutions.

An effective anti-virus policy should require the installation and proper configuration of anti-virus software throughout the network, including both client and server systems. Antivirus software plays a critical role in defending against a variety of threats, including viruses that can disrupt system operations and use features such as email address books to spread malicious content.

Antivirus software can be automatically deployed and managed through tools such as Group Policy. Popular antivirus products, such as Symantec Norton Antivirus, McAfee Antivirus, Bitdefender Antivirus, Avast Antivirus, and Trend Micro Antivirus, provide similar core features. These features help detect, quarantine, and remove malicious software to maintain the security and integrity of your systems.

To effectively protect your systems from malware, it's important to use an antivirus software that offers certain features:

- `Scheduled Scans` : Most antivirus products provide a scheduling feature that allows you to automate virus scans. Regular scans help identify and resolve potential infections before they can cause significant damage.

- `Scheduled Definition Updates` : Antivirus software should allow users to schedule virus definition updates. Virus definitions are lists of known threats that enable the software to recognize and combat new viruses. Regular updates ensure your system is protected against the latest threats.

- `Real-Time Protection` : This feature scans files as they are accessed, offering immediate protection against threats. Real-time protection operates automatically, eliminating the need for manual scans. The software can be configured to clean or quarantine any detected viruses.

- `Email Integration` : Many antivirus products integrate with email software to scan incoming and outgoing messages for malicious content. Server-class antivirus solutions should be installed on email servers to scan emails before they reach user mailboxes, providing an additional layer of security.


---
## Configuring Anti-Spam Software and Spam Filters

Spam is often the result of spammers harvesting email addresses from websites or forms. To combat this problem, it's vital for organizations to implement effective spam filtering solutions on their email servers. For example, a well-configured spam filter can prevent thousands of unwanted messages from reaching your organization's mail server each day, as demonstrated by one organization that blocks 40,000 spam messages daily.

In addition to standalone spam filters, organizations may want to consider investing in all-in-one security appliances. These devices integrate multiple security functions such as firewalls, intrusion detection systems, virus scanners, and spam filters to provide comprehensive protection.

Typically installed at the network perimeter, these appliances prevent malicious traffic from entering the network. Key features of these all-in-one security appliances include:

- `URL Filter` : This feature restricts access to specific websites, helping to block non-essential sites like social media platforms and improve employee productivity.

- `Content Inspection` : The appliance can inspect the payload of network packets, allowing it to filter traffic based on content and block potentially harmful commands or data transfers.

- `Malware Inspection` : These appliances also offer built-in malware protection, defending against a range of threats including viruses, adware, spam, and other malicious software.

By utilizing these tools, organizations can significantly reduce the risk of spam and other forms of cyber threats.


---
## Understanding and Managing Spyware and Adware

Spyware is malicious software that monitors your Internet activity without your consent, while adware generates unwanted advertisements, often promoting various products or websites. These types of software often find their way onto systems through compromised or malicious websites.

To prevent spyware and adware, you can use specialized anti-spyware tools. Prominent examples include Spybot, Ad-Aware, and Microsoft's Windows Defender. Anti-spyware software has evolved to include features similar to those found in antivirus programs, such as real-time protection and scheduled scans. For example, Windows Defender provides comprehensive protection with the following features:

- `Antivirus and Anti-Malware` : Provides protection against viruses, spyware, and other types of malware.

- `Real-Time Protection` : Continuously monitors system activity to block threats as they occur.

- `Scheduled Scans` : Allows you to set regular scans to detect and remove malware.

- `Browser Hijack Protection` : Prevents unauthorized changes to your browser settings and homepage.

- `Automatic Updates of Malicious Software Definitions` : Ensures that your software stays up-to-date with the latest threat definitions.


---
## Configuring Phishing Filters and Pop-Up Blockers

Web browsers come with important features such as phishing filters and pop-up blockers to help improve your online security and browsing experience.

`Pop-Up Blocker` : To configure the Pop-up Blocker in Microsoft Edge, go to the Settings and More (...) menu, and then select Settings | Cookies and Site Permissions | Pop-ups and Redirects. By default, pop-ups and redirects are blocked to prevent unwanted interruptions. However, you can whitelist specific sites that require pop-ups for legitimate functions to ensure that you can still view necessary content without compromising security.

`Phishing Filter` : Microsoft Edge includes the SmartScreen Filter, designed to protect users from phishing attacks and malicious downloads. If you visit a potentially harmful site, SmartScreen Filter displays a warning to alert you. You can also manually report suspicious sites to improve the accuracy of the filter and protect others.

By configuring these features properly, you can prevent and minimize disruptions caused by unwanted pop-ups and phishing attempts while you browse.

The next section of the module will cover `Hardware and Mobile Security`.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/securing-systems"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Hardware and Mobile Security
---

This section covers essential security practices for protecting systems like laptops, mobile devices, and organizational data. Security must extend beyond the office, requiring robust measures to safeguard resources used remotely. Effective protection involves understanding and mitigating risks associated with portable devices and sensitive information.


---
## Hardware Security

Securing hardware devices—such as switches, routers, and laptops—is vital to prevent theft and tampering.


#### Best Practices

- `Network Equipment:` Store routers and switches in locked server rooms with restricted access.

- `Portable Devices:`Use lockdown cables to secure laptops, monitors, and projectors to desks. (`Note:`While cables deter opportunistic theft, they can be cut.)

- `High-Security Environments:`Store removable drives and mobile devices in safes or locking cabinets when unused.


---
## Mobile Device Security

Mobile devices, such as smartphones and tablets, pose significant security concerns because they store local copies of corporate data and messages. Implementing strong policies for the use of mobile devices and ensuring compliance with those policies is critical to protecting sensitive information.


#### Connection Methods and Receivers

Mobile devices connect to networks and the Internet through various methods, each with its own security considerations:

- `Cellular`: Mobile devices typically use cellular networks provided by their service providers to connect to the Internet and networks.

- `Wi-Fi`: Devices can connect to corporate Wi-Fi networks to access the Internet and use network resources. The security of Wi-Fi networks must be managed to prevent unauthorized access.

- `SATCOM (Satellite Communication)`: Used to send and receive small amounts of data, such as in point-of-sale systems. SATCOM provides connectivity where cellular networks are not available.

- `Bluetooth`: Allows devices in close proximity (within 10 meters) to connect using the 2.4 GHz frequency. Bluetooth security must be managed to prevent unauthorized connections and data transfer.

- `NFC (Near Field Communication)`: Enables data exchange between devices within two centimeters of each other, used to share contacts or make payments. NFC security is critical to prevent unauthorized data exchange.

- `ANT`: A low-power wireless communication protocol that transmits data between devices using the 2.4 GHz frequency. ANT is more power efficient than Bluetooth, making it suitable for smart devices.

- `Infrared (IR)`: A wireless communication method that requires line of sight between devices. IR is less commonly used but can be secure if the physical connection is controlled.

- `USB`: Connects mobile devices to computers via USB cables to transfer data, such as videos and pictures. Make sure USB connections are secure to prevent data breaches.

- `Point-to-Point`: Direct communication between two devices. Security measures should be in place to prevent unauthorized access during these interactions.

- `Point-to-Multipoint`: Involves sending data from one device to multiple others simultaneously. Security must be maintained to protect data during distribution.

- `GPS (Global Positioning System)`: Mobile devices use GPS to provide location-based services. Protecting GPS data is important to prevent unauthorized tracking and disclosure of location information.

- `RFID (Radio-Frequency Identification)`: RFID technology involves attaching tags to objects and tracking them using radio waves. While useful for inventory management and asset tracking, RFID can pose security risks if not managed properly. Unauthorized RFID readers can potentially access data from tags.


#### Security Considerations

There are a variety of connectivity methods available for mobile devices (listed above), and managing their security is critical. Consider the following practices to leverage mobile device security:

- `Disable Unnecessary Connectivity`: If certain connectivity features (e.g., Bluetooth, NFC, or RFID) are not needed, disable them to reduce the risk of unauthorized access and data breaches.

- `Implement Strong Authentication`: Ensure that mobile devices are secured with strong authentication methods such as PINs, passwords, biometric authentication, or multi-factor authentication (MFA).

- `Keep Software Up-to-Date`: Regularly update mobile operating systems and applications to protect against vulnerabilities and security threats.

- `Encrypt Data`: Use encryption to protect sensitive data stored on mobile devices and during transmission.

- `Use Mobile Device Management (MDM)`: Implement MDM solutions to enforce security policies, manage app installations, and remotely wipe devices if necessary.

- `Educate Users`: Provide training on safe mobile device usage practices, including avoiding suspicious links and apps, and understanding the risks of connecting to unsecured networks.

The next section of the module will cover `Enforcement and Monitoring in Mobile Device Management`.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/hardware-and-mobile-security"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Monitoring in Mobile Device Management
---

Effective management of mobile devices requires robust policy enforcement and continuous monitoring to ensure security and compliance. Key considerations include:

- `Third-Party Application Stores:` Disable access to third-party app stores to control the applications installed on devices and prevent the installation of potentially harmful or unauthorized software.

- `Rooting/Jailbreaking:` Monitor for rooting or jailbreaking, which grants users privileged access and can compromise device security by allowing unauthorized modifications.

- `Sideloading:` Restrict sideloading of applications by allowing installations only from approved sources to maintain control over the software on devices.

- `Custom Firmware:` Keep devices up-to-date with the latest firmware and monitor for unauthorized firmware upgrades to ensure devices remain secure and functional.

- `Carrier Unlocking:` Monitor devices for carrier unlocking, which can compromise device security and compatibility. Carrier unlocking typically involves fees and should be managed according to organizational policy.

- `Over-the-Air (OTA) Firmware Updates:` Use OTA updates to keep devices current with the latest firmware and OS updates, ensuring they benefit from security patches and enhancements.

- `Camera Use:` Establish policies on camera use in the workplace. Disable cameras if not permitted to prevent unauthorized photo capturing, which could pose security risks.

- `SMS/MMS/RCS:` Implement policies SMS, MMS, and RCS use policies to control when and how employees can send messages, especially to prevent distractions or misuse.

- `External Media:` Disable slots for external media such as SD or MicroSD cards to control data transfer and prevent the introduction of potentially harmful external media.

- `USB On-the-Go (OTG):` Manage USB OTG functionality to control what types of devices can connect to mobile devices, potentially limiting the risk of data breaches or malware.

- `Recording Microphone:` For privacy reasons, consider disabling the recording microphone on devices to prevent unauthorized audio recordings.

- `GPS Tagging:` Evaluate and control GPS tagging capabilities to prevent unwanted tracking of employee locations through photos or other means.

- `Wi-Fi Direct/Ad Hoc:` Monitor and manage wireless networking features to control connectivity modes and ensure secure access to networks.

- `Tethering:` Restrict tethering capabilities to prevent users from sharing their mobile Internet connection with other devices, potentially exposing them to security risks.

- `Hotspot:` Disable the hotspot feature to prevent devices from being used as wireless access points, which could expose the network to potential attacks.

- `Payment Methods:` Control and monitor payments on mobile devices to safeguard against unauthorized transactions and potential fraud.


---
## Deployment Models for Mobile Devices

When integrating mobile devices into the workplace, organizations can choose from several deployment models, each with its own benefits and considerations. Here are the main deployment models:

- `Bring Your Own Device (BYOD):` In the BYOD model, employees use their personal mobile devices for work purposes. This approach reduces costs for the organization by eliminating the expense of purchasing devices. However, it requires clear policies for device management, security and access control.

- `Corporate-Owned, Personally Enabled (COPE):` In the COPE model, the organization provides devices to employees while allowing personal use. This model enhances security over BYOD because the devices are owned and managed by IT. Employees benefit from having a company-issued device that can be configured and monitored according to corporate policies.

- `Choose Your Own Device (CYOD):` With CYOD, the organization provides a list of approved devices from which employees can choose their preferred option. This model provides flexibility and ensures that selected devices meet corporate security standards, as all options are pre-approved by IT.

- `Corporate-Owned:` In the corporate-owned model, the organization fully manages and controls the devices. Employees are required to strictly adhere to corporate policies regarding device use. This model provides the highest level of control and security, as the organization has complete oversight of both hardware and software configurations.

Each deployment model offers different benefits depending on the organization's needs for security, control, and employee flexibility.

For the Security+ exam, it's important to understand the different deployment models for mobile devices.

The next section will cover `Recap of Implementing Host-Based Security`.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/monitoring-in-mobile-device-management"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Recap of Implementing Host-Based Security
---

## Endpoint Protection

- `Antivirus`: Install and update antivirus software on endpoints to protect against viruses.

- `Anti-malware`: Use anti-malware software, often bundled with antivirus solutions, to protect against other types of malware.

- `Endpoint Detection and Response (EDR)`: Monitors endpoint activity to detect, investigate, and remediate threats.

- `Data Loss Prevention (DLP)`: Monitors and prevents sensitive data from being leaked or sent through unauthorized channels.

- `Host-Based Firewall`: Controls traffic to and from a system to protect it from unauthorized access and threats.

- `Host-Based Intrusion Detection System (HIDS)`: Monitors system logs and events to detect possible attacks, but does not actively block threats.

- `Host-Based Intrusion Prevention System (HIPS)`: Actively blocks threats detected in system activity.

- `Next-Generation Firewall (NGFW)`: Filters traffic with deep packet inspection and includes intrusion prevention features.


---
## Boot Integrity

- `Secure Boot`: A UEFI feature that ensures the boot environment hasn't been tampered with by validating boot files at startup.

- `Measured Boot`: Checks the integrity of the boot environment and stores hashes in a Trusted Platform Module (TPM).

- `Boot Attestation`: Proves to a remote system that the software running on it is trustworthy after boot.


---
## Data Security in Databases

- `Tokenization`: Replaces sensitive data with substitute values (tokens) that are mapped to the original data in a secure token service.

- `Hashing`: Converts data to fixed-length values (e.g., for password storage). Commonly used for storing passwords securely.

- `Salting`: Adds random data to passwords before hashing to thwart rainbow table attacks.


---
## Host-Based Firewalls

- Host-based firewalls are software-based firewalls installed on individual systems (e.g., desktops, laptops, servers) that control incoming and outgoing network traffic.


---
## Host-Based Intrusion Detection System (HIDS)

`Function`: Monitors and analyzes activities on a specific system to detect suspicious behavior and generate alerts.

`HIDS Monitors`:

- `Memory`: It checks for unusual or suspicious programs running in memory.

- `System Files`: It uses hash values to monitor system files for unauthorized changes.

- `Log Files`: It analyzes application logs for signs of suspicious activity.

- `File System`: It monitors changes to file attributes such as permissions, ownership, size, and last access time.

- `Connections`: It examines network connections for unauthorized access attempts or port scans.


---
## Host-Based Intrusion Prevention System (HIPS)

`Function`: Similar to HIDS. However, it also actively prevents malicious activities by taking actions like locking the system or stopping network connections when suspicious behavior is detected.

`Capabilities`: Can block connections, terminate processes, or apply other preventive measures to protect the system.


---
## Patch Management

`Updates`:

- `Security Hotfix`: Critical patches for vulnerabilities.

- `Patch`: Fixes specific non-security issues.

- `Service Pack`: Bundles all prior updates.

`WSUS`: Centralizes update deployment to conserve bandwidth and ensure compliance.


---
## Antivirus and Anti-Spam Software

`Antivirus`:

- `Features`: Scheduled scans, real-time protection, scheduled definition updates, and email integration.

- `Examples`: Symantec Norton, McAfee, Bitdefender.

`Anti-Spam`:

- `Spam Filters`: Block unwanted emails.

- `All-in-One Appliances`: Combine firewall, IDS, antivirus, and spam filtering.


---
## Spyware and Adware

- `Spyware`: Monitors user activities without consent.

- `Adware`: Generates unwanted ads.

- `Prevention Tools`: Anti-spyware software (e.g., Spybot, Ad-Aware) with features like real-time protection and scheduled scans.


---
## Phishing Filters and Pop-Up Blockers

- `Pop-Up Blocker`: Blocks unwanted pop-ups; customizable to allow trusted sites.

- `Phishing Filter`: Protects against phishing attacks; alerts on suspicious sites.


---
## Hardware Security

- `Secure Facilities`: Store routers and switches in secure rooms with restricted access.

- `Lockdown Cables`: Use cables to secure portable devices like laptops; store in safes or cabinets when not in use for added security.


---
## Mobile Device Security

`Policies`: Implement strong policies for mobile device use.

`Connection Methods`:

- `Cellular`: Use cellular networks for internet access.

- `Wi-Fi`: Manage Wi-Fi security to prevent unauthorized access.

- `SATCOM`: Use for data transfer in remote areas.

- `Bluetooth`: Secure Bluetooth connections to prevent unauthorized data transfer.

- `NFC`: Protect NFC data exchanges.

- `ANT`: Efficient for low-power devices.

- `Infrared (IR)`: Secure line-of-sight communication.

- `USB`: Ensure secure USB connections.

- `Point-to-Point/MultiPoint`: Secure direct and broadcast communications.

- `GPS`: Protect location data from unauthorized access.

- `RFID`: Manage RFID tags to prevent unauthorized reading.


---
## Security Considerations

- `Disable Unnecessary Features`: Turn off unused connectivity options to minimize risks.

- `Strong Authentication`: Use PINs, passwords, biometrics, or MFA.

- `Keep Software Updated`: Regularly update mobile OS and apps.

- `Encrypt Data`: Protect sensitive data with encryption.

- `Mobile Device Management (MDM)`: Enforce policies and manage devices remotely.

- `User Education`: Train users on secure device use and risks of unsecured networks.


# Implementing Host-Based Security
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/implementing-host-based-security"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


