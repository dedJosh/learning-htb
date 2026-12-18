<!-- htb-academy-module: 411 -->

# Introduction
---

After a few years, the need for faster networks exceeded the capabilities of 10BASE-T. In computing, bandwidth is always important. While 10-Mbps was considered high-speed when 10BASE-T was developed, it wasn't long before users demanded even faster connections, even with switching. In this module, we will explore how Ethernet has improved since the creation of 10BASE-T. We will cover 100-megabit and Gigabit Ethernet standards and conclude with an overview of standards that surpass Gigabit speeds.

The CompTIA Network+ exam requires an understanding of different network topologies and types, as well as an ability to summarize various cables and connectors and choose the right ones for a solution. To meet these goals, you should be able to:

- Explain the different types of 100-megabit Ethernet.

- Explore and describe Ethernet types that go beyond Gigabit speeds.

This section provides an introduction to the topic. The next section of the module will cover `100 Megabit Ethernet`."


# 100 Megabit Ethernet
---

The effort to surpass 10-Mbps Ethernet speeds began in the early 1990s. By that time, 10BASE-T had become the most common networking technology, though other standards like IBM’s Token Ring still held some share of the market. The aim was to create a faster Ethernet standard without changing the Ethernet frames. This way, different Ethernet speeds could still connect, as long as there was something to manage the speed differences and a media converter if the connections were different. This standardization ensures communication and scalability.


---
## 100BASE-T

When the time came to create a new standard to replace 10BASE-T, many network hardware manufacturers proposed different options, each aiming to set the standard for the next generation of Ethernet. This resulted in two twisted-pair Ethernet standards: 100BASE-T4 and 100BASE-TX. 100BASE-T4 used Category 3 (Cat 3) cables, while 100BASE-TX used Category 5 (Cat 5) and Category 5e (Cat 5e) cables. By the late 1990s, 100BASE-TX had become the predominant 100-megabit Ethernet standard, while 100BASE-T4 had fallen out of favor and was largely overlooked. For this reason, we no longer refer to it as 100BASE-TX; we simply call it 100BASE-T.


![](images/module-411-003.jpg)

( Image Source : https://www.ccnaacademy.com/2018/09/ieee-ethernet-standards.html )


- `Speed` : 100 Mbps

- `Signal Type` : Baseband

- `Distance` : 100 meters max between the hub/switch and the node

- `Node Limit` : Up to 1024 nodes per hub/switch

- `Topology` : Star-bus (physical star, logical bus)

- `Cable Type` : Cat 5 or better UTP or STP with RJ-45/8P8C connectors

There are significant challenges when upgrading a 10BASE-T network to 100BASE-T. First, Cat 5 cables or better are required. Additionally, all the 10BASE-T network interface controllers (NICs) must be replaced with 100BASE-T NICs. Lastly, the 10BASE-T hub or switch must be replaced with a 100BASE-T hub or switch.

In the early days of 100BASE-T, this upgrade was expensive, so people looked for cheaper, easier solutions. Multispeed, auto-sensing NICs and hubs/switches made this possible.

When a NIC with this technology connected to a network for the first time, it automatically communicated with the hub or switch to determine the highest speed that both devices could handle. If both supported 100BASE-T, the connection would be 100BASE-T. If the hub or switch only supported 10BASE-T, the NIC would switch to 10BASE-T. This process happened automatically.

This process is called Auto Negotiation.


![](images/module-411-002.png)

( Image Source : https://www.youtube.com/watch?v=kb1nLfaJ3Go )


---
## 100BASE-FX

While most Ethernet networks use unshielded twisted pair (UTP) cables, many also use fiber-based networks. In some cases, fiber is simply the better option. UTP has three main limitations that make it unsuitable for certain organizations. First, the 100-meter distance limit is insufficient for large buildings or campuses. Second, UTP lacks electrical shielding, so it doesn't work well in areas with high electromagnetic interference (EMI) from nearby devices. Third, UTP (and copper cabling in general) is easy to tap into, which makes it insecure for high-security environments.

To address these issues, the IEEE 802.3 standard introduced 100BASE-FX, a 100-megabit Ethernet option that uses fiber-optic cables. 100BASE-FX became popular because it offered the high speed of 100-megabit Ethernet with the reliability of fiber. It looks similar to its earlier version, 10BASE-FL. 100BASE-FX uses multimode fiber-optic cables and SC or ST connectors. It provides faster data speeds than 10BASE-FL with the same long cable runs, allowing up to two kilometers of distance.

- `Speed` : 100 Mbps

- `Signal Type` : Baseband

- `Distance` : Up to 2 kilometers between the hub/switch and the node

- `Node Limit` : Maximum of 1024 nodes per hub/switch

- `Topology` : Star-bus (physical star, logical bus)

- `Cable Type` : Multimode fiber-optic (usually OM1) with ST or SC connectors


---
## Full-Duplex Ethernet

In the early days of Ethernet, you could send and receive data, but not at the same time. This was called half-duplex. Soon after making 100BASE-T a standard, the IEEE fixed this issue. By the late 1990s, most 100BASE-T cards could automatically switch to full-duplex mode, which allows a network interface card (NIC) to send and receive data simultaneously.


![](images/module-411-001.jpg)

( Image Source : https://www.cbtnuggets.com/blog/communication/half-duplex-vs-full-duplex )


Today, all network interface cards (NICs) operate in full-duplex mode. Through an auto-negotiation process, the NIC and the connected switch determine whether to use full- or half-duplex mode. Typically, the NIC handles this negotiation automatically. However, each operating system has a way to manually set the NIC to a specific speed or duplex mode if needed.

This section explored the 100-megabit internet standards, and the next section will continue on to the Gigabit world. The next section of the module will cover `Gigabit Ethernet` ."


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/100-megabit-ethernet"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Gigabit Ethernet
---

By the late 1990s, the growing demands of networking outpaced the capabilities of Fast Ethernet. To address this issue, the IEEE developed Gigabit Ethernet, which is now the most common type of Ethernet found in new network interface cards (NICs).

The IEEE approved two main versions of Gigabit Ethernet. The most widely used version, 1000BASE-T, is specified under the IEEE 802.3ab standard. Another version, 1000BASE-X, is detailed in the IEEE 802.3z standard and includes variants such as 1000BASE-SX and 1000BASE-LX. 1000BASE-T uses four pairs of UTP or STP cabling to achieve gigabit speeds. As with 10BASE-T and 100BASE-T, the maximum cable length for 1000BASE-T is 100 meters. Connections and ports for 1000BASE-T appear identical to those used for 10BASE-T or 100BASE-T networks.

Most office network installations use 1000BASE-T connections. There are many situations in which 1000BASE-T is suitable. Additionally, many offices now incorporate wireless networks alongside wired connections.


---
## 1000BASE-SX

Many networks upgrading to Gigabit Ethernet adhere to the 1000BASE-SX standard. Multimode fiber-optic cabling is used in this standard to connect systems. The length of the cable ranges from 220 to 500 meters, depending on the manufacturer. 1000BASE-SX transmits light using an 850-nanometer wavelength LED. 1000BASE-SX devices closely resemble 100BASE-FX devices. While both standards can use various types of connectors, 1000BASE-SX devices commonly use LC connectors and 100BASE-FX devices often use SC connectors.

The wavelength of a signal, like a laser, is the distance it travels before its shape repeats. Different colors of laser signals have different wavelengths.


---
## 1000BASE-LX

The 1000BASE-LX standard is designed for long-distance Gigabit Ethernet connections. Using lasers and single-mode fiber-optic cables, it can transmit data over distances up to five kilometers. With special repeaters, the standard can reach up to 70 kilometers. This standard is being promoted as the future of Ethernet backbones, and some major carriers are adopting it. You may not come across a 1000BASE-LX device in real life, but you will likely encounter connections that use this technology in the near future. The connectors for 1000BASE-LX resemble those for 1000BASE-SX.


---
## SFF Fiber Connectors

As Gigabit Ethernet became more popular, problems with ST and SC connectors arose. ST connectors are large and require twisting to connect or disconnect, which can damage fragile fiber-optic cables. Their size also makes them difficult to handle, especially in tight spaces.

SC connectors are easier to use because they snap in and out, making them more popular than ST connectors. However, they are still quite large, creating a demand for more compact connectors.

To address these issues, two types of small form factor (SFF) connectors were introduced: The first is the Mechanical Transfer Registered Jack (MT-RJ), which became popular among major companies like Cisco and remains common today. The second type is the LC connector, which is widely used, especially in the United States, and considered by many fiber experts to be the leading fiber connector.


![](images/module-411-004.jpg)

( Image Source : https://www.fiber-optic-solutions.com/ )


While LC and MT-RJ are the most popular SFF fiber connectors, there are many other types as well. A standard beyond ST and SC connectors is lacking in the fiber industry, so various connectors may be used by different manufacturers for their equipment.


---
## Summary


#### 1000BASE-T

- `Type` : Copper

- `Cabling` : Cat 5e or Cat 6 twisted-pair cables

- `Distance` : Up to 100 meters (328 feet)

- `Use Case` : Common in local area networks (LANs), such as office and home networks.

- `Data Rate` : 1 Gbps

- `Wavelength` : N/A (uses electrical signals over copper)


#### 1000BASE-SX

- `Type` : Fiber Optic

- `Cabling` : Multimode fiber

- `Distance` : Up to 550 meters (1,804 feet) with OM2 fiber and up to 220 meters (722 feet) with OM1 fiber.

- `Use Case` : Ideal for short-distance applications within buildings or data centers.

- `Data Rate` : 1 Gbps

- `Wavelength` : 850 nm (nanometers)


#### 1000BASE-LX

- `Type` : Fiber Optic

- `Cabling` : Single-mode fiber (with optional multimode fiber support)

- `Distance` : Up to 5 kilometers (3.1 miles) with single-mode fiber and up to 550 meters (1,804 feet) with multimode fiber.

- `Use Case` : Suitable for long-distance applications, including inter-building connections and longer data center links.

- `Data Rate` : 1 Gbps

- `Wavelength` : 1310 nm (nanometers)

This section has covered Gigabit Ethernet. The next section of the module will cover the `Implementation of Gigabit Ethernet` .”


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/gigabit-ethernet"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Implementation of Gigabit Ethernet
---

There are various types of fiber connectors, such as LC and MT-RJ, which differ in their connection points. Today, the most common connector is the physical contact (PC) connector. This type of connector allows the two fiber pieces to touch when they are inserted. The older flat-surface connectors, which left a small gap between the connection points due to glass imperfections, have been replaced by PC connectors. PC connectors are highly polished and slightly spherical, which helps reduce signal loss at the connection point.

Two newer technologies have emerged and are replacing PC connectors in some applications: UPC and APC. UPC (ultra-physical contact) connectors are polished to a higher standard than PC connectors, which significantly reduces signal loss. Angled physical contact (APC) connectors have an 8-degree angle at the end. Unlike older connection types, this angle reduces signal loss and prevents degradation from multiple insertions.

Nowadays, fiber cables come in a variety of specifications and details, such as contact types, cable types, and other physical dimensions. A typical patch cable, for instance, could be an SC/UPC single-mode fiber cable of a particular length.


![](images/module-411-006.jpg)

( Image Source : https://www.qsfptek.com/qt-news/apc-upc-pc-fiber-connector-types-differences-and-selection.html )


Ethernet frames remain consistent across different types of Ethernet, enabling network hardware manufacturers to produce devices that support multiple types of Ethernet from the start.

Dedicated media converters are also available for connecting different types of Ethernet cabling. These converters are usually simple boxes with a port or connector on each side that are positioned between two segments. They come in various types:

- Single-mode fiber (SMF) to UTP/STP

- Multimode fiber (MMF) to UTP/STP

- Fiber to coaxial

- SMF to MMF

The Gigabit Ethernet community also introduced a modular port standard known as the gigabit interface converter (GBIC). With many Gigabit Ethernet switches and other hardware, it is easy to swap out a transceiver, often called an optic, that supports one type of Gigabit Ethernet for another. For instance, replacing an RJ-45 GBIC with an SC GBIC works seamlessly. In this setup, the switch or device is Gigabit Ethernet, so the physical connection type is not an issue.


![](images/module-411-005.jpg)

( Image Source : https://www.cables-solutions.com/ )


Today, switches and network equipment use a smaller, more compact transceiver called a small form-factor pluggable (SFP). Like GBICs, SFPs are hot-swappable, but they are more compact and support the same networking standards.

A transceiver, also known as an optic, is a removable module that connects a device to a cable. A media converter allows connection between different types of networks, such as copper and optical fiber.


---
## Conclusion

Understanding the different types of fiber connectors and their relationship with signal performance is essential for ensuring network operational efficiency. When choosing fiber cables, you should pay attention to the type of connector, contact, and cable specification.

In the world of Gigabit Ethernet, consistency in Ethernet frames across different types provides flexible configurations. For example, media converters allow different types of Ethernet cabling to connect, and modular port standards, such as Small Form-Factor Pluggable (SFP) and Gigabit Interface Converter (GBIC), offer the easiest adaptability and maintenance of network equipment. SFPs and GBICs allow for easy transceiver swapping, ensuring network devices can adapt to various physical connection types without affecting performance.

The next section will cover `Ethernet Evolutions`.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/implementation-of-gigabit-ethernet"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Ethernet Evolutions
---

Today, most wired networks use Gigabit Ethernet, which is generally sufficient for current needs. However, advancements continue in the quest for higher speeds. This section will delve into the most recent high-speed Ethernet standards: 10 Gigabit, 40 Gigabit, and 100 Gigabit Ethernet.


---
## 10 Gigabit Ethernet

As its name suggests, 10 Gigabit Ethernet (10 GbE) provides speeds of up to 10 gigabits per second. Developers have continually refined Ethernet speeds, particularly for local area networks (LANs) and network backbones.

10 GbE includes several fiber standards and two copper standards. Although 10 GbE is primarily designed for fiber optics, copper-based 10 GbE offers strong performance and cost advantages. Consequently, data centers today often use a combination of fiber and copper connections.


---
## Fiber-Based 10 GbE

The IEEE encountered a few significant challenges when they were developing specifications for 10-Gbps Ethernet. First, they needed to maintain the integrity of Ethernet frames to ensure compatibility with existing networks. Second, they had to determine how to transfer these frames at such high speeds. This was complicated by two factors. On the one hand, they could use the traditional physical layer mechanisms from the Ethernet standard. On the other hand, a widely used 10-Gbps fiber network known as Synchronous Optical Network (SONET) was already in place for wide area network (WAN) transmissions.

To address these challenges, the IEEE created a set of 10 GbE standards. Some standards use traditional local area network (LAN) physical layer mechanisms, while others leverage the existing SONET infrastructure for wide area network (WAN) fiber. The IEEE also recognized the need for different solutions based on networking requirements. For example, some implementations require support for long-distance transfers over single-mode fiber, while others are suitable for shorter distances over multimode fiber. This led to a variety of 10 GbE standards.

These standards are defined by factors such as fiber type, laser wavelength, and physical layer signaling type. Together, these factors determine the maximum signal distance. The IEEE uses specific letter codes to distinguish between the standards. Each standard has a name in the format "10GBASE-xy," where:

- `x` represents the fiber type and wavelength of the laser signal (usually, but not officially).

- `y` indicates the physical layer signaling standard, with “R” for LAN-based and “W” for SONET/WAN-based signaling.

For instance, 10GBASE-Sy uses a short-wavelength signal (850 nm) over multimode fiber with a maximum length of 400 meters. This distance can vary depending on the type of multimode fiber used. For instance, OM1 has a shorter range of 33 meters, while OM4 extends up to 400 meters. 10GBASE-SR is intended for Ethernet LANs, while 10GBASE-SW connects to SONET devices.

10GBASE-Ly uses a long-wavelength (1310 nm) signal over single-mode fiber. The maximum fiber length for this standard is 10 kilometers, though it can vary based on the type of single-mode fiber used.

- 10GBASE-LR is used for Ethernet LANs and is the most popular and cost-effective 10 GbE media type.

- 10GBASE-LW is designed for connecting to SONET equipment.

10GBASE-Ey uses an extra-long-wavelength (1550 nm) signal over single-mode fiber. The maximum fiber length for this standard is up to 40 kilometers, though the exact length can vary depending on the type of single-mode fiber used.

- 10GBASE-ER is used for Ethernet LANs.

- 10GBASE-EW is designed for connecting to SONET equipment.


![](images/module-411-009.png)


---
## Copper-Based 10 Gigabit Ethernet (10GBASE-T)

The 10GBASE-T standard, introduced by IEEE in 2006, is used for running 10 Gigabit Ethernet over twisted-pair copper cabling. Here’s a summary of its key aspects:

- `Cable Type` : Twisted Pair (Unshielded Twisted Pair, UTP)

- `Cat 6` : Supports 10GBASE-T up to 55 meters.

- `Cat 6a` : Supports 10GBASE-T up to 100 meters.

- `Backward Compatibility` : Operates similarly to slower versions of UTP Ethernet (e.g., Cat 5e and Cat 6).

- `Performance` : Provides high-speed data transfer; maximum distance depends on cable category.

10GBASE-T enables high-speed network connections via existing twisted pair infrastructure; however, the achievable distance for optimal performance is significantly impacted by cable category.


---
## Characteristics of Fiber Transceivers

Fiber transceivers are crucial components in fiber-optic networking, enabling data transmission and reception via optical signals. Here are the key characteristics:


#### Standard Duplex Transceivers

- `Description` : Traditionally, fiber networks use two fiber cables—one for sending and one for receiving data.

- `Connector Format` : These transceivers typically have two connectors for standard duplex configurations.

- `Example` : Enhanced Small Form-Factor Pluggable (SFP+), which is commonly used in 10 Gigabit Ethernet (10 GbE).


![](images/module-411-008.jpg)

( Image Source : https://www.amazon.com/D-Link-Transceiver-Single-Mode-10GBASE-LR-DEM-432XT/dp/B00PS1JTDA )


#### Bidirectional (BiDi) Transceivers

- `Description` : Utilizes a single fiber strand for both sending and receiving data by using different wavelengths.

- `Technology` : Employs Wave Division Multiplexing (WDM) to differentiate signals on a single fiber.

- `Wavelengths` : For example, one transceiver could transmit data at 1310 nm and receive data at 1550 nm.

- `Requirement` : A corresponding BiDi transceiver with compatible wavelengths must be used at the other end of the fiber to enable communication.


---
## Backbones

The variety of Ethernet options presents both an opportunity and a challenge in network design. The goal is to provide the fastest possible network response time while managing costs effectively. To achieve this, most network administrators opt for a multi-speed Ethernet network.

In a multi-speed network, high-speed switches form the backbone network, handling most of the data traffic. Typically, no computers—except perhaps servers—connect directly to this backbone. Instead, each floor of a building has its own switch that connects to all the nodes on that floor. These floor switches then have separate high-speed connections to a central switch located in the office's computer room. This setup ensures efficient data handling and maintains high performance across the network.


![](images/module-411-007.png)

( Image Source : https://study.com/academy/section/backbone-networks-types-uses.html )


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/ethernet-evolutions"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Ethernet Improvements
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/ethernet-improvements"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


