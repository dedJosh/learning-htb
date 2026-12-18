<!-- htb-academy-module: 325 -->

# Introduction to Network Packet Analysis
---

![image](images/module-325-001.png)


Network traffic analysis is the examination of the data packets that make up network traffic to detect any suspicious behavior.

Network traffic analysis is a guiding and life-saving tool for IT professionals in different disciplines in many areas such as detecting and solving problems related to network performance, controlling and auditing topology, and network security.

Whether you are a SOC analyst or Incident Responder, you are expected to have a solid understanding of all layers of the OSI model. This includes being familiar with the functions of these layers, knowing the protocol/packet structures at each layer, and more importantly, knowing how to collect, analyze and interpret the related content.

This module introduces fundamental approaches, tools, and their usage in network traffic analysis at an introductory level, essential for all cybersecurity SOC analysts.


In this module, you will learn the key features of WireShark, Tshark, NetworkMiner, and TcpDump, the most commonly used tools for packet capture, as well as some important tips for their use.

If you have not previously done so, we recommend that you finish the TCP/IP training before taking this module.

Candidates should complete all subjects in this module without missing any to practice the fundamentals at the end of the module.

First of all, we should clarify the "source of the traffic", which is a common issue for all the analysis tools we will cover in this training: All packet capturing software requires a "network card" and the traffic passing through it in order to serve its purpose. As you may remember from our previous TCP/IP training, an Ethernet card will receive packets with its own mac address by default. Therefore, before capturing traffic, we need to switch our Ethernet card to the promiscuous mode to ensure that all packets on the network are processed. The good news is that the products we will cover in this training will perform this process automatically in most cases.

There are also situations where we need to analyze traffic from more than one system. In such cases, we can configure a network device, through which the desired systems' network traffic flows, to send a duplicate copy of the traffic to the system running our analysis tool. This process is commonly referred to as port mirroring, although the terminology may vary depending on the specific device being used.


# TcpDump
---

First, let's start with the definition of TCPDUMP on Wikipedia:

Tcpdump is a general packet analyzer that runs from the command line and helps to save, examine, and filter incoming data packets to the system. It provides the user with the ability to capture and monitor TCP/IP packets or other packets transmitted or received over the network to which it is connected. Tcpdump, distributed under the BSD license, is open-source software with no license fee.

Tcpdump runs on Unix-like operating systems (such as Linux, Solaris, BSD, Mac OS X, HP-UX, and AIX). Tcpdump uses the libpcap library to capture packets on these systems. Tcpdump for Windows is called WinDump and uses WinPcap, a ported version of libpcap to Windows. 

As it can be understood from this definition, TcpDump is a network traffic analysis tool that can run on many platforms. 

TcpDump is pre-installed by default on numerous Linux distributions. If not, you can easily install it with your distribution package management tool. 


---
## Operation and Network Interface Settings

Let's run the tcpdump tool:

![image](images/module-325-010.png)


As you can see in the above screenshot, we have a problem here. The reason for this is very simple. On Linux systems, we cannot access some features, such as capturing traffic on a network card, with user access. 

In this case, we have two options to consider. The first option is to run tcpdump with the "sudo" command, and the second option, although strongly discouraged, is to log in as the root user.

When we run tcpdump with the sudo command, we can observe that the application starts running immediately, scanning all active cards in the system, capturing traffic on them, and displaying their details.

![image](images/module-325-009.png)


Before diving into the details of the captured packets, let's take a look at the basic parameters of the tcpdump tool:

We can monitor the traffic passing through one or more network cards in the system by using tcpdump. 

We use the `-i` parameter to specify which card will be used:

![image](images/module-325-008.png)


In the above example, we first listed the active network interfaces on our network and then initiated tcpdump to capture all traffic on the "ens33" interface.

---
## Capture Filters

If we wanted to capture traffic carrying specific characteristics instead of all traffic, what would we need to do? As we mentioned at the very beginning, tcpdump is a great tool offering a lot of options. The most useful ones for us are as follows:

![image](images/module-325-007.png)


By using these parameters, we can establish logical relationships. In the following example, we see that the host parameter is combined with the port parameter using the "and" operator.


![image](images/module-325-006.png)

![image](images/module-325-005.png)

---
## Viewing Options

When using tcpdump, we may occasionally want to format and customize the output according to our requirements. 

We can increase the level of detail in the output by using the `-v` parameter. With `-vv`, we can have more elements, and with `-vvv`, we can display a much higher level of detail.

Similarly, we can use the `-n` parameter to disable the conversion of IP addresses to domain names and the `-nn` parameter to prevent port numbers from being converted to the corresponding service names running on those ports.  

Tcpdump outputs vary depending on the packet/protocol type. The following example provides the details of the line belonging to a TCP packet:

![image](images/module-325-004.png)

#### Saving and Reading Packets from Disk

Tcpdump provides robust options for saving and reading captured packets.


Saving to File:


`-w <file_name>`: Saves network traffic to the specified <file_name>. 

For example, the command `tcpdump -w capture.pcap` saves the traffic to a file named "capture.pcap."


`-C <size>`: Determines the maximum size of the saved files. 

For example, the command `tcpdump -w capture.pcap -C 10` creates 10MB files and automatically generates a new file to continue saving the captured packets.


`-W <number>`: Determines the number of saved files. 

For example, the command `tcpdump -w capture.pcap -W 5` creates 5 files and deletes the oldest one when new files are created.


`not port <port_number>`: Does not record traffic with a specific port number. 

For example, the command "tcpdump -w capture.pcap port not 80" does not capture the traffic on port 80 and saves the remaining traffic to the "capture.pcap" file.


#### Reading The File:


`-r <file_name>`: Reads network traffic saved from the specified <file_name>. 

For example, the command `tcpdump -r capture.pcap` reads the traffic from the file named `capture.pcap`.


`greater <size>`: Filters packets that are larger than a certain size. 

For example, the command `tcpdump -r capture.pcap greater 100` displays packets from the `capture.pcap` file that are larger than 100 bytes.


`host <ip_address>`: Filters traffic with a specific IP address. 

For example, the command `tcpdump -r capture.pcap host 192.168.0.1` displays the traffic from the `capture.pcap` file with an IP address of 192.168.0.1.

![image](images/module-325-003.png)

----
## Packet Statistics

Tcpdump offers powerful features not only for packet capture but also for analyzing captured packets. The most outstanding features are as follows:


#### Display the Number of Packets:

The command `tcpdump -r <filename> -q -z count` displays the total number of packets. `<file_name>` should be replaced with the name of the saved file.

#### Displaying Statistics Based on the Protocol:

The command `tcpdump -r <file_name> -q -z proto,<protocol_name>` displays statistics for a specific protocol (for example, `tcp`, `udp`, `icmp`).


Display Statistics Between Source and Destination IP Addresses Decryption:

The command `tcpdump -r <file_name> -q -z src,<ip_address>` displays packets with a specific source IP address.

The command `tcpdump -r <file_name> -q -z dst,<ip_address>` displays packets with a specific destination IP address.

![image](images/module-325-002.png)


# Wireshark
---

Wireshark is a free and open-source packet analyzer used for network troubleshooting, analysis, software, and communication protocol development, as well as educational purposes.

It offers all the functionalities of TCPDUMP, and allows you to accomplish more with less efforts, thanks to the benefits of its graphical interface.

As of April 2023, Wireshark, which automatically detects and analyzes over 3000 protocols, and has advanced features that facilitate more accessible analysis, can also recognize, parse, and index more than 250,000 protocol-specific areas within these 3000+ protocols, offering an extremely flexible working environment. (You can find the current list of these protocols and fields at: [https://www.wireshark.org/docs/dfref/](https://www.wireshark.org/docs/dfref/))

Is recognizing a wide range of protocols the only feature of Wireshark? Absolutely not. Let's take a look at some other notable features it offers:

- It can perform real-time packet capture on the operating system it is running on. Even better, it allows you to apply filters at the packet capture stage. In this way, you will not bother sorting packets that will not be useful for you. 

- It can run on all operating systems that are widely used today. 

- In situations where access to the graphical interface is limited or when working solely from the console, you can achieve this with tshark.

- You have a wide range of filtering options during the packet capture phase and while working with captured packets, making it easy to find what you are looking for.

- You can read and work not only on pcap files but also files of many different products widely used in the industry (Some of the file formats it can read are tcpdump (libpcap), Pcap NG, Catapult DCT2000, Cisco Secure IDS iplog, and Microsoft Network Monitor).



When it comes to monitoring, listening, and interpreting network traffic, we're dealing with a significant amount of data. Wireshark allows us to save captured packets in a compressed format and, more importantly, read compressed files directly. This feature enables us to focus on our tasks without requiring extensive disk space or the need to extract gigabytes of data from the archive.

In this training, our focus will be on analyzing TCP and UDP packets, which are commonly encountered in Ethernet networks. Therefore, in this training, we will capture and analyze Ethernet traffic. However, it's important to note that Wireshark is not limited to Ethernet; it can capture and analyze packets from various technologies such as IEEE 802.11, PPP/HDLC, ATM, Bluetooth, USB, Token Ring, Frame Relay, and FDDI.

Finally, with Wireshark, you can create your own colorization rules, set up different display profiles, and quickly switch between them to create a comfortable and efficient workspace for yourself. 


----
## Wireshark Packet Capture interface

Now let's see what kind of interface we will encounter when we launch Wireshark: 

![image](images/module-325-019.png)


When we run Wireshark, we will see the capture screen as you can see it in the screenshot above. On this screen, we can find a list of network systems supported by Wireshark (1), and a small graph of the current traffic on these systems (2). Additionally, there are filter options (3) that we will explore in detail before starting packet capture.

By double-clicking on any interface on this screen, we can start capturing traffic only on that interface.

If we need to monitor traffic on multiple interfaces, we can start the capturing process after selecting the interfaces we want while holding down the SHIFT key.

If the aim is not to catch all the traffic, we can narrow our scope with the Capture Filtering feature.

There are many options and combinations available in the Capture Filter section. Here are some examples of the main options: 


`filtering by ip address`: You can create a filter to capture packets with a specific IP address (for example, 192.168.1.1): host 192.168.1.1


`filtering with src and dst`: the keywords 'src' and 'dst' are used for source and destination IP addresses. For example, you can use it to capture packets with a source IP address of 192.168.1.1. : src 192.168.1.1 or  dst 192.168.1.1


`filtering by port`: You can create a filter to capture packets with a specific port number (for example, port 80): port 80


`filtering with src port, dst port, and port`: You can create a filter to capture packets for a specific source port, destination port, or any port. For instance, you can use it to capture packets with a source port of 80: src port 80 or dst port 80 


`filtering by protocol`: You can create a filter to capture packets containing a specific protocol, such as 'tcp', 'udp', 'icmp'. You can use the following to capture only TCP packets: `tcp` or `udp`

These options can be used individually or in combination using the "and" and "or" operators: `tcp and src host 192.168.1.1 and dst port 443`

Tip: Unless you select an interface from the section indicated by (2), you will receive an “invalid capture filter” error. Therefore, first, click on an interface and then enter the capture filter.

----
## Packet Analysis Interface

When we start the capture process with any of these options, we can reach Wireshark's well-designed and robust packet analysis interface:

![image](images/module-325-018.png)


This interface is divided into 3 main sections by default: 


`Packet List (1)`: Displays a list of all captured packets. Each packet is presented in separate columns, including packet number, interception timestamp, source and destination IP addresses, protocol, length, and additional information. These columns provide a quick overview of the basic information for each packet.


`Packet Details (2)`: This section includes further details about the selected packet. This information is usually presented in a tree structure format and displays more details at each level. For example, if you select a TCP packet, you can see details such as IP header information, TCP header information, and data load.


`Hex Dump (3)`: This section shows the raw data of the selected packet. This is used to examine the exact contents of a packet. The data is displayed in both hexadecimal and ASCII formats.

At the top of the Wireshark screen is a toolbar to filter network traffic. It allows for quick searching and isolating of specific types of packets, such as those belonging to a particular protocol or IP address.

In the upper-right part of the Wireshark screen, you will find buttons to initiate, stop and restart capturing packets. There are also options for customizing the packet capture process.

Wireshark's user interface is highly customizable with the advanced features it offers. You can access most of these features through various menus and dialog boxes. It is important to be familiar with these features for effective use of Wireshark.


`Tip`: The syntax and capabilities of the filtering options here are different from the capture filter that we set up before starting the capture process, this difference may confuse you.


---
## Packet List section (1)

The packet list section of Wireshark is a field that displays a list of all captured packets. Each packet is represented in a row, with columns providing information about specific packet features. By default, Wireshark includes the following columns:


`No.`: This column shows the order in which the packets were captured. The first packet is numbered 1, and each new packet is labeled with the following number.


`Time`: This column displays the capture duration of the packet. This is used to determine the time delays between packets.


`Source`: This column indicates the source of the packet. Usually, this is the source IP address, but if name resolution is enabled, it can also be a domain name.


`Destination`: This column indicates the destination of the packet. Similar to the source, this column usually displays the destination IP address, but if name resolution is enabled, it can also display a domain name.


`Protocol`: This column indicates which protocol the packet is using. For example, TCP, UDP, ICMP, HTTP, SSL, etc.


`Length`: This column shows the packet size in bytes. This can be useful in situations with a large amount of data transfer.


`Info`: This column provides general information about the packet. This information varies depending on the protocol and the contents of the packet.


`Tip`: Wireshark allows the user to customize these columns. For instance, it is possible to add, remove, rename, or reorder a specific column allowing the user to customize the packet list for a specific analysis or task. To customize the columns, you can click on the 'Preferences' and then the 'Columns' option from the 'Edit' menu.


---
## Packet Analysis Section(2)

![image](images/module-325-017.png)


The packet analysis section provides a more detailed overview of the contents of a selected packet. This section is usually shown in a tree structure format and offers further details at each level.

Let's say you have selected an IP packet. In the packet details section, you can expand a number of layers, such as Ethernet, IP, TCP/UDP, and high-level protocol information. At each layer, various fields of the corresponding protocol and their respective values are displayed.

Wireshark uses colorful highlights and icons to mark each field in various ways. For example, a specific protocol field may be shown in black text, while an area that flags an error or problem may be displayed in red text.

In the packet details section, you can find the following types of information:


`Ethernet Details`: It contains information such as the Ethernet II header, MAC addresses, and type.


`IP Details`: It contains information about the IP header, such as version, header size, total size, identity, flags, duration, protocol, destination, and source IP addresses.


`TCP/UDP Details`: This includes TCP or UDP header information such as source and destination ports, sequence number, confirmation number, flags, window size, checksum, and so on.


`Application Layer Protocol Details`: Application layer protocol information such as HTTP, FTP, and DNS is listed here.


`Payload Data`: This shows the actual data the packet is carrying.

You can click on the '+' icon to expand an area. To get more information about each field, select the field, Wireshark will show the relevant information in the status bar. This section allows you to understand how a packet is configured and how it moves across the network. It is also used to detect errors and optimize network performance.


`Ethernet Details`: contains information about the header of an Ethernet II frame. Ethernet is one of the most common standards for local area networks (LAN) and many different network protocols are carried over it. Here is some information you can find in the Ethernet details section:


`Destination MAC Address`: This shows the MAC (Media Access Control) address of the target system. The MAC address represents the physical (Ethernet) address of a network system and is usually a 6-byte number. This number is usually assigned by a manufacturer and is unique to the device.


`Source MAC Address`: This shows the MAC address of the device that sent the packet. Each device has a unique MAC address, and this address allows you to determine who sent the packet.


`Type`: This indicates the type of high-level protocol that the Ethernet framework contains. For example, if the value of this field is 0x0800, the protocol is IPV4; if the value is 0x86DD, then the protocol is IPv6.


`Padding`: This indicates the extra bytes added to ensure the minimum size of the Ethernet frame. An Ethernet frame must have a specific minimum size, and if a frame is not large enough, padding bytes are added.

These details can provide insights into the origin and destination of a packet, as well as help identify the protocol contained within the packet. Furthermore, this information enables monitoring of a specific device's network behavior and can be used to detect unexpected network traffic from a device.


The IP Details section contains information about the IP (Internet Protocol) header of the selected packet. Here is some information you can find in the IP Details section:


`Version`: Shows the version of the IP header. Usually, this will be IPv4 or IPv6.


`Header Length`: Shows the length of the IP header. It is usually 20 bytes.


`Differentiated Services Field`: This includes the priority and quality of service (QoS) information of the packet.


`Total Length`: This shows the total size of the packet, including the IP header and the data payload.


`Identification`: This shows the unique identification number that is used to combine packets in the event of IP fragmentation.


`Flags`: This shows various control flags, for example, the "Don't Fragment" and "More Fragments" flags.


`Fragment Offset`: This indicates which part of a fragmented packet it contains.


`Time to Live (TTL)`: This indicates the maximum time a packet can traverse the network.


`Protocol`: This shows which high-level protocol is inside the IP payload (TCP, UDP, ICMP, etc.).


`Header Checksum`: This is used to check the integrity of the IP header.


`Source IP Address`: This shows the IP address of the device that sent the packet.


`Destination IP Address`: This shows the IP address of the packets’ target device.

The IP Details section provides valuable information about the packet's source, destination, and characteristics. This information is crucial for network analysis and debugging tasks. Additionally, it allows you to monitor a specific device's network traffic, detect unexpected network behavior, and examine traffic destined for a specific location on the network.

You can find information about the TCP (Transmission Control Protocol) or UDP (User Datagram Protocol) header in Wireshark's Packet Details section. These details assist in understanding the communication between the source and destination of the packet.


#### TCP Details:


`Source Port and Destination Port`: These fields indicate where the packet is coming from (source port) and where it is going to (destination port). Ports reveal specific applications or services running on a device.


`Sequence Number`: This specifies the number of this segment in the TCP stream. This is used to verify that the packets have been received in the correct order and in full.


`Knowledge Number`: This specifies the next number of the last segment received in the TCP stream and used by the receiver to indicate which part of the data stream has been received.


`Flags`: TCP flags indicate the status and function of a specific TCP packet. For example, the SYN, ACK, FIN, RST, PSH, URG, ECE, and CWR flags.


`Window size value`: This specifies the amount of data that can be accepted by the recipient.


`Checksum`: This is used to check the integrity of the TCP segment.


#### UDP Details:


`Source Port and Destination Port`: These fields indicate the source port (where the packet is coming from) and the destination port (where the packet is going to).


`Length`: This specifies the total length of the UDP header and the data load.


`Checksum`: This is used to check the integrity of the UDP datagram.

This information is used to evaluate the health and performance of a network connection, identify network errors, and examine the behavior of certain applications or services on the network.


Application Layer Protocol Details show the application layer data of a packet, that is, the actual data transmitted on the network. This may include data from HTTP, FTP, DNS, SMTP, POP3, IMAP, and many other protocols.

The application layer data of a packet comes after the TCP or UDP header of the packet and usually contains the actual message transmitted between a network client and the server. This data is mostly used to determine the type of the communication occurring on the network.

For example, in an HTTP request, application layer data typically includes an HTTP request method (GET, POST, etc.), the target URL, and HTTP headers. In an HTTP response, application layer data usually includes an HTTP status code, HTTP headers, and the requested data.

In the case of a DNS query, the application layer data usually contains the type of DNS query and the name to be queried. In the case of a DNS response, the application layer data contains a DNS record type and record value.

Wireshark's application layer protocol details section enables you to view and analyze this data. It proves valuable in monitoring the behavior of specific applications or services on the network, detecting network errors, and understanding network traffic. Understanding and analyzing this information is crucial for various network management tasks, including network security, performance optimization, and debugging.


---
## HexDump Partition (3)

![image](images/module-325-016.png)


The "Hex Dump" section in Wireshark displays the raw byte contents of the selected packet. It allows for a detailed examination of the packet's exact contents. The data is presented in both hexadecimal (base-16) and ASCII  (Exchange of Information for American Standard Encoding) format.

Typically, the "Hex Dump" section is divided into two primary columns:


`Hexadecimal View`: This column displays the packet's bytes in hexadecimal format. Each byte is represented as a two-digit hexadecimal number (ranging from 00 to FF). Normally, each line represents 16 bytes.


`ASCII View`: This column displays the packet's bytes as ASCII characters. Printable ASCII characters are directly represented in this column, while non-printable ASCII characters are typically displayed as periods ('.').

Both views are valuable for comprehending the packet's contents. The hexadecimal view provides an exact representation of the packet's contents, making it suitable for lower-level analysis. Conversely, the ASCII view allows for a quick examination of the packet's textual content, making it useful for higher-level analysis.

In this section, both the hexadecimal and ASCII views can be utilized to locate and analyze specific bytes or byte groups. This is particularly useful when examining a particular section or value within a packet. Additionally, when selecting a specific field in Wireshark's "Packet Details" section, you will notice that the corresponding field is highlighted in the "Hex Dump" section. This highlighting aids in identifying the precise location of a specific area within the packet's contents, facilitating better understanding and analysis.


#### Imaging filters

Wireshark analyzes the packets it Decrypts and also tracks the relationships between them. To make it clear, in a scenario where there are multiple traffic flows on the captured interface with various sources and destinations, Wireshark can group and display them based on protocols and application layers. By right-clicking on any line and selecting the “Follow” option, Wireshark identifies the traffic associated with the stream on that line and provides decoding options to view them based on the protocol and layer.

![image](images/module-325-015.png)


For example, when we want to see the HTTP Stream, we receive the following result:


![image](images/module-325-014.png)

In the screenshot, when we select the HTTP stream, Wireshark conveniently groups all the corresponding traffic for us (in this case, TCP stream number 27 ). When we examine the display filter section, we see that Wireshark automatically creates the filter "tcp.stream eq 27" to display only the packets belonging to this stream in the packet list. Moreover, it presents the ASCII-decoded content of the traffic associated with this stream in a separate window.

Tip: To view all the traffic after applying any filter, you can easily clear the filter by clicking on the "X" icon located at the far right of the "display filter" field.

In addition, we have seen the useful "display filter" feature of Wireshark here. It allows us to create custom filters according to our specific needs. To effectively utilize this feature, it is necessary to have a basic understanding of its capabilities. Some of the basics of this feature are as follows:

Wireshark provides an extensive expression library covering numerous supported protocols. Few examples related to TCP/IP:

the rope.src == 192.168.1.1: Filters packets with a source IP address of 192.168.1.1.

tcp.port == 80: Filters packets with TCP port 80 (usually HTTP traffic).

http.request.method == "GET": Filters HTTP GET requests.


#### We can also use some operators when creating our filters:

==: Equality. e.g., the rope.src == 192.168.1.1.

!=: Not equal. e.g., the rope.src != 192.168.1.1.

> and <: It is big and small. e.g., tcp.len > 50.

&&: And the operator. e.g., the rope.src== 192.168.1.1 && tcp.port == 80.

||: Or the operator. e.g., the rope.src == 192.168.1.1 // ip.src == 192.168.1.2.

You can also create more complex filters using expressions and operators:


`http.request.method == "POST" && http.user_agent contains "Mozilla"`


---
## Statistics

Another powerful feature of Wireshark is that it can rapidly generate statistics about the collected packets. These statistics can be accessed through the Wireshark "Statistics" menu. As seen in the screenshot below, a wide range of statistics is available, covering various aspects and topics.

![image](images/module-325-013.png)


For instance, when we select "IPv4 Statistics" -> "All Addresses" from the menu, we can view statistics related to IPv4 for the captured packets. Similarly, by selecting "DNS" we can view statistics specific to the DNS protocol. 


![image](images/module-325-012.png)

![image](images/module-325-011.png)




---
## File Formats

Lastly, Wireshark is capable of reading and interpreting files in various formats, as well as saving captured packets in different formats. Among these formats, the most common ones are pcap and pcapng. The pcapng is a new version of the pcap format, developed to meet the industry's requirements, and its usage is growing increasingly day by day.


#### PCAP (Packet Capture):

PCAP is a file format utilized for storing network traffic data. Files with a .pcap extension are associated with this format, which is widely supported by numerous network analysis tools, including Wireshark and tcpdump. The PCAP format includes the precise packet frames within network traffic, along with their corresponding timestamps.


#### PCAPNG (PCAP Next Generation):

PCAPNG is an enhanced version of PCAP that offers additional information and features. This format supports advanced functionalities and multiple sections, enabling the storage of more complex and detailed network data.


The main differences between PCAP and PCAPNG are as follows:

Multi-Partition Support: PCAPNG provides support for multiple partitions or "blocks," allowing the recording of multiple distinct data streams or sessions within a single file. In contrast, PCAP does not have this capability.

Extended Metadata: PCAPNG includes the ability to store additional metadata information for each packet. This enables the inclusion of more detailed information about various network devices and their configurations.

Wider Application Support: PCAPNG has wider application and tool support compared to PCAP. This allows for better compatibility with new network analysis tools and software.

Address Resolution and Additional Packet Information: PCAPNG offers additional features such as the ability to add custom notes, store name, and port resolution information, and include more packet details (such as user ID, group ID, etc.). PCAP does not support these features.

Error Clipping Information: PCAPNG provides information regarding the time and location when a packet was clipped, which is not possible with PCAP.


The other major file formats that are supported by Wireshark that Wireshark can read are as follows:

- Ethereal/Tethereal files
- Microsoft Network Monitor files
- NetScreen snoop files
- Novell LANalyzer files
- RADCOM WAN/LAN Analyzer files
- Shomiti/Finisar Surveyor files
- Tektronix K12xx 32-bit .rf5 files
- Toshiba Tektronix ISDN Analyzer files
- Visual Networks Visual UpTime files
- WildPackets EtherPeek/TokenPeek/AiroPeek/EtherHelp files
- Catapult DCT2000 .out files
- IBM OS/2 LAN Server/Requester trace files
- Endace Measurement Systems' ERF format files
- Linux Bluez Bluetooth stack hcidump -w traces
- Symbian OS btsnoop files
- TamoSoft CommView files
- Colasoft Capsa files

To obtain a comprehensive list of file formats supported by Wireshark for reading, you can refer to the official documentation of Wireshark or check the "file types" list in the file opening menu. It's important to note that this list may vary based on the specific version of Wireshark and the network analysis tools being used. 


The main file formats that are supported by Wireshark that Wireshark can write to are:

- Libpcap
- Nanosecond libpcap
- Red Hat tcpdump (libpcap)
- Snoop
- DOS Sniffer (compressed)
- DOS Sniffer (uncompressed)
- Sniffer Pro
- NetXray, Windows Sniffer (compressed)
- Windows Sniffer (uncompressed)
- Network General/Novell LANalyzer
- Microsoft Network Monitor
- Finisar Surveyor
- Tektronix K12xx
- AIX iptrace
- Cinco Networks NetXRay
- Network Instruments Observer
- Lucent/Ascend router debug output
- HP-UX nettl
- ISDN4BSD project file
- Endace ERF format
- Linux Bluez Bluetooth stack hcidump
- Catapult DCT2000
- Gammu-generated text output
- Visual Networks' Visual UpTime
- Apple PacketLogger
- Network Associates Windows-based Sniffer
- WildPackets EtherPeek/TokenPeek/AiroPeek
- RADCOM WAN/LAN Analyzer
- Toshiba ISDN Analyzer

To determine whether Wireshark supports writing to a specific file format, you can use the "File -> Save As" menu and explore all the available formats listed in the "Save as type" drop-down menu. This list may vary depending on the version of Wireshark and the network analysis tools being used.


# Tshark
---

Tshark is the terminal-based version of Wireshark. Similar to Wireshark, it captures and analyzes network traffic, but instead of using a graphical user interface (GUI), it operates solely through command-line instructions. This makes it more suitable for automation and scripting purposes, and it is commonly used on systems without a GUI, such as servers. 

Before running Tshark, it is necessary to view the list of available network interfaces on the system and decide which interface(s) to work with. To accomplish this, we use the "-D" parameter.


#### Network Interface Settings

![image](images/module-325-027.png)


We use the parameter ”-i" to specify from which interface we want to collect packets:


![image](images/module-325-026.png)


---
## Capture Filters

Tshark supports the use of capture filters to selectively capture specific network packets. These filters are typically based on the Berkeley Packet Filter (BPF) syntax and are compatible with other network analysis tools like tcpdump and Wireshark.

To define a capture filter in Tshark, we use the "-f" parameter followed by the filter expression enclosed in double quotation marks ("").

![image](images/module-325-025.png)


As in the tcpdump and wireshark capture filter, we can write conditional filters with the "and" operator and "or" operator here.


![image](images/module-325-024.png)



---
## Saving Packets and Reading from Disk

As depicted in the screenshots, when executing Tshark without any parameters, it automatically captures packets and saves them in the pcapng format, displaying the file path on the screen. However, this file is temporary and will be deleted when you close Tshark. If you intend to preserve the collected packets for future use, you need to specify it to Tshark using the "-w" parameter. 

![image](images/module-325-023.png)


If we want to work on a previously saved packet capture file, giving the path of the file that we will work with the “-r” parameter is enough. 


---
## Viewing Options

Similar to Wireshark, Tshark also supports the "display filter" feature, in addition to the "capture filter", and the syntax is the same. To apply a display filter in Tshark, we can use the "-Y" parameter, followed by the filter enclosed in "". In the following example, we use the "-r" parameter to analyze the TCP packets in the previously saved pcapng file named "test.pcapng":


![image](images/module-325-022.png)

In certain scenarios, we may need to customize the output of Tshark. For instance, we might want to provide the output to another application or display only specific fields of interest. In such cases, the "-T" parameter of Tshark can be very useful, as it provides us with various options to simplify our task. The main values that can be used with the "-T" parameter are as follows:


`ek` - Creates output in a JSON format suitable for ElasticSearch.


`fields` - Creates the output of packets with specific protocol fields. You must also use the `-e <field>` option to create this output.


`json` - Creates output in JSON format.


`pdml` - Creates output in XML-based Packet Detail Markup Language (PDML) format.


`ps` - Creates output in PostScript format.


`tabs` - Displays fields in a format separated by a tab character.


`text` - Creates output in plain text format.

In the following example, by using the "-T fields" parameter, we can see that the "ip.src" and "ip.dst" fields are listed:

![image](images/module-325-021.png)


The keys that can be used in the fields are the same as the ones used in the "display filter" feature of Tshark. Some commonly used keys include:

- ip.src - Source IP address.
- ip.dst - Destination IP address.
- ip.addr - Any IP address (source or destination).
- ip.len - Total length of the IP packet
- ip.flags - The flags in the IP header.
- tcp.srcport - Source TCP port.
- tcp.dstport - Destination TCP port.
- tcp.port - Any TCP port (source or destination).
- tcp.seq - TCP sequence number.
- tcp.ack - TCP confirmation number.
- tcp.window_size - TCP window size.
- tcp.flags - TCP flags.



---
## Packet Statistics

Tshark, like Wireshark, allows us to extract various statistics from the captured packets. To do this, we use the combination of the "-q" (quiet) and "-z" parameters, where we specify the desired statistics as the value of the "-z" parameter.


io,stat: Displays IO statistics. These statistics provide information about the network traffic seen within a certain period of time.

For example, to display an IO statistic every 1 second, you can use the following command:


`Command`: tshark -r input.pcap -q -z io,stat,1


`conversations`: Displays speech statistics for all protocols:


`Command`: tshark -r input.pcap -q -z conversations


`conv,protocol`: displays conversation statistics for a specific protocol. Instead of "protocol," you can write the name of the desired protocol, such as tcp, udp, ip, ipv6, http, etc.

For example, to view TCP conversation statistics:


`Command`: tshark -r input.pcap -q-z conv,tcp


`endpoints`: Displays endpoint statistics for all protocols:


`Command`: tshark -r input.pcap -q -z endpoints,tcp


`endpoints,protocol`: Displays endpoint statistics for a specific protocol.

For example, to view UDP endpoint statistics:


`Command`: tshark -r input.pcap -q -z endpoints,udp


`http,tree`: Displays HTTP statistics:


`Command`: tshark -r input.pcap -q -z http,tree

![image](images/module-325-020.png)


# NetworkMiner
---

NetworkMiner is a network monitoring and packet analysis tool that can run on Windows and Linux operating systems. It is designed to capture and analyze network traffic while also detecting potential attacks, exploits, and malware on the network. NetworkMiner automatically reconfigures data packets and extracts files on the network, so you can easily analyze file downloads, web pages, emails, and other types of data.

NetworkMiner stands out from the other tools we have discussed due to its unique approach to processing and reporting intercepted packets. It offers several key capabilities that distinguish it from other tools such as “File Extraction”, “Web Page Monitoring”, “Malware Detection”.

Let's take a look at the basic features of NetworkMiner together:


`Packet Analysis`: NetworkMiner captures network traffic and allows for an in-depth examination of individual packets. It provides detailed information about the transmitted data, connections, protocol details, and other relevant packet information.


`File Extraction`: NetworkMiner facilitates the extraction of files from network traffic, enabling further analysis and investigation. This feature is particularly valuable for identifying potentially malicious files or tracking specific file types of interest.


`Web Page Tracking`: With NetworkMiner, you can capture and visually display the contents of web pages accessed on the network. This capability aids in monitoring web-based attacks and analyzing user behaviors.


`Malware Detection`: NetworkMiner includes features designed to detect malware activity during network traffic analysis. It can identify potentially harmful files, monitor suspicious commands, and control traffic, enhancing overall network security.


`Protocol Support`: NetworkMiner offers support for a wide range of network protocols. This versatility allows for analyzing diverse network traffic types and observing interactions across protocols.

---
## Initialization, Interface Selection, and Packet Capture

Like other packet capture tools we have covered before, NetworkMiner needs administrator access to perform its functions and work smoothly. Keeping this in mind, we can move on to the initial screen when launching NetworkMiner.


`Area #1`, is a drop-down menu found by NetworkMiner that contains a list of network interfaces used to capture packets. 


`Area #2`, This area in NetworkMiner displays the classified data based on the analysis of captured packets. The data is organized into different tabs, each representing a specific category. For example, if NetworkMiner detects an image file in the network traffic, it will be displayed in the Images tab. Similarly, if credentials are captured from payload data, they will be shown in the Credentials tab. 


`Area #3`, Is the area where we can apply the necessary filters to search among the collected packets. 


![image](images/module-325-034.png)



---
## Packet Capture, Filtering

Now that we are familiar with the interface, let's take a look at the presentation of captured packets.

Once packet capture begins, NetworkMiner starts displaying the captured traffic on the screen. We can use the Sorting menu to sort the captured packets based on various criteria.

![image](images/module-325-033.png)


For each captured packet, you can click on the (+) icon in the display window to expand and view the decoded data that NetworkMiner can provide for that packet:

![image](images/module-325-032.png)


One of the notable features of NetworkMiner is its filtering capability. In the Hosts tab, which is the main screen, the filtering feature provides us with three options:    

`String`: Allows us to search for a specific string in the captured packets and displays the results accordingly.  

`Regex`: Enables us to perform regex searches instead of string searches. (Time to check out the regex module if you haven't already)  

`CIDR`: Allows us to filter packets based on specific IP addresses using CIDR notation.

![image](images/module-325-031.png)



---
## Tabs and their Contents

In the Files tab, you can access and view the files extracted from the captured network streams, and their details. Similarly, in the Images tab, you have the option to preview image files. 

![image](images/module-325-030.png)


In the Credentials Tab, you can view authentication data extracted from network traffic in a readable format.

In the Sessions Tab, you can access a list of traffic that occurred in the "established" state during the packet capture.

In the DNS Tab, you can examine detailed information about the DNS queries captured during the packet capture process, including the corresponding responses.

In the Parameters Tab, you can explore various protocol-specific strings, such as DHCP, Netbios, SMB, and HTTP header information, associated with the captured traffic.


![image](images/module-325-029.png)


---
## Case Structure

Finally, NetworkMiner evaluates each packet capture process you start or each pcap file you open as a “CASE” and lists them in the section on the right side providing a swift transition between them.

![image](images/module-325-028.png)


# Network Packet Analysis (Quiz)
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/network-packet-analysis"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


