<!-- htb-academy-module: 434 -->

# Introduction
---

In the world of networking, security is at the top of the priority list for organizations and individuals alike.

As society becomes increasingly dependent on digital communication, building secure services becomes crucial. This module will cover the most important authentication and authorization methods, how these are implemented into TCP/IP security standards, and the necessary encryption protocols that provide further security for communication over the internet. Industry-standard frameworks like AAA, major protocols like RADIUS, TACACS+, SSH, SSL/TLS, and IPsec will be included.

﻿The next section will cover `Authentication and Authorization`.


# Authentication and Authorization
---

## Authentication

Authentication refers to the process of verifying the identity of users attempting to access data. Most users first encounter authentication through local login screens, where they are prompted to enter a username and password to access a Windows or macOS system. However, authentication extends far beyond that, especially in networked environments. Network technicians should be well-versed in the various authentication methods used to manage usernames and passwords, as well as the authentication standards used in modern TCP/IP networks.

Although passwords are a common form of authentication, they present challenges regarding secure storage, transmission, and verification. Due to these vulnerabilities, passwords are often compromised. Consequently, many systems now require a second form of authentication to enhance security. This secondary authentication can take the form of something the user possesses, such as a smart card, or a physical trait that uniquely identifies the user, such as retinal patterns or fingerprints, which are categorized as biometrics.

Multifactor authentication (MFA) involves using two or more distinct methods of authentication. When only two methods are used, it is referred to as two-factor authentication (2FA). While not explicitly listed in the CompTIA Network+ N10-008 exam objectives, these authentication methods fall into three primary categories that are crucial to understand:

- `Something You Know:` Includes credentials such as usernames, passwords, passphrases, or personal identification numbers (PINs).

- `Something You Have:` Refers to physical objects used for authentication, such as key fobs, smart cards, or security tokens.

- `Something You Are:` Encompasses unique biometric characteristics, such as fingerprints, facial features, voice patterns, or retinal scans.

In addition to these factors, authentication protocols can leverage other attributes for enhanced security. These include:

- `Somewhere You Are (Location Attribute):` This requires the user to be in a specific location, such as a designated office, to authenticate.

- `Something You Do (Action Attribute):` Though somewhat vague, this could include actions like using a specific pattern to unlock a smartphone or your unique way of walking or signing your name.

- `Some When You Are (Temporal Attribute):` This restricts authentication to predefined time windows, such as only permitting access during business hours or within scheduled sessions.


![](images/module-434-003.jpg)

( Image Source : https://www.ssl2buy.com/wiki/authentication-vs-authorization-whats-the-difference )


---
## Authorization


![](images/module-434-002.jpg)

( Image Source : https://www.educba.com/authentication-vs-authorization/ )


At its core, networking enables one computer to make a request to another. For instance, a web client might request a webpage, or a remote computer might seek access to a private network. In all cases, it's important to carefully assign appropriate levels of access to resources. This process is called authorization and is a key part of network hardening techniques. These levels of access are managed using an access control list (ACL).

Network access control (NAC) is a modern suite of security tools that integrates functions traditionally handled by separate applications. Although there is no single, universally accepted definition of NAC, it generally performs key tasks such as preventing computers without proper anti-malware protection or patches from accessing the network. NAC systems also establish policies independent of Windows policies to control what individual systems can do within the network. These policies include defining network access and segmenting parts of the network.

An access control list (ACL) is a structured list of permissions that outlines what actions an authenticated user can perform on a shared resource. The approach to assigning access to resources has evolved significantly over the years. To clarify these changes, the security industry uses three primary ACL access models: mandatory, discretionary, and role-based.

- `Mandatory Access Control (MAC):` In this model, each resource is assigned a label that indicates its security level. Users can only access a resource if their security clearance matches or exceeds the required level. This is the oldest and least commonly used access control model.

- `Discretionary Access Control (DAC):` This model gives resource owners the authority to decide who can access their resources. DAC is much more flexible compared to MAC, as it allows owners to grant or revoke access at their discretion.

- `Role-Based Access Control (RBAC):` This is the most widely used model for file sharing. It grants access to resources based on the roles assigned to users within a network. In most networks, roles are organized into groups with clearly defined permissions. User accounts are then placed into these groups, which determine the resources they can access.


![](images/module-434-001.jpg)

( Image Source : https://www.cloudauditcontrols.com/2014/09/mac-vs-dac-vs-rbac.html )


---
## Conclusion

It's crucial to keep in mind that these three types of access control are merely hypothetical frameworks. In practice, every TCP/IP application and operating system has its own set of rules that may or may not follow one of these models exactly. However, a solid understanding of these models is essential for passing the CompTIA Network+ exam. The next section will cover TCP/IP Security standards.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/authentication-and-authorization"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# TCP/IP Security Standards
---

Now that you have a solid grasp on authentication and authorization, it's time to delve into how TCP/IP incorporates these notions into security standards. TCP/IP security standards can be confusing, as some focus on authentication, some on encryption, and some are specific to certain applications. TCP/IP wasn’t originally designed with security in mind. As we go through these standards, it will become clear that many predate the Internet itself, while others were hastily assembled and have notable flaws. In fact, some newer standards are attempts to combine and streamline older ones.


---
## User Authentication Standards

Authentication standards are among the oldest used in TCP/IP, with many predating the Internet. Before fiber-optic, cable, or DSL connections became prevalent, users connected to the internet via dial-up from computer centers or their homes. Despite using telephone lines, there was still a need to secure these connections. To prevent unauthorized access, developers created robust authentication methods that TCP/IP eventually adopted.

One of the first authentication protocols was the Point-to-Point Protocol (PPP), which enables two devices to connect and authenticate using usernames and passwords. The devices then negotiate which network protocol to use, typically TCP/IP. PPP includes two main user authentication methods.

- `Password Authentication Protocol (PAP):` With PAP, usernames and passwords are sent in plain text, which makes them vulnerable to interception. Anyone who taps the connection can easily retrieve the credentials.

- `Challenge Handshake Authentication Protocol (CHAP):` A more secure option, CHAP uses hashes instead of sending the password in plaintext. Both sides of the connection share a secret (usually the password). When a connection request is made, the server (authenticator) sends a challenge message. The client (initiator) responds by creating a hash using the shared secret and sending it back to the server. The server then compares this with its own hash of the shared secret. If they match, the connection is authenticated.


![](images/module-434-005.png)

( Image Source : https://www.techtarget.com/searchsecurity/definition/CHAP-Challenge-Handshake-Authentication-Protocol )


CHAP provides an added layer of protection by periodically re-authenticating throughout the session. These periodic checks help prevent man-in-the-middle attacks, in which an attacker intercepts and potentially alters communication between two parties. Since CHAP never transmits the actual password, it is much more secure than PAP.

However, CHAP still leaves certain aspects undefined, such as what to do when the hash values don’t match. In response to the growing number of dial-up connections in the 1990s, Microsoft introduced a more comprehensive version called MS-CHAP, which was later updated to MS-CHAPv2. This version is still widely used for dial-up connections today, and modern operating systems continue to support it.

For the CompTIA Network+ exam, remember that MS-CHAPv2 offers the highest level of security compared to PAP and CHAP.


---
## Authentication, Authorization, and Accounting (AAA)

Although the Point-to-Point Protocol (PPP) is effective for handling authentication in one-to-one connections, it is limited when dealing with more complex network scenarios. A major issue arises when multiple points of entry are involved. PPP assumes that the authenticator at the endpoint has access to all the necessary username and password information. However, this isn’t always practical in cases like traditional modem communication with ISPs. ISPs, for example, typically use large banks of modems to accommodate numerous users. When a user dials in, they are connected to the first available modem, thus requiring every modem to be able to authenticate any user. Storing the entire database of usernames and passwords on each modem isn’t feasible.

The solution is to use a central database to store usernames and passwords. However, this approach introduces another challenge: once the data is on the network, it’s vulnerable unless it is protected and encrypted. Although PPP secures the data at the endpoints, it does not encrypt the data while it travels across the network.

To address these issues, network administrators developed the Authentication, Authorization, and Accounting (AAA) framework. AAA was created for port authentication, which allows remote users to authenticate when entering a specific point (or port) on a network. AAA breaks down into three core functions:

- `Authentication` : A computer attempting to connect to the network must provide credentials, usually in the form of a username and password, which are verified against a credentials database. If the credentials match, the user is authenticated and granted access. Authentication can also involve other security tokens, such as smart cards, fingerprints, or digital certificates. In some cases, a combination of these methods may be required. Successful authentication grants the computer access to the network.

- `Authorization` : After authentication, the system determines what the user or computer is allowed to do on the network. This might include restrictions on bandwidth usage, access to specific applications, or limitations based on the time of day.

- `Accounting` : The system logs various user activities, such as login times, session details, and bandwidth usage. These logs help track user behavior and resource consumption on the network.

With the AAA model in place, two major standards were developed to implement these principles: RADIUS and TACACS+. Both of these standards support authentication, authorization, and accounting functions to ensure secure and efficient access management across networks.


![](images/module-434-004.jpg)

( Image Source : https://community.bmc.com/s/news/aA33n000000Cj95CAC/authentication-authorization-and-accounting-aaa )


This section covered early security standards for TCP/IP. The next section will continue with updated standards: RADIUS, TACACS, and Kerberos.


# RADIUS, TACACS and Kerberos
---

## RADIUS

Remote Authentication Dial-In User Service (RADIUS) is one of the most well-known AAA standards. As its name suggests, it was originally designed to help Internet Service Providers (ISPs) manage the authentication of hundreds or even thousands of users dialing in through modems. Although RADIUS was initially built for dial-up networks, it has evolved and is now widely used across various wired and wireless networks. In fact, you may find a few old dial-up networks still in operation today that use RADIUS.

RADIUS involves three key components:

- `RADIUS Server` : This server holds the database of usernames and passwords.

- `Network Access Servers (NASs)` : These servers control modems and wireless access points, as well as manage connections to the RADIUS server.

- `Client Systems` : These are the devices or systems trying to connect to the network.

NAS can stand for either Network Access Server or Network Attached Storage. The latter is a type of dedicated file server commonly used in networks. Make sure you verify the context in exam questions to determine which NAS is being mentioned.

In order to use RADIUS, a RADIUS server is required. For Microsoft environments, Internet Authentication Service (IAS), which is built into most versions of Windows Server, is a popular choice. In UNIX/Linux environments, FreeRADIUS is the preferred option, though it can be difficult to set up.

A single RADIUS server can support multiple NASs and can manage a full PPP connection from the requesting system through the NAS to the RADIUS server. RADIUS supports authentication protocols such as PAP, CHAP, and MS-CHAP. Even when using PAP, RADIUS ensures security by hashing the password so that usernames and passwords are not exposed during transmission. Newer versions of RADIUS also support additional authentication methods.

RADIUS typically operates on UDP ports 1812 or 1645 for authentication. For accounting, it uses ports 1813 or 1646.


![](images/module-434-008.png)

( Image Source : https://jumpcloud.com/blog/what-is-the-radius-protocol )


---
## TACACS+

Routers and switches are essential components of a network and require ongoing administration. In a small network, each device can be accessed and managed by logging in with a username and password. However, managing each device individually can become overwhelming in larger, more complex networks. To simplify this process, it's best to centralize the access control list (ACL) for all devices on a single server that follows the AAA principles for security.

Terminal Access Controller Access Control System Plus (TACACS+) is a Cisco-developed protocol that implements AAA in networks with numerous routers and switches. Although TACACS+ is similar to RADIUS in its basic function, there are some key differences.

- First, TACACS+ uses TCP port 49 by default.

- It also separates authorization, authentication, and accounting into distinct components.

- Like RADIUS, TACACS+ supports PAP, CHAP, and MD5 hashes. However, TACACS+ can also utilize Kerberos for authentication, offering additional flexibility and security.

TACACS+ centralizes the management of network devices, enabling network administrators to streamline the process of securing and managing large, complex networks.


![](images/module-434-007.jpg)

( Image Source : https://krontech.com/what-is-tacacs-radius-access-management-how-does-it-work )


---
## Kerberos

Kerberos is an authentication protocol designed for TCP/IP networks, especially those with numerous clients connected to a single authenticating server. Unlike previous authentication schemes based on the Point-to-Point Protocol (PPP), Kerberos does not require point-to-point connections. Instead, it provides secure authentication in larger network environments. Due to its robustness, Microsoft adopted Kerberos as the default authentication protocol for Windows networks that use a domain controller.


#### Key Concepts of Kerberos

- `Windows Domains and Kerberos:` Windows Domains and Kerberos: A Windows domain is a network environment in which a central domain controller manages user authentication. The domain controller stores user credentials, specifically the hashed usernames and passwords, in Active Directory. When a user logs into a computer within the domain, their username and password are validated through Kerberos, which operates over UDP or TCP port 88 by default.

- `Key Distribution Center (KDC):` In a Kerberos-based system, the Key Distribution Center (KDC) is responsible for issuing both session tickets and session keys to authenticated users. In Microsoft Windows Server environments, the KDC runs on the domain controller.

The KDC comprises two essential services: Authentication Server (AS) and Ticket-Granting Service (TGS).

- `Authentication Server (AS)` : Validates the user’s credentials and issues a Ticket-Granting Ticket (TGT).

- `Ticket-Granting Service (TGS)` : Provides access tokens (also known as service tickets) based on the TGT, authorizing users to access network resources.


#### How Kerberos Works


#### Authentication

- When a client logs into the domain, it sends a request containing a hash of the user’s credentials (username and password) to the Authentication Server (AS).

- The AS compares this hash with its own hash in Active Directory. If they match, the AS sends back a Ticket-Granting Ticket (TGT) along with a timestamp.

- This TGT typically has a lifespan of 10 hours in Windows environments.


#### Authorization

- The client sends the timestamped TGT to the Ticket-Granting Service (TGS) to request access to network resources.

- The TGS issues a service ticket (also known as an access token), which contains the user's security identifier (SID), as well as the SIDs of any groups the user belongs to.

- This token allows the user to access various network resources without needing to reauthenticate.


![](images/module-434-006.gif)

( Image Source : https://www.quora.com/How-does-kerberos-authentication-work )


#### Single Sign-On (SSO)

One of Kerberos's most notable features is Single Sign-On (SSO). After authenticating, clients can use the service ticket (access token) to access any network resource without logging in again. Users only need to authenticate once to access resources such as file servers, printers, and email services (like Microsoft Exchange) without re-entering their credentials. This simplifies the user experience and enhances productivity in large networks.

Timestamping plays a critical role in Kerberos because it mitigates security risks. Kerberos requires clients to renew their tokens every eight hours. If a third party intercepts a token, they have less than eight hours to crack it, making Kerberos highly resistant to interception attacks.

Although Kerberos is widely used and offers many benefits, it has a few notable vulnerabilities:

- `Single Point of Failure` : If the Key Distribution Center (KDC) goes down, no users can access network resources. This is why it’s crucial to maintain backup KDCs. In Windows environments, it is standard practice to have at least two domain controllers.

- `Synchronization Issues` : Kerberos relies heavily on timestamping, so all clients and servers must be synchronized, usually within two minutes. This is relatively easy to manage in a wired network, but it can be more challenging in some environments.

In this section, we examined some popular AAA standards in TCP/IP. The next section will cover encryption standards, such as SSL/TLS.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/radius-tacacs-and-kerberos"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Secure Networking Protocols
---

In today's world, ensuring secure communication between devices is crucial. Whether you're sending an email, managing a server remotely, or browsing a website, encryption and secure protocols are essential. This section breaks down the key encryption standards and secure communication protocols that you need to know, especially if you are preparing for the CompTIA Network+ certification.


---
## Encryption Standards

When the internet first emerged, security was an afterthought. Early communication protocols like HTTP, FTP, and SMTP were designed without encryption, leaving data vulnerable. In response, encryption standards were developed to secure communications and transform the internet into the secure space it is today.


#### What is Encryption?

Encryption transforms data into a coded format that can only be read by those with the decryption key. This ensures confidentiality and integrity during transmission.

Common examples:

- `Symmetric Encryption` : The same key for encryption and decryption (e.g., AES).

- `Asymmetric Encryption` : Uses public and private keys for secure communication (e.g., RSA).


![](images/module-434-010.png)

( Image Source : https://x.com/sahnlam/status/1760194784885625099 )


---
## SSH: Secure Shell for Remote Access

SSH (Secure Shell) is the preferred protocol for secure remote access and data transfers. SSH replaced the insecure Telnet protocol, which transmitted data in plaintext and made it easy for attackers to intercept.


#### How SSH Works

When a client connects to an SSH server, the server sends its public key. The client then uses this key to encrypt a session ID, forming the basis of a secure, encrypted connection. After authenticating, users can securely execute commands or transfer files.


#### Key Features

- Securely encrypts all data transfers.

- Supports passwordless login using public/private keys.

- Can be used to create encrypted tunnels for any TCP/IP traffic.

- `Ports` : Operates on TCP port 22.

`CompTIA Network+ Exam Tip` : Remember that SSH is essential for securing remote access, and you will see it referenced multiple times on the exam.


#### SSH Tunneling

SSH tunneling is a technique that allows users to redirect and encrypt any TCP/IP traffic through an SSH connection. This makes it a versatile tool for securely transmitting unencrypted data over unsecured networks.

- `Real-Life Use Case` : Let’s say you need to securely access a remote database over an insecure network. By creating an SSH tunnel, you can encrypt all the traffic between your local machine and the remote server, preventing any interception.


---
## SSL/TLS

SSL (Secure Sockets Layer) and its successor TLS (Transport Layer Security) are protocols that secure web communications and form the backbone of HTTPS, the secure version of HTTP.


#### How SSL/TLS Works

A client (i.e., a web browser) connects to a server (i.e., a website), and the server presents a certificate that the client verifies. After the certificate is verified, the client and server exchange encryption keys to create a secure tunnel.


#### Common Uses

- Securing websites (HTTPS).

- Encrypting email communication (SMTP, IMAP).

- Used in VPNs and Voice over IP (VoIP) services.

`CompTIA Network+ Exam Tip:` Always associate SSL/TLS with HTTPS and secure communications. For the exam, familiarize yourself with the certificate validation and key exchange processes.


![](images/module-434-009.jpg)

( Image Source : https://medium.com/@jayampathiadhikari/ssl-tls-simplified-c3c1f08051b2 )


---
## IPsec

IPsec (Internet Protocol Security) is a set of protocols that secures Internet Protocol (IP) communications by authenticating and encrypting each packet of data in a session.


#### Modes

- `Transport Mode` : Encrypts only the data portion of each packet.

- `Tunnel Mode` : Encrypts the entire IP packet and encapsulates it in a new IP packet.

IPsec is often used in virtual private networks (VPNs) to create secure connections between networks over the Internet.


---
## Secure TCP/IP Applications

Now that we’ve covered the basics of encryption and tunneling, let’s look at some specific secure applications that use these protocols:

- `HTTPS (Hypertext Transfer Protocol Secure)` : HTTPS ensures secure communication between your browser and a website by using SSL/TLS to encrypt data. Look for the “https://” prefix or the lock icon in your browser to ensure a secure connection.

- `SMTP/S (Simple Mail Transfer Protocol Secure)` : SMTPS secures email transmissions using TLS on TCP port 587. It’s essential for protecting sensitive information in emails.

- `SFTP (SSH File Transfer Protocol)` : Often confused with FTPS (which uses SSL), SFTP is an extension of SSH that enables secure file transfers. It uses TCP port 22 and provides a full-featured alternative to traditional FTP.

`CompTIA Network+ Exam Tip` : Know the difference between SFTP (over SSH) and FTPS (over TLS). Both are secure but they function in different ways.


---
## SNMP, LDAP, and NTP

- `SNMP (Simple Network Management Protocol)` : SNMP is used for network management and monitoring. The latest version, SNMPv3, includes encryption and authentication features that previous versions lacked.

- `LDAP (Lightweight Directory Access Protocol)` : LDAP allows applications to query and modify directory services, such as Microsoft Active Directory. LDAP is essential for managing user authentication and network resources.

- `NTP (Network Time Protocol)` : This lesser-known yet essential protocol ensures that all devices on a network are synchronized in time. This is particularly important for timestamping protocols, such as Kerberos.


---
## Conclusion

It's crucial to understand these concepts, whether you're preparing for the Network+ exam or using them in your professional life. Protocols such as SSH, SSL/TLS, IPsec, and HTTPS are integral to modern network security. If you're preparing for the CompTIA Network+ certification, make sure you're familiar with these protocols, how they work, and their real-world applications.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/secure-networking-protocols"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Securing TCP/IP
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/securing-tcp-ip"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


