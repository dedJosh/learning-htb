<!-- htb-academy-module: 285 -->

# Introduction to Detection & OpSec Cyber Range

## What is the Detection & OpSec Cyber Range?

HTB Academy’s `Detection & OpSec Cyber Range` is an advanced extension of the purple modules, designed to support both detection engineering (from initial artifact discovery to rule validation) and operational security assessment following user-driven attack simulations. It provides isolated, fully interactive networks featuring Windows and Linux purple module targets that actively generate logs and telemetry data in response to user-executed attacks.

Unlike the standard purple modules, where users remotely log into each target post-exploitation to conduct forensic analysis, the `Detection & OpSec Cyber Range` centralizes all monitoring and investigation workflows by forwarding data to enterprise-grade SIEM platforms, specifically to `Splunk` and `Wazuh`. In setups using `Wazuh`, alerts are also forwarded to a [TheHive](https://github.com/TheHive-Project/TheHive) instance, enabling users to explore basic incident handling workflows and case management. This allows users to focus entirely on detection, log analysis, and detection engineering tasks without needing direct access to the endpoints.

While the `Detection & OpSec Cyber Range` centralizes monitoring, remotely logging into each target is still fully supported and encouraged for more elaborate detection engineering or in-depth forensic workflows. 

Red team operators can also leverage the `Detection & OpSec Cyber Range` to test TTPs and evaluate custom-built or modified malware payloads in a controlled environment. By observing the resulting alerts, logs, process behavior, and other telemetry data captured by the purple module targets and the SIEM, red teamers can analyze how their activities are detected and use this insight to refine their techniques, improve operational security (OpSec), and reduce detection opportunities in future operations.

Built for both blue and red team professionals, the range's reusable infrastructure and pre-installed tooling provide a safe and dedicated environment for identifying post-attack artifacts, developing and validating detections, and evaluating tradecraft exposure, without the need to set up or manage complex, technically demanding infrastructure.

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">For users who may lack extensive red teaming knowledge, both the Windows and Linux purple module targets come pre-installed with Atomic Red Team, a framework that facilitates the simulation of adversary Techniques, Tactics, and Procedures (TTPs). Atomic Red Team is accessible via an easy-to-use PowerShell module, allowing users to safely execute a wide range of attack techniques that generate meaningful telemetry for analysis, making the range approachable for learners while still valuable for experienced professionals.</p></div> </div>
				 
---

## Detection & OpSec Cyber Range Use Cases

- **`Blue Team Use Cases of Detection & OpSec Cyber Range`**:
	- Blue team professionals can transfer evidence from other compromised machines into the Detection & OpSec Cyber Range for in-depth analysis, leveraging the built-in DFIR tools.
	- They can install vulnerable software of their choosing, simulate attacks on it, and analyze the resulting artifacts, gaining practical insights into threat behaviors and identifying indicators of compromise (IOCs).
	- They can utilize the verbose logs and DFIR toolset within the range to develop and refine detection rules for the identified IOCs.
	- They can use the range to develop and validate threat hunting hypotheses by emulating attack chains and investigating the associated logs and system changes.
	- They can also collect telemetry to reverse-engineer malware behavior in a controlled environment and design incident response playbooks.
 - **`Red Team Use Cases of Detection & OpSec Cyber Range`**:
	- Red team professionals can test custom-built or modified malware payloads to observe logs, process behavior, and other telemetry. This data can then be used to refine techniques and minimize detection.
- **`Purple Team Use Cases of Detection & OpSec Cyber Range`**:
	- Blue and Red team professionals can collaborate to simulate full attack-and-detection cycles, using the Detection & OpSec Cyber Range as a shared, controlled platform for learning and innovation.


# Detection & OpSec Cyber Range Prerequisite Knowledge

## Knowledge of Windows and Linux Purple Module Targets

The `Introduction to Academy’s Purple Modules` module is a prerequisite and must be completed before proceeding further with this module, as it provides foundational knowledge essential for progressing through the current content.

Specifically, the prerequisite module offers comprehensive guidance on the following:
* How to connect to the Windows and Linux purple module targets.
* The types of logs, network traffic, and telemetry that are captured.
* The pre-installed DFIR toolset available within the Windows and Linux purple module targets.

This critical information will not be repeated in the current module. Learners are expected to be familiar with these procedures and tools prior to proceeding.

---

## Detection & OpSec Cyber Range (Splunk & NIDS Version) Basics

The `Splunk & NIDS` version of the Detection & OpSec Cyber Range provides a realistic detection engineering, network security monitoring, and operational security assessment environment powered by [Splunk](https://www.splunk.com/), [Zeek](https://zeek.org/), and [Suricata](https://suricata.io/).

The diagram below shows an overview of the Detection & OpSec Cyber Range's components.

![Diagram of a cybersecurity setup: A user simulates attacks on Windows and Linux targets. Traffic is monitored by a Network Intrusion Detection System (NIDS) using Suricata and Zeek. Logs are sent to a Splunk server for analysis, running on port 8000, which creates dashboards and performs detection queries.](images/module-285-017.png)


#### Detection & OpSec Cyber Range Components (Splunk & NIDS Version) 

After spawning the Splunk version of the Detection & OpSec Cyber Range, the following components should be visible:
- `ACADEMY-RANGE3-SPLUNK`: The Splunk server where logs can be viewed and analyzed.
- `ACADEMY-RANGE3-NIDS`: A host running `Zeek` and `Suricata` that monitors the `172.16.200.0/24` network range and forwards logs to Splunk.
- `ACADEMY-RANGE3-WINDOWS` (hostname:`LOGGING-VM`): A Windows purple module target that forwards logs and telemetry from user-driven attack simulations to Splunk.
- `ACADEMY-RANGE3-LINUX` (hostname:`ubuntu`): A Linux purple module target that forwards logs and telemetry from user-driven attack simulations to Splunk.

#### Splunk

`Splunk` is a powerful platform for searching, monitoring, and analyzing machine-generated data in real time. Widely used in cybersecurity and IT operations, Splunk ingests logs and events from various sources, including Windows, Linux, network devices, and applications, and allows users to visualize and correlate data through dashboards, alerts, and custom searches. It supports threat detection, investigation, and compliance use cases.

Splunk’s user-friendly web interface and advanced query language, `SPL` (Search Processing Language), make it suitable for both beginners and experienced analysts.

##### Accessing the Splunk Server

We can access the Splunk server (`ACADEMY-RANGE3-SPLUNK`) via its IP address on port `8000`. No authentication is required.

![Splunk Enterprise dashboard in Firefox, showing admin homepage with bookmarks, search and reporting apps, and URL indicating port 8000.](images/module-285-016.png)

**Note**: There are four available indexes: `main`, `sysmon`, `zeek`, and `suricata`.

`Data Summary` provides an overview of hosts, log sources, and source types.

![Splunk 9.4.1 search interface in Firefox, showing search bar, search history, and data summary options, with URL indicating port 8000.](images/module-285-015.png)

The `Hosts` section lists all hosts forwarding logs to Splunk.

**Reminder:**
- `LOGGING-VM` is the hostname of the `ACADEMY-RANGE3-WINDOWS` target.
- `ubuntu` is the hostname of the `ACADEMY-RANGE3-LINUX` target.

![Splunk Data Summary showing hosts: LOGGING-VM, nids, and ubuntu with event counts and last update times.](images/module-285-014.png)

In the `Sources` section, we can view a list of all available sources to explore.

![Splunk Data Summary showing sources with file paths, event counts, and last update times, including capture_loss and conn logs.](images/module-285-013.png)

Clicking on any source opens its corresponding logs. For example, opening the `Windows Security Event Logs` source would look as follows.

![Splunk search interface showing query for 'WinEventLog:Security' with event results, including time, event code, and computer name.](images/module-285-012.png)

A Splunk management portal is also available on port `7777`, where we can reset all ingested logs and start a new simulation with a clean log state using the `Reset Splunk` button.

![Splunk Management interface in Firefox, showing 'Reset Splunk' button to clean logs and information that Splunk runs on port 8000.](images/module-285-011.png)

Attacks can now be simulated on the Windows purple module target (`ACADEMY-RANGE3-WINDOWS`) or the Linux purple module target (`ACADEMY-RANGE3-LINUX`), with subsequent log and telemetry analysis performed within Splunk.

**Note**: To make extensive changes, you can also access the Splunk server (`ACADEMY-RANGE3-SPLUNK`) via SSH using the credentials below.

|Username | Password |
|-|-|
|root|P3n#31337@LOG|

#### Zeek

`Zeek` is an open-source tool used to monitor and analyze network traffic. It’s primarily designed to give security teams deep insight into what’s happening across their networks, helping identify suspicious behavior, policy violations, or potential threats. However, its utility goes beyond just security; it can also help with debugging network issues and understanding overall traffic patterns. Once Zeek is up and running, it generates detailed log files that capture everything from basic connection data to higher-level application activity like HTTP requests, DNS lookups, and SSL handshakes. These logs serve as a rich source of information for incident response, forensics, and operational monitoring. Zeek also comes with built-in scripting capabilities that allow teams to customize how traffic is analyzed and to automate detection of the unusual activity.

##### Accessing Zeek Logs
Zeek logs can be found and analyzed in Splunk's `zeek` index.

#### Suricata

`Suricata` is an open-source engine for network threat detection, maintained by the Open Information Security Foundation (OISF). It's widely used in intrusion detection (IDS), intrusion prevention (IPS), and broader network security monitoring. Suricata scans network traffic in real time, using a flexible rule-based system to flag potentially harmful behavior. It doesn’t just look at raw packets—it also understands application-level protocols like HTTP, TLS, and DNS, which allows it to inspect traffic in greater depth. Designed for speed and scalability, Suricata can run efficiently on everything from standard hardware to high-performance network appliances. Its strength lies in its accuracy, flexibility, and strong support from the security community.

##### Accessing Suricata Logs
Suricata logs and alerts can be found and analyzed in Splunk's `suricata` index.

**Note**: To make extensive changes to either Zeek or Suricata, you can also access the NIDS server (`ACADEMY-RANGE3-NIDS`) via SSH using the credentials below.

|Username | Password |
|-|-|
|root|P3n#31337@LOG|

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Be reminded that while the Detection & OpSec Cyber Range centralizes monitoring, remotely logging into each target is still fully supported and encouraged for more elaborate attack simulation, detection engineering, and forensic workflows.
 </p>
    </div>
</div>

## Detection & OpSec Cyber Range (Wazuh & TheHive) Basics

The `Wazuh & TheHive` version of the Detection & OpSec Cyber Range provides a realistic detection engineering, operational security assessment, and incident handling environment powered by [Wazuh](https://github.com/wazuh/wazuh) and [TheHive](https://github.com/TheHive-Project/TheHive).

The diagram below shows an overview of the Detection & OpSec Cyber Range components.

![Diagram of a cybersecurity setup: A user simulates attacks on Windows and Linux targets. Wazuh Agents send logs to Wazuh Manager, which integrates with TheHive Server for alerts and case management. Wazuh runs on port 443, TheHive on port 9000.](images/module-285-010.png)

#### Detection & OpSec Cyber Range Components (Wazuh & TheHive Version)

After spawning the Wazuh version of the Detection & OpSec Cyber Range, the following components should be visible:
- `ACADEMY-RANGE2-WAZUH`: The Wazuh server where logs can be viewed and analyzed.
- `ACADEMY-RANGE2-HIVE`: TheHive server where alerts can be viewed and handled.
- `ACADEMY-RANGE2-WINDOWS` (hostname:`Logging-VM`): A Windows purple module target that forwards logs and telemetry from user-driven attack simulations to Wazuh.
- `ACADEMY-RANGE2-LINUX` (hostname:`LINUX-LOGGING`): A Linux purple module target that forwards logs and telemetry from user-driven attack simulations to Wazuh.

#### Wazuh

The `Wazuh` solution consists of an endpoint security agent deployed on monitored systems and a management server that collects and analyzes data gathered by the agents. Additionally, Wazuh employs its own `Wazuh Query Language (WQL)`, a text-based syntax designed for advanced data filtering within the Wazuh dashboard, and data visualization tools that allow users to efficiently query large datasets.

##### Accessing the Wazuh Server

We can access the Wazuh server (`ACADEMY-RANGE2-WAZUH`) via its IP address on port `443` through `HTTPS`, using any of the following credentials.

| Username | Password |
|-|-|
|`admin`|68xHq\*Mt48kDpeZOHhBcrgi?YR7BK+VH|
|`dfir`|P3n#31337@LOG|
|`forensics`|P3n#31337@LOG|
|`htb-analyst`|P3n#31337@LOG|
|`hunters`|P3n#31337@LOG|
|`socteam`|P3n#31337@LOG|

Initially, we'll login using the admin credentials, i.e., username as `admin` and password as `68xHq\*Mt48kDpeZOHhBcrgi?YR7BK+VH`. Upon successful login, we will be directed to the main homepage, as shown below.

![Wazuh dashboard in Firefox showing agent summary with 2 active agents, alert severity levels, and sections for endpoint security and threat intelligence, including configuration assessment, malware detection, threat hunting, and vulnerability detection.](images/module-285-009.png)

By clicking on `Explore` and then selecting `Discover` we can view logs and alerts.

![Wazuh dashboard menu showing options: Home, Explore, and Discover.](images/module-285-008.png)

By choosing the `wazuh-archives-*` index pattern, we can view all logs.

![Wazuh Discover interface showing index patterns with 'wazuh-archives-\*' selected and a graph on the right.](images/module-285-007.png)

**Reminder:**
- `Logging-VM` is the hostname of the `ACADEMY-RANGE2-WINDOWS` target.
- `LINUX-LOGGING` is the hostname of the `ACADEMY-RANGE2-LINUX` target.

We can run queries to filter specific logs. For example, the query below searches for the creation of a new PowerShell `.ps1` file.

![Wazuh Discover interface showing search query for agent 'Logging-VM' with event ID 11 and target filename containing '.ps1'. Graph displays event hits over time, with detailed event data below.](images/module-285-006.png)

A Wazuh management portal is also available on port `7777`, where we can reset all ingested logs and start a new simulation with a clean log state using the `Reset Wazuh` button.

![Wazuh Management interface showing 'Reset Wazuh' button to clear logs and information that Wazuh runs on port 443 HTTPS.](images/module-285-005.png)

**Note**: To make extensive changes, you can also access the Wazuh server (`ACADEMY-RANGE2-WAZUH`) via SSH using the credentials below.

|Username | Password |
|-|-|
|lab_adm|P3n#31337@LOG|

#### TheHive

`TheHive` is an open-source Security Incident Response Platform designed to help SOC analysts, incident responders, and threat hunters manage and investigate security incidents in a structured, collaborative, and efficient manner. It integrates with threat detection systems (e.g., Wazuh, SIEMs) and enables analysts to triage alerts, investigate incidents, track evidence, and automate response actions through a centralized web interface.

TheHive collects alerts from Wazuh, Splunk, MISP, or custom scripts via APIs or webhooks. It also supports case management, allowing analysts to convert alerts into structured cases with tasks, observables, and timelines. Multiple analysts can collaborate on the same case with full audit trails.

#### Accessing TheHive

We can access TheHive server (`ACADEMY-RANGE2-HIVE`) via its IP address on port `9000` using any of the following credentials.

| Username | Password |
|-|-|
|`htb-analyst`|P3n#31337@LOG|
|`socteam@hackthebox.com`|P3n#31337@LOG|

![TheHive login page in Firefox, showing email input, password field, and 'Let me in' button.](images/module-285-004.png)

After logging in, we can manage alerts, reduce noise, and create cases.

![Wazuh alerts interface in Firefox showing a list of alerts with details like status, severity, title, agent name, and IP address. Options for quick filters and case creation are available.](images/module-285-003.png)

In TheHive, analysts can create cases from alerts. A case can link multiple alerts. For example, if there is an ongoing attack, multiple related alerts can be linked to a single case, forming a timeline and preserving the history of the attack in one place.

![TheHive case details for 'Process Injection' with medium severity, tags for ransomware and injection, and linked alerts section.](images/module-285-002.png)

A TheHive management portal is also available on port `7777` for resetting the platform before starting a new attack simulation.

![TheHive Management interface showing 'Reset TheHive' button and information that TheHive runs on HTTP port 9000.](images/module-285-001.png)

Attacks can now be simulated on the Windows purple module target (`ACADEMY-RANGE2-WINDOWS`) or the Linux purple module target (`ACADEMY-RANGE2-LINUX`), with subsequent log and telemetry analysis performed within Wazuh and alert handling within TheHive.

**Note**: To make extensive changes, you can also access the TheHive server (`ACADEMY-RANGE2-HIVE`) via SSH using the credentials below.

|Username | Password |
|-|-|
|lab_adm|Welcome1|

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Please be reminded that while the Detection & OpSec Cyber Range centralizes monitoring, remotely logging into each target is still fully supported and encouraged for more elaborate attack simulation, detection engineering, and forensic workflows.
 </p>
    </div>
</div>

---

## Accessing the Windows and Linux Purple Module Targets

In both versions of the Detection & OpSec Cyber Range, the credentials to access the Windows purple module target and the Linux purple module target are:

|Purple Module Target| Username | Password |
|-|-|-|
|`Windows (ACADEMY-RANGE3-WINDOWS or ACADEMY-RANGE2-WINDOWS) `|Administrator|P3n#31337@LOG|
|`Linux (ACADEMY-RANGE3-LINUX or ACADEMY-RANGE2-LINUX)`|root|P3n#31337@LOG|

The following connection methods can be used for remote management and interaction with the Windows purple module targets (`ACADEMY-RANGE3-WINDOWS` or `ACADEMY-RANGE2-WINDOWS`):
- Remote Desktop Protocol (RDP)
- Secure Shell (SSH)
- Windows Remote Management (WinRM)

For the Linux purple module targets (`ACADEMY-RANGE3-LINUX` or `ACADEMY-RANGE2-LINUX`), SSH can be used for command-line access.

Both Windows and Linux purple module targets can also be accessed via the `Velociraptor` client, which is available on each of them on port `8889` through `HTTPS`, using any of the following credentials.

|Username | Password |
|-|-|
|admin|P3n#31337@LOG|
|dfir|P3n#31337@LOG|
|forensics|P3n#31337@LOG|
|htb-analyst|P3n#31337@LOG|
|hunters|P3n#31337@LOG|
|socteam|P3n#31337@LOG|

---

## Accessing the Detection & OpSec Cyber Range as a Team

As previously mentioned, a deployed instance of the Detection & OpSec Cyber Range can support multiple users simultaneously, making it well-suited for collaborative purple teaming exercises.

The red team can conduct offensive operations by targeting the Windows target and/or the Linux target, while the blue team monitors, inspects, and analyzes logs and artifacts left behind by the attack(s), and leveraging tools such as the integrated SIEM, Velociraptor, or direct access to the compromised systems to perform DFIR activities.

To participate in this exercise: 

- `Spawn a cyber range instance and prepare it to facilitate the objectives of the purple team exercise by logging into the targets, installing vulnerable services/software, introducing misconfigurations, etc.`

- `Ensure that the cyber range instance has sufficient remaining life (extend its lifetime if necessary).`

- `All team members must be connected to the same VPN server to access the environment, with each person logged in using their own HTB account.`
	- Connect to HTB Academy VPN: [https://help.hackthebox.com/en/articles/9297532-connecting-to-academy-vpn](https://help.hackthebox.com/en/articles/9297532-connecting-to-academy-vpn)
	- Connect to HTB Enterprise VPN: [https://help.hackthebox.com/en/articles/5599332-enterprise-lab-access](https://help.hackthebox.com/en/articles/5599332-enterprise-lab-access)

- `Use a secure group chat to exchange essential operational details such as the VPN server where the instance is deployed, IP addresses, hostnames, credentials, and any other relevant information.`

**Now, the purple team exercise can begin!** 

Participants may start simulating attacks and monitoring logs or artifacts left behind in real time to support both detection and operational security analysis.`


# Detecting T1014 on Linux with the Detection & OpSec Cyber Range 

In this section, we will focus on the `Splunk & NIDS`-integrated version of the `Detection & OpSec Cyber Range`. Our objective is to simulate and detect [MITRE ATT&CK technique T1014 – Rootkit](https://attack.mitre.org/techniques/T1014/), which refers to adversaries attempting to hide the presence of malicious activity by modifying kernel or system-level components. These techniques are typically used to obscure malware, maintain persistence, or avoid detection by traditional security controls.

Specifically, we will simulate hiding Linux processes by abusing `/etc/ld.so.preload`. In Linux, the dynamic linker (`ld.so`) is responsible for loading shared libraries needed by a program at runtime. The `/etc/ld.so.preload` file allows administrators to specify additional shared libraries that should be loaded before all others for every dynamically linked executable on the system. This feature is typically used for system-wide library overrides or debugging purposes.

However, this mechanism can be exploited by adversaries. By placing a malicious shared library into `/etc/ld.so.preload`, an adversary ensures that their code is injected into every process that uses dynamic linking without modifying the binaries themselves.

To simulate such behavior, we will utilize Atomic Red Team's `T1014` test. More details on abusing `/etc/ld.so.preload` to hide Linux processes can be found at [https://sysdig.com/blog/hiding-linux-processes-for-fun-and-profit/](https://sysdig.com/blog/hiding-linux-processes-for-fun-and-profit/).

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's scroll to the bottom of this section and spawn the target systems. The majority of the actions and commands covered from this point onward can be replicated directly within the target systems, providing a more hands-on and comprehensive understanding of the topics presented.
</p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">After spawning the targets, please wait at least five minutes before interacting with them to ensure that all infrastructure and monitoring services are fully operational. Additionally, allow up to one minute for the related logs to appear after each attack simulation.		   
</p>
    </div>
</div>

## Step 1: Simulating Technique T1014 Using Atomic Red Team

We begin by targeting the Linux target within the cyber range, identified as `ACADEMY-RANGE3-LINUX` (hostname: `ubuntu`). Using `Atomic Red Team`, we execute the test scenario that simulates the behavior associated with `T1014` (specifically, `T1014-3 dynamic-linker-based rootkit`) as follows.

To run an Atomic test on Linux, we first need to establish an SSH connection to the Linux target (`ACADEMY-RANGE3-LINUX`, hostname: `ubuntu`). Once connected, we can use the `pwsh` command to launch `PowerShell` on the Linux system.

```shell
pwsh
PowerShell 7.5.1
```

Next, we import the `Atomic Red Team` framework (`Invoke-AtomicRedTeam.psd1`) and execute a `T1014`-specific test to simulate adversary behavior. This will generate telemetry and log entries that can be analyzed in `Splunk`.

```powershell
PS /root> Import-Module ~/AtomicRedTeam/invoke-atomicredteam/Invoke-AtomicRedTeam.psd1
PS /root> 
PS /root> Invoke-AtomicTest T1014 -TestNumbers 3                                                   
PathToAtomicsFolder = /root/AtomicRedTeam/atomics

Executing test: T1014-3 dynamic-linker based rootkit (libprocesshider)                                           
/usr/local/lib/libprocesshider.so                                                                                       
process hidden
Exit code: 0                                                                                                            
Done executing test: T1014-3 dynamic-linker based rootkit (libprocesshider)                                             
```

**Note**: Before we start analyzing logs, we can use the `-ShowDetails` parameter in the Atomic Red Team framework to identify potential detection points and artifacts associated with the technique. This parameter reveals the exact commands or actions that will be executed on the target system, helping analysts understand what to monitor or investigate.

```powershell
PS /root> Import-Module ~/AtomicRedTeam/invoke-atomicredteam/Invoke-AtomicRedTeam.psd1
PS /root> 
PS /root> Invoke-AtomicTest T1014 -TestNumbers 3 -ShowDetails                   
PathToAtomicsFolder = /root/AtomicRedTeam/atomics

[********BEGIN TEST*******]                                                     
Technique: Rootkit T1014                                                        
Atomic Test Name: dynamic-linker based rootkit (libprocesshider)                
Atomic Test Number: 3                                                           
Atomic Test GUID: 1338bf0c-fd0c-48c0-9e65-329f18e2c0d3                          
Description: Uses libprocesshider to simulate rootkit behavior by hiding a specific process name via ld.so.preload (see also T1574.006).                        
                                                                                
Attack Commands:
Executor: sh                                                                    
ElevationRequired: True                                                         
Command:                                                                        
echo #{library_path} | tee -a /etc/ld.so.preload                                
/usr/local/bin/evil_script.py localhost -c 10 >/dev/null & pgrep -l evil_script.py || echo "process hidden"
Command (with inputs):                                                          
echo /usr/local/lib/libprocesshider.so | tee -a /etc/ld.so.preload              
/usr/local/bin/evil_script.py localhost -c 10 >/dev/null & pgrep -l evil_script.py || echo "process hidden"
                                                                                
Cleanup Commands:
Command:                                                                        
sed -i "\:^#{library_path}:d" /etc/ld.so.preload                                
rm -rf #{library_path} /usr/local/bin/evil_script.py /tmp/atomic                
Command (with inputs):                                                          
sed -i "\:^/usr/local/lib/libprocesshider.so:d" /etc/ld.so.preload              
rm -rf /usr/local/lib/libprocesshider.so /usr/local/bin/evil_script.py /tmp/atomic
                                                                                
Dependencies:
Description: The preload library must exist on disk at specified location (/usr/local/lib/libprocesshider.so)                                                   
Check Prereq Command:                                                           
if [ -f #{library_path} ]; then exit 0; else exit 1; fi;                        
Check Prereq Command (with inputs):                                             
if [ -f /usr/local/lib/libprocesshider.so ]; then exit 0; else exit 1; fi;      
Get Prereq Command:                                                             
mkdir -p /tmp/atomic && cd /tmp/atomic                                          
curl -sLO #{repo}/archive/#{rev}.zip && unzip #{rev}.zip && cd libprocesshider-#{rev}                                                                           
make                                                                            
cp libprocesshider.so #{library_path}
cp /usr/bin/ping /usr/local/bin/evil_script.py                                  
Get Prereq Command (with inputs):                                               
mkdir -p /tmp/atomic && cd /tmp/atomic                                          
curl -sLO https://github.com/gianlucaborello/libprocesshider//archive/25e0587d6bf2137f8792dc83242b6b0e5a72b415.zip && unzip 25e0587d6bf2137f8792dc83242b6b0e5a72b415.zip && cd libprocesshider-25e0587d6bf2137f8792dc83242b6b0e5a72b415
make
cp libprocesshider.so /usr/local/lib/libprocesshider.so
cp /usr/bin/ping /usr/local/bin/evil_script.py
[!!!!!!!!END TEST!!!!!!!]                   
```

## Step 2: Analyzing Logs and Identifying the Technique in Splunk

After successfully executing the `T1014-3 dynamic-linker-based rootkit` simulation on the Linux target, we will pivot to `Splunk`. The Linux target (`ACADEMY-RANGE3-LINUX`, hostname: `ubuntu`) has been configured to forward detailed logs to `Splunk` in near real-time. 

The following is a sample `SPL` query designed to detect signs of `T1014-3 dynamic-linker-based rootkit`.

```spl
index=main host="ubuntu" source="auditd" type=PATH name="/etc/ld.so.preload"
```

![Splunk search interface showing query for index 'main' with host 'ubuntu', source 'auditd', and path '/etc/ld.so.preload'. One event is displayed with details including time and event type.](images/module-285-018.png)

- The Splunk query targets the `Auditd` logs, which capture system-level security events such as file accesses, modifications, and syscalls.
- It specifies the type of audit log entry. In Auditd logs, `type=PATH` entries describe files involved in system calls (e.g., `open`, `write`, `unlink`, etc.).
- It focuses only on entries where the file path in question is `/etc/ld.so.preload`.

While basic, this is a high-signal indicator, as legitimate writes to `/etc/ld.so.preload` are rare.


# Detecting T1485 on Linux with the Detection & OpSec Cyber Range 

In this section, we will focus on the `Splunk & NIDS`-integrated version of the `Detection & OpSec Cyber Range`. Our objective is to simulate and detect [MITRE ATT&CK technique T1485 – Data Destruction](https://attack.mitre.org/techniques/T1485/), which refers to adversaries intentionally destroying data and files on specific systems or across networks to interrupt the availability of systems, services, and network resources.

Specifically, we will simulate how adversaries abuse the `dd` command to overwrite files on a Linux system. This technique is particularly dangerous, as adversaries frequently use `dd` for destructive purposes, such as permanently erasing data or corrupting files to disrupt system availability and critical services. If executed maliciously, this activity can result in irreversible data loss, severely complicating recovery efforts and potentially causing widespread operational downtime.

To simulate such behavior, we will utilize Atomic Red Team's `T1485` test. A guide on the capabilities of the `dd` utility can be found at [https://blog.kubesimplify.com/the-complete-guide-to-the-dd-command-in-linux](https://blog.kubesimplify.com/the-complete-guide-to-the-dd-command-in-linux).

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's scroll to the bottom of this section and spawn the target systems. The majority of the actions and commands covered from this point onward can be replicated directly within the target systems, providing a more hands-on and comprehensive understanding of the topics presented.
</p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">After spawning the targets, please wait at least five minutes before interacting with them to ensure that all infrastructure and monitoring services are fully operational. Additionally, allow up to one minute for the related logs to appear after each attack simulation.		   		   
</p>
    </div>
</div>

#### Step 1: Simulating Technique T1485 Using Atomic Red Team

We begin by targeting the Linux target within the cyber range, identified as `ACADEMY-RANGE3-LINUX` (hostname: `ubuntu`). Using `Atomic Red Team`, we execute the test scenario that simulates the behavior associated with `T1485` (specifically, `T1485-2 FreeBSD/macOS/Linux - Overwrite file with DD`) as follows.

To run an Atomic test on Linux, we first need to establish an SSH connection to the Linux target (`ACADEMY-RANGE3-LINUX`, hostname: `ubuntu`). Once connected, we can use the `pwsh` command to launch `PowerShell` on the Linux system.

```shell
pwsh
PowerShell 7.5.1
```

Next, we import the `Atomic Red Team` framework (`Invoke-AtomicRedTeam.psd1`) and execute a `T1485`-specific test to simulate adversary behavior. This will generate telemetry and log entries that can be analyzed in `Splunk`.

```powershell
PS /root> Import-Module ~/AtomicRedTeam/invoke-atomicredteam/Invoke-AtomicRedTeam.psd1
PS /root> 
PS /root> Invoke-AtomicTest T1485 -TestNumbers 2                                
PathToAtomicsFolder = /root/AtomicRedTeam/atomics

Executing test: T1485-2 FreeBSD/macOS/Linux - Overwrite file with DD            
23293+1 records in                                                              
11926335 bytes (12 MB, 11 MiB) copied, 0.218145 s, 54.7 MB/s
23293+1 records out
Exit code: 0                                                                    
Done executing test: T1485-2 FreeBSD/macOS/Linux - Overwrite file with DD                                                 
```

**Note**: Before we start analyzing logs, we can use the `-ShowDetails` parameter in the Atomic Red Team framework to identify potential detection points and artifacts associated with the technique. This parameter reveals the exact commands or actions that will be executed on the target system, helping analysts understand what to monitor or investigate.

```powershell
PS /root> Import-Module ~/AtomicRedTeam/invoke-atomicredteam/Invoke-AtomicRedTeam.psd1
PS /root> 
PS /root> Invoke-AtomicTest T1485 -TestNumbers 2 -ShowDetails
PathToAtomicsFolder = /root/AtomicRedTeam/atomics

[********BEGIN TEST*******]                                                     
Technique: Data Destruction T1485                                               
Atomic Test Name: FreeBSD/macOS/Linux - Overwrite file with DD                  
Atomic Test Number: 2                                                           
Atomic Test GUID: 38deee99-fd65-4031-bec8-bfa4f9f26146                          
Description: Overwrites and deletes a file using DD. To stop the test, break the command with CTRL/CMD+C.                                                       
                                                                                
Attack Commands:
Executor: sh                                                                    
ElevationRequired: False                                                        
Command:                                                                        
dd of=#{file_to_overwrite} if=#{overwrite_source} count=$(ls -l #{file_to_overwrite} | awk '{print $5}') iflag=count_bytes                                      
Command (with inputs):                                                          
dd of=/var/log/syslog if=/dev/zero count=$(ls -l /var/log/syslog | awk '{print $5}') iflag=count_bytes
[!!!!!!!!END TEST!!!!!!!]          
```

#### Step 2: Analyzing Logs and Identifying the Technique in Splunk

After successfully executing the `T1485-2 FreeBSD/macOS/Linux - Overwrite file with DD` simulation on the Linux target, we will pivot to `Splunk`. The Linux target (`ACADEMY-RANGE3-LINUX`, hostname: `ubuntu`) has been configured to forward detailed logs to `Splunk` in near real-time. 

The following is a sample `SPL` query designed to detect signs of `T1485-2 FreeBSD/macOS/Linux - Overwrite file with DD`.

```spl
index=main host="ubuntu" source="journald://sysmon" EventCode=1 Image="*dd" CommandLine="*of=*"
```

![Splunk search interface showing query for index 'main' with host 'ubuntu', source 'journald://sysmon', EventCode 1, and command line containing 'of=\*'. One event is displayed with detailed XML data including event time and system information.](images/module-285-019.png)

- The Splunk query searches `Sysmon` logs.
- It filters for `EventCode=1`, which corresponds to process creation events in Sysmon.
- It targets processes where the `Image` name contains `dd`, which typically refers to the `dd` utility.
- It further filters for processes whose `CommandLine` includes `of=`, a common flag in `dd` specifying the output file, suggesting that data is being written.

Please note that the `dd` command may be executed by administrators or network operators for legitimate purposes, so ensure the query is extended to eliminate such false positives.


# Detecting T1136.001 on Windows with the Detection & OpSec Cyber Range 

In this section, we will focus on the `Splunk & NIDS`-integrated version of the Detection & OpSec Cyber Range. Our objective is to simulate and detect [MITRE ATT&CK technique T1136.001 - Create Account: Local Account](https://attack.mitre.org/techniques/T1136/001/), which refers to the creation of new local user accounts on a Windows system, often used by adversaries to establish persistence or escalate privileges within a compromised environment.

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's scroll to the bottom of this section and spawn the target systems. The majority of the actions and commands covered from this point onward can be replicated directly within the target systems, providing a more hands-on and comprehensive understanding of the topics presented.
</p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">After spawning the targets, please wait at least five minutes before interacting with them to ensure that all infrastructure and monitoring services are fully operational. Additionally, allow up to one minute for the related logs to appear after each attack simulation.		   		   
</p>
    </div>
</div>

## Step 1: Simulating Technique T1136.001 Using Atomic Red Team

We begin by targeting the Windows target within the cyber range, identified as `ACADEMY-RANGE3-WINDOWS` (hostname: `LOGGING-VM`). Using `Atomic Red Team`, we execute the test scenario that simulates the behavior associated with `T1136.001 - Create Account: Local Account` as follows.

To run an Atomic test on Windows, we first need to establish an SSH connection to the Windows target (`ACADEMY-RANGE3-WINDOWS`, hostname: `LOGGING-VM`). Once connected, we can use the `powershell` command to launch `PowerShell` on the Windows system.

```powershell
Microsoft Windows [Version 10.0.17763.2628]
(c) 2018 Microsoft Corporation. All rights reserved.

administrator@LOGGING-VM C:\Users\Administrator>powershell
Windows PowerShell
Copyright (C) Microsoft Corporation. All rights reserved.

PS C:\Users\Administrator>
```

Next, we import the `Atomic Red Team` framework (`Invoke-AtomicRedTeam.psm1`) and execute a `T1136.001`-specific test to simulate adversary behavior. This will generate telemetry and log entries that can be analyzed in `Splunk`.

```powershell
PS C:\Users\Administrator> Import-Module C:\AtomicRedTeam\invoke-atomicredteam\Invoke-AtomicRedTeam.psm1
PS C:\Users\Administrator> Invoke-AtomicTest T1136.001-8
PathToAtomicsFolder = C:\AtomicRedTeam\atomics

Logger not found:  Default-ExecutionLogger
Start-ExecutionLog not found or loaded from the wrong module
& : The module 'Default-ExecutionLogger' could not be loaded. For more 
information, run 'Import-Module Default-ExecutionLogger'.
At C:\AtomicRedTeam\invoke-atomicredteam\Public\Invoke-AtomicTest.ps1:305       
char:18
+                 &"$_\Start-ExecutionLog" $startTime $ExecutionLogPath ...     
+                  ~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (Default-Executi...rt-ExecutionL  
   og:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CouldNotAutoLoadModule
 
Executing test: T1136.001-8 Create a new Windows admin user
The command completed successfully.
The command completed successfully.
Exit code: 0
& : The module 'Default-ExecutionLogger' could not be loaded. For more 
information, run 'Import-Module Default-ExecutionLogger'.
At C:\AtomicRedTeam\invoke-atomicredteam\Public\Invoke-AtomicTest.ps1:506       
char:34
+                                 &"$_\Write-ExecutionLog" $startTime $ ...     
+                                  ~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (Default-Executi...te-ExecutionL  
   og:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CouldNotAutoLoadModule
 
Done executing test: T1136.001-8 Create a new Windows admin user
& : The module 'Default-ExecutionLogger' could not be loaded. For more 
information, run 'Import-Module Default-ExecutionLogger'.
At C:\AtomicRedTeam\invoke-atomicredteam\Public\Invoke-AtomicTest.ps1:540       
char:18
+                 &"$_\Stop-ExecutionLog" $startTime $ExecutionLogPath  ...     
+                  ~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (Default-Executi...op-ExecutionL  
   og:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CouldNotAutoLoadModule
```

**Note**: Before we start analyzing logs, we can use the `-ShowDetails` parameter in the Atomic Red Team framework to identify potential detection points and artifacts associated with the technique. This parameter reveals the exact commands or actions that will be executed on the target system, helping analysts understand what to monitor or investigate.

```powershell
PS C:\Users\Administrator> Import-Module C:\AtomicRedTeam\invoke-atomicredteam\Invoke-AtomicRedTeam.psm1
PS C:\Users\Administrator> Invoke-AtomicTest T1136.001-8 -ShowDetails
PathToAtomicsFolder = C:\AtomicRedTeam\atomics

Logger not found:  Default-ExecutionLogger
Start-ExecutionLog not found or loaded from the wrong module
& : The module 'Default-ExecutionLogger' could not be loaded. For more 
information, run 'Import-Module Default-ExecutionLogger'.
At C:\AtomicRedTeam\invoke-atomicredteam\Public\Invoke-AtomicTest.ps1:305       
char:18
+                 &"$_\Start-ExecutionLog" $startTime $ExecutionLogPath ...     
+                  ~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (Default-Executi...rt-ExecutionL  
   og:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CouldNotAutoLoadModule
 
[********BEGIN TEST*******]
Technique: Create Account: Local Account T1136.001
Atomic Test Name: Create a new Windows admin user
Atomic Test Number: 8
Atomic Test GUID: fda74566-a604-4581-a4cc-fbbe21d66559
Description: Creates a new admin user in a command prompt.

Attack Commands:
Executor: command_prompt
ElevationRequired: True
Command:
net user /add "#{username}" "#{password}"
net localgroup administrators "#{username}" /add
Command (with inputs):
net user /add "T1136.001_Admin" "T1136_pass"
net localgroup administrators "T1136.001_Admin" /add

Cleanup Commands:
Command:
net user /del "#{username}" >nul 2>&1
Command (with inputs):
net user /del "T1136.001_Admin" >nul 2>&1
[!!!!!!!!END TEST!!!!!!!]


& : The module 'Default-ExecutionLogger' could not be loaded. For more 
information, run 'Import-Module Default-ExecutionLogger'.
At C:\AtomicRedTeam\invoke-atomicredteam\Public\Invoke-AtomicTest.ps1:540       
char:18
+                 &"$_\Stop-ExecutionLog" $startTime $ExecutionLogPath  ...     
+                  ~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (Default-Executi...op-ExecutionL  
   og:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CouldNotAutoLoadModule
```

## Step 2: Analyzing Logs and Identifying the Technique in Splunk

After successfully executing the `T1136.001 - Create Account: Local Account` simulation on the Windows target, we will pivot to `Splunk`. The Windows target (`ACADEMY-RANGE3-WINDOWS`, hostname: `LOGGING-VM`) has been configured to forward detailed logs to `Splunk` in near real-time.

The following is a sample SPL query designed to detect signs of `T1136.001 - Create Account: Local Account`.

```spl
index="main" host="LOGGING-VM" source=WinEventLog:Security EventCode=4720
| stats count by host, Subject_Account_Name, New_Account_Account_Name, New_Account_Domain, Primary_Group_ID, status, _time
```

This query filters only for [4720: A user account was created](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=4720) events and then groups and summarizes the matching events by:
- The machine where the event occurred.
- The user who performed the action (i.e., the account that created the new user).
- The name of the newly created account.
- `New_Account_Domain`, which indicates whether the account is local (typically shows the hostname) or domain-based.
- `Primary_Group_ID`, which shows the group the new user is primarily associated with:
	- 513 → Domain Users
	- 512 → Domain Admins
	- [etc.](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/understand-security-identifiers)
- `status`, that indicates success or failure of the account creation action.
- The timestamp when the event occurred.

![Splunk search interface showing query for index 'main' with host 'LOGGING-VM', source 'WinEventLog:Security', EventCode 4720. One event is displayed with details including host, account names, domain, status, and time.](images/module-285-020.png)


# Detecting Port Scanning on Windows with the Detection & OpSec Cyber Range

In this section, we will focus on the `Splunk & NIDS`-integrated version of the Detection & OpSec Cyber Range. Our objective is to simulate and detect port scanning on a Windows host, which refers to the systematic probing of network ports to identify open services or vulnerabilities. Port scanning is a common reconnaissance technique used by adversaries to map out potential points of entry into a system.

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's scroll to the bottom of this section and spawn the target systems. The majority of the actions and commands covered from this point onward can be replicated directly within the target systems, providing a more hands-on and comprehensive understanding of the topics presented.
</p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">After spawning the targets, please wait at least five minutes before interacting with them to ensure that all infrastructure and monitoring services are fully operational. Additionally, allow up to one minute for the related logs to appear after each attack simulation.		   	   
</p>
    </div>
</div>

## Step 1: Simulating Port Scanning 

We begin by logging into the Linux target within the cyber range, identified as `ACADEMY-RANGE3-LINUX` (hostname: `ubuntu`), via SSH. From there, we will simulate a port scan against the Windows target, identified as `ACADEMY-RANGE3-WINDOWS` (hostname: `LOGGING-VM`), as follows:

**Please note**: We are specifying the internal IP address of the Windows target (`172.16.200.2`) in order to leverage the Network Intrusion Detection System, `Zeek`, which is monitoring the `172.16.200.0/24` network range.

```shell
nc -z -v -w 1 172.16.200.2 22-100
Connection to 172.16.200.2 22 port [tcp/ssh] succeeded!
nc: connect to 172.16.200.2 port 23 (tcp) timed out: Operation now in progress
nc: connect to 172.16.200.2 port 24 (tcp) timed out: Operation now in progress
nc: connect to 172.16.200.2 port 25 (tcp) timed out: Operation now in progress
nc: connect to 172.16.200.2 port 26 (tcp) timed out: Operation now in progress
<SNIP>
nc: connect to 172.16.200.2 port 99 (tcp) timed out: Operation now in progress
nc: connect to 172.16.200.2 port 100 (tcp) timed out: Operation now in progress
```

## Step 2: Analyzing Logs and Identifying the Technique in Splunk

After successfully completing the port scan on the Windows target, we will pivot to Splunk and leverage the ingested `Zeek` logs. We will focus on Zeek’s `conn.log` files, which record metadata about every observed network connection, including details such as source and destination IP addresses, ports, protocols, connection states, and duration. By analyzing these logs, we can identify patterns consistent with port scanning behavior, such as numerous short-lived connections to multiple ports on a single host, and create or refine detection logic accordingly.

The following is a sample SPL query designed to detect signs of port scanning.

```spl
index=zeek source="/opt/zeek/logs/current/conn.log" orig_bytes=0 dest_ip IN (192.168.0.0/16, 172.16.0.0/12, 10.0.0.0/8) 
| bin span=5m _time 
| stats dc(dest_port) as num_dest_port by _time, src_ip, dest_ip 
| where num_dest_port >= 3
```

**More spefically**:
- `orig_bytes=0`: This part of the search filter focuses on network events where the original bytes sent are zero.
- `dest_ip IN (192.168.0.0/16, 172.16.0.0/12, 10.0.0.0/8)`: This restricts the search to network events where the destination IP address is within the private IP address ranges, which are commonly used in internal networks.
- `| bin span=5m _time`: This command bins the events into 5-minute intervals based on the `_time field`, which is the timestamp of each event.
- `| stats dc(dest_port) as num_dest_port by _time, src_ip, dest_ip`: The `stats` command is used to aggregate data. The `dc(dest_port)` function counts the distinct number of destination ports accessed for each combination of `_time`, `src_ip`, and `dest_ip`. The result is stored in a new field called `num_dest_port`.
- `| where num_dest_port >= 3`: This part of the search filters the results to only show those records where the distinct count of destination ports (`num_dest_port`) is `three` or greater. This is based on the assumption that scanning three or more ports within a short time frame is a potential indicator of a port scan.

![Splunk search interface showing query for Zeek logs with conditions on destination IPs and ports. Displays 88 events with statistics on time, source IP, destination IP, and number of destination ports.](images/module-285-021.png)

From the query results, it is apparent that the host with internal IP address `172.16.200.3` (`ACADEMY-RANGE3-LINUX`) scanned more than three ports on the Windows target (`172.16.200.2`) within a short period of time, which is indicative of port scanning behavior.


# Detecting T1053.003 on Linux with the Detection & OpSec Cyber Range 

In this section, we will focus on the `Wazuh` and `TheHive`-integrated version of the `Detection & OpSec Cyber Range`. Our objective is to simulate and detect the [MITRE ATT&CK technique T1053.003 – Scheduled Task/Job: Cron](https://attack.mitre.org/techniques/T1053/003/), which refers to adversaries abusing the `cron` utility to perform task scheduling for the initial or recurring execution of malicious code.

More specifically, the `cron` utility allows users to schedule scripts or programs to run at specified times or intervals. Adversaries exploit this functionality to achieve persistence, execute malicious payloads, or escalate privileges. By adding entries to the `crontab` file, which defines the schedule of cron jobs, adversaries can ensure their code runs automatically without user intervention. These `crontab` files are stored in operating system-specific paths, such as `/var/spool/cron/crontabs/` on Linux systems.

To simulate such behavior, we will utilize Atomic Red Team's `T1053.003` test.

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's scroll to the bottom of this section and spawn the target systems. The majority of the actions and commands covered from this point onward can be replicated directly within the target systems, providing a more hands-on and comprehensive understanding of the topics presented.
</p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">After spawning the targets, please wait at least five minutes before interacting with them to ensure that all infrastructure and monitoring services are fully operational. Additionally, allow up to one minute for the related logs to appear after each attack simulation.		   	   
</p>
    </div>
</div>

## Step 1: Simulating Technique T1053.003 Using Atomic Red Team

We begin by targeting a Linux target within the cyber range, identified as `ACADEMY-RANGE2-LINUX` (hostname: `LINUX-LOGGING`). 

Using `Atomic Red Team`, we execute the test scenario that simulates the behavior associated with `T1053.003` (`T1053.003-3 Cron - Add script to /etc/cron.d folder` in particular) as follows.

To run an Atomic test on Linux, we first need to establish an SSH connection to the Linux target (`ACADEMY-RANGE2-LINUX`, hostname: `LINUX-LOGGING`). Once connected, we can use the `pwsh` command to launch `PowerShell` on the Linux system.

```shell
pwsh
PowerShell 7.5.1
```

Next, we import the `Atomic Red Team` framework (`Invoke-AtomicRedTeam.psd1`) and execute a `T1053.003`-specific test to simulate adversary behavior. This will generate telemetry and log entries that can be analyzed in `Wazuh`.

```powershell
PS /root> Import-Module ~/AtomicRedTeam/invoke-atomicredteam/Invoke-AtomicRedTeam.psd1
PS /root> 
PS /root> Invoke-AtomicTest T1053.003-3            
PathToAtomicsFolder = /root/AtomicRedTeam/atomics

Executing test: T1053.003-3 Cron - Add script to /etc/cron.d folder                                                     
Exit code: 0                                                                                                            
Done executing test: T1053.003-3 Cron - Add script to /etc/cron.d folder
```

**Note**: Before we start analyzing logs, we can use the `-ShowDetails` parameter in the Atomic Red Team framework to identify potential detection points and artifacts associated with the technique. This parameter reveals the exact commands or actions that will be executed on the target system, helping analysts understand what to monitor or investigate.

```powershell
PS /root> Import-Module ~/AtomicRedTeam/invoke-atomicredteam/Invoke-AtomicRedTeam.psd1
PS /root> 
PS /root> Invoke-AtomicTest T1053.003-3 -ShowDetails
PathToAtomicsFolder = /root/AtomicRedTeam/atomics

[********BEGIN TEST*******]                                                     
Technique: Scheduled Task/Job: Cron T1053.003                                   
Atomic Test Name: Cron - Add script to /etc/cron.d folder                       
Atomic Test Number: 3                                                           
Atomic Test GUID: 078e69eb-d9fb-450e-b9d0-2e118217c846                          
Description: This test adds a script to /etc/cron.d folder configured to execute on a schedule.                                                                 
                                                                                
Attack Commands:
Executor: sh                                                                    
ElevationRequired: True                                                         
Command:                                                                        
echo "#{command}" > /etc/cron.d/#{cron_script_name}                             
Command (with inputs):                                                          
echo "echo '*/5     *       *       *       *       root    echo "Hello from Atomic Red Team"' > /tmp/atomic.log" > /etc/cron.d/persistevil
                                                                                
Cleanup Commands:
Command:                                                                        
rm /etc/cron.d/#{cron_script_name} -f                                           
Command (with inputs):                                                          
rm /etc/cron.d/persistevil -f                                                   
[!!!!!!!!END TEST!!!!!!!]
```

## Step 2: Analyzing Logs and Identifying the Technique in Wazuh

After successfully executing the `T1053.003-3 Cron - Add script to /etc/cron.d folder` simulation on the Linux target, we will pivot to `Wazuh`. The Linux target (`ACADEMY-RANGE2-LINUX`, hostname: `LINUX-LOGGING`) has been configured to forward detailed logs to `Wazuh` in near real-time.

The following query targets entries from the `Linux-Sysmon/Operational` channel, specifically events with `eventId: 11`, which correspond to `file creation or file write` events in Sysmon:

```DQL
agent.name:
"LINUX-LOGGING" AND data.system.channel: "Linux-Sysmon/Operational" AND data.system.eventId: 11 AND data.eventdata.targetFilename:*/etc/cron.d/*
```

Additionally, it filters on the `targetFilename` field, searching for file paths that include `/etc/cron.d/`, which indicates that a file has been created in the cron scheduling directory.

The screenshot below displays the name of the malicious file (`persistevil`) that was created in the cron scheduling directory.

![Wazuh Discover interface showing search for agent 'LINUX-LOGGING' and channel 'Linux-Sysmon'. Displays one hit with details on time, source, and expanded document data.](images/module-285-022.png)


# Detecting T1547.001 on Windows with the Detection & OpSec Cyber Range 

In this section, we will focus on the `Wazuh` and `TheHive`-integrated version of the `Detection & OpSec Cyber Range`. Our objective is to simulate and detect the [MITRE ATT&CK technique T1547.001: Registry Run Keys / Startup Folder](https://attack.mitre.org/techniques/T1547/001/), which refers to a technique where adversaries establish persistence by modifying Windows Registry Run keys or placing executables in the Startup folder. These persistence methods ensure that malicious payloads are executed automatically when a user logs in or when the system starts.

To simulate such behavior, we will utilize Atomic Red Team's `T1547.001` test.

##### Registry Run Keys

Windows includes specific registry locations intended to automatically execute designated programs when a user logs in:

- `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
- `HKLM\Software\Microsoft\Windows\CurrentVersion\Run`
- `HKCU\Software\Microsoft\Windows\CurrentVersion\RunOnce`
- `HKLM\Software\Microsoft\Windows\CurrentVersion\RunOnce`


**Note**: The `reg.exe` utility is a Windows command-line tool used to query, add, delete, or modify registry keys and values. Threat actors frequently leverage `reg.exe` to establish persistence, commonly by adding or modifying Run keys that point to a malicious executable, ensuring their code runs each time the system boots or a user logs in.

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's scroll to the bottom of this section and spawn the target systems. The majority of the actions and commands covered from this point onward can be replicated directly within the target systems, providing a more hands-on and comprehensive understanding of the topics presented.
</p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">After spawning the targets, please wait at least five minutes before interacting with them to ensure that all infrastructure and monitoring services are fully operational. Additionally, allow up to one minute for the related logs to appear after each attack simulation.		   		   
</p>
    </div>
</div>

## Step 1: Simulating Technique T1547.001 Using Atomic Red Team

We begin by targeting a Windows target within the cyber range, identified as `ACADEMY-RANGE2-WINDOWS` (hostname: `Logging-VM`). Using `Atomic Red Team`, we execute the test scenario that simulates the behavior associated with `T1547.001` (`T1547.001-1 Reg Key Run` in particular) as follows:

To run an Atomic test on Windows, we first need to establish an SSH connection to the Windows target (`ACADEMY-RANGE2-WINDOWS`, hostname: `Logging-VM`). Once connected, we can use the `powershell` command to launch `PowerShell` on the Windows system.

```powershell
Microsoft Windows [Version 10.0.17763.2628]
(c) 2018 Microsoft Corporation. All rights reserved.

administrator@LOGGING-VM C:\Users\Administrator>powershell
Windows PowerShell
Copyright (C) Microsoft Corporation. All rights reserved.

PS C:\Users\Administrator>
```


Next, we import the `Atomic Red Team` framework (`Invoke-AtomicRedTeam.psm1`) and execute a `T1547.001`-specific test to simulate adversary behavior. This will generate telemetry and log entries that can be analyzed in `Wazuh`.

```powershell
PS C:\Users\Administrator> Import-Module C:\AtomicRedTeam\invoke-atomicredteam\Invoke-AtomicRedTeam.psm1
PS C:\Users\Administrator> Invoke-AtomicTest T1547.001-1
PathToAtomicsFolder = C:\AtomicRedTeam\atomics

Executing test: T1547.001-1 Reg Key Run
The operation completed successfully.
Exit code: 0
Done executing test: T1547.001-1 Reg Key Run
```

**Note**: Before we start analyzing logs, we can use the `-ShowDetails` parameter in the Atomic Red Team framework to identify potential detection points and artifacts associated with the technique. This parameter reveals the exact commands or actions that will be executed on the target system, helping analysts understand what to monitor or investigate.

```powershell
PS C:\Users\Administrator> Import-Module C:\AtomicRedTeam\invoke-atomicredteam\Invoke-AtomicRedTeam.psm1
PS C:\Users\Administrator> Invoke-AtomicTest T1547.001-1 -ShowDetails
PathToAtomicsFolder = C:\AtomicRedTeam\atomics

Logger not found:  Default-ExecutionLogger
Start-ExecutionLog not found or loaded from the wrong module
& : The module 'Default-ExecutionLogger' could not be loaded. For more 
information, run 'Import-Module Default-ExecutionLogger'.
At C:\AtomicRedTeam\invoke-atomicredteam\Public\Invoke-AtomicTest.ps1:305       
char:18
+                 &"$_\Start-ExecutionLog" $startTime $ExecutionLogPath ...     
+                  ~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (Default-Executi...rt-ExecutionL  
   og:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CouldNotAutoLoadModule
 
[********BEGIN TEST*******]
Technique: Boot or Logon Autostart Execution: Registry Run Keys / Startup Folder
 T1547.001
Atomic Test Name: Reg Key Run
Atomic Test Number: 1
Atomic Test GUID: e55be3fd-3521-4610-9d1a-e210e42dcf05
Description: Run Key Persistence
Upon successful execution, cmd.exe will modify the registry by adding \"Atomic R
ed Team\" to the Run key. Output will be via stdout.

Attack Commands:
Executor: command_prompt
ElevationRequired: False
Command:
REG ADD "HKCU\SOFTWARE\Microsoft\Windows\CurrentVersion\Run" /V "Atomic Red Team
" /t REG_SZ /F /D "#{command_to_execute}"
Command (with inputs):
REG ADD "HKCU\SOFTWARE\Microsoft\Windows\CurrentVersion\Run" /V "Atomic Red Team
" /t REG_SZ /F /D "C:\Path\AtomicRedTeam.exe"

Cleanup Commands:
Command:
REG DELETE "HKCU\SOFTWARE\Microsoft\Windows\CurrentVersion\Run" /V "Atomic Red T
eam" /f >nul 2>&1
[!!!!!!!!END TEST!!!!!!!]
```

## Step 2: Analyzing Logs and Identifying the Technique in Wazuh

After successfully executing the `T1547.001-1 Reg Key Run` simulation on the Windows target, we will pivot to `Wazuh`. The Windows target (`ACADEMY-RANGE2-WINDOWS`, hostname: `Logging-VM`) has been configured to forward detailed logs to `Wazuh` in near real-time.

The following is a sample WQL query designed to detect signs of `T1547.001-1 Reg Key Run`.

```DQL
agent.name: "Logging-VM" AND data.win.system.channel: "Microsoft-Windows-Sysmon/Operational" AND data.win.eventdata.image: *reg.exe
```

This query filters the results to include only logs from the Wazuh agent installed on the host named `Logging-VM`. It narrows the results to logs from the `Sysmon` operational event channel, and searches for any `Sysmon` event where the `Image` field contains `reg.exe`.

The results contain multiple hits, but we will focus on `Sysmon Event ID 13`.

![Wazuh Discover interface showing search for agent 'Logging-VM' with Microsoft-Windows-Sysmon data. Displays 21 hits with details on time, source, and event data including original file name and image path.](images/module-285-032.png)

Expanding the entry related to `Event ID 13`, we observe the following details:

|Field|Value|
|-|-|
|agent.name|`Logging-VM`|
|data.win.eventdata.details|`C:\\Path\\AtomicRedTeam.exe`|
|data.win.eventdata.eventType|`SetValue`|
|data.win.eventdata.image|`C:\\Windows\\system32\\reg.exe`|
|data.win.eventdata.targetObject|`HKU\\S-1-5-21-481531802-3248398329-2133938904-500\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\\Atomic Red Team`|
|data.win.eventdata.user|`LOGGING-VM\\Administrator`|
|rule.description|`Registry entry to be executed on next logon was modified using command line application reg.exe`|
|rule.id|`92302`|
|rule.mitre.id|`T1547.001`|

A rule with `rule.id: 92302` is triggered, accompanied by the description: "Registry entry to be executed on next logon was modified using command-line application reg.exe." This indicates that Wazuh successfully detected the simulated activity using its built-in ruleset, which can be reviewed under `Server Management` > `Rules`.

![Wazuh Discover interface showing menu with options like Home, Explore, and Server management. Event data for 'Logging-VM' is displayed, including details like event type and image path.](images/module-285-031.png)

## Step 3: Viewing Alerts in TheHive

Such detections can also be forwarded to the `TheHive` instance included in this Cyber Range environment. To enable this integration, we'll need to edit the Wazuh configuration file, specifically the `custom-w2thive` integration section, accessible via `Server Management` > `Settings` > `Edit configuration`, as follows:

![Wazuh Discover interface showing menu with options like Endpoint security, Threat intelligence, and Server management. Event data for 'Logging-VM' is displayed, including details like event type and image path.](images/module-285-030.png)

![Wazuh Settings interface showing configuration sections: Main configurations, Alerts and output management, Auditing and policy monitoring, and System threats and incident response. Includes options to edit configuration.](images/module-285-029.png)

In the `<integration>` section, we can specify the rule IDs (comma-separated) that we want to forward. These rule IDs should be added within a `<rule_id>...</rule_id>` element.

![Wazuh Manager configuration interface showing editable ossec.conf file with settings for global alerts, email notifications, and integrations. Options to save and restart manager are available.](images/module-285-028.png)

Once the required rule IDs are added, we should click `Save` and then `Restart Manager` to apply the changes.

After that, `the technique must be simulated again` for the detection(s) to be forwarded to `TheHive`.

Once the simulation has been completed a second time, we can log into TheHive and view the forwarded detection as an alert. After logging in, we should click the `Alerts` tab.

![Wazuh alerts interface showing a list of alerts with details like status, severity, title, agent name, and IP address. Options for quick filters and case creation are available.](images/module-285-027.png)

Next, we can add a filter to show alerts with a rule ID of `92302`. To do this, we can click on a rule tag from an existing alert and edit the rule ID accordingly.

Finally, we should click `Apply filters`.

![Wazuh alerts interface showing filtered alerts by rule 92302. Displays details like status, severity, title, agent name, and IP address. Options for quick filters and case creation are available.](images/module-285-026.png)

![Wazuh alerts interface showing a filtered alert for rule 92302. The alert indicates a registry entry modification using reg.exe on 'Logging-VM' with IP 172.16.200.2. Severity is marked as medium.](images/module-285-025.png)

This is what an alert looks like when opened. We can also click `Assign to me` to assign the alert to ourselves and practice incident handling or incident response workflows.

![Wazuh alert details for a registry entry modification using reg.exe on 'Logging-VM' with IP 172.16.200.2. Severity is medium, rule ID 92302, and status is new.](images/module-285-024.png)

## Bonus: Detecting T1547.001 Using Velociraptor

As previously mentioned, both Windows and Linux targets can also be investigated via the `Velociraptor` client, which is available on each of them on port `8889` through `HTTPS`.

Once the `T1547.001-1` simulation is complete, log into Velociraptor's client interface at `https://[ACADEMY-RANGE2-WINDOWS IP]:8889` and create a hunt for the `Windows.Sysinternals.Autoruns` artifact.

![Velociraptor interface for creating a hunt, selecting 'Windows.Sysinternals.Autoruns' with options for Autorun_386 and Autorun_amd64 tools.](images/module-285-023.png)

Next, let's download the Autoruns utility from [https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns](https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns) and unzip it. For the purpose of the exercise, we are downloading the utility from the target, and the necessary binaries are already unzipped.

```shell
scp Administrator@10.129.202.34:C:/Tools/SysinternalsSuite/autorunsc.exe .

Administrator@10.129.202.34's password: 
autorunsc.exe                                                                                                                                               100%  701KB 541.6KB/s   00:01    

scp Administrator@10.129.202.34:C:/Tools/SysinternalsSuite/autorunsc64.exe .

Administrator@10.129.202.34's password: 
autorunsc64.exe                                                                                                                                             100%  786KB   2.2MB/s   00:00   
```

We will need this utility while configuring Velociraptor to deploy a local version of the Autoruns executable to the Windows target. During execution, the executable will be deployed, run with specific parameters, and Velociraptor will display the results.

First, let's click `Autorun_386`, and then click `Select File`. Next, let's select `autorunsc.exe`, and click `Click to upload file`.

![Velociraptor Tool Autorun_386 interface showing options to override the tool, upload autorunsc.exe, and set serve URL. Includes artifact definition and endpoint filename details.](images/module-285-035.png)

The same should be done for `Autorun_amd64` (select `autorunsc64.exe` this time).

During the `Configure Parameters` step, let's specify `only` the following parameters:
- `Logon startups (this is the default)`
- `Autostart services and non-disabled drivers`
- `Verify digital signatures`

![Velociraptor interface for configuring artifact parameters, showing selected options: Logon startups, Autostart services and non-disabled drivers, and Verify digital signatures.](images/module-285-034.png)

Finally, let's launch the hunt, and once it finishes, we should be able to view the results within the `Notebook` tab as follows:

![Velociraptor interface showing a hunt with ID H.D1CK891V4Q0VA, created and scheduled by admin. The notebook tab displays Windows.Sysinternals.Autoruns details, including profile, description, signer, company, image path, version, launch string, MD5, and SHA-1.](images/module-285-033.png)


# Detecting T1555.003 on Windows with the Detection & OpSec Cyber Range 

In this section, we will focus on the `Wazuh` and `TheHive`-integrated version of the `Detection & OpSec Cyber Range`. Our objective is to simulate and detect the [MITRE ATT&CK technique T1555.003: Credentials from Password Stores: Credentials from Web Browsers](https://attack.mitre.org/techniques/T1555/003/), which refers to a technique where adversaries gain access to credentials stored in web browsers. These credentials, typically saved for user convenience, can include usernames and passwords for websites, applications, and internal systems. Adversaries may extract this information by leveraging tools or scripts designed to query browser storage mechanisms, such as the Windows Data Protection API (DPAPI), or SQLite databases. Adversaries may also acquire credentials by searching web browser process memory for patterns that commonly match credentials.

To simulate such behavior, we will utilize Atomic Red Team's `T1555.003` test.

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's scroll to the bottom of this section and spawn the target systems. The majority of the actions and commands covered from this point onward can be replicated directly within the target systems, providing a more hands-on and comprehensive understanding of the topics presented.
</p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">After spawning the targets, please wait at least five minutes before interacting with them to ensure that all infrastructure and monitoring services are fully operational. Additionally, allow up to one minute for the related logs to appear after each attack simulation.		   		   
</p>
    </div>
</div>

## Step 1: Simulating Technique T1555.003 Using Atomic Red Team

We begin by targeting a Windows target within the cyber range, identified as `ACADEMY-RANGE2-WINDOWS` (hostname: `Logging-VM`). Using `Atomic Red Team`, we execute the test scenario that simulates the behavior associated with `T1555.003` (`T1555.003-15 WebBrowserPassView - Credentials from Browser` in particular) as follows:

To run an Atomic test on Windows, we first need to establish an SSH connection to the Windows target (`ACADEMY-RANGE2-WINDOWS`, hostname: `Logging-VM`). Once connected, we can use the `powershell` command to launch `PowerShell` on the Windows system.

```powershell
Microsoft Windows [Version 10.0.17763.2628]
(c) 2018 Microsoft Corporation. All rights reserved.

administrator@LOGGING-VM C:\Users\Administrator>powershell
Windows PowerShell
Copyright (C) Microsoft Corporation. All rights reserved.

PS C:\Users\Administrator>
```

Next, we import the `Atomic Red Team` framework (`Invoke-AtomicRedTeam.psm1`) and execute a `T1555.003`-specific test to simulate adversary behavior. This will generate telemetry and log entries that can be analyzed in `Wazuh`.


```powershell
PS C:\Users\Administrator> Import-Module C:\AtomicRedTeam\invoke-atomicredteam\Invoke-AtomicRedTeam.psm1
PS C:\Users\Administrator> Invoke-AtomicTest T1555.003-15
PathToAtomicsFolder = C:\AtomicRedTeam\atomics

Logger not found:  Default-ExecutionLogger
Start-ExecutionLog not found or loaded from the wrong module
& : The module 'Default-ExecutionLogger' could not be loaded. For more         
information, run 'Import-Module Default-ExecutionLogger'.
At C:\AtomicRedTeam\invoke-atomicredteam\Public\Invoke-AtomicTest.ps1:305      
char:18
+                 &"$_\Start-ExecutionLog" $startTime $ExecutionLogPath ...    
+                  ~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (Default-Executi...rt-Execution  
   Log:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CouldNotAutoLoadModule
 
Executing test: T1555.003-15 WebBrowserPassView - Credentials from Browser     
Exit code: 0
& : The module 'Default-ExecutionLogger' could not be loaded. For more         
information, run 'Import-Module Default-ExecutionLogger'.
At C:\AtomicRedTeam\invoke-atomicredteam\Public\Invoke-AtomicTest.ps1:506      
char:34
+                                 &"$_\Write-ExecutionLog" $startTime $ ...    
+                                  ~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (Default-Executi...te-Execution  
   Log:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CouldNotAutoLoadModule
 
Done executing test: T1555.003-15 WebBrowserPassView - Credentials from Browser
& : The module 'Default-ExecutionLogger' could not be loaded. For more         
information, run 'Import-Module Default-ExecutionLogger'.
At C:\AtomicRedTeam\invoke-atomicredteam\Public\Invoke-AtomicTest.ps1:540      
char:18
+                 &"$_\Stop-ExecutionLog" $startTime $ExecutionLogPath  ...    
+                  ~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (Default-Executi...op-Execution  
   Log:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CouldNotAutoLoadModule
```

**Note**: Before we start analyzing logs, we can use the `-ShowDetails` parameter in the Atomic Red Team framework to identify potential detection points and artifacts associated with the technique. This parameter reveals the exact commands or actions that will be executed on the target system, helping analysts understand what to monitor or investigate.

```powershell
PS C:\Users\Administrator> Import-Module C:\AtomicRedTeam\invoke-atomicredteam\Invoke-AtomicRedTeam.psm1
PS C:\Users\Administrator> Invoke-AtomicTest T1555.003-15 -ShowDetails
PathToAtomicsFolder = C:\AtomicRedTeam\atomics

Logger not found:  Default-ExecutionLogger
Start-ExecutionLog not found or loaded from the wrong module
& : The module 'Default-ExecutionLogger' could not be loaded. For more         
information, run 'Import-Module Default-ExecutionLogger'.
At C:\AtomicRedTeam\invoke-atomicredteam\Public\Invoke-AtomicTest.ps1:305      
char:18
+                 &"$_\Start-ExecutionLog" $startTime $ExecutionLogPath ...    
+                  ~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (Default-Executi...rt-Execution  
   Log:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CouldNotAutoLoadModule
 
[********BEGIN TEST*******]
Technique: Credentials from Password Stores: Credentials from Web Browsers T155
5.003
Atomic Test Name: WebBrowserPassView - Credentials from Browser
Atomic Test Number: 15
Atomic Test GUID: e359627f-2d90-4320-ba5e-b0f878155bbe
Description: The following Atomic test utilizes WebBrowserPassView to extract p
asswords from browsers on a Window system. WebBrowserPassView is an open source application used to retrieve passwords stored on a local computer. Recently no
ticed as a tool used by the BlackCat Ransomware and the Kimsuky advanced persistent threat (APT) groups.

Attack Commands:
Executor: powershell
ElevationRequired: True
Command:
Start-Process "#{webbrowserpassview_path}"
Start-Sleep -Second 4
Stop-Process -Name "WebBrowserPassView"
Command (with inputs):
Start-Process "C:\AtomicRedTeam\atomics\T1555.003\bin\WebBrowserPassView.exe"  
Start-Sleep -Second 4
Stop-Process -Name "WebBrowserPassView"

Dependencies:
Description: Check if WebBrowserPassView.exe exists in the specified path C:\At
omicRedTeam\atomics\T1555.003\bin\WebBrowserPassView.exe
Check Prereq Command:
if (Test-Path "#{webbrowserpassview_path}") {exit 0} else {exit 1}
Check Prereq Command (with inputs):
if (Test-Path "C:\AtomicRedTeam\atomics\T1555.003\bin\WebBrowserPassView.exe") 
{exit 0} else {exit 1}
Get Prereq Command:
New-Item -Type Directory "PathToAtomicsFolder\T1555.003\bin\" -ErrorAction igno
re -Force | Out-Null
Invoke-WebRequest https://github.com/redcanaryco/atomic-red-team/raw/master/ato
mics/T1555.003/bin/WebBrowserPassView.exe -OutFile "#{webbrowserpassview_path}"
Get Prereq Command (with inputs):
New-Item -Type Directory "C:\AtomicRedTeam\atomics\T1555.003\bin\" -ErrorAction
 ignore -Force | Out-Null
Invoke-WebRequest https://github.com/redcanaryco/atomic-red-team/raw/master/ato
mics/T1555.003/bin/WebBrowserPassView.exe -OutFile "C:\AtomicRedTeam\atomics\T1
555.003\bin\WebBrowserPassView.exe"
[!!!!!!!!END TEST!!!!!!!]


& : The module 'Default-ExecutionLogger' could not be loaded. For more         
information, run 'Import-Module Default-ExecutionLogger'.
At C:\AtomicRedTeam\invoke-atomicredteam\Public\Invoke-AtomicTest.ps1:540      
char:18
+                 &"$_\Stop-ExecutionLog" $startTime $ExecutionLogPath  ...    
+                  ~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (Default-Executi...op-Execution  
   Log:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CouldNotAutoLoadModule
```

This Atomic test leverages [WebBrowserPassView.exe](https://www.nirsoft.net/utils/web_browser_password.html) to extract saved passwords from browsers on a Windows system. `WebBrowserPassView` is designed to retrieve browser-stored credentials locally and has been observed in use by the `BlackCat` ransomware group and the `Kimsuky` APT.

`WebBrowserPassView.exe`, in turn, leverages the Credential Vault Client Library (`vaultcli.dll`) under the hood to extract passwords stored in the "Windows Vault", as the following post suggests: [https://blog.nirsoft.net/2013/05/04/webbrowserpassview-now-extracts-the-passwords-from-internet-explorer-10-0/](https://blog.nirsoft.net/2013/05/04/webbrowserpassview-now-extracts-the-passwords-from-internet-explorer-10-0/).

## Step 2: Analyzing Logs and Identifying the Technique in Wazuh

After successfully executing the `T1555.003-15 WebBrowserPassView - Credentials from Browser` simulation on the Windows target, we will pivot to `Wazuh`. The Windows target (`ACADEMY-RANGE2-WINDOWS`, hostname: `Logging-VM`) has been configured to forward detailed logs to `Wazuh` in near real-time.

We can begin by creating a query to detect when a process loads `vaultcli.dll`, which may indicate an attempt to access the `Windows Credential Manager` or extract stored passwords programmatically. While legitimate Windows processes may load this DLL during normal operations, malicious tools, such as `WebBrowserPassView` or custom credential dumpers, also load `vaultcli.dll` to retrieve stored credentials.

This detection can be effective because `vaultcli.dll` is not typically loaded by a wide range of processes, making its presence in unusual contexts (e.g., when loaded by `cmd.exe`, `powershell.exe`, or unknown binaries) suspicious. 

The following is a sample WQL query designed to detect the loading of `vaultcli.dll`:

```DQL
agent.name:"Logging-VM" 
AND data.win.system.eventID:7 
AND data.win.eventdata.originalFileName:"vaultcli.dll"
```

In the results, we notice the `vaultcli.dll` DLL being loaded by `WebBrowserPassView.exe`. 

![Log data visualization showing one hit for "Logging-VM" from June 23 to June 24, 2025. Details include agent IP 172.16.200.2, agent ID 001, manager name "ubuntu," and file "vaultcli.dll."](images/module-285-052.png)

Expanding the results, we observe the following details:

|Field|Value|
|-|-|
|agent.name|`Logging-VM`|
|data.win.eventdata.image|`C:\\AtomicRedTeam\\atomics\\T1555.003\\bin\\WebBrowserPassView.exe`|
|data.win.eventdata.imageLoaded|`C:\\Windows\\SysWOW64\\vaultcli.dll`|
|data.win.eventdata.originalFileName|`vaultcli.dll`|
|data.win.system.eventID|`7`|
|rule.description|`Suspicious process loaded VaultCli.dll module. Possible use to dump stored passwords.`|
|rule.id|`92153`|
|rule.level|`10`|
|rule.mitre.id|`T1555`|

A rule with `rule.id: 92153` is triggered, accompanied by the description: "Suspicious process loaded VaultCli.dll module. Possible use to dump stored passwords." This indicates that Wazuh successfully detected the simulated activity using its built-in ruleset.

Let's forward this detection to `TheHive`, as we did in the previous section, to engage in a more comprehensive incident handling workflow this time. Don't forget to click `Save`, then `Restart Manager`, and finally simulate the technique again before pivoting to TheHive.

![Manager configuration file for Wazuh on Ubuntu 20.04. Includes global settings like JSON output, email notifications, and SMTP server. Two integrations: "shuffle" with a webhook URL and "custom-w2thive" with rule ID 92153.](images/module-285-051.png)

Our main objective will be to manage this incident in TheHive by creating a case, documenting all findings within it, and managing all related alerts and observables.

## Step 3: Managing the Case in TheHive

Let's first log into TheHive as `htb-analyst`. Then, let's open the alert related to Rule ID `92153` in TheHive.

![Alert for suspicious process loading VaultCli.dll module, possibly to dump passwords. Severity: Medium. Rule ID: 92153. Agent IP: 172.16.200.2. Timestamp: 2025-06-24T07:27:02. Status: New.](images/module-285-050.png)

Let's now assign the alert to the `HTB SOC Team` account as follows:

![Alert for suspicious process loading VaultCli.dll, possibly to dump passwords. Severity: Medium. Product: Microsoft Windows. File: vaultcli.dll. Signed: true. User: LOGGING-VM\Administrator. Timestamp: 2025-06-24T07:26:57. Status: New.](images/module-285-049.png)

Creating a case to manage everything related to this suspicious activity can be done as follows:

![Alert for suspicious process loading VaultCli.dll, possibly to dump passwords. Severity: Medium. Product: Microsoft Windows. File: vaultcli.dll. Signed: true. User: LOGGING-VM\Administrator. Timestamp: 2025-06-24T07:26:57. Status: New. Create case option highlighted.](images/module-285-048.png)

Let's give the case a title, assign it to the `HTB SOC Team`, and save it.

![Creating a case titled "Potential Credential Dumping Activity." Date: 24/06/2025 07:27. Severity: Medium. TLP: Amber. PAP: Amber. Tags include rule ID 92153 and agent IP 172.16.200.2. Description and tasks section available.](images/module-285-047.png)

Next, let's open the created case and navigate to the `Tasks` section.

![Case titled "Potential Credential Dumping Activity." Severity: Medium. Tags include rule ID 92153 and agent IP 172.16.200.2. Timestamp: 2025-06-24T07:27:02. Rule level: 10. No tasks. Tasks tab highlighted. Status: New.](images/module-285-046.png)

Let's note that multiple analysts can work on the same case simultaneously. For this case, let's add tasks for both the `HTB SOC Team` and `HTB-Analyst` as follows.

![Adding a task titled "Review Process Execution & Analyze Parent-Child Relationship." Objective: Examine process tree for WebBrowserPassView.exe loading vaultcli.dll. Steps include identifying parent process, analyzing context, and documenting findings. Assignee: HTB SOC Team. Task creation in progress.](images/module-285-045.png)

![Adding a task titled "Link Any Other Alerts Possibly Related to 43987104." Assignee: HTB-Analyst. Due date: 24/06/2025 11:00. Task creation in progress. Task list shows one existing task due in 4 hours.](images/module-285-044.png)

![Task list for "Potential Credential Dumping Activity" case. Two tasks: "Review Process Execution & Analyze Parent-Child Relationship" due in 4 hours, and "Link Any Other Alerts Possibly Related to 43987104" due in 3 hours. Assignee: HTB-Analyst. Status: New.](images/module-285-043.png)

Finally, linking additional alerts to this case can be done as follows:

![Alert list filtered by agent name "Logging-VM." Multiple alerts with status "New," including "A process was created" and "Windows Logon Success." Severity varies. Agent IP: 172.16.200.2. Source: Wazuh.](images/module-285-042.png)

![Alert details for "A process was created." Severity: Medium. Rule ID: 67027. Rule level: 3. Fired times: 4. Agent name: Logging-VM, IP: 172.16.200.2. Timestamp: 2025-06-24T06:35:01. Status: New. Merge selection into case option available.](images/module-285-041.png)

![Merging alert "A process was created" into case "#1 - Potential Credential Dumping Activity." Alert details: Rule ID 67027, rule level 3, agent name Logging-VM, IP 172.16.200.2. Case created 22 minutes ago by HTB-Analyst.](images/module-285-040.png)

![Linked alerts for case "Potential Credential Dumping Activity." Includes "Suspicious process loaded VaultCli.dll" and "A process was created." Both have medium severity. Agent IP: 172.16.200.2. Status: New. Assignee: HTB-Analyst.](images/module-285-039.png)

Let's take some time to explore the available actions, such as starting or closing tasks, and eventually closing the case.

![Tasks for "Potential Credential Dumping Activity" case. "Review Process Execution & Analyze Parent-Child Relationship" is closed. "Link Any Other Alerts Possibly Related to 43987104" is due in 3 hours. Severity: Medium. Assignee: HTB-Analyst. Status: New.](images/module-285-038.png)

![Details for "Potential Credential Dumping Activity" case. Manager: Ubuntu. Decoder: windows_eventchannel. Provider: Microsoft-Windows-Sysmon. Event ID: 7. System time: 2025-06-24T07:26:57. Comment: "Intrusion confirmed, host isolated." Status: New. Assignee: HTB-Analyst.](images/module-285-037.png)

![Closing case "#1 - Potential Credential Dumping Activity." Status: True positive. Impact: Yes. Summary: "Intrusion confirmed, root cause identified, host isolated, and DFIR has commenced."](images/module-285-036.png)


