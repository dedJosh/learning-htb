<!-- htb-academy-module: 377 -->

# Introduction
---

Modern networks have evolved beyond wired connections to incorporate both wired and wireless systems. Wireless devices transmit data via radio frequencies to a wireless access point (WAP), which serves as a bridge to the wired network infrastructure. This integration enables seamless communication between wireless and wired devices.

In small office/home office (SOHO) environments, multifunction home routers typically combine:

- Switching capabilities

- Routing functions

- Wireless access point features

Enterprise deployments typically use dedicated wireless access points with:

- Single wired network port

- Advanced management capabilities


![](images/module-377-001.jpg)

( Image Source : https://www.longlinenetwork.com/urunler/access-point-erisim-noktasi-ne-ise-yarar-nasil-kullanilir/ )


This module introduces you to wireless networking, an important topic for the Security+ certification exam. In the following sections, you will learn about wireless standards and protocols, how to set up a wireless network, and wireless security concerns.

The next section of the module will cover `Wireless Networking`.


# Wireless Networking
---

As mentioned earlier, wireless networks use radio frequencies to transmit data through the air. Therefore, laptop users can remain mobile within the office while accessing the network, as long as their laptops have a wireless network card.

There are two types of wireless networks that you can create: "ad hoc mode" and "infrastructure mode. In ad hoc mode, wireless devices, such as laptops, connect directly to each other in a peer-to-peer environment without the need for a wireless access point. In infrastructure mode, wireless clients connect to a central wireless access point, which then forwards the data to the wired network.


![](images/module-377-004.jpg)

( Image Source : https://www.cisco.com/c/en/us/support/docs/smb/wireless/cisco-small-business-100-series-wireless-access-points/smb5530-set-up-a-wireless-network-using-a-wireless-access-point-wap.html )


Each mode has its advantages. The advantage of ad hoc mode is that you don't need to purchase an access point because devices connect directly using wireless communication. This mode is useful for sharing data or playing LAN games. The advantage of infrastructure mode, on the other hand, is that all wireless users can access the Internet through a wireless access point. In addition, you can control who connects to the network and filter network traffic. For example, you can restrict which websites users can visit. This centralized control makes Infrastructure Mode very popular.


---
## Standards

The Institute of Electrical and Electronics Engineers (IEEE) committee has developed several wireless standards under the "802" project model for wireless networking. The “802.11” project model defines wireless networking and includes several standards:


#### 802.11a

- This was the first wireless standard to operate at the 5 GHz frequency.

- It supports data transmission speeds of up to 54 Mbps.


#### 802.11b

- This standard operates at a frequency of 2.4 GHz with a transfer rate of 11 Mbps.

- “802.11b” devices are incompatible with 802.11a networks due to different frequencies.

- It introduced the Wi-Fi (wireless fidelity) standard.


#### 802.11g

- This standard is designed to be compatible with “802.11b” but offers higher transfer rates.

- It supports speeds of 54 Mbps and operates in the 2.4 GHz frequency range.

- All “802.11g” devices are compatible with “802.11b” devices because they use the same 2.4 GHz frequency.


#### 802.11n

- Finalized in late 2009, this standard aimed to increase transfer rates beyond those of “802.11g”.

- Although theoretically capable of up to 600 Mbps, most “802.11n” devices operate at 150 Mbps.

- It uses Multiple Input Multiple Output (MIMO) and channel bonding to achieve higher speeds.

- “802.11n” is backward compatible with “802.11a”, “802.11b”, and “802.11g” and can operate at both 2.4 GHz and 5 GHz frequencies.


#### 802.11ac

- Approved in 2014, this is a high-throughput standard operating at the 5 GHz frequency.

- It can potentially achieve speeds of 1 Gbps by increasing channel width and utilizing features like MIMO and multi-user MIMO (MU-MIMO).

- Many “802.11ac” routers include a USB 3.0 port for connecting external hard drives to stream HD video to clients.

It’s important to note the compatibility between different standards. For example, an “802.11g” access point can communicate with an older laptop with an “802.11b” network card because they both operate at 2.4 GHz. While the older laptop connects at 11 Mbps, newer devices with 802.11g can connect at 54 Mbps.

For the Security+ certification exam, make sure you understand the basics of IEEE standards for wireless networking: “802.11a”, “802.11b”, “802.11g”, “802.11n”, and “802.11ac”.


![](images/module-377-003.jpg)

( Image Source : https://o.quizlet.com/8-IjgY.3WsbOPH9CdAVJKQ_b.jpg )


---
## Channels

As mentioned earlier, "802.11b," "802.11g," and "802.11n" all operate on the 2.4 GHz frequency, which is actually a range of frequencies divided into channels. Each channel represents a specific frequency within that range.

Most wireless devices allow you to select the channel you want to use. This is essential because if you are having problems with your wireless network, such as interfering with other wireless devices, changing the channel can help.


![](images/module-377-002.jpg)

( Image Source : https://www.engeniustech.com/go-guide-channel-transmit-power-wi-fi-networks-2/ )


When troubleshooting wireless networks, remember that interference can come from other wireless devices on the same channel, such as cordless phones or microwaves. To fix this, try changing the channel your wireless network is using to reduce interference. As shown in the figure above, adjacent channels have overlapping frequencies and can interfere with each other. Changing from channel 2 to channel 1 wouldn't solve any interference problems, but changing from channel 2 to channel 6 might.


---
## Antenna Types

Wireless networking technologies use two main types of antennas: “omnidirectional” and “directional”.

- `Omnidirectional Antennas:` These antennas send and receive signals in all directions, covering a 360-degree radius. The advantage of omnidirectional antennas is that they can communicate with devices in any direction. However, because they distribute power in multiple directions, they have a shorter range than directional antennas.

- `Directional Antennas:` These antennas send and receive signals in a single direction. Although they only communicate in one direction, they can cover a greater distance in that specific direction.

The next section of the module will cover `Wireless Authentication Types`.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/wireless-networking"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Wireless Authentication Types
---

Various wireless authentication and encryption protocols have been developed to secure wireless networks.


![](images/module-377-005.png)

( Image Source : https://www.tutorialsfreak.com/wi-fi-tutorial/wi-fi-security-standards-protocols )


---
## WEP (Wired Equivalent Privacy)

- WEP was designed to make wireless networks as secure as wired networks. While a wired network requires physical access to connect, a wireless network can be accessed from outside the building.

- WEP was developed to add security to wireless networks by requiring users to input a wireless key to connect.

- Although WEP is now deprecated and should not be used, it was once configured by specifying a shared key (or passphrase) on the wireless access point. Anyone wanting to connect needed to know this shared key.

- When the shared key was configured on both the access point and the client, all data sent between them was encrypted with WEP, preventing unauthorized access to the data in transit.

- WEP used the RC4 symmetric encryption algorithm with 64-bit or 128-bit encryption. The encryption key included a 24-bit initialization vector (IV) and either a 40-bit key (for 64-bit encryption) or a 104-bit key (for 128-bit encryption) configured on both the wireless access point and the client.

Although WEP is no longer recommended due to its vulnerabilities, understanding its basics is important for historical context in wireless security.


---
## WPA (Wi-Fi Protected Access)

WPA was created to address the security issues with WEP. WPA uses a 128-bit key and the Temporal Key Integrity Protocol (TKIP), which changes the encryption keys for each packet sent. This makes it much harder for hackers to crack the key compared to WEP.

For the exam, remember that WEP uses RC4 with a static key for encryption, while WPA uses a 128-bit key that is dynamically generated by TKIP.

WPA offers several improvements over WEP, including better integrity checking and support for authentication using the Extensible Authentication Protocol (EAP). EAP is a secure authentication method that supports a variety of techniques, including Kerberos, token cards, certificates, and smart cards.

So far, we've covered RADIUS and 802.1X. EAP messages are encapsulated in IEEE 802.1X packets to authenticate network access, whether wired or wireless. When IEEE 802.1X is used for wireless network access control, the wireless client connects to the access point, which then requests proof of the client's identity and forwards it to a RADIUS server for authentication.

Here are some common variations of the EAP protocol:

- `LEAP (Lightweight Extensible Authentication Protocol):` A proprietary EAP solution developed by Cisco before IEEE 802.1X was established.

- `PEAP (Protected Extensible Authentication Protocol):` Encapsulates EAP messages within a secure tunnel using Transport Layer Security (TLS) to enhance security.

- `EAP-FAST (EAP-Flexible Authentication via Secure Tunneling):` Designed by Cisco to replace LEAP, EAP-FAST provides authentication services to wireless networks.

- `EAP-TLS (EAP-Transport Layer Security):` Uses TLS for secure authentication, typically involving client certificates for the authentication process.

- `EAP-TTLS (EAP-Tunneled Transport Layer Security):` Extends EAP-TLS by allowing both client and server authentication, where the client may not need certificates. Instead, the server authenticates the client after establishing a secure channel with its certificate.

When setting up WPA for your wireless network, consider the following modes:

- `WPA Personal (WPA-PSK):` Also known as WPA-Preshared Key, this mode involves configuring the access point with a preshared key. This key is used to encrypt data traffic between devices. WPA Personal is commonly used in home and small business environments.

- `WPA Enterprise (WPA-802.1X):` This mode uses a central authentication server, such as a RADIUS server, for authentication and logging. WPA Enterprise is suitable for larger organizations, allowing them to use their existing authentication systems to manage wireless network access and monitor usage.

- `Open:` An open wireless network does not require a password and does not encrypt data, leaving it vulnerable to interception. It's not recommended to leave your network open or connect to unfamiliar open networks. For better security, implement WPA2.


---
## WPA2

WPA2 provides greater security than WPA and should be preferred when possible. It uses Counter Mode with Cipher Block Chaining Message Authentication Code Protocol (CCMP), which provides privacy, integrity, and authentication.

In addition, WPA2 uses the Advanced Encryption Standard (AES) for encryption instead of TKIP and supports 128-bit, 192-bit and 256-bit encryption. It also includes additional features such as enhanced protection for ad hoc networks and key caching.

For review, remember that WPA2 uses CCMP with AES for data encryption, which provides stronger privacy. In contrast, WPA uses TKIP for encryption.


---
## WPA3

WPA3, introduced in 2018, builds on WPA2’s security by incorporating several improvements:

- `Encryption` : WPA3 uses CCMP-128 with AES-128 for personal mode and 192-bit encryption for enterprise mode.

- `Simultaneous Authentication of Equals (SAE)` : This feature enhances security by allowing mutual authentication between the client and access point, reducing vulnerabilities associated with WPA2 handshake traffic.

- `Session Keys` : WPA3 uses session keys to prevent one user from decrypting another user's traffic, even if both users share the same wireless password/key.


---
## Radius

RADIUS Federation enables two-way authentication between RADIUS servers in different organizations. For example, when an employee from CompanyX visits CompanyY, CompanyY's RADIUS server can forward the authentication request to CompanyX's server. If authenticated, the employee can access CompanyY's network resources based on the trust established between the organizations.

The next section of the module will cover `Security of Wireless Networks`.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/wireless-authentication-types"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Security of Wireless Networks
---

There are several ways to prevent unauthorized access to your wireless network. You can choose to implement some or all of these security measures. To effectively secure your wireless network, consider changing router settings such as the administrator password, SSID, and enabling MAC filtering. The following are basic best practices for wireless router security.

Now that you're familiar with basic wireless concepts, let's examine best practices for securing a wireless network. To create a secure environment, you should change some of the default settings on your wireless access point.


---
## Change the Admin Password

The first step after setting up your wireless router should be changing the administrative password. This password grants access to the router's web administration interface and configuration settings. Since all routers ship with default admin credentials, changing this to a unique, strong password significantly improves security.


![](images/module-377-007.png)

( Image Source : https://consumer.huawei.com/en/support/content/en-us00761397/ )


---
## Service Set Identifier (SSID)

The Service Set Identifier (SSID) is the name of your wireless network. To connect to your network, a person must know this SSID. Any device that tries to connect must enter the SSID in its wireless network settings. That's why it's important to change the default SSID to something unique. However, wireless routers are set up to automatically broadcast this SSID. This means that even if you change the SSID to something hard to guess, the router will still broadcast the name. As a result, anyone nearby can see your network and try to connect to it, even if they didn't know the SSID beforehand. You can see this in action when you open the network connection option in Windows and see a list of nearby wireless networks.


![](images/module-377-006.png)

( Image Source : https://www.top-password.com/blog/hide-or-block-wifi-network-in-windows-10/ )


To prevent this, configure your router to stop advertising the SSID. This will hide the name of your network from the list of available networks. Windows displays networks with SSID broadcasting turned off as a "Hidden Network”. Users must manually enter the correct SSID to connect to these hidden networks. Most routers have a setting called "Disable SSID Broadcasting" to accomplish this.

Make sure to change the default SSID and disable SSID broadcasting. In addition, you can use tools like “Acrylic WiFi” or “Kismet” to perform a wireless scan and see a list of nearby wireless networks. Tools like “Kismet” can detect hidden SSIDs because even though the access points aren't broadcasting, there are still packets in the air that contain the SSID name. If “Kismet” captures enough traffic, it can reveal these hidden or cloaked SSIDs.


---
## MAC Address Filtering

Most wireless networks support MAC address filtering to control device access. By specifying allowed MAC addresses, you can restrict network access to authorized devices only. However, MAC filtering is not enabled by default on most wireless access points, so it must be configured manually. It is important to note that MAC filtering alone is not foolproof because determined attackers can still spoof authorized MAC addresses by identifying them through network monitoring.


---
## Location

For Security+ exam purposes, remember that wireless access points should be positioned near the center of buildings rather than near exterior walls. This placement helps limit signal leakage and unauthorized external access.


---
## Captive Portals

A common technique used by wireless hotspots is to set up a captive portal. Wireless hotspots commonly implement captive portals that require user authentication via a web page before granting internet access. These portals intercept all traffic until users log in or accept usage terms. Captive portals are particularly useful for managing guest access in organizational settings.

For the Security+ exam, remember that a captive portal can be used to require users to accept an acceptable use agreement before they are granted wireless access.


---
## Encrypt Wireless Traffic

Ensure that traffic between wireless clients and the access point is encrypted. You can use WEP, WPA, WPA2, or WPA3 for encryption, but always choose the most secure protocol available, which is currently WPA2 or WPA3. Here are some important things to know about wireless encryption protocols:

WEP was the first wireless encryption protocol. When implementing encryption, you must configure the access point with an encryption key and ensure that all wireless clients use the same key. However, WEP is outdated and should not be used because its encryption is easily broken. Use the strongest encryption protocol that your access point supports, which today is WPA2 or WPA3. Also, choose the highest encryption strength available, such as 128-bit instead of 64-bit.

In addition to securing your traffic, wireless encryption requires that anyone who wants to connect to your network know and type in the encryption key. Without the correct key, they can't connect. This ensures that only authorized users can access your wireless network.


---
## VPN Solutions

Wireless networks face security risks from hackers bypassing MAC filtering, cracking encryption, and using scanners like "Kismet". To enhance security, especially in large organizations, VPN solutions are essential.

For high-security needs, wireless clients must connect via VPNs, regarding all clients as untrusted. The process works as follows: First, the client connects to the wireless network (with protections like disabled SSID broadcasting and WPA2 encryption). Then, before accessing any internal resources, they must establish a VPN connection. The VPN performs user authentication and encrypts all data transmitted between the client and corporate network.

For the Security+ certification, remember these key wireless security measures:

- Set a strong password for the admin account.

- Change the default SSID.

- Disable SSID broadcasting.

- Use MAC filtering to restrict access.

- Configure encryption with WPA2 or WPA3.

- Place the access point in the center of the building to limit exposure.

- Lower the power levels to control the signal’s range.

- Use a VPN solution for environments with high-security needs.

The next section of the module will cover `Wireless Vulnerabilities`.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/security-of-wireless-networks"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Wireless Vulnerabilities
---

Now that we've covered wireless security best practices, let's examine common vulnerabilities attackers exploit in wireless networks - crucial knowledge for both real-world security and the Security+ exam.


---
## Data Emanation, Jamming/Interference, and Packet Sniffing

Wireless transmissions are inherently vulnerable to several attack vectors:

- `Data Emanation:` Electronic signals radiating from devices can be intercepted and reconstructed into readable data, potentially exposing sensitive information.

- `Jamming/Interference:` Devices like cordless phones can disrupt wireless signals, compromising network availability through radio frequency interference.

- `Packet Sniffing:` Using just a wireless network adapter and packet sniffing software, attackers can easily intercept Wi-Fi traffic. To safeguard sensitive data, organizations must implement strong encryption for all wireless communications.

For the Security+ exam, remember that you can mitigate these risks by using a Faraday cage or a TEMPEST system.


---
## War Driving and War Chalking

One of the most well-known wireless vulnerabilities is war driving, where attackers drive through areas with wireless-enabled devices to detect and map available wireless networks.

War chalking is a related practice where individuals use chalk to draw symbols on exterior building walls or sidewalks, marking the locations and details of discovered wireless networks. These symbols communicate different network characteristics to others in the war-driving community - for example, different markings might identify an open network (available to anyone), a closed network (with visible SSID but requiring authentication), or a WEP-secured network.


![](images/module-377-008.png)

( Image Source : https://www.geeksforgeeks.org/warchalking-in-wireless-networks/ )


---
## SSID Broadcasting

A common security weakness in wireless networks is SSID broadcasting. When enabled, this feature makes your network easily discoverable by any nearby wireless device. To strengthen your security posture, you should always change the default SSID to something non-descriptive and disable SSID broadcasting on your wireless router.


---
## WPS and Replay Attacks

There are two additional attack methods that pose significant risks to wireless networks:

- `WPS Attack:` Wi-Fi Protected Setup (WPS) is designed to simplify the process of connecting to a wireless network by using a PIN found on the router. Once the PIN is entered, the SSID and WPA2 encryption key are configured automatically. However, a vulnerability discovered in 2011 allows attackers to perform a brute-force attack on the WPS PIN, compromising network security.

- `Replay Attack:` A replay attack involves capturing legitimate network traffic and retransmitting it later to bypass authentication or crack encryption. Rather than attempting to decrypt captured packets, attackers simply replay previously recorded authentication sequences to gain access.


---
## Rogue Access Points and Evil Twins

Rogue access points represent one of the most serious security threats to organizational networks, and are particularly important to understand for the Security+ exam. These unauthorized wireless access points are typically connected to the network without IT department knowledge or approval - for example, when an employee installs a personal wireless router in their office to get better WiFi coverage.

Such rogue devices create dangerous security gaps because they often lack proper security configurations and allow attackers to bypass the organization's perimeter defenses. Network administrators must implement continuous monitoring to detect and remove any unauthorized access points.

For exam preparation, remember that regular wireless scanning using tools like Acrylic WiFi, Cain & Abel, or Kismet is essential for identifying rogue access points in your environment.


---
## Weak Encryption

The use of weak or outdated encryption protocols remains one of the most critical vulnerabilities in wireless security. WEP encryption is especially dangerous because its 24-bit Initialization Vector (IV) repeats frequently, enabling attackers to crack the encryption key in minutes using readily available tools.

While WPA and WPA2 offer stronger protection than WEP, they have also been compromised through various attacks. Currently, WPA3 provides the most robust security, but even this should be supplemented with additional protections.

For the Security+ exam, it's crucial to remember that all wireless clients should be treated as potentially untrusted. Implementing a VPN solution provides an essential additional layer of security by encrypting all communications between wireless devices and the corporate network.

The next section of the module will cover `Recap of Wireless Networks and Their Security`.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/wireless-vulnerabilities"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Recap
---

In this module, you have explored the fundamentals of wireless networking and the security challenges associated with it. As you prepare for the Security+ certification exam, remember the following key points regarding wireless networks:

- `Types of Wireless Networks`: There are two primary types of wireless networks: infrastructure mode and ad hoc mode. Infrastructure mode relies on a wireless access point to facilitate connections, while ad hoc mode allows devices to connect directly to each other without a central access point.

- `Wireless Standards`: The primary wireless standards are '802.11a', '802.11b', '802.11g', '802.11n' and '802.11ac'. The 802.11a standard supports speeds up to 54 Mbps. The now obsolete "802.11b" standard supports speeds up to 11 Mbps. The 802.11g standard also supports speeds up to 54 Mbps. The 802.11n standard can achieve speeds in excess of 600 Mbps, while 802.11ac offers speeds up to 1 Gbps.

Key measures to secure a wireless network include: restricting access with MAC address filtering, encrypting traffic with WEP or WPA, changing the SSID, and disabling SSID broadcasting.

Become familiar with wireless standards, including 802.11a, 802.11b, 802.11g, 802.11n, and 802.11ac.

Recognize that "802.11b," "802.11g," and "802.11n" operate in the 2.4 GHz frequency range and are compatible with each other.

Understand that "802.11a" and "802.11n" operate in the 5 GHz range and are compatible with each other.

If you are experiencing connectivity issues with wireless clients, interference from other household devices may be the cause. Consider changing the channel on your wireless devices to resolve the issue.

WEP uses the RC4 encryption algorithm with a static key (64-bit or 128-bit), while WPA uses TKIP to dynamically generate 128-bit keys for each packet. WPA2 uses AES for encryption.


---
## Securing a Wireless Network

- WEP provides basic encryption with a passphrase or shared key to secure communications.

- Implement a central authentication server with WPA Enterprise, which follows the 802.1X standard.

- Change the SSID and disable SSID broadcasting to increase security.

- Use MAC filtering to restrict which systems can connect to your wireless network.

- Choose WPA2 over WEP or WPA for encryption, as it is the most secure option.

- For optimal security, integrate VPN solutions to protect your wireless infrastructure.


---
## Configuring a Wireless Network

- Ensure that the administrator password on your router is set to enhance security.

- Enable logging on your router to monitor accessed websites.

- Use website filters to manage and control the websites accessible by users on your network.


# Wireless Security
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/wireless-security"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


