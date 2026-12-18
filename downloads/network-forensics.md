<!-- htb-academy-module: 517 -->

# Introduction to Network Forensics
---

Network forensics has become an indispensable part of the cybersecurity field in this era of evolving cyber threats. This includes analyzing cybersecurity events and providing evidence for legal proceedings.

Please note that we recommend that you complete Network Log Analysis, Network Fundamentals, Network Fundamentals II, Network Protocols, Network Protocols - 2, and Network Packet Analysis before taking this module.

- [Network Fundamentals](https://app.letsdefend.io/training/sections/network-fundamentals )

- [Network Fundamentals II](https://app.letsdefend.io/training/sections/network-fundamentals-ii )

- [Network Protocols](https://app.letsdefend.io/training/sections/network-protocols)

- [Network Protocols - 2](https://app.letsdefend.io/training/sections/network-protocols-2 )

- [Network Packet Analysis](https://app.letsdefend.io/training/sections/network-packet-analysis )

- [Network Log Analysis](https://app.letsdefend.io/training/sections/network-log-analysis )


![](images/module-517-001.png)


---
## What is Network Forensics?

Network forensics is a field of expertise that detects, monitors, and analyzes issues such as criminal or policy violations through network traffic and log data. It is used to identify the source of cyber-attacks, DoS/DDoS, insider threats, and other malicious activities.


---
## Fundamental Principles of Network Forensics

`Data Collection` : The continuous monitoring of network traffic allows for data recording for later analysis. This data can be obtained through the use of packet sniffers, log servers, or network monitoring tools. The report should be comprehensive and impartial, as it will be used in legal proceedings.

`Investigation:` The recorded data is analyzed to provide information about the type of incident, the time, the systems affected, and the potential damage.

`Analysis:` The data obtained is analyzed in detail. During this analysis, various network analysis tools and techniques are used.

`Reporting:` The findings are compiled into a forensic report. The report should be comprehensive and impartial, as it will be used in legal proceedings.


---
## Network Forensics Tools and Techniques

`Packet Analysis Software:` Tools such as Wireshark facilitate detailed network traffic analysis.

`SIEM Systems` : Security information and event management (SIEM) systems collect and analyze log data, then issue alerts when they detect potential security breaches.

`Anomaly Detection:` The process where statistical analysis and machine learning models identify abnormal behaviors and then attempt to detect any potential threats.


---
## Conclusion

Network forensics plays a pivotal role in the field of cybersecurity. This discipline enables organizations to defend themselves against the constantly evolving threat environment and mitigates the damage caused by cyber-attacks. An effective network forensics application necessitates a profound technical understanding and the capacity for detailed analysis.


# Network Forensics Tools
---

Network forensics tools are software and hardware tools that enhance the capacity to respond to and analyze cyber incidents. These tools are employed to monitor network traffic, capture and analyze data packets, detect security breaches, and report malicious activity.


---
## Fundamental Network Forensics Tools

These tools represent indispensable components of network forensics processes, enabling cybersecurity professionals to conduct in-depth analysis of network activities and to take proactive measures to address potential threats.


![](images/module-517-002.png)


#### Wireshark

Wireshark is a network protocol analyzer that enables the capture and examination of network traffic in real time. Its applications include network troubleshooting, software and protocol development, and network security analysis.

`Features` :

- A graphical user interface (GUI) and command line options are available for use.

- It can support and understand hundreds of distinct protocols.

- Filtering features facilitate the easy identification of relevant data packets.

`Use cases` :

- Investigation of security breaches

- Network performance problem analysis

- In-depth examination of packets and data flows


#### TCPdump

TCPdump is a command-line-based tool used for capturing network packets. It is capable of capturing packets and printing them to the screen according to user-specified criteria.

`Features` :

- Widely used on Linux and Unix systems.

- It has many packet filtering and capturing options.

- Provides basic data for network security analysis.

`Use cases` :

- Low-level network traffic analysis

- Protocol behavior investigation

- Security audits and penetration tests


#### Snort

Snort is an IDS (intrusion detection system) and IPS (intrusion prevention system) tool that monitors network traffic and alerts users to security threats by analyzing packets.

`Features` :

- Real-time traffic analysis and packet capture

- Awareness of various threat signatures

- Highly customizable and large rule set

`Use cases` :

- Detection and prevention of attacks on the network

- Implementation of security policies.

- Traffic flow analysis and threat management


#### NetworkMiner

NetworkMiner is a passive tool used for network forensic analysis that captures and analyzes network traffic and can reveal files, session information, and usernames.

`Features` :

- Can extract information such as files, and sessions.

- Provides a visual and easy-to-use interface.

- Can detect suspicious activity in network traffic.

`Use Cases` :

- Gathering information about devices and users on the network under investigation

- Analyzing malware and monitoring malware messages

In this module, the network forensics process will be explained with the use of the tools above.


# Capturing Network Traffic
---

Capturing network traffic is a critical process for understanding how data packets move across the network, identifying performance issues, and investigating security breaches. This process involves capturing copies of the raw data being transmitted between devices on the network.

Tools such as Wireshark, and TCPdump can capture packets as packets pass through the network. These tools help analyze network traffic by filtering packets and displaying packet headers in detail.

One of the aforementioned tools must be employed to capture network traffic on a system where network forensics is performed. Suppose network forensics is to be performed on the entire network rather than on a single system. In that case, the traffic must be directed to the environment to be captured using the SPAN port (port mirroring) method to capture the traffic of the relevant network.

There are 2 issues to consider during the Packet Capture phase. These are:

`Filtering:` Using appropriate filtering rules to eliminate irrelevant traffic saves storage space and simplifies the analysis process.

`Timestamping:` The timestamp of each captured packet helps to analyze events in chronological order.


---
## Capturing Live Network Data

It refers to the real-time capture of data packets flowing through a network. Captured data can include contents of packets, headers, source and destination addresses, protocol information, and timestamps.


#### Capturing Network Traffic with Wireshark

Wireshark is one of the most widely used tools for capturing real-time network traffic. Its easy-to-use graphical interface allows non-technical users to easily monitor and analyze network traffic.

The steps to perform network capture with Wireshark are as follows:


#### To install Wireshark on Ubuntu:

```txt
sudo apt install wireshark
```

After launching Wireshark, select the network interface and start capturing traffic by specifying the capture filter.

Because the "filter syntax" used in these two filter types is different, it is necessary to pay attention to the filter types.

`Capture Filter:` Refers to filtering of captured traffic.

Capture Filter uses the Berkeley Packet Filter (BPF) syntax. BPF typically has a simpler and more limited syntax.


#### Below are some examples of capture filters:

- `Filter by IP Address` : host 192.168.1.1

- `Filter by Port Number` : port 80

- `Filter by Protocol` : tcp

- `Combined Filters` : src host 192.168.1.1 and dst port 80

`Display Filter:` It is the filtering of the display of packets in the captured traffic.

Display filtering uses Wireshark's advanced and much richer syntax. Much more complex filtering and searching operations can be performed using this syntax.

`Below are some examples of display filters` :

- `Filter by IP Address:` ip.addr == 192.168.1.1

- `Filter by Port Number:` tcp.port == 80

- `Filter by Protocol:` tcp

- `Combined Filters:` ip.src == 192.168.1.1 && tcp.dstport == 80


![](images/module-517-006.png)


Captured packets begin to flow on the screen after the capture process starts.


![](images/module-517-005.png)


You can stop capturing by clicking the red Stop Capturing Packets button at the top left of the screen and save the captured traffic with the Save this Capture File button.


![](images/module-517-004.png)


If you wish, you can change the settings related to the pcap file(s) (extension of the file where the network traffic is saved) that you will save from the Capture -> Options screen. Certain settings are required for large traffic captures. Capturing a large amount of traffic for a few hours will create large pcap files. Analyzing and transporting these files can also be a problem. To avoid this, you can change the settings for the files to be captured before starting the capture process.

You can select packet count-based, kilobyte-based, or time-based options to ensure that the pcap files are captured in chunks.


![](images/module-517-003.png)


The following are some of the basic Wireshark display filters that you may need to employ for Network Forensics:


`Filter by IP Address:`

```txt
ip.src == 192.168.1.1
```

`Filter by target IP Address` :

```txt
ip.dst == 192.168.1.1
```

Shows traffic to a specific destination IP address.

`Filter by TCP/UDP Ports` :

```txt
tcp.port == 80 || udp.port == 53
```

Shows TCP port 80 for HTTP traffic and UDP port 53 for DNS queries.

`Filter by protocol` :

```txt
dns
```

Shows all DNS protocol traffic.

`Filter by MAC Address` :

```txt
eth.src == 00:11:22:33:44:55
```

Shows traffic from a specific source MAC address.

`Filter by Protocol and Port` :

```txt
tcp.port == 443 && http
```

Filters for HTTPS traffic (HTTP protocol over TCP port 443).

`Filter by HTTP “Host” Header` :

```txt
http.host == "www.example.com"
```

Shows HTTP requests made to a specific web server.

`Filter by TCP Connection Establishment` :

```txt
tcp.flags.syn == 1 && tcp.flags.ack == 0
```

Shows connection establishment requests made with TCP SYN packets (without ACK flag).

`Filter by TCP Stream` ::

```txt
tcp.stream eq 5
```

Shows all network packets of specific TCP flow number.

`Filter by Anomalous or Error Packets` :

```txt
tcp.analysis.flags && !tcp.analysis.window_update
```

It shows potential TCP errors or anomalies but excludes window updates.

As you can see, it is quite easy to capture traffic with Wireshark.


#### Capture Network Traffic with TCPDump

TCPdump is a powerful command-line tool for capturing real-time network traffic, often used on Linux systems. It is the tool of choice for system administrators and cybersecurity experts alike. Although it does not have a graphical user interface, it provides a flexible and in-depth network analysis via the command line.

On *nix systems, tcpdump is usually installed by default, but if not, you can easily install it using the package manager. The installation commands for Debian and RHEL systems are as following:


#### For Debian-based systems:

`Command` : apt install tcpdump

`For RHEL-based systems` :

```txt
yum install tcpdump
```

Once you have opened the terminal, you can use the "tcpdump" command to start capturing live traffic flow right away.

```txt
tcpdump
```

![](images/module-517-007.png)


You will usually receive a permission error like the one above. On *nix systems, you need to have root user privileges to be able to capture traffic.

So we should execute it with the following command:

```txt
sudo tcpdump
```

![](images/module-517-008.png)


You need to use the appropriate command line parameters and filters according to the type of traffic you want to capture with tcpdump:

“-i <interface_name>” to capture traffic on a specific network interface. For example:

```txt
tcpdump -i eth0
```

The "-w" parameter allows you to save packets to a file and open it for analysis with a graphical interface tool like Wireshark.

```txt
sudo tcpdump -i ens33 -w testpcap.pcap
```

![](images/module-517-009.png)


You can stop the traffic capture process with the "Ctrl+C" hotkeys.

Some basic tcpdump filters that may be required for network forensics are as follows:


#### Filter by source IP address:

```txt
tcpdump -i eth0 src 192.168.1.1
```

Captures all network packets with source IP address “192.168.1.1”.


#### Filter by Destination IP Address:

```txt
tcpdump -i eth0 dst 192.168.1.1
```

Captures all network packets with destination IP address "192.168.1.1"


#### Filter packets using a specific port:

```txt
tcpdump -i eth0 port 80
```

Captures all network traffic on port 80.


#### Filter incoming and outgoing traffic between two IP addresses:

```txt
tcpdump -i eth0 src 192.168.1.1 and dst 10.0.0.1
```

Captures network traffic from IP address "192.168.1.1" to IP address "10.0.0.1".


#### Filter by a specific protocol:

```txt
tcpdump -i eth0 'tcp'
```

Captures all network traffic that belongs to the TCP protocol.


#### Filter all traffic on a specific network:

```txt
tcpdump -i eth0 net 192.168.1.0/24
```

Captures all traffic on the 192.168.1.0/24 network.


#### Capture network traffic by MAC address:

```txt
tcpdump -i eth0 ether host 00:1A:2B:3C:4D:5E
```

Captures all network traffic for a given MAC address.


#### Capture all network packets that contain a specific TCP flag:

```shell
tcpdump -i eth0 'tcp[tcpflags] & (tcp-syn) != 0'
```

Captures TCP packets containing the SYN flag, showing connection attempts.


#### Capture DNS queries:

```txt
tcpdump -i eth0 udp port 53
```

Captures DNS queries sent from UDP port 53.


---
## Conclusion

To conclude, choosing the right tools and methods to successfully capture network traffic is the foundation for performing an efficient and effective network forensic analysis. Network traffic capture with both Wireshark and TCPdump provides the ability to respond quickly and develop a deep understanding of security incidents.

As you have noticed, capturing traffic with the “tcpdump” is quite easy. In the next section, we will have a look at network traffic analysis and threat detection.


# Network Traffic Analysis
---

This module explores techniques for understanding the flow of data on the network and using that information to detect potential security breaches and anomalous behavior on the network. Network threat detection is central to network security and cyber defense strategies. It encompasses the methods, tools, and processes needed to quickly detect and effectively respond to threats.

Network Traffic Analysis (NTA) is the process of collecting, examining, and analyzing the data flowing through the network. This process plays a critical role in detecting security breaches, network attacks, and anomalous behavior.

While NTA has its foundation, it does not have an established standard in network forensics. Therefore, after checking the important points (from a network forensics point of view), it is very important to interpret the information correctly. In the following modules, you can learn more about the basics: "Network Protocol Analysis, Network Packet Analysis.

- [Network Log Analysis](https://app.letsdefend.io/training/sections/network-log-analysis )

- [Network Packet Analysis](https://app.letsdefend.io/training/sections/network-packet-analysis)

To summarize, it should be well understood why such an analysis is needed, and the analysis should be directed accordingly.


#### Examples of activities that can be detected with network traffic analysis include:

`Unauthorized access attempts:` Unauthorized user attempts to access network resources, both successful and unsuccessful, can be detected with network traffic analysis.

`Malware propagation:` Malware typically communicates and steals data through specific ports on the network. Network traffic analysis can detect such suspicious port activity and data exfiltration attempts.

`Internal threats:` If someone within the organization is engaged in data exfiltration or other malicious activity, Network Traffic Analysis can document this activity.

`DoS/DDoS attacks:` During DoS/DDoS attacks, abnormal amounts of network traffic can be detected. By analyzing these traffic spikes, Network Traffic Analysis can determine which resources are being attacked.

`ARP Spoofing:` Address Resolution Protocol (ARP) spoofing can allow attackers to route network traffic between devices on the network. Network Traffic Analysis can detect such attacks by analyzing anomalies in ARP protocol traffic and increases in traffic frequency.


#### An analysis in this regard should consider the following information:

`Filtering:` Filters can be used to exclude irrelevant data from the analysis and identify relevant data. This speeds up the analysis process and reduces storage requirements.

`Protocol analysis:` Detailed protocol-based analysis can be performed on the captured data. For example, protocols such as TCP, UDP, HTTP, and DNS can be analyzed in detail.

`Session analysis:` Information such as session start and end times, session duration, and communication data volume can be analyzed.

`Behavioral analysis:` Normal network traffic behavior patterns are identified and deviations from these norms are considered anomalies. For example, unexpectedly high network traffic at night or unusual protocol usage.

`Post-Incident Review:` After a security incident, network traffic data is analyzed to understand the origin of the incident, the systems affected, and the impact of the incident.

Let’s take a look at some scenarios to help answer questions about how to analyze network traffic, what to look for, and how to interpret it.


---
## Malware Detection

To analyze a PCAP file in Wireshark, follow these steps:

Start up Wireshark and open the PCAP file that you would like to analyze.

Use the "Protocol Hierarchy" and "Conversations" windows in the "Statistics" tab to view network traffic.


![](images/module-517-011.png)


Examining the statistics in the “Protocol Hierarchy” section, we can get the following information:

`Ethernet & Internet Protocol Version 4` indicates that every network packet travels over Ethernet and IPv4, which means that network traffic is carried over a standard local area network.

Looking at `User Datagram Protocol (UDP)` , only 10 packets used UDP protocol, which is a very small fraction of network packets. This indicates that most of the network traffic analyzed was TCP-based. UDP packets may have been used for DNS queries, which means that 10 DNS packets were included in the network traffic.

`Domain Name System (DNS) queries` can be seen in the network traffic. These DNS queries can be to internal or external servers. They can contain important information about malicious activity, for example, if malware is performing DNS resolution for a command and control (C&C) server.

In `Transmission Control Protocol (TCP)` , it can be seen that almost all network traffic uses the TCP protocol, with the overwhelming majority of network traffic transported by this protocol.

If we look at `Virtual Network Computing (VNC)”,` we see that only 4 network packets belong to VNC. This is a protocol that provides remote desktop access and can be an indicator of unauthorized or suspicious remote access attempts on the network.

`Transport Layer Security (TLS)` shows an encrypted network traffic flow with 388 packets. Encrypted network traffic can be used for malware activity or sensitive data transfer.

`Hypertext Transfer Protocol (HTTP)` shows very few network packets belonging to the HTTP protocol. The low flow of HTTP network traffic may indicate that more encrypted network traffic is being used on the network or that there is no unencrypted web traffic in the analyzed network traffic.

Since 803 packets are simply marked as `Data` which means that this content in the network traffic flow is not associated or identified with any specific protocol.

These statistics are useful for assessing suspicious activity, protocol anomalies, and potential security threats within the context of network forensics. In particular, TLS packets and the small number of VNC packets should be examined more closely, as malicious activity often occurs over encrypted channels or unauthorized access attempts can be made over protocols such as VNC.


![](images/module-517-010.png)


When we examine the statistics in the “Conversations” section, we see the following information:

`Address A and Address B columns` show IP addresses on both sides of the communication. For example, the IP address "10.1.23.101" is likely to be a client on the internal network, while the other IP addresses may belong to external services or servers.

`Packets and Bytes` shows the number of packets and bytes sent and received for each conversation. If there is an asymmetric traffic flow between a given pair of addresses (for example, too much data being received and too little being sent), this indicates a data download or potential data leak.

`Rel Start and Duration` shows the start time and total duration of each conversation. Long-duration and high-volume communications can indicate normal workflows or potentially malicious activity, such as file transfers or long sessions.

`Bits/s A -> B and Bits/s B -> A` indicate the data transfer rate (bits per second) for both directions. This data is used to assess network bandwidth usage and symmetry of data flow in both directions.


#### From a network forensics perspective:

The IP address "10.1.23.101" appears to have had numerous communications with various external services/servers, which could indicate possible command and control (C&C) activity, malware download, or other unusual activity.

The large number of network packets sent to and large amount of data transferred to IP addresses "162.125.8.18" and "162.125.8.15", specifically the transfer of 4,661 packets and 6,227k bytes of data to the latter address, may indicate a large file download or data dump.

The highest data transfer rate ("Bits/s A -> B") belongs to the traffic flow towards the IP address "93.184.216.34" (47k Bits/s). This could be a file upload process or data exfiltration activity.

Communication with IP address "140.228.29.110" also shows a significant amount of data exchange and a relatively high data download rate (B -> A: 43k bits/s), which could indicate a suspicious download or post-attack data exchange.

You can create filters based on IP addresses, ports, or protocols that may be associated with malware activity. For example, you can filter for IP addresses that are suspected of communicating with known malicious servers.

```txt
140.223.29.110 or tcp.dstport == 5500 and vnc
```

![](images/module-517-012.png)


Malware often uses specific protocols. Therefore, you should monitor command and control (C&C) server communications over IRC, HTTP, or other protocols.

Look for signatures (e.g., payload characteristics, port and IP addresses used) of known malware. Then use Wireshark's Display Filters feature to filter packets that contain such information.

`Note:` When protocols such as SSL/TLS are used in network traffic, it may not be possible to filter payloads directly with Wireshark. In this case, the traffic must be accessible before it is decrypted.

```txt
frame contains curl
```

![](images/module-517-013.png)


It is common for malware to use DNS queries to communicate with specific C&C servers. You can investigate suspicious DNS traffic by applying the "DNS" filter and looking at the details of the query. Alternatively, you can perform a direct domain query using the “dns.qry.name” filter.

```txt
dns and dns.qry.name == "testmyids.com"
```

![](images/module-517-018.png)


Next, use the Follow TCP Stream or Follow UDP Stream windows to examine the data flow over a specific connection. You will be able to observe the data and possible command sets being sent by the malware.

Once you have selected the packet you want to analyze, you can select "Analyze -> Follow -> TCP Stream or UDP Stream" to view the entire stream and perform the analysis.


![](images/module-517-017.png)


This makes it easier to read the data passing through the network and understand what information is being sent.


![](images/module-517-016.png)


In summary, the malware network traffic artifacts to look for are those mentioned above.


---
## Insider Threat Detection

The analysis steps performed in Wireshark to detect insider threats in a PCAP file are as follows:

Open the PCAP file you want to analyze with Wireshark.

Insider threats usually originate from internal resources. Use internal network communication filters to look for network traffic that may violate corporate policy. To get an overview of the traffic, you can look at the “Protocol Hierarchy Summary” in the “Statistics” tab to see if there is any protocol usage that violates corporate policy.

From a network forensics perspective, these statistics require in-depth analysis, especially DCE/RPC traffic. If this traffic has a pattern outside of expectations or known safe usage, it could indicate a security threat or malware activity on the system. In addition, this high volume of Microsoft Network Logon traffic may warrant further investigation if it is part of normal workflows. Either way, additional steps should be taken to review the processes and users that are generating this traffic, and to assess whether the transmissions over these protocols are legitimate.


![](images/module-517-015.png)


Look for network traffic on non-standard ports or using unexpected protocols. Keep in mind that insider threats often deviate from standard operating procedures.

Analyze network traffic that occurs outside of user work hours and activity on holidays. Insider threats often show activity outside of normal business hours.

Review communications using SMTP, IMAP, or other messaging protocols. Insider threats can use email or messaging to leak data outside the organization.

Look for unexpected connections from internal network addresses to external networks. High-bandwidth connections and connections to suspicious targets outside the organization can be particularly critical.

Examine DNS queries from internal network users. Suspicious or repeated DNS queries can indicate an insider threat.

Look for network traffic from devices or services that are not defined on your network. Examine the source and destination of this traffic in detail. For example, if we know that there are no devices other than "Apple" on the corporate network, we can determine if there is a MAC address that does not belong to "Apple" devices in the dump we receive.

We can see that the MAC address prefix value of Apple devices is "98:CA:33".


![](images/module-517-014.png)


The next thing we do is exclude devices that begin with this prefix in ARP packets. We also exclude the MAC address "ff:ff:ff:ff:ff:ff:ff:ff:ff:ff" to exclude broadcast packets. The rest of the list is a list of devices that belong to devices that are not supposed to be on our network.

Our task is to identify these devices and determine how they entered the corporate LAN.

```txt
(!(eth.src contains 98:CA:33) and arp) && !(eth.dst == ff:ff:ff:ff:ff:ff)
```

![](images/module-517-019.png)


---
## Anomalous Data Transfer Detection

To detect anomalous data transmission on a PCAP file, the following analysis steps must be performed in Wireshark:

Open the PCAP file using Wireshark.

First, review the data to get a general idea of the network traffic. Look at general statistics like total number of packets, IP addresses contacted, protocols used, and traffic distribution. To do so, you can use the "Statistics -> Protocol Hierarchy" section.

Set up a filtering strategy in order to detect anomalies. You can use Wireshark's filtering capabilities to concentrate on specific protocols, IP addresses, or ports. For example, for unexpectedly large file transfers, a filter such as the one below can be used:

```txt
"ip.src == 192.168.0.1 && tcp.len > 1000"
```

![](images/module-517-021.png)


Protocol analysis involves looking at protocol details to identify the use of protocols that would not normally be expected. For example, if a significant amount of traffic is using an old or insecure protocol that is rarely used on the network, it may be considered an anomaly.

To analyze the amount of traffic going to specific destinations over a period of time, use tabs such as “Conversations” or “Endpoints” from the “Statistics” menu in Wireshark to identify which IP addresses are sending or receiving abnormal amounts of data.

Identify anomalies by comparing them to normal traffic patterns on the network. Sudden traffic spikes, unusual transfer times, or unexpected protocol and port usage can all be signs to investigate.

In addition, Wireshark's graphical tools, especially “IO graphs”, allow you to visually examine trends and patterns in traffic. This can help detect anomalous traffic over time.


![](images/module-517-020.png)


---
## Conclusion

This module covers the techniques, tools, and steps for detecting network threats, which are designed to detect breaches and anomalous network behavior by understanding how data flows across the network. The key to responding quickly and effectively to threats is the critical information gained from these tools and processes.

This requires a systematic approach to identifying potential threats and security breaches within network traffic.


# Signature-based Detection
---

Signature-based detection is the detection of threats using signatures, IP addresses, URLs, or hash values of predefined and known threats such as malware, viruses, and trojans. This method provides fast detection of known threats. However, it cannot detect "0-day" attacks, which are previously unknown threats.

The following are the main types of cyber-attacks that can be detected by Signature Detection:

`Note:` Signature-based detection provides benefits and speed in Network Forensics.

`Network-Based Attacks:` Port scan, SQL Injection, XSS, and other network-based attacks can be detected through specific requests and traffic patterns.

`Malware:` Includes rules that detect malware activity on the network. This category detects malware communication, infections, and updates.

`Ransomware:` Malware that demands ransom by encrypting files, detected by signatures based on specific encryption routines and network communication patterns.

`Phishing:` Attacks that attempt to steal user information through fake websites or malicious emails are detected by specific URL structures or email content signatures.

`Exploit:` This category involves signatures to block direct exploits not covered in specific service categories. For example, attacks against Microsoft Windows can be included in this category.


---
## Signature-based Detection Tools

Below are some popular open-source tools that can be used for ‘Signature-Based Detection’:

`Note:` These tools are generally more suitable to be used on *nix-based systems.

`Snort:` An open-source Network Intrusion Detection System (NIDS) that analyzes network traffic and detects threats using signature-based detection techniques. It offers a flexible rule language, so users can write their own threat detection rules or customize existing rules. In addition, it has a large set of rules provided by the community.

`Suricata` : An open-source NIDS that combines signature-based detection techniques and anomaly detection methodologies. Thanks to its multi-threaded structure, it can work effectively even in high-speed networks.

`Zeek (formerly Bro)` : An advanced network monitoring tool with both signature-based and anomaly-based detection capabilities. Its anomaly-based and signature-based detection capabilities are well-suited for threat-hunting and forensic analysis processes.


---
## Installing Snort

Let's install “Snort” before we get into PCAP analysis.

You can follow the steps below to install Snort on Ubuntu 22.04:

First, you can use the following command to install Snort:

```txt
apt install snort
```

After Snort is installed, use the following command to display Snort version details:

```txt
snort -V
```

![](images/module-517-022.png)


To test that Snort is working properly, run the following command:

```txt
curl testmyids.com
```

With this command, we will check whether Snort can generate an alert.


![](images/module-517-023.png)


Assuming that everything is in order so far, we are now ready to start analyzing the PCAP files with Snort.


---
## Analyzing PCAP Files with Snort

To begin our analysis, the PCAP file must be present on the system running Snort.

First, you need to execute to analyze the PCAP file with the current Snort configuration:

```shell
snort -r <pcap_file> -c <snort_config_file>
```

```txt
snort -r /tmp/2024-01-23-infection-traffic.pcap -c /etc/snort/snort.conf
```

![](images/module-517-024.png)


You can view the result of the analysis in the snort.alert.fast file. If there is an alert generated after PCAP analysis (i.e., if there is traffic that hits Snort signatures in that traffic), you can see that alert in the snort.alert.fast file.

```txt
tail -f /var/log/snort/alert.fast
```

![](images/module-517-025.png)


---
## Example of a PCAP Analysis

Let's start by using Snort to analyze the PCAP we want to examine.

```txt
snort -r /tmp/12/09/example-traffic.pcap -c /etc/snort/snort_forensic.conf
```

![](images/module-517-027.png)


The alerts that may arise after the analysis and their explanations are as follows:

`ATTACK-RESPONSES 403 Forbidden` : Indicates a web server's "403 Forbidden" response to requests for resources it does not allow access to. This alert can indicate malicious or unauthorized access attempts.

`ET CURRENT_EVENTS Possible Java Applet JNLP applet_ssv_validated in Base64` : An alert indicating that Java Network Launch Protocol (JNLP) files are being transferred with Base64 encoding. This type of network traffic is often used as a method to run malicious Java applets.

`ET CURRENT_EVENTS Terse alphanumeric executable downloader high likelihood of being hostile` : An alert indicating a high probability of being a malicious executable downloader file that is short and densely encoded with alphanumeric characters. This type of network traffic can be used to download malicious software.

`ET POLICY Java EXE Download` : An alert indicating the download of an EXE file in the Java environment. This may be an attempt to exploit a security vulnerability.

`ET POLICY Outdated Flash Version M1` : An alert indicating that an outdated version of Flash is being used. Older versions may contain various security vulnerabilities.

`ET POLICY PE EXE or DLL Windows file download HTTP` : Indicates that a Windows PE (Portable Executable) EXE file or DLL file has been downloaded via HTTP. This warns that executable files can be potentially malicious.

`ET POLICY Vulnerable Java Version 1.6.x Detected` : An alert indicating that an older version of Java (1.6.x) with known vulnerabilities is being used. This version may be vulnerable to various security threats.

`ET WEB_CLIENT SUSPICIOUS Java Request With Uncompressed JAR/Class file Accessing Security Manager` : A suspicious Java request with an uncompressed JAR or class file was detected when trying to access the Security Manager.

`ET WEB_CLIENT SUSPICIOUS Java Request With Uncompressed JAR/Class file Importing Protection Domain` : A Java request was detected while importing a protection domain with an uncompressed JAR or class file.

`ET WEB_CLIENT SUSPICIOUS Java Request With Uncompressed JAR/Class Importing Classes used in awt exploits` : An alert indicating the detection of a suspicious Java request with an uncompressed JAR/class file containing classes used in AWT exploits.


![](images/module-517-026.png)


#### Here is some clarification of alert details:


#### Example of an Alert

12/10-05:32:16.929144 [**] [1:2014726:123] ET POLICY Outdated Flash Version M1 [**] [Classification: Potential Corporate Privacy Violation] [Priority: 1] {TCP} 172.16.2.139:49186 -> 23.218.156.83:80


#### Timestamp

`12/10-05:32:16.929144` : Displays the date and time when the alarm was triggered and when the event occurred. In this example, the event occurred on October 12 at 05:32 in 16 seconds and 929144 microseconds.


#### Alert Details

`[1:2014726:123] ET POLICY Outdated Flash Version M1 []` : This part is the alert and is divided into several parts:

- `[1:2014726:123]` : This is the ID of the alert. "1" is usually the generator ID, "2014726" is the SID (signature ID), and "123" is the revision number (the version of the revision for that signature).

- `ET POLICY Outdated Flash Version M1` : This is the description of the alert. It indicates that an "outdated flash version" of a signature belonging to the Emerging Threats (ET) Policy category has been detected. "M1" is likely to be a flag associated with internal policies or a specific metric.


#### Alert Classification and Prioritization

`[Classification: Potential Corporate Privacy Violation]` : This is the classification of the alert that indicates the alert is a potential Corporate Privacy Violation


#### [Priority: 1]:

This shows the priority of the alert. "1" means the highest priority level, indicating that the alert is a high-importance security alert.


#### Protocol and IP Addresses

`{TCP} 172.16.2.139:49186 -> 23.218.156.83:80` : Displays which protocol and addresses are in use for the network traffic.

- `{TCP}: The protocol used to communicate is TCP.`

- `172.16.2.139:49186: This shows the source IP address and port number. The IP address may belong to the local area network (LAN), and 49186 is the source port used by the local machine.`

- `23.218.156.83:80: Destination IP address and port number. Port 80 is the default port for HTTP traffic, and this IP address can belong to a server on the Internet.`


---
## Conclusion

Signature-based Detection is employed to detect various types of threats such as network attacks, malware, ransomware, phishing, and exploits and is of great importance in network forensics processes. Many popular open-source tools such as Snort, Suricata, and Zeek support signature-based detection methods and perform particularly effectively on *nix-based systems.


# NetFlow-Based Network Forensics
---

NetFlow is a protocol developed by Cisco that collects network traffic statistics from network devices such as routers and switches. NetFlow-based network forensics enables deeper analysis of traffic passing through the network, detecting security breaches and tracking anomalous behavior.

NetFlow's purpose is simple: it keeps a record of all flows on a network. Flow can be defined as the sequence of packets sent over specific source and destination IP addresses, protocols, and source and destination ports. NetFlow data includes the start and end times of these flows, the elapsed time, the protocol used, the number of bytes and packets transferred, and the state of the flow.


---
## Analyzing NetFlow Data

Netflow employs a stateful inspection structure to monitor and report on all network traffic that flows through the monitored network interface. Each communication is defined as a flow. Each communication is defined as a flow, which is a sequence of packets that make up the communication between the source and destination.


![](images/module-517-039.png)

( Image Source : https://www.firewall.cx/networking/network-protocols/netflow/netflow-basics-netflow-components-rfc-history.html )


The data collected for the Flow to occur is as follows:

- Source IP Address

- Destination IP Address

- Source Port (Only for UDP and TCP protocols)

- Destination Port (Only for UDP and TCP protocols)

- IP Protocol

- Interface Details

- IP Version Details

Following are some of the issues that can be analyzed through Netflow outputs:

- Detection of abnormal network traffic volume increases

- Detection of data leaks

- Detection of access to private systems

- Detection of new IP addresses in the network

- Detection of systems accessed for the first time

In this module, analysis will be performed on Netflow data produced by Suricata. In the environment where Netflow data is collected, network forensics can be performed with automated Netflow analytics tools or manually.

A sample Netflow Dashboard screen is shown below:


![](images/module-517-038.png)


---
## NetFlow for Network Forensics


#### Anomaly Detection and Traffic Profiling

NetFlow captures all network traffic, collects this information, and uses it to profile a network's normal traffic. Understanding normal traffic patterns makes it easier to detect abnormal and suspicious activity. There are various issues that security professionals can analyze using these profiles:

`Protocol and port anomalies` can uncover potential threats by detecting non-standard protocol or port usage.

The Netflow Statistics graph below shows that at 19:00, the average number of packets exceeded the threshold of 10.


![](images/module-517-037.png)


![](images/module-517-036.png)


`Protocol implies:` When we put a DNS filter in place, there is an increase in DNS packets.


![](images/module-517-035.png)


Determine the source IP address making the most DNS queries.


![](images/module-517-034.png)


So it is clear that most DNS queries come from the system with the IP address "172.16.8.92". From this point on, we should examine the system in detail. This is all the Netflow side can offer us.

`Timing anomalies:` Anomalies such as high traffic volumes observed during periods of normally low traffic can be detected.

Some anomalies were observed in the graphs analyzed at the end of the workday.


![](images/module-517-033.png)


When these anomalies are examined, statistics on the use of the SMTP protocol stand out.


![](images/module-517-032.png)


It is possible that an infected host has been sending spam via the SMTP server, based on the analysis of the source and destination IP addresses that generate SMTP traffic. The system should be moved to the Endpoint Forensics stage for further investigation after this analysis.


![](images/module-517-031.png)


#### Incident Response

In the event of a breach or other security incident, NetFlow data can be used to respond to the incident quickly. The incident response process typically includes:

`Traffic flow analysis` focuses on traffic flows to understand when and where the incident began.

Looking at the image below, we can see that the SSH protocol is being used on port 443. The process causing this traffic should be examined in detail for the endpoint in question.


![](images/module-517-030.png)


`Impact assessment` is the evaluation of the scope of systems and data affected by the incident.

`Attack vector identification` is the process of identifying the source of the attack and the methods used.


#### Behavioral Analysis

NetFlow can also be used to understand the behavior of users and applications on the network. This analysis can identify activity that is inconsistent with normal network usage patterns.


#### Application Usage

`Application traffic analysis` identifies the network traffic-specific ports and protocols used by applications. By monitoring these ports and protocols, NetFlow data can help you determine which application is being used, when, and how often.

`To detect unexpected traffic` , look for traffic that does not match standard application usage patterns, such as high file-sharing usage during off-hours or traffic detected on non-standard ports.

As you can see below, The following applications use FTP, which is prohibited by corporate policy. We should initiate the Endpoint Forensics process to determine the access for a detailed examination of the system.


![](images/module-517-029.png)


To detect `in-app anomalies` , look for deviations from an application's normal data flow patterns, such as large file transfers when it normally uses little data.


#### User Activity

`Activity timestamps:` Analyze hourly, daily, or weekly network traffic patterns using NetFlow timestamps to track user activity.

`Network resource access analysis:` Monitor user access to network resources and determine when and which services a specific user is accessing.

`Anomalous behavior:` Investigate traffic from users at unexpected times or locations, especially access to sensitive or critical resources.


#### Insider threat detection

`Off-hours activity:` Use NetFlow data to identify access to network resources outside of business hours or on holidays. This activity can be a potential sign of an insider threat or data leak.

`Abnormal data flows:` Investigate the possibility of data leaks by monitoring for large data transfers or transfers that violate your organization's data policies.

`Access patterns:` Investigate anomalous access patterns, especially by unauthorized users, to systems where sensitive information is stored.

To identify potential risks in large network data sets, you can use the filtering, sorting, and visualization capabilities of NetFlow analysis tools. In addition, these tools can help identify traffic patterns associated with specific IP addresses or user accounts. Analyzing this information in detail is essential to comprehend how the network behaves and how to respond to security incidents.


---
## Conclusion

In summary, NetFlow-based analysis strengthens the network security posture by providing real-time network traffic monitoring and giving digital forensics experts the detailed information they need to take proactive measures against security threats. The goal is to maintain a network structure that complies with corporate policies and security standards by increasing the traceability of all types of activity on the network.

---

Question 1:

![](images/module-517-028.png)


# TLS/SSL Analysis Techniques
---

TLS/SSL (Transport Layer Security/Secure Sockets Layer) are encryption protocols used for secure communications on the network. In network forensics, analysis of TLS/SSL traffic allows security professionals to examine encrypted data streams and identify potential threats.


---
## Analyzing of TLS/SSL traffic

TLS/SSL traffic analysis can help security professionals examine encrypted network communications and detect potentially malicious activity that occurs in encrypted form. The following techniques and methods can be used:


#### Analyzing Encryption Protocols and Cipher Suites

`Cipher suite information:` Determine which encryption algorithms are being used. The use of weak or non-secure cipher suites can be a sign of poorly configured systems or outdated software.

`SSL/TLS versions:` Check which versions of the SSL/TLS protocol are being used. Older versions (SSLv2, SSLv3, early TLSv1) may have known vulnerabilities.

Wireshark's Protocol section contains SSL/TLS information. The "tls" filter can be used to filter only TLS packets and display the TLS version in the packet details.


![](images/module-517-041.png)


For example, when examining encrypted SSH network traffic, we can see the encryption method in the packet details.

These details help us in the network forensics process. We can determine if there is a possible SSL/TLS vulnerability and if it has been exploited.


![](images/module-517-040.png)


#### Encrypted Traffic Analysis

For network security and network forensics, decrypting HTTPS traffic with Wireshark can be critical. HTTPS uses TLS/SSL protocols to encrypt web traffic. However, it is possible to make this encrypted traffic readable with Wireshark, given the proper keys and configurations. The process of decrypting HTTPS traffic with Wireshark is as follows:

To decrypt HTTPS traffic, the encryption keys used during the TLS connection establishment are required. These keys can usually obtained in two ways:

`1- SSLKEYLOGFILE Environment Variable:` Modern web browsers (Google Chrome, Mozilla Firefox, etc.) can write the encryption keys used to help developers and testers to a file. To take advantage of this feature, you need to set your browser's SSLKEYLOGFILE environment variable to specify a file to write TLS keys. Wireshark will then use this file.

For example, on Linux and MacOS, you can run the following command on the terminal:

```shell
export SSLKEYLOGFILE=~/sslkeylog.log
```

In Windows, you can execute the following command from the command line:

```shell
C:\> set SSLKEYLOGFILE=C:\sslkeylog.log
```

`2- Server key file:` If you have access and the proper privileges, you can directly use the private key file used by the server. However, this method is not recommended for security reasons and should only be used in a test environment.

Open Wireshark. Configure the key file to decrypt encrypted traffic:

From the Edit menu, go to the Preferences tab.

Locate TLS under Protocols.

In "Pre-Master-Secret log filename", enter the path to the file written by SSLKEYLOGFILE.


![](images/module-517-045.png)


First, when testing the above setting in Wireshark, you will see that HTTPS traffic is not decrypted.

For example, you will not be able to read the data in the captured network traffic in clear text when you log in to https://letsdefend.io .


![](images/module-517-044.png)


![](images/module-517-043.png)


After making the necessary settings in Wireshark, if we re-create the same network traffic and analyze it, we can see that the traffic is being read in clear text.


![](images/module-517-042.png)


#### Anomaly Detection in Encrypted Network Traffic

`Anomalous encryption patterns:` Observe unexpected changes in encrypted network traffic patterns. This may indicate malicious activity such as data exfiltration or C2 (command and control) server traffic.

`Amount of encrypted traffic:` Unexpected volumes of encrypted network traffic, especially an increase in encrypted network traffic, may indicate suspicious activity.

`TLS handshake errors:` Frequently failed or unexpected TLS handshakes may indicate disruption or malicious activity.


---
## Conclusion

TLS/SSL are important protocols for secure network communication, and the analysis of these encryption methods is of great importance in the field of network forensics. In particular, poorly configured systems and outdated software can increase security risks by using old or insecure protocols. Using tools such as Wireshark, it is possible to analyze HTTPS traffic by making it readable if the appropriate keys and the correct configuration are used. This is particularly useful for the detection of critical security incidents such as data leakage, network traffic from command and control servers, and other security threats. Such analysis is important for improving network security, responding quickly to security breaches, and continuously monitoring the security of network traffic.


# Network Forensics
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/network-forensics"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


