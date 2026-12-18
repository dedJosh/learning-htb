<!-- htb-academy-module: 429 -->

# Introduction
---

Understanding the various types of attacks that hackers use to compromise systems and networks is a critical topic for the CompTIA Security+ certification exam. This module not only prepares you for the exam but also equips you with practical knowledge for real-world applications.

In this module, you will learn about different attack methods, including insights into historical attacks that were prevalent in the past. To simplify the learning process, these attacks are categorized into three main types:

- Social Engineering Attacks

- Network-Based Attacks

- Password-Based Attacks

By the end of this module, you will have a solid understanding of these attack types, their real-world implications, and how to defend against them.

The next section will cover `Understanding Social Engineering` where you’ll dive deeper into the tactics attackers use to exploit human behavior and trust.


# Understanding Social Engineering
---

Social engineering is a type of attack where hackers manipulate individuals into compromising security through social interactions, such as phone calls, emails, text messages, or face-to-face conversations. This section provides an overview of social engineering methods and common attack types.


---
## Social Engineering

Social engineering occurs when a hacker attempts to deceive an employee into compromising security by exploiting human psychology. Hackers often pretend to need assistance, taking advantage of people's natural willingness to help others. Their goals typically include:

- Gathering information for future attacks.

- Tricking employees into revealing usernames, passwords, or other sensitive information.

These attacks rely on trust and familiarity, making them highly effective if employees are not trained to recognize and respond to them.


---
## Popular Social Engineering Attacks

Attackers attempt to obtain information from employees or deceive them into compromising security. Below are some of the most common tactics used in social engineering attacks:


#### Impersonation

Impersonation is a prevalent social engineering tactic where hackers pretend to be someone else within the organization. Examples include:

`Impersonating the Administrator` : Attackers may call a user, pretending to be the network administrator. They can ask the user to change their password or reveal account information. They may also inquire about the system's general setup to gather additional details.

`Impersonating a User` : In this scenario, the attacker calls the network administrator, pretending to be a frustrated user who has forgotten their password or needs help accessing the system. An unsuspecting administrator might reset the password or guide the attacker through login procedures, unintentionally granting access.

`Impersonating Management` : If an attacker knows the organization's management team, they may call employees and impersonate a manager. They may ask the employee to take actions that compromise security, such as sharing sensitive information or granting access to restricted areas.

These tactics exploit trust and familiarity within an organization, bypassing technical security measures.

`Note` : For the Security+ exam, it's important to understand that social engineering attacks involve hackers trying to trick individuals into compromising security through social interactions such as calling or emailing.


#### Phishing

Phishing is another common social engineering attack where attackers send fraudulent emails posing as a trusted entity, such as a bank or a well-known company like eBay. The email typically claims there is a security issue and urges the recipient to click a link to verify their account status.


#### How Phishing Works:

The email may appear to come from a bank's security officer, asking the user to follow a link and log in to their account to check for suspicious transactions. The link directs the user to a fake website designed to mimic the legitimate site. When the user enters their credentials, the hacker captures and stores them for malicious use.


#### How to Prevent Phishing:

- Advise users to hover over links to verify the actual URL before clicking.

- Compare the sender's display name with their email address to detect discrepancies.

- Watch for spelling errors and poor grammar, which are common in phishing emails.


![](images/module-429-001.jpg)

( Image Source : https://blog.usecure.io/the-most-common-examples-of-a-phishing-email#PayPal-scam )


One of the most common threats is the PayPal phishing scam. These fraudulent emails usually feature the PayPal logo, and often include convincing legal disclaimers at the bottom. The scam preys on users' anxieties by claiming there are problems with their accounts, and encouraging them to click on a link to fix the supposed problem. It's important to note that these emails can even include authentic-looking fine print, which adds to their deceptive nature.

This section has explained the most common types of social engineering attacks. The next section will continue to explore the other types of social engineering attacks.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/understanding-social-engineering"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Social Engineering Attacks
---

Understanding the various types of social engineering attacks is crucial for both the CompTIA Security+ certification exam and real-world cybersecurity practices. Below are additional social engineering attack types and prevention methods:

- `Smishing:` A variant of phishing where attackers send text messages impersonating trusted entities like banks to trick victims into revealing sensitive information such as passwords or credit card details.

- `Spim:` Also known as "spam over instant messaging," spim involves attackers using bots to discover instant messenger IDs and then sending malicious links through instant messages.

- `Spear Phishing:` Spear phishing involves highly targeted spoofed emails that appear to come from trusted sources, such as colleagues or business partners, aiming to deceive recipients into disclosing confidential information.

- `Spam:` Spam refers to unsolicited mass emails sent to promote products or services. Most email services now have spam filters to protect users from excessive unwanted emails.

- `Eliciting Information:` Attackers use social engineering tactics to get information from users that can be used in future attacks.

- `Prepending:`Prepending occurs when attackers add malicious data at the beginning of legitimate links or information to deceive users into clicking on malicious links.

- `Identity Fraud:` Identity fraud involves attackers stealing personal information, such as Social Security or credit card numbers, and misusing it for fraudulent activities like unauthorized purchases.

- `Invoice Scams:` Attackers send emails claiming overdue invoice payments, directing victims to malicious websites or documents containing harmful code.

- `Credential Harvesting:` Credential harvesting involves collecting login information to gain unauthorized access to user accounts.

- `Reconnaissance:`Attackers gather information about targets through public sources and technical means like ping sweeps and port scans, which are crucial for planning subsequent attacks.

- `Influence Campaigns/Hybrid Warfare:` Influence campaigns use social media to create fake accounts and posts to manipulate public opinion. Hybrid warfare combines conventional military tactics with unconventional methods like terrorism and propaganda during conflicts.

Understanding these types of attacks is essential not only for passing the Security+ exam, but also for real-world cyber threats.

`Note`: For the exam, it's important to understand the differences between phishing, smishing, vishing, spim, spear phishing, credential harvesting, and spam. These types of attacks are likely to be tested, so it is essential to understand their differences.


---
## Shoulder Surfing

Shoulder surfing and dumpster diving are examples of social engineering attacks that don't rely on technology.

Shoulder surfing involves attackers attempting to obtain confidential information by peering over employees' shoulders, whether it's information on their desk or displayed on a computer screen.

Dumpster diving, on the other hand, is when attackers go through a victim's trash to find documents or information that can help compromise security. It can include finding details that are useful for conducting social engineering attacks via phone calls or in-person interactions, or even stumbling upon discarded passwords that have been written down.


---
## Tailgating

Tailgating is a physical security attack where attackers gain unauthorized access to a secure area by closely following an authorized individual who has used their swipe card or passcode to unlock a door.

To prevent tailgating, it is necessary to educate employees about tailgating and emphasize their responsibility not to allow unauthorized individuals into secure areas. Employees should understand that once they unlock a door, they must ensure that others follow proper access procedures.

Many people are uncomfortable enforcing these rules, so security professionals often take additional measures to prevent tailgating. One effective method is the inclusion of a mantrap - an enclosed area between two locked doors. The second door remains locked until the first door closes, allowing authorized personnel to quickly detect and respond to unauthorized access attempts.


---
## Hoaxes

When addressing security concerns, it's important to educate your users about email hoaxes. These are deceptive email messages that present false information and urge recipients to take certain actions. For example, an email hoax might claim that a certain file is causing a critical operating system error and advise the recipient to delete the file. In reality, the file may be required for important system functions.

If you receive an email that doesn't seem to be trustworthy and makes alarming claims, it's a good idea to do some research on the Internet to verify the accuracy of the information in the email.


---
## Physical Attacks

Physical attacks involve gaining physical access to a system or device to perform unauthorized actions or extract information. Common forms include:

- `Malicious USB Cable`: A specially designed USB cable that enables remote control of a device.

- `Malicious Flash Drive`: A USB drive containing malware that activates when plugged into a computer.

- `Card Cloning`: Copying information from a card's magnetic strip onto a blank card for unauthorized transactions.

- `Skimming`: Using a device to capture data from a card's magnetic strip and PINs entered by users.


---
## Supply-Chain Attacks

A company's supply chain includes all the vendors and processes involved in delivering goods to customers. For example, a homebuilder relies on the lumberyard for lumber deliveries, making the lumberyard part of its supply chain. In cybersecurity, a supply chain attack occurs when an attacker targets components or partners within a company's supply chain to disrupt operations. If an organization has robust security measures in place to protect its own assets, attackers can exploit vulnerabilities in the supply chain, knowing that compromised components or resources will eventually reach the targeted organization through this interconnected network.


---
## Why People are Vulnerable to Social Engineering Attacks

There are several reasons why people are vulnerable to social engineering attacks and why these attacks are often successful. First, most people are not aware of the various social engineering techniques and are therefore unprepared for such situations.

The following points outline the principles of social engineering, and explain why hackers often succeed:

- `Authority`: Attackers impersonate figures of authority to compel compliance.

- `Intimidation`: Victims may feel pressured to act out of fear.

- `Consensus/Social Proof`: Attackers use shared information to establish credibility.

- `Scarcity`: Attacks may create a sense of urgency through emails, websites, or calls, convincing victims to act quickly to take advantage of a limited-time offer.

- `Urgency`: By creating urgency in their communications, attackers pressure victims to resolve issues immediately without considering potential security risks.

- `Familiarity/Liking`: Attackers may adopt a friendly demeanor, making victims more inclined to like and assist them.

- `Trust`: Attackers exploit the human tendency to help those in need.

These factors contribute to the effectiveness of social engineering attacks, which take advantage of common human tendencies and lack of awareness to manipulate victims into compromising the security.


---
## Prevention Methods

To protect against social engineering attacks:

- `Employee Training:`Educate employees about common social engineering scenarios and how to recognize them.

- `Verification Procedures:`Implement methods for validating requests, such as secret questions for password changes.

- `Phishing Awareness:` Instruct employees to delete emails requesting them to click links or log in to websites, even if they appear to be from trusted entities.

- `Physical Security:`Use measures like mantrap systems to prevent tailgating.

- `Regular Updates:`Keep employees informed about new social engineering tactics and prevention strategies.

This section covered additional social engineering attack types and prevention methods. The next section will cover `Identifying Network Attacks`.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/social-engineering-attacks-5c832208"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Identifying Network Attacks
---

Now that you've learned about how social engineering attacks can occur, let's explore the different types of network attacks. Network attacks are quite common and occur frequently. It's important to be familiar with these attacks both for real-world scenarios and for the Security+ certification exam.

For the Security+ certification exam, you should know about different types of network attacks. This section covers common attacks such as denial of service (DoS), spoofing, eavesdropping, and on-path (man-in-the-middle) attacks.


---
## Denial of Service (DoS)

A Denial of Service (DoS) attack occurs when an attacker overloads a system with requests. As a result, the system becomes so busy serving the attacker's requests that it cannot handle legitimate requests from other users. For example, an attacker could flood a Web server with numerous network requests, preventing the server from delivering Web pages to users in a timely manner. As a result, frustrated users may seek services from other Web sites.


![](images/module-429-004.jpg)

( Image Source : https://www.insecure.in/dos-attack )


---
## Distributed Denial of Service

A Distributed Denial of Service (DDoS) attack occurs when an attacker uses multiple systems to carry out the attack, which allows them to generate a large volume of requests. In a DDoS attack, the attacker first compromises and gains control of a large number of systems, which are then used to support the attack. These compromised systems are often referred to as "zombie" systems because they operate at the command of the attacker.

A notorious example of a DDoS attack in the past was the Smurf attack, in which the attacker would send ping (ICMP) messages to multiple systems, spoofing the source IP address to appear as if they were coming from the target victim. All responding systems would send their ICMP replies to the victim, overwhelming it with traffic and causing it to crash.


![](images/module-429-003.png)

( Image Source : https://www.wallarm.com/what/smurf-ddos-attack )


Smurf DDoS attacks can take various forms:

- Network-based attacks focus on consuming network bandwidth or overwhelming network devices' processing capabilities, thereby rendering the network unresponsive or slow.

- Application DDoS attacks flood specific software applications or services with requests to force them to crash or become unavailable.

- Operational technology attacks target hardware or software necessary for running industrial equipment.


---
## Spoofing

Spoofing is an attack method where the attacker modifies the source address of information to make it appear as though it originates from a different entity. It's sometimes referred to as 'refactoring' and encompasses several types:

- `IP Spoofing` : It involves altering the source IP address of a packet to disguise its origin.

- `MAC Spoofing` : Here, the source MAC address of a frame is changed to make it seem like it comes from a different system or device.

- `Email Spoofing` : It alters the 'from' address of an email to make it appear as if it's sent from someone else, often used in social engineering attacks.

Attackers may use spoofing techniques to bypass access control lists. For example, many wireless networks use MAC filtering to allow only specific MAC addresses access. Once an attacker identifies permitted MAC addresses, they can spoof their MAC address to mimic one of those allowed. Similarly, IP spoofing can bypass router filters that restrict traffic based on specific IP addresses.


![](images/module-429-002.jpg)

( Image Source : https://www.baeldung.com/cs/spoofed-packets-detection )


Spoofing is commonly employed to evade firewall and network filters. Common tools for packet spoofing include:

`Nemesis:` A Linux tool for crafting different types of packets, including ARP and TCP packets.

```txt
sudo nemesis arp -r -d eth0 -S 192.168.1.1 -D 192.168.1.2 -h 0A:0B:0C:0D:0E:0F -m 10.0.0.1
```

This command sends an ARP reply (-r) through interface “eth0” (-d eth0) from source IP “192.168.1.1” (-S 192.168.1.1) with source MAC “0A:0B:0C:0D:0E:0F” (-h 0A:0B:0C:0D:0E:0F) to destination IP “192.168.1.2” (-D 192.168.1.2) spoofing MAC address “10.0.0.1” (-m 10.0.0.1).

`Hping2:` Another Linux tool that generates ping packets using TCP instead of ICMP, useful for bypassing firewalls blocking ICMP traffic.

```txt
sudo hping2 -S -p 80 -c 3 -s 12345 target_IP
```

This command sends TCP SYN packets (-S) to port 80 (-p 80) of target_IP, sending 3 packets (-c 3) with a source port (-s 12345) set to 12345.

`Macchanger:` A popular Linux program used to alter the MAC address of a system, frequently employed by attackers to spoof their MAC address and gain unauthorized access to wireless networks.

```txt
sudo macchanger -r eth0
```

This command randomizes (-r) the MAC address of interface “eth0”. Alternatively, you can specify a MAC address with “-m” parameter.


---
## Eavesdropping/Sniffing

Eavesdropping, also known as sniffing, is a common type of attack where an attacker intercepts network traffic to view the contents of packets traveling along the network. These packets often contain sensitive information like credit card numbers or login credentials.

To protect against eavesdropping, network switches typically filter traffic and only send data to the port where the intended recipient resides. However, an attacker can disrupt this by manipulating the switch's MAC address table with fake entries, causing the switch to flood all frames to all ports, allowing the attacker to intercept all traffic.

Some popular tools for capturing and analyzing network packets include Wireshark and tcpdump. Wireshark, available for free at [www.wireshark.org](http://www.wireshark.org) , is a leading network analyzer that works on multiple platforms, including Windows and Linux. tcpdump, a command-line tool on Linux, captures network traffic to a file that can be reviewed or analyzed later.


![](images/module-429-005.png)

( Image Source : https://www.hackingarticles.in/wireshark-for-pentester-password-sniffing/ )


For wireless networks, “airodump-ng” is commonly used. It captures wireless traffic using a specified network card, such as “wlan0”, and saves the captured data to a file for analysis.


#### tcpdump

```txt
sudo tcpdump -i eth0 -w output.txt
```

This command captures all traffic on Ethernet interface eth0 (-i eth0) and writes (-w) the data to a file named “output.txt”.


#### airodump-ng

```txt
sudo airodump-ng wlan0 -w wepfile
```

This command captures wireless traffic using the network card “wlan0” with “airodump-ng” and writes (-w) the information to a file named “wepfile”.


---
## Replay Attack

A replay attack begins with a sniffing phase, where the hacker first captures the network traffic they want to replay. Later, they send the captured traffic back out into the network. The attacker may modify the traffic before replaying it, or simply use it to generate additional traffic. An example of a replay attack in wireless hacking is breaking the encryption of a wireless network. If the network has limited traffic, the hacker can capture existing traffic and replay it multiple times to simulate more activity.

Two commonly used tools for replaying network traffic are "tcpreplay" and "aireplay-ng". "Tcpreplay is a Linux command line tool that replays the traffic stored in a capture file created by tcpdump. Here's an example of how to use it:

```txt
tcpreplay -i eth0 captured_traffic.pcap
```

"Aireplay-ng, another Linux command line tool, is used specifically for playing back wireless traffic captured with the airodump-ng command. It helps simulate network activity by playing back captured wireless packets. Here's an example of how to use it:

```txt
aireplay-ng -0 5 -a 00:14:6C:7E:40:80 wlan0
```


---
## MiTM Attack

An on-path attack, also known as a man-in-the-middle (MITM) attack, occurs when an attacker places themselves between two communicating systems. The attacker intercepts and forwards information between these two parties. For instance, when User 1 sends data to User 2, it first passes through the attacker before reaching User 2.


![](images/module-429-006.png)

( Image Source : https://www.imperva.com/learn/application-security/man-in-the-middle-attack-mitm/ )


A variation called the man-in-the-browser (MITB) attack involves embedding a Trojan in the browser through add-ins or scripts. This Trojan can intercept and modify any data entered by the user before it reaches the destination server.

This section has covered common network attacks and strategies. The next section will continue with more types of attacks and how to prevent them.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/identifying-network-attacks"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Network-Based Attacks and Prevention Strategies
---

## Layer 2 Attacks


#### ARP Poisoning

ARP poisoning is a type of attack where an attacker alters the ARP (Address Resolution Protocol) cache of a network. ARP is responsible for mapping IP addresses to MAC addresses. In ARP poisoning, the attacker sends falsified ARP messages onto the LAN (Local Area Network). These messages associate the attacker's MAC address with the IP address of a legitimate network device, such as a router or a server. As a result, traffic meant for that legitimate device gets redirected to the attacker's machine, allowing the attacker to intercept and potentially modify the transmitted data.


#### MAC Flooding

MAC flooding is another Layer 2 attack method where the attacker floods a switch with spoofed MAC addresses. Switches use MAC address tables to determine where to forward traffic. By sending a flood of fake MAC addresses, the switch becomes overwhelmed and can no longer efficiently map MAC addresses to ports. As a result, the switch enters into a state known as "fail-open," where it starts broadcasting traffic to all ports. This enables the attacker to intercept network traffic intended for other devices on the network.


#### MAC Cloning

MAC cloning involves the hacker modifying their device's MAC address to mimic the MAC address of another device on the network. Every network device has a unique MAC address assigned by the manufacturer. By cloning a legitimate device's MAC address, the hacker can impersonate that device on the network. This can be used to bypass network access controls that rely on MAC address filtering, allowing unauthorized access to the network.


---
## Domain Name System (DNS) Attacks

The Domain Name System (DNS) is crucial for converting website names (like www.example.com) into IP addresses that computers use to communicate. DNS attacks target this system to disrupt or manipulate network traffic.


#### DNS Poisoning

DNS poisoning occurs when an attacker compromises a DNS server and alters its records. By manipulating DNS entries, the attacker can redirect users to malicious websites by pointing legitimate domain names to incorrect IP addresses. This deception forces unsuspecting users to visit the attacker's controlled sites instead of the intended destinations.


#### DNS Cache Poisoning

In addition to compromising DNS servers, attackers can also target local DNS caches. These caches store recently accessed website information to speed up future requests. By corrupting these caches, attackers can misdirect users to fraudulent websites even if the legitimate DNS servers are secure. Another method involves modifying the “hosts” file on individual computers, which resolves domain names locally without querying DNS servers. This tactic, known as pharming, tricks users into visiting malicious sites by altering local host settings.


#### Domain Hijacking

Domain hijacking occurs when an attacker takes control of a domain name without the permission of its rightful owner. It can be accomplished through social engineering, where the attacker tricks domain registrars into transferring ownership, or by exploiting vulnerabilities in domain hosting systems to gain unauthorized access.


#### Uniform Resource Locator (URL) Redirection

URL redirection is a DNS attack where the attacker manipulates DNS settings to redirect requests for a domain name to a malicious website under their control. By intercepting DNS queries, attackers can reroute users to fraudulent sites that may steal sensitive information or install malware.


#### Domain Reputation

Domain reputation refers to the reputation of a domain name based on its history of sending spam. If a domain is associated with sending a high volume of spam, it may be blacklisted by spam filtering systems, preventing legitimate email from reaching its recipients. Maintaining a good domain reputation is important for ensuring email deliverability and preventing spam-related security issues.


---
## Pass the Hash

Pass the hash is a hacking technique used on networks that use Microsoft's NT LAN Manager (NTLM) authentication protocol. In this technique, an attacker first compromises a Windows system and extracts hashed passwords from the SAM database. Instead of cracking these hashes, the attacker uses them directly to authenticate and gain access to other systems on the network without knowing the actual passwords, making lateral movement easier. Implementing Kerberos authentication can reduce risk by changing the way credentials are managed and verified.


---
## Amplification

Amplification increases the signal strength of a wireless card to extend its range and improve connectivity over longer distances. Attackers can use amplified signals to connect to networks from a distance without being physically close to the access point. From a security standpoint, reducing the power of wireless access points can limit the distance from which unauthorized connections can be made, improving network security within physical premises.


---
## Spam

Spam refers to unsolicited, bulk email sent to large numbers of recipients with the intention of promoting products or services. Most email servers today use spam filters to block such messages from reaching users' inboxes, thereby protecting against the influx of unwanted communications and potential security threats associated with malicious email content.


---
## Privilege Escalation

Privilege escalation is a common attack in which an individual with limited user-level access exploits vulnerabilities in software or the operating system to elevate his or her privileges and gain administrative control. Regularly patching systems and applications to address known vulnerabilities is critical to reducing the risk of unauthorized privilege escalation and potential system compromise.


---
## Port Scanning Attacks

Port scanning is a technique used by attackers to discover open ports on a target system, which indicates potential entry points for exploitation. Different types of port scans include:

- `TCP Connect Scan` : Initiates a full TCP handshake with each port to determine if it is open.

```shell
nmap -sT <target>
```

- `SYN Scan (Half-open Scan)` : Sends a SYN message without completing the handshake, reducing detectability by generating less traffic.

```shell
nmap -sS <target>
```

- `XMAS Scan` : Sends packets with specific flags set (PSH, URG, FIN) to probe ports, named after the appearance of multiple 'lights' on a Christmas tree.

```shell
nmap -sX <target>
```

Understanding port scanning helps identify vulnerabilities and fortify systems against unauthorized access attempts through open ports.


---
## Additional Hijacking and Related Attacks

The list of various network attacks continues with additional hijacking and related attacks that are important to understand for the Security+ certification exam:

- `Pharming:` Pharming refers to attacks on DNS or the “hosts” file, redirecting users to malicious websites.

- `Antiquated Protocols:` These are protocols developed without security features and now replaced by secure versions. Examples include HTTP, FTP, SMTP, and POP3.

- `Session Hijacking:` In session hijacking, attackers forcibly disconnect one party from communication to impersonate them, typically achieved through denial of service attacks.

- `Null Sessions:` A null session connects to a Windows system without credentials, allowing enumeration of users, groups, and shared folders if security measures are not implemented.

- `Domain Name Kiting:` Attackers exploit the five-day grace period for domain registration to repeatedly acquire and cancel domain names without payment.

- `Malicious Insider Threat:` It occurs when an insider intentionally compromises or discloses company data, or engages in fraudulent activities, countered by practices like duty rotation and least privilege.

- `Transitive Access (Attack):` When a user clicks a hyperlink to a Windows shared folder, their system sends credentials to the remote system, potentially exposing them to sniffing and password cracking attacks.

- `Client-Side Attacks:` They exploit vulnerabilities in software on client systems, often via internet applications such as web browsers and messaging apps.

- `Watering Hole Attack:` Here, attackers compromise websites known to be visited by their targets, injecting viruses or malicious code to infect visitors who trust these sites.

- `Typo Squatting/URL Hijacking:` Attackers register domains similar to popular websites but with anticipated typos, leading users who mistype URLs into visiting malicious sites.

These attacks demonstrate various methods attackers use to exploit vulnerabilities in network infrastructure and user behavior, emphasizing the importance of robust security practices and awareness.

`Note:` For your exam, remember that a watering hole attack occurs when an attacker infects a website commonly visited by their targets. When these targets access the website, malicious code executes and infects their systems.


---
## Prevention

To prevent network attacks, it's essential to implement various measures:

- Secure physical access to your facilities to prevent unauthorized individuals from connecting to your network.

- Enhance security on switches by disabling unused ports to thwart unauthorized access attempts.

- Implement port security to ensure that each enabled port is tied to a specific MAC address, preventing unauthorized device connections.

This section covered prevention methods for network-based attacks and some common threats. The next section will cover password-based attacks.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/network-based-attacks-and-prevention-strategies"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Understanding Password-Based Attacks
---

Password attacks are critical attacks that every analyst needs to be aware of. In this section, you will learn about different types of password-based attacks and how to prevent them from occurring in your environment. Keep in mind that these attacks are also called cryptographic attacks, which is the term used in the Security+ objectives.


---
## Types of Password-Based Attacks

There are three main types of password-based attacks: dictionary attacks, brute-force attacks, and hybrid attacks. In this section, you'll learn about these types and other password attack concepts like password spraying, rainbow tables, and plaintext passwords.


#### Dictionary Attack

In a dictionary attack, the attacker uses a program with two lists: one of common usernames and another of words from a language dictionary to try as passwords. The dictionary file usually contains all the words in a language and can be downloaded from the Internet.

The upside of a dictionary attack for attackers is that it's fast and efficient, as it simply reads the contents of a file without requiring complex calculations. The downside is that many modern passwords are complex, requiring a mix of letters, numbers, and symbols. This complexity makes dictionary attacks less effective because such passwords aren't typically found in a dictionary.


#### Example of a Dictionary Attack

An attacker wants to gain unauthorized access to a secure system by cracking a user's password. The attacker has obtained a list of commonly used passwords from previous data breaches, called a dictionary file. They have a script to automate the process of trying each password from the dictionary file against the target system's login interface.


#### Step 1

The attacker gathers a dictionary file containing a list of common passwords. This file might include passwords like "password123," "welcome," "123456," etc.


#### Step 2

The attacker writes a script that attempts to log in to the target system using each password from the dictionary file.


#### Step 3

The script systematically goes through each word in the dictionary file and enters it as the password for the target account.


![](images/module-429-008.png)

( Image Source : https://www.linkedin.com/pulse/cyber-security-how-dictionary-attack-different-than-mukesh )


#### Brute-Force Attack

A brute force attack uses password cracking software to try every possible password. The attacker sets up the software with specific requirements, such as the number of characters and whether to use letters, numbers, and symbols.

The main upside of a brute-force attack for the attacker is its effectiveness—given enough time, brute force attacks can eventually crack any password. The downside, however, is the time it takes. Because of the vast number of possible passwords, it could take years to crack a password using this method.


#### Hybrid Attack

A hybrid attack combines elements of both dictionary and brute-force attacks. It starts with a dictionary file, but then the password-cracking software modifies the words from the dictionary. For instance, it might add numbers to the end of a word or replace certain characters with others. For example, after trying "house," the software might try "house1," "house2," and so on. Common character replacements include changing "a" to "@," "L" to "1," and "o" to "0."


---
## Password Spraying

Password spraying is a type of attack where the attacker tries a common password on many different user accounts. Instead of trying many passwords on one account, they use one password on multiple accounts to see if any accounts use that common password.

`Note:` For the Security+ certification exam, you must understand password spraying. If you see the same password being tried with different account names in a log file, it's probably a password spraying attack. On the other hand, if the same user account is used with several login attempts in a short period of time, it indicates a dictionary or brute-force attack, not password spraying.


---
## Rainbow Tables

Rainbow tables are used to speed up brute force attacks. Brute force attacks can take a very long time, so attackers use rainbow tables to speed up the process. A rainbow table is a file that contains all possible passwords generated based on certain criteria. Since the calculations are already done, all the attacker has to do is read the file. This gives the attacker the complexity of a brute force attack, but with the speed of a dictionary attack.


---
## Plaintext/Unencrypted

Another type of password attack is the known-plaintext attack (KPA), also called an unencrypted attack. In a known-plaintext attack, the attacker knows the plaintext value of a password (called the crib) and its corresponding encrypted version (called ciphertext). With this information, the attacker can work on figuring out the encryption keys and other passwords.


---
## Cryptographic Attacks and Concepts

In this section, we will introduce attacks against cryptographic services.


#### Birthday Attack

A birthday attack targets hash functions. If enough attempts are made, two different inputs will eventually produce the same hash value. It's called a birthday attack because it's similar to the idea that in a large group of people, some will have the same birthday.


#### Collision and Downgrade Attacks

Collisions occur in hashing protocols when two different pieces of data produce the same hash value. The more bits in the hash value, the lower the chance of a collision. A downgrade attack is when an attacker forces a network connection to switch from a high-quality encryption protocol to a weaker one, making it easier to crack.


#### Online vs. Offline Attacks

Password attacks can be either online or offline. In an online attack, the attacker tries to crack the password on the live system, risking detection and account lockouts. If the attacker can obtain a copy of the user account database, they can take it away and try to crack the passwords offline. Offline attacks allow the attacker to work without time constraints or the risk of being detected.


---
## Other Password Attack Terms

For the Security+ certification exam, you should be familiar with several password attack terms:

- `Password Replay Attack` : In a password replay attack, the attacker captures the password hash sent by a client system to the server during a conversation. The attacker then uses this hash to impersonate the original client and gain access to the server.

- `Weak Implementation` : Passwords can be encrypted to protect their plaintext values, but sometimes the encryption isn't done properly. For example, Windows passwords are hashed in the SAM database, but they're split into two seven-character hashes. This makes it easier for attackers to figure out if someone has a password shorter than eight characters because the last part of the password hash is the same for all such passwords.


---
## Preventing Password-Based Attacks

Knowing how to prevent password-based attacks in your environment is critical for any security professional.

To prevent dictionary attacks, implement a strong password policy that requires complex passwords. A complex password includes a mix of uppercase and lowercase letters, numbers, and symbols. Make sure passwords are at least eight characters long.

While password complexity helps against dictionary attacks, it doesn't stop brute-force attacks. To protect against these, set up an account lockout policy. The policy locks the account after a certain number of failed login attempts, preventing further attempts until an administrator unlocks it. Most organizations lock accounts after three failed attempts, which significantly slows down brute-force attacks by limiting the number of attempts an attacker can make.

`Note:` For the Security+ certification exam, remember that password complexity counteracts dictionary attacks, while an account lockout policy counteracts brute force attacks.

An offline password attack occurs when an attacker copies the user account database from your system to a flash drive and takes it with him to crack passwords elsewhere. In this scenario, password policies or account lockout policies on your system won't stop the attack because the cracking is happening at the attacker's location.


---
## Popular Password Cracking Tools

- `John the Ripper` : A widely-used password-cracking tool that supports multiple platforms. It can perform dictionary attacks, brute-force attacks, and even hybrid attacks.


![](images/module-429-007.jpg)

( Image Source : https://www.wikidata.org/wiki/Q1702258 )


- `Hashcat` : Known for its speed and versatility, Hashcat is a powerful tool that supports a wide range of hashing algorithms. It can perform dictionary attacks, brute-force attacks, rule-based attacks, and more.

- `Cain and Abel` : A Windows-based tool that can crack various types of passwords using multiple methods, including dictionary attacks, brute-force attacks, and cryptanalysis attacks.

- `Hydra` : A popular tool for online password cracking, Hydra supports many protocols and services, such as HTTP, FTP, and SSH. It is used for brute-force and dictionary attacks.

In this section, we covered password-based attacks. Next, we'll continue with a summary of the entire module.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/understanding-password-based-attacks"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Recap of Understanding Types of Attacks
---

This module has covered the different types of attacks that occur in computing environments. Make sure you study these attacks for the Security+ exam. The following list summarizes the previous sections:

`Types of Attacks`: Includes social engineering attacks, network-based attacks, password-based attacks, and application-based attacks.

- `Social Engineering Attacks`: These attacks use social contact methods like phone calls or emails to trick individuals into compromising security.

- `Network-Based Attacks`: These involve attackers compromising a system over the network. Examples include sniffing, DoS, DDoS, and on-path attacks (formerly known as man-in-the-middle attacks).

- `Password-Based Attacks`: These include dictionary attacks (using a wordlist), brute-force attacks (calculating all potential passwords), and hybrid attacks (modifying entries in the wordlist).

- `Application-Based Attacks:` These target vulnerabilities in software applications.


---
## Key Concepts

`Social Engineering Attacks`: Attackers attempt to trick users into compromising their security through personal contact, such as phone calls or emails.

- `Phishing`: Attackers trick people into revealing account information by directing them to a fake site that looks legitimate, such as a bank or eBay.

- `Dumpster Diving`: Attackers go through garbage looking for information to assist in an attack.

- `Tailgating`: An unauthorized person gains access to a secure area by closely following an authorized individual. Implement a mantrap to counter this.

`User Awareness and Training`: The most effective way to prevent social engineering attacks.


---
## Identifying Network Attacks

- `Denial of Service (DoS) Attack`: Attackers consume system resources, causing the system to perform slowly or crash. A DDoS attack uses multiple systems to overwhelm the target.

- `Spoofing`: Attackers alter source addresses to make information appear as if it comes from someone else (e.g., IP spoofing, MAC spoofing, and email spoofing).

- `Sniffing Attack`: Attackers use a network sniffer to capture traffic and view confidential information. Example: Wireshark.

- `DNS Poisoning`: Attackers alter the DNS cache on a server, sending incorrect IP addresses to clients. This can also involve modifying the “hosts” file on workstations.

- `ARP Poisoning`: Attackers alter the ARP cache with incorrect entries, typically placing their MAC address in the cache for the router’s IP address.

`Preventing Network Attacks`: Use firewalls to control data entering the network, and configure switch features like disabling unused ports and enabling port security.


#### Password-Based Attacks

- `Dictionary Attack`: Attackers use a wordlist file containing dictionary words as potential passwords. You can prevent this type of attack by implementing a strong password policy with complexity requirements.

- `Brute-Force Attack`: Attackers use a program to mathematically calculate all potential passwords. Protect against this with an account lockout policy.

- `Hybrid Attack`: Combines a dictionary list with modifications to words (e.g., “house,” “house1,” “house2”).

- `Offline Password Attack`: Attackers take a copy of the user account database to crack passwords offline. Physical security is the only way to prevent this, as password policies and account lockout policies won't be effective on the attacker's machine.


# Understanding Types of Attacks
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/understanding-types-of-attacks"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


