<!-- htb-academy-module: 368 -->

# Introduction to Network Fundamentals 2
---

As mentioned in the previous part of the network training series, networking is a very comprehensive topic. There are many different types of networks today. There may be a wide variety of devices within these networks, depending on the structure of the network. The technologies in these devices may contain different technical information.


This part of the network training series is a continuation of the previous section and covers the basic networking topics a SOC analyst should know from the security perspective. If you have not completed the previous network training module, you can access it from the link below:

--> Network Fundamentals I


We recommend to complete the topics in this training without skipping any parts to be able to master the fundamentals of networking.


# Basic Concepts
---


#### Unicast

`Unicast` is transmitting network packets to a single destination in the network. If a single system transmits network packets to a single destination it is called Unicast.

`Note:` Each colored circle in the image below represents a device in the network.

![](images/module-368-011.png)


#### Multicast

`Multicast` is the transmission of network packets to multiple destinations within the same network.

![](images/module-368-010.png)


#### Broadcast

`Broadcast`, is when a device in the network transmits network packets to all devices in the network.

![](images/module-368-009.png)


#### Broadcast Domain

`Broadcast domain`, refers to each separate network, usually separated by routers. Broadcast domains refer to the areas that broadcast messages can reach. Switches can also be used with some configurations (VLANs) to specify broadcast domains.

`Note:` VLAN will be covered later in the training.

![](images/module-368-008.png)

The image above shows a topology of two separate networks connected to two interfaces of a router. Each interface of the router constitutes the entire broadcast domain. The router above has two interfaces, so there are two different broadcast domains.


#### Collision Domain

`Collision domain`, are usually much smaller domains than broadcast domains. Collision domains are areas that can cause collisions between packets using the same data path. For example, since packets coming from one port of the hub are sent to all other ports, all ports of the hub device as a whole form a collision domain. On the other hand the switches are a little different. Since the switches transmits target-oriented packets each port of the switches creates a separate collision domain.

![](images/module-368-007.png)

Each green area in the image above represents a separate collision domain.


#### Subnet Mask


What is Subnet Mask?


Subnet mask is an address used to detect network addresses and to separate networks into subnets. While assigning IP address to every single device in the network subnet mask assignment should also be made because devices cannot find network addresses without subnet mask. If the network address cannot be found it is not possible to transmit packets. In short, communication between devices can’t be established. The subnet mask is 4 bytes long, just like the IPv4 address, and is expressed in decimal notation. For example, the following is a subnet mask:

`Example Subnet Mask` : 255.255.255.0


Default Subnet Masks


Subnet masks have a default value for each IP address class:

![](images/module-368-006.png)

The table above shows the default subnet masks for each IP address class. Another representation of subnet masks is the "prefix" representation. In prefix notation, the number of “1” bits in the subnet mask is specified. These “1” bits are in left-to-right order. In prefix notation, the number of bits is written with the “/” sign. For example, the binary representation of the “/8” subnet mask is as follows:

`/8` = 11111111.00000000.00000000.00000000

In this example, the 8 bits from the left of the 32 bits representing the subnet mask shows the "1" bit, and all the remaining bits shows the "0" bit.

All subnet masks and prefix representations are shown in the table below:

![](images/module-368-005.png)


Bitwise AND Operation


AND is one of the operations performed on the bits. The results of AND operations on the bits are shown in the table below:

![](images/module-368-004.png)


Finding the Network Address


Bitwise AND operation is used to determine the network address with the subnet mask. The IP address and the subnet mask are ANDed. The result obtained gives the network address. For example, let's perform an AND operation on an IP address and subnet mask as follows:

`IP Address (Decimal)` : 192.168.3.100

`IP Address (Binary)` : 11000000.10101000.00000011.01100100

`Subnet Mask (Decimal)` : 255.255.255.0

`Subnet Mask (Binary)` : 11111111.11111111.11111111.00000000

![](images/module-368-003.png)

As seen in the image above, each bit of 32 bits belonging to the IP address and subnet mask was sequentially ANDed and the network address was obtained as "192.168.3.0".

We have covered the basic concepts of the network as well as the subnet mask topics. We have learned how the subnet mask and network address are calculated. We will cover `Virtual Local Area Network (VLAN)` in the next part of the training.

![](images/module-368-002.png)

![](images/module-368-001.png)


# Virtual Local Area Network (VLAN)
---


#### What is VLAN?

VLAN is a part of the network structure that provides logical grouping of devices in the network, regardless of the physical state of the devices in the network. With VLAN, each department within the organization can be separated into a separate subnet, and in this way, the devices of each department are located in a different network. For example, we can think of each VLAN in the image below as a separate department:

![](images/module-368-013.png)

Network segmentation through VLANs can be implemented in many different ways. For example, as you can see in the image above, network segmentation can be implemented by using many switches in large companies. In organizations with fewer devices and departments, network segmentation can be done by configuring VLANs with a single switch as follows:

![](images/module-368-012.gif)

(Image Source : https://www.youtube.com/watch?v=jC6MJTh9fRE)


#### Features of VLANs

- Since each VLAN is a separate broadcast domain, it contributes positively to network performance.

- Because VLANs provide network segmentation, it brings an additional layer to network security.

- It helps the creation of a flexible and modular network structure.

- Besides the advantages it brings to the network, it is also easy to configure.

- It can reduce network traffic and prevent congestion.

- As it can be configured with only one single switch, there is also support for configuration with multiple switches.

- It saves costs as it does not require additional hardware.

- It simplifies the management of physical devices.

- If the VLAN configurations are not done correctly on the switch, the network may become vulnerable to some attacks (VLAN hopping attacks).

We have covered what VLAN is and its features in this part of our training. We will cover `Virtual Private Network (VPN)` in the next part.


# Virtual Private Network (VPN)
---


#### What is Virtual Private Network (VPN)?

Virtual Private Network (VPN) is a technology that allows connecting to different networks through remote access. In networks connected using VPN, resources belonging to the network can be used just as if they are physically connected to that network. For example, a person working remotely joins the network by using the VPN service of the company in order to be included in the corporate network of the company he works for. In this way, it can benefit from the services offered by the devices that are physically connected to the corporate network. In addition, it can carry out joint activities on the same network with an employee who has a physical connection to the corporate network.


#### The structure of VPN

In order to use the VPN, a VPN client application is needed first. The user is included in the remote network by connecting to the VPN server with the VPN client application. While connecting to the VPN server with the VPN client application, authentication processes are applied and a secure connection is ensured. In addition, the network traffic in between is provided in an encrypted way.

![](images/module-368-014.png)

(Image Source : https://anewdomain.net/what-is-virtual-private-networking-vpn-101/)


We have covered the basics of VPN in this part of our training. We will cover `Network Protocols` in the next part of the training.


# Network Protocols
---


#### What is Network Protocol?

Network protocol is a set of rules that determine how to format, transmit and receive data transmitted between devices in order to ensure network communication regardless of the structure of network devices. In other words, network protocol is the common language for a flawless communication used by network devices within same network as well as among different networks. Communication between different network devices can only be carried out through the network protocols.


Knowing the structure and operation of network protocols is important in terms of security. For example, knowing the technical details of some important network protocols can be helpful when detecting threats.


#### Types of Network Protocols

Network protocols can be divided into 3 groups:

![](images/module-368-015.png)

`Note`: Some of the protocols mentioned in this section are explained under separate titles in the network training series.

Here are the most common protocols in these 3 groups:


Communication Protocols

- Address Resolution Protocol (ARP)

- Internet Protocol (IP)

- Transmission Control Protocol (TCP)

- User Datagram Protocol (UDP)

- Border Gateway Protocol (BGP)

- Dynamic Host Control Protocol (DHCP)


Management Protocols

- Internet Control Message Protocol (ICMP)

- Simple Network Management Protocol (SNMP)

- File Transfer Protocol (FTP)

- Post Office Protocol 3 (POP3)

- Teletype Network (Telnet)


Security Protocols

- Secure Sockets Layer (SSL)

- Transport Layer Security (TLS)

You can find all the network protocols at the following link:

`List of Network Protocols` : https://en.wikipedia.org/wiki/List_of_network_protocols_(OSI_model)

We have covered the network protocols and their types in this part of our training. We will cover `OSI Reference Model` in the next part of the training.


# OSI Reference Model
---

The OSI reference model is briefly explained in the first part of the network training series. In this section, the OSI reference model will be discussed in more detail.


#### What is OSI Reference Model?

The Open Systems Interconnection (OSI) reference model was developed by ISO (International Organization for Standardization) to provide network communication between different operating systems in 1984. OSI reference model makes easier to understand network structures.


#### Data Flow in the OSI Model

The OSI Model has a hierarchical and layered architecture. The data flow moves in a certain direction between the layers in the OSI model.

![](images/module-368-019.png)


---
## Data Encapsulation and Decapsulation


Some header information of the layers is added to the raw data during the data flow in the OSI model as it is needed on the recipient's side. The process of adding header information for each layer next to the raw data coming out of the application is called `encapsulation`. The opposite of this process, which takes place on the sender's side, is also carried out on the recipient's side. Header information for each layer is included in the total data from the application layer to the physical layer. Therefore, on the recipient's side, in the opposite direction (from the physical layer to the application layer), each layer receives its own header information and transmits it to the upper layer it is responsible for. In this way, raw data is obtained and processed within the application.

This process is called `decapsulation` on the recipient’s side.

![](images/module-368-018.png)


#### Protocol Data Unit (PDU) in OSI Model

Each layer in the OSI model has a different data set in the encapsulation/decapsulation process. This dataset has special names for some layers as you can see in the image below:

![](images/module-368-017.png)

(Image Source : https://commons.wikimedia.org/wiki/File:Osi-model-jb.png)


#### OSI Layers

There are a total of 7 layers in the OSI model with separate tasks. There is a hierarchical order between these layers and each layer serves the next layer.


---
## 1- Physical Layer

The physical layer is the one that hosts the data transmission task. The data is transmitted in the form of digital (as bits 0 and 1) or analog signals.

![](images/module-368-016.jpg)

(Image Source : https://www.keydence.com/blog/functions-of-the-data-network-cable/)

Examples of physical communication channels are twisted pair cables, coaxial cables, fiber optic cables and wireless communication. The tasks of the physical layer are:

To ensure the sent data to be received as it was sent by the sender.

To start, maintain, and finalize the data movement by making mechanical and electrical definitions between the source and the destination.

To decide whether to send the data in the digital or analog signal form.


---
## 2- Datalink Layer

Datalink layer is where physical addressing is carried out. “FDDI, SLIP, X.25, ATM, Token Ring, Frame Relay, HDLC, PPP and Ethernet” are some of the protocols used in the transmission of data in this layer. The tasks of the datalink layer are:

- To ensure the physical addressing (with ARP protocol)

- To ensure the error control (with CRC)

- To ensure the access to the physical layer and determine the destination of the data to be sent using network units

- To ensure reliable data transmission between physical connections using physical addresses (MAC addresses)


---
## 3- Network Layer

Network layer is where the logical addressing is carried out. This layer processes the data received from the previous layer and transmits the data to the transport layer, which is the upper layer. `IP, IPX, ICMP, IGMP, BGP, OSPF and RIP` are some of the protocols used in this layer. The functions of the network layer are:

- To ensure data transmission between two logical nodes.

- To implement logical addressing that defines each node.

- To define the routing mechanism that provides data transmission between computers on different networks.


---
## 4- Transport Layer

Transport layer is the one that is responsible for data transmission and transmission security. This layer is the last OSI layer for error checking. `TCP, UDP and ATP` are some of the protocols used in this layer. The tasks of the transport layer are:

- To ensure that the transmission between two nodes is at the appropriate speed for both nodes through the flow control.

- To detect corrupted data and prevent its transmission through error control.


---
## 5- Session Layer

The Session Layer is the one where the installation, management, and termination of connections among computers are carried out. In addition, Session Layer controls the data flow in the protocols on its own layer. `RPC, NetBIOS and SQL` are some of the protocols and applications used in this layer.


---
## 6- Presentation Layer

Presentation Layer is the layer in which data screening is performed. `ASCII, Binary and EBCDIC`are some of the data display types. This layer may also be responsible for compression and encryption of the data.`GIF, JPEG, TIFF, ASCII, HTML and MPEG` are some of the data formats used in this layer.


---
## 7- Application Layer

Application Layer is the first layer in which the applications in front of the users are processed. The operations in the application are usually included in this layer. `FTP, HTTP, TELNET and SMTP` are some of the protocols used in this layer.


In this part of our training, we have covered the basics of OSI reference model and the layers included in this model that ensure the healthy communication of systems. We will cover `Media Access Control (MAC) Address` in the next part of the training.


# Media Access Control (MAC) Address
---


#### What is Network Interface Card?

Network Interface Card is a hardware that ensures establishing and maintaining the network connections and communications in computers. The inbound and outbound network packets in network communications are received/transmitted thanks to Network Interface Cards. There are many types of NIC hardware in various sizes and features. For example, there are NICs that provide Wireless communications. Wi-Fi is a feature that “Wireless NIC” hardware makes available. In short, network communications would not be possible without Network Interface Cards.

![](images/module-368-029.jpg)


#### What is MAC Address?

The Media Access Control (MAC) address is the physical address required for network communication. IP address and MAC address take part together to provide network communication which cannot be established without either of them available on a device. MAC addresses are placed on NICs during production. Each of the NIC hardware produced has a unique MAC address.

![](images/module-368-028.gif)

(Image Source : https://www.youtube.com/watch?v=TIiQiw7fpsU)


The MAC address is “6 Byte” (48 bit) long and is expressed as Hexadecimal. The address below is an example of a MAC address:

`MAC Address` : 2C:54:91:88:C9:E3

The first 3 Byte of the MAC address is obtained from the relevant organizations specific to vendors. The last 3 bytes are determined by the vendor. In this way, each MAC address becomes a unique one.

![](images/module-368-027.png)


#### Vendor Detection through MAC Address

You can determine the vendor that the MAC address belongs to using online services. For example, let's apply it on the following address:

`MAC Vendors` : https://macvendors.com/

![](images/module-368-026.png)

This is how the online application looks upon accessing the site:

![](images/module-368-025.png)

As you can see on the image above, the vendor information for the requested MAC address displayed successfully.

Another website that can be used for this purpose is “https://macaddress.io”.

![](images/module-368-024.png)

This is how the online application looks upon accessing to the site. Let’s enter the MAC address:

![](images/module-368-023.png)

As seen in the image above, the information about the MAC address has been successfully displayed.

It is also possible to find the vendor’s information without using these online services, there are lists for this. For example, in the following page, we can query the first 3 Byte of the MAC address and obtain the vendor information:

`MAC Vendors List` : https://gist.github.com/aallan/b4bb86db86079509e6159810ae9bd3e4

![](images/module-368-022.png)

`Note:`Since the list is long, only the first section is shown in the image above.

Vendor information of some MAC addresses may not be found through online services or lists. Therefore, it is always good to check multiple sources instead of a single one which will increase the likelihood of finding vendor information of the MAC address we are looking for.


#### Displaying the MAC addresses of Network Interfaces on Windows

We can utilize the `ipconfig /all` command over the command line to be able to display the MAC addresses on Windows. For example, let's see the MAC address by applying the command:

![](images/module-368-021.png)

As seen in the image above, the MAC address of the Windows system has been displayed successfully.


#### Displaying the MAC addresses of Network Interfaces on Linux

We can utilize the `ifconfig` command over the command line to be able to display the MAC addresses on Linux. For example, let's see the MAC address by applying the command:

![](images/module-368-020.png)

As seen in the image above, the MAC address of the Linux system has been displayed successfully.


In this part of our training, we have covered what the Network Interface Card (NIC) and MAC addresses are and their structures, as well as the vendor information of MAC addresses and how to find the MAC address on Windows & Linux. We will cover `Address Resolution Protocol (ARP)` in the next part of the training.


# Address Resolution Protocol (ARP)
---


#### What is Address Resolution Protocol (ARP)?

Address Resolution Protocol (ARP) is a network protocol which works on the datalink layer and has an important role in the communication of devices. The main task of the ARP protocol is to ensure that Logical and Physical addresses are matching with each other and to identify the MAC address of a device with a known IP address.


#### Working Structure of the ARP Protocol

When two devices in a network start to communicate with each other, the target device’s MAC address and IP address must be known. The ARP protocol helps determine the MAC address of a device with a known IP address. The following image shows how this process takes place:

![](images/module-368-035.png)

The device A sends the `ARP Request` (Broadcast) packet to all devices in the network. None of the devices replies back to this request except for the device with the IP address in the ARP Request Packet as they all can see that the IP address in the ARP packet does not belong to any of them. Seeing its own IP address, device B sends its own MAC address through an "ARP Reply" packet to the device sending the ARP Request.

![](images/module-368-034.png)

`Note`: IP addresses and MAC addresses on the visuals are written as representative ones.


#### ARP Table

In the previous image, the device A acquired the MAC address of the device C using the ARP protocol. This acquired MAC address is kept in the ARP table on the device A for a certain period of time. Similarly, all devices in the network hold the IP address and MAC address information of other devices in the network in the ARP tables for a certain period of time. Thanks to the ARP tables, it is determined whether the MAC address information of the target device is on the device to send the network packet. As in the examples above, it is a “Dynamic” process to save the MAC address directly in the ARP table by asking the devices in the network directly. Another type of ARP table registration process is the “static” registration process. Necessary values ​​in the ARP table are entered manually via the command line to add a static type of record. You can see the type of records when you display the ARP table of the device.


---
## Displaying the ARP Table on Windows

The “arp -a” command is used to see the ARP table on Windows. For example, let's see by applying the command:

![](images/module-368-033.png)

As shown in the image above, the command has been applied successfully and the records on the ARP table are displayed.


---
## Displaying the ARP Table on Linux

The “sudo arp” command is used to see the ARP table on Linux. For example, let's see by applying the command:

![](images/module-368-032.png)

As shown in the image above, the command has been applied successfully and the records on the ARP table are displayed.


#### ARP Protocol Header

The ARP protocol has its own header structure. As seen in the example below, there are many fields in the header of the protocol. The information of the protocol is included in these fields. The following image shows the header and fields of the ARP protocol:

![](images/module-368-031.png)

Each Field is briefly explained in the following titles:


---
## Hardware Type

The value in Hardware Type field indicates the network type. In other words, it includes the value that shows the protocol in the datalink layer. It is “2 byte” long. For example, the value “0x0001” here in this field indicates that it has “ethernet”.

`Note:` The value starting with “0x” means`Hexadecimal`.


---
## Protocol Type

The value in the Protocol Type field indicates the value that shows the protocol in the network layer. It is “2 byte” long. For example, the value “0x0800” here in this field indicates that it is “Internet Protocol” (IP).


---
## Hardware Length

Hardware Length field shows the length of hardware address. It is “1 Byte” long. For example, since the MAC address is used as hardware address for ethernet, the “6” value is included in this field because MAC addresses are 6 byte long.


---
## Protocol Length

Protocol Length field shows the length of the protocol address. It is “1 Byte” long. For example, since the IPv4 address is usually used for the IP protocol, the “4” value is included in this field because IPv4 addresses are “4 byte” long.


---
## Operation Code

Operation Code field is the area where the task of the frame of the ARP protocol. It is “2 byte” long. For example, if there is “1” value in this field, it is an “ARP Request” type and if there is “2” in this field, it is an “ARP Reply” type.


---
## Sender Hardware Address

Sender Hardware is the field with the hardware address of the device that sends the frame. For example, this is the field where the sender’s MAC address is for Ethernet. The length of this area varies according to the protocol. The length of the 'Sender Hardware Address' should be 6 bytes if the Ethernet protocol is used.


---
## Sender Protocol Address

Sender Protocol Address field is where the sender’s protocol address is. For example, it is the field where the sender’s IP address is written for the IP protocol. The length of this area varies according to the protocol. The length of the 'Sender Protocol Address' should be 4 bytes if the IP protocol is used.


---
## Target Hardware Address

Target Hardware is the field where the hardware address of the device that will receive the frame. For example, it is where the recipient's MAC address is written for Ethernet. The length of this area varies according to the protocol.


---
## Target Protocol Address

Target Protocol Address field is where the Protocol address of the device that will receive the frame. For example, it is the area where the IP address of the recipient for the IP protocol is written. The length of this area varies according to the protocol.


#### Reviewing the ARP Protocol with Wireshark

There are some tools with a graphical user interface (GUI) that help reviewing network packets in detail. One of these is `Wireshark`. Let's see each field described above through Wireshark:

![](images/module-368-030.png)

As seen in the image above, the fields of the ARP protocol have been displayed successfully through Wireshark.


We have covered the basics of the ARP Protocol in this part of our training. Topics we have covered are what the ARP protocol is, its working structure, table, and header fields of the ARP Protocol. We will cover `Internet Protocol (IP)` in the next part of the training.


# Internet Protocol (IP)
---


#### What is the “IP Protocol”?

Internet Protocol is the protocol that ensures the packet transmissions between different networks. It prepares the data to be sent to a top transmission layer.


#### Features of the IP Protocol

- It performs the process of dividing large packets to be sent under data transmission into smaller pieces (IP Fragmentation).

- There is no flow control mechanism required for reliable transmission.

- It is the most functional structure in the OSI layers.

- The control and security mechanisms belong to the upper layers as the packets it transmit to the upper layer can be easily imitated.

- The Internet Protocol (IP) works using logical addresses.


#### IP Protocol Header

The IP Protocol includes many fields within the header. The following image shows the header and fields of the IP protocol:

![](images/module-368-036.png)


---
## Version

The Version field is where the type of IP packet is defined. It shows whether the IP packet is IPv4 or IPv6 according to the value in this Field. It is “4 bit” long.


---
## Internet Header Length (IHL)

It is the field where the length of the IP header, which may be variable is shown. The smallest IP Packet Header is 20 bytes. It is “4 bit” long.


---
## Types of Service

It is the field where Quality of Service (QoS) parameters are located. It is “8 bits” long.


---
## Total Length

Total Length field refers to IP header and the total length of the data. It is “16 bit” long.


---
## Identification

Identification Field shows the ID number of each IP packet. It is “16 bit” long.


---
## IP Flags

IP Flags is the field that indicates whether IP Fragmentation is implemented on the packet or not. It is “3 bit” long.


---
## Fragmentation Offset

The Fragmentation Offset field indicates how many bytes the fragmented packet is. It is “13 bit” long.


---
## Time to Live (TTL)

Time to Live (TTL) indicates the number of hops that the packet can take. The transmission of the packet from one device to another means “1 hop” and the value in TTL in each hop is reduced by “1”. Packet, which reaches the “0” value, can no longer be transmitted. TTL Field is “8 bit” long.


---
## Protocol

The value in the protocol field indicates the protocol in which the packet is associated in an upper layer. It is “8 bit” long.


---
## Header Checksum

It is the control value calculated to see whether the IP header has been transmitted intact. This value calculated by a specific algorithm is used for verification purposes. It is “16 bit” long.


---
## Source Address

Source Address field is where the IP address that sends the packet. It is “32 bit” long.


---
## Destination Address

Destination Address field is where the recipient's IP address is located. It is “32 bit” long.


---
## Data

Data field is the field where the total data from the lower layer is located.


In this part of the training, we have covered what the Internet Protocol (IP) is. We will cover the “Internet Control Message Protocol (ICMP)” topic in the next part of our training.


# Internet Control Message Protocol (ICMP)
---


#### What is Internet Control Message Protocol (ICMP)?

The ICMP is the protocol that sends the errors, warnings, and control messages during the transmission of packets to the sender device.


#### Features of the ICMP Protocol

- Works with the IP protocol.

- The ICMP messages are usually created in the following cases:When the IP packets cannot reach their target. When the gateway devices are too busy to transmit packets. When there is a shorter way for the packets to go.

- The ICMP protocol does not make the IP protocol more secure.

- All applications using the IP protocol must support the ICMP protocol.

- Not all of the ICMP messages provide information about error control. Some ICMP messages are used to obtain computer network tests and network information.

- The ICMP protocol produces error messages only for the IP packets. The ICMP protocol does not produce error messages in case of errors related to transmission of ICMP messages.

- ICMP messages do not contain information about what to do to fix the error even though they show the error messages. This is a situation that is determined by the computer that receives the error message.


#### ICMP Applications

1. `Ping:`

Ping is an application used to find out if the device in the network is communicated by using ICMP messages. For example, let's apply the ping command on Windows:

![](images/module-368-038.png)

As shown in the image above, ICMP Ping Request was sent with “1” Packet with the parameter “-n”. As we see the reply packet comes back to the sent packet there is a network communication with the target address.

`Note:` In some networks, ICMP messages are blocked through the firewall configurations in terms of security. Therefore, there will be no response to the Ping command in such a network, but the network communication should still be ongoing with the target device.

1. `Traceroute`

Traceroute is an application used to determine the route that the packets follow until they reach to their destinations. All the details of the roadmap that the packets follow are revealed through this application. For example, let's see the application on Windows:

![](images/module-368-037.png)

As shown in the image above, the IP addresses of the network devices which are passed until reaching to “Google.com”have been displayed successfully through the “Tracert” command.

We have covered the basics of ICMP Protocol in this part of our training. We will cover `Routing` in the next part of the training.


# Routing
---


#### What is Routing?

The transmission from a network to different networks and the determination of the transmission path is named `routing`. Routers are the devices with the main task of routing. There are at least 2 network interfaces on router devices.


#### Routing Table

The routing table is where the information of the routes that network may go on the devices. The devices use these tables in routing. For example, let's see the routing table for IPv4 on Windows:

![](images/module-368-040.png)

As shown in the image above, the routing table has been displayed successfully with the `route PRINT -4` command.


#### Types of Routing

There are 3 different types of Routing:

![](images/module-368-039.png)

1. `Static Routing`

Static Routing is network administrators’ manual routing entries that allows a fixed route to be added into the routing tables. This record will never change over time. The change can happen only if the network manager makes changes to the routing tables.

1. `Dynamic Routing`

Contrary to Static Routing, Dynamic Routing is the routing type that can vary depending on time and situation. There are routing protocols in charge of managing the Dynamic Routing.

1. `Default Routing`

Devices that determine that other routes are not suitable for themselves use default routing. Also, default routing is added to the routing table when there is only one direction in communication.


#### IP Routing Algorithm

The devices in communication must make certain decisions in order for the packets to be transmitted. It should be known by the device which packet will go to which destination. One of the most important mechanisms that ensures this is the IP Routing Algorithm. IP Routing Algorithm basically works as follows:

1. The target IP address information is obtained through the incoming IP packet.
2. It is determined by calculating the network address which network the obtained IP address information belongs to.
3. If the network address is indeed the network located in the device, it means it is the MAC address of the target and communication is carried out.
4. If the network address shows an address other than the network located in the device, it is determined which device the packet is to be sent by analyzing the routing table.
5. If there is no appropriate route on the routing table the packet is sent to the Default Gateway.
6. If the packet transmission to the Default Gateway does not occur, ICMP error message is produced.


#### Routing Protocols

There are routing protocols with many different algorithms. Different routing protocols can be used on routers if needed. Below are some routing protocols:

- RIP (Routing Information Protocol)

- OSPF (Open Shortest Path First)

- IGRP (Interior Gateway Routing Protocol)

- EIGRP (Enhanced Interior Gateway Routing Protocol)

We have covered the basics of routing, its types, routing table, IP routing algorithm, and routing protocols in this part of our training.


# Network Fundamentals II
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/network-fundamentals-ii"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


