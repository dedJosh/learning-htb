<!-- htb-academy-module: 321 -->

# Introduction to WMI

WMI stands for `Windows Management Instrumentation`. It is Microsoft's core infrastructure for managing data and operations on Windows, providing a uniform way for scripts, apps, and system components to access information about hardware, software, and configuration, often used for automation and monitoring. WMI provides a uniform interface for any `local` or `remote` applications or scripts that obtain management data from a computer system, a network, or an enterprise. The uniform interface is designed such that WMI client applications and scripts do not have to call a wide variety of operating system application programming interfaces (APIs).

The diagram below shows the architecture of WMI.

![WMI architecture showing how management applications access system data through WMI APIs, core services, repository, and providers](images/module-321-003.png)
Image source: [Microsoft - WMI Architecture](https://learn.microsoft.com/en-us/windows/win32/wmisdk/wmi-architecture)

## Main WMI components

Let's understand the main WMI components shown in this diagram. 

### WMI Providers and Managed Objects

A `WMI provider` is a COM object that monitors one or more managed objects for WMI, where a `Managed Object` is a logical or physical enterprise component, such as a hard disk drive, network adapter, database system, operating system, process, or service. WMI providers consist of a DLL file and a [Managed Object Format (MOF)](https://learn.microsoft.com/en-us/windows/win32/wmisdk/managed-object-format--mof-) file. `MOF` is the language used to describe Common Information Model (CIM) classes, WMI namespaces, providers etc.. It defines the classes for which the provider returns data and performs operations. 

WMI MOF (with extension .mof) and DLL files are located in `%WINDIR%\System32\Wbem` directory.

![Command prompt window showing the contents of the C:\Windows\System32\wbem directory, including folders and files such as .mof, .dll, and .exe, with details like date, time, and file size.](images/module-321-002.png)

Here's an example of `Win32_ScheduledJob` MOF definition from `C:\Windows\System32\wbem\cimwmi32.mof`.

![Text editor window displaying part of the cimwin32.mof file, showing the definition of the Win32_ScheduledJob class with its properties, types, and mapping strings related to Windows scheduled jobs.](images/module-321-001.png)

We can write custom MOF files as well. 

### WMI infrastructure 

WMI infrastructure is a Microsoft Windows operating system component known as the **WMI service** (`winmgmt`), which consists of the `WMI Core` and the `WMI repository`. The WMI service (`winmgmt`) is the operating system component that acts as the mediator between management applications and WMI data providers, and is implemented as a service process within a shared service host process (`svchost.exe -k netsvcs -p`). 

The PowerShell snippet below shows the service details.

```powershell
PS C:\> Get-Service winmgmt

Status   Name               DisplayName
------   ----               -----------
Running  winmgmt            Windows Management Instrumentation

```

The `WMI repository` is organized by `WMI namespaces`, where WMI service creates some namespaces such as `root\default`, `root\cimv2`, and `root\subscription` at system startup and pre-installs a default set of class definitions, including the Win32 Classes, the WMI System Classes, and others. `Only static data about objects is stored in the repository`, such as the classes defined by providers. WMI obtains most data dynamically from the provider when a client requests it.

[WMI Explorer](https://github.com/vinaypamnani/wmie2) can be used to view the WMI repository and WMI objects. The screenshot below shows an example of WMI Explorer interface showing the WMI classes.

![WMI Explorer window showing a query for Win32_Process on computer DC01, listing process names like lsass.exe, winlogon.exe, and their command lines in a results table.](images/module-321-004.png)

Also using Powershell, we can list all namespaces inside the root namespace by using [Get-WmiObject](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-wmiobject?view=powershell-5.1) command.

```powershell
PS C:\> Get-WmiObject -Namespace "root" -Class "__Namespace"


__GENUS          : 2
__CLASS          : __NAMESPACE
__SUPERCLASS     : __SystemClass
__DYNASTY        : __SystemClass
__RELPATH        : __NAMESPACE.Name="subscription"
__PROPERTY_COUNT : 1
__DERIVATION     : {__SystemClass}
__SERVER         : DC01
__NAMESPACE      : ROOT
__PATH           : \\DC01\ROOT:__NAMESPACE.Name="subscription"
Name             : subscription
PSComputerName   : DC01

__GENUS          : 2
__CLASS          : __NAMESPACE
__SUPERCLASS     : __SystemClass
__DYNASTY        : __SystemClass
__RELPATH        : __NAMESPACE.Name="DEFAULT"
__PROPERTY_COUNT : 1
__DERIVATION     : {__SystemClass}
__SERVER         : DC01
__NAMESPACE      : ROOT
__PATH           : \\DC01\ROOT:__NAMESPACE.Name="DEFAULT"
Name             : DEFAULT
PSComputerName   : DC01

<SNIP>

PS C:\> Get-WmiObject -Namespace "root" -Class "__Namespace" | select name

name
----
subscription
DEFAULT
MicrosoftDfs
CIMV2
msdtc
Cli
MicrosoftActiveDirectory
SECURITY
RSOP
MicrosoftDNS
PEH
StandardCimv2
WMI
AccessLogging
directory
Policy
InventoryLogging
Interop
Hardware
ServiceModel
Microsoft
Appv

```

### WMI consumers (Management Application)

A `WMI consumer` is a management application or script that interacts with the WMI infrastructure. A management application can query, enumerate data, run provider methods, or subscribe to events by calling either the COM API for WMI or the Scripting API for WMI.

Some of the examples of the consumers are `wmic.exe`, `PowerShell.exe`, custom administrative scripts, management and monitoring tools etc.

The following PowerShell example demonstrates how a WMI consumer (PowerShell) can query the `Win32_Service` class to retrieve service details, including the service state and the service binary (executable) path backing the service.

```powershell
PS C:\> Get-WmiObject Win32_Service | Where-Object { $_.Name -eq "winmgmt" } | Select Name, State, PathName

Name    State   PathName
----    -----   --------
Winmgmt Running C:\Windows\system32\svchost.exe -k netsvcs -p
```

---

## Component Object Model (COM)

Before diving into WMI execution analysis, let's make a quick detour into Microsoft `Component Object Model` ([COM](https://learn.microsoft.com/en-us/windows/win32/com/com-technical-overview)) and how it works.

COM allows the creation of reusable software libraries that interact at runtime without requiring compilation into applications. `A COM object exposes its features through an interface, which is a collection of member functions`. A COM class `implements a number of COM interfaces`, and the implementation consists of binaries that run when a caller interacts with an instance of the COM class. On a Windows platform, classes exist either in a dynamic-linked library (DLL) or in another application (EXE).

On its host system, COM maintains a registration database of all the CLSIDs for the COM objects installed on the system. The registration database is a mapping between each CLSID and the location of the DLL or EXE that houses the corresponding class. COM queries this database whenever a caller wants to create an instance of a COM class. The caller needs to know only the CLSID to request a new instance of the class.

The `CoCreateInstance` function creates one instance of the specified CLSID and returns an interface pointer of the type requested by the client. The Service Control Manager (SCM) handles the client request for an instance of a COM object. The following list shows the sequence of events:

A client requests an interface pointer to a COM object from the COM Library by calling a function such as `CoCreateInstance` with the CLSID of the COM object:

- The COM Library queries the SCM to find the server that corresponds with the requested CLSID.
- The SCM locates the server and requests the creation of the COM object from the class factory that is provided by the server.
- If successful, the COM Library returns an interface pointer to the client.

After the COM system connects a server object to a client, the client and object communicate directly.

This diagram below illustrates that the WMI operations are executed using the Component Object Model (COM). A WMI consumer first initializes COM and requests WMI interfaces (such as `IWbemLocator`) using `CoCreateInstance`. The COM runtime consults the Service Control Manager (SCM) to locate and activate the appropriate WMI server components. The WMI service (winmgmt, hosted in svchost.exe) manages namespaces, security, and provider activation, spawning one or more WmiPrvSE.exe processes to host WMI providers.

![Flowchart showing the WMI request path: WMI Consumer → COM Runtime (CoCreateInstance) → Service Control Manager (SCM) → winmgmt (WMI Service) → WmiPrvSE.exe (WMI Provider Host) → WMI Provider (DLL / EXE).](images/module-321-005.png)

Some of the most important COM interfaces used by WMI include:


|COM Interface	|Purpose|
|-|-|
|IWbemLocator|	Connects to a WMI namespace|
|IWbemServices|	Executes queries, methods, and instance operations|
|IWbemClassObject|	Represents WMI classes and instances|
|IWbemObjectSink|	Receives asynchronous results|
|IMofCompiler|	Compiles MOF files into the WMI repository|

These interfaces are implemented in core WMI DLLs such as:

- `wbemcomn.dll`
- `fastprox.dll`
- `wbemcore.dll`
- `wmiutils.dll`

When you register a COM server with the host system, you can specify different ways for the server to be activated. The following list shows the three ways that the SCM can activate a COM server:

- `In-process`: The SCM returns the file path of the DLL that contains the object server implementation. The COM Library loads the DLL and queries it for its class factory interface pointer.
- `Local`: The SCM starts the local executable, which registers a class factory on startup, and its interface pointer is available to the system and clients.
- `Remote`: The local SCM acquires a class factory interface pointer from the SCM that is running on a remote computer.

COM enables remote and distributed computation. Interface remoting enables a member function to return an interface pointer to a COM object that is in a different process or on a different host computer:

- To communicate with a COM object, a client always calls an in-process implementation. If the COM object is in-process, the call is direct. If the COM object is out-of-process or remote, COM provides a proxy implementation that forwards the call to the object by using the Remote Procedure Call (RPC) protocol.
- A COM object always receives calls from a client through an in-process implementation. If the caller is in-process, the call is direct. If the caller is out-of-process or remote, COM provides a stub implementation that receives the remote procedure call from the proxy in the client process.
- Marshaling is the procedure for packaging the call stack for transmission from proxy to stub. Unmarshaling is the unpackaging that occurs at the receiving end. Return values are marshaled and unmarshaled from the stub to the proxy.
- Each different data type has rules for marshaling. Interface pointers also have a marshaling protocol, which is encapsulated in the CoMarshalInterface function. In most cases, standard interface marshaling, which is provided by the system, is sufficient, but a COM object may optionally implement custom interface marshaling to control the creation of remote object proxies to itself. For more information, see Inter-Object Communication.

---

## Use of WMI in Real world attacks 

In MITRE ATT&CK, WMI is documented under Execution, Privilege Escalation, and Persistence. 

Real-world incidents and malware campaigns demonstrate how WMI has been leveraged in offensive operations. During the 2016 Ukraine Electric Power Attack, WMI was used within scripts to perform remote execution and system surveys, enabling attackers to manage compromised hosts at scale. Commodity malware such as Action RAT and Agent Tesla have abused WMI queries to collect system intelligence, including installed security products, aiding in situational awareness and evasion. Ransomware families like Akira have leveraged COM objects accessed through WMI during execution to reduce detection and blend into normal system activity.

Some of the procedure examples mentioned by MITRE are as follows:

![Table listing threat IDs, names, and descriptions of cyber attacks and malware using WMI for actions like remote execution, persistence, information gathering, and evasion. Examples include Action RAT, Agent Tesla, APT29, and APT41.](images/module-321-006.png)

APT groups have also relied heavily on WMI as part of their tradecraft. Groups such as APT29, APT32, APT41, and APT42 have used WMI for credential theft, remote tool deployment, command execution, persistence mechanisms, and security product discovery. These cases underline that WMI is not merely a convenience for attackers but a mature and reliable mechanism embedded into sophisticated attack chains. 

As a result, understanding WMI abuse patterns and monitoring its usage is important for defenders,  so that we can detect stealthy lateral movement, living-off-the-land execution, and long-term persistence in Windows environments.


# WMI Execution

[MITRE](https://attack.mitre.org/techniques/T1047/) mentions that `adversary can utilize WMI to collect system information, create new processes, and run malicious PowerShell scripts on a compromised machine`. Let's try to run WMI commands to see how we can extract such information. 

The command below extracts information about the processes running on the system.

```powershell
PS C:\> Get-WmiObject Win32_Process | Select Name, ProcessId, ParentProcessId, ExecutablePath

Name                                      ProcessId ParentProcessId ExecutablePath
----                                      --------- --------------- --------------
System Idle Process                               0               0
System                                            4               0
Registry                                        100               4
smss.exe                                        296               4
csrss.exe                                       420             412
wininit.exe                                     516             412
csrss.exe                                       524             508
winlogon.exe                                    608             508 C:\Windows\system32\winlogon.exe
services.exe                                    648             516
lsass.exe                                       660             516 C:\Windows\system32\lsass.exe
svchost.exe                                     864             648 C:\Windows\system32\svchost.exe
svchost.exe                                     908             648 C:\Windows\system32\svchost.exe
svchost.exe                                     964             648 C:\Windows\system32\svchost.exe
dwm.exe                                         344             608 C:\Windows\system32\dwm.exe
svchost.exe                                     372             648 C:\Windows\System32\svchost.exe
svchost.exe                                     328             648 C:\Windows\system32\svchost.exe
svchost.exe                                    2936             648 C:\Windows\system32\svchost.exe
svchost.exe                                    2972             648 C:\Windows\System32\svchost.exe
Microsoft.ActiveDirectory.WebServices.exe      2980             648 C:\Windows\ADWS\Microsoft.ActiveDirectory.WebSer...
dns.exe                                        3000             648 C:\Windows\system32\dns.exe
dfsrs.exe                                      3008             648 C:\Windows\system32\DFSRs.exe
ismserv.exe                                    3056             648 C:\Windows\System32\ismserv.exe

<SNIP>

```

Adversaries can also filter the results of the query as well to see if some specific processes are running or not. 

```powershell
PS C:\> Get-WmiObject Win32_Process | Where-Object {$_.Name -match "MsMpEng|csagent|cb|savservice"} | Select Name, ProcessId

Name        ProcessId
----        ---------
MsMpEng.exe     58184

```

WMI can also be used to query registry (no registry API). This is categorized as registry reconnaissance via WMI. 

```powershell
PS C:\> Invoke-WmiMethod -Namespace root\default -Class StdRegProv -Name EnumKey -ArgumentList 2147483650, "Software\Microsoft\Windows\CurrentVersion\Uninstall\" | select -ExpandProperty sNames

7-Zip
AddressBook
Connection Manager
DirectDrawEx
DXM_Runtime
Fontcore
IDA Freeware 8.3
IE40
IE4Data
IE5BAKEX
IEData
MobileOptionPack
MPlayer2
Process_Hacker2_is1
SchedulingAgent
Sublime Text_is1
WIC
```

Here, `2147483650` refers to `HKEY_LOCAL_MACHINE`. The value for `HKEY_CURRENT_USER` is 2147483649. This is defined in the StdRegProv class [here](https://learn.microsoft.com/en-us/previous-versions/windows/desktop/regprov/setqwordvalue-method-in-class-stdregprov#parameters).

It can also extract values of specific keys as well such as `InstallLocation` of an installed application. 

```powershell
PS C:\> Invoke-WmiMethod -Namespace root\default -Class StdRegProv -Name GetStringValue -ArgumentList 2147483650, "Software\Microsoft\Windows\CurrentVersion\Uninstall\IDA Freeware 8.3", "InstallLocation"  | select -ExpandProperty sValue

C:\Program Files\IDA Freeware 8.3
```


## Process Execution

Let’s look into the following C++ example (WMI consumer) which utilizes `Win32_Process` WMI class to execute notepad.exe.


First, `CoInitializeEx` and `CoInitializeSecurity` calls were made to initialize the COM library and set general COM security levels.

```cpp
    hres =  CoInitializeEx(0, COINIT_MULTITHREADED); 
    if (FAILED(hres))
    {
        cout << "Failed to initialize COM library. Error code = 0x" 
             << hex << hres << endl;
        return 1;                  // Program has failed.
    }
    hres =  CoInitializeSecurity(
        NULL, 
        -1,                          // COM negotiates service
        NULL,                        // Authentication services
        NULL,                        // Reserved
        RPC_C_AUTHN_LEVEL_DEFAULT,   // Default authentication 
        RPC_C_IMP_LEVEL_IMPERSONATE, // Default Impersonation
        NULL,                        // Authentication info
        EOAC_NONE,                   // Additional capabilities 
        NULL                         // Reserved
        );


    if (FAILED(hres))
    {
        cout << "Failed to initialize security. Error code = 0x" 
             << hex << hres << endl;
        CoUninitialize();
        return 1;                      // Program has failed.
    }
```

Then the `CoCreateInstance` call is used to create an instance of `WbemLocator` COM Class object with interface IWbemLocator.

```cpp
    hres = CoCreateInstance(
        CLSID_WbemLocator,
        0, 
        CLSCTX_INPROC_SERVER, 
        IID_IWbemLocator, (LPVOID *) &pLoc);
 
    if (FAILED(hres))
    {
        cout << "Failed to create IWbemLocator object. "
             << "Err code = 0x"
             << hex << hres << endl;
        CoUninitialize();
        return 1;                 // Program has failed.
    }
```

Internally, `CoCreateInstance` looks up `CLSID_WbemLocator` in the registry, reads the location of the COM server DLL from `InprocServer32` registry key, and loads the COM server DLLinto memory. This is an in-process COM server, which we can identify by `InprocServer32` registry key. `CLSID_WbemLocator` value corresponds to `{4590f811-1d3a-11d0-891f-00aa004b2e24}`, and we can locate the associated COM server DLL in the registry.

![Registry Editor showing InprocServer32 key for a CLSID, with the data value set to “%systemroot%\system32\wbem\wbemprox.dll” highlighted.](images/module-321-007.png)

Then, WbemLocator’s method `ConnectServer` is used to connect to the local `ROOT\\CIMV2` namespace and obtain a pointer to `IWbemServices` (WMI Service interface).

```cpp
    IWbemServices *pSvc = NULL;
 
    // Connect to the local root\cimv2 namespace
    // and obtain pointer pSvc to make IWbemServices calls.
    hres = pLoc->ConnectServer(
        _bstr_t(L"ROOT\\CIMV2"), 
        NULL,
        NULL, 
        0, 
        NULL, 
        0, 
        0, 
        &pSvc
    );

    if (FAILED(hres))
    {
        cout << "Could not connect. Error code = 0x" 
             << hex << hres << endl;
        pLoc->Release();
        CoUninitialize();
        return 1;                // Program has failed.
    }
```

Internally, `ConnectServer` method determines logon type, extracts machine name and token information, and initializes `WbemLevel1Login` interface using Interface ID `{F309AD18-D86A-11d0-A075-00C04FB68820}`. The `IWbemLevel1Login::NTLMLogin` [method](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-wmi/40d194a2-c28a-485b-97f6-11a7c08f147e) is used to connect to the management services interface in a particular namespace.

```cpp
 HRESULT NTLMLogin(
   [in, unique, string] LPWSTR wszNetworkResource,
   [in, unique, string] LPWSTR wszPreferredLocale,
   [in] long lFlags,
   [in] IWbemContext* pCtx,
   [out] IWbemServices** ppNamespace
 );
```


To communicate with the `WbemLevel1Login` Interface, COM provides a proxy implementation that forwards calls to the object by using `RPC\ALPC`. Proxy DLL is stored as `ProxyStubClsid32` registry key under `WbemLevel1Login` interface ID as `{7C857801-7381-11CF-884D-00AA004B2E24}`.

![Registry Editor showing ProxyStubClsid32 key for an interface, with the data value {7C857801-7381-11CF-884D-00AA004B2E24} highlighted.](images/module-321-012.png)


Using the proxy DLL CLSID value we can locate the actual DLL location in the registry.

![Registry Editor showing InProcServer32 key for CLSID {7C857801-7381-11CF-884D-00AA004B2E24}, with data value %systemroot%\system32\wbem\wbemsvc.dll highlighted.](images/module-321-011.png)

The main IWbemServices COM interface (`{9556DC99-828C-11CF-A37E-00AA003240C7}`) also uses proxy DLL to forward calls to the WMI service using `RPC\ALPC`.

![Registry Editor showing ProxyStubClsid32 key for interface {9556DC99-82BC-11CF-A37E-00AA003240C7}, with data value {D68AF00A-29CB-43FA-8504-CE99A996D9EA} highlighted.](images/module-321-010.png)

![Registry Editor showing InprocServer32 key for CLSID {D68AF00A-29CB-43FA-8504-CE99A996D9EA}, with data value %systemroot%\system32\wbem\fastprox.dll highlighted.](images/module-321-009.png)

Once a pointer to IWbemServices interface was obtained, it can be used to call different IWbemServices methods.

![List of IWbemServices interface methods, including CancelAsyncCall, CreateClassEnum, CreateInstanceEnum, DeleteClass, DeleteInstance, ExecMethod, ExecQuery, and GetObject, with both synchronous and asynchronous options.](images/module-321-008.png)

A new process can be created using `Win32_Process` WMI class method Create. The `Win32_Process` WMI class represents a process on an operating system ([https://learn.microsoft.com/en-us/windows/win32/cimwin32prov/win32-process](https://learn.microsoft.com/en-us/windows/win32/cimwin32prov/win32-process)). 

`Win32_Process`, like many other Win32 WMI classes, is implemented in `CIMWin32.dll` and is defined in `CIMWin32.mof`.

```cpp
    // set up to call the Win32_Process::Create method
    BSTR MethodName = SysAllocString(L"Create");
    BSTR ClassName = SysAllocString(L"Win32_Process");

    IWbemClassObject* pClass = NULL;
    hres = pSvc->GetObject(ClassName, 0, NULL, &pClass, NULL);

    IWbemClassObject* pInParamsDefinition = NULL;
    hres = pClass->GetMethod(MethodName, 0, 
        &pInParamsDefinition, NULL);

    IWbemClassObject* pClassInstance = NULL;
    hres = pInParamsDefinition->SpawnInstance(0, &pClassInstance);
```

`IWbemServices::GetObject` method is used to retrieve the `Win32_Process` WMI Class object and `IWbemClassObject::GetMethod` is used to retrieve Win32_Process’s Create `in parameters`. Then `IWbemClassObject::SpawnInstance` method is used to create a new instance of `in parameters` class.


Next, the variable varCommand is created to store values for `in parameters` and `IWbemClassObject::Put` method is used to set CommandLine property for Create method.

```cpp
    // Create the values for the in parameters
    VARIANT varCommand;
    varCommand.vt = VT_BSTR;
    varCommand.bstrVal = _bstr_t(L"notepad.exe");

    // Store the value for the in parameters
    hres = pClassInstance->Put(L"CommandLine", 0,
        &varCommand, 0);
    wprintf(L"The command is: %s\n", V_BSTR(&varCommand));
```


Finally, `IWbemServices::ExecMethod` is used to execute Win32_Process’s Create method.

```cpp
    // Execute Method
    IWbemClassObject* pOutParams = NULL;
    hres = pSvc->ExecMethod(ClassName, MethodName, 0,
    NULL, pClassInstance, &pOutParams, NULL);
```

Because WMI uses the WmiPrvSE.exe process to host COM providers DLL, WmiPrvSE will be the actual process that makes `CreateProcessAsUserW` WINAPI call to spawn notepad.exe process.

![Process tree showing wmiprvse.exe spawning notepad.exe, with a red arrow and text highlighting this relationship.](images/module-321-013.png)

## Practical Task

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **WMI Sample**: `C:\Users\Administrator\Desktop\Execution\wmi_create_notepad.exe`
- **Process Hacker**: `C:\Program Files\Process Hacker 2\ProcessHacker.exe`


---


- `Task 1`: Try to run the sample `wmi_create_notepad.exe` which creates a new process `notepad.exe`. Observe the whole parent-child process chain that created notepad.exe. Check the username, token and various parameters in Process Hacker.
- `Task 2`: Run `Get-WmiObject` to extract the command-line parameters of the running processes.


# WMI Execution Detection

Based on WMI execution analysis we can develop multiple detection rules targeting different attack stages and areas.

## WMIC Process Call Create Detection

For a wmic related execution command (such as follows), we can develop a detection query.

### Attack Command

```shell
C:\> wmic.exe process call create "notepad.exe"
```

This search below aims to detect instances where the `wmic.exe` utility was used to call Process class method Create to execute an application.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1 process_name=wmic.exe AND process="*process*" AND process="*call*" AND process="*create*"
| table _time, host, user, process
```

![Search results showing a query for wmic.exe process creation events, with a table listing time, host (DC01), user (Administrator), and process command: wmic.exe process call create "notepad.exe".](images/module-321-015.png)

--- 

## Suspicious WMI Execution

Very often, WMI is used for recon activity to collect information about a running system, so it may be useful to monitor suspicious wmic aliases and WMI Classes usage.

- `WMI Aliases` are predefined names that reference certain WMI classes or data objects in the system. They are often used in WMIC queries, which are a command-line interface for interacting with WMI.
- `WMI Classes` are specific classes in the WMI schema that correspond to different parts of the operating system and hardware. WMI classes allow users to access system information, and they are part of the internal management of a Windows system.

Below table shows few WMI aliases and WMI classes used to query system information, like hardware specs, memory, network details, and antivirus status.

| Wmic aliases                                          | WMI Classes                                                                 |
| ----------------------------------------------------- | -------------------------------------------------------------------------- |
| diskdrive<br>memphysical<br>memlogical<br>memcache<br>pagefile<br>nic<br>netprotocol<br>bios<br>csproduct<br>ntdomain<br>AntiVirusProduct | Win32_ComputerSystem<br>Win32_OperatingSystem<br>Win32_ComputerSystemProduct<br>Win32_BIOS<br>Win32_MotherboardDevice<br>Win32_PnPEntity<br>Win32_DiskDrive<br>Win32_CacheMemory<br>Win32_PageFileUsage<br>Win32_NTDomain<br>Win32_NetworkAdapter<br>Win32_PhysicalMemoryArray<br>Win32_Process<br>Win32_Service |

As an example, the following WMIC query retrieves information about the computer system, specifically from the `Win32_ComputerSystem` WMI class, and displays it in a name=value format.

![Command prompt output of "wmic path Win32_ComputerSystem get /value" showing system info for DC01, including manufacturer VMware, model VMware7,1, domain corp.local, and various boot, security, and configuration settings.](images/module-321-014.png)

When we run the above query, we get output similar to the above (depending on the system's configuration). Such WMIC queries could be run by an attacker to learn about system configuration, services, processes, and security products (like antivirus software), which could then be used for further exploitation. Monitoring the usage of WMIC can help detect such activity.

If you were an attacker, you might use WMIC to:

- Query the `Win32_OperatingSystem` class to get system version information.
- Check the `AntiVirusProduct` class to see which antivirus is running and decide to execute malware accordingly.
- Query `Win32_Process` to get a list of running processes and look for security software or services that could block further activity.



### Attack Command

```shell
C:\> wmic /Namespace:\\root\SecurityCenter2 Path AntiVirusProduct Get displayName /Format:List
```

The following search detects `wmic.exe` utility process execution with suspicious aliases and WMI classes including the above one.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1 process_name=wmic.exe AND process IN (*AntiVirusProduct*,*diskdrive*,*memphysical*,*memcache*,*pagefile*,*nic*,*bios*,*csproduct*,*ntdomain*,*Win32_ComputerSystem*,*Win32_OperatingSystem*,*Win32_ComputerSystemProduct*,*Win32_BIOS*,*Win32_MotherboardDevice*,*Win32_PnPEntity*,*Win32_DiskDrive*,*Win32_CacheMemory*,*Win32_PageFileUsage*,*Win32_NTDomain*,*Win32_NetworkAdapter*,*Win32_PhysicalMemoryArray*)
| table _time, host, user, process, process_id, parent_process_name, parent_process_id
```

--- 

## Powershell WMI/CIM Process Call Create Detection

This search aims to analyze PowerShell Operational logs to extract invoked commands to match them against PowerShell cmdlets and constructors used to invoke WMI/CIM method or create COM objects.

```spl
index=main source="WinEventLog:Microsoft-Windows-PowerShell/Operational" "EventCode=4104"
| eval Command = replace(mvindex(split(mvindex(split(Message,"Creating Scriptblock text (1 of 1):"),1),"ScriptBlock ID: "),0),"\r\n","")
| search Command IN ("*Invoke-WmiMethod*","*Invoke-CimMethod*","*[System.Activator]::CreateInstance*","*New-Object*-ComObject*")
| table _time, ComputerName, Sid, Command
```

![PowerShell event log search results showing commands using Invoke-CimMethod, Invoke-WmiMethod, and CreateInstance on computer DC01, with details like time, SID, and executed command lines.](images/module-321-016.png)


### Attack Command

```powershell
PS C:\> Invoke-WmiMethod -Path Win32_Process -Name Create -ArgumentList C:\Windows\system32\notepad.exe
```

---


## Process loading WMI COM DLLs

To be able to connect to and interact with the WMI Service, process creates instances of related COM objects such as `WbemLocator` and `IWbemServices` by loading corresponding in-process COM DLL. With monitoring those DLLs being loaded we should be able to track processes trying to interact with WMI Service.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=7 ImageLoaded IN ("*\\fastprox.dll","*\\wbemsvc.dll","*\\wbemprox.dll")
| table _time, host, user, Image, ImageLoaded
```

![Search results showing WMIC.exe loading fastprox.dll, wbemsvc.dll, and wbemprox.dll on host DC01 by user Administrator, with timestamps.](images/module-321-017.png)


### Attack Command

```shell
C:\> wmic.exe process call create "notepad.exe"
```

---


## WmiPrvSe Child Process Creation Detection

Because WMI uses the `WmiPrvSE.exe` process to host COM providers DLLs, we can monitor WmiPrvSe child process creation events to detect malicious execution by WMI.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1 parent_process_name=WmiPrvSe.exe
| table _time, host, user, process, process_id, parent_process_name, parent_process_id
```

![Search results table showing processes like cmd.exe, notepad.exe, and calc.exe run by Administrator on host DC01, all spawned by WmiPrvSE.exe, with timestamps and process IDs.](images/module-321-018.png)

### Attack Command

```shell
C:\> wmic.exe process call create "notepad.exe"
```

---

## Windows Log Events

### SACL Audit on WMI root/namespace

It is possible to configure Audit Policy on WMI Control to log EventID 4662 (An operation was performed on an object) whenever a WMI operation is performed. To configure SACL use wmimgmt.msc and select `Properties -> Security Tab -> Security -> Advanced -> Auditing` to add audit entry.

![WMI Control security settings window showing auditing for CIMV2 namespace, with owner set to Administrators and an audit entry for Everyone with special access.](images/module-321-029.png)

With EventID 4662 we can log `ConnectServer`, `GetObject` and `ExecMethod` WMI operations.

![Windows security event 4662 showing Administrator accessed WMI namespace root\cimv2 with Local Read (ConnectServer) permission on DC01.corp.local. GPT-4.1](images/module-321-028.png)

![Windows security event 4662: Administrator performed Local Read (GetObject) on root\cimv2:Win32_Process in WMI on DC01.corp.local.](images/module-321-027.png)

![Windows security event 4662: Administrator performed Local Execute (ExecMethod) on root\cimv2:Win32_Process::Create in WMI on DC01.corp.local.](images/module-321-026.png)

### ETW Windows WMI-Activity Trace Logs

Windows WMI-Activity Trace events can also be very useful when it comes to WMI activity detection, as they record valuable process information. To be logged, WMI-Activity Trace events require prior enabling either using registry `HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows\CurrentVersion\WINEVT\Channels\Microsoft-Windows-WMI-Activity/Trace` or `wevtutil.exe`.

![Event Viewer showing a WMI-Activity event where NT AUTHORITY\SYSTEM on DC01 started IWbemServices::CreateInstanceEnum for root\cimv2:Win32_PageFileUsage.](images/module-321-025.png)

`WMI-Activity Trace Event 11` - logs the start of the event sequence for a specific operation, contains information about ClientMachine and ClientProcess which initiated operation.

![WMI-Activity event showing user Kevin on DESKTOP-ALFBT6F ran ExecMethod to create a Win32_Process in namespace ROOT\CIMV2.](images/module-321-024.png)

`WMI-Activity Trace Event 12` -  logs operation’s provider information and contains information about provider name and path.

![WMI-Activity event: CIMWin32 provider executed Win32_Process::Create using cimwin32.dll on host ID 2872.](images/module-321-023.png)

`WMI-Activity Trace Event 22` - logs operation method execution details as well as related process information.

![WMI-Activity event: User Kevin on DESKTOP-ALFBT6F ran Win32_Process Create method in namespace ROOT\CIMV2.](images/module-321-022.png)

`WMI-Activity Trace Event 23` - logs the process creation information.

![WMI-Activity event: User Kevin on DESKTOP-ALFBT6F started notepad.exe via WMI, process ID 1180.](images/module-321-021.png)

Unfortunately, WMI-Activity Trace logs are debug logs which are stored in binary ETL file format, which is not as easy to digest as `evtx`.

![File explorer showing the Logs folder with Microsoft-Windows-WMI-Activity%4Trace.etl ETL file highlighted, size 40 KB, among various Windows event log files.](images/module-321-020.png)

To be processed, they require either a custom ETW collector or converting ETL file to more readable format as CSV/XML, for example using `tracerpt`.

![Command prompt showing tracertpt converting Microsoft-Windows-WMI-Activity%4Trace.etl to logfile.xml in XML format, with completion message.](images/module-321-019.png)


# WMI Lateral Movement

WMI can be used to manage and access WMI data on remote computers using Windows Management Instrumentation (WMI) Remote Protocol, which operates over `RPC` (Remote Procedure Call) and `DCOM` (Distributed Component Object Model).

To understand this, we used the following [WMIC](https://learn.microsoft.com/en-us/windows/win32/wmisdk/wmic) command to create a process on a remote host using WMI, generated network traffic (i.e. packet capture), and analyzed related network artifacts.

```shell
C:\> wmic.exe /node:"192.168.127.132" process call create "notepad.exe"
```

![Command prompt showing wmic.exe remotely created notepad.exe on 192.168.127.132; execution successful, ProcessId 5560, ReturnValue 0.](images/module-321-035.png)

## Analysis of Network Artifacts

At first, we can see DCOM activation with `IOXIDResolver` and `ISystemActivator` RPC calls. Then, ISystemActivator’s `RemoteCreateInstace` request is made to activate `IWbemLevel1Login` WMI interface on the server using CLSID `{8BC3F05E-D86B-11D0-A075-00C04FB68820}`.

![Wireshark capture showing DCE/RPC RemoteCreateInstance traffic between 192.168.127.185 and 192.168.127.132, with InstantiatedObjectClsId 8bc3f05e-d86b-11d0-a075-00c04fb68820 highlighted.](images/module-321-034.png)

The `IRemUnknown2` interface is used to query the COM object for the `IWbemLoginClientID` and `IWbemLoginClientIDEx` interfaces. The `IWbemLoginClientID` is used to pass the client NETBIOS name to the server with `SetClientInfo` request.

![Network capture showing DCE/RPC traffic with IRemUnknown2 and IWbemLoginClientID exchanges, including bind, request, and response messages.](images/module-321-033.png)

Afterward, a `WbemLevel1Login EstablishPosition` request is made to determine supported locales (user's language and region) and `IWbemLevel1Login`’s `NTLMLogin` request is used to connect a user to the `IWbemServices` management services interface in a specified namespace.

![Network capture showing DCE/RPC and IWBEMLEVEL1LOGIN traffic for NTLM login and position establishment, plus IRemUnknown2 RemRelease requests and responses.](images/module-321-032.png)

Once the `IWbemServices` interface was obtained, [IWbemServices::GetObject (Opnum 6)](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-wmi/85e450fa-520c-4813-a17e-c65bf7be47b5) RPC call was used to retrieve `Win32_Process` WMI class object.

![Network capture showing DCE/RPC request with opnum 6 to IWbemServices V0, context 5.](images/module-321-031.png)


<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0"><strong><code>Note:</code></strong> When you see some operation number (Opnum), for example - "Opnum 6," it's an identifier for a function call <code>IWbemServices::GetObject</code> within a specific network communication standard. And "Opnum 24" refers to <code>IWbemServices::ExecMethod</code> (executes a method) in WMI DCOM protocols. </p>
    </div>
</div>


Finally, [IWbemServices::ExecMethod (Opnum 24)](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-wmi/cbce28cd-fd45-4df1-9ec8-416e6bb33691) was used to execute the `Win32_Process` `Create` method and run Notepad using WMI.

![Network capture showing DCE/RPC request and response for opnum 24 to IWbemServices V0, context 5.](images/module-321-030.png)

## Practical Task

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   A network traffic capture session is stored inside the target VM which can be analysed, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the target (VM), we can locate the traffic capture session at the following paths:</u>

- **WMIC Remote**: `C:\Users\Administrator\Desktop\Lateral Movement\WMICRemote.pcapng`

Analyse the traffic capture file and filter using `dcerpc` protocol in Wireshark filters. Observe the `ISystemActivator`’s `RemoteCreateInstace` request and try to relate the request and response shown in the above screenshots.


# Windows Remote Management (WinRM)

Windows Remote Management can be used to retrieve data exposed by Windows Management Instrumentation. WinRM has replaced DCOM as the preferred remote management protocol for Windows. It utilizes the Web Services-Management (WSMan) specification, which is a SOAP-based protocol for device management. PowerShell Remoting is based on WinRM and enables efficient remote management of Windows environments using PowerShell, particularly for large-scale operations.


There are two options to interact with WMI using WinRM (`winrm.exe`) and PowerShell `CIM cmdlets`. 

To understand this, we used the following PowerShell command which utilizes `Invoke-CimMethod` cmdlet to invoke the `Win32_Process` `Create` method to execute the `notepad.exe` process on a remote host using WMI, generated network traffic (i.e. packet capture), and analyzed related network artifacts.

```powershell
PS C:\> Invoke-CimMethod -ComputerName DC01 -ClassName Win32_Process -MethodName "Create" -Arguments @{CommandLine = 'notepad.exe'}
```

![PowerShell command uses Invoke-CimMethod to run notepad.exe on DC01; output shows ProcessId 316 and ReturnValue 0.](images/module-321-039.png)

By default, WinRM communicates over HTTP (5985) or HTTPS (5986) protocols,so we can observe an HTTP POST request to `/wsman`.

![Network capture showing HTTP POST requests to /wsman using HTTP/1.1 between 192.168.127.132 and 192.168.127.185, with Kerberos-encrypted session.](images/module-321-038.png)

The first request is the initial authentication using Kerberos.

![HTTP POST request to /wsman with SOAP XML content and a long Kerberos authorization header.](images/module-321-037.png)

Subsequent communication is encrypted using Kerberos key, which makes network analysis not so useful as with COM DCE/RPC analysis.

![HTTP POST to /wsman with multipart/encrypted content using HTTP-Kerberos-session-encrypted, showing encrypted data and headers from host dc01:5985.](images/module-321-036.png)


## Practical Task

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   A network traffic capture session and process activity events file is stored inside the target VM which can be analysed, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the target (VM), we can locate the traffic capture session at the following paths:</u>

- **WMI Powershell**: `C:\Users\Administrator\Desktop\Lateral Movement\PowershellWMI.pcapng`

Process related events to be explored in Process Monitor: 

- **PowershellWMISource.PML**: `C:\Users\Administrator\Desktop\Lateral Movement\PowershellWMISource.PML`
- **PowershellWMIDest.PML**: `C:\Users\Administrator\Desktop\Lateral Movement\PowershellWMIDest.PML`

- Analyse the traffic capture file and apply Wireshark filters when required. Go through the packets in detail and try to relate the request and response shown in the above screenshots. 
- Analyse both the PML files. One is from source host and other is from the destination host.


# Impacket wmiexec.py

Impacket is a collection of Python classes for working with network protocols. Impacket is focused on providing low-level programmatic access to the packets and for some protocols (e.g. SMB1-3 and MSRPC) the protocol implementation itself. [WMIExec.py](https://github.com/fortra/impacket/blob/master/examples/wmiexec.py) allows executing commands through WMI using DCOM protocol.

![Terminal output showing wmiexec.py help for Impacket, listing usage, arguments, options, and authentication methods for running commands over Windows Management Instrumentation.](images/module-321-040.png)

The command mentioned below can be used to spawn semi-interactive shell using wmiexec:

```shell
C:\> python wmiexec.py -debug CORP/Administrator@192.168.127.185
```

![Terminal running wmiexec.py connects to 192.168.127.185 as CORP\Administrator, launches a semi-interactive shell, and runs whoami, hostname, and notepad.exe on DC01.Terminal running wmiexec.py connects to 192.168.127.185 as CORP\Administrator, launches a semi-interactive shell, and runs whoami, hostname, and notepad.exe on DC01.](images/module-321-047.png)

To understand this, we executed some commands using `wmiexec.py`, generated network traffic (i.e. packet capture), and analyzed related network artifacts.

From network perspective, we can notice couple differences comparing to wmic execution:

- Wmiexec doesn’t make `IOXIDResolver` `ServerAlive2`, `IRemUnknown2` `RemQueryInterface` and `IWBEMLEVEL1LOGIN` `EstablishPosition` requests. According to the documentation, those requests are optional (SHOULD and not MUST).  
- Wmiexec uses `IRemUnknown` instead of `IRemUnknown2`.  
- By default, Wmiexec uses NTLM authentication (especially with IP addresses).

![Network trace showing DCE/RPC NTLM authentication for CORP\Administrator, RemoteCreateInstance requests, NTLM login, and WMI (IWbemServices) calls, with key events highlighted.](images/module-321-046.png)

Below is a WMIC remote execution network traffic example.

![Network trace showing DCE/RPC traffic with IOXIDResolver, ISystemActivator, IRemUnknown2, and IWBEMLEVEL1LOGIN protocol exchanges, including RemoteCreateInstance, NTLM login, and RemRelease requests, with key events highlighted in different colors.](images/module-321-045.png)

If we inspect `IWbemServices GetObject` request (opnum 6), we can notice `Win32_Process` class name reference as part of Stub data.

![Network packet details showing DCE/RPC call with Opnum 6, NTLMSSP authentication, object UUID, and a hex/ASCII view with highlighted "n:3:2-.P-r-o" string.](images/module-321-044.png)

Same with `IWbemServices ExecMethod` request (opnum 24), if we open tcp stream we can notice Create method reference as well as command line which will be executed as `_PARAMETERS`.

![Decoded network data showing "Win32_Process.Create" and a highlighted command to run "cmd.exe /c /Q /c hostname" as part of a WMI process creation request.](images/module-321-043.png)

While mentioned detection opportunities can be useful to detect out-of-the box usage of wmiexec, they are trivial to bypass with some efforts from adversaries. Another challenge we may face is that zeek is not so helpful when it comes to DCOM RPC monitoring, as the default RPC parser doesn’t understand switch context concepts and as result, zeek incorrectly logs events.

![Terminal output showing WMIC and wmiexec usage logs, listing timestamps, hosts, ports, protocols, and actions like NTLM login, RemQueryInterface, RemoteCreateInstance, and RemRelease.](images/module-321-042.png)


From the host perspective, we can notice that wmiexec uses the following pattern (`cmd /Q /c command ...`) to execute commands and send command output to a temporary file. 

![Process tree showing wmiprvse.exe spawning cmd.exe, which runs "cmd.exe /Q /c hostname > \127.0.0.1\ADMIN$ 1713266764.8054738 2>&1" as CORP\Administrator.](images/module-321-041.png)

By default, wmiexec uses command prompt (cmd) to run commands, but wmiexec also has an option `silentcommand` to directly execute commands.


## Practical Task

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   A network traffic capture session is stored inside the target VM which can be analysed, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the target (VM), we can locate the traffic capture session at the following paths:</u>

- **WMI Exec**: `C:\Users\Administrator\Desktop\Lateral Movement\WMIExec.pcapng`
- **Source host PML**: `C:\Users\Administrator\Desktop\Lateral Movement\WMIExecSource.PML`
- **Destination host PML**: `C:\Users\Administrator\Desktop\Lateral Movement\WMIExecDest.PML`

Analyse the traffic capture file and filter using `dcerpc` protocol in Wireshark filters. Try to relate the packets shown in the above screenshots.

Also open the PML files for the source host and the destination host in Process Monitor and figure out the suspicious wmiexec activity.


# WMI Lateral Movement Detection

Because network logging can be limited when it comes to remote WMI execution, we should mostly rely on Windows Events and other endpoint artifacts to detect successful WMI lateral movement.

## Windows Logs Event

Similar to how we used EventID 4662 (An operation was performed on an object) to audit access to WMI, we can use it to detect WMI Remote Read (Connect Server, GetObject) and Remote Execute (ExecMethod) operations.

WMI Remote Read (Connect Server)
![Windows security event 4662: CORP\Administrator performed Remote Read (ConnectServer) on ROOT\CIMV2 via WMI on DC01.corp.local.](images/module-321-050.png)

WMI Remote Read (GetObject)
![Windows security event 4662: CORP\Administrator performed Remote Read (GetObject) on ROOT\CIMV2:Win32_Process via WMI.](images/module-321-049.png)

WMI Remote Execute (ExecMethod)
![Windows security event 4662: CORP\Administrator performed Remote Execute (ExecMethod) on ROOT\CIMV2:Win32_Process::Create via WMI.](images/module-321-048.png)

## Windows WMI-Activity Trace events

Windows WMI-Activity Trace events can also be very useful when it comes to remote WMI execution as they additionally log Process, User, and ClientMachine information which is vital for WMI lateral movement detection.


### Attack Command

```shell
C:\> wmic.exe /node:"192.168.127.185" process call create "notepad.exe"
```

![WMI-Activity event: CORP\Administrator from WS-1 connected to \192.168.127.185\ROOT\CIMV2 using IWbemServices::Connect.](images/module-321-053.png)

![WMI-Activity event: CORP\Administrator from WS-1 ran IWbemServices::ExecMethod Create on ROOT\CIMV2:Win32_Process.](images/module-321-052.png)

![WMI-Activity event: CORP\Administrator from WS-1 started notepad.exe via WMI.](images/module-321-051.png)


## WMI Network Detection

While proper DCOM logging can be challenging, we can still monitor for DCE/RPC requests to `IWbemLevel1Login` endpoint with `NTLMLogin` operation, which indicates logon attempts to WMI Service. We could also try to monitor `IWbemServices` endpoint connection, but it could be misleading as zeek doesn’t properly handle DCOM context switches.


### Attack Command

```shell
C:\> wmic.exe /node:"192.168.127.185" process call create "notepad.exe"
```

```spl
index="zeek" endpoint=IWbemLevel1Login OR endpoint=IWbemServices 
| table _time, src_ip, dest_ip, endpoint, operation
```

![Log search results showing IWbemLevel1Login and IWbemServices events between 192.168.127.132 and 192.168.127.185 on port 53569, with operations like NTLM login, RemRelease, and EstablishPosition.](images/module-321-054.png)

 
## Suspicious WMI command Detection using parent Process

`WmiPrvSE.exe` is the WMI Provider Host. If it is spawning some process (such as cmd․exe, powershell․exe, rundll32․exe etc.) with suspicious command-line, it usually means that `a WMI provider executed a process on behalf of a WMI consumer`. As an example, we executed the command as follows: 

### Attack Command

```powershell
PS C:\> Invoke-WmiMethod Win32_Process Create -ArgumentList "cmd․exe /c whoami" -ComputerName DC01


__GENUS          : 2
__CLASS          : __PARAMETERS
__SUPERCLASS     :
__DYNASTY        : __PARAMETERS
__RELPATH        :
__PROPERTY_COUNT : 2
__DERIVATION     : {}
__SERVER         :
__NAMESPACE      :
__PATH           :
ProcessId        : 5952
ReturnValue      : 0
PSComputerName   :
```

This Splunk query aims to detect suspicious command-line parameters where parent process is `WmiPrvSe.exe`. 

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1 parent_process_name=WmiPrvSe.exe
| table _time, host, user, process, process_id, parent_process_name, parent_process_id
```

![Splunk search results showing Administrator on DC01 running processes like cmd.exe, calc.exe, and notepad.exe, all spawned by WmiPrvSE.exe.](images/module-321-055.png)


# WMI Event Subscription

WMI can also be used for persistence by abusing WMI event infrastructure, which produces notifications about changes in WMI data and services. You can create an event query to monitor changes to event logs, process creation, service status, computer availability, and other entities or events. Event consumers are applications or scripts that request notification of events and then perform tasks when specific events occur. If we combine event filters and event consumers, we can achieve persistence.


To achieve persistence using WMI Event Subscription we need to create instances of the following system classes:

- `CommandLineEventConsumer` which receives events from query and executes cmd․exe. The `CommandLineEventConsumer` class starts an arbitrary process in the local system when an event is delivered to it. Another consumer which we should pay attention to is `ActiveScriptEventConsumer` class, that runs a predefined script in an arbitrary scripting language when an event is delivered to it.
- `EventFilter` which monitors for Notepad execution using `__InstanceCreationEvent` (Notifies when a class instance is created). There are plenty of events that occur in response to a change in the standard WMI data model (intrinsic events) that can be used to trigger consumer execution.

    ![Two‑column table (“System class”, “Description”) listing WMI event classes: __ClassCreation/Deletion/ModificationEvent; __InstanceCreation/Deletion/ModificationEvent and __InstanceOperationEvent (any instance create/delete/modify); __NamespaceCreation/Deletion/ModificationEvent; plus __ConsumerFailureEvent, __EventDroppedEvent, __EventQueueOverflowEvent, and __MethodInvocationEvent.](images/module-321-056.png)


- `FilterToConsumerBinding`, which is used in the registration of permanent event consumers to relate an instance of the EventConsumer to an instance of `EventFilter`.

There are multiple ways to create instances of `CommandLineEventConsumer`, `EventFilter` and `FilterToConsumerBinding`. One of them is to create a MOF file, where we define the mentioned class instances.

```mof
#PRAGMA NAMESPACE ("\\\\.\\root\\subscription")
instance of CommandLineEventConsumer as $EventConsumer
{
    Name = "EventConsumer";
    CommandLineTemplate="cmd․exe";
};
instance of __EventFilter as $EventFilter
{
    Name = "EventFilter";
    EventNamespace = "root\\CimV2";
    Query ="SELECT * FROM __InstanceCreationEvent Within 3 Where TargetInstance Isa 'Win32_Process' And Targetinstance.Name = 'notepad.exe'";
    QueryLanguage = "WQL";
};
instance of __FilterToConsumerBinding
{
     Filter = $EventFilter;
     Consumer = $EventConsumer;
};
```

Then we need to add them to the WMI repository using [mofcomp.exe](https://learn.microsoft.com/en-us/windows/win32/wmisdk/mofcomp) . Mofcomp is Managed Object Format (MOF) compiler which parses a file containing MOF statements and adds the classes and class instances defined in the file to the WMI repository.

```shell
C:\> mofcomp.exe .\payload.mof
```

![Command Prompt runs mofcomp.exe .\payload.mof; MOF compiles successfully, warns #PRAGMA AUTORECOVER is missing, then shows “Done!”.](images/module-321-071.png)

Now, as soon as we launch `notepad.exe`, WMI will also execute `cmd․exe` using the `WmiPrvSE.exe` process.

![Process tree shows wininit.exe > services.exe > svchost.exe > WmiPrvSE.exe spawning cmd.exe (with conhost.exe); blank Notepad window on the right.](images/module-321-070.png)

If we record `mofcomp.exe` process activity using Process Monitor, we will discover that mofcomp creates an instance of the MOF Compiler Class object with interface `IMofCompiler` `{6DAF9757-2E37-11D2-AEC9-00C04FB68820}`. COM interface is implemented by `%systemroot%\system32\wbem\mofd.dll`.

![Procmon events for mofcomp.exe (PID 4004) querying HKCR\CLSID\{6DAF9757-2E37-11D2-AEC9-00C04FB68820}; highlighted entries show default value “MOF Compiler” and InprocServer32 pointing to %SystemRoot%\System32\wbem\mofd.dll (mostly “SUCCESS”).](images/module-321-069.png)

Besides `mofd.dll`, we can also notice loading of `wbemprox.dll`, `wbemsvc.dll`, and `fastprox.dll` COM DLLs, which are related to WMI service connection and interaction.

![Procmon shows mofcomp.exe (PID 4004) loading DLLs, with WMI components highlighted: C:\Windows\System32\wbem\wbemprox.dll, wbemsvc.dll, and fastprox.dll.](images/module-321-068.png)

We used the [Apimonitor tool](http://www.rohitab.com/apimonitor), which lets us monitor and control API calls made by applications and services, to see how `mofcomp.exe` uses WMI to store class instances defined in the MOF file.

First, we configure API Filter by selecting System Administration / Windows Management Instrumentation (WMI) / COM, as these calls are most interesting to us.

![API Monitor v2 (64‑bit, Administrator) with Windows Management Instrumentation (WMI) COM APIs (e.g., MofCompiler, IWbem*) highlighted in the API Filter tree; “Monitored Processes” window says no processes are being monitored.](images/module-321-067.png)

Then, use Monitor New Process to configure Monitored Process information

![API Monitor v2 (64‑bit, Administrator) shows a Running Processes list (e.g., cmd.exe, conhost.exe, dllhost.exe) and a Monitored Processes pane stating “No processes are being monitored” with a “Monitor New Process” link.](images/module-321-066.png)

Select `mofcomp.exe` as a process and specify path to MOF file as arguments.

![API Monitor v2 (64‑bit) “Monitor Process” dialog set to run C:\Windows\System32\wbem\mofcomp.exe with argument C:\Users\Administrator\Desktop\Persistence\payload.mof, start folder C:\Windows\System32\wbem; process info shows 64‑bit and not elevated.](images/module-321-065.png)

API Monitor will record all COM WMI-related calls.

![API Monitor v2 (Administrator) monitoring C:\Windows\System32\wbem\mofcomp.exe; the Summary shows WMI/COM calls such as IWbemServices::GetObject("CommandLineEventConsumer") and IWbemClassObject methods, with a running process list on the left.](images/module-321-064.png)

Looking into recorded WMI calls, we can see that mofcomp uses `IWbemServices::GetObject` and `IWbemClassObject::SpawnInstance` methods to create an instance of `CommandLineEventConsumer` class. Then `IWbemClassObject::Put` method is used to configure `Name` and `CommandLineTemplate` parameters, which we defined in the MOF file. Finally, the `IWbemServices::PutInstance` method is used to create new class instance in the WMI repository.

![API Monitor log highlighting WMI calls that create a CommandLineEventConsumer: IWbemServices::GetObject("CommandLineEventConsumer"), SpawnInstance, set Name and CommandLineTemplate via IWbemClassObject::Put, then IWbemServices::PutInstance.](images/module-321-063.png)

Similarly, `mofcomp.exe` creates an instance of `__EventFilter` by specifying `Name`, `EventNamespace`, `Query`, and `QueryLanguage` parameters.

![API Monitor log highlighting WMI calls: IWbemServices::GetObject("__EventFilter") followed by IWbemClassObject::SpawnInstance (with related AddRef/Release/QueryInterface entries).](images/module-321-062.png)

![API Monitor log highlighting WMI __EventFilter creation: IWbemClassObject::Put sets EventNamespace, Query, and QueryLanguage, then IWbemServices::PutInstance saves the filter.](images/module-321-061.png)

Finally, `mofcomp.exe` creates an instance of `__FilterToConsumerBinding` in the WMI repository to bind previously created Filter and Consumer.

![API Monitor log highlighting WMI calls: IWbemServices::GetObject("__FilterToConsumerBinding") then IWbemClassObject::SpawnInstance (with related AddRef/Release/QueryInterface entries).](images/module-321-060.png)

WMI Repository directory path is defined by registry value `HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Wbem\CIMOM\Repository Directory`

![Windows Registry Editor at HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Wbem\CIMOM; the Repository Directory value is highlighted, set to %systemroot%\system32\wbem\repository.](images/module-321-059.png)

The WMI Repository database consists of multiple files stored at `C:\Windows\System32\wbem\Repository`. Main file is `Objects.data` which stores information about all classes.

![Command Prompt output of dir C:\Windows\System32\wbem\Repository, listing WMI repository files INDEX.BTR, MAPPING1.MAP, MAPPING2.MAP, MAPPING3.MAP, and OBJECTS.DATA.](images/module-321-058.png)

When a new instance of the class is created, WMI service utilizes the `IWmiDbController` COM interface to write changes to the on-disk WMI Repository. `IWmiDbController` is responsible for repository backup/restore functionality and is defined in `repdrvfs.dll` COM DLL.

![Procmon log shows svchost.exe (PID 348) querying WMI repository registry keys and repeatedly writing to C:\Windows\System32\wbem\Repository\OBJECTS.DATA and INDEX.BTR (mostly “SUCCESS”), with details referencing “Microsoft WBEM AS1 Repository” and veprvdfs.dll.](images/module-321-057.png)



## Practical Task

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   Process activity and API calls are captured and stored inside the target VM which can be analysed, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the target (VM), we can locate the artifacts at the following paths:</u>

- **EventSubscriptionMofcomp.PML**: `C:\Users\Administrator\Desktop\Persistence\EventSubscriptionMofcomp.PML`
- **mofcomp.apmx64**: `C:\Users\Administrator\Desktop\Persistence\mofcomp.apmx64`

MOF file is saved in the following location: 

- **payload.mof**: `C:\Users\Administrator\Desktop\Persistence\payload.mof`

Analyse the Process activity and API calls to check in depth and relate with the above screenshots.

### Monitor the event subscription activity using WMIMon

[WMIMon](https://github.com/luctalpe/WMIMon) is a command line tool allows to monitor WMI activity on Windows platform. We can start it directly from the location mentioned as follows: 

```powershell
PS C:\> C:\Users\Administrator\Desktop\WMIMon\WMIMon.exe

***** *** Successfully Created ETW Session WMITrace_{C65D82C3-34D6-46E8-B72B-87EE78A44D24}

***** *** Successfully Added Provider to  ETW Session
```

WMIMon starts an ETW trace session, and subscribes to the WMI-Activity provider. From this point onward, all WMI COM activity is monitored. 

Then, we can run mofcomp.exe with payload.mof, so the MOF file is parsed, and WMI classes, filters, consumers, and bindings are written to the WMI repository. 

```shell
C:\> mofcomp.exe C:\Users\Administrator\Desktop\Persistence\payload.mof

Microsoft (R) MOF Compiler Version 10.0.20348.1
Copyright (c) Microsoft Corp. 1997-2006. All rights reserved.
Parsing MOF file: payload.mof
MOF file has been successfully parsed
Storing data in the repository...
WARNING: File payload.mof does not contain #PRAGMA AUTORECOVER.
If the WMI repository is rebuilt in the future, the contents of this MOF file will not be included in the new WMI repository.
To include this MOF file when the WMI Repository is automatically reconstructed, place the #PRAGMA AUTORECOVER statement on the first line of the MOF file.
Done!
```

This results in PutInstance calls for:
- `__EventFilter`
- `CommandLineEventConsumer`
- `FilterToConsumerBinding`


While mofcomp.exe runs, the WMIMon trace confirms the creation of a permanent WMI event subscription by observing low-level COM calls made to WMI. It also shows the namespace involved (commonly root\subscription), calling process (mofcomp.exe) and user context. 

![PowerShell running WMIMon.exe shows “Successfully created ETW session” and logs WMI activity: IWbemServices::Connect then PutInstance in root\subscription creating CommandLineEventConsumer (Name “EventConsumer”) and EventFilter (Name “EventFilter”), highlighted in red.](images/module-321-072.png)


# Malicious WMI Event Subscription Detection

Based on Malicious WMI Event Subscription analysis we can develop multiple detections targeting different attack stages.

## MOF File Creation

This search aims to detect MOF file creation events, which may be used to install WMI Event Subscription. We can use Sysmon EventID 11 to detect MOF file creation events.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=11 file_path="*.mof"
| table _time, host, user, process_path, process_id, file_path
```

![Splunk “New Search” showing a Sysmon query (EventCode=11, file_path=".mof") with 2 results: on host DC01, user Administrator, process C:\Windows\System32\notepad.exe (PID 4176) accessing C:\Users\Administrator\Desktop\payload.mof.](images/module-321-073.png)


### Attack Command

Create payload.mof file with following content

```mof
#PRAGMA NAMESPACE ("\\\\.\\root\\subscription")

instance of CommandLineEventConsumer as $EventConsumer
{
    Name = "EventConsumer";
    CommandLineTemplate="cmd․exe";
};

instance of __EventFilter as $EventFilter
{
    Name = "EventFilter";
    EventNamespace = "root\\CimV2";
    Query ="SELECT * FROM __InstanceCreationEvent Within 3 Where TargetInstance Isa 'Win32_Process' And Targetinstance.Name = 'notepad.exe'";
    QueryLanguage = "WQL";
};

instance of __FilterToConsumerBinding
{
     Filter = $EventFilter;
     Consumer = $EventConsumer;
};
```

Compile MOF file using mofcomp.exe

```shell
C:\> mofcomp.exe .\payload.mof
```

---

## Mofcomp.exe Process Execution

This search is used to detect instances of mofcomp.exe execution, which parses a file containing MOF statements and adds the classes and class instances defined in the file to the WMI repository. We can use Sysmon EventID 1 to detect mofcomp.exe process creation events.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1 process_name=mofcomp.exe
| table _time, host, user, process, process_id, parent_process_name, parent_process_id
```

![Splunk “New Search” with Sysmon query (EventCode=1, process_name=mofcomp.exe) showing 1 result: on host DC01, user Administrator, process "C:\Windows\System32\wbem\mofcomp.exe" .\payload.mof (PID 352) launched by powershell.exe (parent PID 6500) at 2024‑05‑06 12:07:45.104.](images/module-321-074.png)

---

## IMofCompiler COM DLL Loading

`Mofcomp.exe` creates an instance of MOF Compiler Class object with interface IMofCompiler (`6DAF9757-2E37-11D2-AEC9-00C04FB68820`), which is implemented by `%systemroot%\system32\wbem\mofd.dll`, to compile and register MOF file. We can use Sysmon EventID 7 to detect processes loading `mofd.dll`.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=7 ImageLoaded=*\\mofd.dll
| table _time, host, user, Image, ProcessId, ImageLoaded
```

![Splunk “New Search” with Sysmon query (EventCode=7, ImageLoaded="\mofd.dll") showing 1 result: on host DC01, user Administrator, C:\Windows\System32\wbem\mofcomp.exe (PID 352) loaded C:\Windows\System32\wbem\mofd.dll at 2024‑05‑06 12:07:45.136.](images/module-321-075.png)

---

## IWbemServices:PutInstance Method Execution

`IWbemServices:PutInstance` method can be used to create new instances of `EventConsumer`, `EventFilter` and `FilterToConsumerBinding` in WMI repository. We can monitor PutInstance method execution using either SACL audit log Event `4662` or ETW WMI-Activity Trace logs.

```spl
index=main EventCode=4662 host=DC01 ObjectServer=WMI
| xmlkv
| table _time, Computer, Caller_Domain, Caller_User_Name, ObjectServer, AdditionalInfo, AdditionalInfo2
| search AdditionalInfo="Local Write (PutInstance)" AND Caller_User_Name!=*$
```

![Splunk “New Search” for Windows event 4662 on host DC01 (ObjectServer WMI) showing 11 events; table entries show user CORP\Administrator performing “Local Write (PutInstance)” in root\subscription, including __FilterToConsumerBinding, EventFilter (Name “EventFilter”), and CommandLineEventConsumer (Name “EventConsumer”).](images/module-321-076.png)

---

## WMI Repository File Access

The WMI Repository database consists of multiple files stored at C:\Windows\System32\wbem\Repository and these files can be replaced or altered to inject malicious WMI Event Subscription payloads. This technique bypasses some log generation routines like Sysmon events. To detect such activity we can configure audit SACL on C:\Windows\System32\wbem\Repository directory.

```spl
index=main EventCode=4656 ObjectName="C:\\Windows\\System32\\wbem\\Repository\\*" AccessMask=0x17019f
| xmlkv
| table _time, Computer, SubjectUserName, ProcessId, ProcessName, AccessMask, ObjectName
```

![Splunk “New Search” for security event 4656 on DC01.corp.local shows 11 events where user Administrator and process powershell.exe (PID 0x1964) access files in C:\Windows\System32\wbem\Repository\ (e.g., OBJECTS.DATA, MAPPING*.MAP, INDEX.BTR) with AccessMask 0x17019f.](images/module-321-077.png)

---

## WMI Repository Directory Registry Hijack

The WMI Repository directory path is defined by registry value HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Wbem\CIMOM\Repository Directory and this registry value can be altered to point to a malicious WMI Repository. We can use Sysmon EventID 13 to detect registry changes to HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Wbem\CIMOM\Repository Directory registry value.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=13 TargetObject="HKLM\\SOFTWARE\\Microsoft\\Wbem\\CIMOM\\Repository Directory"
| table _time, Computer, User, Image, ProcessId, TargetObject, Details
```

![Splunk “New Search” shows one Sysmon EventCode=13 registry change: on DC01.corp.local, CORP\Administrator using C:\Windows\regedit.exe (PID 7616) modifies HKLM\SOFTWARE\Microsoft\Wbem\CIMOM\Repository Directory; Details shows the value set to C:\Windows\Temp\payload….](images/module-321-079.png)

--- 

## WMI Service Restored WMI Repository

Instead of manual altering of WMI Repository, adversaries may utilize native WMI Backup/Restore functionality to restore WMI Repository from malicious backup and implant malicious WMI classes and instances. Restoring from backup will generate WMI Application log Event 66 which we can use for detection.


![Windows Event Viewer “Event Properties – Event 66, WMI” warning stating the WMI service recovered from backup repository C:\Users\Administrator\Desktop\WMIBackup.data (Application log on DC01.corp.local).](images/module-321-078.png)


```spl
index=main source="XmlWinEventLog:Application" EventCode=66
| xmlkv
| table _time, Computer, UserID, ProcessID, BackupRepository
```

![Splunk “New Search” for Application log EventCode=66 shows one event on DC01.corp.local at 2024‑05‑06 08:46:49 (UserID S‑1‑5‑18, ProcessID 3740) with BackupRepository C:\Users\Administrator\Desktop\WMIBackup.data.](images/module-321-080.png)

### Attack Command

Register malicious WMI Event Subscription, stop `Winmgmt` service and make backup of WMI Repository


```shell
C:\> net stop winmgmt /y
C:\> winmgmt /backup C:\Users\Administrator\Desktop\WMIBackup.data
```

On target machine stop Winmgmt service, restore from malicious backup and start Winmgmt once again


```shell
C:\> net stop winmgmt /y
C:\> winmgmt /restore C:\Users\Administrator\Desktop\WMIBackup.data 1
C:\> net start Winmgmt /y
```

---

## IWmiDbController COM DLL Loading

It is possible to utilize the same IWmiDbController COM interface, which is used by WMI Service to write changes to WMI Repository, so we should monitor for suspicious processes loading repdrvfs.dll.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=7 ImageLoaded=*\\repdrvfs.dll
| table _time, host, user, Image, ProcessId, ImageLoaded
```

![Splunk “New Search” showing a Sysmon EventCode=7 query for loaded module \repdrvfs.dll, with 2 results on host DC01 where user SYSTEM’s C:\Windows\System32\svchost.exe loads C:\Windows\System32\wbem\repdrvfs.dll (PIDs 4212 and 680).](images/module-321-082.png)

---

## Windows Consumer Binding Detection

When Consumer is bound to Filter, Windows WMI Operational Event 5861 (Operation_ESStoConsumerBinding) will be logged with class information for both filter and consumer. This event is generated each time WMI Services starts.

![Event Viewer “Event Properties – Event 5861, WMI‑Activity” shows a root\subscription binding: EventFilter (WQL query for __InstanceCreationEvent where Win32_Process name is notepad.exe) linked to CommandLineEventConsumer “EventConsumer” with CommandLineTemplate="cmd.exe" on DC01.corp.local (SYSTEM).](images/module-321-081.png)

```spl
index=main source="WinEventLog:Microsoft-Windows-WMI-Activity/Operational"  EventCode=5861 Message!="*SCM Event Log Consumer*"
| table _time, ComputerName, EventCode, Message
```

![Splunk search of WMI‑Activity/Operational EventCode=5861 shows 2 events on DC01.corp.local; message details a root\subscription binding linking EventFilter “Powershell‑WMI” (WQL __InstanceModificationEvent on Win32_PerfFormattedData_PerfOS_System uptime) to CommandLineEventConsumer “Powershell‑WMI” with CommandLineTemplate="C:\Windows\System32\notepad.exe".](images/module-321-085.png)


---

## Event Delivered to CommandLineEventConsumer  

Another Windows Event worth monitoring is WMI-Activity Trace Event 21, which is generated whenever an event is delivered to consumers.

![Event Viewer “Event Properties – Event 21, WMI‑Activity” (Details/Friendly View) shows Operation_ESSToConsumer with ConsumerType: Permanent, delivering events to root\subscription:ActiveScriptEventConsumer="EvilActiveScriptEventConsumer".](images/module-321-084.png)

---


## CommandLineEventConsumer Provider Detection

Because WMI CommandLineEventConsumer is implemented as WMI Provider, Event 5857 can also be used to detect WMI Event Subscription persistence.


![Event Viewer “Event Properties – Event 5857, WMI‑Activity” (Details) shows Operation_StartedOperational with ProviderName: CommandLineEventConsumer, HostProcess: wmiprvse.exe, ProcessID: 4752, ProviderPath: %SystemRoot%\System32\wbem\wbemcons.dll, Code: 0x0.](images/module-321-083.png)

```spl
index=main source="WinEventLog:Microsoft-Windows-WMI-Activity/Operational"  EventCode=5857
| rex field=Message "(?P<ProviderName>.*)provider started with result code (?P<ResultCode>0x[0-9a-zA-Z]+)\.\sHostProcess = (?P<HostProcess>[^;]+)\;\sProcessID = (?P<ProcessID>[^;]+)\;\sProviderPath = (?P<ProviderPath>[^;]+)"
| table _time, ComputerName, ProviderName, ResultCode, HostProcess, ProcessID, ProviderPath
| search ProviderName="*CommandLineEventConsumer*"
```

![Splunk “New Search” filtering WMI‑Activity/Operational EventCode=5857 for ProviderName=CommandLineEventConsumer; shows 2 events on DC01.corp.local where wmiprvse.exe starts the provider successfully (ResultCode 0x0), with ProviderPath %SystemRoot%\System32\wbem\wbemcons.dll and ProcessIDs 4260 and 2616.](images/module-321-090.png)


We can use Event 5857 to also detect ActiveScriptEventConsumer execution. ActiveScriptEventConsumer is implemented as scrcons.exe and its process execution can be another indicator which we can use for detection.

![Event Viewer “Event Properties – Event 5857, WMI‑Activity” (Details) shows Operation_StartedOperational: ProviderName ActiveScriptEventConsumer, HostProcess wmiprvse.exe, ProcessID 2676, ResultCode 0x0, ProviderPath %SystemRoot%\system32\wbem\scrcons.exe.](images/module-321-089.png)


---

## Sysmon WMI Events

Sysmon can provide a variety of WMI Event Subscription events, which can be used to detect WMI Event Subscription persistence.

### Event ID 19: WmiEvent (WmiEventFilter activity detected)

This event logs the registration of the WMI event filter, recording WMI namespace, filter name and filter expression.

![Event Viewer shows Sysmon Event ID 19 (“WmiEventFilter activity detected”): CORP\Administrator created WMI filter “EventFilter” in root\cimv2 with WQL query triggering on notepad.exe process creation (computer DC01.corp.local).](images/module-321-088.png)

### Event ID 20: WmiEvent (WmiEventConsumer activity detected)

This event logs the registration of WMI consumers, recording the consumer name, log, and destination.

![Event Viewer shows Sysmon Event ID 20 (“WmiEventConsumer activity detected”): CORP\Administrator created WMI consumer “EventConsumer” (type CommandLine) with destination cmd.exe on DC01.corp.local.](images/module-321-087.png)

### Event ID 21: WmiEvent (WmiEventConsumerToFilter activity detected)

When a consumer binds to a filter, this event logs the consumer name and filter path.

![Event Viewer shows Sysmon Event ID 21 (“WmiEventConsumerToFilter activity detected”): CORP\Administrator created a root\subscription binding linking CommandLineEventConsumer “EventConsumer” to EventFilter “EventFilter” on DC01.corp.local.](images/module-321-086.png)


# Malicious WMI Provider

Similar to how WMI Providers are used for benign purposes, they can also be used with malicious intent. Let’s look at the following .Net WMI Provider example which is using the Process.Start method to start a process based on an input string. HostingModel parameter defines the context that will be used to spawn WmiPrvSE.exe which hosts our WMI Provider, so a WMI Provider can also be used as a Privilege Escalation technique.

```csharp
using System.Diagnostics;
using System.Management.Instrumentation;

[assembly: WmiConfiguration(@"root\cimv2", HostingModel = ManagementHostingModel.LocalSystem)]

namespace EvilWMIProvider
{
    [System.ComponentModel.RunInstaller(true)]
    public class MyInstall : DefaultManagementInstaller { }

    [ManagementEntity(Name = "Win32_EvilWMIProvider")]
    public class Win32_EvilWMIProvider
    {
        [ManagementTask]
        static public int RunProgram(string input)
        {
            return Process.Start(input).Id;
        }
    }
}
```

To register a WMI Provider, we need to create a MOF file, place the MOF file into a permanent directory, and compile the MOF file using mofcomp or the IMofCompiler interface. The easiest way is to use [InstallUtil](https://learn.microsoft.com/en-us/dotnet/framework/tools/installutil-exe-installer-tool) instead, which performs all necessary steps automatically. WMI Provider registration requires administrator permissions.

```shell
C:\> C:\Windows\Microsoft.NET\Framework\v4.0.30319\InstallUtil.exe EvilWMIProvider.dll
```

![Command Prompt dir C:\Windows\System32\wbem\Repository listing WMI repository files: INDEX.BTR, MAPPING1.MAP, MAPPING2.MAP, MAPPING3.MAP, and OBJECTS.DATA (5 files).](images/module-321-094.png)

Behind the scenes, `InstallUtil` generates corresponding MOF file.

![Procmon shows InstallUtil.exe (PID 6900) reading a temp .mof file and writing EvilWMIProvider_v4.0.30319.mof to C:\Windows\SysWOW64\wbem\, then querying WMI provider registry keys.](images/module-321-093.png)

Example of generated MOF file

![MOF code targeting root\cimv2 defines a WMI .NET provider WMI_extension and registers EvilWMIProvider (CLSID {2A7B042D-578A-4366-9A3D-154C0498458E}), loading EvilWMIProvider.dll with CLR v4.0.30319, and declares class Win32_EvilWMIProvider with method RunProgram().](images/module-321-092.png)

Then InstallUtil executes mofcomp.exe to parse MOF file and add the classes and class instances defined in the MOF file to the WMI repository.

![Process tree shows InstallUtil.exe spawning mofcomp.exe (MOF Compiler) running mofcomp.exe "C:\Windows\system32\wbem\EvilWMIProvider_v4.0.30319.mof" (path C:\Windows\SysWOW64\wbem\mofcomp.exe, user Kevin).](images/module-321-091.png)

Once WMI Provider is registered, WMI Provider DLL should be placed into WBEM directory, alternatively, if the WMI Provider is a .NET DLL, it can also be added to global assembly cache using [gacutil](https://learn.microsoft.com/en-us/dotnet/framework/tools/gacutil-exe-gac-tool).

```shell
C:\> copy EvilWMIProvider.dll C:\Windows\System32\wbem
```

Now, we can use PowerShell cmdlet `Invoke-WMIMethod` to execute Win32_EvilWMIProvider class method RunProgram to run notepad.exe.

```powershell
Invoke-WMIMethod -Namespace ROOT\cimv2 -Class Win32_EvilWMIProvider -Name RunProgram -ArgumentList "C:\Windows\system32\notepad.exe"
```

![PowerShell runs Invoke-WMIMethod in ROOT\cimv2 on class Win32_EvilWMIProvider, calling RunProgram with argument C:\Windows\System32\notepad.exe; output shows ReturnValue: 6012.](images/module-321-095.png)

---


## Practical Task

---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's RDP into the Target IP using the provided credentials. 
				   Process activity is captured and stored inside the target VM which can be analysed, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the target (VM), we can locate the artifacts at the following paths:</u>

- **EvilWMIProvider.PML**: `C:\Users\Administrator\Desktop\Persistence\EvilWMIProvider.PML`

DLL file is saved in the following location: 

- **EvilWMIProvider.dll**: `C:\Users\Administrator\Desktop\Persistence\EvilWMIProvider\EvilWMIProvider.dll`

Analyse the Process activity to check more details, and relate with the above screenshots.

### Monitor WMI Provider registration using WMIMon

`WMIMon` also allows us to monitor WMI provider activity. We can start it directly from the location mentioned as follows: 

```powershell
PS C:\> C:\Users\Administrator\Desktop\WMIMon\WMIMon.exe

***** *** Successfully Created ETW Session WMITrace_{77F0BCC7-B2A3-4AE1-882B-E762E67FA943}

***** *** Successfully Added Provider to  ETW Session
```

WMIMon starts an ETW trace session, and subscribes to the WMI-Activity provider. From this point onward, all WMI COM activity is monitored. 

Then, we can run InstallUtil.exe to perform installation of our custom WMI provider implemented as a .NET DLL (EvilWMIProvider.dll).

```shell
C:\> C:\Windows\Microsoft.NET\Framework\v4.0.30319\InstallUtil.exe C:\Users\Administrator\Desktop\Persistence\EvilWMIProvider\EvilWMIProvider.dll

Microsoft (R) .NET Framework Installation utility Version 4.8.4161.0
Copyright (C) Microsoft Corporation.  All rights reserved.

Running a transacted installation.

Beginning the Install phase of the installation.
See the contents of the log file for the C:\Users\Administrator\Desktop\Persistence\EvilWMIProvider\EvilWMIProvider.dll assembly's progress.
The file is located at C:\Users\Administrator\Desktop\Persistence\EvilWMIProvider\EvilWMIProvider.InstallLog.
Installing assembly 'C:\Users\Administrator\Desktop\Persistence\EvilWMIProvider\EvilWMIProvider.dll'.
Affected parameters are:
   logtoconsole =
   logfile = C:\Users\Administrator\Desktop\Persistence\EvilWMIProvider\EvilWMIProvider.InstallLog
   assemblypath = C:\Users\Administrator\Desktop\Persistence\EvilWMIProvider\EvilWMIProvider.dll
**** WMI schema install start ****
**** WMI schema install start ****
**** WMI schema install end ****

The Install phase completed successfully, and the Commit phase is beginning.
See the contents of the log file for the C:\Users\Administrator\Desktop\Persistence\EvilWMIProvider\EvilWMIProvider.dll assembly's progress.
The file is located at C:\Users\Administrator\Desktop\Persistence\EvilWMIProvider\EvilWMIProvider.InstallLog.
Committing assembly 'C:\Users\Administrator\Desktop\Persistence\EvilWMIProvider\EvilWMIProvider.dll'.
Affected parameters are:
   logtoconsole =
   logfile = C:\Users\Administrator\Desktop\Persistence\EvilWMIProvider\EvilWMIProvider.InstallLog
   assemblypath = C:\Users\Administrator\Desktop\Persistence\EvilWMIProvider\EvilWMIProvider.dll
Microsoft (R) MOF Compiler Version 10.0.20348.1
Copyright (c) Microsoft Corp. 1997-2006. All rights reserved.
Parsing MOF file: C:\Windows\system32\wbem\EvilWMIProvider_v4.0.30319.mof
MOF file has been successfully parsed
Storing data in the repository...
Done!

The Commit phase completed successfully.

The transacted install has completed.
```

While mofcomp.exe runs, the WMIMon trace shows real WMI COM calls, not logs. We see `svchost.exe` connects to WMI namespaces, validates repository and schema. This is WMI service housekeeping, expected during provider registration. `InstallUtil.exe` uses COM (IWbemServices) to register namespaces, insert provider metadata to integrate the new provider. This is one of the stealthiest WMI persistence techniques.

![Command Prompt running WMIMon.exe shows ETW session created and WMI activity logs (highlighted): IWbemServices::Connect calls from svchost.exe as NT AUTHORITY\SYSTEM and from InstallUtil.exe as CORP\Administrator, including CreateInstanceEnum and PutInstance in the cimv2 namespace on host DC01.](images/module-321-096.png)

This above output shows the installation of a custom WMI provider via InstallUtil.exe (a signed Microsoft binary) inside the WMI infrastructure — observed at the COM layer using WMIMon.


# Malicious WMI Provider Detection

Based on Malicious WMI Provider analysis, we can develop multiple detections targeting different attack stages. Detections related to WMI Provider classes and instances registration in WMI Repository were already covered in the WMI Event Subscription section.

## How to test

We can create a simple WMI Provider DLL

```csharp
using System;
using System.Text;
using System.Diagnostics;
using System.Management.Instrumentation;

[assembly: WmiConfiguration(@"root\cimv2", HostingModel = ManagementHostingModel.LocalSystem)]

namespace EvilWMIProvider
{
    [System.ComponentModel.RunInstaller(true)]
    public class MyInstall : DefaultManagementInstaller { }

    [ManagementEntity(Name = "Win32_EvilWMIProvider")]
    public class Win32_EvilWMIProvider
    {
        [ManagementTask]
        static public int RunProgram(string input)
        {
            return Process.Start(input).Id;
        }
    }
}
```

Use InstallUtil to register the WMI Provider in the WMI Repository

```shell
C:\> C:\Windows\Microsoft.NET\Framework\v4.0.30319\InstallUtil.exe EvilWMIProvider.dll
```

Copy the WMI Provider DLL into the WBEM directory.

```shell
C:\> copy EvilWMIProvider.dll C:\Windows\System32\wbem
```

Now, use PowerShell cmdlet `Invoke-WMIMethod` to execute the `Win32_EvilWMIProvider` class method `RunProgram` to run `notepad.exe`.

```powershell
PS C:\> Invoke-WMIMethod -Namespace ROOT\cimv2 -Class Win32_EvilWMIProvider -Name RunProgram -ArgumentList "C:\Windows\system32\notepad.exe"
```

---

## MOF File Creation Detection

This search aims to detect MOF file creation events. A WMI provider normally consists of a MOF file, which defines the data and event classes for which the provider returns data, and a DLL file which contains the code that supplies data.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=11 file_path="*.mof"
| table _time, host, user, process_path, process_id, file_path
```

![Splunk “New Search” for Sysmon EventCode=11 with file_path="*.mof" shows 4 events on host DC01 by user Administrator: mofcomp.exe writing an AutoRecover MOF under C:\Windows\System32\wbem\AutoRecover\... .mof, and InstallUtil.exe accessing C:\Windows\SysWOW64\wbem\EvilWMIProvider_v4.0.30319.mof (PIDs 6752, 3112, 4616, 6852).](images/module-321-097.png)

### How to trigger

```shell
C:\> C:\Windows\Microsoft.NET\Framework\v4.0.30319\InstallUtil.exe EvilWMIProvider.dll
```

---

## WMI Provider Registration Detection

This search is used to detect instances of `installutil.exe` and `mofcomp.exe` execution, which can be used to register WMI Provider DLL.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1 process_name IN (installutil.exe,mofcomp.exe)
| table _time, host, user, process, process_id, parent_process_name, parent_process_id
```

![Splunk “New Search” (Sysmon EventCode=1) shows 9 process‑creation events on host DC01 by user Administrator: powershell.exe launches InstallUtil.exe (installing EvilWMIProvider.dll), which then spawns mofcomp.exe to compile EvilWMIProvider_v4.0.30319.mof and temp MOF files; additional entries show mofcomp.exe compiling payload.mof (parent powershell.exe or cmd.exe).](images/module-321-098.png)


### How to trigger

```shell
C:\> C:\Windows\Microsoft.NET\Framework\v4.0.30319\InstallUtil.exe EvilWMIProvider.dll
```

---

## Executable File Creation in Wbem Folder

To properly execute, WMI Provider DLL usually should be placed into WBEM directory, so we can monitor for executable file creation events in WBEM directory.

```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=29 TargetFilename="C:\\Windows\\System32\\wbem\\*"
| table _time, host, User, Image, ProcessId, TargetFilename, SHA256
```

![Splunk “New Search” for Sysmon EventCode=29 with TargetFilename="C:\Windows\System32\wbem\*" shows 2 events on host DC01: user CORP\Administrator running powershell.exe (PID 8184) with target DLL paths C:\Windows\System32\wbem\EvilWMIProvider.dll and C:\Windows\System32\wbem\EvilWMIProvider\EvilWMIProvider.dll, including the same SHA256 hash.](images/module-321-099.png)


### How to trigger

```shell
C:\> copy EvilWMIProvider.dll C:\Windows\System32\wbem
```

---

## Windows Log Events

When WMI Provider is initialized by WMI Service, Event 5857 will be logged with information about the provider path, provider name and process which loaded the provider DLL.

![Event Viewer “Event Properties – Event 5857, WMI‑Activity” (Details) shows Operation_StartedOperational: ProviderName CIMWin32, HostProcess wmiprvse.exe, ProcessID 2188, ResultCode 0x0, ProviderPath %SystemRoot%\System32\wbem\cimwin32.dll.](images/module-321-102.png)

WMI Providers implemented in .NET are initialized indirectly through mscoree.dll, which is why ProviderPath points to mscoree.dll location and ProviderName contains a strong assembly name.

![Event Viewer “Event Properties – Event 5857, WMI‑Activity” (Details) shows Operation_StartedOperational: ProviderName EvilWMIProvider, Version=1.0.0.0, Culture=neutral, PublicKeyToken=null, HostProcess wmiprvse.exe, ProcessID 5484, Code 0x0, ProviderPath C:\Windows\System32\mscoree.dll.](images/module-321-101.png)

WMI-Activity Trace Event 12 `Operation_Provider_Info_New` can be crucial to understand the connection between Operation and Provider.

![Event Viewer “Event Properties – Event 12, WMI‑Activity” (Details) shows Operation_Provider_Info_New: Provider::ExecMethod for EvilWMIProvider running Win32_EvilWMIProvider::RunProgram, with ProviderGuid {2A7B042D-578A-4366-9A3D-154C0498458E} and path C:\Windows\System32\mscoree.dll.](images/module-321-100.png)

---

## New WMI Provider was initialized by WMI Service

Based on Windows events mentioned before, we can create the following splunk search to detect WMI provider names we haven’t seen before.

```spl
index=main source="WinEventLog:Microsoft-Windows-WMI-Activity/Operational" EventCode=5857 earliest=-7d@d
| rex field=Message "(?P<ProviderName>.*)provider started with result code (?P<ResultCode>0x[0-9a-zA-Z]+)\.\sHostProcess = (?P<HostProcess>[^;]+)\;\sProcessID = (?P<ProcessID>[^;]+)\;\sProviderPath = (?P<ProviderPath>[^;]+)"
| table _time, ComputerName, ProviderName, ResultCode, HostProcess, ProcessID, ProviderPath
| stats min(_time) as _time by ComputerName, ProviderName, HostProcess, ProviderPath
| eval suspicious = if(_time > relative_time(now(),"-24h@h"), "True", "False")
| search suspicious="True"
```

![Splunk “New Search” for WMI‑Activity/Operational EventCode=5857 shows 493 events; a statistics table for DC01.corp.local lists providers started by wmiprvse.exe, including EvilWMIProvider (path C:\Windows\System32\mscoree.dll), LogFileEventConsumer (path %SystemRoot%\system32\wbem\wbemcons.dll), and WmiPerfClass (path C:\Windows\SysWOW64\wbem\WmiPerfClass.dll), each flagged suspicious=True with timestamps.](images/module-321-103.png)


### How to test

```powershell
PS C:\> Invoke-WMIMethod -Namespace ROOT\cimv2 -Class Win32_EvilWMIProvider -Name RunProgram -ArgumentList "C:\Windows\system32\notepad.exe"
```

A similar approach can also be applied to other WMI execution events, where we can extract the WMI Provider name.

![Windows Security Auditing Event 4662 details show CORP\Administrator accessing WMI namespace ROOT\cimv2 with Local Execute (ExecMethod); AdditionalInfo2: ROOT\cimv2:Win32_EvilWMIProvider::RunProgram.](images/module-321-104.png)


# Practical Exercises on Splunk

Perform the analysis on the Splunk server where Windows Event logs, Sysmon logs and WMI-Activity/Trace logs available. 

- **Splunk URL**: `http://127.0.0.1:8000/en-US/app/search/search`

You need to answer the questions asked at the end of the section based on your analysis from the tasks below: 

- Analyze the process execution logs process.
- Check if any Malicious WMI provider is installed.
- Query for any WMI lateral movement attempts.
- Check if there is any WMI Event Subscription persistence technique used on any of the hosts.

To start the splunkd service, run this command 

```shell
C:\> "C:\Program Files\Splunk\bin\splunk.exe" start
```

After starting the splunk service, you can go through the index `main` to start the investigation.


