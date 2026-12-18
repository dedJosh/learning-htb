<!-- htb-academy-module: 369 -->

# Introduction
---

A big part of keeping systems secure is following best practices for hardening operating systems and applications. Hardening a system means removing unnecessary software and features. The idea is that the more software and features you have, the more vulnerabilities there are for hackers to exploit.

This module discusses how to reduce security threats by using good techniques for hardening both operating systems and applications.


# Operating System Hardening for Security+
---

OS hardening involves removing unnecessary features, disabling unneeded services, and eliminating redundant accounts to reduce the attack surface—the parts of a system vulnerable to exploitation.

To harden a system, you need to perform several tasks, including removing unnecessary parts, uninstalling unneeded software, turning off unused services, and disabling extra accounts. This section covers some of the most important steps you should take to harden a system.


---
## Uninstall Software

The first step in hardening is to remove unnecessary software from your system. Start by removing unnecessary third-party applications. New computer systems frequently include preinstalled software that remains unused. For enterprise environments, best practice dictates reformatting systems and installing a fresh operating system, either manually or through imaging. For personal computers where reinstallation isn't feasible, manually remove all unused applications.


![](images/module-369-002.png)

( Image Source : https://www.easeus.com/pc-transfer/uninstall-programs-in-windows-server.html )


Modern Windows operating systems feature minimal default installations, though administrators should still review and remove any unnecessary third-party applications on both client and server versions. Consult Microsoft's official documentation for current procedures: [Microsoft’s official blogpost](https://support.microsoft.com/en-us/windows/uninstall-or-remove-apps-and-programs-in-windows-4b55f974-2cc6-2d2b-d092-5905080eaf98) .


---
## Disabling Services

After uninstalling unnecessary software, focus on the services (Windows) or daemons (Linux) running in the background. Each service adds functionality to the operating system.

Please check this document for [Service Disabling Steps](https://learn.microsoft.com/en-us/answers/questions/1531024/how-to-permanently-disable-windows-update-service) .

Windows Remote Desktop is an example of a commonly used Windows service. It allows remote access to your Windows desktop.


![](images/module-369-001.jpg)

( Image Source : https://www.thewindowsclub.com/which-windows-10-services-safe-to-disable )


The Security+ examination assesses knowledge of hardening methodologies. A critical principle involves disabling non-essential services to mitigate risks like buffer overflow attacks. Always research service functions thoroughly before modification, and verify changes in non-production environments first.


---
## Hardening Interfaces

When securing systems, it's important to limit access to management software and interfaces. The idea is that if certain employees cannot access these tools, they won't be able to change system or application settings.

You can restrict access to management interfaces in several ways, with system-provided policies being one of the best methods. For example, starting with Windows Vista, Microsoft introduced User Account Control (UAC), which limits access to certain commands unless the user has the proper privileges.

Don't just assume that malicious users won’t find a way to get access to the program. It's also crucial to limit user privileges and permissions to further protect the system.


---
## Account Security

Security best practices recommend disabling rather than deleting unused accounts, as these may be required subsequently. Windows 10, by default, disables the Administrator account. Examination candidates should note that comprehensive hardening includes proper account management.


---
## Patch Management

A critical step in hardening a system is ensuring that it is patched on a regular basis. Patching is the process of applying software fixes to known bugs in the software running on the system. These bugs are vulnerabilities that hackers can exploit to gain access. Failure to patch your system regularly leaves it vulnerable to attack by experienced hackers.

The most important types of patches to know for the Security+ exam include:

- `Security Hotfix:` Also known as a critical update, it addresses severe security vulnerabilities that should be applied promptly to mitigate risks.

- `Patch:` It is a fix for specific problems in software or operating system code, addressing issues that are less critical than those addressed by hotfixes.

- `Service Pack:` This package contains all updates, patches, and security hotfixes released for a product up to a specific date. Installing a service pack eliminates the need to install each update up to that release individually, although subsequent patches and fixes must still be applied.

Keeping your system patched is critical to its security. Regular patching helps to eliminate software vulnerabilities that are often exploited by hackers to gain access to your system.


---
## Password Protection

As a final step in your system hardening process, it's important to implement password protection measures for your assets. This involves securing the CMOS setup program with a password to prevent unauthorized changes. At boot time; most systems now require both a username and password to log in, which increases security by preventing automatic logins.

In addition, consider applying password protection to other resources such as routers, switches, and printers. Even mobile devices such as laptops and phones, which often contain sensitive corporate information, should require passwords at startup.

It's not enough to require passwords; it's critical to follow good password practices. Ensure that all passwords are at least eight characters long and contain a mix of upper- and lowercase letters, numbers, and symbols. Encourage users not to write down their passwords, as written passwords are easily compromised.


---
## Registry Hardening

System hardening should include securing the Windows registry, which functions as a centralized database for all system configurations. While most settings can be configured through the Control Panel, advanced modifications require using the "regedit.exe" utility. Caution is essential when editing the registry directly, as improper changes may lead to system instability. Only trained personnel should perform registry modifications.

The registry hardening process primarily involves restricting permissions to sensitive areas. A key security concern is the "Run" registry section, which manages startup programs. Malware often targets this area to achieve persistence. By modifying permissions to grant access only to administrators, system security can be significantly improved.

When working with the registry:

- “Regedit.exe” is the tool used to modify it.

- You can adjust permissions by right-clicking on a registry section and selecting "Permissions."

- Use “regedit.exe /E” to export registry settings to a “.reg” file.

- Use “regedit.exe <filename.reg>” to import registry settings from a “.reg” file, facilitating easy deployment of custom settings across multiple systems.


---
## Disk Encryption

Drive security constitutes a critical component of system hardening. While file and folder permissions provide basic protection, these measures can be circumvented by booting from alternative operating systems. Full disk encryption addresses this vulnerability by rendering data inaccessible without the proper decryption key, regardless of the boot method employed.

Primary disk encryption solutions include:

- `Encrypting File System (EFS)` : It encrypts individual files on an NTFS-formatted drive. Access is restricted to the file's encryptor by default.

- `BitLocker` : It encrypts the entire drive, ideal for laptops and devices prone to loss or theft.

This section has covered the fundamental concepts of operating system hardening. The next section will explore additional system hardening techniques.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/operating-system-hardening-for-security"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Network and System Hardening
---

Now that you have OS hardening fundamentals covered, let's examine key tools and techniques security administrators use to secure networks and systems.


---
## Network Security Hardening

The first step in network hardening is to update the firmware on all network devices. Although network devices are hardware, they run software known as firmware, which is stored in flash memory. To update the firmware, visit the manufacturer's website, download the latest version, and apply it to fix known bugs.

After updating the firmware, ensure you set a password to manage the device. Most modern devices, such as routers and switches, come with a web management interface. Protect this interface with a password and configure it to use HTTPS when available.

To improve network security, use the most secure devices possible. For example, use switches instead of hubs. Switches direct traffic only to the port connected to the destination system, making it difficult for sniffers to capture network traffic. Hubs, however, broadcast all traffic to every port, allowing anyone with a sniffer to view all network communications.


#### Port Security

The majority of network switches are equipped with a port security feature that restricts system connectivity to a port by utilizing designated MAC addresses. This functionality is often referred to as MAC (Media Access Control) limiting.

The following is an example of how to configure port security on a Cisco switch. This configuration restricts the systems that can connect to port 1 by specifying a MAC address for that port.


#### Enter global configuration mode:

```txt
switch# configure terminal
```


#### Select the interface you want to configure:

```shell
switch(config)# interface gigabitEthernet 0/1
```


#### Enable port security on the interface:

```shell
switch(config-if)# switchport port-security
```


#### Specify the maximum number of MAC addresses allowed on the port:

```shell
switch(config-if)# switchport port-security maximum 1
```


#### Define the MAC address that is allowed on this port:

```shell
switch(config-if)# switchport port-security mac-address 00:1A:2B:3C:4D:5E
```


#### Set the violation mode (e.g., protect, restrict, shutdown):

```shell
switch(config-if)# switchport port-security violation shutdown
```

`Note:` It is essential to remember for the Security+ exam that port security, which controls which systems can connect to a given port based on their MAC address, is a key feature of network switches.


#### MAC Limiting and Filtering

MAC (Media Access Control) filtering is a prevalent access control method employed in devices such as network switches and wireless access points. In the case of wireless access points, MAC filtering enables administrators to determine which MAC addresses have the privilege to access the wireless network. This process is referred to as "MAC limiting," as it restricts network access based on MAC addresses.

In contrast, on a network switch, MAC filtering serves a slightly different purpose. It restricts the transmission of data between systems on the network. This is usually implemented along with port security, which enables one to specify which ports on the switch can act as "source ports" for transmitting data to designated systems.


#### Disable Unused Interfaces (Ports)

A critical aspect of network administration involves the determination of which systems may connect to which ports on a switch, as well as the disabling of ports that aren't being used. This measure is essential to prevent unauthorized individuals from gaining access to the network through open ports. The following is an example of how to navigate to port 4 on a switch and disable it using the shutdown command:


#### Enter global configuration mode:

```txt
switch# configure terminal
```


#### Select the interface you want to configure (port 4 in this case):

```shell
switch(config)# interface gigabitEthernet 0/4
```


#### Disable the port:

```shell
switch(config-if)# shutdown
```

`Note` : For the Security+ exam, remember that disabling any unused ports on the switch is an important step in hardening the network.


#### 802.1X

A common method of network hardening is to require valid credentials before allowing a network connection. Unlike regular operating system logins where systems often already have network access, the 802.1X standard (an IEEE standard for network access control) implements port-based access control. With 802.1X, network access is granted only after authentication within the 802.1X environment, applying to both wired and wireless networks.


![](images/module-369-005.png)

( Image Source : https://www.cloudradius.com/the-stages-of-802-1x-authentication/ )


For the Security+ exam, remember that 802.1X is a common authentication protocol used to control access to physical network resources, such as connecting to a switch or wireless access point.


#### Rogue Machine Detection

Monitoring the network involves detecting rogue machines - unauthorized devices connected to the network. Reasons someone might connect unauthorized devices include:

- `Rogue System` : An individual might connect a system running a packet sniffer to capture confidential information such as passwords, transmitted across the network.

- `Rogue Device` : An example of a rogue device is a wireless router connected to the network by an employee wanting corporate network access for personal devices.

While network hardening measures like port security help prevent rogue systems, it's critical to monitor all network devices. If you detect an unauthorized device, immediately disable its switch port and investigate.


---
## System Hardening

Now that you're familiar with network access control methods, let's explore common system hardening tools relevant for the Security+ exam.


#### Group Policies

Group Policy is a key Windows hardening tool that enables administrators to control features like group memberships, services, password policies, and desktop restrictions (e.g., Run command availability).

Group policies can be configured on individual systems or centrally through Active Directory. When configured in Active Directory, these settings apply to multiple systems and users, updating every 90 minutes, at next logon, or at system restart.

Common User Configuration settings in Group Policies include:

- `Scripts (Logon/Logoff):` Configure scripts to run when a user logs on or logs off.

- `Internet Explorer Maintenance:` Set up configurations for Internet Explorer, such as a favorites list or default home page.

- `Control Panel:` Enable or disable features of the Control Panel to prevent users from making system changes.

- `Desktop:` Control which icons appear on the desktop, such as My Computer, Internet Explorer, and My Documents.

- `Start Menu and Taskbar:` Manage what items can appear in the Start menu, such as the Run and Search commands.

Apply these policies network-wide at the domain level in Active Directory, or target specific organizational units (OUs) to affect only certain computers or users.


![](images/module-369-004.png)

( Image Source : https://redmondmag.com/articles/2016/01/12/group-policy-fundamentals.aspx )


#### Security Templates

Security templates are a useful feature in Windows for quickly applying security settings across multiple systems. Here's a brief overview:

- `Purpose` : Security templates are text files that contain policy settings. They enable you to configure security settings in a standardized way.

- `Create` : To create these templates, use the Security Templates snap-in in the Microsoft Management Console (MMC).

- `Deploy` : Once you’ve configured the template, you can import it into the group policies of a local system or into Active Directory. This way, you can apply consistent security settings across all systems or specific organizational units (OUs).

- `Modify` : After creating a template, you can modify its policy settings and save the updated file as needed.

Security templates streamline the process of policy enforcement and ensure consistency across your network.


![](images/module-369-003.png)

( Image Source : https://www.sciencedirect.com/topics/computer-science/security-template )


#### Patch Management

Applying patches is crucial for system security. When vendors discover software vulnerabilities, they release patches to fix them. Unpatched systems remain vulnerable.

Instead of running Windows Update individually on each system, implement a structured patching strategy. Tools like Windows Server Update Services (WSUS) help by centrally managing patch downloading, testing, and deployment.

This section covered network and system hardening techniques. Network hardening includes port security, MAC filtering, disabling unused ports, 802.1X authentication, and rogue machine detection. The next section will cover `Security Baseline and Posture` ."


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/network-and-system-hardening"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Security Baseline and Posture
---

A security baseline is a set of standard configurations approved by an organization to ensure that a system or device is secure. All systems must follow this baseline to meet the organization's security standards.

Once a system is set up with the security baseline, any changes to it must go through the organization's change management process. After changes are made, the system should be tested to ensure that it remains secure. For example, make sure that no new vulnerabilities have been introduced, such as open ports or insecure software.

Different types of systems may have different security baselines. For example, a Web server in a demilitarized zone (DMZ) will have more stringent security requirements than an internal system on the local area network (LAN). Although the internal system is secured, it may have more software and services than the web server in the DMZ.

Security baselines are documented so that anyone setting up a system knows how to achieve the required level of security. The documentation can include:

- Physical security requirements

- Network connection needs

- Configuration settings for system security

- Patch requirements


---
## Security Posture Management

Use the security baseline documentation to set up the initial security baseline on a system. Effective methods include imaging a system with a preconfigured setup or applying a security template to achieve the desired baseline.


#### Continuous Security Monitoring

Once the initial baseline is configured, ongoing monitoring is essential to ensure that the system remains secure. This includes using tools and technologies to detect security issues as they arise. Regular vulnerability scans are critical to identify known vulnerabilities and check for misconfigurations or missing patches. Useful tools include:

- Nessus (available for Linux)

- Microsoft Baseline Security Analyzer (MBSA)

- GFI LANguard

MBSA is available for free, while Nessus offers a free version for up to 16 IP addresses; full versions and LANguard are commercial products. Enterprise solutions such as Microsoft's System Center Operation Manager (SCOM) and System Center Configuration Manager (SCCM) are also available.


#### Anti-Malware

Continuously use anti-malware tools to protect against malware threats.


#### Patch Management

Apply security patches to systems on a regular basis. Tools such as Microsoft's WSUS and LANguard can help you deploy patches.


#### Network Monitoring

Use Simple Network Management Protocol (SNMP) to monitor network devices that support SNMP and track their configuration and performance statistics.

Remember that continuous monitoring includes regularly checking for vulnerabilities and misconfigurations, using anti-malware to protect your systems, applying patches to keep them current, and using SNMP to monitor device settings and statistics.


#### Remediation

After performing a vulnerability scan to identify configuration errors or missing patches, remediate the issues. Remediation is the process of fixing any vulnerabilities found in the system. For example, if a security configuration setting was not applied, revisit the initial security baseline to ensure that all necessary configuration steps have been completed.

Remediation also extends to the security posture of users connecting to the network. For example, if a network policy server (NPS) is in place, it will verify that users have updated their patches and virus definitions. If these conditions are not met, the NPS can place the user on a restricted subnet. The restricted subnet allows the user to download and install missing updates while preventing access to other network resources. This procedure helps maintain security while addressing remediation needs.


---
## Reporting

Most systems, devices, and applications can be set up to send notifications about certain events. These notifications can vary in their level of severity. For the Security+ exam, it’s important to understand these notifications:

- `Alarms`: Alarms report critical events that typically require immediate administrator action. For example, an alarm might signal suspicious network traffic, prompting investigation.

- `Alerts`: Alerts notify administrators of less critical events that may not require immediate action. For example, an alert might indicate a system coming online or a printer being emptied.

- `Trends`: Trend analysis involves monitoring and analyzing data to identify patterns or potential security issues. For example, repeated connections from the same IP address to multiple ports in a short period may indicate a port scan. Trend analysis helps administrators understand ongoing activities and identify potential threats.

This section covered operating system and network hardening, along with security posture. The next section will cover server hardening procedures.


# Server Hardening
---

In this section we’ll cover essential practices for securing servers on the network, such as limiting the number of open ports and running services.


---
## All Servers

Before discussing specific server types, let's review steps that apply to all servers. First, harden any server by installing only necessary software and services.

After hardening, ensure both the server and its applications are fully patched. Then configure security policies including:

- Password policies

- Account lockout policies

- Auditing settings

Then review all user accounts:

- Deactivate unnecessary accounts

- Enforce strong passwords on active accounts

- Rename default accounts to less predictable names


---
## Web Server

For web servers, you should follow all of the practices listed in the "All Servers" section, and add a few extra steps. First, place web servers in the DMZ, the area between the external firewall and an internal firewall. Harden the web server by making sure there is no unnecessary software or user accounts.

In addition, disable any features of the web server that aren't being used. For example, if your Web site uses only static HTML pages, disable all active content features such as ASP and server-side includes. On Microsoft's IIS server, you can manage these features by going to Server Manager, selecting Remove Roles and Features, and then deselecting the features you don't need under the Web Server role.

If the web server is not intended for public access, disable anonymous access (which allows anyone to access the server) and enable authentication. If the site contains confidential data, secure the web traffic with SSL/TLS.


![](images/module-369-007.png)

( Image Source : https://gitlearning.wordpress.com/2014/07/18/uninstall-roles-and-features/ )


---
## DNS Server

To secure your DNS server, follow all the steps in the “All Servers” section. In addition, limit zone transfers on the DNS server. Zone transfers occur when the primary DNS server sends data to the secondary DNS server. A zone transfer allows the attacker to learn the IP addresses of your systems. In the DNS server properties, you can specify which systems are allowed to receive zone transfers.

You can also block TCP port 53-the port used for zone transfers-on your firewall to prevent outsiders from performing zone transfers. However, this might not be feasible if you have a secondary DNS server located elsewhere on the Internet.


![](images/module-369-006.png)

( Image Source : https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/dns-zone-transfer-options-reset )


---
## DHCP Servers

To secure your DHCP servers, you should follow all of the hardening techniques discussed in the "All Servers" section, as well as take additional precautions. When creating a scope (a range of IP addresses for DHCP to distribute), you must configure it to provide only the number of addresses needed on your network. For example, if there are 20 systems that need addresses, simply set up the scope to allocate only 20 addresses. This way, if an unauthorized device (system #21) establishes a connection, there will be no IP addresses available for the DHCP server to assign, preventing that system from communicating on the network.

In addition, you should implement address reservation, where each IP address in the scope is bound to a specific MAC address. This ensures that each address is assigned only to the network interface card with the corresponding MAC address.


---
## SMTP Servers and FTP Servers

For both SMTP and FTP servers, apply the hardening techniques from the "All Servers" section and implement additional security measures.

For SMTP servers:

- Protect the server with a firewall and open TCP port 25 to allow SMTP traffic.

- Ensure SMTP relaying is disabled. SMTP relaying allows your server to forward messages not intended for it, which hackers can exploit for spamming.

For FTP servers:

- Restrict file uploads and consider allowing downloads only.

- Decide whether to permit anonymous access or enforce authentication.

- If authentication is required, ensure it is secure.


---
## General Strategies

Here is a summary of common strategies to mitigate security incidents:

- `Network Segmentation:` Segmenting the network allows you to control which systems can communicate with each other. Use VLANs and IP subnets to create segments. For example, separate production systems from customer systems, such as hotel guests or students, or segment top-secret systems from other classified systems in high-security environments.

- `Security Layers:` Implement security in layers by patching systems, using firewalls and network segmentation, and hardening systems.

- `Application Firewalls:` Use application layer firewalls to filter traffic based on the payload data in the packet.

- `Manual Updates:` Regularly update systems to ensure that all known security vulnerabilities are patched.

- `Firmware Version Control:` Apply firmware updates to devices such as routers and switches regularly.

- `Wrappers:` Use wrappers, like TCP wrappers, to create connection policies for specific services on a system. For example, in Linux, you can use the “/etc/hosts.allow” file to specify which systems can access services like FTP and HTTP.

- `Control Redundancy and Diversity:` Ensure diversity in the products used to create layers of security. For example, use different firewall products at each layer to make it harder for hackers to bypass all layers if they manage to compromise one.

This section covered another important topic for the Security+ certification: Server hardening. The next section will be a summary of all the topics explained in the module so far.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/server-hardening"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Recap of the Hardening Strategies
---

## Key Points to Remember for the Security+ Certification Exam

During the module, you learned about ways to protect computer systems and applications from common security threats. The following are the key points to keep in mind as you prepare for the Security+ certification exam:

- `Hardening Systems`: Uninstall unnecessary software and disable unnecessary services on all systems.

- `Investigate Running Services`: Determine if each service running on a system is needed. If not, disable it.

- `Disable Unnecessary Accounts`: Disable unnecessary accounts and rename default accounts (e.g., "administrator"). Regularly patch the system.

- `Harden Network Devices`: Update firmware on routers and switches. In highly secure environments, disable unused switch ports and configure port security on used ports to associate a particular MAC address with a port.

- `Use Secure Management Protocols`: Instead of Telnet, use secure protocols like SSH on network devices.

- `802.1X Standard`: This port access control standard controls who has access to wired or wireless networks using a central authentication server, such as RADIUS.

- `Security Tools`: Use security templates and group policies for system hardening. Security templates help create your security baseline, and group policies apply restrictions on the system.

- `Server Hardening Techniques`: For DNS servers, allow zone transfers only to specific hosts. Place public servers, such as DNS and web servers, in the DMZ. Disable unused features on web servers.


#### Understanding Operating System Hardening

The goal of operating system hardening is to reduce the attack surface of a system by removing unnecessary software and disabling unneeded services. This involves disabling unwanted user accounts and renaming default account names. Planning a patch management strategy is crucial; patches must be tested before deployment, and systems should be patched regularly.


#### System Hardening Procedure

Start by updating the firmware on network devices like routers and switches. Disable any ports that aren't being used on the network switch to prevent unauthorized connections. Implement port security on the switch to limit which systems can connect to a particular port, and use MAC filtering to control which systems can send data across the network. The 802.1X standard lets you control network access using a central authentication server, such as a RADIUS server.

In an Active Directory environment, group policies enable the configuration of all systems from one central location. Group policies can manage group membership, running services, and desktop appearance. Security templates help create a security baseline, which is a standard configuration necessary for placing a system in a secure state. To maintain a good security posture, apply a security baseline, continuously monitor the system with vulnerability scanners, and fix any configuration errors identified during monitoring.


#### Server Hardening Best Practices

All servers should be hardened and patched. Web servers should be hardened and placed in a DMZ if they are Internet-facing, protected by a firewall. Disable any unused web server features. For DNS servers, place them in the DMZ and open port UDP 53 on the firewall to allow DNS queries. Limit zone transfers on the DNS server to secondary DNS servers only, and block TCP 53 at the firewall if zone transfers to secondary DNS servers on the Internet are not needed.

In highly secure environments, configure DHCP reservations to associate each IP address with a specific MAC address, preventing unauthorized systems from receiving an IP address from the DHCP server. Disable SMTP relaying on SMTP servers to prevent spam forwarding. For FTP servers, implement authentication to control access to the files on the server.


# Hardening Strategies for Security+
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/hardening-strategies-for-security"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


