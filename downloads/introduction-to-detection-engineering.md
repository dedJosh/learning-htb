<!-- htb-academy-module: 558 -->

# Intro to Detection Engineering
---

In cybersecurity, having good detection capability is absolutely fundamental to defense. Detection is no longer just something you tick off the list for your SOC team. It's the first line of defense. Given the large volume of attacks hitting networks today, we can't just rely on generic alerts. The way we defend ourselves has to be improved, which means moving beyond simple signatures and building detection logic that understands how an attacker operates.

Building a detection stack that actually works is a constant game of cat and mouse. Here, you are trying to outmaneuver an opponent who is actively changing the rules.


## Why It’s Never "Set and Forget"?

- `Attackers' evolving TTPs`: Once a technique has become `standard` for the attackers, they pivot. We can’t just write a rule for an attack once and leave it at that. We have to constantly refine our logic to keep up with the evolving TTPs.
- `Data Overload`: There’s just too much telemetry in real-world IT environments. Between system logs, network traffic, and endpoint data, it’s easy for a `true positive` to get buried under thousands of meaningless alerts. If your team is fatigued by the huge volume of data, they’re going to miss the signal.
- `Complexity of IT Environments`: There is never complete visibility in modern environments. They are a mix of large number of legacy servers, cloud apps, and unmanaged endpoints. Attackers look for these gaps to stay hidden and undetected.
- `Diversity of the Threat`: There are multiple ways to get inside a network. It could be a living-off-the-land attack or a zero-day. The possibilities are endless, so you're always on the defensive.


Detection engineering isn't just about "setting up alerts." It’s a continuous, iterative cycle that turns raw data into actionable intelligence. Think of it as a software development lifecycle (SDLC), but specifically for security logic.

## Leveraging MITRE ATT&CK

The [MITRE ATT&CK framework](https://attack.mitre.org/) has become a guiding beacon for security professionals, offering a standardized knowledge base of adversary tactics and techniques. Leveraging ATT&CK for detection development has several advantages:

- ATT&CK provides a structured model to comprehensively cover adversary tactics, helping identify gaps and fortify defenses.
- It helps security teams to align detection strategies with the real-world attack scenarios and adversarial behaviors.
- It also enables cross-team collaboration and information sharing within the security community.
- It informs strategic decisions by offering a unified language for discussing threat tactics and defense strategies.

MITRE ATT&CK consists of tactics and techniques/sub-techniques. Tactics represent the `why` of an ATT&CK technique or sub-technique. It is the adversary's tactical goal: the reason for performing an action. For example, an adversary may want to achieve credential access. 

Currently, MITRE ATT&CK defines 15 tactics.

![https://attack.mitre.org/tactics/enterprise/](images/module-558-008.png)

Techniques represent `how` an adversary achieves a tactical goal by performing an action. For example, an adversary may dump credentials to achieve credential access.

![https://attack.mitre.org/tactics/TA0006/](images/module-558-007.png)

Each technique can have multiple sub-techniques, which describe different ways to achieve a goal. Building comprehensive detection involves identifying different sub-techniques to cover possible blind spots in defense.

![https://attack.mitre.org/techniques/T1003/](images/module-558-006.png)

For example: Adversaries may attempt to access the process memory of the `lsass.exe` (Local Security Authority Subsystem Service) process to read stored credentials.

![https://attack.mitre.org/techniques/T1003/001/](images/module-558-005.png)

Besides the general description, each technique/sub-technique also contains information about real-world usage of the technique as `Procedure Examples`.

![https://attack.mitre.org/techniques/T1003/001/](images/module-558-004.png)

MITRE includes a dedicated section titled `Mitigations`, which outlines various strategies for countering specific techniques.

![alt text](images/module-558-003.png)

Also, there is a table for Detection Strategy, which contains high-level approaches for detecting specific adversary techniques. This can be an initial point in the detection engineering/threat-hunting process.

![alt text](images/module-558-002.png)

## Mapping Out Data Sources

In any decent-sized enterprise, you’re basically standing under a waterfall of event data. We should not just be collecting it, but also know which logs contain the evidence you actually need to catch a pivot or a privilege escalation.

- `The Windows Ecosystem`: Within Windows environments, the focus remains heavily on Event IDs. These provide the most granular view of system activity. For instance, monitoring Security Event ID 4688 (Process Creation) is non-negotiable for detecting malicious binaries, while Security Event ID 4624 helps map how a threat actor might be moving laterally within the domain.

- `The Linux/Unix Side (Syslog)`: For non-Windows systems, Syslog serves as the standard. It’s the go-to source for tracking daemon logs, system messages, and shell activity. Analyzing these logs carefully is often the only way to catch suspicious sudo usage or unauthorized configuration changes on critical servers.

- `The Application Layer`: This is often the most overlooked area. Custom apps (such as web servers, databases, or proprietary tools) write their own rules. If an attacker is abusing an API or brute-forcing a web portal, the OS logs might not show anything, while the Application logs may provide hints of suspicious activity. You have to bridge that gap to get the full picture of an incident.

## Event Tracing for Windows

[ETW](https://learn.microsoft.com/en-us/windows/win32/etw/about-event-tracing) (Event Tracing for Windows) provides a mechanism to trace and log events that are raised by user-mode applications and kernel-mode drivers. ETW is implemented in the Windows operating system and provides developers with a fast, reliable, and versatile set of event tracing features.

The Event Tracing API is broken into three distinct components:

- `Controllers` start and stop an event tracing session and enable providers.
- `Providers` provide the events.
- `Consumers` consume the events.


![ETW Architectue](images/module-558-001.png)

To get a list of the running tracing sessions, we can use the `logman` command.

```powershell
PS C:\> logman query -ets

Data Collector Set                      Type                          Status
-------------------------------------------------------------------------------
Circular Kernel Context Logger          Trace                         Running
Eventlog-Security                       Trace                         Running
DiagLog                                 Trace                         Running
Diagtrack-Listener                      Trace                         Running
EventLog-Application                    Trace                         Running
EventLog-System                         Trace                         Running
LwtNetLog                               Trace                         Running
Microsoft-Windows-Rdp-Graphics-RdpIdd-Trace Trace                         Running
NetCore                                 Trace                         Running
NtfsLog                                 Trace                         Running
RadioMgr                                Trace                         Running
UBPM                                    Trace                         Running
WdiContextLog                           Trace                         Running
WiFiSession                             Trace                         Running
WindowsUpdate_trace_log                 Trace                         Running
UserNotPresentTraceSession              Trace                         Running
ScreenOnPowerStudyTraceSession          Trace                         Running
8696EAC4-1288-4288-A4EE-49EE431B0AD9    Trace                         Running
MSDTC_TRACE_SESSION                     Trace                         Running
SHS-04292026-042704-7-7f                Trace                         Running

The command completed successfully.
```

To find all providers for the current tracing session, use the following command:

```powershell
PS C:\> logman query "EventLog-Application" -ets

Name:                 EventLog-Application
Status:               Running
Root Path:            %systemdrive%\PerfLogs\Admin
Segment:              Off
Schedules:            On
Segment Max Size:     100 MB

Name:                 EventLog-Application\EventLog-Application
Type:                 Trace
Append:               Off
Circular:             Off
Overwrite:            Off
Buffer Size:          64
Buffers Lost:         0
Buffers Written:      213
Buffer Flush Timer:   1
Clock Type:           System
File Mode:            Real-time

Provider:
Name:                 Microsoft-Windows-CertificateServicesClient-Lifecycle-User
Provider Guid:        {BEA18B89-126F-4155-9EE4-D36038B02680}
Level:                255
KeywordsAll:          0x0
KeywordsAny:          0x8000000000000000 (Microsoft-Windows-CertificateServicesClient-Lifecycle-User/Operational)
Properties:           65
Filter Type:          0

Provider:
Name:                 Microsoft-Windows-SenseIR
Provider Guid:        {B6D775EF-1436-4FE6-BAD3-9E436319E218}
Level:                255
KeywordsAll:          0x0
KeywordsAny:          0x8000000000000000 (Microsoft-Windows-SenseIR/Operational)
Properties:           65
Filter Type:          0

Provider:
Name:                 Microsoft-Windows-EDP-Audit-Regular
Provider Guid:        {50F99B2D-96D2-421F-BE4C-222C4140DA9F}
Level:                255
KeywordsAll:          0x0
KeywordsAny:          0x8000000000000000 (Microsoft-Windows-EDP-Audit-Regular/Admin)
Properties:           65
Filter Type:          0

<SNIP>

Provider:
Name:                 Microsoft-Windows-SettingSync-Desktop
Provider Guid:        {579402A2-883C-45D8-B70A-9BC856407751}
Level:                255
KeywordsAll:          0x0
KeywordsAny:          0xc000000000000000 (Microsoft-Windows-SettingSync/Operational,Microsoft-Windows-SettingSync/Debug)
Properties:           65
Filter Type:          0

Provider:
Name:                 Microsoft-Windows-ParentalControls
Provider Guid:        {01090065-B467-4503-9B28-533766761087}
Level:                255
KeywordsAll:          0x0
KeywordsAny:          0x8000000000000000 (Microsoft-Windows-ParentalControls/Operational)
Properties:           65
Filter Type:          0

The command completed successfully.
```

To get basic information about a provider, we can use the following `logman` command:


```powershell
PS C:\> logman query providers Microsoft-Windows-WMI-Activity

Provider                                 GUID
-------------------------------------------------------------------------------
Microsoft-Windows-WMI-Activity           {1418EF04-B0B4-4623-BF7E-D74AB47BBDAA}

Value               Keyword              Description
-------------------------------------------------------------------------------
0x8000000000000000  Microsoft-Windows-WMI-Activity/Trace
0x4000000000000000  Microsoft-Windows-WMI-Activity/Operational
0x2000000000000000  Microsoft-Windows-WMI-Activity/Debug

Value               Level                Description
-------------------------------------------------------------------------------
0x02                win:Error            Error
0x04                win:Informational    Information

PID                 Image
-------------------------------------------------------------------------------
0x000010d8          C:\Windows\System32\wbem\WmiPrvSE.exe
0x00000f44          C:\Windows\System32\wbem\WmiPrvSE.exe
0x00000bd4          C:\Windows\System32\svchost.exe
0x00000c14          C:\Program Files\VMware\VMware Tools\vmtoolsd.exe
0x00000c14          C:\Program Files\VMware\VMware Tools\vmtoolsd.exe
0x000006c4          C:\Windows\System32\svchost.exe
0x000006c4          C:\Windows\System32\svchost.exe


The command completed successfully.
```

The above command queries the ETW provider named `Microsoft-Windows-WMI-Activity`. Similarly, we can query the ETW provider named `Microsoft-Windows-PowerShell` as follows.

```powershell
PS C:\> logman query providers Microsoft-Windows-Powershell

Provider                                 GUID
-------------------------------------------------------------------------------
Microsoft-Windows-PowerShell             {A0C1853B-5C40-4B15-8766-3CF1C58F985A}

Value               Keyword              Description
-------------------------------------------------------------------------------
0x0000000000000001  Runspace             PowerShell Runspace
0x0000000000000002  Pipeline             Pipeline of Commands
0x0000000000000004  Protocol             PowerShell remoting protocol
0x0000000000000008  Transport            PowerShell remoting transport
0x0000000000000010  Host                 PowerShell remoting host proxy calls
0x0000000000000020  Cmdlets              All remoting cmdlets
0x0000000000000040  Serializer           The serialization layer
0x0000000000000080  Session              All session layer
0x0000000000000100  Plugin               The managed PowerShell plugin worker
0x0000000000000200  PSWorkflow           PSWorkflow Hosting And Execution Layer
0x0000000000000400  AmsiState            Amsi state
0x0001000000000000  win:ResponseTime     Response Time
0x8000000000000000  Microsoft-Windows-PowerShell/Operational Microsoft-Windows-PowerShell/Operational
0x4000000000000000  Microsoft-Windows-PowerShell/Analytic Microsoft-Windows-PowerShell/Analytic
0x2000000000000000  Microsoft-Windows-PowerShell/Debug Microsoft-Windows-PowerShell/Debug
0x1000000000000000  Microsoft-Windows-PowerShell/Admin Microsoft-Windows-PowerShell/Admin

Value               Level                Description
-------------------------------------------------------------------------------
0x02                win:Error            Error
0x03                win:Warning          Warning
0x04                win:Informational    Information
0x05                win:Verbose          Verbose
0x14                Debug                Debug level defined by PowerShell (which is above Informational defined by system)

PID                 Image
-------------------------------------------------------------------------------
0x00001908          C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe


The command completed successfully.
```

**Note**: These commands just show what can be logged.

## EDR Telemetry

EDR solutions are designed to monitor and respond to security threats on endpoints (computers, servers, and other devices). They collect and analyze endpoint data to detect suspicious activities, malware, and unauthorized access.

[Sysmon (System Monitor)](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon) is a Windows system service and device driver that, once installed on a system, remains resident across system reboots to monitor and log system activity to the Windows event log. It provides detailed information about process creations, network connections, and changes to file creation time.


The current version of Sysmon records the following event types (at the time of writing):

```
Event ID 1: Process creation
Event ID 2: A process changed a file creation time
Event ID 3: Network connection
Event ID 4: Sysmon service state changed
Event ID 5: Process terminated
Event ID 6: Driver loaded
Event ID 7: Image loaded
Event ID 8: CreateRemoteThread
Event ID 9: RawAccessRead
Event ID 10: ProcessAccess
Event ID 11: FileCreate
Event ID 12: RegistryEvent (Object create and delete)
Event ID 13: RegistryEvent (Value Set)
Event ID 14: RegistryEvent (Key and Value Rename)
Event ID 15: FileCreateStreamHash
Event ID 16: ServiceConfigurationChange
Event ID 17: PipeEvent (Pipe Created)
Event ID 18: PipeEvent (Pipe Connected)
Event ID 19: WmiEvent (WmiEventFilter activity detected)
Event ID 20: WmiEvent (WmiEventConsumer activity detected)
Event ID 21: WmiEvent (WmiEventConsumerToFilter activity detected)
Event ID 22: DNSEvent (DNS query)
Event ID 23: FileDelete (File Delete archived)
Event ID 24: ClipboardChange (New content in the clipboard)
Event ID 25: ProcessTampering (Process image change)
Event ID 26: FileDeleteDetected (File Delete logged)
Event ID 27: FileBlockExecutable
Event ID 28: FileBlockShredding
Event ID 29: FileExecutableDetected
```

To configure and filter captured events, Sysmon uses configuration files. [Sysmon-modular](https://github.com/olafhartong/sysmon-modular) is a Sysmon configuration repository for various use cases. The configuration setup can be balanced or highly verbose for research purposes.

```xml
  <EventFiltering>
    <!-- Event ID 1 == Process Creation - Includes -->
    <RuleGroup groupRelation="or">
      <ProcessCreate onmatch="include">
        <ParentImage name="technique_id=T1546.008,technique_name=Accessibility Features" condition="image">sethc.exe</ParentImage>
        <ParentImage name="technique_id=T1546.008,technique_name=Accessibility Features" condition="image">utilman.exe</ParentImage>
        <ParentImage name="technique_id=T1546.008,technique_name=Accessibility Features" condition="image">osk.exe</ParentImage>
        <ParentImage name="technique_id=T1546.008,technique_name=Accessibility Features" condition="image">Magnify.exe</ParentImage>
        <ParentImage name="technique_id=T1546.008,technique_name=Accessibility Features" condition="image">DisplaySwitch.exe</ParentImage>
        <ParentImage name="technique_id=T1546.008,technique_name=Accessibility Features" condition="image">Narrator.exe</ParentImage>
        <ParentImage name="technique_id=T1546.008,technique_name=Accessibility Features" condition="image">AtBroker.exe</ParentImage>
        <OriginalFileName condition="contains">\</OriginalFileName>
        <OriginalFileName name="technique_id=T1546.011,technique_name=Application Shimming" condition="is">sdbinst.exe</OriginalFileName>
        <OriginalFileName name="technique_id=T1197,technique_name=BITS Jobs" condition="is">bitsadmin.exe</OriginalFileName>
        <Rule name="Eventviewer Bypass UAC" groupRelation="and">
          <ParentImage name="technique_id=T1548.002,technique_name=Bypass User Access Control" condition="image">eventvwr.exe</ParentImage>
          <Image condition="is not">c:\windows\system32\mmc.exe</Image>
        </Rule>
        <ParentImage name="technique_id=T1548.002,technique_name=Bypass User Access Control" condition="image">fodhelper.exe</ParentImage>
        <Rule name="technique_id=T1021.003,technique_name=Distributed Component Object Model" groupRelation="and">
          <ParentCommandLine condition="contains">-Embedding</ParentCommandLine>
          <ParentImage condition="is">c:\windows\system32\mmc.exe</ParentImage>
        </Rule>
```

Sysmon mostly uses kernel callbacks to collect the information it is able to log.

![alt text](images/module-558-015.png)


## Network logging

Network logging involves capturing and analyzing network traffic to identify potential security threats, anomalous behavior, and attacks targeting the network infrastructure.

- `Packet Capture (PCAP)`: Full packet capture tools capture network traffic at the packet level, allowing analysis of communication protocols and payloads, as well as identification of suspicious or malicious activity.

- `NetFlow/SFlow`: These technologies provide summarized network traffic data, including source and destination IP addresses, ports, protocols, and data volumes. They help with traffic analysis and anomaly detection.

## Attack Analysis

Attack analysis involves examining and understanding the various attack scenarios, tactics, techniques, and procedures (TTPs) used by adversaries to compromise systems or networks. This involves attack simulation, static and behavioral analysis, and log and data analysis.

### Common tools for static and behavioral analysis
#### Process Monitor (ProcMon)

[Process Monitor](https://learn.microsoft.com/en-us/sysinternals/downloads/procmon) is an advanced monitoring tool for Windows that shows real-time file system, Registry, and process/thread activity. 

It combines the features of two legacy Sysinternals utilities, Filemon and Regmon, and adds an extensive list of enhancements, including rich and non-destructive filtering, comprehensive event properties such as session IDs and usernames, reliable process information, full thread stacks with integrated symbol support for each operation, simultaneous logging to a file, and much more.

![alt text](images/module-558-014.png)

Besides event monitoring, Procmon also provides a `Process Tree`, which is useful to inspect parent-child process relationships.

![alt text](images/module-558-013.png)

If we need to monitor events during system boot, we can use the `Options` > `Enable Boot Logging` option:

![alt text](images/module-558-012.png)

#### Disassemblers (IDA, Ghidra)

Disassemblers are primarily used for converting binary code into human-readable assembly code, aiding in code analysis and understanding an executable's internal parts.

![alt text](images/module-558-011.png)

When it comes to static analysis of internal Windows executable and libraries, PDB files (containing debugging and project information) are essential. The easiest way to get PDB files is to use [PDB-Downloader](https://github.com/rajkumar-rangaraj/PDB-Downloader/).

![alt text](images/module-558-010.png)

#### Debuggers (x64dbg, WinDbg)

Debuggers facilitate the examination and manipulation of program execution, providing insights into program behavior, memory contents, and variable values at runtime.

![alt text](images/module-558-009.png)

The upcoming sections provide an operational showcase of these tools. Rather than evaluating these utilities in isolation, the workflow integrates disassemblers and decompilers, such as IDA and Ghidra, to dissect binary internals and map low-level execution paths. The static evaluation is paired with live behavioral tracking using runtime monitoring tools like API Monitor, Sysmon and Process Monitor (ProcMon) etc. By combining all these, the objective is to demonstrate how to intercept malware indicators across both disk-based artifacts and active system telemetry.


# The Pyramid of Pain
---

Detection engineering is an engineering discipline focused on `designing`, `testing`, `automating`, and `maintaining` detection logic and telemetry requirements throughout their full lifecycle. Thus, as Detection Engineers, one of our goals is to build detection logic that is as durable and resilient as possible against evasion attempts. To do that, we need a reference point we can rely on and around which we can structure our reasoning. This is where the `Pyramid of Pain` comes in, a concept you have likely heard of if you have some familiarity with threat hunting.

The [Pyramid of Pain](https://detect-respond.blogspot.com/2013/03/the-pyramid-of-pain.html), introduced by David Bianco, is a framework that categorizes detection indicators by the damage they cause to an attacker when you successfully detect and respond to them. Its logic is quite simple: blocking a hash is trivial for an attacker to work around, while detecting behavioral patterns or TTPs forces them to fundamentally retool and rethink their approach. The <u>higher</u> you operate on the pyramid, the more `time`, `effort`, and `resources` you force the adversary to burn.

The following image illustrates the Pyramid of Pain:

![](images/module-558-016.png)

At the bottom of the pyramid are hashes, IP addresses, and domain names. These indicators still have value, but they are easy for an attacker to replace. In the middle are network and host artifacts, which may force the attacker to adjust or even rebuild parts of their tooling. Above them are tools, and at the top are TTPs, meaning the adversary's [tactics, techniques, and procedures](https://csrc.nist.gov/glossary/term/tactics_techniques_and_procedures). These are the hardest to change because they reflect `how the attacker operates`, not just the specific infrastructure, payloads, or files involved. 

The main point of the model is that a detection should do more than catch an adversary once. It should also `force the adversary to change something costly in their operations`, which creates much more friction for the attacker.

In the following screenshot, MITRE ATT&CK is used to visualize the techniques associated with APT29 ([G0016](https://attack.mitre.org/groups/G0016/)). These are the TTPs used by this advanced persistent threat group, and they sit at the very top of the Pyramid of Pain, the level that is the most difficult and expensive for the adversary to change.

![](images/module-558-017.png)

The Pyramid of Pain is especially useful for a detection engineer because it helps show what is really worth prioritizing. Indicators such as `hashes`, `IP addresses`, and `domain names` can still be useful, but they are also easy for an attacker to rotate.

By comparison, detections built around `artifacts`, `tools`, and especially `TTPs` are much more valuable because they focus on adversary behavior rather than disposable infrastructure. In practice, this model helps detection engineers build stronger and longer-lasting detections that raise the cost for the attacker and make simple evasion less effective. For that reason, it should remain a constant reference point when designing any detection approach. `A detection engineer should always aim to target the upper levels of the pyramid, regardless of how the detection is implemented or expressed`.

---

## Practical Application of Prioritizing Adversary TTPs

A very simple but concrete example is the ATT&CK technique [T1543.003 (Create or Modify System Process: Windows Service)](https://attack.mitre.org/techniques/T1543/003/). This TTP involves creating or modifying a Windows service to gain persistence or privilege escalation. ATT&CK notes that an adversary may do this through `sc.exe`, the Registry, or the Windows APIs directly, but in every case, the attacker still depends on the native Windows service mechanism. That makes it a solid detection surface and a far more durable target than simple IoCs.

The objective, then, is not to detect a specific service name or a known binary, but to build a detection around stable observables that remain visible regardless of how the technique is implemented.

The most useful consistent indicators here are the creation of a new service, the presence of an unusual `ServiceFileName`, and, above all, the execution of a child process spawned by `services.exe`. [Windows Event ID 4697](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=4697) explicitly records the installation of a new service and exposes key fields such as `ServiceName`, `ServiceFileName`, `ServiceStartType`, and `ServiceAccount`. In parallel, [Sysmon Event ID 1](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90001) makes it possible to track process creation with the full command line, including the parent process, which is essential when identifying binaries launched by `C:\Windows\System32\services.exe`.

This is also where D3FEND becomes useful in a very practical way. In this analytic, [MITRE CAR](https://car.mitre.org/analytics/CAR-2013-09-005/) explicitly maps the detection to the D3FEND technique "[D3-PLA - Process Lineage Analysis](https://d3fend.mitre.org/technique/d3f:ProcessLineageAnalysis/)", which means the defensive logic relies on analyzing process lineage, here, the fact that an executable is launched by `services.exe`.

A practical way to build this detection is to watch for [4697](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=4697) and [7045](https://www.manageengine.com/products/active-directory-audit/kb/system-events/event-id-7045.html), link those events to child processes started by `services.exe`, and alert when the referenced binary is something the environment has not seen before, barely shows up across hosts, or is running from an atypical or user-writable location, or from an unexpected subdirectory under common directories such as `%windir%` or `Program Files`.

On the other hand, what would go against the logic of the Pyramid of Pain, and would amount to poor detection strategy, is building a detection around indicators that are too specific and too easy to change, such as a particular service name, a hash, an exact path, or the use of `sc.exe` alone, when the creation or modification of a Windows service can also be performed through the Registry or directly through Windows APIs.

---
## The "Summiting the Pyramid" Project

The [Summiting the Pyramid](https://center-for-threat-informed-defense.github.io/summiting-the-pyramid/overview/) project is meant to help defenders build stronger detections, in other words, detections that are both accurate and harder for an adversary to evade over time. It follows the same logic as the Pyramid of Pain by pushing detection beyond weak indicators such as hashes or IP addresses and toward deeper adversary behavior tied to TTPs. In practice, the project provides a structured detection engineering framework built around three main areas: `choosing and assessing the right telemetry`, `designing behavior-based analytics`, and `measuring and validating how well those analytics hold up against evasion`. This module will later provide an introduction to using the Summiting the Pyramid model to support detection engineering tasks.


# Understanding MITRE ATT&CK
---

In the following sections, we will examine four MITRE tools that will support our `detection engineering tasks`, including `research and understanding of TTPs` and `development of robust detection logics`. We will begin with MITRE ATT&CK, the most popular of the four.

[MITRE ATT&CK](https://attack.mitre.org/) is a publicly available knowledge base documenting the `tactics`, `techniques`, and `procedures` used by real threat actors, built from real-world observations and intelligence reporting. Rather than focusing on low-level indicators like file hashes or domains that rotate constantly, it gives security teams a structured way to think about attacker behavior, map detections to specific techniques, and understand where they have coverage gaps across the attack lifecycle.

ATT&CK describes what are known as [TTPs](https://csrc.nist.gov/glossary/term/tactics_techniques_and_procedures), short for Tactics, Techniques, and Procedures:

- **Tactics**: the adversary's **objective**, or why a given action is performed.  
  Examples include `Initial Access`, `Execution`, `Credential Access`, and `Exfiltration`.

- **Techniques**: the adversary's **method**, or how that objective is accomplished.  
  For example, dumping credentials from `LSASS` is a technique used to achieve [Credential Access (TA0006)](https://attack.mitre.org/tactics/TA0006/).

- **Sub-techniques**: a more specific form of a technique that narrows the behavior down to a precise implementation.  
  For example, [T1003 (OS Credential Dumping)](https://attack.mitre.org/techniques/T1003/) includes [T1003.001 (LSASS Memory)](https://attack.mitre.org/techniques/T1003/001/).

- **Procedures**: concrete, real-world implementations of a technique carried out by a specific threat actor, malware family, or tool.

MITRE ATT&CK splits adversary TTPs into several matrices depending on the kind of environment being targeted. The [Enterprise matrix](https://attack.mitre.org/matrices/enterprise/) is the broadest one; it covers standard IT and cloud environments like Windows, Linux, macOS, Active Directory, containers, SaaS, and cloud platforms.

The [Mobile matrix](https://attack.mitre.org/matrices/mobile/) is built around Android and iOS. The [ICS matrix](https://attack.mitre.org/matrices/ics/) deals with Industrial Control Systems and SCADA environments, where the stakes are higher, since attacks can spill over into physical processes and critical infrastructure.

The following screenshot shows the [Enterprise matrix](https://attack.mitre.org/matrices/enterprise/).

![](images/module-558-018.png)

### ATT&CK's role in a Detection Engineer's/Threat Hunter's daily work

For detection engineers, the ATT&CK matrix offers a structured way to think about attacker behavior. Rather than focusing only on IOCs or vendor-specific alerts, detections can be built around tactics, techniques, and sub-techniques that reflect how intrusions actually play out in real environments.

Threat reports often use wording like "The attacker used `PowerShell`", "The attacker dumped credentials from `LSASS`", or "The attacker moved laterally using remote services". ATT&CK maps those kinds of observations to specific techniques, such as `T1059.001` PowerShell, `T1003.001` `LSASS Memory` (OS Credential Dumping), `T1021.002` SMB/Windows Admin Shares, and `T1569.002` Service Execution.

This immediately helps a detection engineer ask the right questions, such as which telemetry can reveal this activity on Windows, which process relationships matter, which command-line patterns are meaningful, which parent-child process chains are suspicious, and which data sources are required if they are not already being collected.

Another major benefit of ATT&CK is that it helps detection engineers build detections around behavior rather than fragile indicators of compromise. As discussed earlier when covering the `Pyramid of Pain`, a hash-based detection may identify a single sample, and a domain-based detection may identify a single command-and-control server, but both can be changed very quickly by an adversary. ATT&CK promotes detections that remain effective even when those superficial indicators change, meaning they operate higher up the Pyramid.

---

## Accessing ATT&CK Data Programmatically

It is possible to interact with ATT&CK programmatically through the [attackcti](https://attackcti.com/intro.html) library. `attackcti` is built on top of ATT&CK data published as STIX and accessed through a public TAXII server. It uses the [cti-python-stix2](https://github.com/oasis-open/cti-python-stix2) and [cti-taxii-client](https://github.com/oasis-open/cti-taxii-client) packages to work with STIX and TAXII, respectively.

- [STIX](https://www.anomali.com/glossary/stix-taxii#what-is-stix) stands for Structured Threat Information Expression. It is the data model and language used to represent threat intelligence in a standardized way, including indicators, malware, threat actors, campaigns, observed data, and the relationships between them.

- [TAXII](https://www.anomali.com/glossary/stix-taxii#what-is-taxii) stands for Trusted Automated eXchange of Intelligence Information. It is the transport mechanism and protocol used to share that intelligence between systems.

The [attack-stix-data](https://github.com/mitre-attack/attack-stix-data) repository publishes each ATT&CK domain as a STIX 2.1 bundle. ATT&CK maps its concepts to both standard STIX object types and ATT&CK-specific custom object types, which makes it possible to query ATT&CK as structured graph data rather than treating it as a collection of static web pages.

---
## ATT&CK STIX Object Mapping

Under the hood, ATT&CK is not just a website. [It is published as structured STIX 2.1 data](https://mitre-attack.github.io/attack-data-model/schemas/), which means ATT&CK concepts are represented as typed objects with fields, IDs, timestamps, references, and relationships that tools can query programmatically. There's a STIX 2.1 JSON collection for each of the `Enterprise`, `Mobile`, and `ICS` domains.

Within the STIX 2.1 representation of ATT&CK, some concepts map directly to standard object types: techniques become `attack-pattern` objects, campaigns become `campaign` objects, threat groups become `intrusion-set` objects, mitigations become `course-of-action` objects, and software becomes either `malware` or `tool` objects. Concepts that have no standard STIX equivalent are instead defined as custom object types prefixed with `x-mitre-`, such as `x-mitre-tactic` for tactics, `x-mitre-matrix` for matrices, and for detection work specifically, `x-mitre-data-source` and `x-mitre-data-component`.

A Data Source is a broad category of telemetry, such as "Process" or "Network Traffic", while a Data Component is a more precise subdivision within it, for example "Process Creation" under "Process". Together they replaced the older approach where techniques simply carried a flat list of strings in a field called `x_mitre_data_sources`, making relationships between telemetry and techniques explicit and queryable.

This is also why libraries such as [attackcti](https://attackcti.com/intro.html) are useful. `attackcti` lets you work with ATT&CK data programmatically as structured Python objects instead of scraping the website manually. A more accurate caveat is that ATT&CK's detection model has expanded with **Detection Strategies** and **Analytics** (starting with ATT&CK v18), while **Data Sources** and **Data Components** still remain part of the ATT&CK data model rather than being removed or replaced outright. 

The [STIX Domain Objects](https://mitre-attack.github.io/attack-data-model/schemas/) page documents the schema definitions used by the ATT&CK Data Model. It shows how ATT&CK concepts are represented as either standard STIX object types or ATT&CK-specific custom object types, and it also notes important details such as STIX version support and object-specific usage constraints.

| ATT&CK Concept     | STIX Object Type             | Notes                                                                                                                                                               |
| ------------------ | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Analytic           | `x-mitre-analytic`           | ATT&CK-specific custom STIX object.                                                                                                                                 |
| Asset              | `x-mitre-asset`              | ATT&CK-specific custom STIX object.                                                                                                                                 |
| Campaign           | `campaign`                   | Available in both STIX 2.0 and STIX 2.1.                                                                                                                            |
| Collection         | `x-mitre-collection`         | Added with ATT&CK's move to STIX 2.1. Not available in the STIX 2.0 dataset.                                                                                        |
| Data Component     | `x-mitre-data-component`     | ATT&CK-specific custom STIX object.                                                                                                                                 |
| Data Source        | `x-mitre-data-source`        | ATT&CK-specific custom STIX object.                                                                                                                                 |
| Detection Strategy | `x-mitre-detection-strategy` | ATT&CK-specific custom STIX object.                                                                                                                                 |
| Group              | `intrusion-set`              | Available in both STIX 2.0 and STIX 2.1.                                                                                                                            |
| Identity           | `identity`                   | Available in both STIX 2.0 and STIX 2.1. Used through `created_by_ref` and `x_mitre_modified_by_ref` to identify the creator and most recent modifier of an object. |
| Matrix             | `x-mitre-matrix`             | ATT&CK-specific custom STIX object.                                                                                                                                 |
| Mitigation         | `course-of-action`           | Available in both STIX 2.0 and STIX 2.1.                                                                                                                            |
| Software           | `malware` or `tool`          | Available in both STIX 2.0 and STIX 2.1. ATT&CK models software using one of these two standard STIX object types, depending on the nature of the software.         |
| Tactic             | `x-mitre-tactic`             | ATT&CK-specific custom STIX object.                                                                                                                                 |
| Technique          | `attack-pattern`             | Available in both STIX 2.0 and STIX 2.1.                                                                                                                            |

### Interacting with ATT&CK over `attackcti`

We will now look at how to interact with the up-to-date ATT&CK content available in STIX through the public TAXII server using the Python `attackcti` library.

First, install the required Python packages using `pip`:

```shell
pip install attackcti requests taxii2-client
```

To inspect the main methods exposed by `attackcti`, you can instantiate an `attack_client` object and list all of its public attributes. In this snippet, `dir(c)` returns every attribute exposed by the object, and the list comprehension removes internal attributes that start with `_`.

```shell
python3 -c "from attackcti import attack_client; c=attack_client(); print([x for x in dir(c) if not x.startswith('_')])"

['COMPOSITE_DS', 'TC_ENTERPRISE_SOURCE', 'TC_ICS_SOURCE', 'TC_MOBILE_SOURCE', 'enterprise', 'export_groups_navigator_layers', 'from_attack_stix_data', 'from_local', 'from_taxii', 'get_analytics', 'get_analytics_by_technique', 'get_attack', 'get_campaign_by_alias', 'get_campaigns', 'get_campaigns_since_time', 'get_data_components', 'get_data_components_by_technique', 'get_data_components_by_technique_via_analytics', 'get_data_sources', 'get_detection_strategies', 'get_detection_strategies_by_technique', 'get_enterprise', 'get_enterprise_campaigns', 'get_enterprise_data_components', 'get_enterprise_data_sources', 'get_enterprise_groups', 'get_enterprise_malware', 'get_enterprise_mitigations', 'get_enterprise_relationships', 'get_enterprise_tactics', 'get_enterprise_techniques', <SNIP>]
```

In the output above, we can observe several functions that can be invoked after instantiating an `attack_client` object. The following table illustrates what some of these functions allow you to do:

| Function | Purpose |
|---|---|
| [attack_client()](https://attackcti.com/playground/8-Lookup_Functions.html#initialize-att-ck-client-variable) | Initializes the ATT&CK client and connects to the MITRE ATT&CK STIX/TAXII server. |
| [get_enterprise()](https://attackcti.com/playground/2-Collect_Matrix_Specific_Functions.html#collect-enterprise-att-ck) | Retrieves all Enterprise ATT&CK objects at once (techniques, groups, malware, mitigations, relationships, tactics, etc.) as a keyed dictionary. |
| [get_enterprise_techniques()](https://attackcti.com/playground/2-Collect_Matrix_Specific_Functions.html?highlight=get_enterprise_techniques#collect-enterprise-techniques) | Retrieves all Enterprise techniques and sub-techniques (`attack-pattern`). |
| [get_enterprise_tactics()](https://attackcti.com/playground/2-Collect_Matrix_Specific_Functions.html#collect-enterprise-tactics) | Retrieves Enterprise tactics such as Execution, Persistence, Credential Access, etc. |
| [get_enterprise_groups()](https://attackcti.com/playground/2-Collect_Matrix_Specific_Functions.html?highlight=get_enterprise_groups#collect-enterprise-groups) | Retrieves adversary groups (intrusion sets) in Enterprise ATT&CK. |
| [get_enterprise_malware()](https://attackcti.com/playground/2-Collect_Matrix_Specific_Functions.html?highlight=get_enterprise_malware#collect-enterprise-malware) | Retrieves malware objects associated with Enterprise ATT&CK. |
| [get_enterprise_mitigations()](https://attackcti.com/playground/2-Collect_Matrix_Specific_Functions.html?highlight=get_enterprise_mitigations#collect-enterprise-mitigations) | Retrieves mitigation objects (`course-of-action`) mapped to techniques. |
| [get_enterprise_relationships()](https://attackcti.com/playground/2-Collect_Matrix_Specific_Functions.html?highlight=get_enterprise_relationships#collect-enterprise-relationships) | Retrieves all STIX relationship objects in Enterprise ATT&CK (e.g., `uses`, `detects`, `mitigates`) linking groups, malware, techniques, and data components. |
| [get_enterprise_data_sources()](https://attackcti.com/playground/2-Collect_Matrix_Specific_Functions.html#collect-enterprise-data-sources) | Retrieves data source objects scoped to Enterprise ATT&CK. |
| [get_techniques()](https://attackcti.com/playground/1-Collect_All_Functions.html#get-all-techniques) | Retrieves all techniques across all ATT&CK matrices at once. |
| [get_groups()](https://attackcti.com/playground/1-Collect_All_Functions.html#get-all-groups) | Retrieves all groups across all ATT&CK matrices at once. |
| [get_software()](https://attackcti.com/playground/1-Collect_All_Functions.html#get-all-software) | Retrieves all software (malware and tools) across all ATT&CK matrices. |
| [get_relationships()](https://attackcti.com/playground/1-Collect_All_Functions.html#get-all-relationships) | Retrieves all STIX relationship objects across all ATT&CK matrices. |
| [get_data_sources()](https://attackcti.com/playground/1-Collect_All_Functions.html?highlight=get_data_sources#get-all-data-sources) | Retrieves all ATT&CK data source objects. |
| [get_data_components()](https://attackcti.com/playground/1-Collect_All_Functions.html?highlight=get_data_components#get-all-data-components) | Retrieves all ATT&CK data component objects. |
| [get_campaigns()](https://attackcti.com/playground/9-Explore_Campaigns.html?highlight=get_campaigns#get-all-campaigns) | Retrieves ATT&CK campaign objects describing adversary operations. |
| [get_campaign_by_alias()](https://attackcti.com/playground/9-Explore_Campaigns.html?highlight=get_campaign_by_alias#get-campaign-by-alias) | Retrieves a campaign by alias or alternative name. |
| [get_campaigns_since_time()](https://attackcti.com/playground/9-Explore_Campaigns.html?highlight=get_campaigns_since_time#get-campaigns-since) | Retrieves campaigns updated after a specific timestamp for delta tracking. |
| [get_ics_techniques()](https://attackcti.com/playground/2-Collect_Matrix_Specific_Functions.html?highlight=get_ics_techniques#collect-ics-techniques) | Retrieves ICS ATT&CK techniques for OT and SCADA environments. |
| [export_groups_navigator_layers()](https://attackcti.com/playground/7-Export_Groups_Navigator_Layers.html?highlight=export_groups_navigator_layers#create-navigator-group-layer-files-automatic) | Exports ATT&CK group mappings into <a href="https://mitre-attack.github.io/attack-navigator/">MITRE ATT&CK Navigator</a> layer format. |

---
## Enumerating ATT&CK Tactics and Techniques with `attackcti` 

Let us now look at practical examples of using the library directly from the command line to perform various tasks to retrieve up-to-date data from ATT&CK.

#### List all tactic names


This command calls [get_tactics()](https://mitreattack-python.readthedocs.io/en/latest/mitre_attack_data/mitre_attack_data.html#mitreattack.stix20.MitreAttackData.get_tactics) to retrieve all ATT&CK tactics, extracts the `name` field from each entry, removes duplicates with `set(...)`, and then sorts the resulting list alphabetically.

```shell
python3 -c "from attackcti import attack_client; c=attack_client(); print(sorted(set(t['name'] for t in c.get_tactics())))"

['Collection', 'Command and Control', 'Credential Access', 'Defense Evasion', 'Defense Impairment', 'Discovery', 'Evasion', 'Execution', 'Exfiltration', 'Impact', 'Impair Process Control', 'Inhibit Response Function', 'Initial Access', 'Lateral Movement', 'Network Effects', 'Persistence', 'Privilege Escalation', 'Reconnaissance', 'Remote Service Effects', 'Resource Development', 'Stealth']
```

#### List tactic shortnames

This command also queries all tactics, but instead of printing their display names, it extracts the [x_mitre_shortname](https://mitreattack-python.readthedocs.io/en/latest/mitre_attack_data/custom_objects.html#mitreattack.stix20.Tactic) field, which is the short identifier used in ATT&CK mappings and URLs.


```shell
python3 -c "from attackcti import attack_client; c=attack_client(); print(sorted(set(t.get('x_mitre_shortname') for t in c.get_tactics() if t.get('x_mitre_shortname'))))"

['collection', 'command-and-control', 'credential-access', 'defense-evasion', 'defense-impairment', 'discovery', 'evasion', 'execution', 'exfiltration', 'impact', 'impair-process-control', 'inhibit-response-function', 'initial-access', 'lateral-movement', 'network-effects', 'persistence', 'privilege-escalation', 'reconnaissance', 'remote-service-effects', 'resource-development', 'stealth']
```

#### List tactic names with their ATT&CK tactic shortnames

This variation prints both the human-readable tactic name and its corresponding ATT&CK shortname as tuples, which is useful when you want to map the two directly.

```shell
python3 -c "from attackcti import attack_client; c=attack_client(); print(sorted((t['name'], t.get('x_mitre_shortname')) for t in c.get_tactics() if t.get('x_mitre_shortname')))"

[('Collection', 'collection'), ('Command and Control', 'command-and-control'), ('Credential Access', 'credential-access'), ('Defense Evasion', 'defense-evasion'), ('Defense Impairment', 'defense-impairment'), ('Discovery', 'discovery'), ('Evasion', 'evasion'), ('Execution', 'execution'), ('Exfiltration', 'exfiltration'), ('Impact', 'impact'), ('Impair Process Control', 'impair-process-control'), ('Inhibit Response Function', 'inhibit-response-function'), ('Initial Access', 'initial-access'), ('Lateral Movement', 'lateral-movement'), ('Network Effects', 'network-effects'), ('Persistence', 'persistence'), ('Privilege Escalation', 'privilege-escalation'), ('Reconnaissance', 'reconnaissance'), ('Remote Service Effects', 'remote-service-effects'), ('Resource Development', 'resource-development'), ('Stealth', 'stealth')]
```

#### List only Linux techniques

The next command uses `c.get_techniques()` to enumerate ATT&CK techniques and keeps only those whose `x_mitre_platforms` field includes `Linux`. For each matching technique, it prints the ATT&CK technique ID in `external_references` along with the technique name.

```shell
python3 -c "from attackcti import attack_client; c=attack_client(); print([(t.get('external_references',[{}])[0].get('external_id'), t['name']) for t in c.get_techniques() if 'Linux' in t.get('x_mitre_platforms',[])])"

[('T1205.002', 'Socket Filters'), ('T1560.001', 'Archive via Utility'), ('T1021.005', 'VNC'), ('T1687', 'Exploitation for Defense Impairment'), ('T1113', 'Screen Capture'), ('T1027.011', 'Fileless Storage'), ('T1037', 'Boot or Logon Initialization Scripts'), ('T1557', 'Adversary-in-the-Middle'), ('T1033', 'System Owner/User Discovery'), ('T1132.001', 'Standard Encoding'), ('T1027.009', 'Embedded Payloads'), ('T1556.003', 'Pluggable Authentication Modules'), ('T1056.001', 'Keylogging'), ('T1564.012', 'File/Path Exclusions'), ('T1222.002', 'Linux and Mac Permissions'), ('T1110.001', 'Password Guessing'), ('T1003', 'OS Credential Dumping'), ('T1129', 'Shared Modules'), <SNIP>]
```

#### List only sub-techniques

The following command retrieves all ATT&CK techniques and filters them based on `x_mitre_is_subtechnique`, which marks entries that are sub-techniques instead of top-level techniques. It then prints the ATT&CK ID and name of each matching entry.

```shell
python3 -c "from attackcti import attack_client; c=attack_client(); print([(t.get('external_references',[{}])[0].get('external_id'), t['name']) for t in c.get_techniques() if t.get('x_mitre_is_subtechnique')])"

[('T1055.011', 'Extra Window Memory Injection'), ('T1053.005', 'Scheduled Task'), ('T1205.002', 'Socket Filters'), ('T1560.001', 'Archive via Utility'), ('T1021.005', 'VNC'), ('T1027.011', 'Fileless Storage'), ('T1218.011', 'Rundll32'), ('T1583.007', 'Serverless'), ('T1132.001', 'Standard Encoding'), ('T1027.009', 'Embedded Payloads'), ('T1556.003', 'Pluggable Authentication Modules'), ('T1578.004', 'Revert Cloud Instance'), ('T1596.003', 'Digital Certificates'), ('T1056.001', 'Keylogging'), ('T1564.012', 'File/Path Exclusions'), ('T1222.002', 'Linux and Mac Permissions'), ('T1110.001', 'Password Guessing'), ('T1216.001', 'PubPrn'), ('T1597.002', 'Purchase Technical Data'), ('T1561.002', 'Disk Structure Wipe'), ('T1498.001', 'Direct Network Flood'), ('T1574.007', 'Path Interception by PATH Environment Variable'), ('T1213.002', 'Sharepoint'), ('T1588.007', 'Artificial Intelligence'), ('T1564.008', 'Email Hiding Rules'), ('T1491.002', 'External Defacement'), ('T1027.013', 'Encrypted/Encoded File'), ('T1590.005', 'IP Addresses'), ('T1499.001', 'OS Exhaustion Flood'), ('T1546.013', 'PowerShell Profile'), ('T1059.007', 'JavaScript'), ('T1685.003', 'Modify or Spoof Tool UI'), ('T1590.002', 'DNS'), ('T1485.001', 'Lifecycle-Triggered Deletion'), ('T1546.006', 'LC_LOAD_DYLIB Addition'), ('T1053.007', 'Container Orchestration Job'), ('T1568.002', 'Domain Generation Algorithms'), ('T1036.007', 'Double File Extension'), ('T1548.002', 'Bypass User Account Control'), ('T1496.003', 'SMS Pumping'), ('T1016.001', 'Internet Connection Discovery'), ('T1548.003', 'Sudo and Sudo Caching'), ('T1685.001', 'Disable or Modify Windows Event Log'), ('T1560.003', 'Archive via Custom Method'), <SNIP>]
```

### List techniques mapped to a specific tactic

To list the techniques associated with the [credential-access](https://attack.mitre.org/tactics/TA0006/) tactic, the command first calls `c.get_techniques()` to retrieve all techniques, then filters them by checking whether any entry in `kill_chain_phases` has a `phase_name` that matches the value stored in the `tactic` variable. For each matching technique, it prints a tuple containing the ATT&CK technique ID and the technique name. The technique ID is taken from `external_references` by iterating through the list and returning the first `external_id` value it finds.

```shell
python3 -c "from attackcti import attack_client; c=attack_client(); tactic='credential-access'; print([(next((r.get('external_id') for r in t.get('external_references', []) if r.get('external_id')), None), t['name']) for t in c.get_techniques() if any(k.get('phase_name') == tactic for k in t.get('kill_chain_phases', []))])"

[('T1557', 'Adversary-in-the-Middle'), ('T1556.003', 'Pluggable Authentication Modules'), ('T1056.001', 'Keylogging'), ('T1110.001', 'Password Guessing'), ('T1003', 'OS Credential Dumping'), ('T1539', 'Steal Web Session Cookie'), ('T1003.002', 'Security Account Manager'), ('T1552.005', 'Cloud Instance Metadata API'), ('T1555.002', 'Securityd Memory'), ('T1110.002', 'Password Cracking'), ('T1555.001', 'Keychain'), ('T1003.004', 'LSA Secrets'), ('T1606.002', 'SAML Tokens'), ('T1003.007', 'Proc Filesystem'), ('T1555.005', 'Password Managers'), ('T1040', 'Network Sniffing'), ('T1552.002', 'Credentials in Registry'), ('T1556.002', 'Password Filter DLL'), ('T1558.005', 'Ccache Files'), ('T1558.004', 'AS-REP Roasting'), ('T1558', 'Steal or Forge Kerberos Tickets'), ('T1555', 'Credentials from Password Stores'), ('T1552', 'Unsecured Credentials'), ('T1557.004', 'Evil Twin'), ('T1556.007', 'Hybrid Identity'), ('T1555.003', 'Credentials from Web Browsers'), ('T1557.003', 'DHCP Spoofing'), ('T1552.004', 'Private Keys'), ('T1557.001', 'Name Resolution Poisoning and SMB Relay'), ('T1003.001', 'LSASS Memory'), ('T1110.003', 'Password Spraying'), ('T1056.003', 'Web Portal Capture'), ('T1003.005', 'Cached Domain Credentials'), ('T1558.001', 'Golden Ticket'), ('T1649', 'Steal or Forge Authentication Certificates'), ('T1552.003', 'Shell History'), ('T1552.001', 'Credentials In Files'), ('T1606.001', 'Web Cookies'), ('T1528', 'Steal Application Access Token'), ('T1552.006', 'Group Policy Preferences'), ('T1556.008', 'Network Provider DLL'), <SNIP>
```

You can replace `credential-access` with any other tactic shortname, such as `execution`, `persistence`, or `lateral-movement`.

### Techniques used by [Mimikatz (S0002)](https://attack.mitre.org/software/S0002/)

`attackcti` can also be used to query the ATT&CK techniques tied to a specific artifact. In this example, the goal is to retrieve the techniques associated with [Mimikatz](https://attack.mitre.org/software/S0002/) (`S0002`). After creating the client, the [get_object_by_attack_id](https://github.com/mitre-attack/mitreattack-python/blob/main/examples/get_object_by_attack_id.py) function is used to retrieve the related techniques, which are then iterated over to extract their names. As expected, the output includes several well-known Mimikatz techniques, such as `Golden Ticket`, `Credentials from Password Stores`, `Silver Ticket`, and `DCSync`.

```shell
python3 -c "from attackcti import attack_client; c=attack_client.from_attack_stix_data(); s=c.get_object_by_attack_id('tool','S0002'); print([t['name'] for t in c.get_techniques_used_by_software(s)])"

['Security Account Manager', 'LSA Secrets', 'Credentials from Password Stores', 'Security Support Provider', 'Rogue Domain Controller', 'Credentials from Web Browsers', 'Private Keys', 'LSASS Memory', 'Golden Ticket', 'Pass the Ticket', 'Steal or Forge Authentication Certificates', 'Account Manipulation', 'SID-History Injection', 'Silver Ticket', 'Windows Credential Manager', 'Pass the Hash', 'DCSync']
```

This is useful when you already know the malware or tool and want to pivot to the ATT&CK techniques linked to it.

### Techniques used by APT29 (`G0016`)

This kind of query is useful when you want to pivot from a threat group to its documented behavior and use that to guide telemetry collection and detection priorities.

```shell
python3 -c "from attackcti import attack_client; c=attack_client.from_attack_stix_data(); g=c.get_object_by_attack_id('intrusion-set','G0016'); print([t['name'] for t in c.get_techniques_used_by_group(g)])"

['Scheduled Task', 'Windows Management Instrumentation', 'Boot or Logon Initialization Scripts', 'Password Guessing', 'External Remote Services', 'Bypass User Account Control', 'Internet Connection Discovery', 'Security Account Manager', 'Match Legitimate Resource Name or Location', 'Digital Certificates', 'LSA Secrets', 'Malware', 'Malicious File', 'Spearphishing Link', 'Spearphishing Attachment', 'Disable or Modify Cloud Log', 'Data from Local System', 'Cloud Accounts', 'Email Accounts', 'Exploit Public-Facing Application', 'Timestomp', 'Hybrid Identity', 'Vulnerability Scanning', 'Cloud API', 'Binary Padding', 'Web Shell', 'Password Spraying', 'External Proxy', 'Accessibility Features', 'Pass the Ticket', 'Dynamic Resolution', 'Steal or Forge Authentication Certificates', 'Device Registration', 'Mark-of-the-Web Bypass', 'Mshta', 'Cloud Services', 'Web Services', 'Steal Application Access Token', 'Cloud Account', 'Windows Management Instrumentation Event Subscription', 'Multi-Factor Authentication Request Generation', 'PowerShell', 'Registry Run Keys / Startup Folder', 'Trusted Relationship', 'Cloud Account', 'Tool', 'Multi-hop Proxy', 'Valid Accounts', 'Exploitation for Privilege Escalation', 'Remote Email Collection', 'Encrypted Channel', 'Exploitation for Client Execution', 'Domain Fronting', 'Python', 'HTML Smuggling', 'File Deletion', 'Cloud Administration Command', 'RC Scripts', 'Software Packing', 'Ingress Tool Transfer', 'Additional Email Delegate Permissions', 'Hide Infrastructure', 'Malicious Link', 'Cloud Accounts', 'Spearphishing via Service', 'Local Accounts']
```

---
## Detection Strategies and Analytics

[ATT&CK v18 introduced a more behavior-focused detection model](https://medium.com/mitre-attack/attack-v18-8f82d839ee9e), adding [Detection Strategies](https://attack.mitre.org/detectionstrategies/) and [Analytics](https://attack.mitre.org/analytics/) alongside the existing detection guidance built around Data Sources and Data Components. This means each technique and sub-technique can now be mapped not only to relevant telemetry sources but also to higher-level detection guidance and more concrete analytic logic for identifying that behavior in practice.

In ATT&CK v18, Detection Strategies are high-level, behavior-focused descriptions of what defenders should monitor for a given technique or sub-technique. In the example below, we retrieve the detection strategy for technique `T1003.003`, `OS Credential Dumping: NTDS`. The detection strategy highlights monitoring for shadow copy creation, suspicious access to `%SystemRoot%\ntds.dit`, and use of the `ntdsutil.exe` tool or the [Volume Management APIs](https://learn.microsoft.com/en-us/windows/win32/fileio/volume-management-functions).

![](images/module-558-020.png)

Analytics are the concrete detection logic used to implement Detection Strategies. In other words, they describe how the behavior can actually be detected through telemetry. If we look at the analytics behind the detection strategy for `T1003.003`, we find analytic `AN1611`, which recommends monitoring process creation through Security Event ID `4688`, file creation and modification through Sysmon Event IDs `2` and `11`, and volume creation activity through the `VSS` event channel.

![](images/module-558-019.png)

The `Mutable Elements` shown here are the parts of the analytic that defenders are expected to tune or adapt to their own environment, instead of treating them as fixed detection logic.

---

In the following examples, we use the [mitreattack-python](https://pypi.org/project/mitreattack-python/1.2.0/) library, which provides another way to interact with ATT&CK and retrieve these detection strategies and analytics programmatically.

While `attackcti` is a *lightweight* Python client mainly intended for accessing live MITRE ATT&CK data directly from the public `TAXII`/`STIX` feed, which allows users to query and retrieve up-to-date threat intelligence objects without working too much with the underlying `STIX` structure, [mitreattack-python](https://github.com/mitre-attack/mitreattack-python) is a more complete and modular toolkit built for offline or programmatic use with ATT&CK datasets. It offers higher-level capabilities for parsing `STIX` data, traversing relationships, comparing versions, exporting data to formats such as Excel, and integrating ATT&CK into analysis workflows and supporting tools. In short, `attackcti` mainly acts as a data access client for real-time ATT&CK content, while `mitreattack-python` is a broader framework for deeper analysis and manipulation of ATT&CK data structures and datasets.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Please note that the <code>mitreattack-python</code> library currently only supports STIX 2.0.</p>
    </div>
</div>

```shell
pip install mitreattack-python
```

In the next examples, we will use a script built on top of `mitreattack-python` to collect detection strategies, specifically objects of type `x-mitre-detection-strategy-*`, related to a given technique. The `detection_strategies.py` script lets us do exactly that.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The full source code of <code>detection_strategies.py</code> is available at the end of this section and in the module resources.</p>
    </div>
</div>

The script retrieves detection strategies and their linked analytics for the specified technique ID. It also lets you adjust the domain and ATT&CK version as needed. By default, the domain is set to `enterprise`, and the ATT&CK version is set to `19.1`.

```shell
python3 detection_strategies.py
usage: detection_strategies.py [-h] [--domain DOMAIN] [--version VERSION] technique_id
detection_strategies.py: error: the following arguments are required: technique_id
```

#### `T1548`: Abuse Elevation Control Mechanism

Here, we retrieve the detection strategies for the technique `T1548`. The output returns the following analytics: `AN0975`, `AN0976`, `AN0977`, `AN0978`, and `AN0979`.

```shell
python3 detection_strategies.py T1548
Technique: T1548 | Abuse Elevation Control Mechanism

Detection Strategy: DET0345 | Detection Strategy for Abuse Elevation Control Mechanism (T1548)
STIX ID: x-mitre-detection-strategy--9646aa18-4ebf-43c8-bf4c-670063bc5ef8
Description: [empty in STIX object]

  Linked analytics:
  - AN0975 | Analytic 0975
    Description: Correlate registry modifications (e.g., UAC bypass registry keys), unusual parent-child process relationships (e.g., control.exe spawning cmd.exe), and unsigned elevated process executions with non-standard tokens or elevation flags.
  - AN0978 | Analytic 0978
    Description: Monitor for unexpected privilege elevation operations via SAML assertion manipulation, role injection, or changes to identity mappings that result in access escalation.
  - AN0976 | Analytic 0976
    Description: Monitor audit logs for setuid/setgid bit changes, executions where UID ≠ EUID (indicative of sudo or privilege escalation), and high-integrity binaries launched by unprivileged users.
  - AN0979 | Analytic 0979
    Description: Detect sudden privilege escalations such as IAM role changes, user-assigned privilege boundaries, or elevation via assumed roles beyond normal behavior.
  - AN0977 | Analytic 0977
    Description: Detect execution of `/usr/libexec/security_authtrampoline` or use of AuthorizationExecuteWithPrivileges API, and monitor process lineage for unusual launches of GUI apps with escalated privileges.
--------------------------------------------------------------------------------
```

#### Sub-technique example: `T1548.001` Setuid and Setgid

The script works with sub-techniques as well, as shown here with sub-technique `T1548.001`.

```shell
python3 detection_strategies.py T1548.001
Technique: T1548.001 | Setuid and Setgid

Detection Strategy: DET0110 | Setuid/Setgid Privilege Abuse Detection (Linux/macOS)
STIX ID: x-mitre-detection-strategy--bc8cd246-1521-4643-a07e-428d45093b38
Description: [empty in STIX object]

  Linked analytics:
  - AN0308 | Analytic 0308
    Description: Observation of chmod commands setting setuid/setgid bits, paired with launch of binaries under elevated execution context (e.g., root-owned binaries launched by unprivileged users).
  - AN0307 | Analytic 0307
    Description: Correlation of chmod operations setting setuid/setgid bits followed by privileged process execution (EUID != UID), especially from user-writable or abnormal paths.
--------------------------------------------------------------------------------
```

#### Sub-technique example: `T1548.002` Bypass User Account Control

```shell
python3 detection_strategies.py T1548.002
Technique: T1548.002 | Bypass User Account Control

Detection Strategy: DET0388 | Detection Strategy for T1548.002 Bypass User Account Control (UAC)
STIX ID: x-mitre-detection-strategy--d6619253-10cd-4b90-84b5-364c418d2484
Description: [empty in STIX object]

  Linked analytics:
  - AN1094 | Analytic 1094
    Description: Detects a multi-event behavior chain involving UAC bypass attempts via known auto-elevated binaries (e.g., eventvwr.exe, sdclt.exe), unauthorized Registry changes to UAC-related keys, and anomalous process execution with elevated privileges but lacking standard parent-child lineage. Suspicious patterns include invocation of auto-elevated COM objects or manipulation of isolatedCommand Registry entries without consent prompts.
--------------------------------------------------------------------------------
```


---

Querying ATT&CK programmatically via STIX/TAXII, as we have seen throughout this section, drastically improves the day-to-day work of a detection engineer. Rather than manually browsing the website to identify techniques associated with a specific telemetry source, or which threat groups use a certain tool, those questions can be automated directly within pipelines. 

This makes it possible, for example, to automatically `generate lists of techniques covered or not covered by existing detection rules`, to `prioritize the development of new detection rules and logic` based on groups targeting a specific sector, or to `maintain a coverage map` that updates itself with every new ATT&CK release without any manual intervention, and much more.

---

### Sources

<details>
  <summary>Click here to display the source of <code>detection_strategies.py</code></summary>

```python
import argparse
import atexit
import json
import os
import tempfile

import requests
from mitreattack.stix20 import MitreAttackData

BASE = "https://raw.githubusercontent.com/mitre-attack/attack-stix-data/master"
_TEMP_FILES = []

# _cleanup_temp_files is a helper function that deletes any temporary files created during the script's execution. No leftover files remain after the script finishes.
def _cleanup_temp_files():
    for path in _TEMP_FILES:
        try:
            os.unlink(path)
        except OSError:
            pass

# Register the cleanup function to run when the script exits, ensuring that any temporary files created during execution are removed.
atexit.register(_cleanup_temp_files)


# load_attack downloads a STIX bundle from the MITRE ATT&CK GitHub repository and saves it to a local file, then loads it using MitreAttackData.
# Default domain is set to "enterprise-attack" and default version is "19.1", but these can be overridden via command-line arguments.
# The function returns a MitreAttackData object that can be used to query the ATT&CK data -> https://mitreattack-python.readthedocs.io/en/latest/mitre_attack_data/mitre_attack_data.html
def load_attack(domain="enterprise-attack", version="19.1"):
    url = f"{BASE}/{domain}/{domain}-{version}.json"
    r = requests.get(url, timeout=60)
    r.raise_for_status()
    bundle = r.json()

    with tempfile.NamedTemporaryFile(
        mode="w",
        suffix=".json",
        delete=False,
        encoding="utf-8",
    ) as f:
        json.dump(bundle, f)
        temp_path = f.name

    _TEMP_FILES.append(temp_path)
    return MitreAttackData(temp_path)


# clean filters out revoked and deprecated STIX objects from a list of objects.
# x_mitre_deprecated indicates that an object is deprecated and should not be used, while revoked means it has been withdrawn from use.
def clean(objects):
    return [
        o for o in objects
        if o
        and not o.get("revoked", False)
        and not o.get("x_mitre_deprecated", False)
    ]



# attack_id extracts the MITRE ATT&CK ID from a STIX object by looking at its external references.
def attack_id(obj):
    for ref in obj.get("external_references", []):
        if ref.get("source_name") == "mitre-attack":
            return ref.get("external_id")
    return None



# find_by_attack_id looks up a STIX object by its MITRE ATT&CK ID and optionally filters by STIX type.
# get_object_by_attack_id retrieves a single object by its ATT&CK ID.
# https://mitreattack-python.readthedocs.io/en/latest/mitre_attack_data/mitre_attack_data.html#mitreattack.stix20.MitreAttackData.get_object_by_attack_id
def find_by_attack_id(src, ext_id, stix_type=None):
    if not stix_type:
        raise ValueError("stix_type is required")

    obj = src.get_object_by_attack_id(ext_id, stix_type)
    if not obj:
        return None

    if isinstance(obj, list):
        results = clean(obj)
        results = [o for o in results if o.get("type") == stix_type]
        return results[0] if results else None

    if obj.get("revoked", False) or obj.get("x_mitre_deprecated", False):
        return None

    if obj.get("type") != stix_type:
        return None

    return obj


# get_object looks up a STIX object by its STIX ID and returns None if it's revoked or deprecated.
# get_object_by_stix_id retrieves a single object by STIX ID.
# https://mitreattack-python.readthedocs.io/en/latest/mitre_attack_data/mitre_attack_data.html#mitreattack.stix20.MitreAttackData.get_object_by_stix_id
def get_object(src, stix_id):
    try:
        obj = src.get_object_by_stix_id(stix_id)
        if obj and not obj.get("revoked", False) and not obj.get("x_mitre_deprecated", False):
            return obj
    except Exception:
        pass
    return None


# get_detection_strategies_for_ttp finds all detection strategies linked to a given TTP (technique) by looking at relationships in the STIX data.
# get_all_detection_strategies_detecting_all_techniques will returns all detection strategies detecting all techniques, then we filter down to the ones linked to our technique of interest. If that fails, we fall back to looking at relationships directly.
# https://mitreattack-python.readthedocs.io/en/latest/mitre_attack_data/mitre_attack_data.html#mitreattack.stix20.MitreAttackData.get_all_detection_strategies_detecting_all_techniques
def get_detection_strategies_for_ttp(src, ttp_attack_id):
    technique = find_by_attack_id(src, ttp_attack_id, "attack-pattern")
    if not technique:
        raise ValueError(f"Technique {ttp_attack_id} not found")

    strategies = []
    seen = set()

    try:
        mapping = src.get_all_detection_strategies_detecting_all_techniques()
        entries = mapping.get(technique["id"], [])

        for entry in entries:
            ds = entry.get("object")
            if not ds:
                continue
            if ds.get("revoked", False) or ds.get("x_mitre_deprecated", False):
                continue
            if ds["id"] in seen:
                continue
            seen.add(ds["id"])
            strategies.append(ds)

        return technique, strategies
    except Exception:
        pass

    relationships = clean(src.get_objects_by_type("relationship"))

    for rel in relationships:
        other_id = None

        if rel.get("source_ref") == technique["id"]:
            other_id = rel.get("target_ref")
        elif rel.get("target_ref") == technique["id"]:
            other_id = rel.get("source_ref")
        else:
            continue

        other = get_object(src, other_id)
        if not other:
            continue

        if other.get("type") == "x-mitre-detection-strategy":
            if other["id"] in seen:
                continue
            seen.add(other["id"])
            strategies.append(other)

    return technique, strategies



# resolve_analytics takes a detection strategy object and looks up any linked analytics (via x_mitre_analytic_refs) in the STIX data, returning a list of analytic objects.
# get_analytics_by_detection_strategy retrieves analytics linked to a detection strategy, filtering out revoked and deprecated objects. If that fails, we manually look up analytics using the x_mitre_analytic_refs field in the detection strategy object.
# https://mitreattack-python.readthedocs.io/en/latest/mitre_attack_data/mitre_attack_data.html#mitreattack.stix20.MitreAttackData.get_analytics_by_detection_strategy
def resolve_analytics(src, detection_strategy):
    try:
        analytics = src.get_analytics_by_detection_strategy(
            detection_strategy["id"],
            remove_revoked_deprecated=True,
        )
        return clean(analytics)
    except Exception:
        analytics = []
        for analytic_ref in detection_strategy.get("x_mitre_analytic_refs", []):
            analytic = get_object(src, analytic_ref)
            if analytic:
                analytics.append(analytic)
        return analytics


# main is the entry point of the script, which parses command-line arguments, loads the ATT&CK data, retrieves the specified technique and its linked detection strategies, and prints the results to the console.
def main():
    parser = argparse.ArgumentParser(
        description="Retrieve ATT&CK detection strategies for a given technique ID."
    )
    parser.add_argument(
        "technique_id",
        help="ATT&CK technique ID, for example T1003"
    )
    parser.add_argument(
        "--domain",
        default="enterprise-attack",
        help="ATT&CK domain to query, default: enterprise-attack"
    )
    parser.add_argument(
        "--version",
        default="19.1",
        help="ATT&CK STIX bundle version, default: 19.1"
    )

    args = parser.parse_args()

    src = load_attack(args.domain, args.version)
    technique, strategies = get_detection_strategies_for_ttp(src, args.technique_id)

    print(f"Technique: {attack_id(technique)} | {technique['name']}")
    print()

    if not strategies:
        print("No detection strategies found.")
        return

    for ds in strategies:
        print(f"Detection Strategy: {attack_id(ds)} | {ds.get('name')}")
        print(f"STIX ID: {ds.get('id')}")
        print(f"Description: {ds.get('description') or '[empty in STIX object]'}")
        print()

        analytics = resolve_analytics(src, ds)
        if not analytics:
            print("  No linked analytics found.")
        else:
            print("  Linked analytics:")
            for an in analytics:
                print(f"  - {attack_id(an)} | {an.get('name')}")
                print(f"    Description: {an.get('description', '').strip() or '[empty]'}")
        print("-" * 80)


if __name__ == "__main__":
    main()
```

</details>

<br>

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For the questions below, you can use PwnBox to run your queries and execute any scripts if needed.</p>
    </div>
</div>


# MITRE Cyber Analytics Repository (CAR)
---

[MITRE Cyber Analytics Repository (CAR)](https://github.com/mitre-attack/car), or simply CAR, is a MITRE knowledge base of detection analytics mapped to the MITRE ATT&CK framework. It is intended to help detection engineers translate ATT&CK-defined adversary behavior into concrete detections. Compared to the detection strategies and analytics documented in MITRE ATT&CK v18, CAR provides deeper practical value for detection engineering by offering validated and well-documented analytics, including tool-specific implementations for platforms such as Splunk and EQL. It also explains the theory behind each analytic, the rationale for its design, the ATT&CK tactics and techniques it maps to, the relevant information domain, pseudocode, and, in many cases, unit tests that can be used to validate or trigger the detection. In addition, CAR helps detection engineers identify the data sources and sensors required to detect a given behavior.

CAR takes what ATT&CK maps at a high level and turns it into actual detection logic you can test and deploy. A good example of this is [CAR-2021-05-011](https://car.mitre.org/analytics/CAR-2021-05-011/), which covers remote thread injection into LSASS.

![](images/module-558-022.png)

At the top of the page, the analytic is identified by its unique CAR ID and title, and it immediately states the core detection idea in plain language. In this case, it highlights that an adversary may create a remote thread in the `LSASS` process as part of credential-dumping activity.

You will also find a D3FEND mapping that links the analytic to a defensive technique. In this example, the associated D3FEND technique is [D3-SCA: System Call Analysis](https://d3fend.mitre.org/technique/d3f:SystemCallAnalysis/), since this CAR analytic is fundamentally focused on detecting a low-level operating system action.

A central part of the page is the implementation section, where CAR moves from concept to execution:

![](images/module-558-021.png)

In this example, the first implementation is provided as CAR-native pseudocode, which expresses the detection logic in an abstract, <u>tool-independent way</u>: search for remote thread creation events, then filter those whose raw event output references `LSASS`. CAR also provides a Splunk implementation of this detection query that relies on [Sysmon Event ID 8 (`CreateRemoteThread`)](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90008) and specifically filters on `TargetImage=lsass.exe`, then aggregates the results with `stats`.

CAR also provides unit tests that show how the analytic can be validated in practice. In this case, CAR suggests replaying a dataset through [Splunk Attack Range](https://github.com/splunk/attack_range) or triggering the behavior with [Invoke-AtomicRedTeam](https://github.com/redcanaryco/invoke-atomicredteam) using the atomic test `T1003.001`. This makes it possible to verify whether the analytic fires correctly in a lab or other controlled environment.

---
## Programmatic Interaction with CAR


The file [https://car.mitre.org/data/analytics.json](https://car.mitre.org/data/analytics.json) is the JSON catalog of MITRE CAR analytics. This file exposes a structured list of detections from the Cyber Analytics Repository, so they can be consumed programmatically by a script, tool, or integration, instead of requiring each HTML page to be parsed individually.

In this file, we can see a root object named `analytics`, which contains a collection of entries. Each entry represents a CAR analytic and includes, at a minimum, its short name (`shortName`), its CAR identifier (`name`), the data fields required for the detection (`fields`), and the ATT&CK mapping in `attack`, including the tactics, the associated technique, and the coverage level (`coverage`).

```shell
curl -s https://car.mitre.org/data/analytics.json | jq . | head -n 30
{
  "analytics": [
    {
      "shortName": "Credentials in Files & Registry",
      "name": "CAR-2020-09-004",
      "fields": [
        "process/create/command_line"
      ],
      "attack": [
        {
          "tactics": [
            "Credential Access"
          ],
          "technique": "Technique/T1552",
          "coverage": "Low"
        }
      ]
    },
    {
      "shortName": "Service Binary Modifications",
      "name": "CAR-2014-02-001",
      "fields": [
        "file/create/file_path",
        "file/create/image_path",
        "process/create/image_path",
        "process/create/parent_exe"
      ],
      "attack": [
        {
          "tactics": [
```

#### Get all ATT&CK techniques that are covered by MITRE CAR:

From this JSON file, we can extract the full list of ATT&CK techniques referenced by CAR analytics from the `attack` field present in each `attack` entry.

```shell
curl -s https://car.mitre.org/data/analytics.json | jq '[.analytics[].attack[].technique | ltrimstr("Technique/")] | unique | sort'

[
  "T1003",
  "T1007",
  "T1010",
  "T1012",
  "T1016",
  "T1018",
  "T1021",
  "T1029",
  "T1033",
  "T1036",
  "T1037",
  "T1039",
  "..."
]
```

#### Get all CARs for a specific ATT&CK Technique ID

We can also retrieve the full set of CARs associated with a specific technique. In the following example, we search for the CARs related to [T1003 (OS Credential Dumping)](https://attack.mitre.org/techniques/T1003/). Here, `--arg tech "T1003"` creates a `jq` variable containing the technique being searched for, and then `.analytics[]` iterates over every analytic and rebuilds, for each one, a small object containing its CAR identifier (`.name`), its `shortName`, and an `attack` array restricted to the entries whose `technique` field, once normalized with `ltrimstr("Technique/")`, matches `T1003`. Analytics that do not match this technique are then removed by the command. For `T1003`, we therefore recover CARs such as `Credential Dumping via Mimikatz`, `MiniDump of LSASS`, `Suspicious Arguments`, and `Lsass Process Dump via Procdump`.

```shell
curl -s https://car.mitre.org/data/analytics.json | jq --arg tech "T1003" '.analytics[] | {car: .name, shortName, attack: [.attack[] | select((.technique | ltrimstr("Technique/")) == $tech) | {technique: (.technique | ltrimstr("Technique/")), tactics, coverage}]} | select(.attack | length > 0)'

{
  "car": "CAR-2019-04-004",
  "shortName": "Credential Dumping via Mimikatz",
  "attack": [
    {
      "technique": "T1003",
      "tactics": [
        "Credential Access"
      ],
      "coverage": "Low"
    }
  ]
}
{
  "car": "CAR-2020-05-001",
  "shortName": "MiniDump of LSASS",
  "attack": [
    {
      "technique": "T1003",
      "tactics": [
        "Credential Access"
      ],
      "coverage": "Low"
    }
  ]
}
{
  "car": "CAR-2013-07-001",
  "shortName": "Suspicious Arguments",
  "attack": [
    {
      "technique": "T1003",
      "tactics": [
        "Credential Access"
      ],
      "coverage": "Low"
    }
  ]
}
{
  "car": "CAR-2019-08-002",
  "shortName": "Active Directory Dumping via NTDSUtil",
  "attack": [
    {
      "technique": "T1003",
      "tactics": [
        "Credential Access"
      ],
      "coverage": "Low"
    }
  ]
}
{
  "car": "CAR-2021-05-011",
  "shortName": "Create Remote Thread into LSASS",
  "attack": [
    {
      "technique": "T1003",
      "tactics": [
        "Credential Access"
      ],
      "coverage": "Moderate"
    }
  ]
}
{
  "car": "CAR-2019-07-002",
  "shortName": "Lsass Process Dump via Procdump",
  "attack": [
    {
      "technique": "T1003",
      "tactics": [
        "Credential Access"
      ],
      "coverage": "Low"
    }
  ]
}
{
  "car": "CAR-2013-04-002",
  "shortName": "Quick execution of a series of suspicious commands",
  "attack": [
    {
      "technique": "T1003",
      "tactics": [
        "Credential Access"
      ],
      "coverage": "Low"
    }
  ]
}
{
  "car": "CAR-2019-08-001",
  "shortName": "Credential Dumping via Windows Task Manager",
  "attack": [
    {
      "technique": "T1003",
      "tactics": [
        "Credential Access"
      ],
      "coverage": "Low"
    }
  ]
}
```

#### Gather Detection Rules for a Specific CAR

As detection engineers, we can use CAR to support our work when developing detection queries for identified techniques. In the following example, we want to retrieve the detection queries that have already been developed and are available for detecting registry key modifications or other queries to counter persistence attempts, for example. When you searched for the CARs associated with ATT&CK techniques such as `Boot or Logon Autostart Execution (T1547)`, `Modify Registry (T1112)`, or `Query Registry (T1012)`, you found that the CAR `Reg.exe called from Command Shell (CAR-2013-03-001)` appeared in the output:

```shell
curl -s https://car.mitre.org/data/analytics.json | jq --arg tech "T1547" 'first(.analytics[] | {car: .name, shortName, attack: [.attack[] | select((.technique | ltrimstr("Technique/")) == $tech) | {technique: (.technique | ltrimstr("Technique/")), tactics, coverage}]} | select(.attack | length > 0))' 
{
  "car": "CAR-2013-03-001",
  "shortName": "Reg.exe called from Command Shell",
  "attack": [
    {
      "technique": "T1547",
      "tactics": [
        "Persistence"
      ],
      "coverage": "Moderate"
    }
  ]
}

curl -s https://car.mitre.org/data/analytics.json | jq --arg tech "T1112" 'first(.analytics[] | {car: .name, shortName, attack: [.attack[] | select((.technique | ltrimstr("Technique/")) == $tech) | {technique: (.technique | ltrimstr("Technique/")), tactics, coverage}]} | select(.attack | length > 0))'
{
  "car": "CAR-2013-03-001",
  "shortName": "Reg.exe called from Command Shell",
  "attack": [
    {
      "technique": "T1112",
      "tactics": [
        "Defense Evasion"
      ],
      "coverage": "Moderate"
    }
  ]
}

curl -s https://car.mitre.org/data/analytics.json | jq --arg tech "T1012" 'first(.analytics[] | {car: .name, shortName, attack: [.attack[] | select((.technique | ltrimstr("Technique/")) == $tech) | {technique: (.technique | ltrimstr("Technique/")), tactics, coverage}]} | select(.attack | length > 0))'
{
  "car": "CAR-2013-03-001",
  "shortName": "Reg.exe called from Command Shell",
  "attack": [
    {
      "technique": "T1012",
      "tactics": [
        "Discovery"
      ],
      "coverage": "Moderate"
    }
  ]
}
```

The identifier for this CAR is `CAR-2013-03-001`, so you can query the associated YAML file through the GitHub API, which returns the file content in the `content` field, encoded in Base64. `jq -r '.content'` extracts this field as raw text output, without JSON quotes, and `base64 -d` decodes it to recover the original YAML. After that, the document is converted into a Python object, then `data.get('implementations', [])` is iterated over to print each implementation block with its type and code. In this specific file, this corresponds to the two implementations defined in `CAR-2013-03-001.yaml`, namely a pseudocode implementation and a DNIF implementation under the `implementations` key.

```shell
curl -s "https://api.github.com/repos/mitre-attack/car/contents/analytics/CAR-2013-03-001.yaml" | jq -r '.content' | base64 -d | python3 -c "import sys, yaml; data = yaml.safe_load(sys.stdin); [print(f'--- [{i.get(\"type\",\"unknown\").upper()}] ---\n{i.get(\"code\",\"\").strip()}\n') for i in data.get('implementations', [])]"

--- [PSEUDOCODE] ---
processes = search Process:Create
reg = filter processes where (exe == "reg.exe" and parent_exe == "cmd.exe")
cmd = filter processes where (exe == "cmd.exe" and parent_exe != "explorer.exe"")
reg_and_cmd = join (reg, cmd) where (reg.ppid == cmd.pid and reg.hostname == cmd.hostname)
output reg_and_cmd

--- [DNIF] ---
_fetch * from event where $LogName=WINDOWS-SYSMON AND $EventID=1 AND $Process=regex(.*reg\.exe.*)i AND $ParentProcess=regex(.*cmd\.exe.*)i as #A limit 100
>>_fetch * from event where $LogName=WINDOWS-SYSMON AND $EventID=1 AND $Process=regex(.*cmd\.exe.*)i NOT $ParentProcess=regex(.*explorer\.exe.*)i as #B limit 100
>>_checkif sjoin #B.$PPID = #A.$CPID str_compare #B.$SystemName eq #A.$SystemName include
```

#### Get All Available Detection Queries for all CARs under a Specific ATT&CK ID

We now want to broaden the scope and retrieve all implementations for a specific technique. Here, we want to collect the available detection rules for [T1003 (OS Credential Dumping)](https://attack.mitre.org/techniques/T1003/). To do this, we can leverage the following command, which demonstrates that this is possible. At a high level, the command downloads CAR’s `analytics.json`, then uses `jq` to keep only the analytics whose ATT&CK mapping matches that technique. For each matching analytic, it extracts the CAR ID, such as `CAR-2021-05-011`, downloads the corresponding YAML file from the `mitre-attack/car` GitHub repository, parses its `implementations` section with Python, and keeps fields such as the implementation type, description, code, `data_model`, and `data_model_references`. It then merges those implementation details back into the original analytic record and, at the end, wraps all enriched records into a single JSON array.

As a result, we successfully retrieved the different Splunk, LogPoint, and ELK detection queries implemented by those CARs.

```shell
TECH="T1003"; curl -s https://car.mitre.org/data/analytics.json | jq -c --arg tech "$TECH" '.analytics[] | {car:.name,shortName,attack:[.attack[] | select((.technique|ltrimstr("Technique/"))==$tech) | {technique:(.technique|ltrimstr("Technique/")),tactics,coverage}]} | select(.attack|length>0)' | while read -r row; do car=$(jq -r '.car' <<< "$row"); impl=$(curl -s "https://raw.githubusercontent.com/mitre-attack/car/master/analytics/${car}.yaml" | python3 -c 'import sys,yaml,json; d=yaml.safe_load(sys.stdin); print(json.dumps([{"type":i.get("type"),"description":i.get("description"),"code":i.get("code","").strip(),"data_model":i.get("data_model"),"data_model_references":i.get("data_model_references",[])} for i in d.get("implementations",[])]))'); jq --argjson impl "$impl" '. + {implementations:$impl}' <<< "$row"; done | jq -s '.'    

[
  {
    "car": "CAR-2019-04-004",
    "shortName": "Credential Dumping via Mimikatz",
    "attack": [
      {
        "technique": "T1003",
        "tactics": [
          "Credential Access"
        ],
        "coverage": "Low"
      }
    ],
    "implementations": [
      {
        "type": "splunk",
        "description": "This is specific to the way Mimikatz works currently, and thus is fragile to both future updates and non-default configurations of Mimikatz.",
        "code": "index=__your_sysmon_data__ EventCode=10\nTargetImage=\"C:\\\\WINDOWS\\\\system32\\\\lsass.exe\"\n(GrantedAccess=0x1410 OR GrantedAccess=0x1010 OR GrantedAccess=0x1438 OR GrantedAccess=0x143a OR GrantedAccess=0x1418)\nCallTrace=\"C:\\\\windows\\\\SYSTEM32\\\\ntdll.dll+*|C:\\\\windows\\\\System32\\\\KERNELBASE.dll+20edd|UNKNOWN(*)\"\n| table _time hostname user SourceImage GrantedAccess",
        "data_model": "Sysmon native",
        "data_model_references": []
      },
      {
        "type": "splunk",
        "description": "This is an outlier version of the above without including the specific call trace. This should work in more (but not all) situations however runs more slowly and will have more false positives - typically installers.",
        "code": "earliest=-d@d latest=now() index=__your_sysmon_data__\n  EventCode=10\n  TargetImage=\"C:\\\\WINDOWS\\\\system32\\\\lsass.exe\"\n  (GrantedAccess=0x1410 OR GrantedAccess=0x1010 OR GrantedAccess=0x1438 OR GrantedAccess=0x143a OR GrantedAccess=0x1418)\n| search NOT [ search earliest=-7d@d latest=-2d@d index=__your_sysmon_data__ EventCode=10 TargetImage=\"C:\\\\WINDOWS\\\\system32\\\\lsass.exe\" (GrantedAccess=0x1410 OR GrantedAccess=0x1010 OR GrantedAccess=0x1438 OR GrantedAccess=0x143a OR GrantedAccess=0x1418)\n  | dedup SourceImage\n  | fields SourceImage ]\n| table  _time hostname user SourceImage GrantedAccess",
        "data_model": "Sysmon native",
        "data_model_references": []
      },
      {
        "type": "LogPoint",
        "description": "LogPoint version of the above pseudocode.",
        "code": "norm_id=WindowsSysmon event_id=10 image=\"C:\\Windows\\system32\\lsass.exe\" (access=\"0x1410\" OR access=\"0x1010\" OR access=\"0x1438\" OR access=\"0x143a\" OR access=\"0x1418\") call_trace=\"C:\\windows\\SYSTEM32\\ntdll.dll+*|C:\\windows\\System32\\KERNELBASE.dll+20edd|UNKNOWN(*)\"\n| fields log_ts, host, user, source_image, access",
        "data_model": "LogPoint native",
        "data_model_references": []
      }
    ]
  },
  {
    "car": "CAR-2020-05-001",
    "shortName": "MiniDump of LSASS",
    "attack": [
      {
        "technique": "T1003",
        "tactics": [
          "Credential Access"
        ],
        "coverage": "Low"
      }
    ],
    "implementations": [
      {
        "type": "Splunk",
        "description": "This Splunk query looks for process access events where lsass.exe is accessed with a specific call trace that indicates the use of MiniDumpWriteDump.",
        "code": "index=__your_sysmon_index__ EventCode=10 TargetImage=\"C:\\\\windows\\\\system32\\\\lsass.exe\" (CallTrace=\"*dbghelp.dll*\" OR CallTrace=\"*dbgcore.dll*\")| table _time host SourceProcessId SourceImage",
        "data_model": "Sysmon native",
        "data_model_references": []
      },
      {
        "type": "LogPoint",
        "description": "LogPoint version of the above pseudocodes.",
        "code": "norm_id=WindowsSysmon event_id=10 image=\"C:\\Windows\\system32\\lsass.exe\" call_trace IN [\"*dbghelp.dll*\", \"*dbgcore.dll*\"]\n| fields log_ts host source_process_id source_image",
        "data_model": "LogPoint native",
        "data_model_references": []
      }
    ]
  },

  <SNIP>

```

---

Querying CAR programmatically is valuable for a detection engineer: Rather than manually browsing the repository to find analytics relevant to a specific technique or platform, those queries can be automated directly within pipelines. This makes it possible, for example, to automatically `map existing CAR analytics against ATT&CK techniques` to identify `coverage gaps`, or to `pull structured pseudocode` and implementation references directly into `detection development workflows` without any manual copy-pasting.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For the questions below, you can use PwnBox to run your queries and execute any scripts if needed.</p>
    </div>
</div>


# MITRE D3FEND
---

The next component of MITRE's stack that we will cover, and one that clearly deserves a place in a detection engineer’s arsenal, is the [MITRE D3FEND matrix](https://d3fend.mitre.org/).

In the section on the MITRE Cyber Analytics Repository, we saw that analytics also reference D3FEND defensive methods. As in the previous sections, we will take a comprehensive look at the purpose of the D3FEND matrix and how to interact with it programmatically.

MITRE D3FEND is a knowledge graph of cybersecurity countermeasures that models defensive techniques and the relationships between them. For detection engineering tasks, D3FEND complements both ATT&CK and CAR. While ATT&CK describes how adversaries operate and CAR helps detection engineers build analytics to identify specific behavior, D3FEND provides a structured way to think about the defensive techniques that can be used to achieve the following high-level defensive purposes: `Detect`, `Harden`, `Isolate`, `Deceive`, `Evict`, or `Restore`.

One of D3FEND’s main strengths is that it introduces a consistent defensive vocabulary across a broad range of defensive activities, just as ATT&CK provides a unified vocabulary for tactics, techniques, and procedures. The D3FEND matrix is divided into the domains `Detect`, `Harden`, `Isolate`, `Deceive`, `Evict`, and `Restore`, and it includes defensive techniques such as Process Analysis, File Analysis, Network Traffic Analysis, and Operating System Monitoring.

![](images/module-558-023.png)

MITRE also makes the D3FEND knowledge base programmatically accessible through the [D3FEND REST API](https://d3fend.mitre.org/api-docs).

Under each domain, we find high-level techniques. For example, under `Detect`, we find the following categories:

- [File Analysis (D3-FA)](https://d3fend.mitre.org/technique/d3f:FileAnalysis/)
- [Identifier Analysis (D3-ID)](https://d3fend.mitre.org/technique/d3f:IdentifierAnalysis/)
- [Message Analysis (D3-MA)](https://d3fend.mitre.org/technique/d3f:MessageAnalysis/)
- [Network Traffic Analysis (D3-NTA)](https://d3fend.mitre.org/technique/d3f:NetworkTrafficAnalysis/)
- [Platform Monitoring (D3-PM)](https://d3fend.mitre.org/technique/d3f:PlatformMonitoring/)
- [Process Analysis (D3-PA)](https://d3fend.mitre.org/technique/d3f:ProcessAnalysis/)
- [User Behavior Analysis (D3-UBA)](https://d3fend.mitre.org/technique/d3f:UserBehaviorAnalysis/)

In the API for the `d3f:Detect` (`d3f:Detect.json`) tactic, these objects are marked with `top-level: true`, and their sub-techniques are listed through `rdfs:hasSubClass`. Each high-level technique then breaks down into more specific sub-techniques.

```shell
curl -s 'https://d3fend.mitre.org/api/tactic/d3f:Detect.json' | jq '.techniques["@graph"][] | select(."d3f:top-level" == "true") | {label: ."rdfs:label", top_level: ."d3f:top-level", subclasses: [."rdfs:hasSubClass"[]."@id"]}'

{
  "label": "File Analysis",
  "top_level": "true",
  "subclasses": [
    "d3f:DynamicAnalysis",
    "d3f:EmulatedFileAnalysis",
    "d3f:FileHashing",
    "d3f:FileContentRules",
    "d3f:FileContentAnalysis"
  ]
}
{
  "label": "Identifier Analysis",
  "top_level": "true",
  "subclasses": [
    "d3f:IPReputationAnalysis",
    "d3f:FileHashReputationAnalysis",
    "d3f:IdentifierActivityAnalysis",
    "d3f:IdentifierReputationAnalysis",
    "d3f:DomainNameReputationAnalysis",
    "d3f:HomoglyphDetection",
    "d3f:URLReputationAnalysis",
    "d3f:URLAnalysis"
  ]
}
{
  "label": "Message Analysis",
  "top_level": "true",
  "subclasses": [
    "d3f:SenderReputationAnalysis",
    "d3f:SenderMTAReputationAnalysis"
  ]
}
{
  "label": "Network Traffic Analysis",
  "top_level": "true",
  "subclasses": [
    "d3f:ProtocolMetadataAnomalyDetection",
    "d3f:ActiveCertificateAnalysis",
    "d3f:ByteSequenceEmulation",
    "d3f:CertificateAnalysis",
    "d3f:Client-serverPayloadProfiling",
    "d3f:PerHostDownload-UploadRatioAnalysis",
    "d3f:RPCTrafficAnalysis",
    "d3f:RemoteFirmwareUpdateMonitoring",
    "d3f:ConnectionAttemptAnalysis",
    "d3f:NetworkTrafficSignatureAnalysis",
    "d3f:DNSTrafficAnalysis",
    "d3f:AdministrativeNetworkActivityAnalysis",
    "d3f:ApplicationProtocolCommandAnalysis",
    "d3f:NetworkTrafficCommunityDeviation",
    "d3f:PassiveCertificateAnalysis",
    "d3f:InboundSessionVolumeAnalysis",
    "d3f:RelayPatternAnalysis",
    "d3f:RemoteTerminalSessionDetection",
    "d3f:IPCTrafficAnalysis",
    "d3f:FileCarving"
  ]
}

<SNIP>

}
```

In D3FEND, the first layer of relationships is taxonomic. The matrix is organized as a hierarchy in which broad defensive categories contain increasingly specific techniques. At the API level, this appears in several ways: `/api/matrix.json` exposes the matrix as a **tree**, `rdfs:subClassOf` expresses that one technique is a subclass of another, and `rdfs:hasSubClass` exposes the inverse relationship from the parent node to its children. This is what allows the matrix to present navigation paths such as `Detect` → `Process Analysis` → `System Call Analysis`.

In the following command, we display only the children of `Detect`, which shows that `Detect` is a parent node with nested child nodes.

```shell
curl -s 'https://d3fend.mitre.org/api/matrix.json' \
| jq -r '.[] | select(."@id"=="d3f:Detect") | .children[]["rdfs:label"]'

User Behavior Analysis
File Analysis
Identifier Analysis
Process Analysis
Message Analysis
Platform Monitoring
Physical Access Monitoring
Network Traffic Analysis
```

The following command clearly shows that Process Analysis is a top-level category within Detect, with sub-techniques exposed through `rdfs:hasSubClass`. Among those sub-techniques, we find `System Call Analysis`:

```shell
curl -s 'https://d3fend.mitre.org/api/tactic/d3f:Detect.json' | jq '.techniques["@graph"][] | select(."rdfs:label"=="Process Analysis" or ."rdfs:label"=="System Call Analysis") | {label: ."rdfs:label", top_level: ."d3f:top-level", hasSubClass: ."rdfs:hasSubClass", subClassOf: ."rdfs:subClassOf"}'

{
  "label": "Process Analysis",
  "top_level": "true",
  "hasSubClass": [
    {
      "@id": "d3f:SystemCallAnalysis"
    },
    {
      "@id": "d3f:FileCreationAnalysis"
    },
    {
      "@id": "d3f:IndirectBranchCallAnalysis"
    },
    {
      "@id": "d3f:ProcessLineageAnalysis"
    },
    {
      "@id": "d3f:FileAccessPatternAnalysis"
    },
    {
      "@id": "d3f:ShadowStackComparisons"
    },
    {
      "@id": "d3f:DatabaseQueryStringAnalysis"
    },
    {
      "@id": "d3f:ProcessSelf-ModificationDetection"
    },
    {
      "@id": "d3f:ProcessSpawnAnalysis"
    },
    {
      "@id": "d3f:ScriptExecutionAnalysis"
    },
    {
      "@id": "d3f:ProcessCodeSegmentVerification"
    }
  ],
  "subClassOf": null
}
{
  "label": "System Call Analysis",
  "top_level": null,
  "hasSubClass": null,
  "subClassOf": {
    "@id": "d3f:ProcessAnalysis"
  }
}
```

That hierarchy is only the starting point. D3FEND also uses semantic relationships to explain how a defensive technique fits into a broader operational purpose. For a technique such as `System Call Analysis`, the API shows the relationship `Detect enables System Call Analysis`, which means that `Detect` is the defensive tactic (or operational objective), while `System Call Analysis` is one of the concrete techniques used to achieve that objective. In other words, the tactic expresses *why* the defender is acting, while the technique expresses *how* that objective is carried out.

```shell
curl -s 'https://d3fend.mitre.org/api/technique/d3f:SystemCallAnalysis.json' | jq 'first(.def_to_off.results.bindings[] | {def_tactic: .def_tactic_label.value, def_tactic_rel: .def_tactic_rel_label.value, def_tech: .def_tech_label.value})'

{
  "def_tactic": "Detect",
  "def_tactic_rel": "enables",
  "def_tech": "System Call Analysis"
}
```

D3FEND then anchors the technique to an artifact. In the case of [System Call Analysis](https://d3fend.mitre.org/technique/d3f:SystemCallAnalysis/), the API shows `System Call Analysis analyzes System Call`, and the technique page explicitly surfaces these links in its **Artifact Relationships** section.

![](images/module-558-024.png)

This is a core part of how D3FEND represents defensive knowledge. A defensive technique is not defined only at an abstract level. It is defined through its relationship to the artifact it observes or affects, whether it `analyzes`, `monitors`, `filters`, `protects`, `validates`, or otherwise `manipulates` that artifact. Because of this, D3FEND functions less as a simple catalog of countermeasures and more as a knowledge graph of actions applied to concrete artifacts.

```shell
curl -s 'https://d3fend.mitre.org/api/technique/d3f:SystemCallAnalysis.json' | jq 'first(.def_to_off.results.bindings[] | {def_tech: .def_tech_label.value, def_artifact_rel: .def_artifact_rel_label.value, def_artifact: .def_artifact_label.value})'
{
  "def_tech": "System Call Analysis",
  "def_artifact_rel": "analyzes",
  "def_artifact": "System Call"
}
```

This artifact-centered design is what allows D3FEND to connect the defensive world to ATT&CK. In the mappings returned for `System Call Analysis`, the artifact `System Call`, and in some cases related artifacts such as `Create Process`, appears as something that an ATT&CK technique `invokes`. The returned examples include `Elevated Execution with Prompt` (`T1548.004`), `Ptrace System Calls` (`T1055.008`), and `Thread Execution Hijacking` (`T1055.003`). This shows that the connection to ATT&CK is not merely editorial. It is inferred through the graph, starting from the artifact that the defensive technique is designed to analyze.

```shell
curl -s 'https://d3fend.mitre.org/api/technique/d3f:SystemCallAnalysis.json' | jq '[.def_to_off.results.bindings[] | select(.def_artifact_label.value=="System Call") | {off_artifact: .off_artifact_label.value, off_artifact_rel: .off_artifact_rel_label.value, off_tech: .off_tech_label.value, off_tech_id: .off_tech_id.value}] | unique'
[
  
    <SNIP>

  {
    "off_artifact": "Create Process",
    "off_artifact_rel": "may-invoke",
    "off_tech": "System Network Configuration Discovery",
    "off_tech_id": "T1016"
  },
  {
    "off_artifact": "Create Process",
    "off_artifact_rel": "may-invoke",
    "off_tech": "System Owner/User Discovery",
    "off_tech_id": "T1033"
  },
  {
    "off_artifact": "Create Process",
    "off_artifact_rel": "may-invoke",
    "off_tech": "System Service Discovery",
    "off_tech_id": "T1007"
  },
  {
    "off_artifact": "Create Process",
    "off_artifact_rel": "may-invoke",
    "off_tech": "System Time Discovery",
    "off_tech_id": "T1124"
  },
  {
    "off_artifact": "Create Process",
    "off_artifact_rel": "may-invoke",
    "off_tech": "Windows Management Instrumentation",
    "off_tech_id": "T1047"
  },
  {
    "off_artifact": "Create Socket",
    "off_artifact_rel": "may-invoke",
    "off_tech": "Remote System Discovery",
    "off_tech_id": "T1018"
  },
  {
    "off_artifact": "Create Thread",
    "off_artifact_rel": "invokes",
    "off_tech": "Mavinject",
    "off_tech_id": "T1218.013"
  },
  {
    "off_artifact": "Get Open Sockets",
    "off_artifact_rel": "may-invoke",
    "off_tech": "System Network Connections Discovery",
    "off_tech_id": "T1049"
  },
  {
    "off_artifact": "Get Open Windows",
    "off_artifact_rel": "may-invoke",
    "off_tech": "Application Window Discovery",
    "off_tech_id": "T1010"
  },
  {
    "off_artifact": "Get Running Processes",
    "off_artifact_rel": "may-invoke",
    "off_tech": "Process Discovery",
    "off_tech_id": "T1057"
  },
  {
    "off_artifact": "Get Running Processes",
    "off_artifact_rel": "may-invoke",
    "off_tech": "Security Software Discovery",
    "off_tech_id": "T1518.001"
  },
  {
    "off_artifact": "Get Running Processes",
    "off_artifact_rel": "may-invoke",
    "off_tech": "System Service Discovery",
    "off_tech_id": "T1007"
  },
  {
    "off_artifact": "Get Screen Capture",
    "off_artifact_rel": "may-invoke",
    "off_tech": "Screen Capture",
    "off_tech_id": "T1113"
  },
  {
    "off_artifact": "Get System Config Value",
    "off_artifact_rel": "may-access",
    "off_tech": "System Owner/User Discovery",
    "off_tech_id": "T1033"
  },
  {
    "off_artifact": "Get System Config Value",
    "off_artifact_rel": "may-invoke",
    "off_tech": "Query Registry",
    "off_tech_id": "T1012"
  },
  {
    "off_artifact": "Get System Network Config Value",
    "off_artifact_rel": "may-invoke",
    "off_tech": "System Network Configuration Discovery",
    "off_tech_id": "T1016"
  },
  {
    "off_artifact": "Get System Time",
    "off_artifact_rel": "may-invoke",
    "off_tech": "System Time Discovery",
    "off_tech_id": "T1124"
  },
  {
    "off_artifact": "Get System Time",
    "off_artifact_rel": "may-invoke",
    "off_tech": "Time Based Checks",
    "off_tech_id": "T1497.003"
  },
  {
    "off_artifact": "Move File",
    "off_artifact_rel": "invokes",
    "off_tech": "Match Legitimate Resource Name or Location",
    "off_tech_id": "T1036.005"
  },
  {
    "off_artifact": "Read File",
    "off_artifact_rel": "may-invoke",
    "off_tech": "Credentials from Web Browsers",
    "off_tech_id": "T1555.003"
  },
  {
    "off_artifact": "System Call",
    "off_artifact_rel": "invokes",
    "off_tech": "Dynamic-link Library Injection",
    "off_tech_id": "T1055.001"
  },
  {
    "off_artifact": "System Call",
    "off_artifact_rel": "invokes",
    "off_tech": "Elevated Execution with Prompt",
    "off_tech_id": "T1548.004"
  },
  {
    "off_artifact": "System Call",
    "off_artifact_rel": "invokes",
    "off_tech": "Native API",
    "off_tech_id": "T1106"
  },
  {
    "off_artifact": "System Call",
    "off_artifact_rel": "invokes",
    "off_tech": "Ptrace System Calls",
    "off_tech_id": "T1055.008"
  },
  {
    "off_artifact": "System Call",
    "off_artifact_rel": "invokes",
    "off_tech": "Thread Execution Hijacking",
    "off_tech_id": "T1055.003"
  },
  {
    "off_artifact": "System Call",
    "off_artifact_rel": "invokes",
    "off_tech": "Thread Local Storage",
    "off_tech_id": "T1055.005"
  },
  {
    "off_artifact": "System Call",
    "off_artifact_rel": "invokes",
    "off_tech": "VDSO Hijacking",
    "off_tech_id": "T1055.014"
  }
]
```

From there, D3FEND extends the chain one step further by linking the offensive technique to its ATT&CK tactic. For the `System Call Analysis` mappings, the returned data includes tactics such as `Privilege Escalation`, connected through the relationship `enables`. Taken together, this produces a complete semantic chain: a **defensive tactic** enables a **defensive technique**, that technique analyzes or manipulates a **defensive artifact**, that artifact is associated with an **offensive artifact**, the offensive artifact is invoked by an **ATT&CK technique**, and that offensive technique contributes to an **ATT&CK tactic**. This is one of the most important ideas in D3FEND, because it shows how the framework moves from defensive intent to low-level evidence, and from that evidence back to offensive behavior.

```shell
curl -s 'https://d3fend.mitre.org/api/technique/d3f:SystemCallAnalysis.json' | jq '[.def_to_off.results.bindings[] | select(.def_artifact_label.value=="System Call") | {def_tactic: .def_tactic_label.value, def_tech: .def_tech_label.value, def_artifact: .def_artifact_label.value, off_artifact: .off_artifact_label.value, off_tech: .off_tech_label.value, off_tech_id: .off_tech_id.value, off_tactic: .off_tactic_label.value}] | unique'

[  
    <SNIP>

  {
    "def_tactic": "Detect",
    "def_tech": "System Call Analysis",
    "def_artifact": "System Call",
    "off_artifact": "System Call",
    "off_tech": "Ptrace System Calls",
    "off_tech_id": "T1055.008",
    "off_tactic": "Defense Evasion"
  },
  {
    "def_tactic": "Detect",
    "def_tech": "System Call Analysis",
    "def_artifact": "System Call",
    "off_artifact": "System Call",
    "off_tech": "Thread Execution Hijacking",
    "off_tech_id": "T1055.003",
    "off_tactic": "Defense Evasion"
  },
  {
    "def_tactic": "Detect",
    "def_tech": "System Call Analysis",
    "def_artifact": "System Call",
    "off_artifact": "System Call",
    "off_tech": "Thread Local Storage",
    "off_tech_id": "T1055.005",
    "off_tactic": "Defense Evasion"
  },
  {
    "def_tactic": "Detect",
    "def_tech": "System Call Analysis",
    "def_artifact": "System Call",
    "off_artifact": "System Call",
    "off_tech": "VDSO Hijacking",
    "off_tech_id": "T1055.014",
    "off_tactic": "Defense Evasion"
  },
  {
    "def_tactic": "Detect",
    "def_tech": "System Call Analysis",
    "def_artifact": "System Call",
    "off_artifact": "System Call",
    "off_tech": "Native API",
    "off_tech_id": "T1106",
    "off_tactic": "Execution"
  },
  {
    "def_tactic": "Detect",
    "def_tech": "System Call Analysis", 
    "def_artifact": "System Call",
    "off_artifact": "System Call",
    "off_tech": "Dynamic-link Library Injection",
    "off_tech_id": "T1055.001",
    "off_tactic": "Privilege Escalation"
  },
  {
    "def_tactic": "Detect",
    "def_tech": "System Call Analysis",
    "def_artifact": "System Call",
    "off_artifact": "System Call",
    "off_tech": "Elevated Execution with Prompt",
    "off_tech_id": "T1548.004",
    "off_tactic": "Privilege Escalation"
  },
  {
    "def_tactic": "Detect",
    "def_tech": "System Call Analysis",
    "def_artifact": "System Call",
    "off_artifact": "System Call",
    "off_tech": "Ptrace System Calls",
    "off_tech_id": "T1055.008",
    "off_tactic": "Privilege Escalation"
  },
  {
    "def_tactic": "Detect",
    "def_tech": "System Call Analysis",
    "def_artifact": "System Call",
    "off_artifact": "System Call",
    "off_tech": "Thread Execution Hijacking",
    "off_tech_id": "T1055.003",
    "off_tactic": "Privilege Escalation"
  },
  {
    "def_tactic": "Detect",
    "def_tech": "System Call Analysis",
    "def_artifact": "System Call",
    "off_artifact": "System Call",
    "off_tech": "Thread Local Storage",
    "off_tech_id": "T1055.005",
    "off_tactic": "Privilege Escalation"
  },
  {
    "def_tactic": "Detect",
    "def_tech": "System Call Analysis",
    "def_artifact": "System Call",
    "off_artifact": "System Call",
    "off_tech": "VDSO Hijacking",
    "off_tech_id": "T1055.014",
    "off_tactic": "Privilege Escalation"
  }
]
```

We can then build on this to think concretely about the system call monitoring methods that need to be implemented and begin the targeting work of deciding which system calls should be monitored. For a technique such as `Thread Execution Hijacking`, on Windows, we can monitor `ntdll.dll` system call layer routines such as `NtSetContextThread`, `NtGetContextThread`, and `NtCreateThreadEx`.

The [System Call Analysis](https://d3fend.mitre.org/technique/d3f:SystemCallAnalysis/) page makes this especially clear. It defines the technique as analyzing system calls to determine whether a process is exhibiting unauthorized behavior, and then shows how those system calls can be tied to offensive techniques that abuse or manipulate process execution. The same pattern appears elsewhere in D3FEND. The taxonomy gives the matrix its readable structure, but the real explanatory power comes from the graph relationships behind it, especially the links between tactics, techniques, artifacts, and ATT&CK mappings. In that sense, D3FEND should not be read only as a matrix of defenses. It should be read as a knowledge graph that organizes defensive techniques around the artifacts they operate on and uses those artifacts as the bridge to offensive tradecraft.

### Other Possibilities with the D3FEND REST API

Based on the [D3FEND REST API documentation](https://d3fend.mitre.org/api-docs/), you can build various queries with `curl` for different purposes. The following command retrieves the complete D3FEND API dataset for all ATT&CK offensive techniques currently represented in the D3FEND ontology.


```shell
curl -s https://d3fend.mitre.org/api/offensive-technique/all.json | jq | head -n 30

{
  "@context": {
    "rdfs": "http://www.w3.org/2000/01/rdf-schema#",
    "owl": "http://www.w3.org/2002/07/owl#",
    "d3f": "http://d3fend.mitre.org/ontologies/d3fend.owl#",
    "skos": "http://www.w3.org/2004/02/skos/core#"
  },
  "@graph": [
    {
      "@id": "d3f:T1001",
      "d3f:attack-id": "T1001",
      "d3f:definition": "Adversaries may obfuscate command and control traffic to make it more difficult to detect.(Citation: Bitdefender FunnyDream Campaign November 2020) Command and control (C2) communications are hidden (but not necessarily encrypted) in an attempt to make the content more difficult to discover or decipher and to make the communication less conspicuous and hide commands from being seen. This encompasses many methods, such as adding junk data to protocol traffic, using steganography, or impersonating legitimate protocols.",
      "rdfs:label": "Data Obfuscation"
    },
    {
      "@id": "d3f:T1001.001",
      "d3f:attack-id": "T1001.001",
      "d3f:definition": "Adversaries may add junk data to protocols used for command and control to make detection more difficult.(Citation: FireEye SUNBURST Backdoor December 2020) By adding random or meaningless data to the protocols used for command and control, adversaries can prevent trivial methods for decoding, deciphering, or otherwise analyzing the traffic. Examples may include appending/prepending data with junk characters or writing junk characters between significant characters.",
      "rdfs:label": "Junk Data"
    },
    {
      "@id": "d3f:T1001.002",
      "d3f:attack-id": "T1001.002",
      "d3f:definition": "Adversaries may use steganographic techniques to hide command and control traffic to make detection efforts more difficult. Steganographic techniques can be used to hide data in digital messages that are transferred between systems. This hidden information can be used for command and control of compromised systems. In some cases, the passing of files embedded using steganography, such as image or document files, can be used for command and control.",
      "rdfs:label": "Steganography"
    },
    {
      "@id": "d3f:T1001.003",
      "d3f:attack-id": "T1001.003",
      "d3f:definition": "Adversaries may impersonate legitimate protocols or web service traffic to disguise command and control activity and thwart analysis efforts. By impersonating legitimate protocols or web services, adversaries can make their command and control traffic blend in with legitimate network traffic.",

      <SNIP>
```

#### Process Injection: Dynamic-Link Library Injection

Here, we build a command to retrieve all defensive techniques used to detect a specific ATT&CK sub-technique. In this case, we want the sub-techniques that can be leveraged to detect Dynamic-Link Library Injection.

```shell
curl -s 'https://d3fend.mitre.org/api/offensive-technique/attack/T1055.001.json' | jq '.off_to_def.results.bindings | map(select(.def_tech_label.value? != null and .def_tactic_label.value=="Detect") | {technique_id: .def_tech_id.value, technique: .def_tech_label.value}) | unique_by(.technique_id) | sort_by(.technique)'  

[
  {
    "technique_id": "D3-FA",
    "technique": "File Analysis"
  },
  {
    "technique_id": "D3-FIM",
    "technique": "File Integrity Monitoring"
  },
  {
    "technique_id": "D3-SCA",
    "technique": "System Call Analysis"
  }
]
```


#### Process Hollowing (`T1055.012`)

Here, we retrieve all D3FEND countermeasures associated with the ATT&CK technique [T1055.012 (Process Hollowing)](https://attack.mitre.org/techniques/T1055/012/):

```shell
curl -s https://d3fend.mitre.org/api/offensive-technique/attack/T1055.012.json | jq '.off_to_def.results.bindings | map(select(.def_tech_label.value? != null) | {tactic: .def_tactic_label.value, technique_id: .def_tech_id.value, technique: .def_tech_label.value}) | unique_by(.tactic, .technique_id, .technique) | sort_by(.tactic, .technique)'
[
  {
    "tactic": "Detect",
    "technique_id": "D3-MBT",
    "technique": "Memory Boundary Tracking"
  },
  {
    "tactic": "Detect",
    "technique_id": "D3-PCSV",
    "technique": "Process Code Segment Verification"
  },
  {
    "tactic": "Harden",
    "technique_id": "D3-PSEP",
    "technique": "Process Segment Execution Prevention"
  },
  {
    "tactic": "Harden",
    "technique_id": "D3-SAOR",
    "technique": "Segment Address Offset Randomization"
  }
]
```


<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For the questions below, you can use PwnBox to run your queries and execute any scripts if needed.</p>
    </div>
</div>


# ATT&CK Navigator
---

The last tool in the MITRE stack that we will cover, and one that is as necessary as it is relevant to a detection engineer’s work, is MITRE Navigator. [ATT&CK Navigator](https://mitre-attack.github.io/attack-navigator/) is an open-source web tool designed to help analysts annotate and explore ATT&CK matrices. The tool is very generic and flexible, and it does not assign any inherent meaning to colors or scores. An analyst is entirely free to apply their own interpretation to the matrix and use the scoring system however they see fit.

ATT&CK Navigator provides a matrix where you can `color`, `score`, `comment on`, `hide`, or `link to external resources` for individual techniques, while you define what those values actually mean as a Detection Engineer. For example, for a given technique or sub-technique, a score of 3 might mean *"three detections exist"*, *"high confidence"*, or *"red team exercised this"*. You are fully responsible for the meaning you assign to the data you represent in the matrix.

---

## Mapping (Sub-)Techniques Used by Different Threat Groups

In the following example, the goal is to map and correlate techniques used by different threat groups. More specifically, the comparison focuses on the techniques and sub-techniques used by [APT29 (Cozy Bear)](https://attack.mitre.org/groups/G0016/), [APT28 (Fancy Bear)](https://attack.mitre.org/groups/G0007/), and [APT41 (Wicked Panda)](https://attack.mitre.org/groups/G0096/).
The interactive ATT&CK matrix looks like this in [ATT&CK Navigator](https://mitre-attack.github.io/attack-navigator/).

![](images/module-558-034.png)

In the Selection Controls, APT29 is searched first, and then selected under the Threat Groups category. This generates a layer containing the techniques and sub-techniques associated with that threat group in ATT&CK.

![](images/module-558-033.png)

Once the layer is created, a numeric score and a custom color scheme can be assigned to it. ATT&CK Navigator allows for manipulating matrix cells by assigning them values and colors.

A custom color scheme can also be defined to illustrate the scoring. For the remainder of this section, the `Green to Red` scheme will be used. Lower scores will appear closer to green, whereas higher scores will gradually shift toward red.

![](images/module-558-032.png)

For APT29, the score assigned here is 10. All techniques present in the APT29 layer will therefore share that same value, which makes merging and comparing with other layers easier afterward.


<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">You can rename a layer through <i>Layer Controls -> Layer settings -> Name</i>.</p>
    </div>
</div>
<br>

![](images/module-558-031.png)

The same process is then repeated by creating a new layer for APT28, which is also assigned a score of 10.

![](images/module-558-030.png)

The operation is repeated one final time for APT41, again with a score of 10. At this point, three distinct layers are available, each representing the techniques used by one of the three groups.

![](images/module-558-029.png)

The next step is to combine these three layers in order to quickly identify shared techniques. This is done using the Create Layer from Other Layers option. ATT&CK Navigator can generate a new layer from existing ones, and this combination relies on mathematical expression syntax. [Standard operators such as `+`, `-`, `*`, and `/`](https://mathjs.org/docs/expressions/syntax.html#operators), as well as parentheses, are supported by the math.js expression engine. In this case, the objective is simply to sum the scores of the three layers.

![](images/module-558-028.png)

Then click `Create`. The resulting layer looks like this once the color scheme is applied:

![](images/module-558-026.svg)

Since each group was assigned a score of 10, a technique belonging to only one group will have a value of 10, a technique shared by two groups will have a value of 20, and a technique common to all three groups will have a value of 30. With the `Green to Red` scheme, the most widely shared techniques stand out visually with the most intense color. This approach makes it straightforward to spot TTP overlaps across multiple adversaries.

From this, the following techniques are shared across all three groups:

- `Exploit Public-Facing Application` (Initial Access)
- `External Remote Services` (Initial Access + Persistence)
- `Valid Accounts` (Initial Access + Persistence + Privilege Escalation + Stealth)
- `Exploitation for Client Execution` (Execution)
- `Deobfuscate/Decode Files or Information` (Stealth)
- `File and Directory Discovery` (Discovery)
- `Data from Local System` (Collection)
- `Ingress Tool Transfer` (Command and Control)

---

## Mapping (Sub-)Techniques Across Different Adversary Tools

We now have a set of tools, namely `Empire`, `PowerSploit`, `Cobalt Strike`, `Sliver`, `PoshC2`, `Ryuk`, and `Rubeus`, and the goal is to identify the techniques they have in common, in other words, the traits and techniques they share. This helps determine, when designing analytics and detection logic, which tools are the most likely to be caught based on their behavior.

As a first step, a layer is created in which each tool is selected individually, and then a final layer is created by combining all of the previous layers using [arithmetic operators](https://mathjs.org/docs/expressions/syntax.html#operators).

![](images/module-558-027.png)

For the seven tools listed above, the result is as follows:

![](images/module-558-025.svg)

This clearly shows that the most common techniques across these tools are `Access Token Manipulation`, `Process Injection`, `System Network Configuration Discovery`, and `File and Directory Discovery`, each with a score of `50` in the matrix. In other words, no more than five tools in the set share exactly the same techniques.

As a result, if robust Splunk detection rules are built at the top of the Pyramid of Pain to detect these TTPs, there is a greater chance of identifying the behavior associated with these tools.

These are only two examples of how scoring can be used, but, of course, you can define your own scoring logic for a specific purpose, since the tool is highly flexible and adaptable.


# Windows Telemetry Capabilities Breakdown - Part 1
---

In Detection Engineering, the selection of telemetry resources is the very foundation that enables a Detection Engineer to `design`, `test`, `automate`, and `maintain detection logic` throughout its full lifecycle. The more diverse and information-rich the telemetry resources are, the broader the detection surface becomes, giving the detection engineer granular visibility into the behavior of the systems they are trying to protect.

On the other hand, limited or poor-quality telemetry sources inevitably `restrict` the ability to detect sophisticated threats, leaving blind spots that an attacker can exploit.

As such, the `understanding` and `selection` of telemetry resources are strategic decisions that directly shape the maturity and effectiveness of the entire detection lifecycle.

In the following section, we will take a fairly high-level and accessible look at some of the telemetry capabilities provided by Windows and the types of information they can surface.

### Event Tracing for Windows (ETW)

ETW, short for [Event Tracing for Windows](https://learn.microsoft.com/en-us/windows-hardware/test/wpt/event-tracing-for-windows), is a built-in Windows mechanism that makes it possible to record what is happening inside the system in real time. It is a very rich source of telemetry that captures a wide range of events occurring within the OS.

The ETW architecture is organized as follows:

![ETW Architectue](images/module-558-035.png)

The following elements can be identified:

- **Providers**: components spread across Windows, such as drivers, applications, and the kernel itself, that emit events whenever something noteworthy happens, such as a process starting, a network connection being opened, or a file being written.

- **Sessions**: "pipelines" that collect those events from one or more providers and route them to a useful destination. Each event is associated with a timestamp, a source, and structured data.

- **Events**: the individual records flowing through that pipeline, such as `Event 1`, `Event 2`, up to `Event n`. Each one is a snapshot of something that has just occurred on the machine.

- **Log files (`.etl`)**: events can be written to disk as `Event Trace Log (ETL)` files for later analysis, making it possible to go back in time and reconstruct exactly what happened during an incident investigation, for example.

- **Controllers**: the components responsible for turning sessions `on` or `off` and telling providers what `level of detail` to emit.

The ETW providers available on a Windows system can be enumerated with the `logman` command. Each provider is assigned a GUID.

```shell
C:\> logman query providers

Provider                                 GUID
-------------------------------------------------------------------------------
ACPI Driver Trace Provider               {DAB01D4D-2D48-477D-B1C3-DAAD0CE6F06B}
Active Directory Domain Services: SAM    {8E598056-8993-11D2-819E-0000F875A064}
Active Directory: Kerberos Client        {BBA3ADD2-C229-4CDB-AE2B-57EB6966B0C4}
Active Directory: NetLogon               {F33959B4-DBEC-11D2-895B-00C04F79AB69}

<SNIP>
```

Still using `logman`, it is possible to see which types of events can be emitted by a given provider. In the following example, we inspect the `Microsoft-Windows-Kernel-Process` provider, which notably allows notifications for process creation, thread creation, and image loads into memory, such as executables, DLLs, and drivers, among others. It is important to note that `Microsoft-Windows-Kernel-Process` is a kernel provider, meaning a provider created and registered by the kernel. As a result, it cannot be altered by a program running in user-mode, unlike user mode providers.

```shell
C:\> logman query providers "Microsoft-Windows-Kernel-Process" 

Provider                                 GUID
-------------------------------------------------------------------------------
Microsoft-Windows-Kernel-Process         {22FB2CD6-0E7B-422B-A0C7-2FAD1FD0E716}

Value               Keyword             Description
-------------------------------------------------------------------------------
0x0000000000000010  WINEVENT_KEYWORD_PROCESS
0x0000000000000020  WINEVENT_KEYWORD_THREAD
0x0000000000000040  WINEVENT_KEYWORD_IMAGE
0x0000000000000080  WINEVENT_KEYWORD_CPU_PRIORITY
0x0000000000000100  WINEVENT_KEYWORD_OTHER_PRIORITY
0x0000000000000200  WINEVENT_KEYWORD_PROCESS_FREEZE
0x0000000000000400  WINEVENT_KEYWORD_JOB
0x0000000000000800  WINEVENT_KEYWORD_ENABLE_PROCESS_TRACING_CALLBACKS
0x0000000000001000  WINEVENT_KEYWORD_JOB_IO
0x0000000000002000  WINEVENT_KEYWORD_WORK_ON_BEHALF
0x0000000000004000  WINEVENT_KEYWORD_JOB_SILO
0x8000000000000000  Microsoft-Windows-Kernel-Process/Analytic

Value               Level                Description
-------------------------------------------------------------------------------
0x04                win:Informational    Informations

PID                 Image
-------------------------------------------------------------------------------
0x00000000
```

#### ETW Provider Types

There are two types of ETW providers: `Manifest-based providers` and `TraceLogging providers`. The main difference between them is how their metadata is `defined`, `discovered`, and `consumed`:

- For a `Manifest-based provider`, the description of events and their fields is defined in an <u>XML manifest</u>, and events are associated with stable numeric IDs. Manifest-based provider names often follow a hyphenated convention like Microsoft-Windows-*, for example [Microsoft-Windows-Security-Kerberos](https://github.com/repnz/etw-providers-docs/blob/d5f68e8acda5da154ab44e405b610dd8c2ba1164/Manifests-Win10-18990/Microsoft-Windows-Security-Kerberos.xml), [Microsoft-Windows-Crypto-DPAPI](https://github.com/repnz/etw-providers-docs/blob/d5f68e8acda5da154ab44e405b610dd8c2ba1164/Manifests-Win10-18990/Microsoft-Windows-Crypto-DPAPI.xml), or [Microsoft-Windows-Kernel-Process](https://github.com/repnz/etw-providers-docs/blob/d5f68e8acda5da154ab44e405b610dd8c2ba1164/Manifests-Win10-18990/Microsoft-Windows-Kernel-Process.xml). These providers are registered and easy to discover and leverage with tools such as `logman`.

- With `TraceLogging`, events are <u>self-describing</u> and do not rely on an external manifest. Metadata is  embedded in the `.rdata` section, events are primarily identified by their name rather than a stable numeric ID, provider names are often dot-separated such as Microsoft.Windows.*, and there is no standard registration mechanism. As a result, they are generally not discoverable through common tools like logman, which also explains why public documentation and research are more limited.

Even if most of them are undocumented, `TraceLogging providers` are highly relevant . [This research by Asuka Nakajima (Elastic, Black Hat Asia 2026)](https://speakerdeck.com/asuna_jp/blackhatasia2026-hidden-telemetry-uncovering-tracelogging-etw-providers-youre-not-using-yet) highlights that TraceLogging coverage is significantly broader, with more than 2600 TraceLogging providers versus around 920 manifest-based providers on the Windows 11 build referenced in the paper. This suggests a large pool of developer-oriented telemetry that may be useful for newer features. The trade-off is that these events can change more easily than those defined in manifest-based providers. The research also highlights the idea of Doppelgänger providers, where the same functional area may exist in both a manifest-based and a TraceLogging form, for example `Microsoft-Windows-Ldap-Client` versus `Microsoft.Windows.Ldap.Client`. The TraceLogging version can expose different fields or events, sometimes with richer data.

### User-Level API Hooking

User-mode API hooking makes it possible to intercept Win32 APIs and native services, that is, system calls exposed by Windows system DLLs such as `kernel32.dll`, `KernelBase.dll`, `user32.dll`, or, at the lowest level, `ntdll.dll`.

In general, this consists of overwriting the prologue of a function stub with an unconditional jump (`jmp`) to another module loaded into the process. This makes it possible to inspect the arguments passed to the API or system call before its handling is ultimately delegated to the kernel. The third-party DLL belongs to the EDR or antivirus and is systematically injected into the process.

The following example shows a hook on the [VirtualAlloc](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-virtualalloc) API. Initially, `VirtualAllocStub` forwards execution to `KernelBase.dll`. It now unconditionally redirects execution to the `HookedVirtualAlloc` trampoline located in the `edr_dll.dll` module.

```text
0:001> u kernel32!VirtualAllocStub

KERNEL32!VirtualAllocStub:
00007ffc`a61a8c90 48b890118ab7f67f0000 mov rax,offset edr_dll!HookedVirtualAlloc (00007ff6`b78a1190)
00007ffc`a61a8c9a ffe0            jmp     rax
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note: Commands prefixed with <code>0:001&gt;</code> or <code>kd&gt;</code>, like the one shown above, are <code>WinDbg</code> commands. <code>WinDbg</code> is Microsoft’s advanced debugger for Windows. The <code>HTB Academy</code> module <a href="https://academy.hackthebox.com/course/preview/introduction-to-dynamic-analysis-with-windbg">Introduction to Dynamic Analysis with WinDbg</a> provides a complete hands-on introduction to the debugger for analyzing user-mode programs and the NT kernel.</p>
    </div>
</div>
<br>

The injection can be performed by the EDR or antivirus agent's driver when it detects the creation of the process. Drivers generally rely on `Kernel Asynchronous Procedure Call (KAPC)` injection to inject DLLs into userland processes.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The HTB Academy module <a href="https://academy.hackthebox.com/course/preview/windows-api-monitoring-and-hooking">Windows API Monitoring and Hooking</a> explores different ways of hooking APIs in Windows and explains how this process works. In particular, it covers how DLL injection can be performed from an EDR driver in kernel mode through KAPCs.
        <br>

The <a href="">Windows Low Level Detectability</a> module also covers this topic, along with other, more advanced ways of intercepting system calls.</p>
    </div>
</div>

### Kernel-Level API Hooking

By design, anything running in user mode is <u>untrusted</u>. As a result, there is no integrity enforcement for issued system calls or for a process's memory activity. Userland hooks can therefore be bypassed through techniques such as [direct or indirect syscalls](https://redops.at/en/blog/direct-syscalls-vs-indirect-syscalls) or by overwriting hooks through [restoring the original image or the original `.text` section of the targeted DLL](https://www.ired.team/offensive-security/defense-evasion/how-to-unhook-a-dll-using-c++).

#### Alternative Syscall Handlers (Windows 10) / Syscall Providers (Windows 11)

Because of this, a driver can also rely on documented or undocumented methods to intercept system calls issued from user mode. This allows it to retain syscall interception capabilities and inspect the contents of their arguments before they are processed by the kernel.

One mechanism that enables this is [the alternative system call handlers available in Windows 10](https://xacone.github.io/BestEdrOfTheMarketV3.html#4). This mechanism operates at the system call handling layer and can be used to inspect system calls.

In Windows 11, the mechanism was redesigned and is now known as [Windows Syscall Providers](https://fluxsec.red/alt-syscalls-for-windows-11). Although neither of these mechanisms was originally intended to serve EDRs, they can still be leveraged by EDR drivers to perform interception and argument sanity checks.

#### Other Undocumented Techniques Based on Kernel Structure Hijacking

Other undocumented techniques such as [InfinityHook](https://github.com/everdox/InfinityHook/tree/master) can achieve the same outcome. InfinityHook works by abusing ETW. The underlying trick is that the [WMI_LOGGER_CONTEXT](https://www.vergiliusproject.com/kernels/x64/windows-7/rtm/_WMI_LOGGER_CONTEXT) structure contains a `GetCpuClock` function pointer at offset `+0x28`. InfinityHook hijacks the always-running circular kernel context logger session, starting it if necessary, and configures it to log syscalls only into a circular memory buffer. It then overwrites that `GetCpuClock` pointer with a custom routine.

`KiSystemCall64`, the kernel entry point, calls `PerfInfoLogSyscallEntry`, which triggers the ETW clock read and therefore the hijacked pointer, then saves the resolved syscall target pointer on the stack. InfinityHook's custom routine walks the call stack, identifies the syscall entry point through magic values stored in the current `KTHREAD` object, which represents the thread's kernel object, and locates that saved pointer in order to redirect execution.

[This article by Denis Skvortsov](https://the-deniss.github.io/posts/2022/12/08/hooking-system-calls-in-windows-11-22h2-like-avast-antivirus.html) shows how the Avast driver uses a similar technique to intercept system calls and verify their integrity.

The original InfinityHook method was later patched by changing `GetCpuClock` from a function pointer into an integer value, which made the hooking process more complex. In addition, InfinityHook is now a relatively old technique, and other methods have appeared since then.

As a result, other techniques have emerged that build on the way InfinityHook hijacks ETW-related structures. One example is [InfinityHookProMax](https://github.com/ThomasonZhao/InfinityHookProMax). Let us take a closer look at how this technique is implemented and how it can allow both security software and rootkits to intercept system calls.

#### ETW Hijacking: InfinityHookProMax

On Windows 11, `GetCpuClock` in [WMI_LOGGER_CONTEXT](https://www.vergiliusproject.com/kernels/x64/windows-11/25h2/_WMI_LOGGER_CONTEXT) is no longer implemented as a function pointer. It is now a <u>dispatch integer</u>, meaning the kernel's execution path is determined by the value it holds. When `GetCpuClock` is set to `2`, ETW redirects execution to `HalpTimerQueryHostPerformanceCounter` in [hal.dll](https://www.geoffchappell.com/studies/windows/km/hal/history/index.htm). That routine then invokes `HvlGetQpcBias` through a pointer stored in `.data`. This second pointer is the one overwritten by the hook routine:

```cpp
// On Win 11, GetCpuClock is located at offset +0x18 within WMI_LOGGER_CONTEXT.
m_GetCpuClock_ptr = (void**)((unsigned long long)m_CkclWmiLoggerContext + 0x18);

//The value 2 is forced into GetCpuClock to route execution through HalpTimerQueryHostPerformanceCounter.
m_original_GetCpuClock = (unsigned long long)(*m_GetCpuClock_ptr);
*m_GetCpuClock_ptr = (void*)2;
````

`InfinityHookProMax` replaces `HvlGetQpcBias` with `self_hvl_get_qpc_bias`, which is a custom routine defined by the `InfinityHookProMax` driver.

```cpp
// Replacing HvlGetQpcBias with a custom routine
m_original_HvlGetQpcBias = (FHvlGetQpcBias)(*((unsigned long long*)m_HvlGetQpcBias_ptr));
*((unsigned long long*)m_HvlGetQpcBias_ptr) = (unsigned long long)self_hvl_get_qpc_bias;
```

As a result, every user-mode syscall causes ETW to invoke [self_hvl_get_qpc_bias](https://github.com/FiYHer/InfinityHookPro/blob/1d0e3bcce2526d805e00e60db6bebd9523d4ea56/infinity_hook_pro/infinity_hook_pro/hook.cpp#L218) instead of `HvlGetQpcBias`. That routine immediately hands off execution to the stack walker, which filters out kernel-mode calls, reads the syscall number, `SystemCallNumber` from offset `+0x80` in the [KTHREAD](https://www.vergiliusproject.com/kernels/x64/windows-11/25h2/_KTHREAD) structure, which represents a thread in kernel mode, and then scans the stack for the two magic values pushed by `KiSystemCall64` (`0x501802` and `0xF33`). Once those markers are found, it moves up nine stack slots to reach the syscall handler pointer stored on the stack and passes it to the user-defined callback. The routine then faithfully reproduces the original behavior of `HvlGetQpcBias` so that the rest of the kernel does not observe anything abnormal.

```cpp
EXTERN_C __int64 self_hvl_get_qpc_bias()
{
    self_get_cpu_clock();  // stack walker + callback
    
    // Emulating behavior of HvlGetQpcBias
    return *((unsigned long long*)(*((unsigned long long*)m_HvlpReferenceTscPage)) + 3);
}


unsigned long long self_get_cpu_clock()
{
    if (ExGetPreviousMode() == KernelMode) return __rdtsc(); 

    PKTHREAD current_thread = (PKTHREAD)__readgsqword(0x188);
    unsigned int call_index = *(unsigned int*)((unsigned long long)current_thread + 0x80);

    void** stack_bottom = (void**)__readgsqword(0x1a8);
    void** stack_frame  = (void**)_AddressOfReturnAddress();

    for (void** stack_current = stack_bottom; stack_current > stack_frame; --stack_current)
    {
        if (*(unsigned long*)stack_current  != 0x501802) continue;
        if (*(unsigned short*)(--stack_current) != 0xF33) continue;

        for (; stack_current < stack_bottom; ++stack_current)
        {
            if (!(PAGE_ALIGN(*stack_current) >= m_syscall_table &&
                  PAGE_ALIGN(*stack_current) < (void*)((unsigned long long)m_syscall_table + PAGE_SIZE * 2)))
                continue;

            void** syscall_ptr = &stack_current[9];

            // 
            if (m_ssdt_call_back) m_ssdt_call_back(call_index, syscall_ptr);
            break;
        }
        break;
    }
    return __rdtsc();
}
```

`m_ssdt_call_back` is the function pointer registered by the driver when `initialize()` is called. It receives `call_index`, which is the syscall index, and `syscall_ptr`, which points to the stack slot holding the address of the handler that is about to be executed. The driver can save that address and overwrite `*syscall_ptr` with its own hook function, which will then receive all original syscall arguments through the standard x64 calling convention.

```cpp
void HookSyscall(unsigned int call_index, void** syscall_ptr)
{
    if (call_index == INDEX_NtWriteVirtualMemory)
    {
        original_NtWriteVirtualMemory = (NtWriteVirtualMemory_t)(*syscall_ptr); // save the original handler address
        
        *syscall_ptr = NtWriteVirtualMemory_hook; // overwrite: KiSystemCall64 will branch here instead
    }
}

// KiSystemCall64 branches here, all original arguments are received normally via x64 calling convention
NTSTATUS NtWriteVirtualMemory_hook(HANDLE ProcessHandle, PVOID BaseAddress, PVOID Buffer, ...)
{
    // interception logic: inspect arguments, detect shellcode injection into a remote process, etc.
    
    return original_NtWriteVirtualMemory(ProcessHandle, BaseAddress, Buffer, ...); // call-through if system call is clean
}
```

<div class="card bg-light">
    <div class="card-body">
    <p class="mb-0">The HTB Academy module <a href="https://academy.hackthebox.com/course/preview/windows-kernel-telemetry--detection-techniques">Windows Kernel Telemetry & Detection Techniques</a> explores, among other topics, how kernel-level system call interception can be useful for performing integrity checks on system calls without being exposed to user-mode bypass techniques.
    </p>
    </div>
</div>

### Kernel-Level Notification Callbacks

Windows provides the ability to register callback routines that are triggered when specific events occur. The main callback objects exposed by the kernel are the following:

- **Process Creation/Termination**: Registered through [PsSetCreateProcessNotifyRoutine](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/nf-ntddk-pssetcreateprocessnotifyroutine) or its extended version, [PsSetCreateProcessNotifyRoutineEx](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/nf-ntddk-pssetcreateprocessnotifyroutineex), this callback is invoked whenever a process is created or terminated. It provides access to the parent and child process IDs and the image path on disk, and it also allows process creation to be blocked by returning an error status. This is the mechanism most EDRs rely on to maintain a list of active processes and detect `suspicious process launches`.

- **Image Loading/Unloading**: Registered through [PsSetLoadImageNotifyRoutine](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/nf-ntddk-pssetloadimagenotifyroutine) or its extended version, [PsSetLoadImageNotifyRoutineEx](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/nf-ntddk-pssetloadimagenotifyroutineex), this callback is triggered whenever a PE image is mapped into memory by the kernel. It exposes the image name, the target process ID, and the base address of the mapping. It is useful for detecting the loading of `malicious DLLs` or `abnormal modules` into legitimate processes.

- **Thread Creation/Termination**: Registered through [PsSetCreateThreadNotifyRoutine](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/nf-ntddk-pssetcreatethreadnotifyroutine), this callback is invoked whenever a thread is created or terminated and exposes the process `PID` and the `TID` of the thread involved. It is especially useful for detecting injection techniques such as thread hijacking or remote thread creation through [NtCreateThreadEx](https://ntdoc.m417z.com/ntcreatethreadex).

- **Handle Operation**: Registered through [ObRegisterCallbacks](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-obregistercallbacks), this callback is invoked before and after each handle `open` or `duplication` operation on a kernel object, typically a process or thread. It allows the requested access rights to be inspected or restricted. For example, this callback can be used to block handle access requests targeting the `Local Security Authority Subsystem Service (LSASS)`.

- **Registry Operation**: Registered through [CmRegisterCallback](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-cmregistercallback) or its extended version, [CmRegisterCallbackEx](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-cmregistercallbackex), this callback is triggered before and after every registry operation, whether it is a read, a write, key creation, or key deletion. It is commonly used to monitor changes to persistence-related keys or to block writes to sensitive locations.


#### Enumerating Callbacks Registered by Sysmon

[Sysmon](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon) is a very popular tool in detection engineering because it can collect rich, structured kernel telemetry without requiring you to write your own driver. By registering with the kernel callback objects described above, it exposes normalized events that can be consumed directly by a SIEM or an EDR.

In WinDbg, using a local debugging session on a machine where Sysmon is installed, we can enumerate the callbacks registered by the tool's driver (`SysmonDrv.sys`). We can use the [SwishDbgExt](https://github.com/MagnetForensics/SwishDbgExt) plugin to make this easier.

```shell
!load C:\Tools\SwishDbgExt\Release\x64\SwishDbgExt.dll

lkd> .reload

lkd> lmmSysmon*
Browse full module list
start             end                 module name
fffff805`21680000 fffff805`216ae000   SysmonDrv   (deferred)      

lkd> !ms_callbacks

[*] IopFsNotifyChangeQueueHead:
     Object: 0xFFFFB102D3EC1860 Driver Object: 0xFFFF9F08D0A30A00 Procedure: 0xFFFFF80116B667D0 (FLTMGR!FltpFsNotification) 

[*] PnpProfileNotifyList:
     Object: 0xFFFFB102D5150080 Driver Object: 0xFFFF9F08D0EC0400 Session: 0x0 Procedure: 0xFFFFF8011FBA9660 (i8042prt!I8xProfileNotificationCallback) 

[*] PspCreateProcessNotifyRoutine:
     <SNIP>
     Procedure: 0xFFFFF80521689970 (SysmonDrv+0x9970) <---

[*] PspLoadImageNotifyRoutine:
     <SNIP>
     Procedure: 0xFFFFF80521690850 (SysmonDrv+0x10850) <---

[*] CallbackListHead:
     <SNIP>
     Procedure: 0xFFFFF8052168C230 (SysmonDrv+0xc230) <---
```

This shows that Sysmon registers callbacks to capture events related to process creation ([Sysmon Event ID 1](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90001)), image loading ([Sysmon Event ID 7](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?source=Sysmon&eventID=7)), and operations on the Windows Registry. Sysmon can also register callbacks to capture remote thread creation events within a process ([Sysmon Event ID 8](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90008)), as well as process handle access operations targeting a remote process ([Sysmon Event ID 10](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90010)).


<div class="card bg-light">
    <div class="card-body">
    <p class="mb-0">The HTB Academy module <a href="https://academy.hackthebox.com/course/preview/windows-kernel-telemetry--detection-techniques">Windows Kernel Telemetry & Detection Techniques</a> covers these callback objects and shows how they can be used in practice to collect telemetry and implement detection logic on top of them.
    </p>
    </div>
</div>

#### MSR Hooking

Another technique that can be used to intercept and redirect system calls in the Windows kernel is [Model-Specific Register (MSR)](https://en.wikipedia.org/wiki/Model-specific_register) hooking.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">An MSR (Model-Specific Register) is a special x86 processor register that can only be accessed from ring 0 through the <code>RDMSR</code>/<code>WRMSR</code> instructions. It is used to control low-level CPU features. The <code>IA32_LSTAR</code> MSR (MSR <code>0xC0000082</code>) holds the address to which the CPU jumps to when a <code>SYSCALL</code> instruction is issued from user mode. On Windows, it points to <code>KiSystemCall64</code>, which is the entry point for all 64-bit system calls.</p>
    </div>
</div>

Kaspersky is one example of software that uses this method to intercept system calls in kernel mode.

In that context, [KasperskyHook](https://github.com/iPower/KasperskyHook) is a research project built around the fact that Kaspersky installs its own hypervisor (`klhk.sys`), which modifies `IA32_LSTAR` so that it points to its own syscall handler. That handler maintains its own [dispatch table, which is effectively a copy of the SSDT](https://en.wikipedia.org/wiki/System_Service_Descriptor_Table).

The idea behind the project is straightforward: since Kaspersky has already bypassed MSR protection for its own needs, it becomes possible to interface with its internal table to hook system calls without ever modifying the MSR directly or touching the official Windows SSDT.

In the project's source code, the [kaspersky::hook_ssdt_routine](https://github.com/iPower/KasperskyHook/blob/05db17126ae232ec866e9c98052c70cc8e985d45/KasperskyHookDrv/kaspersky.cpp#L201-L223) function is the one that stands out. It is responsible for patching the `klhk.sys` image in order to alter the dispatch table it builds and replace its entries with those of a third-party driver.

```cpp
bool kaspersky::hook_ssdt_routine( unsigned short index, void* dest, void** poriginal )
{
	if ( !system_dispatch_array || !dest || !poriginal )
		return false;

	//
	// Get SSDT service count.
	//
	const auto svc_count = get_svc_count_ssdt( );

	//
	// Kaspersky's SSDT isn't built / invalid index.
	//
	if ( !svc_count || index >= svc_count )
		return false;

	//
	// Swap entry -> The hook is done here!
	//
	*poriginal = *system_dispatch_array[ index ];
	*system_dispatch_array[ index ] = dest;
	return true;
}
```


# Windows Telemetry Capabilities Breakdown - Part 2
---

Continuing from the previous section, let us look at a few additional telemetry sources provided by Windows and how you can explore for yourself which telemetry capabilities are supported by a specific EDR solution.

### Network Filtering Drivers

To filter network traffic, a driver can insert itself into the network stack through two main approaches:

- The first is an NDIS filter driver. These drivers sit between miniport adapters and protocol drivers and can monitor and modify the interaction between them. They therefore operate at the data link layer, before packets are even passed up to `TCP/IP`.

    <div class="card bg-light">
        <div class="card-body">
            <p class="mb-0">
			  <a href="https://en.wikipedia.org/wiki/Network_Driver_Interface_Specification">NDIS</a> is a Windows API that provides a standardized interface between network protocol drivers such as <code>TCP/IP</code> and network adapter drivers.</p>
        </div>
    </div>
	
- The second relies on [Windows Filtering Platform (WFP)](https://learn.microsoft.com/en-us/windows/win32/fwp/windows-filtering-platform-start-page). WFP exposes [callout drivers](https://learn.microsoft.com/en-us/windows-hardware/drivers/network/introduction-to-windows-filtering-platform-callout-drivers) that register at specific layers of the `TCP/IP` stack, such as IP, transport, and application, and can inspect, modify, or block traffic. This is the more modern approach and the one most widely used today.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The HTB Academy <a href="https://academy.hackthebox.com/course/preview/windows-kernel-telemetry--detection-techniques">Windows Kernel Telemetry & Detection Techniques</a> module covers the implementation of callout drivers in detail and explains how they enable packet interception at different levels of the <code>TCP/IP</code> stack.</p>
    </div>
</div>

### FileSystem Minifilter Drivers 

A minifilter driver is a kernel-mode driver that registers with the Filter Manager, that is, `fltmgr.sys`, through [FltRegisterFilter](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/fltkernel/nf-fltkernel-fltregisterfilter) by supplying an [FLT_REGISTRATION](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/fltkernel/ns-fltkernel-_flt_registration) structure that defines the operation callbacks and instance callbacks.

When the driver loads, the Filter Manager invokes the [InstanceSetupCallback](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/fltkernel/nc-fltkernel-pflt_instance_setup_callback) routine for every volume already present on the system and then invokes it again each time a new volume is mounted.

Interception relies on [IRPs (I/O Request Packets)](https://learn.microsoft.com/en-us/windows-hardware/drivers/gettingstarted/i-o-request-packets), which are the structures Windows generates for every file operation. When an application calls [CreateFile](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-createfilea) or [WriteFile](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-writefile), the kernel generates an [IRP_MJ_CREATE](https://learn.microsoft.com/en-us/windows-hardware/drivers/kernel/irp-mj-create) or [IRP_MJ_WRITE](https://learn.microsoft.com/en-us/windows-hardware/drivers/kernel/irp-mj-write) IRP that travels down the stack to the file system driver, such as [ntfs.sys](https://en.wikipedia.org/wiki/NTFS), [fastfat.sys](https://learn.microsoft.com/en-us/samples/microsoft/windows-driver-samples/fastfat-file-system-driver/), [refs.sys](https://learn.microsoft.com/en-us/windows-server/storage/refs/refs-overview), and so on.

All IRP major functions implemented by a driver can be inspected in WinDbg during a kernel debugging session with the [!drvobj](https://learn.microsoft.com/en-us/windows-hardware/drivers/debuggercmds/-drvobj) command. In the following example, we display the IRP major functions handled by the driver that implements the NTFS file system, namely `ntfs.sys`. For instance, the dispatch routine for `IRP_MJ_CREATE` is `Ntfs!NtfsFsdCreate`. Dispatch entry points that are not implemented by a driver point to `IopInvalidDeviceRequest`, which completes the IRP with an error status indicating that the major function is invalid for that device.

```shell
0: kd> !drvobj \FileSystem\Ntfs 7

<SNIP>

Dispatch routines:
[00] IRP_MJ_CREATE                      fffff8042597bca0    Ntfs!NtfsFsdCreate
[01] IRP_MJ_CREATE_NAMED_PIPE           fffff8041ff159c0    nt!IopInvalidDeviceRequest
[02] IRP_MJ_CLOSE                       fffff8042597ae60    Ntfs!NtfsFsdClose
[03] IRP_MJ_READ                        fffff80425899070    Ntfs!NtfsFsdRead
[04] IRP_MJ_WRITE                       fffff804258aaf50    Ntfs!NtfsFsdWrite
[05] IRP_MJ_QUERY_INFORMATION           fffff8042597cd60    Ntfs!NtfsFsdDispatchWait
[06] IRP_MJ_SET_INFORMATION             fffff804259b0570    Ntfs!NtfsFsdSetInformation
[07] IRP_MJ_QUERY_EA                    fffff8042597cd60    Ntfs!NtfsFsdDispatchWait
[08] IRP_MJ_SET_EA                      fffff8042597cd60    Ntfs!NtfsFsdDispatchWait
[09] IRP_MJ_FLUSH_BUFFERS               fffff804259e40d0    Ntfs!NtfsFsdFlushBuffers
[0a] IRP_MJ_QUERY_VOLUME_INFORMATION    fffff804259e1780    Ntfs!NtfsFsdDispatch
[0b] IRP_MJ_SET_VOLUME_INFORMATION      fffff804259e1780    Ntfs!NtfsFsdDispatch
[0c] IRP_MJ_DIRECTORY_CONTROL           fffff80425971a40    Ntfs!NtfsFsdDirectoryControl
[0d] IRP_MJ_FILE_SYSTEM_CONTROL         fffff8042599dd50    Ntfs!NtfsFsdFileSystemControl
[0e] IRP_MJ_DEVICE_CONTROL              fffff8042599dbd0    Ntfs!NtfsFsdDeviceControl
[0f] IRP_MJ_INTERNAL_DEVICE_CONTROL     fffff8041ff159c0    nt!IopInvalidDeviceRequest
[10] IRP_MJ_SHUTDOWN                    fffff80425adfc10    Ntfs!NtfsFsdShutdown
[11] IRP_MJ_LOCK_CONTROL                fffff804258da160    Ntfs!NtfsFsdLockControl
[12] IRP_MJ_CLEANUP                     fffff8042597b800    Ntfs!NtfsFsdCleanup
[13] IRP_MJ_CREATE_MAILSLOT             fffff8041ff159c0    nt!IopInvalidDeviceRequest
[14] IRP_MJ_QUERY_SECURITY              fffff804259e1780    Ntfs!NtfsFsdDispatch
[15] IRP_MJ_SET_SECURITY                fffff804259e1780    Ntfs!NtfsFsdDispatch
[16] IRP_MJ_POWER                       fffff8041ff159c0    nt!IopInvalidDeviceRequest
[17] IRP_MJ_SYSTEM_CONTROL              fffff8041ff159c0    nt!IopInvalidDeviceRequest
[18] IRP_MJ_DEVICE_CHANGE               fffff8041ff159c0    nt!IopInvalidDeviceRequest
[19] IRP_MJ_QUERY_QUOTA                 fffff8042597cd60    Ntfs!NtfsFsdDispatchWait
[1a] IRP_MJ_SET_QUOTA                   fffff8042597cd60    Ntfs!NtfsFsdDispatchWait
[1b] IRP_MJ_PNP                         fffff804259f28a0    Ntfs!NtfsFsdPnp
```


<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The HTB Academy <a href="https://academy.hackthebox.com/course/preview/windows-kernel-telemetry--detection-techniques">Windows Kernel Telemetry & Detection Techniques</a> module covers the implementation of minifilter drivers and how they can intercept I/O requests targeting NTFS and NPFS. The module also explains how this type of driver can be used to detect LPE techniques employed by C2 frameworks such as Metasploit.</p>
    </div>
</div>

### Antimalware Scan Interface (AMSI)

[Antimalware Scan Interface (AMSI)](https://learn.microsoft.com/en-us/windows/win32/amsi/antimalware-scan-interface-portal) is a set of Windows APIs introduced with Windows 10 that allows any application to submit arbitrary content to the antimalware solution installed on the system for inspection before execution. The interface is agnostic to the type of content being scanned. PowerShell scripts, VBScript, Office macros, memory buffers, and strings can all be submitted through the same API.

AMSI is implemented in `amsi.dll` and integrates natively with PowerShell, Windows Script Host, .NET, and other runtimes. It is a major detection surface for fileless attacks because it operates at execution time, after any potential deobfuscation of the content.

The following AMSI APIs are essential to the AMSI scanning workflow:

- [AmsiInitialize](https://learn.microsoft.com/en-us/windows/win32/api/amsi/nf-amsi-amsiinitialize) initializes the API and returns a `HAMSICONTEXT` handle that must be passed to all subsequent calls.

```cpp
    HRESULT AmsiInitialize(
    [in]  LPCWSTR      appName,
    [out] HAMSICONTEXT *amsiContext
    );
```

- [AmsiOpenSession](https://learn.microsoft.com/en-us/windows/win32/api/amsi/nf-amsi-amsiopensession) opens a session in which multiple scan requests can be correlated with one another.

```cpp
    HRESULT AmsiOpenSession(
    [in]  HAMSICONTEXT  amsiContext,
    [out] HAMSISESSION *amsiSession
    );
```

- [AmsiScanBuffer](https://learn.microsoft.com/en-us/windows/win32/api/amsi/nf-amsi-amsiscanbuffer) submits an arbitrary memory buffer for scanning and returns an `AMSI_RESULT`.

```cpp
    HRESULT AmsiScanBuffer(
    [in]           HAMSICONTEXT amsiContext,
    [in]           PVOID        buffer,
    [in]           ULONG        length,
    [in]           LPCWSTR      contentName,
    [in, optional] HAMSISESSION amsiSession,
    [out]          AMSI_RESULT  *result
    );
```

- [AmsiScanString](https://learn.microsoft.com/en-us/windows/win32/api/amsi/nf-amsi-amsiscanstring) does the same for a Unicode string.

```cpp
    HRESULT AmsiScanString(
    [in]           HAMSICONTEXT amsiContext,
    [in]           LPCWSTR      string,
    [in]           LPCWSTR      contentName,
    [in, optional] HAMSISESSION amsiSession,
    [out]          AMSI_RESULT  *result
    );
```

### Windows Auditing Strategy

[Windows Auditing](https://www.varonis.com/blog/windows-file-system-auditing) is a native mechanism that generates security events in the [Event Log](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/default.aspx) whenever a specific action occurs on the system. Configured through `auditpol` or Group Policy, it operates at the level of the [Security Reference Monitor (SRM)](https://ldapwiki.com/wiki/Wiki.jsp?page=Security%20Reference%20Monitor#top), the kernel component responsible for access decisions.

It works as a two-level system. [auditpol](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/auditpol) enables an audit category globally, which is the prerequisite that tells the SRM it is allowed to generate events of a given type.

```shell
C:\> auditpol /get /category:"Object Access"

System audit policy
Category/Subcategory                      Setting
Object Access
  File System                             Success and Failure
  Registry                                Success and Failure
  Kernel Object                           Success and Failure
  SAM                                     No Auditing
  Certification Services                  No Auditing
  Application Generated                   No Auditing
  Handle Manipulation                     Success and Failure
  File Share                              No Auditing
  Filtering Platform Packet Drop          No Auditing
  Filtering Platform Connection           No Auditing
  Other Object Access Events              No Auditing
  Detailed File Share                     No Auditing
  Removable Storage                       No Auditing
  Central Policy Staging                  No Auditing
```

The configuration above enables `Success and Failure` auditing for the `File System`, `Registry`, `Kernel Object`, and `Handle Manipulation` subcategories. As a result, file read, write, and delete attempts can be logged whether they succeed or fail, along with registry access and handle operations involving kernel objects.

To audit a specific file or directory, you must configure a [SACL (System Access Control List)](https://learn.microsoft.com/en-us/windows/win32/secauthz/access-control-lists#dacls-and-sacls) (System Access Control List) entry under _Security > Advanced > Auditing_. That entry specifies which users are subject to auditing, which access permissions are tracked, and whether Windows logs successful access, failed access, or both. `auditpol` enables the auditing policy itself, whereas the SACL controls which actions are actually written to the audit log.


The image below shows the Windows **Advanced Security Settings** dialog for the folder `C:\Users\Administrator\AppData\Local\Microsoft\Credentials`. It illustrates the second level of the two-level auditing system described above, where a SACL entry has been configured for the `Everyone` principal. The audited permission is `Read & Execute`. The scope of the SACL entry applies to the folder and to its subfolders and files.

![](images/module-558-038.png)

[The following spreadsheet](https://docs.google.com/spreadsheets/d/1Y3MHsgDWj_xH4qrqIMs4kYJq1FSuqv4LqIrcX24L10A/edit?gid=0#gid=0) maps the different Event IDs generated by the Windows auditing policy to the Win32 APIs involved in producing those events. The same spreadsheet can be downloaded from the module resources. 

For example, the document shows that `OpenProcess` can trigger Event ID [4656: A handle to an object was requested](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4656), while an API such as `LogonUserA` can lead to Event ID [4624: An account was successfully logged on](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4624).

![](images/module-558-040.png)

---
## Telemetry Ingested by Real-World EDRs

The [following AV-Comparatives document](https://www.av-comparatives.org/wp-content/uploads/2025/09/EPR_Comparative_2025.pdf) presents the 2025 edition of its comparison of endpoint protection and response solutions. It notably highlights how these telemetry sources are used across several well-known EDR vendors, including CrowdStrike, Elastic, Fortinet, and Kaspersky.

![alt text](images/module-558-037.png)


![alt text](images/module-558-036.png)

It mostly covers the techniques we discussed and shows just how heavily security products rely on them.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Although not covered in this section or the previous one, some of the mechanisms referenced in the document, such as hardware breakpoints, are also discussed in HTB Academy modules like <a href="https://academy.hackthebox.com/course/preview/windows-low-level-detectability">Windows Low Level Detectability</a>, which shows how hardware breakpoints can create detection opportunities for techniques designed to bypass userland hooks.</p>
    </div>
</div>

### EDR Telemetry Project

The [EDR Telemetry](https://www.edr-telemetry.com/) project also provides an up-to-date view of which telemetry sources are used and consumed by specific EDRs. Its primary goal is to encourage EDR vendors to be more transparent about the telemetry they make available to their customers. The project's scope also extends to Linux and macOS.

![](images/module-558-039.png)


# Understanding Telemetry Sources

---

## Introduction

You're in your SIEM or your EDR/XDR, and you get an alert. You search through the data and find a suspicious executable on a user's machine, and you think it is evil. After some investigation, you're convinced it's evil. Now what?

You've identified it's evil, but what do we do next? This is often a question for many SOC analysts or new defenders in the industry. Generally, just identifying malware is never enough. Are we sure they didn't do any damage? Set any backdoors? Establish persistence? Move laterally? How do we validate this information and see how far the attacker got?

Generally, it is at this point that we have several options for moving forward. Some include further hunting in Splunk or your EDR solution, while others analyze the malware you just discovered to determine its possible actions and hunt those targets directly instead. If you understand the capabilities of the discovered malware, you can identify actions beyond the single malicious process you may have found, as other versions of this malware may perform similar actions on different boxes and processes.

By studying various malware samples and analyzing malware behavior with various tools, we will be able to craft hypotheses that we can use to hunt down this malware wherever else it may reside and all the actions it may have performed.

Understand, however, that a malware can operate in such a way as to give you very little information. Because this is an introductory module, the malware samples used in it are designed for educational purposes. So, you may not encounter identical malware in real-world environments, however, the techniques demonstrated are taken from real-world malware samples. It's important mainly to understand that, in a real-world scenario, not everything can always be discovered easily, but you can often create a story based on what does exist and what you can find.


## Getting Started

We will be doing some basic levels of reverse engineering on both the dynamic and static level to better analyze the malware samples we have discovered in this section. To do this we will need some tools. Keep in mind before we continue though, we will discuss looking at malware and making hypotheses together, but we will not be doing a deep reverse engineering, as that's not the goal here. This means our reverse engineering work will focus on the very basic things we can try to assess with very little knowledge of reversing.

First, we will need a decompiler. We will be using [Ghidra](https://ghidra-sre.org/), though feel free to use any you may already be comfortable with such as [IDA](https://hex-rays.com/ida-free). Next, we will use [Procmon](https://learn.microsoft.com/en-us/sysinternals/downloads/procmon) to analyze how malware functions as it executes. This can give us additional insights in instances where it may be obfuscated or if static analysis isn't your best asset. Third, we will leverage [SystemInformer](https://systeminformer.sourceforge.io/downloads.php), this can give us insight into how the malware is operating in memory, again in an easier way than leveraging static code analysis may be for many people. Then, we will use [Api Monitor](http://www.rohitab.com/apimonitor) to monitor Windows API calls. Python [anaconda3](https://www.anaconda.com/download) is also used so we can play with [Frida](https://frida.re/) hooking. Finally, we will use [Yara](https://virustotal.github.io/yara/) to create some byte signatures. Other tools will be used as we go as well, but these are the core tools we will leverage to dissect the malware and the attacker's goals.

## Understanding WinAPI and its telemetry

So let's start by addressing the core of how most utilities will detect you: the WinAPI. Let's start by addressing what the WinAPI is.

The WinAPI is an API provided by Windows to developers to expedite development tremendously as needed. An API is essentially a series of libraries to help developers code faster on certain things they may be doing often, such as creating threads, writing to the heap to store data, or even opening other processes for example programmatically. By leveraging this API, developers can run just a few functions to do things like create network connections rather than re-creating everything themselves, which would be much harder and take much longer.

The Windows API functions are highly documented by third parties and even Microsoft themselves. Often, a simple Google search of an API name will provide the definitions and how each argument works.

Here is an example of the definition of the [CreateRemoteThread](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createremotethread) function. 

```cpp
HANDLE CreateRemoteThread(
  [in]  HANDLE                 hProcess,
  [in]  LPSECURITY_ATTRIBUTES  lpThreadAttributes,
  [in]  SIZE_T                 dwStackSize,
  [in]  LPTHREAD_START_ROUTINE lpStartAddress,
  [in]  LPVOID                 lpParameter,
  [in]  DWORD                  dwCreationFlags,
  [out] LPDWORD                lpThreadId
);
```

As we can see here, it accepts 7 different arguments. The most important arguments for our hunts would most likely be `hProcess` (the process we are injecting into) and `lpStartAddress` (the pointer to where code will begin execution). You can already start to see, hopefully, how identifying these APIs and their information is not only useful for developers (or attackers), but defenders as well.

Before we continue, a quick note. All executables can obviously already be run by simply double clicking it for analysis. For DLLs this will not work. The advised solution is to use `rundll32.exe` to run your DLL and debug through that. The command you'd use is the following:


```shell
rundll32.exe dllname,exportfunction
```

Don't worry if the `exportfunction` argument you pass doesn't actually exist. If you have code in [DllMain](https://learn.microsoft.com/en-us/windows/win32/dlls/dllmain), `rundll32` will still load the DLL and run it. Now, let's move back on to analysis.

[API Monitor](https://www.rohitab.com/apimonitor) is a utility that hooks all the Windows APIs it has definitions for (which is basically all the important ones we need, at minimum) and tells us how the API was run and what it did. Let's go ahead and open API Monitor to see how this looks. Before we can start monitoring the APIs we need, there are a few boxes we need to tick; refer to the following image:

![alt text](images/module-558-042.png)

We don't want to enable all of these because we would just overload ourselves with information; this is going to be pretty verbose as it is. Microsoft .NET means monitoring .NET APIs, which is useful for things like unmanaged PowerShell. NTNative means we are monitoring the native APIs in NTDLL (more on this later), and the Visual C++ runtime library means monitoring functions like `memcpy`, which allows us to see how the process interacts with memory. The rest should be fairly self-explanatory based on the name. With these boxes enabled, we can now attach to a process and begin monitoring it. We will do testing with `cmd`:

![alt text](images/module-558-041.png)

Let's run a test command:

```shell
C:\Users\User1> dir
 Volume in drive C has no label.
 Volume Serial Number is 3E05-79E5

 Directory of C:\Users\User1

05/13/2026  10:48 PM    <DIR>          .
05/13/2026  10:48 PM    <DIR>          ..
05/09/2025  06:28 PM    <DIR>          .conda
05/13/2026  10:40 PM    <DIR>          .ghidra
05/09/2025  06:08 PM    <DIR>          3D Objects
05/09/2025  06:08 PM    <DIR>          Contacts
08/05/2025  10:34 PM    <DIR>          Desktop
05/13/2026  10:40 PM                 0 Detection-Engineering.gpr
05/13/2026  10:48 PM               247 Detection-Engineering.lock
05/13/2026  10:48 PM                 0 Detection-Engineering.lock~
05/13/2026  10:47 PM    <DIR>          Detection-Engineering.rep
05/11/2026  11:42 PM    <DIR>          Documents
05/13/2026  10:39 PM    <DIR>          Downloads
05/09/2025  06:08 PM    <DIR>          Favorites
05/09/2025  07:23 PM                 0 GhidraLab.gpr
05/09/2025  07:36 PM    <DIR>          GhidraLab.rep
05/09/2025  06:08 PM    <DIR>          Links
05/09/2025  06:28 PM    <DIR>          miniconda3
05/09/2025  06:08 PM    <DIR>          Music
05/09/2025  06:10 PM    <DIR>          OneDrive
05/09/2025  06:10 PM    <DIR>          Pictures
05/09/2025  06:08 PM    <DIR>          Saved Games
05/09/2025  06:10 PM    <DIR>          Searches
05/14/2025  09:01 AM    <DIR>          Videos
               4 File(s)            247 bytes
              20 Dir(s)  27,582,545,920 bytes free
```

And the results captured in API Monitor are as follows. We can see that it has captured when and where we typed the `dir` command:

![alt text](images/module-558-045.png)

Here we can see some heap functions, functions to resolve a directory, and a function to open file handles, etc. If we are confused about any of these functions, as previously stated, we can luckily search them.

![alt text](images/module-558-044.png)

Let's look up the [NtQueryVolumeInformationFile](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-ntqueryvolumeinformationfile) function in Microsoft's documentation, and we are presented with the following information:

![alt text](images/module-558-043.png)

So we can presume this function is used to obtain more information about our "C" volume. So what if we want to obtain this information at scale? How does API Monitor obtain this information? How does an EDR provide this information to us?

API Monitor uses userland hooking. The most common libraries to perform hooking include [minhook](https://github.com/TsudaKageyu/minhook) and Microsoft [detours](https://github.com/microsoft/Detours). Userland hooking means essentially intercepting a function's flow so it first goes to a function we own instead. By doing this, we can observe the arguments passed to us, log them, and then proceed to use them in the real function by redirecting the flow back. We could not even pass the same arguments back and have our hooked function completely change the user's intended behavior. If you want to practice userland hooking on your own, Frida is highly recommended, as it makes it very simple and does not require programming knowledge.

## Userland Hooking using Frida

We can install Frida and now try hooking [CreateFileW()](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-createfilew) function on `cmd`. We can type the following to install frida:

```shell
pip install frida
```

**Note**: Frida is already installed on target (VM). 

Now we need to create a JavaScript file that tells Frida which function we want to hook and which arguments we want to be reported. We'll make a file called `hook.js` with the contents below:

```javascript
var createFileW = Module.getExportByName("kernel32.dll", "CreateFileW");

Interceptor.attach(createFileW, {
    onEnter: function(args)
    {
        console.log("\n========== CreateFileW ==========");
        console.log("lpFileName           : " + args[0].readUtf16String());
        console.log("dwDesiredAccess      : 0x" + args[1].toUInt32().toString(16));
        console.log("dwShareMode          : 0x" + args[2].toUInt32().toString(16));
        console.log("lpSecurityAttributes : " + args[3]);
        console.log("dwCreationDisposition: " + args[4].toUInt32());
        console.log("dwFlagsAndAttributes : 0x" + args[5].toUInt32().toString(16));
        console.log("hTemplateFile        : " + args[6]);
    }
});
```

This Frida script hooks the Windows API function `CreateFileW()` and prints all the arguments passed to it whenever a process calls the function.

![alt text](images/module-558-047.png)

Now, let's open an Anaconda Prompt from the Start Menu.

![alt text](images/module-558-046.png)

And we can also start a Command Prompt process which we'll hook. 

To hook our Command Prompt, we can use the following command:

```shell
frida -p <pid> -l hook.js
```

![alt text](images/module-558-049.png)

The hook is successful. We can see all the parameters and their values. For example - the first parameter shows the name of the file that is created. The second parameter shows the requested access to the file. We can check the documentation to find the relevant constants defined for the generic access rights.

![alt text](images/module-558-048.png)

In this case, the value of `dwDesiredAccess` is `0x40000000`, which corresponds to: `GENERIC_WRITE`. This means the caller wants write access to the file.

So with this, we can see some of how `cmd` creates a new file. Now let's go ahead a bit further and play with `MessageBox()` and `Sleep()` functions. We'll understand this with a sample `Example5.exe` which is available at the following path: `C:\Users\LabUser\Desktop\Lesson_EXES\`.

This sample spawns a `MessageBox`, and we'll use Frida to hook it and just print the first argument of the `MessageBox`:

```javascript
var MB = Module.getExportByName(null, "MessageBoxA");

Interceptor.attach(MB , {
    onEnter: function(args)
    {
        console.log("Buffer dump:\n" + hexdump(args[1]));
    }
});
```

Let's run the following command:

```shell
frida .\Example5.exe -l .\hook.js
```

![alt text](images/module-558-050.png)

So here we can see the `TEST` message shown in the MessageBox appear in our printout in the hexdump. So now, let's change that argument:

```javascript
var MB = Module.getExportByName(null, "MessageBoxA");

Interceptor.attach(MB , {
    onEnter: function(args)
    {
        console.log("Buffer dump:\n" + hexdump(args[1]));

        const newStr = Memory.allocUtf8String("New String");
        this.newStr = newStr;
        args[1] = newStr;
    }
});
```

So let's talk about this first, as it's not necessarily straightforward. First, we print the argument as a hexdump like before. Next, we allocate new memory for a string named "New String". Because of how C and C++ programs naturally work, to change the argument we have to basically allocate a new string in my memory to act as our new argument and replace the old one. Here, we allocate a string, "New String", into memory and store the pointer in the `newStr` variable. Next, we do `this.newStr = newStr`; as Frida best practices to ensure it can be properly referenced. Finally, we set `args[1]` to change the second argument to our new string. Let's run this:

Now, let's run Frida again with the updated `hook.js` file:

```shell
frida .\Example5.exe -l .\hook.js
```

![alt text](images/module-558-051.png)

Great! So we can see the old "TEST" argument, but we can also see our actual altered argument presented in the `MessageBox`. This means that we can now print both arguments and control them. Let's do one more example.

You may have noticed by now that this executable sleeps for quite a while before exiting out. This sort of behavior could easily annoy us and get in the way and make the analysis take longer. Let's go ahead and alter the sleep to be `0`.

```javascript
var Sleep = Module.getExportByName(null, "Sleep");

Interceptor.attach(Sleep , {
    onEnter: function(args)
    {
        console.log("Buffer dump:\n" + args[0]);

        args[0] = ptr(0x0)
    }
});
```

So here, the first thing we do again is dump the argument passed to the function. If we look at the definition for [Sleep](https://learn.microsoft.com/en-us/windows/win32/api/synchapi/nf-synchapi-sleep) we see that it only takes one argument, which is the number of milliseconds to sleep. This means if we dump the first argument, we'll get the current sleep time in milliseconds. Then, we take that first argument and set it to `0x0`, or otherwise just known as 0. Now, why does this just work whereas above we had to allocate new memory for our string? This is because of how integers work. Numbers don't really need to be pointed to and saved in memory like strings because all data in binary is already numbers, and we can simply take advantage of that. So for `sleep`, we'll give it a hex arg of `0x0000000000000000` to basically set the sleep time to 0 in milliseconds as an integer argument, and the `ptr()` surrounding it basically just makes it a valid value when passed. So let's run the code:

![alt text](images/module-558-052.png)

You should notice that the process basically exited instantly this time. The sleep value, `0x2710`, is in hex. We need to convert this to decimal, then divide by 1000 to convert to seconds. The decimal number is 10000 and divided by 1000 is 10. This means we can confirm the original sleep was 10 seconds, and now we altered it to 0.

This can be useful for altering program control to achieve desired behaviors, or for altering behaviors to achieve goals, like controlling the PID used for memory injection so it injects into a different process to see how it would look. Hooking is incredibly useful for your analysis adventures.

While EDR does use these mechanisms as well, userland hooking is considered notoriously weak because there are many ways to bypass it. Syscall tools (more on this later), such as [Syswhispers3](https://github.com/klezVirus/SysWhispers3), can bypass these hooks, as can manually restoring the function (for example, [APIunhooker](https://github.com/RedLectroid/APIunhooker)), so that it's no longer rerouted to the EDR. As a result, in an attempt to be more robust, EDR tried to move into the kernel so it can no longer simply be unhooked from userland.

What does it mean that EDR lives more in the kernel now? There are two mechanisms Windows has provided to allow us to observe telemetry directly where it happens and when it happens, without having to hook functions in userland anymore. These mechanisms include, but are not limited to, `ETW Threat Intelligence` and `kernel callback drivers`.

There are both advantages and disadvantages to using these in place of hooking. The main disadvantage is that ETW-TI (ETW Threat Intelligence) is asynchronous; this means it performs absolutely no blocking in real time, and it will simply obtain event data and then provide it to us to assess how to proceed. Kernel callbacks are real-time and can block in the same way userland hooks do (often better), but unfortunately they are limited in what they provide to us, so they still don't give us the full utility of userland hooking. As a result, you will often see EDR using all three together to get a more robust picture of an environment.


# ETW and Kernel Callbacks
---

## Introduction

In this section, we'll understand ETW and Kernel Callbacks. Understanding our telemetry and what we can obtain and see is key to effectively taking what we extract from malware and hunting for it at scale in our SIEM or EDR.

A quick and simple way to observe some kernel callback data is by simply installing `Sysmon`. Sysmon leverages a driver that uses kernel callbacks to provide us with telemetry on registry events, file reads, remote threads, DLL loads, and more. By installing Sysmon and using a default config like the one [here](https://github.com/olafhartong/sysmon-modular), we can target the malware's executable and view the Sysmon event logs to see if there are any kernel callback actions performed that we can hunt on at scale that are obviously or seemingly suspicious. 

## Sysmon

`Sysmon` is a Windows system service and device driver that, once installed on a system, remains resident across system reboots to monitor and log system activity to the Windows event log. It provides detailed information about process creations, network connections, and changes to file creation time.

Sysmon is already installed on the target (VM). We can check the status here:


```shell
C:\> sc query sysmon64

SERVICE_NAME: sysmon64
        TYPE               : 10  WIN32_OWN_PROCESS
        STATE              : 4  RUNNING
                                (STOPPABLE, NOT_PAUSABLE, IGNORES_SHUTDOWN)
        WIN32_EXIT_CODE    : 0  (0x0)
        SERVICE_EXIT_CODE  : 0  (0x0)
        CHECKPOINT         : 0x0
        WAIT_HINT          : 0x0

C:\> 
```

The sysmon config file is located at the following location:

`C:\Users\LabUser\Desktop\Utilities\Utilities\Sysmon\sysmonconfig-excludes-only.xml`

If we make any change to the Sysmon Config, we need to reload it using the following command in an elevated command prompt:

```shell
C:\> sysmon64 -c C:\Users\LabUser\Desktop\Utilities\Utilities\Sysmon\sysmonconfig-excludes-only.xml

System Monitor v15.15 - System activity monitor
By Mark Russinovich and Thomas Garnier
Copyright (C) 2014-2024 Microsoft Corporation
Using libxml2. libxml2 is Copyright (C) 1998-2012 Daniel Veillard. All Rights Reserved.
Sysinternals - www.sysinternals.com

Loading configuration file with schema version 4.90
Configuration file validated.
Configuration updated.

C:\> 
```

We can use the Windows Event Viewer to view Sysmnon event logs. To access, we need to open Event Viewer (eventvwr.msc) from the Start menu or Run dialog (Win + R). Then, navigate to Applications and Services Logs -> Microsoft-> Windows -> Sysmon -> Operational. Click on Operational to view Sysmon events such as process creation (Event ID 1), network connections (Event ID 3), and process access (Event ID 10).

![alt text](images/module-558-053.png)

We can also send Sysmon logs to Splunk platform for running hunts and detection queries. For this, we need to add Sysmon event logs in the `inputs.conf` file of `Splunk forwarder`.  

`C:\Program Files\SplunkUniversalForwarder\etc\apps\SplunkUniversalForwarder\local\inputs.conf`

```conf
[WinEventLog://Microsoft-Windows-Sysmon/Operational]
checkpointInterval = 5
current_only = 0
disabled = 0
start_from = newest
sourcetype=wineventlog:sysmon
index=WINDOWS
```

**Note:** This is already added in the target (VM).

And then, we need to start `Splunk forwarder` on our Windows target (VM) using the following command: 

```shell
C:\> "C:\Program Files\SplunkUniversalForwarder\bin\splunk.exe" start

Splunk> Map. Reduce. Recycle.

Checking prerequisites...
        Checking mgmt port [8089]: open
New certs have been generated in 'C:\Program Files\SplunkUniversalForwarder\etc\auth'.
        Checking conf files for problems...
                Invalid key in stanza [monitor://C:\out.json] in C:\Program Files\SplunkUniversalForwarder\etc\apps\SplunkUniversalForwarder\local\inputs.conf, line 37: start_from (value: oldest).
                Your indexes and inputs configurations are not internally consistent. For more information, run 'splunk btool check --debug'
        Done
        Checking default conf files for edits...
        Validating installed files against hashes from 'C:\Program Files\SplunkUniversalForwarder\splunkforwarder-10.0.0-e8eb0c4654f8-windows-x64-manifest'
        All installed files intact.
        Done
All preliminary checks passed.

Starting splunk server daemon (splunkd)...

SplunkForwarder: Starting (pid 3448)
```

Once the service is started successfully, we can check the splunk platform for new logs from this host.

![alt text](images/module-558-055.png)

We can query for any event logs here. All sysmon event fields are available for queries here. For example, here is an example where we want to search for any process creation activity (event ID 1) where command line contains `sysmon64 -c`. 

![alt text](images/module-558-054.png)

## ETW-TI

ETW-TI, or ETW Threat Intelligence, is a subset of ETW provided directly by Microsoft specifically for the purposes of threat detection. When PatchGuard was first released, this broke many capabilities for both AV and EDR that allowed hooking functionality directly in the kernel versus the weaker userland mentioned above. Vendors tried to find a new way to detect threats, and as a result, using ETW became more prevalent. ETW, or Event Tracing for Windows, was not originally a threat detection mechanism but a debugging mechanism. AV and EDR found that the information provided was quite in-depth and allowed for very robust hunting of attackers. In order to assist vendors in becoming even more robust, Windows provided ETW-TI, which allows us to hunt commonly used APIs by attackers in the kernel in a way that is incredibly difficult to silence and is not generally possible from userland directly. Here is a list of the events that ETW-TI can provide us, courtesy of [unknown cheats](https://www.unknowncheats.me/forum/anti-cheat-bypass/605723-ac-etw-detect-suspicious-activity.html):

```
1 THREATINT_ALLOCVM_REMOTE
2 THREATINT_PROTECTVM_REMOTE
3 THREATINT_MAPVIEW_REMOTE
4 THREATINT_QUEUEUSERAPC_REMOTE
5 THREATINT_SETTHREADCONTEXT_REMOTE
6 THREATINT_ALLOCVM_LOCAL
7 THREATINT_PROTECTVM_LOCAL
8 THREATINT_MAPVIEW_LOCAL
11 THREATINT_READVM_LOCAL
12 THREATINT_WRITEVM_LOCAL
13 THREATINT_READVM_REMOTE
14 THREATINT_WRITEVM_REMOTE
15 THREATINT_SUSPEND_THREAD
16 THREATINT_RESUME_THREAD
17 THREATINT_SUSPEND_PROCESS
18 THREATINT_RESUME_PROCESS
19 THREATINT_FREEZE_PROCESS
20 THREATINT_THAW_PROCESS
21 THREATINT_ALLOCVM_REMOTE_KERNEL_CALLER
22 THREATINT_PROTECTVM_REMOTE_KERNEL_CALLER
23 THREATINT_MAPVIEW_REMOTE_KERNEL_CALLER
24 THREATINT_QUEUEUSERAPC_REMOTE_KERNEL_CALLER
25 THREATINT_SETTHREADCONTEXT_REMOTE_KERNEL_CALLER
26 THREATINT_ALLOCVM_LOCAL_KERNEL_CALLER
27 THREATINT_PROTECTVM_LOCAL_KERNEL_CALLER
28 THREATINT_MAPVIEW_LOCAL_KERNEL_CALLER
29 THREATINT_DRIVER_OBJECT_LOAD
30 THREATINT_DRIVER_OBJECT_UNLOAD
31 THREATINT_DEVICE_OBJECT_LOAD
32 THREATINT_DEVICE_OBJECT_UNLOAD
```

Based on UnknownCheats, we can actually see that anti-cheat appears to leverage ETW as well. It's a very common alerting mechanism in recent years for anything attempting to be defensive. Looking at the above, we can see 32 different events. On the right is the event name, and on the left is the event ID. We can see, for example, there is an "ALLOCVM_REMOTE" as well as an "ALLOCVM_LOCAL". So, if we wanted to hunt on remote allocations, we could simply focus on its event ID and let ETW-TI tell us which event it is. Unfortunately, not everyone can just subscribe to ETW-TI. You need an ELAM (Early Launch Anti-Malware)-signed driver, which allows your service to run as PPL (Process Protected Light). The main idea is that this allows you to initialize your driver before everyone else's in an attempt to also catch malware-enabled drivers, if possible, before they load. As you can imagine, it would make sense to restrict who can have ELAM drivers, as malware abusing this would be quite risky. More information is available [here](https://learn.microsoft.com/en-us/windows-hardware/drivers/install/early-launch-antimalware).

Fortunately (or unfortunately), users have found many ways to start processes as PPL by bypassing built-in Windows protections. One such utility is [SealighterTI](https://github.com/pathtofile/SealighterTI). However, these mechanisms have since been patched, and a new mechanism has been discovered. The user `pathtofile` has created a blog post ([here](https://blog.tofile.dev/2022/11/30/kdu_sealighter.html)) that discusses how he modified KDU, or the kernel driver utility, which exploits existing vulnerable drivers to achieve arbitrary read/write in the kernel. This further allows us to continue starting PPL processes even on a fully patched Windows machine. By compiling KDU, you can run the regular [Sealighter](https://github.com/pathtofile/Sealighter) with a custom config to subscribe to ETW-TI using a simple one-liner and config file:

```shell
kdu.exe -prv 1 -pse "C:\path\to\Sealighter.exe C:\path\to\config.json"
```

The config file:

```
{
  "session_properties": {
    "session_name": "Sealighter-Trace",
    "output_format": "file",
    "output_filename": "C:\\out.json"
  },

  "user_traces": [
    {
        "trace_name": "Microsoft-Windows-Threat-Intelligence",
        "provider_name": "{F4E1897C-BB5D-5668-F1D8-040F4D8DD344}",
        "report_stacktrace": true
    }
  ]
}
```

A pre-compiled version of KDU and an altered version of Sealighter are provided to allow you to quickly get going in case you have any trouble compiling anything. The modified Sealighter version also provides symbol resolution for stack traces for stack trace detections we will attempt to observe later.

![alt text](images/module-558-062.png)

You will need to run the utility as an admin, and if you are successful, you should see output similar to the above. Based on our config file, you will see the output in `C:\out.json`.

![alt text](images/module-558-061.png)


After opening the file, the contents can be overwhelming, so we can copy a full JSON line, paste it into CyberChef to prettify it, and view the data more clearly.

![alt text](images/module-558-060.png)

![alt text](images/module-558-059.png)

Here we can see some event details. We can see the `event_id` is `7`, which means `PROTECTVM_LOCAL`. This means `VirtualProtect` was used on a local process rather than a remote one. Then, within the properties, we can see the arguments passed to the function.

![alt text](images/module-558-058.png)

The most interesting arguments here are the `CallingProcessId`, which lets us know who made this call; the `RegionSize`, so we know how many bytes were protected; the `LastProtectionMask`, which tells us what the old protection is; and `ProtectionMask`, which tells us what the new protection is. Finally, `TargetProcessId` can be useful too, but because we know this is a `LOCAL` event based on the `event_id`, we can presume that the `TargetProcessId` will match the `CallingProcessId`.

We can decipher the protection masks by using a decimal-to-hex [converter](https://www.rapidtables.com/convert/number/decimal-to-hex.html) and then matching the hex value to the protection constants [here](https://learn.microsoft.com/en-us/windows/win32/Memory/memory-protection-constants). Decimal 32 is hex `0x20`, which means we were `PAGE_EXECUTE_READ`, and decimal 4 is hex `0x04`, which means we became `PAGE_READWRITE`.

Based on this, we can tell that the program is temporarily changing executable-only memory to writable memory to change it for whatever reason before continuing execution. If we wanted to investigate further, we could look at the provided base address in the process to see what's changed in a debugger or a utility like SystemInformer:

![alt text](images/module-558-057.png)

We can see the PID of 3040, and we can see the base address of `0x209003d0000`. Unfortunately, since `msmpeng.exe` is a protected process, we can't simply double-click the region to see the bytes there. We can, however, view the protections, among other things, and see that it has returned to RX memory and that it's `Private: Commit` memory. We'll be able to use this information when analyzing malware in general. Additionally, we can view the stack trace information:

![alt text](images/module-558-056.png)

You can see at the top of the stack trace is "ZwProtectVirtualMemory", which confirms memory protection APIs are in fact being used. We will learn more about how to hunt stack traces later.

We can also send this out.json logs to Splunk platform for running hunts and detection queries. For this, we need to include it in the `inputs.conf` file of `Splunk forwarder`.  

`C:\Program Files\SplunkUniversalForwarder\etc\apps\SplunkUniversalForwarder\local\inputs.conf`

```conf
[monitor://C:\out.json]
checkpointInterval = 5
disabled = 0
start_from = oldest
sourcetype = wineventlog:etwti
index = WINDOWS
```

With all of this, we should have a pretty robust understanding of the telemetry we obtain in our SIEM or EDR so we can make our hunts scale. Without knowing the telemetry we obtain, we cannot scale our hunts well in tools like EDR or SIEMs, and hunting information individually on every box can take a long time in large environments and is not ideal. Together with ETW/ETW-TI, kernel callbacks, and userland hooks, a treasure trove of information can be obtained from systems to allow us to be effective in our hunts.


# Study Malware Behavior - Statically

---

## Introduction

Now that we understand our telemetry sources, we can begin to dissect malware in order to create signatures or hunts we can pursue in our SIEM or EDR. We will begin with static analysis.

First, let's quickly discuss the differences between static and dynamic analysis. Static analysis is simply analyzing malware without running it. We will look at its code in a decompiler where possible, analyze strings, hashes, imports, and anything else that can give us information about its functionality as it runs. Dynamic analysis is instead running the malware and gathering information through various telemetry sources such as ETW, userland hooks, network analysis, and anything else that can give us information as it runs.

Through both dynamic and static analysis, we can start to get a full picture of not only what malware has performed, but what it can perform if it continues to live on our systems. Both are important, because a malware won't always immediately have all its evil functionality built in, dynamic analysis can give us a fuller picture. Additionally, because a dynamic run of malware won't automatically run all its features, static analysis can give us a further idea of what it can do so we can anticipate other attacks. 

## Hunting for the Main function

Starting with malware analysis, the best place to start is generally in a disassembler/decompiler. As mentioned earlier in this lesson, we will be using Ghidra as it is both free and resolves WinAPI information for us in very clean ways. Let's start by loading up a basic program we created that does nothing but open a process handle. 

We've the samples available at the following path: 
`C:\Users\LabUser\Desktop\Lesson_EXES\`

First, drag and drop the sample program into Ghidra. 

To practice this, you can open `Example.exe` from the `C:\Users\LabUser\Desktop\Lesson_EXES\Example` folder:

![alt text](images/module-558-069.png)

Next, double-click the program and make sure you click "Yes" when prompted to analyze the program:

![alt text](images/module-558-068.png)

You can view the functions under the folder named "Functions" to the left:

![alt text](images/module-558-067.png)

Here, we can double-click on "main", the standard entry point for a console application. It's important to note that we only see main because symbols are provided in this case, a luxury you won't necessarily have when analyzing malware in the wild:

![alt text](images/module-558-066.png)

And here we can see a `stricmp` for `explorer.exe` and an open process right after. Putting this information together, we can quickly ascertain that this program is trying to open `explorer.exe`. In this case, we can also see it immediately closes the handle after and does nothing, confirming that this executable is not immediately suspicious. Additionally, as previously mentioned, we can also take a look at the imports to determine, based on imports, any function an executable may use:

![alt text](images/module-558-065.png)

Here we can see `OpenProcess` again. Now, it's important to remember that just because a function is imported doesn't necessarily mean it is in use. Attackers can often obfuscate this import table to confuse us. Viewing imports is a great way to get a good overall feel for what the goal of the executable may be.

Now, let's quickly dig into one more issue here. What if we don't have the luxury of debug symbols? How do we find out where our function starts? Well, the answer is easy. Let's take a look at a binary without a `main` function. We'll open up `Example.exe` without the PDB file by moving it to another directory:

![alt text](images/module-558-064.png)

Looking here, we can see that "main" does not exist, only an entry function. If we look at the entry function, we see the following:

![alt text](images/module-558-063.png)

So, you may be asking yourself at this point, where did "main" go? How do I find it again? It's surprisingly easier than you'd think.

When compiling code, you've probably noticed that the compiler requires you to create a function called "main" or something else as your entry point. This is so when the software starts, the compiler properly knows where to point for the first code that should run. Generally, this is a great place for us to begin reversing too, when we can identify it, of course. The entry function, as the name implies, is in fact the entry point of an executable. This is true for EXEs and DLLs, as we'll see later, excluding some minor outliers you may experience. By properly tracing this function, we can later identify our main function.


At first glance, we see only two functions. One initializes a cookie based on the name (probably a security cookie), the other is called `common_main_seh()`, which seems more interesting. If we just Google it, as is common for hackers, we can find the following [article](https://stackoverflow.com/questions/64993943/what-where-is-scrt-common-main-seh). One of the answers states the following:

```
This answer shows that `__scrt_common_main_seh` is normally called during mainCRTStartup which is the default entry point for windows console applications. `__scrt_common_main_seh` is then (indirectly) responsible for calling main().
```

So, we can see based on this that the `seh` function takes us to `main` eventually if we just follow it. Using our debug symbols again, let's see how this looks normally. We'll look at an example with PDB symbols and start at the entry point this time:

![alt text](images/module-558-082.png)

This is basically what the entry point becomes with symbols (`mainCRTStartup`). This hints to us that this starts up the Visual C runtime. We can see our `__scrt_common_main_seh()` function here again, we'll click in:

![alt text](images/module-558-081.png)

By scrolling far enough, we can see where it ends up calling `main`. Taking the hint, we can see that `main` is the third function from the last here, above the uninitialized function and a function to check if it's a managed app. Using this knowledge, let's remove the PDB and see if we can find it again without symbols. Let's go back to the entry point of this program:

![alt text](images/module-558-080.png)

We can see we are back to our two functions and an entry function again. This time, we have a general idea of where to go, let's click into `__scrt_common_main_seh()`:

![alt text](images/module-558-079.png)

Our hint! Here, we can still see the `__scrt_uninitialize_crt` function, which we know is the second function from `main`. If the disassembler worked well, and if we simply try to click the second function above the uninitializer, we should be in `main`:

![alt text](images/module-558-078.png)

So, this is what we perceive to be `main`. Let's put the PDB symbols back in, click `main`, and see if we were right:

![alt text](images/module-558-077.png)

And, when compared, we have essentially the same code. We successfully found `main`. 

## Hunting for the Main function in DLL

Now, let's go ahead and try this again with a DLL. If we open up `Example.dll` with its PDB symbols (from the path `C:\Users\LabUser\Desktop\Lesson_EXES\ExampleDLL`), we should see the following:

![alt text](images/module-558-076.png)

Here, we can see the DLL looks a bit different, with `DllMain` in our face instead of `main` or any CRT initializers. If we click into `DllMain`, we see:

![alt text](images/module-558-075.png)

Easy, we found the code. Now, because of how a DLL naturally operates, if you're interested in anything outside of DllMain, you would need to look at the DLL exports. The exports are what an executable will call when loading a DLL to perform API/library functions. DllMain is only what happens on initialization and may not always paint a proper picture of the malware. Exports can look like the below:

![alt text](images/module-558-074.png)

In our case, we don't see any except for a default `_DllMainCRTStartup` function. Likely, this function is used by `LoadLibrary` at some point to call DllMain, for example. 

Now, let's remove the PDB and see how it looks:

![alt text](images/module-558-073.png)

![alt text](images/module-558-072.png)

We see an entry function again! But within our entry, we see a clearly labeled "dllmain_dispatch". Clicking into it, we see the following:

![alt text](images/module-558-071.png)

So, this one doesn't present itself in the same way at all and is a bit trickier to get insight into. Thankfully, if we look closer, we see only one function with no symbols in the whole code. If we click that function, we see:

![alt text](images/module-558-070.png)

And so, we've effectively determined how to find DllMain without debug symbols too. If you're worried about whether this changes for exports, it does not! Because an EXE resolves a DLL by the names of the exports, the exports will retain symbols for their names, making them easy to identify and debug. With this, you should now be able to effectively identify these main functions.

## Finding interesting Strings

Now, some of this information shown above (mainly functions that are used for example) can be viewed within the strings of the binary. Sysinternals provides a simple program called [strings](https://download.sysinternals.com/files/Strings.zip) that we can run on Windows to extract the strings within a binary. ParrotOS or other Linux distros often have the `strings` utility built in and can be leveraged there as well. Since this is static analysis, it can be performed on Linux systems as well, as we are never actually running the binary. An example of `strings` on our example EXE below:

```shell
C:\> strings C:\Users\LabUser\Desktop\Lesson_EXES\Example1.exe

Strings v2.54 - Search for ANSI and Unicode strings in binary images.
Copyright (C) 1999-2021 Mark Russinovich
Sysinternals - www.sysinternals.com

!This program cannot be run in DOS mode.
cBN
BRichO
.text
`.rdata
@.data
.pdata
@.rsrc
@.reloc
@SH
D$ 0
T$ H
u`H
T$ H
uMf
L$L
D$(3
T$ H
=+5
%#5
A[H
@SH
t$
t$
tU@
|$
\$@H
t$HH
@SH
 [H
D$8H
D$8H
D$@H
@SVWH
T$`H
t9H
d$8
L$hH
T$`L
L$0L
L$pH
L$(3
\$
@_^[
t!eH
@SH
@SH
u$H
t.2
uxHc

<SNIP>
```

And, if we scroll down far enough, we will be presented with the following information:

```shell
<SNIP> 

.data
.bss
.pdata
.rsrc$01
.rsrc$02
GetCurrentProcess
CloseHandle
Process32First
OpenProcess
CreateToolhelp32Snapshot
Sleep
Process32Next
GetCurrentProcessId
KERNEL32.dll
__C_specific_handler
__current_exception
__current_exception_context
memset
VCRUNTIME140.dll
_stricmp
_seh_filter_exe
_set_app_type

<SNIP> 
```

We can assume, based on the strings, that DLLs such as `kernel32.dll` and `vcruntime140.dll` are both getting loaded, and we can see `OpenProcess` as a string as one possible import as well. The strings can also give us a quick holistic view of the binary as needed. Though, just like above, you cant entirely trust your strings either. Attackers can encrypt or obfuscate this data like anything else, so we can use this to get a quick idea, but we shouldn't make it our final idea until we pursue thorough analysis. Now, we can do a few things with these strings, like let's say, for example, you had some difficulty finding main earlier because the binary is compiled strangely. We can search one of the function names to see if we can at least find a user-defined function to start with:

![alt text](images/module-558-084.png)

We search for `OpenProcess` in Ghidra and find a function that calls it. Let's click into this function:

![alt text](images/module-558-083.png)

And here we are, we found the function and we can see how it is being used now too, without having to take the time to find main or trace deep to see when it's used.

And finally, we can validate that any of this code we identified was run, for example, by chaining this information as part of a hunt.

As this is part of Sysmon, we can view process access events using event code number 10. Our sample query would be:

```spl
index=windows EventCode=10 TargetImage=*Explorer.exe*
```

And the results:

![alt text](images/module-558-090.png)

We can see the hints of the `OpenProcess` function being performed on `explorer.exe`, and we can also see the matching access bitmask under `GrantedAccess`, `0x1FFFFF`, which is equal to `PROCESS_ALL_ACCESS` as per the [documentation](https://learn.microsoft.com/en-us/windows/win32/procthread/process-security-and-access-rights):

![alt text](images/module-558-089.png)

This may look confusing at first, but the math is simple - `PROCESS_ALL_ACCESS` is a combination of `STANDARD_RIGHTS_REQUIRED` (`0x000F0000`) + `SYNCHRONIZE` (`0x00100000`) + `0xFFFF`, which gives us `0x001FFFFF`, or `0x1FFFFF`.

Through this, we were able to validate what the EXE does and validate that it did perform this action through a hunt. We were able to do this through purely static analysis of the binary on our end as well, meaning we didn't have to run it once to validate its behaviors. And finally, by knowing our log sources, we knew we'd be able to quickly identify this information within Sysmon, which we know contains process access information, and identify what EXE and PID performed this action as well. Knowing your log sources and data is key to being successful in hunting an EXE further.

Let's look at one more now. We'll open up the second `Example2.exe` file in Ghidra again and open the main function:

![alt text](images/module-558-088.png)

Here, we can identify the core of the EXE. First, let's go ahead and look up the definition of `CreateProcessA`. If we go to documentation of [CreateProcessA](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createprocessa), we can see the following:

![alt text](images/module-558-087.png)

The first thing we notice is that the application name is the first argument, and if we look into the decompiled code, that argument is `C:\Windows\System32\rundll32.exe`. Next, if we look at the creation flags, we get the decimal value 4, which, if we remember from earlier, easily converts to the hex value `0x4`. If we view the process creation flags [here](https://learn.microsoft.com/en-us/windows/win32/procthread/process-creation-flags), we can see that `0x4` is `CREATE_SUSPENDED`:

![alt text](images/module-558-086.png)

So, we know that this program is starting `rundll32.exe` in a suspended state. Let's try hunting on this first. Again, knowing our telemetry, we know Sysmon gives us process creation events:

![alt text](images/module-558-085.png)

Here, we can see process creation events are under Event ID 1. If we search it, we can see an event to start determining fields we can hunt on. We can use the following query:

```spl
index=windows sourcetype="wineventlog:sysmon" EventCode=1
```

And the results are the following:

![alt text](images/module-558-091.png)

We can see here that we can view the command line for the image and which image was created, but unfortunately not the creation flags to hunt only on suspended images. However, this is a good start. Based on our decompiled data, we know that `rundll32.exe` was started with no arguments on the process command line. That means if we do a `CommandLine` search for `C:\Windows\System32\rundll32.exe`, we should quickly identify this process creation.

Let's use the following query:

```spl
index=windows sourcetype="wineventlog:sysmon" EventCode=1 CommandLine="\"C:\\windows\\system32\\rundll32.exe\""
```

And the results are as follows:

![alt text](images/module-558-098.png)

So, we can see that our `example.exe` file ran as `user1` and opened `rundll32.exe`. Now, there's one more function we can hunt on too - `VirtualAllocEx`. If we look at the decompiler again, we can see the function with its arguments:

![alt text](images/module-558-097.png)

And, of course, we always want to have the [definition](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-virtualallocex) on hand:

![alt text](images/module-558-096.png)

We can see the first argument is the process handle. In the case of our EXE, it is "local_a8.hProcess". If we look at our `CreateProcessA` call again, we can see that the `local_a8` provided as the last argument, and if we look at the definition again we know this argument is the process output information:

![alt text](images/module-558-095.png)

![alt text](images/module-558-094.png)

So, with all of this, we can validate that the handle opened for allocation is, in fact, the rundll32.exe handle. If we look at the last flag of virtual alloc we can also identify protection types, which is useful for finding weird RX or RWX memory regions. We can combine it with the allocation flag right before it to determine if it is, in fact, private commit memory, as RX or RWX private commit memory can often be indicative of shellcode injection. First, we analyze the allocation type of `0x3000`:

![alt text](images/module-558-093.png)

We see here that `MEM_COMMIT` added to `MEM_RESERVE` creates the `0x3000`. So we know this is private commited memory based on these flags. Lastly, we assess the `0x40` protection:

![alt text](images/module-558-092.png)

And here, we can see it is RWX, or PAGE_EXECUTE_READWRITE. In case the name isn't immediately obvious, this is memory that can be read from, written to, and executed from. Now, we just need to determine if our telemetry allows this hunt. If we recall earlier, we discussed ETW-TI and all of its event IDs. The IDs rferenced are as follows:

```
1 THREATINT_ALLOCVM_REMOTE
2 THREATINT_PROTECTVM_REMOTE
3 THREATINT_MAPVIEW_REMOTE
4 THREATINT_QUEUEUSERAPC_REMOTE
5 THREATINT_SETTHREADCONTEXT_REMOTE
6 THREATINT_ALLOCVM_LOCAL
7 THREATINT_PROTECTVM_LOCAL
8 THREATINT_MAPVIEW_LOCAL
11 THREATINT_READVM_LOCAL
12 THREATINT_WRITEVM_LOCAL
13 THREATINT_READVM_REMOTE
14 THREATINT_WRITEVM_REMOTE
15 THREATINT_SUSPEND_THREAD
16 THREATINT_RESUME_THREAD
17 THREATINT_SUSPEND_PROCESS
18 THREATINT_RESUME_PROCESS
19 THREATINT_FREEZE_PROCESS
20 THREATINT_THAW_PROCESS
21 THREATINT_ALLOCVM_REMOTE_KERNEL_CALLER
22 THREATINT_PROTECTVM_REMOTE_KERNEL_CALLER
23 THREATINT_MAPVIEW_REMOTE_KERNEL_CALLER
24 THREATINT_QUEUEUSERAPC_REMOTE_KERNEL_CALLER
25 THREATINT_SETTHREADCONTEXT_REMOTE_KERNEL_CALLER
26 THREATINT_ALLOCVM_LOCAL_KERNEL_CALLER
27 THREATINT_PROTECTVM_LOCAL_KERNEL_CALLER
28 THREATINT_MAPVIEW_LOCAL_KERNEL_CALLER
29 THREATINT_DRIVER_OBJECT_LOAD
30 THREATINT_DRIVER_OBJECT_UNLOAD
31 THREATINT_DEVICE_OBJECT_LOAD
32 THREATINT_DEVICE_OBJECT_UNLOAD
```

Looking at this, it's immediately obvious that Event ID 1 of ETW-TI gives us remote virtual memory allocation information. Let's now create a relevant hunt query within our SIEM based on this information:

```spl
index=windows sourcetype="wineventlog:etwti" event_id="1,"
```

The comma in this query may be strange, but this is simply because it's a JSON event and this is how Splunk decided to extract it. Outside of the fact that we change our queries a bit here, nothing else really changes. We can view the results below:

![alt text](images/module-558-099.png)

Now, fortunately, in this case we only had one result, so we were able to identify this event quickly. This somewhat validates the idea that, at least in this environment, remote allocations are rare. We can validate the protection mask of decimal 64, which is equivalent to the hex value 0x40 above for PAGE_EXECUTE_READWRITE. We can see an allocation type of decimal 12288, which converts to hex 0x3000 and matches our allocation type above too. Based on this information, we can confidently say we identified the possible attempt to inject code into private commit memory here.

Now, if we look at this event, unfortunately, the information isn't as rich as we'd like. We get PIDs but not process names, for example, and if the creating exe is already closed, we won't be able to identify the relevant name. But by matching this to equivalent process creation events in Sysmon as we did above and using PIDs, we can find the name of the process that allocation was performed on and from. First, we search the `OriginalProcessId` of `5828` with the following query:

```spl
index=windows sourcetype="wineventlog:sysmon" EventCode=1 ProcessId=5828
```

![alt text](images/module-558-100.png)

We can see the allocating exe was our `Example.exe`. And now, we can check the `TargetProcessId` of `1264` the same way:

```spl
index=windows sourcetype="wineventlog:sysmon" EventCode=1 ProcessId=1264
```

![alt text](images/module-558-106.png)

And here, we can see it's our rundll32.exe file. We've now successfully identified the attack. In a real environment, it's important to note that you'll have much more information and will have to use several fields such as user and computer name as well as a proper timeframe, to ensure you get the latest process creation on the correct machine. Otherwise, you'll have many events to sift through and won't be sure which one is correct.

---

## COM

And now, finally, let's look at a more interesting case of using COM to invoke certain functionality. As always, let's begin by loading the main function from `Example3.exe` in Ghidra:

![alt text](images/module-558-105.png)

When looking at COM, our main goal is to identify the CLSID being used. COM uses two main mechanisms to allow IPC (inter-process communication). The first is `InProcServer32`, and the second is `LocalServer32`. The CLSID can tell us which of these it is and the relevant DLL (InProcServer32) or EXE (LocalServer32) that is loaded. Let's look at a definition for [CoCreateInstance](https://learn.microsoft.com/en-us/windows/win32/api/combaseapi/nf-combaseapi-cocreateinstance):

![alt text](images/module-558-104.png)

We can see that the CLSID is the first argument passed. Within the decompiled code above, the CLSID is stored in the variable `local_20`. 

![alt text](images/module-558-103.png)

The CLSID is 32 bytes. In this case, if we concatenate the whole string together, we get "13709620-C279-11CE-A49E-DEST0000". Each \0 translates to 00 and "DEST" is valid hexadecimal converted to ASCII we need to convert back to hex to get the correct value. Using an ASCII to hex [converter](https://www.rapidtables.com/convert/number/ascii-to-hex.html), we can convert DEST to hex, which ends up being 44 45 53 54, so our final CLSID becomes "13709620-C279-11CE-A49E-444553540000". Now, we need to correlate this CLSID in the registry.

![alt text](images/module-558-102.png)

Knowing that the code uses this CLSID, that this CLSID uses InProcServer32, and finally that InProcServer32 means a DLL was loaded, we can chain this to a hunt in our SIEM to identify if the malware accomplished this goal. Based on the registry key above, the DLL loaded we are looking for is shell32.dll. First, as always, we identify where this telemetry exists. Sysmon has an Event ID 7 that is used for image loads:

![alt text](images/module-558-101.png)

We can use the following query to search against this Event ID:

```spl
index=windows sourcetype="wineventlog:sysmon" EventCode=7 ImageLoaded="C:\\Windows\\System32\\shell32.dll"
```

And we can see where our EXE successfully loaded the DLL below:

![alt text](images/module-558-108.png)

We've now statically analyzed and subsequently successfully hunted several different types of malware in several different ways. It's key to your success to understand your telemetry sources, to know what you can hunt against at all, and combine that with the information you identify statically to successfully identify attacks from these binaries. While static analysis itself is incredibly useful, it won't necessarily always be better or easier than dynamic analysis due to things like obfuscation, for example. Let's move on to dynamic analysis now to further see how we can identify attacks through malware execution.

## Hunting for Main function in Golang Binary

Now, let's quickly look at a Go binary in Ghidra too, just to see how different binaries may look. It is recommended to use an [older version](https://github.com/NationalSecurityAgency/ghidra/releases/download/Ghidra_11.0_build/ghidra_11.0_PUBLIC_20231222.zip), as modern versions seem to have issues extracting Go's functions. Let's analyze the provided `go.exe`:

![alt text](images/module-558-107.png)

The first thing we notice is this "main.main" method, which is a bit different than what we're used to seeing now. Because the Go compiler embeds symbol tables directly into the binary, every Go function can be resolved by its exact name. In this case our only function is "main", thus the main.main. Now, the original code for this program is the following:

```go
package main
import "fmt"
func main() {
    fmt.Println("hello world")
}
```

This means we are doing nothing but printing `hello world`. If we look at the `main.main` function:

![alt text](images/module-558-109.png)

We can assume the top stuff is initialization stuff because, at the bottom, we see our `fmt.Fprintln`.

As you can see, viewing a different binary is actually very similar, as most concepts are shared between executables. In this case, it was even easier because symbols were retained without a PDB-type of a file. This should help you understand that it's quick and easy to adapt to reversing new languages most of the time, with some exceptions and outliers of course.


# Study Malware Behavior - Dynamically
---

## Introduction

When complex or obfuscated code limits the effectiveness of static analysis, we can pivot to dynamic analysis to get a bit more information and try to identify the possible attacks that way instead. In this section, we'll try analyzing the samples dynamically. 

We've the samples available at the following path: 
`C:\Users\LabUser\Desktop\Lesson_EXES\`

We'll start with the first example of an `OpenProcess` API call. This time, instead of checking strings or opening the binary in a disassembler or decompiler, we will run the binary against various tools to determine how it acts. 

## Monitoring API calls using API Monitor

Let's start by opening it in API Monitor to observe the API calls made in `Example1.exe`. In the target (VM), this sample is located at `C:\Users\LabUser\Desktop\Lesson_EXES\Example1.exe`

We can actually open a process in API Monitor as well, we don't have to attach to existing ones:

![alt text](images/module-558-113.png)

Then we can choose our sample (in this case, `Example1.exe` sample). 

![alt text](images/module-558-112.png)

 **Note:** In this example, the path is different in the screenshot but when you want to try it yourself, you can refer to the sample `Example1.exe` located in `C:\Users\LabUser\Desktop\Lesson_EXES\`. 

And then, we can monitor the function calls on the right as normal:

![alt text](images/module-558-111.png)

There will be many DLL calls made that aren't relevant to us directly, so we can focus on our program's name, Example1.exe, versus DLL names to identify what our program itself performed. We can see the `OpenProcess` call, we can see it set inherit handles to false (the second argument), and if we look at the third parameter (i.e. dwProcessId), we can see the PID passed is `5676`, which is the following program:

![alt text](images/module-558-110.png)

So, we can confirm this software opened a handle to `explorer.exe`. Let's say the program is already closed because the work is finished, we can, like above, identify it based on PID in our Splunk instance instead:

```spl
index=windows sourcetype="wineventlog:sysmon" EventCode=1 5676
```

![alt text](images/module-558-133.png)

By validating with Splunk, we can see it was, in fact, `explorer.exe`. With a Splunk query like we performed earlier in static analysis, we can similarly validate whether the code executed in our environment.

---

## Inspecting handles and memory using System Informer

Now, let's analyze `Example2.exe` a different way. Instead of `API Monitor`, let's see what `System Informer` can show us. We would like to sort by name so that it looks like the following:

![alt text](images/module-558-132.png)

We know the name of the EXE we are running, so we are prepared in the section alphabetically where we know `Example2.exe` will appear. Now we start the program and view the handles. We view the handles because, based on our static analysis above, we know this code is supposed to create a process and allocate to it, and this function, as a result, creates a handle to the new process too. With this, we can see `rundll32.exe` created, we can see the handle that still exists, and we can see the relevant PID, `11168`:

![alt text](images/module-558-131.png)

Now, we also know the code allocates memory that is readable, writable, and executable. If we double-click the PID and go to its memory, we can clearly see the RWX private allocation, validating the malware's behaviors:

![alt text](images/module-558-130.png)

Nothing was actually written here in the code, but if it was, we could double-click the memory space to see what was written. In this case, we can confirm nothing was written as of yet, at least based on all the null bytes.

![alt text](images/module-558-129.png)

If the malware were written here, we could dump it directly from memory for further analysis. This is often how shellcode is dumped and further analyzed.

---

## COM DLL load monitoring using Procmon

We'll now analyze another sample `Example3.exe` with the help of a different utility, `Procmon`, to validate its COM behaviors.

First, let's start Procmon and adjust its filters for the name of our executable:

![alt text](images/module-558-128.png)

First, you'll see this toolbar at the top. Immediately click the following icon to stop collection:

![alt text](images/module-558-127.png)

And then, click the following icon to delete all existing events:

![alt text](images/module-558-126.png)

Now, you should have an empty Procmon window:

![alt text](images/module-558-125.png)

Now, let's set up a filter to target only `Example3.exe`:

![alt text](images/module-558-124.png)

Let's add the filter with the include option, press "Add", and click OK.

![alt text](images/module-558-123.png)

Then, simply click OK. Now, we simply re-enable monitoring and run the executable:

![alt text](images/module-558-122.png)

![alt text](images/module-558-121.png)

![alt text](images/module-558-120.png)

Here, we can see where it tries to access the COM CLSID in the registry and even touches `InProcServer32`. We can see everywhere it tries to validate this CLSID and where it finally succeeds in `HKEY_CLASSES_ROOT`:

![alt text](images/module-558-119.png)

And, finally, if we move back the registry information, we can identify the DLL load at the end:

![alt text](images/module-558-118.png)

Now, there was a lot of data there. Let's say we want to focus our efforts and only look at the DLL loads first. We can change the filter for that to the following (no need to stop capture or clear anything out this time):

![alt text](images/module-558-117.png)

And here, we can see all DLL loads and that the final one is `shell32.dll`, our known COM DLL. Looking at DLLs that are loaded can give more hints outside of the import table on libraries and methods the software may be leveraging through dynamic resolution. Some DLLs are inherently more suspicious than others when loaded.

---

## Detect Parent PID spoofing using Dynamic Analysis

Finally, the analysis turns to a new sample: `Example4.exe`. Establishing a baseline through static analysis represents the mandatory first phase of the triage workflow. Conducting an initial assessment of the binary's properties is a great place to start and get the holistic idea behind how this malware operates:

![alt text](images/module-558-116.png)

We can see a lot here. We can see privilege adjustments, in this case, `SeDebugPrivilege` appears to be provided. We can also see some additional arguments being passed to `CreateProcess`. For someone who isn't a developer, this can be a bit confusing. All we know is that `rundll32.exe` appears to be started, and that we are opening a process with a PID of `0x162c` or `5676` for some reason and leveraging it in an `UpdateProcThreadAttribute` function. There are a few ways to handle this, including starting `System Informer` to see how it looks or running Procmon to see what it's doing, but instead, let's try something a bit new here. We can actually use `Sealighter`, mentioned before, to monitor process creation events with more information from the kernel. 

Let's try to use [ETWExplorer](https://github.com/zodiacon/EtwExplorer) to first identify a relevant ETW event we can use to monitor this executable:

![alt text](images/module-558-115.png)

Searching for process, since we want to monitor process creation events, we can see a useful provider named `Microsoft-Windows-Kernel-Process`. Next, let's take a look at some keywords we can focus on to reduce information that we may not consider relevant to us. Going to the XML section, we can see all the keywords here:

![alt text](images/module-558-114.png)

Based on these keywords, since we're curious about how our process looks, we will focus on the `KEYWORD_PROCESS` keyword. The mask is hex `0x10`, which is equivalent to decimal 16. With this information, we can create the following Sealighter config:

```json
{
    "session_properties": {
        "session_name": "Sealighter-Trace-ETWRaw",
        "output_format": "file",
        "output_filename": "C:\\out.json"
},
    "user_traces": [
        {
            "trace_name": "proc_trace",
            "provider_name": "Microsoft-Windows-Kernel-Process",
            "keywords_any": 16,
            "report_stacktrace": false
        }
    ]
}
```

It's important to note that all events will be written to a file called "out.json". You can change the path in the config file. Save this config with any name (for example, we used non_etwti.json), and start Sealighter:


```shell
C:\Users\LabUser\Desktop\Utilities\Utilities> sealighter.exe non_etwti.json
Session Name: Sealighter-Trace-ETWRaw
Outputs: file
User Provider: Microsoft-Windows-Kernel-Process
    Trace Name: proc_trace
    Keywords Any: 0x10
    No event filters
Starting User Trace...
-----------------------------------------

```


And now, we run our `C:\Users\LabUser\Desktop\Lesson_EXES\Example4.exe`:

![alt text](images/module-558-139.png)

And then check the output of the `out.json` file

![alt text](images/module-558-138.png)

Now, under `rundll32.exe` if we look at the information, we should notice an anomaly. We'll use CyberChef to beautify the relevant line:

**Note:** A shortcut to open CyberChef is placed on the LabUser's Desktop on the target (VM). 

![alt text](images/module-558-137.png)

And here, we can see a few interesting things. We can see a `ParentProcessID` of `5676`, but if we check that in System Informer, it isn't actually our `Example4.exe`, it's `explorer.exe`:

![alt text](images/module-558-136.png)

We can see a `ProcessID` of `9808` in the properties. If we check this, we can see the following process:

![alt text](images/module-558-135.png)

This appears to be the `rundll32.exe` process initiated by our application. However, it is unclear why Explorer launched it. Upon examining the header, we observe an additional value for `process_id`, specifically `9656`. By searching for this PID in the same "out.json" file, we can identify the process associated with this identifier:  

![alt text](images/module-558-134.png)

By looking at the process stop event, we can now see our Example4.exe. So, putting this all together, what does it mean? It means rundll32.exe was started with PID 9808, that its parent is Explorer.exe with PID 5676, and that the main process ID starting it in the header is Example4.exe with a PID of 9656. If we remember the static code we analyzed previously, we saw that Example4.exe did attempt to open Explorer.exe.

Based on this information, we can conclude that `Example4.exe` started `rundll32.exe` and then altered the parent later to be `Explorer.exe`. This shows us a successful attempt at Parent PID spoofing in an attempt to change a parent tree. And since we know this information is obtained with ETW, we can take this information and forward it to our SIEM, or see if our EDR can observe it in any way, and begin hunting on it. If we can obtain the telemetry, we can hunt the telemetry.

With this, we were able to get the gist and idea behind the code without needing to fully analyze every bit of static code available to us. With this, you should now have several very useful ways to dynamically and statically analyze all your malware. In real-world analysis, we never stick to just one method of analysis, we combine all the methods together to get a holistic view of what can be happening and what is actually happening. It requires making presumptions as we go and validating those presumptions where possible. And by understanding our telemetry sources, we can then pivot to hunting malware behaviors based on all its IOCs against the telemetry sources we know would contain them.

In the next section, we'll learn a different, less common but very effective way to hunt malware in the modern age, `call stack analysis`.


# The Windows Call Stack
---

## Introduction

In this section, we'll focus on one of the key Windows structures that can greatly support us, as detection engineers, in our indicator hunting and research work.

The call stack is a memory region used by each thread to `keep track of the functions currently executing`. Each time a function is called, Windows pushes a new stack frame that includes the return address where execution should resume after the function returns, along with certain parameters and local variables, then pops it when the function finishes. The call stack ensures that nested calls return correctly, helps manage temporary data, and is essential for debugging and crash analysis because it allows you to reconstruct the execution path that led to an error.

This structure is also highly relevant for `forensics`, `detection`, and `malicious behavior` research because it can reveal the real execution chain behind an action, such as which function called which, and which module each frame originates from. This can help attribute a sensitive operation to `legitimate code` or to an `injected component`, for example. 

In the current section, we will take a detailed look at how the call stack can be a valuable structure in our work as detection engineers.

---

## Understanding Call Stack Trace

As stated earlier, the Windows API (WinAPI) provides a higher-level abstraction over lower-level system functionality to simplify application development. In practice, a WinAPI call traverses a well-defined call stack, starting from user-facing, high-level routines and progressing toward lower-level implementations. A common execution path follows `Kernel32.dll → KernelBase.dll → Ntdll.dll`, as illustrated below with Ghidra for [GlobalAlloc](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-globalalloc) that ends up calling [RtlAllocateHeap](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-rtlallocateheap) in `Ntdll.dll`

![alt text](images/module-558-146.png)

![alt text](images/module-558-145.png)

![alt text](images/module-558-144.png)

![alt text](images/module-558-143.png)

As shown above, by decompiling `kernel32.dll` and `kernelbase.dll`, we can examine the internal behavior of these routines. In the case of `GlobalAlloc`, `kernel32.dll` imports the `GlobalAlloc` symbol from `kernelbase.dll` and forwards execution to that implementation. The corresponding `GlobalAlloc` routine in `kernelbase.dll` is substantially more elaborate, includes additional work, and encapsulates much of the underlying complexity. Further inspection of the disassembly shows that `kernelbase.dll` relies on lower-level primitives exposed by `ntdll.dll`, including [RtlAllocateHeap](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-rtlallocateheap), to provide the allocation semantics of [GlobalAlloc](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-globalalloc).

`ntdll.dll` is often the last user-mode DLL in the call stack for many native Windows system services since it contains the system call stubs that transition execution from user mode into the kernel.


<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For graphical and windowing operations, a similar role is played by <code>win32u.dll</code>, which provides system call interfaces for the Win32k subsystem (<code>win32k.sys</code>). </p>
    </div>
</div>

---

`ntdll.dll` and `win32u.dll` and the functions they expose represent the lowest-level user-mode entry points in the Windows API stack, and are generally more complex to use and less stable than higher-level Win32 APIs. Because these interfaces are considered internal implementation details, Microsoft does not guarantee their stability across versions, and they are not intended for direct use by standard application developers.

We can use [System Informer](https://systeminformer.sourceforge.io/) to illustrate what a legitimate call stack looks like. System Informer provides direct access to per-thread call stack data. After opening a target process (in this case notepad.exe), it is sufficient to double-click it, select any thread, and then view the call stack details that are displayed.

![alt text](images/module-558-142.png)

This call stack can be interpreted as follows. The first routine, `RtlUserThreadStart`, indicates the entry point at which the thread begins execution. It is followed by `BaseThreadInitThunk`, which is responsible for performing the initial thread setup required before user code is executed. In Windows, legitimate thread call stacks will begin with these two functions (after thread's initialization). 

The presence of `notepad.exe` reflects the fact that the thread is created within the context of the Notepad process. Given that only a single thread is shown, it is reasonable to infer that it corresponds to `Notepad’s main thread`. Higher in the stack, a call into `user32.dll` appears, specifically to the high-level API `GetMessageW`. Its definition can be consulted here: [GetMessageW](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-getmessagew).

![alt text](images/module-558-141.png)

It seems like it attempts to receive and dispatch messages. For Notepad, this means this is likely the functionality used to receive input from the user to write files. We can see this higher-level function touches `Win32u.dll`, which like `ntdll.dll`, is known to communicate with the kernel directly and is not advised to be used by normal developers. With this normal call stack, we can see how Notepad is functioning and that, as it calls these functions, it's going through the "expected" channels. Now that we've seen a legitimate call stack, let's take a look at what makes some of these call stacks illegitimate.

To analyze call stacks effectively, a mechanism is required to collect and expose stack traces. [ETW, including ETW-TI](https://www.elastic.co/security-labs/doubling-down-etw-callstacks), and kernel callbacks can provide this data. [Sealighter](https://github.com/pathtofile/Sealighter) enables ingestion of ETW and ETW-TI call stacks into a SIEM, while Sysmon can capture also call stacks. However, Sealighter’s default output consists of raw pointers, which are difficult to interpret without module and function context. To address this, we modified Sealighter and provided a compiled build to `produce symbol-enriched stack traces`. The following image shows an example output of the modified version of Sealighter:

![alt text](images/module-558-140.png)

This stack trace corresponds to the Splunk Forwarder running on the host and begins with the expected thread initialization routines, `RtlUserThreadStart` and `BaseThreadInitThunk`. When symbol resolution is partial, the output is rendered as `DLL:NA` (module resolved, function unresolved). When resolution fails entirely, the entry remains a raw pointer, which shows an unbacked memory with no corresponding module on disk. When both module and function are resolved, entries are displayed as `DLL:Function`, including the relevant decimal offset. Here, the execution flow is consistent with normal behavior: thread startup transitions into the Splunk executable, which creates and resumes a thread, and the call chain proceeds through the standard user-mode layers from the executable into `kernel32`, then `kernelbase`, and finally `ntdll`.


First we need to define a sealighter config for ETW TI trace, and include stack trace option.

```
{
    "session_properties": {
        "session_name": "Sealighter-Trace-ETWRaw",
        "output_format": "file",
        "output_filename": "C:\\out1.json"
},
    "user_traces": [
        {
            "trace_name": "Microsoft-Windows-Threat-Intelligence",
            "provider_name": "{F4E1897C-BB5D-5668-F1D8-040F4D8DD344}",
            "report_stacktrace": true
        }
    ]
}
```

Then, save this in a file, such as `etwti.json`. After this, we can start a stack trace with the help of kdu and sealighter using the command as follows:

```shell
C:\> C:\Users\LabUser\Desktop\Utilities\Utilities\kdu.exe -prv 1 -pse "C:\Users\LabUser\Desktop\Utilities\Utilities\sealighter.exe C:\Users\LabUser\Desktop\Utilities\Utilities\etwti.json"

[#] Kernel Driver Utility v1.4.2 (build 2404) started, (c)2020 - 2024 KDU Project
[#] Built at Tue May 14 21:41:54 2024, header checksum 0x61CE0
[#] Supported x64 OS : Windows 7 and above
[*] CPU vendor string: AuthenticAMD
[*] Windows version: 10.0 build 19045
[*] SecureBoot is enabled on this machine
[*] WHQL enforcement ENABLED
[+] MSFT Driver block list is enabled
[+] Selected provider: 1
[+] The "VMwareVMware" hypervisor present
[+] Drivers database "drv64.dll" loaded at 0x00007FFB66C60000
[+] Drivers database version is OK
[+] Firmware type (FirmwareTypeUefi)
[+] Provider: "CVE-2019-16098", Name "RTCore64"
[+] Extracting vulnerable driver as "C:\RTCore64.sys"
[+] Vulnerable driver "RTCore64" loaded
[+] Driver device "RTCore64" has been opened successfully
[+] Executing post-open callback for given provider
[+] Driver device security descriptor set successfully
[+] Creating Process 'C:\Users\LabUser\Desktop\Utilities\Utilities\sealighter.exe C:\Users\LabUser\Desktop\Utilities\Utilities\etwti.json'
[+] Created Process with PID 4472
[+] Process with PID 4472 opened (PROCESS_QUERY_LIMITED_INFORMATION)
[+] Process object (EPROCESS) found, 0xFFFFB1053960A080
[+] EPROCESS->PS_PROTECTION, 0xFFFFB1053960A8FA
[+] Kernel memory read succeeded
        PsProtection->Type: 0 (PsProtectedTypeNone)
        PsProtection->Signer: 0 (PsProtectedSignerNone)
        PsProtection->Audit: 0
[+] Process object modified
        New PsProtection->Type: 1 (PsProtectedTypeProtectedLight)
        New PsProtection->Signer: 3 (PsProtectedSignerAntimalware)
        New PsProtection->Audit: 0
Session Name: Sealighter-Trace-ETWRaw
Outputs: file
User Provider: {F4E1897C-BB5D-5668-F1D8-040F4D8DD344}
    Trace Name: Microsoft-Windows-Threat-Intelligence
    Keywords: All
    No event filters
Starting User Trace...
-----------------------------------------
```

Once user trace is started, we can run our samples and collect the trace in the defined output file such as `C:\out1.json` for example. 


### Direct Syscalls (T1106) - Case 1

With monitoring enabled and stack-trace enrichment in place, we can now examine three representative examples of suspicious call stacks. The first corresponds to a common technique used by adversaries: [Direct System Calls](https://docs.redteamleaders.com/offensive-security/defense-evasion/direct-syscall-execution-in-windows) (T1106).

We monitored a sample `SyscallTestDirect.exe` file which performs a direct syscall. Now, thanks to the enriched call stack, we can simply search our EXE's name in the ETW-TI output file located at `C:\out.json`, and obtain the call stack from the relevant JSON line:

![alt text](images/module-558-152.png)

And if we beautify it:

![alt text](images/module-558-151.png)

![alt text](images/module-558-150.png)

Two Indicators of Compromise are explicit here:

- The `task_name` field suggests a virtual memory allocation operation (sourced from ETW-TI), which requires reviewing the associated call stack. However, this call stack shows two major anomalies. The first is that it contains no frames attributable to `ntdll.dll`.

- No invocation of `VirtualAlloc`, or any expected equivalent, appears in the trace, while ETW-TI telemetry clearly reports the use of an allocation mechanism. 

This matches a pattern where WinAPI layers are bypassed in favor of Direct Syscalls, with primitives such as [NtAllocateVirtualMemory](https://ntdoc.m417z.com/ntallocatevirtualmemory) being invoked without following the usual call paths, which is an evasion signal, and therefore, potentially `malicious behavior`.

To practice this, you can try `C:\Users\LabUser\Desktop\Lesson_EXES\directSyscallTest.exe`. 

### Direct Syscalls (T1106) - Case 2

We can now repeat the exercise using an earlier variant of this technique, in which the required routine is resolved directly from `ntdll` and invoked accordingly. After executing the `Syscalltest.exe` binary, the following call stack is observed:

![alt text](images/module-558-149.png)

![alt text](images/module-558-148.png)

Here, the stack trace appears more consistent with expected behavior given the presence of `ZwAllocateVirtualMemory` on top of the stack, which directly relates to the “`ALLOC`" category from ETW-TI, indicates that the call stack is aligned with the underlying system call being executed. The anomaly lies in the execution path, which bypasses `kernel32.dll` and `kernelbase.dll` entirely and transitions directly to `ntdll.dll`. This strongly suggests that the adversary resolved and invoked the relevant routine from `ntdll.dll` at a lower level, rather than relying on higher-level WinAPI layers. Such an approach is employed to reduce exposure to user-mode API hooks that may be placed in `kernel32.dll` or `kernelbase.dll`, while the lower-level `ntdll.dll` path can remain less instrumented in certain monitoring configurations.

To practice this, you can try `C:\Users\LabUser\Desktop\Lesson_EXES\SyscallTest.exe`. 

### Call Stack Spoofing (T1036)

Let us now consider a final case. In this use case, Sysmon data pertaining to [Event ID 10](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90010) will be utilized to validate the call stack. We will demonstrate a technique known as [return address spoofing](https://hulkops.gitbook.io/blog/red-team/x64-return-address-spoofing). The core concept of this method involves obfuscating the caller function, so that when a call is made into `kernel32.dll` or `ntdll.dll`, it appears as though the origin is from a different DLL, rather than directly from the executable or from unbacked memory (the latter often being associated with shellcode injection, as previously noted).

If the Splunk forwarder is ingesting Sysmon events, we can run the binary, identify it using Event ID 10 in our Sysmon logs, and begin to scrutinize its call stack. If `RetSpoof.exe` is executed and logs were forwarded, we can observe event ID 10:

![alt text](images/module-558-147.png)

We end up with the following query:

```spl
index=windows sourcetype="wineventlog:sysmon" EventCode=10 SourceImage=*retspoof.exe
```

![alt text](images/module-558-157.png)

Upon further examination, a different form of suspicious behavior becomes evident. The executable (EXE) is absent from the call trace, and notably, neither `RtlUserThreadStart` nor `BaseThreadInitThunk` are present. Their absence here is significant, as it results from return address spoofing, which disrupts the integrity of the call stack and conceals information such as the true caller.

### Unbacked Memory Addresses

A review of the call stacks above shows that all referenced DLLs are mapped to disk. This reflects the normal Windows operating mode, where most code runs from disk-backed sections of executables or DLLs. Although exceptions like [JIT-compiled](https://en.wikipedia.org/wiki/Just-in-time_compilation) browser code exist, most execution is still disk-backed. Conversely, when malware injects code, it often runs from private committed memory with no associated image. We can see how this appears within System Informer:

![alt text](images/module-558-156.png)

This is the malicious code section `from which the thread is running`. Every function call made from here will appear in the call stack as "unbacked" memory because this code is dynamically allocated and not backed by a file on disk.

![alt text](images/module-558-155.png)

This code is backed by a file on disk in an image called `efswrt.dll` in this case. The call stack will show this DLL any time any function call is made from here.

And if we look at all our unbacked executable memory spaces, we see:

![alt text](images/module-558-154.png)

So there are only two total memory spaces that are executable in this code at all that aren't backed by memory. This confirms that, for most processes at least, having executable unbacked code is `uncommon`. Now, as stated above, because of how injected code works, being unbacked is `very common for attackers`. This leaves us detection opportunities in the call stack for injected threads by looking at `unbacked stack traces`. An example of how this looks is that "`UNKNOWN`" will appear instead of a DLL name or just raw address in hex, as shown below.

![alt text](images/module-558-153.png)

This is the injected code that ends up in calling a [sleep function](https://learn.microsoft.com/en-us/windows/win32/api/synchapi/nf-synchapi-sleep). As we can see, the call stack is all messed up here, has tons of unbacked memory addresses, and is `investigation-worthy`.


# Practical Exercise: Return Address Spoofing Investigation
---

Following multiple recent intrusion investigations involving process injection and credential access activity, the SOC deployed enhanced telemetry collection focused on suspicious process handle operations and anomalous call stack behavior.

Several days later, endpoint monitoring generated a high-priority alert after a suspicious executable was identified on a workstation due to behavioral similarities with previously observed attack tradecraft.

The file was discovered at: `Downloads\Extras\b4cf1f9a4a22f16214ef041948c2da19.exe`

Initial telemetry indicates that the executable attempted to access another process using suspicious handle permissions commonly associated with:

- credential dumping
- process injection
- memory inspection
- token manipulation activity

Although the executable attempted to evade traditional detection methods using Return Address Spoofing techniques, the organization’s enhanced Sysmon configuration captured telemetry indicating abnormal call stack behavior during sensitive API access operations.

During triage, analysts observed suspicious `OpenProcess` activity, anomalous stack frames, and indications that execution flow may have originated from memory regions not backed by a legitimate module.

Your task is to investigate the execution behavior and determine:

- which process initiated the suspicious access
- how the call stack appears abnormal
- which telemetry artifacts reveal the spoofing attempt

You have been provided with the suspicious sample and event logs to investigate this. Based on your investigation, please answer the questions asked at the end of this section.

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<br>

<u>Within the target VM, we can locate the suspicious sample at the following path:</u>

- **b4cf1f9a4a22f16214ef041948c2da19.exe**: `C:\Evidence\b4cf1f9a4a22f16214ef041948c2da19.exe`

---


# Finding and Signaturing Interesting Foreign Functions and Memory Regions

---

Let's talk about memory scan analysis. Yara is a very useful tool for defenders, as it allows us to specify patterns very quickly and easily, with basically no development knowledge, to begin to identify threats immediately, similarly to how AV does it. Now, most people will think Yara may not be a great search method at scale, but fortunately, many tools, and even some EDRs, attempt to resolve this.

The first tool is called [Velociraptor](https://docs.velociraptor.app/). This is a utility that allows you to install agents on multiple machines and then perform Yara scans at scale. It has built-in utilities to let you make and save Yara rules and even select a grouping of machines to execute these rules against. If you can identify a strong byte pattern in an EXE you've obtained, you can use one such utility to identify if this malware is running live anywhere else.

Additionally, EDRs like CrowdStrike provide this capability in a limited context as well. If we look at this Reddit post [here](https://www.reddit.com/r/crowdstrike/comments/ppfq7e/named_pipes/), we can see the following example search:

![alt text](images/module-558-160.png)

Based on this, we can determine that, with the right pre-installed tools or EDR, we can, in fact, hunt on Yara rules at scale. Since Velociraptor requires live machines to perform tests and CrowdStrike only sells to enterprise customers, we won't be able to do exercises or live hunts against Yara at scale. What we will do, though, is show an example of how to identify function bytes quickly, make a Yara rule, and then test the Yara rule locally, at which point you can test it on your EDR or deploy Velociraptor to identify if these bytes exist anywhere else in memory at scale as required.

## Interesting Foreign Functions

Let's take a look at our `Example4.exe` PPID spoofer:

In the target (VM), this executable is located at the following path: 
- **Example4.exe**: `C:\Users\LabUser\Desktop\Lesson_EXES\Example4.exe`

![alt text](images/module-558-159.png)

Rather than looking at `main`, the entry point here is a function that couldn't be "named" due to a lack of symbols, thus it is named `FUN_140001000`. Looking at this function, we can see this is the bulk of the "evil" functionality in our PPID spoofer. Let's go ahead to try to create a Yara rule to identify this function in memory.

In the target VM, the Yara executable is located at the following path: 

- **yara64.exe**: `C:\Tools\yara\yara64.exe`

Next, make sure you open a Command Prompt as Administrator so that Yara can open as many processes as possible:

![alt text](images/module-558-158.png)

And the Yara rule we will start with is as follows:

```yara
rule Detect_PPID_Spoof_Function 
{
    meta:
        description = "Detect PPID Spoofing function"

    strings:
    	$bytes = {}

    condition:
        $bytes
}
```

We will write our bytes in `$bytes` as we discover them. Now, let's discover those bytes. Having identified our function, we need to click on a relevant section and identify its bytes:

![alt text](images/module-558-161.png)

Here, we can see the decompilation on the right and the relevant assembly on the left. The 1400 numbers are pointer offsets and the numbers right after those are the bytes for the function. It appears, based on our cursor, that this `if` statement begins at location `14000107a`. This means the first instruction is `74 4f,` and these two bytes create the `JZ` instruction. Now, to ensure we don't have many, if any, false positives, we want to try to record as many of these bytes as possible to create a signature for this specific function. We will take the instructions from `14000107a` down to `140001089` and use them in our Yara rule as a signature, like so:

```yara
rule Detect_PPID_Spoof_Function
{
    meta:
        description = "Detect PPID Spoofing function"

    strings:
    	$bytes = {74 23 4c 8d 44 24 3c 33 c9 48 8d 15 62 22 00 00}

    condition:
        $bytes
}
```

And, now a test. First, we'll run it against `explorer.exe` to ensure we have no false positives:

![alt text](images/module-558-163.png)

No results. Perfect. Now, we'll open our `Example4.exe` and test again:

![alt text](images/module-558-162.png)

And now, we can see a successful detection. To run this against every single process, we can use the following PowerShell script (NOTE: Administrator may not be enough, and SeDebugPrivileges or SYSTEM access may be required to ensure you can properly scan all processes):

```powershell
Get-Process | ForEach-Object { "Scanning with Yara for PPID Spoofing on PID "+$_.id; & "C:\Tools\yara\yara64.exe" "C:\Tools\yara\rules.txt" $_.id 2>$null}
```

And, we can see the results below:


![alt text](images/module-558-167.png)

This validates that we have no false positives, but it also throws an error because of our privileges for a few processes. We can now take this rule and run it at scale with Velociraptor, try to test it out in a CrowdStrike query similar to the one we saw on Reddit, or any other mechanism your EDR may support.

## Interesting Memory Regions

Now, let's take this a step further. There's a very popular library used for injections mentioned whenever static bytes and Yara rules are brought up. The library is [sRDI by @monoxgas](https://github.com/monoxgas/sRDI). This library can take any DLL and use some magic assembly and PIC (position-independent code) to wrap around the DLL and turn the DLL into injectable PIC code. To expedite this process, there is a static assembly stub stored in Python that is always applied to the shellcode when wrapped around [the DLL here](https://github.com/monoxgas/sRDI/blob/9fdd5c44383039519accd1e6bac4acd5a046a92c/Python/ShellcodeRDI.py#L59). We can make a Yara rule for these bytes, as we did above. The version we will be using is [the one here](https://github.com/monoxgas/sRDI/issues/34#issuecomment-1578304264) due to bugs with the current version.

`Example6.exe` is an injector that will inject into an open Notepad process and display a [MessageBox](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-messagebox). This is accomplished by taking a MessageBox DLL file, converting it into shellcode with sRDI as discussed above, and then injecting that code. This will leave an artifact of the original sRDI and its stub in memory. Let's take a look:

![alt text](images/module-558-166.png)

When we run `Example6.exe` with Notepad open, we get a normal MessageBox. Now, let's dig into the memory a bit here with System Informer:

![alt text](images/module-558-165.png)

There are only a few executable sections here, and our shellcode is pretty big, so it makes sense to focus on the 16kB one:

![alt text](images/module-558-164.png)

Here, we can see what we presume is the sRDI shellcode. If we look at the original code, we can validate the first few bytes of the bootstrap:

```
if is64BitDLL(dllBytes):

    rdiShellcode = rdiShellcode64

    bootstrap = b''
    bootstrapSize = 64

    # call next instruction (Pushes next instruction address to stack)
    bootstrap += b'\xe8\x00\x00\x00\x00'

    # Set the offset to our DLL from pop result
    dllOffset = bootstrapSize - len(bootstrap) + len(rdiShellcode)

    # pop rcx - Capture our current location in memory
    bootstrap += b'\x59'

    # mov r8, rcx - copy our location in memory to r8 before we start modifying RCX
    bootstrap += b'\x49\x89\xc8'

    # add rcx, <Offset of the DLL>
    bootstrap += b'\x48\x81\xc1'
    bootstrap += pack('I', dllOffset)

    # mov edx, <Hash of function>
    bootstrap += b'\xba'
    bootstrap += pack('I', functionHash)
```

We can see the `e8 00 00 00 00` byte sequence, as our shellcode starts with it too, and we can see the `49 89 c8` bytes used in the bootstrap too, right after it. Based on this, we can confirm it's the sRDI shellcode. Now, let's make a quick Yara rule to confirm our hunch. We'll target the shellcode in the `rdiShellcode64` variable, we'll take the first 40 bytes or so, and make a rule:

```yara
Detect_sRDI : 
{
    meta:
        description = "Detect Monoxgas sRDI"

    strings:
    	$bytes = {48 8b c4 48 89 58 08 44 89 48 20 4c 89 40 18 89 50 10 55 56 57 41 54 41 55 41 56 41 57 48 8d 6c 24 90 48 81 ec 70 01 00}

    condition:
        $bytes
}
```

Using the rule against the process ID confirms the successful identification:

![alt text](images/module-558-168.png)

We can see that when it ran, it started targeting our Notepad process, validating that the sRDI stub is, in fact, in there. We can also use the `-s` parameter with the Yara rule against the executable to print the exact offset and string that triggered the match. This is useful when we want to view the address related to the memory region to dump it.

Now, if we look at the sRDI code, an interesting line stands out:

```
    return bootstrap + rdiShellcode + dllBytes + userData
```

This hints to us how the shellcode is built, and we know that the DLL itself is contained in plaintext in the shellcode, simply surrounded by the bootstrap, rdi pic, and user data. This means we can actually extract the DLL from this and analyze that further. To do this, let's first dump this memory region:

![alt text](images/module-558-170.png)

![alt text](images/module-558-169.png)

And the dump was created. Now, based on the information in the bootstrap, we can actually extrapolate the size of the DLL and where the DLL begins. We can see, for example, that the offset to the DLL is calculated and set here in the bootstrap:

```
        # add rcx, <Offset of the DLL>
        bootstrap += b'\x48\x81\xc1'
        bootstrap += pack('I', dllOffset)
```

And then, we can see that the offset to the user arg, which is contained at the end of the DLL, is calculated and stored in the bootstrap as well:

```
        # Setup the location of our user data
        # add r8, <Offset of the DLL> + <Length of DLL>
        bootstrap += b'\x49\x81\xc0'
        userDataLocation = dllOffset + len(dllBytes)
        bootstrap += pack('I', userDataLocation)
```

Based on this information, we can determine where the DLL begins, and the point where the user argument begins is where the DLL ends, allowing us to calculate the start and end of the DLL and extract the full DLL. An extraction script (`sRDIExtractor.py`) is provided, and if we pass the dump to it, it would look something like this:

```powershell
(base) PS C:\Users\LabUser\Desktop\Utilities\Utilities> python .\sRDIExtractor.py .\notepad.exe.bin

Checking pattern offset 1 b'\xe8\x00\x00':b'I\x81\xc0'
Checking pattern offset 2 b'\x00\x00\x00':b'I\x81\xc0'
Checking pattern offset 3 b'\x00\x00\x00':b'I\x81\xc0'
Checking pattern offset 4 b'\x00\x00Y':b'I\x81\xc0'
Checking pattern offset 5 b'\x00YI':b'I\x81\xc0'
Checking pattern offset 6 b'YI\x89':b'I\x81\xc0'
Checking pattern offset 7 b'I\x89\xc8':b'I\x81\xc0'
Checking pattern offset 8 b'\x89\xc8H':b'I\x81\xc0'
Checking pattern offset 9 b'\xc8H\x81':b'I\x81\xc0'
Checking pattern offset 10 b'H\x81\xc1':b'I\x81\xc0'
Checking pattern offset 11 b'\x81\xc1#':b'I\x81\xc0'
Checking pattern offset 12 b'\xc1#\x0b':b'I\x81\xc0'
Checking pattern offset 13 b'#\x0b\x00':b'I\x81\xc0'
Checking pattern offset 14 b'\x0b\x00\x00':b'I\x81\xc0'
Checking pattern offset 15 b'\x00\x00\xba':b'I\x81\xc0'
Checking pattern offset 16 b'\x00\xbaE':b'I\x81\xc0'
Checking pattern offset 17 b'\xbaEw':b'I\x81\xc0'
Checking pattern offset 18 b'Ewb':b'I\x81\xc0'
Checking pattern offset 19 b'wb0':b'I\x81\xc0'
Checking pattern offset 20 b'b0I':b'I\x81\xc0'
Checking pattern offset 21 b'0I\x81':b'I\x81\xc0'
Checking pattern offset 22 b'I\x81\xc0':b'I\x81\xc0'
Found at offset: 22 from the beginning.  (Starts at 1 for human readability)
User provided argument offset identified: 13608
User provided argument size: 4
User provided argument: b'dave'
Checking pattern offset 1 b'\xe8\x00\x00':b'H\x81\xc1'
Checking pattern offset 2 b'\x00\x00\x00':b'H\x81\xc1'
Checking pattern offset 3 b'\x00\x00\x00':b'H\x81\xc1'
Checking pattern offset 4 b'\x00\x00Y':b'H\x81\xc1'
Checking pattern offset 5 b'\x00YI':b'H\x81\xc1'
Checking pattern offset 6 b'YI\x89':b'H\x81\xc1'
Checking pattern offset 7 b'I\x89\xc8':b'H\x81\xc1'
Checking pattern offset 8 b'\x89\xc8H':b'H\x81\xc1'
Checking pattern offset 9 b'\xc8H\x81':b'H\x81\xc1'
Checking pattern offset 10 b'H\x81\xc1':b'H\x81\xc1'
Found at offset: 10 from the beginning.  (Starts at 1 for human readability)
DLL location offset identified: 2856
Final calculated DLL Size is: 10752.
(Argument location - Offset to beggining.  This works because the offset to the argument is the end of the dll and the offset to the beginning of the dll is the bootstrap+srdi.)
Header check: b'MZ'
MZ Header found!
Extracted dll written to: extracted.srdi.dll
```

Within the output, our attention is brought to finding the `MZ header`.

![alt text](images/module-558-172.png)

We can see it was written to `extracted.srdi.dll`. Now, we can open this DLL in Ghidra:

![alt text](images/module-558-171.png)

And that's how we discover the injected MessageBox DLL.

---
## Conclusion

And with that, the advanced malware analysis on how to extract IOCs and hunt them is complete. With all this information, you should have the most basic knowledge to detect malware, analyze it, hunt for its capabilities at scale by understanding your log sources, and validate an attacker's actions within your network using new IOCs.

Some exercises are provided where you will reverse them for information and subsequently perform a hunt to get the required information. Many of these exercises will be very straightforward, and some may be trickier than you think. Don't overthink anything; keep it simple, and you will be very successful. Overthinking things is your worst enemy. Keep it simple. If you think one line is the IOC but don't get the proper results for the question, analyze it and try to see what else the IOC could be.

Remember the key concepts in both your real-life analysis and while doing these lessons.

1. Run software locally in your own sandboxed environment and trace **everything** the EXE does, either in Procmon, a SIEM, or an EDR.
2. Check for interesting and strange functions, arguments passed to them, and anything unique or any oddities you can target.
3. Remember, strings can be a quick and easy way to achieve some wins.
4. Check call stacks whenever they are available, as they consistently provide clear and valuable indicators.
5. It never hurts to be creative!

---

### Exercise

The directory containing the executables is on the Desktop: `C:\Users\LabUser\Desktop\Lesson_EXEs`.


# Summiting the Pyramid
---

When designing a detection analytic, it is not enough to make it work a single time. It also needs to be `assessed`, `refined`, and `validated` so that it stays accurate and resilient against adversary evasion over time.

We introduced the Pyramid of Pain earlier as a helpful way to approach detection logic, and we saw that the idea behind it is simple: detections should be built around adversary behavior as much as possible, instead of brittle indicators. Hashes, IP addresses, and domains can be swapped out with little effort. Behavior is much harder to change without affecting how the attack works. The "[Summiting the Pyramid](https://center-for-threat-informed-defense.github.io/summiting-the-pyramid/)" project by [MITRE CTID (Center for Threat-Informed Defense)](https://ctid.mitre.org/) takes that same idea and turns it into a practical framework for selecting `telemetry`, `building analytics/detection logics`, and `assessing detection quality`. 

Built on David Bianco’s Pyramid of Pain, `Summiting the Pyramid` helps defenders compare observables, data sources, and detection methods based on how resistant they are to evasion. MITRE CTID structures detection engineering around three connected domains: `telemetry strategy and readiness`, `analytic design and engineering`, and `detection evaluation and validation`. This is what makes the framework especially practical. It does not just help answer *what* to detect. It also helps answer *where the signal originates* and *how durable the resulting analytic is likely to be*.

Simply put, the model is set up as grids. The rows organize what can be observed based on how easily an attacker could change them, from the easiest to manipulate to the hardest to avoid. The columns show where the defender can pick up these signals. This second dimension matters because even something that’s usually a strong indicator can become unreliable if it relies on a layer of telemetry that an attacker can easily bypass. 

The lower portion of the model corresponds to `ephemeral values`, which an adversary can modify with little effort. Above that, the model separates observables tied to `adversary-brought tools` or `outside-boundary detections` from those tied to `pre-existing tools` or `inside-boundary detections`.

At the top, the model focuses on behavior and distinguishes observables that are `core to some implementation of a technique` from those that are `core to the technique itself`. This distinction is important because some behaviors are only shared by a specific implementation, while others represent real choke points that remain difficult to avoid regardless of implementation details.

The following figure, sourced from [MITRE CTID](https://center-for-threat-informed-defense.github.io/summiting-the-pyramid/overview/), shows how the original Pyramid of Pain is reinterpreted through the `Summiting the Pyramid` model. In this view, observables are grouped into **ephemeral values**, **tools**, and **behaviors**, then mapped to five levels of analytic robustness ranging from **Ephemeral** to **Core to (Sub-) Technique**. 

![Summiting the Pyramid overview](images/module-558-175.png)

---
## Host-Based Model

The host-based model is all about the origin of detection signals within an operating system. The type and reliability of host telemetry can vary, since events might come from an application, be visible in user mode, or be tied to kernel-level activity. This is important because attackers sometimes avoid detection by operating at a deeper layer of the OS, slipping past standard monitoring tools.

The model uses a 5×3 grid. Rows indicate how reliable or “strong” each observable is, while columns show which OS layer the signal comes from.

- [**Application (A):**](https://center-for-threat-informed-defense.github.io/summiting-the-pyramid/levels/application/) Observables associated with the use of applications available to defenders before adversary use and difficult for the adversary to modify. These observables are collected closest to applications and are potentially modifiable by the user, but the data sources are available to the defender before an adversary conducts their attack. 

- [**User-Mode (U):**](https://center-for-threat-informed-defense.github.io/summiting-the-pyramid/levels/user-mode/) These signals are visible in user space (Ring 3), including things like `Nt*` and `Zw*` wrappers, Win32 APIs, PowerShell or .NET calls, EDR user-mode hooks, or ETW providers running in user space. Attackers may bypass user-mode wrapper functions by writing their own code to switch to kernel mode.

- [**Kernel-Mode (K):**](https://center-for-threat-informed-defense.github.io/summiting-the-pyramid/levels/kernel-mode/) These signals come from the lower levels of the OS (Ring 0). Defenders can monitor kernel activity through observables including registry modification, some event IDs, and network protocols. Kernel observables are usually the hardest to evade and represent the most robust events and fields in the framework.

If attackers work at a lower level, they can sidestep detections that depend on user-mode data. Signals from deeper layers in the OS, especially the kernel, are more difficult for attackers to evade. By using this model, defenders can consider both the behavior being monitored and how deep their sensors are placed in the system.

![Host-Based model](images/module-558-174.png)

Each row in the grid shows a different level of reliability or strength for observables:

- [**Core to (Sub-)Technique:**](https://center-for-threat-informed-defense.github.io/summiting-the-pyramid/levels/technique/) These observables represent behaviors that are fundamental to the ATT&CK technique as “chokepoints” or “invariant behaviors”, unavoidable by any implementation. They’re the most valuable since they focus on the essential steps attackers must take. **If the attacker removes this observable, they abandon the technique itself**.

- [**Core to Some Implementation of (Sub-)Technique:**](https://center-for-threat-informed-defense.github.io/summiting-the-pyramid/levels/implementations/) These are linked to low-variance behaviors that are unavoidable without a substantially different implementation. In other words, an indicator belongs to this level when it is unavoidable for one particular implementation, but not across every possible implementation of the technique.

- [**Core to Pre-Existing Tool or Inside Boundary:**](https://center-for-threat-informed-defense.github.io/summiting-the-pyramid/levels/preexisting_tool/) These observables are tied to a tool or functionality that existed on the system pre-compromise, may be managed by the defending organization, and is difficult for an adversary to modify.

- [**Core to Adversary-Brought Tool or Outside Boundary:**](https://center-for-threat-informed-defense.github.io/summiting-the-pyramid/levels/adversary_tool/) These relate to tools that are brought in by an adversary to accomplish an attack, giving the adversary flexibility to configure or change implementations to meet their needs.

- [**Ephemeral:**](https://center-for-threat-informed-defense.github.io/summiting-the-pyramid/levels/ephemeral/) These are trivial for an adversary to change, or may change even without adversary intervention, making them less reliable for durable detection.


---
## Network-Based Model

The network-based model looks at detection from the perspective of where information sits within a network protocol. Instead of considering which OS layer produces the signal, this model considers where in the network traffic the evidence is found. MITRE CTID notes that network detections often depend on what parts of the traffic are visible. Attackers don’t have to go deeper into the OS to avoid being seen. They just need to hide their activities inside encrypted or otherwise unreadable network traffic.

This model uses a 5×2 grid: 

- [**Protocol Payload (P):**](https://center-for-threat-informed-defense.github.io/summiting-the-pyramid/levels/payload/) The payload is the actual content transmitted. Detections are more susceptible to evasion if observables live in the payload, since encryption or obfuscation of the protocol payload can limit visibility. 

- [**Protocol Header (H):**](https://center-for-threat-informed-defense.github.io/summiting-the-pyramid/levels/header/) The header contains metadata about the protocol and is often visible even when the payload is encrypted or obfuscated, making header observables more robust.

This split is key for network detection engineering. Observables in the payload can be extremely useful, but attackers can hide them more easily. Observables in the header are usually more accessible, so defenders don’t always need to see the full payload to spot suspicious activity. The model helps defenders decide what protocol details are most important for reliable detection. 

![network-based model](images/module-558-173.png)

With this background, it’s possible to see how these models can be applied to real-world ATT&CK scenarios.


# Summiting the Pyramid: T1047/T1021.003 - Host-Based Model
---

MITRE ATT&CK defines [T1047](https://attack.mitre.org/techniques/T1047/) as the abuse of [Windows Management Instrumentation](https://learn.microsoft.com/en-us/windows/win32/wmisdk/wmi-start-page) (WMI) to execute commands and payloads. WMI supports both local and remote access. ATT&CK also notes that remote WMI is commonly enabled through remote services such as [Distributed Component Object Model (T1021.003)](https://attack.mitre.org/techniques/T1021/003/) and [Windows Remote Management (T1021.006)](https://attack.mitre.org/techniques/T1021/006/). Remote WMI over DCOM uses port `135`, while WMI over WinRM typically uses `5985` over HTTP and `5986` over HTTPS.

This technique is particularly well suited to illustrating the `Summiting the Pyramid` approach because it naturally spans multiple observation layers. WMI is not limited to `wmic.exe`. ATT&CK explicitly states that, in addition to PowerShell and tools such as `wbemtool.exe`, COM APIs can also be used to interact with WMI programmatically from **C/C++**, **.NET**, and **VBScript**. As a result, a detection that focuses only on `wmic.exe` covers just one implementation path and completely misses other WMI-based execution paths.

This matters even more as of 2024 and later because ATT&CK states that `wmic.exe` was deprecated in January 2024:

> *Note: `wmic.exe` is deprecated as of January of 2024, with the WMIC feature being "disabled by default" on Windows 11+. WMIC will be removed from subsequent Windows releases and replaced by PowerShell as the primary WMI interface. In addition to PowerShell and tools like `wbemtool.exe`, COM APIs can also be used to programmatically interact with WMI via C++, .NET, VBScript, etc.*

From a robustness standpoint, this further highlights that detections should not depend too much on a single utility when the same underlying behavior can be carried out through multiple different interfaces.

On the target host, WMI execution may also be proxied through the WMI Provider Host, `wmiprvse.exe`. ATT&CK documents campaign [C0018](https://attack.mitre.org/campaigns/C0018/) as an example in which threat actors used `wmiprvse.exe` to execute encoded PowerShell scripts through the `DownloadString` method. This is exactly the type of case where STP becomes valuable because it forces us to distinguish between weak indicators tied to a single tool and stronger observables tied to the actual execution behavior.

![](images/module-558-176.png)

### T1021.003: Distributed Component Object Model (DCOM)

As ATT&CK states, `T1047` can rely on `T1021.003`. ATT&CK defines [T1021.003](https://attack.mitre.org/techniques/T1021/003/) as the use of DCOM to interact with remote systems by leveraging valid accounts. COM is part of the native Windows API, and DCOM extends COM beyond the local system through RPC. ATT&CK also states that DCOM can be used to interact remotely with WMI and that, by default, only Administrators may remotely activate and launch COM objects through DCOM:

> *Permissions to interact with local and remote server COM objects are specified by access control lists (ACL) in the Registry. By default, only Administrators may remotely activate and launch COM objects through DCOM.*

To see a [concrete implementation of T1021.003](https://github.com/redcanaryco/atomic-red-team/blob/37400ed636536ef87a36c9b4ef4ac49564ba6b06/atomics/T1021.003/T1021.003.yaml), we can refer to the playbook used to simulate the technique in the [Atomic Red Team](https://github.com/redcanaryco/atomic-red-team) project.

The playbook contains two atomic tests:

- The first atomic, `"PowerShell Lateral Movement using MMC20"`, performs remote execution through the COM object `MMC20.Application` on the target host in order to launch `calc.exe` remotely. This DCOM lateral movement technique was originally discovered by Matt Nelson (enigma0x3) in January 2017 and later scripted for Cobalt Strike by Raphael Mudge, as noted by the source referenced in the atomic description.

- The second atomic, `"PowerShell Lateral Movement Using Excel Application Object"`, performs lateral movement through the COM object `Excel.Application` by abusing its `ActivateMicrosoftApp` method. The trick relies on the fact that `ActivateMicrosoftApp(5)` (`xlMicrosoftFoxPro`) tells Excel to launch the FoxPro executable, which Excel resolves by looking first for `foxprow.exe` in the Office installation folder and then in the system `PATH`. The atomic exploits this lookup by copying `calc.exe` under the name `foxprow.exe` into `C:\Users\<user>\AppData\Local\Microsoft\WindowsApps\` (a directory present in the user's `PATH`), so that when Excel tries to start FoxPro remotely, it actually executes the planted binary.

<details>
<summary>Click here to display the complete source of <code>T1021.003.yaml</code></summary>

```yaml
attack_technique: T1021.003
display_name: 'Remote Services: Distributed Component Object Model'
atomic_tests:
- name: PowerShell Lateral Movement using MMC20
  auto_generated_guid: 6dc74eb1-c9d6-4c53-b3b5-6f50ae339673
  description: |
    Powershell lateral movement using the mmc20 application com object.
    Reference:
    https://blog.cobaltstrike.com/2017/01/24/scripting-matt-nelsons-mmc20-application-lateral-movement-technique/
    Upon successful execution, cmd will spawn calc.exe on a remote computer.
  supported_platforms:
  - windows
  input_arguments:
    computer_name:
      description: Name of Computer
      type: string
      default: localhost
  executor:
    command: |
      [activator]::CreateInstance([type]::GetTypeFromProgID("MMC20.application","#{computer_name}")).Document.ActiveView.ExecuteShellCommand("c:\windows\system32\calc.exe", $null, $null, "7")
    name: powershell
- name: PowerShell Lateral Movement Using Excel Application Object
  auto_generated_guid: 505f24be-1c11-4694-b614-e01ae1cd2570
  description: |
    Powershell lateral movement using the Excel COM objects.
    Reference:
    https://posts.specterops.io/lateral-movement-abuse-the-power-of-dcom-excel-application-3c016d0d9922
    Upon successful execution, cmd will spawn calc.exe on a remote computer.
  supported_platforms:
  - windows
  dependencies:
  - description: |
      Microsoft Excel must be installed
    prereq_command: |
      try {
        New-Object -COMObject "Excel.Application" | Out-Null
        Stop-Process -Name "Excel"
        exit 0
      } catch { exit 1 }
    get_prereq_command: |
      Write-Host "You will need to install Microsoft Excel manually to meet this requirement"
  input_arguments:
    computer_name:
      description: Hostname or IP
      type: string
      default: localhost
    user:
      description: Name of user
      type: string
      default: admin
  executor:
    command: |
      copy c:\windows\system32\calc.exe 'C:\users\#{user}\AppData\local\Microsoft\WindowsApps\foxprow.exe'
      $com = [System.Activator]::CreateInstance([type]::GetTypeFromProgID("Excel.Application","#{computer_name}"))
      $com.ActivateMicrosoftApp("5")
    name: powershell
    cleanup_command: |
      Remove-Item 'C:\users\#{user}\AppData\local\Microsoft\WindowsApps\foxprow.exe'
```

</details>

<br>

At the Atomic Test playbook level, we can see lateral movement performed through `MMC20`. This test creates the COM object `MMC20.application` on the target host, then launches `calc.exe` remotely.

```powershell
[activator]::CreateInstance([type]::GetTypeFromProgID("MMC20.application","#{computer_name}")).Document.ActiveView.ExecuteShellCommand("c:\windows\system32\calc.exe", $null, $null, "7")
```

There is also lateral movement performed through the Excel Application object. This second test uses `Excel.Application` remotely and calls `ActivateMicrosoftApp(5)` (`xlMicrosoftFoxPro`), which makes Excel attempt to launch FoxPro by resolving `foxprow.exe` from the `PATH`. Because a renamed copy of `calc.exe` has been planted as `foxprow.exe` in a `PATH` directory beforehand, that planted binary is what actually gets executed.

```powershell
copy c:\windows\system32\calc.exe 'C:\users\#{user}\AppData\local\Microsoft\WindowsApps\foxprow.exe'
$com = [System.Activator]::CreateInstance([type]::GetTypeFromProgID("Excel.Application","#{computer_name}"))
$com.ActivateMicrosoftApp("5")
```

### `T1021.003` - Host-Based Model

Based on these elements and the rest of the playbook content, we can draft a first version of the host-based model for `T1021.003` as follows. It may not be the final table, but it provides a solid baseline that we can build on later to refine the detection rules.

| Level | Application (A) | User-Mode (U) | Kernel-Mode (K) |
| --- | --- | --- | --- |
| **5 - Core to (Sub-)Technique** | Remote COM object activation via DCOM (any ProgID resolved through `GetTypeFromProgID` with a remote host argument) | `CoCreateInstanceEx` called with `COSERVERINFO.pwszName` pointing to a remote host (the underlying Win32/COM API that `System.Activator::CreateInstance` ultimately invokes) | Child process created on the target by `svchost.exe -k DcomLaunch` (RPCSS) following an authenticated inbound DCOM activation |
| **4 - Core to Some Implementation of (Sub-)Technique** | Specific abusable ProgIDs used by the atomics: `MMC20.Application`, `Excel.Application` (plus known siblings: `ShellWindows`, `ShellBrowserWindow`, `Outlook.Application`); for the Excel atomic specifically, the abuse of `ActivateMicrosoftApp(xlMicrosoftFoxPro)` combined with a `PATH`-hijack of `foxprow.exe` | Pattern `[activator]::CreateInstance([type]::GetTypeFromProgID(name, host))` followed by invocation of an exposed method (`Document.ActiveView.ExecuteShellCommand` for MMC20, `ActivateMicrosoftApp` for Excel); the use of the API-imposed filename `foxprow.exe` and of a `PATH`-resolvable drop directory | Parent-child chain on the target: `svchost.exe (DcomLaunch)` → `mmc.exe` / `excel.exe` → arbitrary child process (`calc.exe` / `foxprow.exe`) |
| **3 - Core to Pre-Existing Tool or Inside Boundary** | Windows/Office COM surface exposed through DCOM (`oleaut32.dll` loaded by MMC and Office, on top of the COM runtime in `combase.dll`) | `powershell.exe` used as the executor in both atomics (observable via ScriptBlock logging EID 4104 / Module logging EID 4103 / AMSI) | Sysmon EID 1 on the target: `mmc.exe` or `excel.exe` started with parent `svchost.exe` instead of the usual `explorer.exe` |
| **2 - Core to Adversary-Brought Tool or Outside Boundary** | *(empty since both atomics rely only on native Windows/Office components)* | *(empty)* | *(empty)* |
| **1 - Ephemeral** | Target hostname passed as `#{computer_name}` argument in `COSERVERINFO` | Exact PowerShell command line; specific sub-directory of `PATH` used as the drop location (the exact folder under the user's profile can vary, as long as it is resolvable through `PATH`) | SHA256 hash of `foxprow.exe` (copy of `calc.exe`); `OriginalFilename=CALC.EXE` field in the PE header of the dropped binary |

Now that the host-based model is complete, let's move to the network-based one. The next step will be to leverage both models to design Splunk queries that operate at different levels of the Pyramid of Pain.


# Summiting the Pyramid: T1047/T1021.003 - Network-Based Model & SPLs
---

In the previous section, we examined the Host-Based model and mapped the [Atomic Red Team playbook for T1021.003](https://github.com/redcanaryco/atomic-red-team/blob/37400ed636536ef87a36c9b4ef4ac49564ba6b06/atomics/T1021.003/T1021.003.yaml) to it. As we saw earlier, the host-based model covers only one half of STP, while the other half asks the same robustness question from the <u>network</u> perspective. For lateral movement over DCOM, this matters greatly because the technique depends entirely on traffic moving across the network, and that traffic exposes `highly stable` choke points before any user-mode or kernel-mode signal appears on the target.

[DCOM](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-dcom/86b9cf84-df2e-4f0b-ac22-1b957627e1ca) is built on Microsoft RPC. Every remote activation follows the same three protocol stages. First, the client contacts the endpoint mapper on TCP port 135 (`epmapper`) to determine the dynamic port on which RPCSS is listening. The client then invokes one of the DCOM activation interfaces, namely [IRemoteSCMActivator::RemoteCreateInstance](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-dcom/64af4c57-5466-4fdf-9761-753ea926a494), [IRemoteSCMActivator::RemoteGetClassObject](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-dcom/c5917c4f-aaf5-46de-8667-bad7e495abf9), or the legacy [IActivation::RemoteActivation](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-dcom/cf56f36e-a87e-49b4-9729-ebb8a07054fb), against RPCSS on the target.

Next, once the server returns an [OBJREF](https://en.wikipedia.org/wiki/OBJREF), the client resolves it through [IObjectExporter::ResolveOxid](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-dcom/b6c19c08-54fc-4b5e-bbcd-6d50a2330e9e), then connects to the object exporter on a second dynamic, high port to invoke methods on the activated object, such as:
- `IWbemServices::ExecMethod` for WMI
- `IDispatch::Invoke` for Automation-based ProgIDs such as `MMC20.Application` or `Excel.Application`

### `T1021.003` - Network-Based Model

As we did earlier, we can now draft an initial version of the STP framework's network-based model for this technique, based on this three-stage protocol pattern.

| Level                                                      | Protocol Header (H)                                                                                                                                                                                                                                                                                                                                                                                                                                    | Protocol Payload (P)                                                                                                                                                                                                                                                                                                         |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **5 - Core to (Sub-)Technique**                            | DCE/RPC bind to a DCOM activation interface from a remote source: `endpoint=IRemoteSCMActivator` with `operation IN (RemoteCreateInstance, RemoteGetClassObject)`, or `endpoint=IActivation` with `operation=RemoteActivation` (Zeek `dce_rpc.log`)                                                                                                                                                                                                    | *(none. DCOM activation is fully described by the DCE/RPC header fields extracted by Zeek, so no payload content inspection is required to identify the technique)*                                                                                                                                                         |
| **4 - Core to Some Implementation of (Sub-)Technique**     | Specific abused interfaces following activation: `endpoint=IWbemServices` with `operation IN (ExecMethod, ExecMethodAsync)` for WMI over DCOM (the [MITRE BZAR / CTID-scored](https://center-for-threat-informed-defense.github.io/summiting-the-pyramid/analytics/zeek_dce_rpc/) signal for T1047), OXID resolution traffic from a workstation IP (`endpoint=IObjectExporter`, `operation IN (ResolveOxid, ResolveOxid2, ServerAlive, ServerAlive2)`) | CLSID / IID of the abused ProgID extracted from the activation request stub (`MMC20.Application` → CLSID <a href="https://strontic.github.io/xcyclopedia/library/clsid_49B2791A-B1AE-4C90-9B8E-E860BA07F889.html">49B2791A-B1AE-4C90-9B8E-E860BA07F889</a>, `Excel.Application` → CLSID <a href="https://github.com/gdemin/excel.link/blob/4076873bcf605f96a2ffbaa1758989138b495c44/R/0com.R#L147-L149"> 00024500-0000-0000-C000-000000000046</a>, `ShellWindows` → CLSID <a href="https://strontic.github.io/xcyclopedia/library/clsid_9BA05972-F6A8-11CF-A442-00A0C90A8F39.html">9BA05972-F6A8-11CF-A442-00A0C90A8F39</a>, `Outlook.Application` → CLSID <a href="https://github.com/vulncheck-oss/0day.today.archive/blob/f2cd217cc7642fe4c092d8dc30abc0f99fd6edcf/remote-exploits/8738.txt#L86">0006F03A-0000-0000-C000-000000000046</a>, etc.) via the <a href="https://docs.zeek.org/en/lts/scripts/base/bif/plugins/Zeek_DCE_RPC.events.bif.zeek.html#id-dce_rpc_request_stub">dce_rpc_request_stub</a> event |
| **3 - Core to Pre-Existing Tool or Inside Boundary**       | Inbound TCP/135 (`RPC Endpoint Mapper`) followed by a dynamic high-port flow (49152–65535) between two domain assets (Zeek `conn.log`), NTLMSSP or Kerberos authentication carried inside the RPC bind (Zeek `ntlm.log` / `kerberos.log`)                                                                                                                                                                                                              | *(none)*                                                                             |
| **2 - Core to Adversary-Brought Tool or Outside Boundary** | *(none. Both atomics rely exclusively on native Windows RPC clients, so no attacker-supplied tunnel/proxy)*                                                                                                                                                                                                                                                                                                                    | *(none)*                                                                                                                                                                                                                                                                                                                    |
| **1 - Ephemeral**                                          | Specific Source and destination IPs and ports, and/or the specific high port selected by RPCSS for the activated object exporter, TCP session identifiers, timestamps                                                                                                                                                                                                                                                                                                  | RPC `call_id` / `assoc_group_id`, the `cookie` field of the activation request, NTLM challenge bytes, and any pseudo-random value generated per session                                                                                                                                                                      |

---

#### Level 5: Core to (Sub-)Technique

This level captures the observables without which technique `T1021.003` cannot exist.

On the **Application** side, remote COM object activation through DCOM (meaning [GetTypeFromProgID](https://learn.microsoft.com/en-us/dotnet/api/system.type.gettypefromprogid?view=netframework-4.8.1&viewFallbackFrom=net-10.0) here) is the essence of the sub-technique, according to MITRE ATT&CK. Remove that call, and the activity is no longer DCOM. `GetTypeFromProgID` is one common .NET/PowerShell path, but it is not a requirement.

On the **User-Mode** side, no matter which language the attacker uses, whether PowerShell, .NET, C++, VBScript, or Python, every path eventually reaches a call to [CoCreateInstanceEx](https://learn.microsoft.com/en-us/windows/win32/api/combaseapi/nf-combaseapi-cocreateinstanceex) with a [COSERVERINFO](https://learn.microsoft.com/en-us/windows/win32/api/objidlbase/ns-objidlbase-coserverinfo) structure that points to a remote host. That is the ring 3 behavioral invariant. It cannot be bypassed without giving up the technique itself.

On the `Kernel-Mode` side, authenticated DCOM activation most commonly reaches `svchost.exe -k DcomLaunch` (`RPCSS`), the Windows service that implements the server side of DCOM and launches the target COM server. To evade all three observables, the attacker would need to use a completely different TTP. That is precisely why this level sits at the top of the pyramid.

#### Example Splunk queries for Level 5

On the network side, using [Zeek dce_rpc.log](https://docs.zeek.org/en/master/reference/zeekscript/log-files.html#network-protocols:~:text=dce_rpc.log,DCE_RPC%3A%3AInfo), any inbound DCE/RPC bind targeting a DCOM activation interface ([IRemoteSCMActivator](https://github.com/zeek/zeek/blob/7d4a471244624200045036616e233e5ddce1e2de/scripts/base/protocols/dce-rpc/consts.zeek#L16) or [IActivation](https://github.com/zeek/zeek/blob/7d4a471244624200045036616e233e5ddce1e2de/scripts/base/protocols/dce-rpc/consts.zeek#L23)) from a remote source is the network-level invariant of remote DCOM:

```spl
index=zeek sourcetype=zeek_dce_rpc
((endpoint="IRemoteSCMActivator" operation IN ("RemoteCreateInstance", "RemoteGetClassObject"))
OR (endpoint="IActivation" operation="RemoteActivation"))
id.orig_h!=id.resp_h
| stats count values(endpoint) as endpoint values(operation) as operation by id.orig_h, id.resp_h
| sort - count
```

On the host side, one might be tempted to rely on the event "[5712 - Remote Procedure Call (RPC) was attempted](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-5712)". However, Microsoft explicitly states that "It appears that this event never occurs". The [following resource](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=5712) also highlights that this event cannot be triggered. This makes it an unreliable event.

The closest practical L5 host-side signal is the combination of two native events:

- [Event ID 4624 (Logon Type 3) - Network Logon](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=4624): Monitoring Event ID 4624 with `Logon Type 3` between workstation-to-workstation pairs makes it possible to identify the authenticated DCOM session. This is the network logon event that will likely occur before any remote DCOM activation.

- [Event ID 4688 (Process Creation)](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4688)/[Sysmon Event ID 1](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90001): After observing the `Type 3` logon, the next step is to look for process creation events involving `svchost.exe` launched with the `-k DcomLaunch` argument, together with a listening socket on network ports typically above `49152`. This can indicate DCOM abuse when it appears as the parent of suspicious process creation events.

Thus, a Type 3 logon (4624) on the target followed by suspicious process creation (4688) can be a high-value correlation for potential remote DCOM execution. The [following article](https://www.pithysecurity.com/can-windows-event-logs-detect-dcom-lateral-movement-without-sysmon/) also states that this correlation can be used to detect lateral movement through `MMC20.Application`:

> _Log source 2: Security Event ID 4624 Type 3 logon correlated to process creation timing. The network logon establishing the DCOM session lands in 4624 with LogonType 3. Correlate the LogonID from that event to subsequent 4688 events on the same host within a short time window. A Type 3 logon immediately followed by mmc.exe spawning a shell process is the combined indicator. Neither event alone is meaningful. Together they are high-confidence._

We can, therefore, correlate both indicators with the following SPL query:

```spl
index=wineventlog source="WinEventLog:Security" EventCode=4624
LogonType=3 AuthenticationPackageName IN ("Kerberos", "NTLM")
IpAddress!="127.0.0.1" IpAddress!="-"
| rename Computer as target_host, IpAddress as src_ip, TargetUserName as user
| join type=inner target_host [
    search index=wineventlog source="WinEventLog:Security" EventCode=4688
    ParentProcessName="*\\svchost.exe"
    | rename Computer as target_host ]
| stats count values(user) as user values(src_ip) as src by target_host
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The query above may be noisy in a production environment, but the L5 classification here reflects resilience against attacker evasion rather than the signal-to-noise ratio.</p>
    </div>
</div>

Both queries fire regardless of the `ProgID`, the language, or the executor used by the attacker. That is what makes them L5.

#### Level 4: Core to Some Implementation of (Sub-)Technique

This level covers observables tied to *some* implementations of the technique, but not to all of them.

On the **Application** side, the ProgIDs `MMC20.Application` and `Excel.Application` used in the two atomics are only two options among many abusable DCOM ProgIDs, such as `ShellWindows`, `ShellBrowserWindow`, `Outlook.Application`, and `Visio.Application`. Blocking only those two does not remove the technique because the attacker can simply move to another ProgID. For the Excel atomic in particular, the combination of [ActivateMicrosoftApp(xlMicrosoftFoxPro)](https://learn.microsoft.com/en-us/office/vba/api/excel.application.activatemicrosoftapp) with a `PATH` hijack of `foxprow.exe` also belongs at this level. It is one specific implementation of DCOM abuse, and the filename `foxprow.exe` is imposed by Excel's lookup logic rather than being freely chosen, so it cannot be treated as an ephemeral indicator.

On the **User-Mode** side, the PowerShell pattern `[activator]::CreateInstance([type]::GetTypeFromProgID(...))`, followed by a call to the exposed method, [Document.ActiveView.ExecuteShellCommand](https://learn.microsoft.com/en-us/previous-versions/windows/desktop/mmc/view-executeshellcommand) for MMC20 or `ActivateMicrosoftApp` for Excel, is specific to this scripting approach. 

Another attacker could instead use a different client implementation, such as direct C++ code that performs remote COM activation through APIs like [CoCreateInstanceEx](https://learn.microsoft.com/en-us/windows/win32/api/combaseapi/nf-combaseapi-cocreateinstanceex), rather than this particular PowerShell pattern. In the same way, the use of `foxprow.exe` in the Excel atomic should be treated as specific to that implementation of the technique. The atomic requires copying `calc.exe` to `foxprow.exe` before invoking `ActivateMicrosoftApp("5")`, but the underlying lookup behavior should be described as implementation specific unless it is independently validated in the target environment.

On the **Kernel-Mode** side, the parent-child chain `svchost(DcomLaunch) → mmc.exe / excel.exe → child` is specific to abuse through MMC20 or Excel. A different ProgID, such as `ShellWindows`, would instead yield a parent `explorer.exe`, so this chain does not generalize to the full technique.

#### Example Splunk queries for Level 4

We can use [PowerShell ScriptBlock logging (Event ID 4104)](https://cloud.google.com/blog/topics/threat-intelligence/greater-visibility/) to match the scripting pattern itself:

```spl
index=wineventlog source="WinEventLog:Microsoft-Windows-PowerShell/Operational" EventCode=4104 ScriptBlockText="*GetTypeFromProgID*"
ScriptBlockText IN ("*MMC20.Application*","*Excel.Application*","*ShellWindows*","*Outlook.Application*")
| table _time, Computer, UserID, ScriptBlockText
```

Via [WMI-Activity ETW logs (Event ID 5857)](https://learn.microsoft.com/en-us/troubleshoot/windows-server/system-management-components/troubleshoot-wmi-high-cpu-issues#operational-logs-microsoft-windows-wmi-activityoperational), we can catch the WMI provider being instantiated on the target. This fires whether the trigger came from PowerShell, C++, or VBScript:

```spl
index=wineventlog source="WinEventLog:Microsoft-Windows-WMI-Activity/Operational" EventCode=5857
| table _time, Computer, User, ProviderName, HostProcess
```

These signals catch the two atomics and closely related variants, but an attacker who rewrites the implementation in pure C++ would evade them. That is exactly why STP places them at L4.

#### Level 3: Core to Pre-Existing Tool or Inside Boundary

This level groups observables tied to native system tools or components that are present by default.

On the **Application** side, `oleaut32.dll` (the OLE Automation / `IDispatch` library) and `combase.dll` (the COM runtime itself) loaded by MMC and Office are native Windows components, which places them inside the boundary. In practice, `combase.dll` is unavoidable for any process that uses COM at all, but an attacker could implement custom COM client logic in C++ and avoid the higher-level Automation surface exposed by `oleaut32.dll`, which would shift that part of the implementation toward L2.

On the **User-Mode** side, `powershell.exe` is used as the executor in both atomics because it is a LOLBin that is present by default on Windows. An attacker could swap it for `cscript.exe`, `wscript.exe`, or a custom binary.

On the **Kernel-Mode** side, observing through [Sysmon Event ID 1](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90001) that `mmc.exe` or `excel.exe` was launched with parent `svchost.exe` depends on knowing the normal parent process for these pre-existing binaries, which is usually `explorer.exe`. The detection remains robust because the parent is imposed by RPCSS, but it is still tied to the use of those specific native tools.

#### Example Splunk queries for Level 3

Using [Windows Security log Event ID 4688](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4688) (for process creation, available natively without Sysmon) to spot an Office or MMC process whose parent is `svchost.exe` rather than `explorer.exe`:

```spl
index=wineventlog source="WinEventLog:Security" EventCode=4688
NewProcessName IN ("*\\mmc.exe","*\\excel.exe","*\\winword.exe","*\\outlook.exe")
ParentProcessName="*\\svchost.exe"
| table _time, Computer, SubjectUserName, NewProcessName, ParentProcessName, CommandLine
```

Using [Zeek conn.log](https://docs.zeek.org/en/lts/logs/conn.html), we can also inspect inbound traffic to TCP/135 (`RPC Endpoint Mapper`), which is the network footprint of the pre-existing DCOM transport:

```spl
index=zeek sourcetype=zeek_conn id.resp_p=135 proto=tcp
| stats count by id.orig_h, id.resp_h
| where count > 0
```

These detections are precise, but they are tied to the specific native tools (`mmc.exe`, `excel.exe`, RPC over 135) being abused. If the attacker changes the binary name, the analytic will no longer trigger.

#### Level 2: Core to Adversary-Brought Tool or Outside Boundary

This row is `empty for the two atomics analyzed here` because no external binary is introduced by the attacker. The file `foxprow.exe` is not an attacker-supplied tool. It is simply a renamed copy of `calc.exe`, which is a native Windows binary and therefore remains inside the system boundary.

If one of the atomics had instead used a custom loader, such as `EvilPayload.exe` delivered over SMB and executed through DCOM or via a Cobalt Strike implant, this row would represent observables associated with that attacker-supplied binary. These could include its signature, drop path, or other tool-specific behaviors.

<div class="card bg-light">
  <div class="card-body">
    <p class="mb-0">It is worth noting that the absence of L2 observables here reflects a characteristic of the YAML playbook, not a limitation of the technique itself.</p>
  </div>
</div>

#### Example Splunk queries for Level 2 (illustrative, for an adversary-brought binary scenario)

Using the **Windows Security log** Event ID 4688 to spot a known attacker tool name:

```spl
index=wineventlog source="WinEventLog:Security" EventCode=4688
NewProcessName IN ("*\\evil.exe","*\\beacon.exe","*\\loader.exe")
| table _time, Computer, SubjectUserName, NewProcessName, CommandLine
```

Using [Zeek files.log](https://docs.zeek.org/en/master/reference/logs/files.html) to flag the file being transferred over SMB before execution:

```spl
index=zeek sourcetype=zeek_files source=SMB filename IN ("evil.exe","beacon.exe","loader.exe")
| table ts, tx_hosts, rx_hosts, filename, mime_type, total_bytes
```

In a real intrusion, the file name, hash, or drop path would likely come from a threat intelligence source. These elements can be very precise, but they are also fragile. If the attacker changes the binary name, the analytic will no longer trigger.

#### Level 1: Ephemeral

This level corresponds to the `trivial` IOCs that can change from one execution to the next. It is the classic archetype of David Bianco's Pyramid of Pain.

On the **Application** side, the target hostname passed through `#{computer_name}` is inherently variable. It changes from one targeted machine to another and can be modified by the attacker with no effort.

On the **User-Mode** side, the exact PowerShell command line and the specific subdirectory used to drop the hijacking binary are trivially mutable. The command line can be obfuscated freely, and any directory that resolves through the user's or system's `PATH` can be used instead of `C:\Users\<user>\AppData\Local\Microsoft\WindowsApps\`. Note, however, that the filename `foxprow.exe` itself is *not* ephemeral in this atomic because it is dictated by Excel's lookup for the FoxPro executable. That constraint is captured at L4 instead.

On the **Kernel-Mode** side, the SHA256 hash of `foxprow.exe` changes as soon as a single byte in the binary is modified, and the PE header field `OriginalFilename=CALC.EXE` can be changed at build time. These are exactly the kinds of indicators that the pyramid devalues in favor of the behavioral observables found at the higher levels.

#### Example Splunk queries for Level 1

Using the [Windows Security log Event ID 4688](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4688) to hunt for the exact dropped filename and path from the atomic:

```spl
index=wineventlog source="WinEventLog:Security" EventCode=4688
NewProcessName="*\\AppData\\Local\\Microsoft\\WindowsApps\\foxprow.exe"
| table _time, Computer, SubjectUserName, NewProcessName, CommandLine
```

Using [Zeek files.log](https://docs.zeek.org/en/master/reference/logs/files.html) to match the known SHA256 hash of `calc.exe` crossing the network under any name:

```spl
index=zeek sourcetype=zeek_files sha256="<sha256_of_calc_exe>"
| table ts, tx_hosts, rx_hosts, filename, sha256
```

These queries are trivial to evade since an attacker can `recompile`, `rename`, or `modify` a single byte, and the detection query will immediately stop being useful. That is the whole point: at L1, every IOC is only one mutation away from becoming worthless, which is why STP pushes defenders to invest in the higher levels instead.


# STP - Wrapping Up
---

Although the previous example on [T1021.003](https://attack.mitre.org/techniques/T1021/003/) was fairly dense, it clearly showed that the boundary between levels shifts depending on what the attacker must give up to avoid the observable. It also helped us understand, in detail, the process of categorizing indicators in both the host-based and network-based tables so we can identify invariants and fine-tune our detection rules as effectively as possible.

Here is what should be retained from this exercise for each level:

### `Core to (Sub-)Technique (L5)` 

An indicator belongs to this level when it is structurally unavoidable for the technique to exist. The test is simple: if the attacker removes this observable, **they abandon the technique itself**. In the last two sections, concrete examples of invariants included the DCE/RPC bind to a DCOM activation interface such as `IRemoteSCMActivator` and `IActivation` on the network side, and the call to `CoCreateInstanceEx` with a `COSERVERINFO` pointing to a remote host on the user-mode side. Likewise, any child process created by `svchost.exe -k DcomLaunch` on the target is <u>unavoidable</u> because this is the Windows service that implements the DCOM server, which means that this is how Windows operates.

### `Core to Some Implementation (L4)`

An indicator belongs to this level when it is unavoidable for one particular implementation, but not across every possible implementation of the technique. The attacker can avoid it by changing their approach without changing the technique itself. In the example we examined, specific ProgIDs such as `MMC20.Application` and `Excel.Application` are L4 because other abusable DCOM ProgIDs exist. The PowerShell `GetTypeFromProgID` pattern is also L4 because an attacker could implement the same activation in C++, for example.

### `Core to Pre-Existing Tool or Inside Boundary (L3)`

An indicator belongs to this level when it is tied to a native tool that is present by default in the Windows environment, or to a data source collected from inside the defensive boundary. The attacker does not control these tools and cannot remove them, but can work around them by substituting a custom binary. In what we covered, `powershell.exe` as the execution vehicle is L3 because it is native but replaceable with `cscript.exe` or an attacker-crafted binary.

### `Core to Adversary-Brought Tool or Outside Boundary (L2)`

An indicator belongs to this level when it is tied to a tool brought by the attacker or detected from outside the victim's boundary. The attacker directly controls these elements and can replace them easily. In the previous section, we concluded that this level is empty for both analyzed atomics because no external binary is introduced.

### `Ephemeral (L1)`

An indicator is ephemeral when it naturally changes from one execution to another without any deliberate effort from the attacker, or when it can be trivially modified without changing the nature of the attack. Here, for example, the SHA256 hash of `foxprow.exe` changes as soon as a single byte is modified. The destination IP address and port vary from one target to another. The exact PowerShell command line can be freely obfuscated. The RPC `call_id` is pseudo-random for each session.


# APT Investigation - T1218.010
---

Your SOC is monitoring the activity of an APT running espionage campaigns against multiple European government agencies. One analyst flagged anomalous outbound HTTP traffic originating from a Windows workstation in the Foreign Affairs department. This traffic is unusual because it is generated by a process named [regsvr32.exe](https://lolbas-project.github.io/lolbas/Binaries/Regsvr32/), which is <u>not</u> expected to initiate outbound connections under normal operating conditions. Further investigation showed that the process was launched from a Microsoft Word macro without any visible DLL argument. Instead, a URL pointing to an external web server was provided directly on the command line. The remote server returned an XML-formatted COM scriptlet (`.sct` file), which was parsed and executed in memory by `regsvr32.exe`. This resulted in the creation of a child process running an encoded PowerShell command. No file was written to disk during this execution stage.

This behavior matches a well-documented technique used by several nation-state groups, including [APT19](https://attack.mitre.org/groups/G0073/) and [APT32](https://attack.mitre.org/groups/G0050/). The technique is tracked under MITRE ATT&CK as [T1218.010 - System Binary Proxy Execution: Regsvr32](https://attack.mitre.org/techniques/T1218/010/) and is also known as [Squiblydoo](https://socprime.com/blog/squiblydoo-attack-analysis-detection-and-mitigation/).

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><a href="https://socprime.com/blog/squiblydoo-attack-analysis-detection-and-mitigation/">Squiblydoo</a> is actually a variant of this technique that abuses <code>regsvr32.exe</code> to specifically load <code>scrobj.dll</code> and execute a remote COM scriptlet. This enables code execution without dropping an executable to disk.</p>
    </div>
</div>
<br>

Your organization may be targeted by one of these threat groups, and as a Detection Engineer, you are responsible for building detection logic that covers the full detection surface of `T1218.010` at multiple levels. As a first step, you must classify all related indicators using the "Summiting the Pyramid" framework so you can better identify which variants and invariants to use in your detection logic, and which telemetry sources to rely on later.

[Atomic Red Team](https://github.com/redcanaryco/atomic-red-team/blob/master/atomics/T1218.010/T1218.010.md) describes the following operating modes for `T1218.010` through the Atomic Tests below:

```text
Atomic Test #1: Regsvr32 local COM scriptlet execution
Atomic Test #2: Regsvr32 remote COM scriptlet execution
Atomic Test #3: Regsvr32 local DLL execution
Atomic Test #4: Regsvr32 Registering Non DLL
Atomic Test #5: Regsvr32 Silent DLL Install Call DllRegisterServer
```

---

As discussed earlier in this module, the "Summiting the Pyramid" framework is split into two models: a host-based model and a network-based model. After researching the `T1218.010` technique, you collected a set of indicators and must now classify them across both models. Each question below corresponds to one of these indicators.

- For indicators in the host-based model:

    ![](images/module-558-178.png)

- For indicators in the network-based model:

    ![](images/module-558-177.png)


# Potentially Unwanted Software Investigation
---

A medium-severity alert was generated by the organization’s endpoint security platform after a user downloaded and executed an unsigned executable from an untrusted source. The file was initially tagged as a PUA (Potentially Unwanted Application) because it attempted to masquerade as legitimate software while exhibiting suspicious post-execution behavior.

After a few seconds of execution, multiple telemetry events were observed from the affected workstation, including:

- unusual child process creation
- outbound network communication to an external IP address
- suspicious memory allocation activity
- evidence of process injection into another running process

Analysts noted that the executable attempted to evade simple signature-based detections and may have deployed an additional DLL component during execution. Due to the combination of network activity, injection behavior, and suspicious process relationships, the incident has been escalated to the Detection Engineering and Threat Research team for deeper analysis.

The attack occurred between `14 July 2024` to `15 August 2024`. Using Splunk, build detection rules to answer the questions below. You can access Splunk web interface from the target (VM) on the address `http://172.16.118.12:8000/en-us/app/search` or directly from the PwnBox by going to the given IP address of the Linux VM.

Your task is to perform a technical investigation of the sample to determine how the malware operates, what techniques it uses, what indicators are present, and how we can reliably detect similar behavior in the future.

You have been provided with the suspicious executable sample and event logs to investigate this. Based on your investigation, please answer the questions asked in the end of this section.

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   You can also access the Splunk web interface from your PwnBox's browser outside of RDP at <code>http://10.XX.XX.XX:8000/en-US/app/search/</code> </p>
    </div>
</div>

<br>

<u>Within the target VM, we can locate the suspicious sample at the following path:</u>

- **detect_me.exe**: `C:\Evidence\detect_me.exe`

---


# Investigation of Suspicious DLL Activity
---

During the investigation of the previously identified suspicious executable (i.e., `detect_me.exe`), additional telemetry revealed that the binary downloaded and wrote a DLL named `Member.dll`.

After the DLL appeared on disk, the SOC observed abnormal registry modification activity involving Windows Management Console file associations. Additional endpoint telemetry indicated that a legitimate Windows administrative utility was later used to execute attacker-controlled code.

Initial analysis suggests the malware is attempting to establish execution through a LocalServer32-style hijack targeting Microsoft Management Console (MMC) behavior associated with administrative tools such as Event Viewer and Services.

The suspected attack chain is as follows:

- The initial executable runs on the host.
- The executable downloads or drops `Member.dll`.
- The DLL modifies a registry key associated with `.msc` file execution.
- A trusted Windows management utility is launched.
- The hijacked registry path causes a malicious executable to run and load an attacker-controlled DLL.
- The payload attempts credential access activity against LSASS.


The attack occurred between `24 July 2024` to `15 August 2024`. Using Splunk, build detection rules to answer the questions below. You can access Splunk web interface from the target (VM) on the address `http://172.16.118.12:8000/en-us/app/search` or directly from the PwnBox by going to the given IP address of the Linux VM.

Your task is to perform a technical investigation and determine whether the hijack succeeded, which process triggered the malicious DLL load, what registry changes occurred, and how this behavior could be detected reliably in enterprise telemetry.

You have been provided with the suspicious DLL sample and event logs to investigate this. Based on your investigation, please answer the questions asked in the end of this section.

---


<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   You can also access the Splunk web interface from your PwnBox's browser outside of RDP at <code>http://10.XX.XX.XX:8000/en-US/app/search/</code> </p>
    </div>
</div>

<br>

<u>Within the target VM, we can locate the suspicious sample at the following path:</u>

- **Member.dll**: `C:\Evidence\Member.dll`

---


# APC Injection & DPAPI Activity Investigation
---

During continued investigation of the suspicious activity associated with the previously identified DLL hijacking incident, analysts discovered an additional executable stored within the same directory as the malicious DLL components.

The executable was identified at: `C:\ProgramData\Uso.exe`.

Initial triage suggests that this binary is not the original infection vector, but rather a secondary-stage payload deployed after the initial compromise. Endpoint telemetry indicates that the executable performed suspicious memory operations against another process before interacting with encrypted user data on the host. Security monitoring identified anomalous memory allocation behavior, suspicious thread activity, and execution originating from a non-standard directory. This binary also contains an embedded secondary payload implemented using Shellcode Reflective DLL Injection (sRDI) techniques.

Your task is to perform the following:

- determining how the malware performs injection
- identifying the process relationships involved
- understanding the memory protections used during execution
- analyzing the surrounding telemetry for detection opportunities

The attack occurred between `14 July 2024` to `15 August 2024`. Using Splunk, build detection rules to answer the questions below. You can access Splunk web interface from the target (VM) on the address `http://172.16.118.12:8000/en-us/app/search` or directly from the PwnBox by going to the given IP address of the Linux VM.

You have been provided with the suspicious sample and event logs to investigate this. Based on your investigation, please answer the questions asked at the end of this section.

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   You can also access the Splunk web interface from your PwnBox's browser outside of RDP at <code>http://10.XX.XX.XX:8000/en-US/app/search/</code> </p>
    </div>
</div>

<br>

<u>Within the target VM, we can locate the suspicious sample at the following path:</u>

- **Uso.exe**: `C:\Evidence\Uso.exe`

---


# Embedded sRDI Payload Investigation
---

During the reverse engineering of the previously identified APC injection executable (`uso.exe`), analysts discovered that the binary contains an embedded secondary payload implemented using sRDI (Shellcode Reflective DLL Injection) techniques.

Initial analysis suggests that the malware extracts and executes an in-memory payload responsible for preparing a DLL hijacking attack targeting a trusted Windows binary associated with DISM functionality.

Your task is to determine the following:

- what files were created
- where the payloads were written
- which process performed the activity
- how defenders could detect similar sRDI-based tradecraft in enterprise environments

You have been provided with the suspicious sample and event logs (in Splunk) to investigate this. 

The attack occurred between `24 July 2024` to `15 August 2024`. Using Splunk, build detection rules to answer the questions below. You can access Splunk web interface from the target (VM) on the address `http://172.16.118.12:8000/en-us/app/search` or directly from the PwnBox by going to the given IP address of the Linux VM.

Based on your investigation, please answer the questions asked at the end of this section.

---


<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0"><strong>Note:</strong> You need to extract the embedded sRDI payload from <code>uso.exe</code>. Then, perform further investigation.
				   <br><br>
				<strong>Hint:</strong> Before running <code>uso.exe</code>, you can run a process which is related to file storage and its name can be found at the third place in the list of filters in Process Monitor.
				</p>
    </div>
</div>

---


<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   You can also access the Splunk web interface from your PwnBox's browser outside of RDP at <code>http://10.XX.XX.XX:8000/en-US/app/search/</code> </p>
    </div>
</div>


<br>

<u>Within the target VM, we can locate the suspicious sample at the following path:</u>

- **Uso.exe**: `C:\Evidence\Uso.exe`


# DPAPI Theft & Credential Access Investigation
---

During the analysis of the embedded sRDI payload extracted from the previous malware sample, investigators discovered that the shellcode was responsible for deploying an additional DLL as part of a larger credential access workflow.

Telemetry suggests the attacker was interested in extracting sensitive application secrets protected using the Windows Data Protection API (DPAPI).

The SOC believes the attack chain is as follows:

- The initial malware executes.
- The embedded sRDI payload is extracted.
- Files are staged on disk.
- A trusted executable loads a malicious DLL.
- The DLL interacts with DPAPI-protected secrets.
- The attacker attempts to obtain sensitive application key material.

First, you need to extract the embedded sRDI payload from `uso.exe`. Then, identify the dropped DLL file and perform further investigation. The DLL extracted from the previous shellcode stage appears to be responsible for credential access activity involving Windows DPAPI. 

You must determine the following:

- how the DLL is executed
- which secrets were targeted
- which processes were involved
- whether the attack was successful

You have been provided with the suspicious sample, ETW telemetry, and event logs in Splunk to investigate this. 

The attack occurred between `14 July 2024` to `15 August 2024`. Using Splunk, build detection rules to answer the questions below. You can access Splunk web interface from the target (VM) on the address `http://172.16.118.12:8000/en-us/app/search` or directly from the PwnBox by going to the given IP address of the Linux VM.

Based on your investigation, please answer the questions asked at the end of this section.

---


<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   You can also access the Splunk web interface from your PwnBox's browser outside of RDP at <code>http://10.XX.XX.XX:8000/en-US/app/search/</code> </p>
    </div>
</div>


<br>

<u>Within the target VM, we can locate the suspicious sample at the following path:</u>

- **Uso.exe**: `C:\Evidence\Uso.exe`

---


# Injection Technique Investigation
---

While continuing the investigation, the SOC identified another suspicious DLL (`uso.dll`) located alongside the previously discovered payloads, such as `uso.exe`, in Program Data.

The DLL appears to perform process injection into a legitimate Windows process before establishing the conditions necessary for a later credential theft operation.

You have been provided with the suspicious sample (renamed as `injection.dll` in evidence folder) and event logs to investigate this. 

The attack occurred between `14 July 2024` to `15 August 2024`. Using Splunk, build detection rules to answer the questions below. You can access Splunk web interface from the target (VM) on the address `http://172.16.118.12:8000/en-us/app/search` or directly from the PwnBox by going to the given IP address of the Linux VM.

Based on your investigation, please answer the questions asked at the end of this section.


---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   You can also access the Splunk web interface from your PwnBox's browser outside of RDP at <code>http://10.XX.XX.XX:8000/en-US/app/search/</code> </p>
    </div>
</div>


<br>

<u>Within the target VM, we can locate the suspicious sample at the following path:</u>

- **injection.dll**: `C:\Evidence\injection.dll`

---


# Investigate Credential Dumping Operation
---

Analysis of the injected payload reveals that the DLL delivered another embedded sRDI stage, responsible for a credential access operation.

The SOC believes this stage has the capability to perform:

- LSASS access
- MiniDump-style credential extraction
- potential credential theft

You must determine whether the operation succeeded and identify the processes involved. You can access event logs in Splunk related to  activities performed on `lsass.exe` to investigate this. 

The attack occurred between `14 July 2024` to `15 August 2024`. Using Splunk, build detection rules to answer the questions below. You can access Splunk web interface from the target (VM) on the address `http://172.16.118.12:8000/en-us/app/search` or directly from the PwnBox by going to the given IP address of the Linux VM.

Based on your investigation, please answer the questions asked at the end of this section.

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   You can also access the Splunk web interface from your PwnBox's browser outside of RDP at <code>http://10.XX.XX.XX:8000/en-US/app/search/</code> </p>
    </div>
</div>


<br>


# Privilege Escalation & COM Hijacking Investigation
---

As the investigation progresses, the SOC uncovers yet another suspicious executable that appears to be related to the previously analyzed malware cluster. Threat intelligence and behavioral telemetry indicate that this binary shares similarities with known attacks that abuse Windows services and COM registration mechanisms to obtain elevated privileges and establish stealthy execution paths.

The initial analysis suggests that the malware is not focused on credential theft or process injection directly. Instead, it appears to abuse Windows privilege boundaries to elevate from an administrative user context to the highly privileged TrustedInstaller security context.

Once elevated, the malware launches additional processes and attempts to establish persistence and execution through an `InProcServer32` COM hijack. Investigators believe the attacker is abusing trusted Windows components and service relationships to gain execution under highly trusted security principals while avoiding traditional detection logic focused on User-to-SYSTEM privilege escalation.

The SOC has escalated the investigation to the Detection Engineering team to determine:

- how the privilege escalation works
- which processes were involved
- what telemetry artifacts reveal the attack chain
- how defenders can build resilient detections for similar behavior

You have been provided with the suspicious sample, ETW process creation telemetry, and Sysmon event logs to investigate this. 

The attack occurred between `14 July 2024` to `15 August 2024`. Using Splunk, build detection rules to answer the questions below. You can access Splunk web interface from the target (VM) on the address `http://172.16.118.12:8000/en-us/app/search` or directly from the PwnBox by going to the given IP address of the Linux VM.

Based on your investigation, please answer the questions asked at the end of this section.


---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   You can also access the Splunk web interface from your PwnBox's browser outside of RDP at <code>http://10.XX.XX.XX:8000/en-US/app/search/</code> </p>
    </div>
</div>

<br>

<u>Within the target VM, we can locate the suspicious samples at the following path:</u>

- **com.exe**: `C:\Evidence\com.exe`
- **com-hijack-sample.exe**: `C:\Evidence\com-hijack-sample.exe`
- **inprocserver32-sample.dll**: `C:\Evidence\inprocserver32-sample.dll`

---


# Advanced Evasion Investigation - Syscalls, Indirect Syscalls & Stack Analysis
---

During a threat hunting exercise focused on modern malware evasion techniques, the SOC identified two suspicious executables located within a user's Downloads directory. The binaries were not detected through traditional signatures, but were flagged because their behavior resembled techniques commonly used by advanced malware, red teams, and offensive security frameworks.

Initial telemetry revealed unusual memory allocation activity and suspicious call stack patterns associated with sensitive Windows APIs. Further investigation suggests that the malware authors attempted to evade user-mode monitoring by bypassing standard Windows API execution paths and interacting with the operating system through syscall-based techniques.

Modern EDR (Endpoint Detection and Response) platforms have the capability to inspect:

- call stacks
- API execution chains
- memory allocation behavior
- thread activity

to determine whether a process is behaving legitimately. To evade these controls, attackers frequently use:

- direct syscalls
- indirect syscalls
- return address spoofing
- stack manipulation
- API unhooking

The SOC has escalated these binaries to the Detection Engineering team to determine how the binaries interact with Windows internals, what telemetry reveals the activity, and how defenders can build resilient detections against syscall-based tradecraft.

You have been provided with the suspicious sample, ETW-TI telemetry (specifically `KERNEL_THREATINT_TASK_ALLOCVM`), and Sysmon event logs to investigate this. 

The attack occurred between `14 July 2024` to `15 August 2024`. Using Splunk, build detection rules to answer the questions below. You can access Splunk web interface from the target (VM) on the address `http://172.16.118.12:8000/en-us/app/search` or directly from the PwnBox by going to the given IP address of the Linux VM.

Based on your investigation, please answer the questions asked at the end of this section.


---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   You can also access the Splunk web interface from your PwnBox's browser outside of RDP at <code>http://10.XX.XX.XX:8000/en-US/app/search/</code> </p>
    </div>
</div>

<br>

<u>Within the target VM, we can locate the suspicious samples at the following path:</u>

- **d747d59572ce40ac5e72ce2428fa3500.exe**: `C:\Evidence\d747d59572ce40ac5e72ce2428fa3500.exe`
- **3d8f5ea2924fdd35d54526d488df3fd9.exe**: `C:\Evidence\3d8f5ea2924fdd35d54526d488df3fd9.exe`
- **c5fcd0578eec0217097e8db0bdd5ba65.exe**: `C:\Evidence\c5fcd0578eec0217097e8db0bdd5ba65.exe`

---


