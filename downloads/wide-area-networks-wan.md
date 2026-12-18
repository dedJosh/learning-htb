<!-- htb-academy-module: 446 -->

# Introduction
---

In the modern world, communication and data management must be more reliable and efficient than ever before. In this module, we will review key topics relevant to network infrastructure and Internet access technologies.

The module begins with a look at wide area networks (WANs). We will explore what WANs and private WANs are, along with related concepts.

In subsequent sections, the module will examine various Internet access technologies, such as DSL, satellite, and fiber-optic connections, highlighting their unique features and advantages.

The module will conclude with a review of remote access methodologies, covering RDP and VPN connections, as well as common WAN troubleshooting scenarios.

Regardless of whether one is preparing for an examination or not, it is always advantageous to be well-versed in WAN.


# Introduction to the WANs
---

A WAN (wide area network) is a type of network that extends over a large geographical area. It connects multiple smaller networks, such as LANs (local area networks), across cities, countries, or even globally. Businesses and organizations typically use WANs to connect remote offices or data centers, enabling communication and data sharing between distant locations.

Key characteristics of WANs include:

- They span large distances, often using public or private telecommunications infrastructure.

- WANs utilize technologies such as Multiprotocol Label Switching (MPLS), Software-Defined WAN (SD-WAN), and leased lines to manage data traffic over long distances.

- They provide connectivity over the Internet or private networks, offering secure access to resources across wide geographic regions.

Innovations like Dense Wavelength Division Multiplexing (DWDM) and Bidirectional Wavelength Division Multiplexing (BWDM) have greatly improved WAN (Wide Area Network) connectivity through advancements in fiber technology. These technologies allow multiple signals to be transmitted over a single fiber, significantly increasing the data-carrying capacity. For instance, DWDM can support up to 150 signals on a single fiber, enabling throughput of up to 7.6 Gbps. These fiber improvements have been instrumental in replacing older SONET/OC-x equipment with faster, more efficient, Ethernet-based solutions, such as 100 and 400 Gigabit Ethernet, which are now used for high-speed optical links across long distances.


---
## Private WANs

Organizations that require secure and dedicated connections between different locations often rely on private WANs. These dedicated connections, also known as leased lines, provide a secure communication channel, isolating network traffic from potential threats on the public Internet. Key technologies supporting private WANs include:

- `Multiprotocol Label Switching (MPLS)` : Improves routing efficiency by adding labels between the Layer 2 and Layer 3 headers of a packet, allowing routers to prioritize and route packets based on these labels instead of using traditional IP routing tables.

- `Software-Defined WAN (SD-WAN)` : Provides cost-effective WAN traffic management over the Internet by utilizing virtualization technologies, offering both secure and flexible traffic handling while ensuring quality of service (QoS).

- `Metro Ethernet` : A more cost-efficient option for establishing a Metropolitan Area Network (MAN). It uses Ethernet over fiber to create secure, private networks within a city​.


![](images/module-446-004.jpg)

( Image Source : https://www.astrill.com/blog/sd-wan-vs-mpls/ )


---
## Multiprotocol Label Switching (MPLS)

MPLS is a WAN technology that involves packet forwarding by adding a label to packets. This label informs MPLS-capable routers on how to efficiently route data. Unlike traditional IP routing, MPLS reduces the need for routers to check large routing tables, thereby improving network performance. The key components of MPLS are:

- `Label Switching Routers (LSR)` : Forward packets based on their MPLS labels.

- `Label Edge Routers (LER)` : Add or remove MPLS labels from packets.

- `Forwarding Equivalence Class (FEC)` : A group of packets that are forwarded in the same way.

MPLS is widely used in enterprise environments where performance, quality of service (QoS), and flexibility are crucial​.


![](images/module-446-003.png)

( Image Source : https://www.cables-solutions.com/ )


---
## Software-Defined Wide Area Network (SD-WAN)

SD-WAN is an evolution of traditional WAN technologies that use software to manage and optimize traffic across wide-area networks. Unlike MPLS, which requires dedicated lines, SD-WAN uses the public Internet to route traffic. Key benefits of SD-WAN include:

- `Cost Efficiency` : Uses lower-cost public Internet connections rather than expensive leased lines.

- `Security` : Maintains security through encryption and secure tunneling.

- `Flexibility` : Virtualization enables seamless traffic routing across multiple locations without requiring dedicated circuits.


![](images/module-446-002.jpg)

( Image Source : https://www.fieldengineer.com/blogs/software-defined-wan )


---
## Digital Subscriber Line (DSL)

DSL (Digital Subscriber Line), which delivers Internet access via traditional telephone lines. The two main types of DSL include:

- `SDSL (Symmetric DSL)` : Offers equal download and upload speeds, often used by businesses where upload bandwidth is crucial. Speeds can range from 192 Kbps to 15 Mbps.

- `ADSL (Asymmetric DSL)` : Prioritizes download speeds over upload speeds, making it ideal for homes and small offices where the most of data consumption occurs downstream. Typical download speeds range from 384 Kbps to 15 Mbps, and upload speeds are slower.


![](images/module-446-001.png)

( Image Source : https://compareyourbusinesscosts.co.uk/what-is-sdsl )


#### DSL Features

One of the primary advantages of DSL is that it utilizes existing telephone lines, eliminating the need for new infrastructure. DSL can coexist with regular phone services if POTS (Plain Old Telephone Service) filters are installed to separate voice and data signals. DSL modems usually connect to a router or switch that distributes the internet connection within a home or business.


#### Installing DSL

A DSL modem must be connected to the telephone line via an RJ-11 connector in order to install DSL. A filter or splitter ensures that voice calls are not affected by data traffic. The DSL modem connects to a router with an Ethernet cable (Cat 5/6), and the router distributes the connection. Early installations required manually configuring the modem and network interface card (NIC), but modern systems automate much of the process, requiring only login credentials for Point-to-Point Protocol over Ethernet (PPPoE) authentication.

This section covered the following topics: an explanation of WAN, the different types of private WANs, and DSL types. Next, we will continue with Internet access methods.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/introduction-to-the-wans"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Internet Access Methods
---

## Broadband Cable

Broadband cable is one of the most common methods of internet access, especially in residential areas. Cable networks were initially designed to deliver television programming but were upgraded to handle internet data through a protocol called DOCSIS (Data Over Cable Service Interface Specification). The latest version, DOCSIS 4.0, enables download speeds ranging from 5 Mbps to 1.2 Gbps and upload speeds ranging from 5 Mbps to 35 Mbps, depending on the provider. The cable modem is the key component of a cable installation. It connects to the Internet through a coaxial cable and distributes the connection to computers and other devices.


![](images/module-446-007.png)

( Image Source : https://www.broadbandsearch.net/blog/guide-to-broadband-internet )


---
## Satellite

Satellite internet is a crucial alternative for areas where other broadband options are unavailable, such as rural regions. It requires a satellite dish for data transmission and reception. Satellite internet can be one-way, with downloads via satellite and uploads via another method, or two-way, with both uploads and downloads via satellite. Although satellite services like HughesNet and Starlink are slower than fiber or cable, they advertise download speeds ranging from 25 Mbps to 1 Gbps. Satellite modems connect to a dish, and no PPP-based authentication is required.


![](images/module-446-006.jpg)

( Image Source : https://www.broadbandwherever.net/what-is-satellite-broadband/how-satellite-internet-works/ )


---
## Fiber

The deployment of FTTH (fiber-to-the-home) and FTTP (fiber-to-the-premises) has revolutionized high-speed internet with fiber-optic technology. Providers such as Verizon Fios and Google Fiber offer speeds of up to 1 Gbps, with some areas reaching 10 Gbps. Fiber is extremely fast and reliable. It uses WDM (wavelength division multiplexing) to transmit data over long distances. The rollout of fiber has been accelerated by PON (passive optical network) architectures, which share a single fiber connection to a neighborhood switch before distributing it to individual users.


![](images/module-446-005.png)

( Image Source : http://www.tarluz.com/ftth/comparison-between-hfc-and-fiber-to-the-home/ )


---
## Cellular WAN

Cellular WAN technology leverages the same networks used by mobile phones to provide Internet access. It is particularly valuable for users who need mobility or live in areas without traditional broadband options. The evolution of cellular standards has brought about significant improvements in speed and reliability:

- `GSM (Global System for Mobile Communications)` and `EDGE (Enhanced Data rates for GSM Evolution)` were early 2G standards that allowed for basic mobile data services with download speeds up to 384 Kbps.

- `CDMA (Code-Division Multiple Access)` was another 2G technology, preferred in North America that offered better performance and scalability than GSM​.


---
## HSPA+ (Evolved High-Speed Packet Access)

HSPA+ was one of the last 3G technologies, offering theoretical download speeds of up to 168 Mbps. While actual speeds rarely exceeded 10 Mbps, HSPA+ was a significant improvement over earlier standards and paved the way for the 4G revolution.


---
## Long-Term Evolution (LTE)

LTE (Long-Term Evolution), marketed as a true 4G technology, offers download speeds of up to 300 Mbps and upload speeds of up to 75 Mbps. Most smartphones, laptops, and other mobile devices support LTE via SIM cards, and LTE networks are widely available worldwide. LTE represents a significant advancement in wireless data transmission, enabling seamless streaming, video conferencing, and high-speed data transfer on the go.


---
## 5G

The latest evolution, 5G, was introduced in 2019. It offers significantly higher speeds and lower latency than 4G LTE. It operates on multiple frequency bands—low, mid, and high—each with different speed and range characteristics. The fastest 5G implementations (high band) can achieve speeds of up to 1 Gbps, making 5G a viable alternative for high-speed internet in densely populated areas.

The internet access methods and types were almost all covered in this section. The next section will cover `Remote Access and Troubleshooting`.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/internet-access-methods"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Remote Access and Troubleshooting WAN
---

Remote access allows users to connect to a network from a remote location as if they were physically present. There are two primary methods of remote access: remote terminals and virtual private networks (VPNs).

- `Remote Terminal` : This is a form of terminal emulation that allows a user to control a remote computer. The most common tool for this is `RDP (Remote Desktop Protocol)` , which enables users to access a remote desktop environment over the network. Other tools, such as `VNC (Virtual Network Computing),` also provide graphical remote terminal services but typically focus more on in-band management​.


![](images/module-446-009.jpg)

( Image Source : https://www.goodfirms.co/remote-desktop-software/blog/about-protocols-for-remote-desktop-software )


---
## Virtual Private Networks (VPNs)

A VPN establishes an encrypted tunnel between a user’s device and the target network, allowing secure remote access. There are several types of VPNs, each optimized for different use cases:

- `PPTP (Point-to-Point Tunneling Protocol)` : One of the earliest VPN protocols, PPTP creates a tunnel over the internet, but it is considered less secure by modern standards. PPTP uses Microsoft’s RRAS server for VPN endpoint management.

- `L2TP (Layer 2 Tunneling Protocol)` : Often paired with IPsec for encryption, L2TP is a more secure alternative to PPTP. It operates at the data link layer and is widely supported on modern operating systems​.

- `SSL (TLS) VPNs` : These VPNs use Transport Layer Security (TLS) to establish secure connections. Unlike PPTP and L2TP, SSL VPNs do not require specialized client software, so they are easy to use with a web browser.

- `DTLS VPNs` : DTLS VPNs are used for applications like video or voice that require low latency, leveraging UDP for faster communication.

- `DMVPN (Dynamic Multipoint VPN)` : This technology allows multiple sites to connect directly, bypassing the need for all traffic to route through a central hub. This is useful for companies with multiple branch offices​.

- `Alternative VPNs` : OpenVPN and IPsec-only VPNs provide additional flexibility and security for different environments. Another VPN alternative is GRE (Generic Routing Encapsulation) combined with IPsec, which is particularly useful for carrying multicast traffic.


![](images/module-446-008.jpg)

( Image Source : https://mse.net.my/https-mse-net-my-solutions/physical-virtual-private-network/ )


---
## WAN Troubleshooting Scenarios

Several common troubleshooting scenarios may arise when dealing with WANs.

For example, when internet connectivity is lost, the issue is usually related to the WAN interface or upstream provider. Troubleshooting involves checking the device's IP address, subnet mask, default gateway, and DNS configuration.


#### Interface Errors

Interface errors refer to problems that occur between a device and a network. These errors can occur on local (LAN) or remote (WAN) interfaces. Check the physical connections and ensure that devices such as modems and routers are functioning properly.


#### Modem Interface

Every type of WAN connection involves a modem or similar device that serves as the customer’s point of entry to the network. Monitoring modem lights and resetting the modem can help resolve common issues​.


#### DNS Issues

DNS problems can occur when an ISP’s DNS server fails or when a device has misconfigured DNS settings. Using a public DNS service, such as Google's (8.8.8.8), can often resolve these issues.


#### Interference

Interference in WAN connections usually occurs at the demarcation point between the customer and the ISP. Electromagnetic interference (EMI) or other environmental factors can affect signal quality. In home environments, installing modems yourself or adding devices like splitters can cause signal degradation.


---
## Conclusion

In summary, remote access allows users to securely connect to their networks from any geographical location. The two major modes of remote access are remote terminals and virtual private networks, each with its own set of benefits and functionalities. RDP and VNC enable effective and efficient remote desktop environments for managing remote systems.

VPNs securely perform this task by creating an encrypted tunnel for data transmission. Some of the many VPN protocols that address various security and performance needs include PPTP, L2TP, SSL, DTLS, and DMVPN.

Additionally, WAN troubleshooting is useful for both exams and real-life situations.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/remote-access-and-troubleshooting-wan"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Wide Area Networks (WAN)
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/wide-area-networks-wan"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


