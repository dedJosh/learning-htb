<!-- htb-academy-module: 438 -->

# Introduction
---

A switch is a networking device that connects devices within a local area network (LAN) and facilitates communication between them. It primarily operates at Layer 2 (Data Link Layer) of the Open Systems Interconnection (OSI) model, though some switches, known as multilayer switches, can also operate at Layer 3 (Network Layer).

Understanding the fundamental components of switches is essential for managing and securing complex infrastructures, both for exams and in the real world. In this module, we will explore critical concepts such as switches, virtual LANs, and securing networks.


# How to Manage Switches
---

Switches play a crucial role in connecting devices. There are two types: unmanaged and managed. Unmanaged switches are simple and offer little control beyond plugging devices into ports. These switches focus solely on their main function: efficiently directing traffic.


![](images/module-438-003.jpg)

( Image Source : https://www.cbtnuggets.com/blog/technology/networking/managed-vs-unmanaged-switch )


For more complex networks, however, managed switches are essential. These switches allow network administrators to configure the network to meet specific needs. Their management features operate through a control plane that is separate from the data plane, which handles forwarding traffic.

There are typically three methods to configure managed switches:

- `Console Port` : Connecting directly using a serial or USB-to-serial cable and a program like PuTTY.

- `SSH` : Accessing the switch’s command-line interface (CLI) remotely over the network.

- `Web Interface` : Accessing the switch’s built-in interface using a browser.

Managed switches also require an IP address for configuration even though they primarily operate at Layer 2 of the OSI model, which does not require IP addresses for regular operations. Switches may have default IP addresses, usernames, and passwords, but these should be changed during initial setup for security purposes.

Regular maintenance of a managed switch includes updating the firmware and configuring network settings such as the default gateway and DNS server. This allows the switch to connect to the internet when necessary.


---
## Access Management

Securing access to your network devices is critical, and managed switches provide options for managing who can configure them. There are two key types of management access:

- `In-band Management` : This refers to managing the switch over the same network that it controls, which means that if someone knows the IP address, username, and password, they can potentially access the switch's configuration.

- `Out-of-band Management` : This type of access occurs over a separate, dedicated connection that isn't part of the regular network traffic. Often, a dedicated management port is used, which ensures that only direct connections can manage the device. It is much more secure than in-band management.


![](images/module-438-002.png)

( Image Source : https://ipwithease.com/in-band-and-out-of-band-network-management-detailed-comparison/ )


Switches with web interfaces often use HTTPS for remote management to ensure secure connections. However, restricting access to the management interface is crucial to prevent unauthorized users from accessing the network configuration.

When the switch is placed in remote or sensitive locations, managing it remotely through a secure interface is especially important. To properly secure access, it’s advisable to ensure that even remote connections use in-band or out-of-band management practices.


---
## Port Configuration

Managed switches offer flexibility when it comes to configuring individual ports. Some of the key port configuration options include speed, duplex, flow control, and jumbo frames.

- `Speed` : Most switches can automatically detect the speed of connected devices and adjust accordingly. However, you can manually set the port’s speed if needed, especially when dealing with legacy devices that may operate at lower speeds, such as 100 Mbps or even 10 Mbps.

- `Duplex` : This setting controls whether data can flow in both directions simultaneously (full-duplex) or only one direction at a time (half-duplex). Full-duplex is the default today, but half-duplex might be necessary for older devices.

- `Flow Control` : This feature is helpful when a connected device cannot handle incoming traffic as quickly as the switch sends it. The device can send a PAUSE frame to temporarily slow down the switch. However, flow control is often avoided for real-time applications, such as Voice over Internet Protocol (VoIP), because it can introduce unwanted delays.

- `Jumbo Frames` : These are larger-than-normal Ethernet frames that can improve efficiency in high-throughput environments, such as storage networks. Keep in mind that jumbo frames aren’t suitable for all networks, especially when communicating with devices on the Internet that might not support them.


---
## Port Security


![](images/module-438-001.png)

( Image Source : https://blog.servermania.com/port-security )


Port security prevents unauthorized devices from connecting to the network. In a typical setup, a switch port is configured to allow traffic only from a device with a specific MAC address. If a different device is plugged into that port, it will be blocked from the network. There are two ways to manage port security:

- `Static Port Security` : You manually specify the allowed MAC address for each port.

- `Dynamic Port Security` : The switch learns the MAC addresses dynamically and locks the port to that address.

Sticky MAC addresses can be configured on some switches. These addresses can be learned and stored dynamically, so the switch remembers them even after rebooting. Sticky MAC addresses are useful for adding security without manually configuring each port.

Port security prevents rogue devices from accessing the network or spoofing legitimate MAC addresses, adding a critical layer of protection to the network.

In this section, we covered the basics of managing switches. The next section will cover VLANs.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/how-to-manage-switches"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Virtual LANs
---

A virtual local area network (VLAN) divides a single physical network into multiple logical networks. With VLANs, devices on the same physical network can communicate as if they are on separate networks. As a result, broadcast traffic is reduced and security is increased. Each VLAN creates a separate broadcast domain; therefore, devices in one VLAN cannot communicate directly with devices in another VLAN without routing.


![](images/module-438-005.png)

( Image Source : https://networklessons.com/switching/cisco-small-business-switch-vlan-configuration )


VLANs are useful for organizing network traffic. For instance, office computers could be placed in one VLAN, while guest devices could be placed in another. This segmentation prevents guest devices from interfering with or accessing the internal company network.

Assigning switch ports to specific VLANs allows you to logically group devices regardless of their physical location. Devices connected to different switches but belonging to the same VLAN, for instance, can communicate as if they were on the same local network. Note that each switch has a default VLAN, usually VLAN1, to which all ports belong unless reassigned. For security reasons, however, it's recommended to change the default VLAN.


---
## Trunking

Trunking is the process of sending traffic from multiple VLANs over a single physical connection between switches. When you have multiple switches in your network, each with several VLANs, trunking allows these VLANs to communicate across switches. Switch ports configured as trunk ports carry traffic for multiple VLANs. They differ from regular switch ports, which carry traffic for only one VLAN. With trunking, switches can be connected in a way that allows all VLANs on each switch to communicate with their counterparts on other switches.


![](images/module-438-004.gif)

( Image Source : https://www.networkacademy.io/ccna/ethernet/vlan-trunking )


Switches use a protocol like IEEE 802.1Q to make trunking work. This protocol adds a tag to each Ethernet frame that identifies the VLAN to which it belongs. These tags ensure that VLAN traffic is routed correctly to the appropriate devices across the switches.


---
## Configuring a VLAN-Capable Switch

The process of configuring a VLAN-capable switch begins by accessing the switch management interface through the console port, SSH, or a web interface. Once logged in, you can begin setting up your VLANs. The first step is to create the VLANs. To do so, you must define each VLAN by giving it a unique number (ID) and a name (optional). For example, you could create VLAN 10 for employees and VLAN 20 for guests. After creating your VLANs, the next step is to assign ports to each VLAN. This process is known as VLAN assignment, which ensures that any device connected to a port is automatically part of that specific VLAN, allowing it to communicate exclusively with other devices within the same VLAN.

The configuration interface varies by switch manufacturer, but generally involves navigating to the VLAN settings and adding the necessary VLANs and port assignments.


---
## Assigning VLANs and Tagging

After setting up VLANs, you must assign ports to each VLAN. A port on a switch can be either an access port or a trunk port.

- `Access Ports` : These ports connect to devices such as computers and carry traffic for only one VLAN. When a frame enters an access port, the switch associates it with the VLAN of the port and sends it on its way.

- `Trunk Ports` : These ports are used to connect switches and carry traffic for multiple VLANs.

VLAN tagging is used to ensure that VLAN traffic is identified correctly between switches. Switches use the 802.1Q protocol to add a small tag to Ethernet frames that specifies which VLAN the traffic belongs to. Frames are only tagged when they pass through a trunk port, not an access port.

Each trunk port has a native VLAN for untagged traffic. However, for better security, it’s best practice to change the native VLAN to an unused VLAN and configure it to tag all traffic.


---
## VLAN Trunking Protocol (VTP)

Managing VLANs on large networks with multiple switches can be complicated, especially when changes need to be made across the network. The VLAN Trunking Protocol (VTP) is a Cisco proprietary protocol that simplifies this process by automating VLAN management across switches.

With VTP, switches are assigned different roles:

- `Server` : This switch can create, modify, or delete VLANs. It distributes these changes to all other switches in the network.

- `Client` : These switches receive VLAN updates from the server but cannot make changes.

- `Transparent` : These switches do not participate in VTP, yet they still forward VLAN information to other switches.

When a VLAN configuration change is made on a VTP server, the change automatically synchronizes with all VTP client switches.


---
## Inter-VLAN Routing

By default, VLANs are isolated from one another. In other words, devices on different VLANs cannot communicate directly. Inter-VLAN routing enables communication between devices on different VLANs, which is essential in most networks.

There are two common methods for inter-VLAN routing:

- `Using a Router` : A router can have multiple interfaces connected to different VLANs, allowing traffic to flow between them. It is called a "router-on-a-stick" configuration because a single router interface uses subinterfaces to route traffic between multiple VLANs.

- `Using a Multilayer Switch` : A multilayer switch operates at both Layer 2 (switching) and Layer 3 (routing). These switches can route traffic between VLANs internally, without the need for an external router, making them more efficient for large networks.


---
## DHCP and VLANs

The Dynamic Host Configuration Protocol (DHCP) is commonly used to automatically assign IP addresses to devices on a network. However, DHCP typically operates within a single broadcast domain, which is usually limited to one virtual local area network (VLAN). This poses a challenge when you have multiple VLANs, as each VLAN represents a separate broadcast domain.

One solution is to use DHCP relay. A router or Layer 3 switch can be configured to relay DHCP requests from clients in different VLANs to a central DHCP server. The IP helper address command is often used on Cisco devices to enable this relay function. With this setup, a single DHCP server can manage IP addresses for devices across multiple VLANs, thus simplifying network management.

So far, the module has covered Switch Management and VLANs. The next section will build upon these topics with a discussion of multilayer switches.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/virtual-lans"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Multilayer Switches
---

A multilayer switch (MLS) is a powerful networking device that operates at both Layer 2 (Data Link) and Layer 3 (Network) of the OSI model. Combining the functionalities of a switch and a router, it offers greater versatility than traditional switches. While Layer 2 switches forward traffic based on MAC addresses, multilayer switches can also route traffic using IP addresses—a task typically handled by routers. This flexibility makes them indispensable in environments demanding high-performance network management.

So, what are the benefits of using multilayer switches?

Multilayer switches are widely deployed in enterprise networks where high throughput and fast decision-making are critical. They excel at tasks such as:

- Inter-VLAN routing

- Quality of Service (QoS) management

- Enhanced network security

By offloading certain routing decisions from software to hardware, they process traffic much faster than traditional routers, significantly improving efficiency.

Multilayer switches are particularly valuable in environments requiring both switching and routing. Network administrators can configure ports to operate at Layer 2 or Layer 3, depending on the need. This makes them ideal for networks prioritizing efficient data forwarding, network segmentation via VLANs, and scalable performance.


---
## Load Balancing

Load balancing is a method used to distribute network traffic across multiple servers, ensuring that no single server becomes overwhelmed. This technique is useful for websites and services that experience high traffic volumes, such as Google and Amazon. It helps maintain the optimal performance of servers and ensures that services remain functional, even if one or more servers fail.


![](images/module-438-007.png)

( Image Source : https://www.cloudns.net/blog/load-balancing/ )


There are several ways to implement load balancing, but the goal is always to create redundancy and balance the load among multiple devices. Depending on the method, load balancing uses various algorithms, such as round-robin, least connections, or IP hashing, to direct traffic.

So, why's load balancing important, then? Without it, a single server might handle all requests, leading to bottlenecks, slow response times, and potential downtime. Load balancing ensures that traffic is distributed evenly, preventing individual servers from becoming overwhelmed and guaranteeing continuous availability for users.


---
## DNS Load Balancing

DNS load balancing is a simple yet effective method of distributing network traffic. It involves configuring the DNS server to provide different IP addresses for a domain name depending on the load-balancing strategy. Typically, DNS load balancing works by rotating multiple IP addresses, each of which points to a different server, for a given domain. For example, when a client requests an IP address for a web service, the DNS server returns a different IP address from its pool each time. This allows requests to be spread across multiple servers.

In the DNS round-robin technique, the DNS server cycles through a list of available IP addresses for the same domain to ensure that incoming requests are divided among multiple servers. This is one of the simplest forms of load balancing.


#### Limitations of DNS Load Balancing

Although DNS load balancing is easy to implement, it has limitations. First, it doesn't consider the actual load on the server when distributing traffic. In other words, a server that’s already overloaded might still receive more traffic. Furthermore, since DNS records are frequently cached, clients may continue sending traffic to the same server even after the DNS server has moved to a new IP address.


---
## Content Switch

A content switch, also known as a Layer 7 switch, is a type of multilayer switch designed to work specifically with web and other application-specific traffic at the application layer of the OSI model. It forwards requests to the appropriate server based on the request's content, such as URLs, cookies, or HTTP headers.


![](images/module-438-006.png)

( Image Source : https://docs.netscaler.com/en-us/citrix-adc/current-release/content-switching.html )


Unlike traditional load balancers that distribute traffic based on IP addresses or ports, content switches are aware of the specific application-level traffic and can make more informed decisions. For instance, a content switch can direct specific types of traffic, such as video streaming or secure HTTPS traffic, to servers optimized for those functions.


#### Advantages of Content Switching

- `Application-specific Handling` : Content switches can perform complex tasks such as SSL offloading. In this process, the switch decrypts traffic instead of the web server, which frees up server resources.

- `Session Persistence` : They ensure that clients communicate with the same server throughout a session, which is essential for maintaining shopping carts and other session-based data on websites.

- `Advanced Traffic Management` : Content switches analyze incoming traffic at the application layer and can therefore offer precise control over how traffic is handled, improving efficiency and reducing server loads.


---
## QoS and Traffic Shaping

Quality of Service (QoS) is a set of techniques used to manage network traffic and ensure critical applications, such as voice and video, receive the necessary bandwidth and low-latency performance. QoS policies prioritize traffic based on predefined rules. For example, VoIP traffic is given higher priority than regular data traffic to prevent delays and jitter during phone calls.

Traffic shaping is one of the mechanisms within QoS. It controls the flow of data packets to ensure high-priority traffic, such as video calls or VoIP, gets the necessary bandwidth, while delaying less critical traffic, such as file downloads or email.

`Why QoS and Traffic Shaping Matter?` : In today’s networks, different types of traffic have different performance needs. For instance, real-time traffic, such as video conferencing, requires low latency and a consistent data stream. Without QoS, a network might treat all traffic equally, which could cause real-time services to perform poorly. Traffic shaping ensures that network resources are used efficiently and that important services function optimally.

QoS enables network administrators to establish rules based on:

- Protocols (e.g., prioritize VoIP over HTTP)

- Applications (e.g., prioritize conferencing apps)

- Users or devices (e.g., allocate more bandwidth to management devices)


---
## Port Bonding

Port bonding, also known as link aggregation or NIC teaming, is a method that combines multiple network interfaces into a single logical connection.

This technique serves two key purposes:

- `Increased Bandwidth:` By aggregating multiple ports, the total throughput is multiplied (e.g., bonding two 1 Gbps ports creates a 2 Gbps connection).

- `Enhanced Redundancy:` If one link fails, traffic automatically fails over to the remaining active links, ensuring uninterrupted connectivity.


#### How It Works

Port bonding relies on protocols like LACP (Link Aggregation Control Protocol) to dynamically distribute traffic across the bonded links while maintaining load balancing and fault tolerance. This is particularly useful in data centers and enterprise networks, where high availability and efficiency are critical.

Although port bonding improves performance and reliability, proper security measures must be taken to prevent risks. For this reason, the final section of the module, `Securing Networks`, will focus on switch-specific security measures.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/multilayer-switches"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Securing Networks
---

In network environments, ensuring security and stability is a top priority. Network protection involves various technologies and practices that safeguard networks against threats, prevent unauthorized access, and monitor traffic for suspicious activity. Several techniques and tools are used to maintain this protection, including firewalls, intrusion detection and prevention systems, port mirroring, and more. These tools help network administrators detect vulnerabilities, monitor network traffic, and respond to potential threats before they can cause harm.


---
## Intrusion Detection/Intrusion Prevention (IDS/IPS)

Intrusion Detection Systems (IDS) and Intrusion Prevention Systems (IPS) play a crucial role in network protection. These systems monitor network traffic, looking for suspicious patterns or signatures that indicate a potential attack. Although both systems are designed to detect malicious activity, they respond to threats differently.


![](images/module-438-010.png)

( Image Source : https://www.linkedin.com/pulse/day-9-intrusion-detection-systems-ids-prevention-ips-detecting-jk5kc/ )


- `IDS` : An IDS monitors traffic and detects potential intrusions but it does not actively block traffic. It inspects a copy of the traffic without interfering with the flow and analyzes packets for known attack patterns or abnormal behavior. When an IDS identifies a threat, it logs the event and sends alerts to administrators for further investigation.

- `IPS` : Unlike an IDS, an IPS sits directly in the flow of network traffic. Unlike an IDS, an IPS can take immediate action to stop attacks. If it detects malicious activity, the IPS can block, reroute, or modify packets to neutralize the threat. However, because it is in-line with traffic, there may be a small delay. If the IPS fails, network traffic may be interrupted.


#### IDS/IPS Implementation

- `Network-based IDS/IPS (NIDS/NIPS)` : These are strategically placed throughout the network, often at critical points such as the gateway, to monitor all incoming and outgoing traffic.

- `Host-based IDS/IPS (HIDS/HIPS)` : These are installed on individual devices to monitor local system activities such as file modifications and suspicious processes.


---
## Port Mirroring

Port mirroring, also known as SPAN (Switch Port Analyzer), is a feature of managed switches that allows administrators to monitor network traffic. Using SPAN, administrators can copy traffic from one or more switch ports and send it to a designated port where the mirrored traffic can be analyzed. This technique is commonly used for troubleshooting, monitoring performance, and detecting malicious activity.


![](images/module-438-009.png)

( Image Source : https://medium.com/@AriaZhu/network-switch-port-mirroring-vs-network-tap-c5c709f32035 )


For example, if an administrator wants to analyze traffic passing through a specific port, such as a server, they can mirror that port’s traffic to a port connected to a monitoring device, like a packet sniffer. Port mirroring allows for passive monitoring without interrupting the normal flow of data on the network.

There are two types of port mirroring:

- `Local Port Mirroring` : Mirrored traffic is sent to another port on the same switch.

- `Remote Port Mirroring` : Traffic is mirrored to a port on a different switch, often across long distances.

Port mirroring is essential for diagnosing network problems, monitoring suspicious activity, and ensuring compliance with security policies. It can be combined with IDS/IPS systems to create a more comprehensive network security strategy.


---
## Proxy Serving

A proxy server acts as an intermediary between a client and a target server, handling the client's requests on the server's behalf. They are commonly used for network protection, content filtering, and performance optimization. When a client requests a webpage, for example, the proxy server retrieves the data from the web server and forwards it to the client. This process helps mask the client’s identity and protect it from potential threats because the web server never interacts directly with the client.

There are different types of proxy servers:

- `Forward Proxy` : Acts on behalf of the client. It forwards requests to various servers and returns responses to the client. It is often used for content filtering, controlling user access to the internet, and improving performance by caching frequently requested content.

- `Reverse Proxy` : Acts on behalf of the server. It handles incoming client requests before they reach the server, providing an extra layer of security. Reverse proxies are often used for load balancing and protecting web servers from attacks.


![](images/module-438-008.png)

( Image Source : https://www.theserverside.com/feature/Forward-proxy-vs-reverse-proxy-Whats-the-difference )


#### Advantages of Proxy Serving

- `Anonymity` : A proxy can enhance privacy and prevent direct attacks by masking the client’s IP address.

- `Content Filtering` : Organizations can use proxies to control internet traffic and block access to inappropriate or risky websites.

- `Caching` : Proxy servers can cache frequently requested resources, which improves response times for clients and reduces the load on the main server.


---
## AAA (Authentication, Authorization, and Accounting)

AAA stands for Authentication, Authorization, and Accounting, and it is a framework used for controlling and managing access to network resources. AAA is a critical aspect of network security, ensuring that only authorized users can access the network and that all actions are tracked and logged.

- `Authentication` : It is the process of verifying a user’s identity before granting them access to the network. Methods of authentication include passwords, biometrics, smart cards, and certificates. Popular authentication protocols include RADIUS and TACACS+.

- `Authorization` : Once a user is authenticated, authorization determines which resources the user can access. For example, a network might allow certain users to access shared drives but restrict them from accessing sensitive databases. Authorization policies can be role-based, ensuring users have appropriate access depending on their job functions.

- `Accounting` : This component tracks user activity on the network by logging actions such as which resources are accessed, how long they are accessed for, and any modifications made. Accounting is essential for auditing and identifying suspicious activity. It can also be used for billing purposes, particularly in environments where users are charged for resource usage.


#### AAA Protocols

- `RADIUS` : A widely used protocol that centralizes authentication and authorization. It is effective for managing access in large networks, such as enterprise environments.

- `TACACS+` : Another popular protocol typically used in Cisco environments that provides more granular control over command authorizations than RADIUS does.

AAA ensures that only authorized users have access to sensitive data while logging all actions for accountability. It is especially useful in large enterprise environments with complex access control requirements.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/securing-networks"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Switches and VLANS
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/switches-and-vlans"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


