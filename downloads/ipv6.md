<!-- htb-academy-module: 442 -->

# Introduction
---

Internet developers anticipated the need for a large number of IP addresses and aimed to create a lasting network protocol. In the 1970s, they developed IPv4, which offered about 4 billion IP addresses with its 32-bit address space. However, due to classified addressing and the Internet's rapid growth, the address space quickly became insufficient. In the late 1980s, concerns arose about running out of IP addresses. In response, the Internet Engineering Task Force (IETF) developed IPv6 in 1995. IPv6 expanded the address space to 128 bits, providing a virtually unlimited number of addresses (340 undecillion).

Since 2017, IPv6 adoption has accelerated, particularly among ISPs, mobile networks, and the IoT. Many companies are migrating to IPv6 due to its readiness and cost-effectiveness; it is gradually replacing IPv4. In this module, we will review IPv6.

This section briefly introduces the topic. The next section will cover `IPv6 Basics`.


# IPv6 Basics
---

Although IPv6 and IPv4 both have the primary function of enabling communication between computers on IP networks, they differ significantly in implementation. The addresses themselves differ in structure and appearance. IPv6 consistently uses link-local addressing for local network communication. In contrast, IPv4’s equivalent, Automatic Private IP Addressing (APIPA), represented by the range 169.254.0.0/16, typically indicates a configuration issue.

Subnetting in IPv6 also has its own unique approach. Furthermore, understanding multicast addressing, global addresses, and neighbor discovery is essential. Let’s delve into these topics.


---
## IPv6 Addresses

You are likely familiar with the dotted decimal notation of IPv4 addresses, consisting of four numbers separated by periods, such as 10.11.12.13. In contrast, IPv6 expands the address size from 32 bits to 128 bits, necessitating a new notation format.

Initially, these addresses may seem unfamiliar. Rather than simply quadrupling the length of each address, the designers of IPv6 developed several methods to maintain a manageable human-readable format.


![](images/module-442-003.png)

( Image Source : https://www.cloudns.net/blog/what-is-an-ipv6-address/ )


In the exam, some questions like the following are to be expected:


#### 1. Which of the following is a valid IPv6 address?

A. 2001:bead:beef::1

B. 2001:30f5::3d62::04ffe

C. 192.168.1.4:ff45:129g:48fd:1

D. 2001.0470.b33e.23f4.27de.d34a.aed2.1827

Option A is a valid IPv6 address. It uses the correct format with hexadecimal characters, as well as a valid use of the double colon (::) to represent consecutive zeros. Option B is incorrect because an IPv6 address cannot have two sets of double colons. Option C combines an IPv4 address format with an invalid IPv6 structure. Option D incorrectly includes a period(.), which is not used in IPv6 addresses.


---
## IPv6 Address Notation

IPv4 addresses are usually written as four octets, such as “197.169.94.82.” However, IPv6 uses a more complex format that replaces octets. It has the following structure:

- `IPv6 Example` : 2001:0db8:0000:0000:0800:200c:00cf:1234

In IPv6, colons replace the periods used in IPv4. Each 16-bit segment, referred to as a quartet or hextet, is represented as a hexadecimal number ranging from “0000” to “ffff”.

An IPv6 address is generally divided into two sections, each 64 bits long. The first section is the network prefix, which is used for routing. The second section is the interface ID, which identifies the user. The network prefix is further divided into a routing prefix and a subnet ID.


![](images/module-442-002.jpg)

( Image Source : https://www.wallarm.com/what/what-is-an-ipv6-gateway )


A complete IPv6 address consists of eight groups of four hexadecimal characters. If long IP addresses are a concern, shorthand notation is included in IPv6 for easier usage.

You can shorten an address by omitting the leading zeroes from any group. For example, "00cf" becomes "cf", "0db8" becomes "db8", and "0000" becomes "0". Using this shortcut, we can rewrite the IPv6 address as follows:

- 2001:db8:0:0:800:200c:cf:1234

Additionally, if an IPv6 address contains consecutive groups of zeroes, they can be represented by a double colon (::). For example, the address "2001:db8:0:0:800:200c:cf:1234" can be shortened to:

- 2001:db8::800:200c:cf:1234

While double colons are convenient, they must be used carefully. Consider the address: “fe80:0000:0000:0000:00cf:0000:ba98:1234” This can be abbreviated to:

- fe80::cf:0:ba98:1234

Note that you cannot use more than one double colon in a single address to represent multiple sets of zeroes; only one "::" is permitted. This restriction is in place to avoid ambiguity. If multiple "::" were allowed, it would be impossible to determine the number of zero groups.

IPv6 uses the "/x" prefix-length notation to indicate the number of bits in the network ID, similar to Classless Inter-Domain Routing (CIDR) in IPv4. An example of a typical IPv6 host address with a prefix length is:

- fe80::cf:0:ba98:1234/64

The /64 indicates that the network prefix is 64 bits long. In this case, the address begins with "fe80", followed by a series of zeroed hexadecimal digits: "0000". With the /64 prefix, the structure becomes clear:

- fe80:0000:0000:0000

Lastly, here’s a notable IPv6 address that utilizes the double colon notation: the IPv6 loopback address:

- ::1

Without the shorthand notation, this address would appear as:

- 0000:0000:0000:0000:0000:0000:0000:0001


---
## Link-Local Address

The creators of IPv6 designed it to be both powerful and user-friendly. However, to understand it efficiently, it's important to forget everything you've learned about IPv4 addressing. A key point to understand is that a host does not have a single IP address unless it's part of a network that isn't connected to a router. When a computer running IPv6 boots up for the first time, it automatically assigns itself a link-local address. This address is the IPv6 equivalent of an APIPA/zeroconf address in IPv4.


![](images/module-442-001.gif)

( Image Source : https://www.networxsecurity.org/members-area/glossary/l/link-local-address.html )


The first 64 bits of a link-local address are always set to fe80::/10, followed by 54 zero bits. This means that every link-local address will invariably start with “fe80:0000:0000:0000”.

According to the Request for Comments (RFC) defining link-local addressing (RFC 4291), only the "fe80::/10" prefix signifies the link-local address; however, the subsequent 54 bits must remain zero. Therefore, in practice, a link-local address starts with "fe80::/64".

The second 64 bits of a link-local address, known as the interface ID, can be generated in one of two ways. Most consumer-oriented operating systems generate a random 64-bit number. In contrast, older operating systems and devices where privacy is less of a concern may use the device's MAC address to generate a 64-bit number known as an Extended Unique Identifier (EUI-64).

A link-local address is sufficient for local networking needs as long as an Internet connection is not required. Traditional static and DHCP addressing concepts become less relevant in IPv6 unless you have dedicated servers, where static IP addresses are still common, even in IPv6.

Note that link-local addressing appears on the CompTIA Network+ exam objectives as a single, non-hyphenated term: "link local". When comparing IPv4 to IPv6, automatically generated addresses in IPv4 indicate a lack of DHCP server connectivity (APIPA/zeroconf), whereas this behavior is standard in IPv6.

As we learned in this section, both IPv4 and IPv6 facilitate communication between devices on IP networks; however, they differ significantly in their address structure and configuration.

In the next section, we will explore global unicast, multicast addresses, and neighbor discovery in IPv6.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/ipv6-basics"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# IPv6 Addressing and Neighbor Discovery
---

## Global Unicast Address

A device's IPv6 link-local address is a type of unicast address that provides a unique identifier specific to that system. However, to connect to the internet, devices need a second unicast address, often called a "global address." Global unicast addresses are fully routable public addresses that facilitate two-way communication between a device and external networks, unless restricted by a firewall.


![](images/module-442-009.jpg)

( Image Source : https://www.ciscopress.com/articles/ )


Similar to how the Internet Assigned Numbers Authority (IANA) manages globally routable IPv4 addresses, it also manages IPv6 prefixes, though it delegates the distribution of these addresses to five Regional Internet Registries (RIRs):

- `American Registry for Internet Numbers (ARIN):` Serves North America and many Caribbean and North Atlantic islands.

- `RIPE Network Coordination Centre (RIPE NCC):` Covers Europe, the Middle East, and Central Asia.

- `Asia-Pacific Network Information Centre (APNIC):` Supports Asia and the Pacific region.

- `Latin American and Caribbean Internet Addresses Registry (LACNIC):` Serves Central and South America, as well as parts of the Caribbean.

- `African Network Information Centre (AFRINIC):` Supports Africa.


---
## Multicast Address

Unlike IPv4, IPv6 does not use broadcast addresses. Instead, it uses multicast addresses, which allow a single computer to send messages to a group of interested systems. IPv6 multicast addresses may initially seem complex because they consist of independent components. This section focuses on commonly used multicast addresses rather than their components, but understanding how they function can be beneficial.

For example, if an IPv6 system sends a multicast message to the address "ff02::3", only routers will process it, and other devices will ignore it. The first "2" indicates that the message is scoped to the local network segment, and the last "2" signifies that the message should reach the group of routers within that scope. "Scope" refers to how broadly or narrowly the message is distributed, and "group" indicates the types of hosts that should respond. An example of a broader scope is "ff08::3", which targets all routers across the entire organization.


![](images/module-442-008.jpg)

( Image Source : https://www.ciscopress.com/articles/ )


Although all computers on the network receive multicast traffic, only computers that are members of specific multicast groups will respond to packets addressed to them. The following table lists some useful IPv6 multicast addresses:


![](images/module-442-007.png)


When looking at the address “ff02::1”, you may wonder how it differs from a broadcast. The distinction lies in the definition of multicast: A computer must be configured to join a specific group to read a particular multicast message. In the case of “ff02::1”, all systems on the network are considered members. Therefore, a packet sent to that address functions similarly to an IPv4 broadcast. Conversely, a packet sent to "ff02::2" only reaches routers on the network. Understanding these addresses is crucial for discussions about the Neighbor Discovery Protocol.


---
## Anycast Address

In addition to unicast and multicast addressing, IPv6 supports anycast addressing. An anycast address is unique in that it is a single IP address shared by multiple hosts. Routers are configured to direct traffic intended for that address to the nearest host, depending on the chosen routing metrics.


![](images/module-442-006.jpg)

( Image Source : https://www.ciscopress.com/articles/ )


Anycast addresses are commonly used in global content delivery networks (CDNs). Servers in various cities worldwide are used by these networks to cache content. This ensures that users can stream their favorite series from a nearby data center instead of one far away. All CDN servers share an Anycast address, which enables routers to direct requests to the closest server, thereby enhancing efficiency and performance. When functioning correctly, the routers between your device and the content provider automatically direct your traffic to a nearby server.


---
## Neighbor Discovery

Similar to IPv4, IPv6 requires a utility protocol to perform essential network functions, such as determining the Layer 2 MAC addresses that correspond to specific Layer 3 IPv6 addresses. In IPv4, this function is handled by the Address Resolution Protocol (ARP), while in IPv6, it is managed by the Neighbor Discovery Protocol (NDP). NDP uses ICMPv6 (the IPv6 version of the Internet Control Message Protocol) for implementation. Not only does NDP perform many of the same functions as ARP, it also offers additional capabilities.

NDP consists of five control message types:

- Neighbor Solicitation

- Neighbor Advertisement

- Router Solicitation

- Router Advertisement

- Redirect

Let’s briefly explore each of these message types.

`Note:` All NDP control messages are encapsulated in a single packet. This leads many technicians to refer to each one as a "packet type."


#### Neighbor Solicitation

The neighbor solicitation message is akin to ARP functionality. Hosts use these messages to request the MAC address of a target system, inform the target of their own MAC address, and verify that a system is still reachable. Neighbor solicitations are also instrumental in helping IPv6 hosts detect duplicate addresses on the local network.

When a host needs to find the MAC address of an unknown system, it sends a neighbor solicitation packet to the solicited-node multicast address, which is formatted as “ff02::1:ffxx:xxxx”. Here, the last six digits of the multicast address match the last six hexadecimal digits of the corresponding unicast address. If a host simply wants to verify the reachability of a neighbor, it sends the message directly via unicast.


![](images/module-442-005.png)

( Image Source : https://www.networkacademy.io/ccna/ipv6/neighbor-discovery-protocol )


#### Neighbor Advertisement

Two actions occur upon receiving a neighbor solicitation. First, the host adds the MAC address of the sending system to its neighbor discovery cache, which is similar to an ARP cache. In doing so, the host indicates that the sending system is reachable. The host also responds with a neighbor advertisement. This response informs the requesting system of the MAC address of the target and confirms that the target is reachable. The advertisement is sent directly to the soliciting system via unicast, which allows the original sender to update its neighbor discovery cache with the recipient’s MAC address.


#### Router Solicitation

Router solicitations are transmitted by nodes on the network to locate available routers. These packets serve a similar purpose as neighbor solicitations but they are specifically designed to discover routers. Router solicitations are always sent to the all-routers multicast address.


#### Router Advertisement

Router advertisements provide essential information about the routers on a local network. Routers periodically announce their presence and also respond with a router advertisement when they receive a router solicitation. Unlike neighbor advertisements, router advertisements are sent to the multicast address for all nodes or, in certain situations, to a unicast address.


![](images/module-442-004.png)

( Image Source : https://www.networkacademy.io/ccna/ipv6/neighbor-discovery-protocol )


An important aspect of router advertisements is that they convey the MAC and link-local addresses of the router, as well as details on how hosts on the network can obtain a global unicast address. Additionally, routers can be configured to include DNS information in router advertisements.


#### Redirect

A redirect packet informs a host that a more optimal router is available for traffic directed to a specific destination. A network segment with only a single router typically does not use redirects. However, when hosts have multiple routers to choose from, redirects become an important consideration.


---
## Conclusion

IPv6 offers new addressing methods, such as global unicast, multicast, and anycast. Each method is designed to optimize communication in a specific way. Global unicast addresses enable devices to connect to external networks. Multicast replaces broadcasts to facilitate efficient group communication. Anycast improves routing by directing traffic to the nearest server. The Neighbor Discovery Protocol (NDP) enhances IPv6 functionality by handling tasks such as address resolution and router discovery.

In the next section, we will continue with key IPv6 concepts.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/ipv6-addressing-and-neighbor-discovery"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Key IPv6 Concepts
---

As the demand for more efficient network communication grows, IPv6 is expected to replace the older IPv4 standard. IPv6 offers numerous improvements, such as a much larger address space and built-in security features. Anyone involved in networking must grasp how IPv6 operates and why it is poised to become the future of internet communication.

In this section, we'll explore key IPv6 concepts, including stateless address autoconfiguration (SLAAC), DHCPv6, aggregation, and transitioning mechanisms from IPv4.


---
## Stateless Address Autoconfiguration (SLAAC)

One of the major features that sets IPv6 apart is Stateless Address Autoconfiguration (SLAAC). SLAAC is designed to automate IP address management, reducing the need for manual configuration required in IPv4. With SLAAC, devices on an IPv6 network can configure their own addresses, eliminating the need for a DHCP server.


![](images/module-442-011.gif)

( Image Source : https://www.networkacademy.io/ccna/ipv6/stateless-address-autoconfiguration-slaac )


The process works in conjunction with Router Advertisements (RAs), which provide essential network information, such as the network prefix. After receiving an RA, the device combines the prefix with its unique identifier to generate a global unicast address. The device then uses the Neighbor Discovery Protocol (NDP) to verify that the address is not already in use by another device.

This system is particularly helpful in modern networks because it allows devices to quickly configure themselves when joining a network. Additionally, to preserve privacy, IPv6 devices often generate temporary global addresses that are frequently changed while still maintaining connectivity via older addresses.

In short, SLAAC simplifies and enhances the flexibility of IPv6 address management compared to the manual configuration often required with IPv4.


---
## The Role of DHCPv6

You might be wondering if we still need DHCP if devices can self-configure. The answer is yes, but its role is slightly different in the IPv6 world. There are two types of DHCPv6: stateful and stateless.


![](images/module-442-010.png)

( Image Source : https://www.networkacademy.io/ccna/ipv6/stateful-dhcpv6 )


Stateful DHCPv6 functions similarly to the IPv4 version. In this model, the server assigns and keeps track of full addresses.

In contrast, stateless DHCPv6 lets devices choose their own addresses using SLAAC, but it still provides additional information, such as DNS server addresses.

DHCPv6 plays a critical role in prefix delegation for Internet Service Providers (ISPs). It allows ISPs to hand out a network prefix to customers' routers. Within that network, SLAAC usually takes over.


---
## IPv6 Aggregation

Another critical advancement in IPv6 is the use of aggregation. In the IPv4 world, routers must handle large, fragmented routing tables, which makes managing internet traffic complex and inefficient. Aggregation simplifies this process by ensuring that routers only have to deal with smaller, more manageable routing tables.

With IPv6, addresses are organized hierarchically, enabling multiple routes to be aggregated under a single prefix. This reduces the number of entries in routing tables, resulting in faster, more efficient routing. IPv6 avoids the address fragmentation that plagues IPv4. Its simplified structure also makes scaling the network easier as more devices come online.


---
## IPv6 and DNS

In the case of DNS (Domain Name System) in IPv6, the status quo remains largely unchanged. The main distinction is the utilization of AAAA records to map domain names to IPv6 addresses. These records are four times longer than the traditional A records used for IPv4, reflecting the larger IPv6 address space.

Whether you’re using SLAAC or DHCPv6, it’s important to make sure your router advertisements or DHCP settings include DNS server addresses. This ensures that devices on the network can properly resolve domain names to IPv6 addresses.


---
## Transitioning from IPv4 to IPv6

The transition from IPv4 to IPv6 will not happen overnight. The transition requires networks to support both protocols in a dual-stack configuration, in which devices and routers can handle IPv4 and IPv6 simultaneously. This is a crucial step in the gradual migration to IPv6, since many parts of the Internet still run on IPv4.

Several transition mechanisms help bridge the gap between the two protocols:

- `4to6 tunneling` is a process that allows IPv4 traffic to be encapsulated within IPv6 packets. This method enables devices to communicate over an IPv6-enabled network, even if they are using IPv4.

- `6in4 (IPv6-in-IPv4)` is one of the most widely used tunneling standards. It encapsulates IPv6 traffic within IPv4 packets and is compatible with NAT (network address translation), making it highly effective in today's internet landscape.

- `NAT64` , on the other hand, enables IPv6-only clients to communicate with IPv4 servers. It appends IPv4 addresses to IPv6 packets and translates traffic between the two protocols in real time.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/key-ipv6-concepts"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# IPv6
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/ipv6"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


