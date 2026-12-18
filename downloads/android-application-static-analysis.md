<!-- htb-academy-module: 221 -->

# Introduction
---

Static analysis is a technique used to evaluate the security of an application by examining its source code without executing it. In the context of Android applications, static analysis helps identify potential vulnerabilities, coding errors, and violations of secure coding practices by analyzing APK contents, Smali code, or decompiled Java code. It is commonly used as part of a broader security auditing process to detect issues early in the development or assessment lifecycle.

#### Benefits of Static Analysis

|**Benefit**|**Description**|
|-|-|
| `Early Detection` | Static analysis can be performed in the early stages of development, even before the application is fully functional. This allows for the early detection of issues, making them easier and less costly to address. |
| `Complete Coverage` | Unlike dynamic analysis, which only tests the parts of the application that are executed during the test run, static analysis can cover the entire codebase, including paths that are rarely executed. |
| `Security Vulnerability Detection` | Static analysis tools can detect a wide range of security vulnerabilities, such as SQL injection, buffer overflow, and insecure permissions. |

#### How it Works

Static analysis tools parse an application's code and evaluate it against a set of predefined rules or patterns to identify potential issues. These tools use techniques such as data flow analysis, control flow analysis, and semantic analysis to understand the behavior of the code. Static analysis for Android applications often involves examining the Java source code, compiled DEX (Dalvik Executable) files, native libraries, and configuration files like the Android Manifest, which contains essential information about the app—such as its permissions and declared components.

#### Types of Vulnerabilities that Static Analysis Can Detect

|**Type**|**Description**|
|-|-|
| `Insecure Storage` | Data stored in locations that other apps or users can access. |
| `Hard-Coded Sensitive Information` | Sensitive information such as passwords and API keys embedded directly into the code. |
| `Insecure Communication` | Unencrypted or poorly encrypted communication that can be intercepted and read. |
| `Insufficient Cryptography` | The use of weak or deprecated encryption algorithms. |
| `Insecure Permissions` | Requesting more permissions than necessary, giving the app access to sensitive data. |

---
## APK Extraction

The most common way to install Android applications on a device is through app stores, which handle both the download and installation processes automatically. However, for static analysis purposes, we need direct access to the app's APK file—not just a functional installation. In the following paragraphs, we'll explore three types of app stores and explain how to extract APK files for analysis, rather than simply installing the applications on a device.


#### Google Play Store

The majority of Android applications are distributed through the Google Play Store, the official app store developed by Google. While it allows users to install apps directly onto their devices, it does not provide access to the raw APK files needed for static analysis.  

#### Manufacturer App Stores

Manufacturers that ship devices with customized versions of Android may not be licensed to include the Google Play Store by default. As a result, they often offer their own app stores as alternatives. Examples of such stores include:

|**App Store**|
|-|-|
| `Samsung Galaxy Store` |
| `Amazon Appstore` |
| `Huawei AppGallery` |
| `Xiaomi Mi GetApps` |
| `OPPO App Market` |
| `VIVO App Store` |

#### Third-Party App Stores

Third-party app stores serve as alternative sources for downloading Android applications and are not bundled or pre-installed on most devices. These platforms often allow users to download APK files directly, enabling manual installation and analysis. They can also provide access to older app versions or apps that are restricted or not available on the Google Play Store. Some well-known third-party app stores include:

|**App Store**|
|-|-|
| `Amazon Appstore` |
| `APKMirror` |
| `APKPure` |
| `APKCombo` |
| `Aptoide` |
| `F-Droid` |

Installing Apps from Third-Party App Stores requires the `Unknown Sources` option to be enabled on the device. In Android versions older than 7.1 (Nougat), this can be done by navigating to `Settings` -> `Security` -> `Unknown sources`.

![Security settings screen with 'Unknown sources' toggle enabled, allowing app installations from unknown sources.](images/module-221-005.png)

In Android version 8.0 (Oreo), when we tap an APK file to install it, a dialog box appears stating that the current settings do not allow installation from this source. From the dialog, we can open the relevant security settings and toggle the switch to allow installations from that particular source.

![Warning: Installing unknown apps may make your phone vulnerable. You accept responsibility for potential damage or data loss. Options: Cancel, Continue.](images/module-221-004.png)

As we mentioned earlier, in order to start with application static analysis, we need to have the APK file. Let's take a look at three different ways to extract the APK file from an app.

#### Finding APK Online

In this approach, we will find and download the APK file from Third-Party App Stores. Let's navigate to [APKCombo](https://apkcombo.com/) and search for the application we want to analyze. Let’s search for the Twitter Lite app.

![Search results for 'Twitter Lite': Two entries for Twitter Lite by X Corp, 50M+ downloads, 3.8 stars, 241 KB. One entry for Twitter (X), 1B+ downloads, 3.8 stars, 149 MB.](images/module-221-003.png)

Select the first result, and click the green `Download APK` button.

![Twitter Lite by X Corp, version 3.1.1. Download APK (241 KB) button. Offers news, sports, and entertainment updates with less data.](images/module-221-002.png)

Now, click on the Twitter Lite icon to download the APK file.

![Twitter Lite 3.1.1 APK, 193 KB, for Android 4.4+, supports arm64-v8a, armeabi-v7a, 160-65534 dpi. Download icon present.](images/module-221-001.png)

That's it. The Twitter Lite APK has been downloaded successfully. If you’re using the host machine to download the file, you can install it on the Android device via ADB using the following command:

```shell
adb install TwitterLite.apk
```

If you download the APK directly from the device (e.g., using a mobile browser), you’ll find it in the `Downloads` folder via the file manager. Simply tap the file to install it.

#### Extracting the APK using Third-Party Tools

Another method for obtaining APK files is by using third-party tools designed for this purpose. One such tool is `APK Export`, an Android application that automatically extracts the APK file of any app installed on the device and saves it locally. APK Export can be downloaded from [APKCombo](https://apkcombo.com) and installed via ADB as demonstrated earlier.

![APK Export (Backup & Share) version 3.2.4 by Area 51bis. Manage and extract apps. Download APK (137 KB) button. Screenshots of app interface.](images/module-221-008.png)

Once installed, launch the app and navigate to the installed application you want to extract.

![APK Export app interface showing a list of installed apps, including API Demos, APK Export, and ES File Explorer.](images/module-221-007.png)

Let's try extracting the APK file of the app `HelloKotlin`. Tap on the app name, then tap the disk icon in the bottom-right corner to save the APK.

![HelloKotlin app, version 1.0, 4.1 MB. Options: info, share, save.](images/module-221-006.png)

The exported APK will appear in the `Downloads` folder, and you can install it by tapping on the file.

#### Extracting The APK From The Device

A more manual approach to APK extraction involves retrieving the APK file of an already installed app directly from the device. APKs are typically located in the directory `/data/app/<package-name>-1/base.apk`. For example, if the package name is `com.example.myapp`, the path would likely be `/data/app/com.example.myapp-1/base.apk`.

<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b> Note:</b> The suffix (-1) might vary, and could be a sequence number or a randomly generated string depending on the Android version.
</div>

Access to the `/data/app/` directory is restricted for non-rooted users, which makes it difficult to explore or guess full package paths. However, if you already know the package name, you can locate the exact path using ADB commands.

Before proceeding, make sure you've completed the steps in the [Android Fundamentals](https://academy.hackthebox.com/module/details/195) module. If you're using an `Android Virtual Device (AVD)`, refer to the [Android Emulators](https://academy.hackthebox.com/module/195/section/2236) section for guidance.

```shell
adb shell pm path com.example.myapp

package:/data/app/com.example.myapp-1/base.apk
```

If you don’t know the exact package name of the app, the following command will usually help, as the app name is often part of the package name:

```shell
adb shell pm list packages | grep myapp

com.example.myapp
```

<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b> Note:</b> If you're using a Windows command shell, remember to wrap the entire pipeline in quotes.
</div>

Once you've identified the correct package, you can pull the base.apk file from the device to your local machine using the following command:

```shell
adb pull /data/app/com.example.myapp-1/base.apk .

/data/app/com.example.myapp-1/base.apk: 1 file pulled, 0 skipped. 27.3 MB/s (113799083 bytes in 3.969s)
```


# Disassembling the APK
---

As we discussed in the previous section, the Android system uses APKs to distribute and install applications. APK files are archived files containing the source code, assets, and resource files needed for the app to run. In the following paragraphs, we will analyze the content of an APK file by using tools to decompile the app's source code to a more human-readable language, then decode the assets and resources to read any configuration files.

To perform this analysis, we will use [APKTool](https://apktool.org/) — a powerful reverse engineering utility that allows us to decode the APK's resources and disassemble the compiled files, enabling inspection and even modification. APKTool also supports rebuilding the APK after changes have been made.

Let's begin by downloading and installing APKTool. It's important to use the latest version to ensure compatibility with apps built using the newest Android Studio versions. The latest release be found on the official [Install Guide](https://apktool.org/docs/install) for APKTool. Under the `Linux` section, we can find the installation steps.

![Instructions for installing Apktool on Linux: Download wrapper script and latest version, rename jar to apktool.jar, move files to /usr/local/bin, make executable, run apktool via CLI.](images/module-221-009.png)

Start by right-clicking the `wrapper script` link and selecting `Copy Link Address`, then run the following command to download it:

```shell
wget https://raw.githubusercontent.com/iBotPeaches/Apktool/master/scripts/linux/apktool
```

Next, click on the `latest version` link.

![Apktool downloads page showing three versions: 2.11.1, 2.11.0, 2.10.0. Sizes: 23.4 MB, 23.3 MB, 23.2 MB. Uploaded by Connor Tumbleson. Download counts and dates listed.](images/module-221-010.png)

Right-click on the latest JAR version (in this example: `apktool_2.11.1.jar`) and select `Copy Link Address`. Then, issue the following commands to complete the installation.

```shell
wget https://bitbucket.org/iBotPeaches/apktool/downloads/apktool_2.11.1.jar
mv apktool_2.11.1.jar apktool.jar
sudo mv apktool /usr/local/bin
sudo mv apktool.jar /usr/local/bin
sudo chmod +x /usr/local/bin/apktool
sudo chmod +x /usr/local/bin/apktool.jar
```

Once installed, we can use APKTool to disassemble an APK and decode its resources:

```shell
apktool d myapp.apk
ls -l myapp

total 16
-rw-r--r--    1 bertolis  bertolis  1779 Jun 15 13:21 AndroidManifest.xml
drwxr-xr-x    3 bertolis  bertolis    96 Jun 15 13:21 META-INF
-rw-r--r--    1 bertolis  bertolis  2759 Jun 15 13:21 apktool.yml
drwxr-xr-x    3 bertolis  bertolis    96 Jun 15 13:21 assets
drwxr-xr-x    9 bertolis  bertolis   288 Jun 15 13:21 kotlin
drwxr-xr-x    6 bertolis  bertolis   192 Jun 15 13:21 lib
drwxr-xr-x    4 bertolis  bertolis   128 Jun 15 13:21 original
drwxr-xr-x  150 bertolis  bertolis  4800 Jun 15 13:21 res
drwxr-xr-x    8 bertolis  bertolis   256 Jun 15 13:21 smali
drwxr-xr-x    3 bertolis  bertolis    96 Jun 15 13:21 unknown
```

The `myapp` directory now contains the decoded contents of the APK. One key file of interest is `AndroidManifest.xml`. As we discussed in the Android Fundamentals module, this file is encoded in APKs and cannot be read by simply unzipping the APK. Fortunately, APKTool has decoded it, and we can now examine its contents

---
## Understanding the Manifest

Open the manifest file using a text editor like `vim` or `vscode`:

```shell
vim myapp/AndroidManifest.xml
```

```xml
<?xml version="1.0" encoding="utf-8" standalone="no"?>
<manifest
  xmlns:android="http://schemas.android.com/apk/res/android"
  android:compileSdkVersion="32" android:compileSdkVersionCodename="12"
  package="com.example.myapp" platformBuildVersionCode="32"
  platformBuildVersionName="12">
    <uses-permission android:name="android.permission.INTERNET"/>
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE"/>
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE"/>
  	<uses-permission android:name="android.permission.MANAGE_EXTERNAL_STORAGE"/>
    <application android:allowBackup="true" android:appComponentFactory="androidx.core.app.CoreComponentFactory"
      android:dataExtractionRules="@xml/data_extraction_rules" android:fullBackupContent="@xml/backup_rules"
      android:icon="@mipmap/ic_launcher" android:label="@string/app_name" android:name="com.example.myapp.Init"
      android:networkSecurityConfig="@xml/network_security_config" android:requestLegacyExternalStorage="true"
      android:roundIcon="@mipmap/ic_launcher_round" android:supportsRtl="true" android:theme="@style/Theme.MyApp">
        <activity android:exported="true" android:name="com.example.myapp.MainActivity">
            <intent-filter>
                <action android:name="android.intent.action.MAIN"/>
                <category android:name="android.intent.category.LAUNCHER"/>
            </intent-filter>
            <meta-data android:name="android.app.lib_name" android:value=""/>
        </activity>
        <activity android:exported="true" android:name="com.example.myapp.MenuActivity">
            <meta-data android:name="android.app.lib_name" android:value=""/>
            <intent-filter>
                <action android:name="android.intent.action.VIEW"/>
                <category android:name="android.intent.category.DEFAULT"/>
                <category android:name="android.intent.category.BROWSABLE"/>
                <data android:host="myapp" android:scheme="app"/>
            </intent-filter>
        </activity>
        <provider android:name="com.example.myapp.MyProvider" android:authorities="com.provider"/>
        <provider android:authorities="com.example.myapp.androidx-startup" android:exported="false"
          android:name="androidx.startup.InitializationProvider">
            <meta-data android:name="androidx.emoji2.text.EmojiCompatInitializer" android:value="androidx.startup"/>
            <meta-data android:name="androidx.lifecycle.ProcessLifecycleInitializer" android:value="androidx.startup"/>
        </provider>
        <service
            android:name="com.example.myapp.MyService"
            android:exported="false"
            android:icon="@drawable/ic_launcher" >
        </service>
    </application>
</manifest>
```

#### Package Name

The `<manifest>` tag contains several important attributes. One of the first things to look at is the package name, which uniquely identifies the application:

```xml
<manifest
  xmlns:android="http://schemas.android.com/apk/res/android"
  android:compileSdkVersion="32" android:compileSdkVersionCodename="12"
  package="com.example.myapp" platformBuildVersionCode="32"
  platformBuildVersionName="12">
```

The package name (`com.example.myapp`) is essential when performing both static and dynamic analysis. From the same snippet, we can see the target SDK version is 32, which is also valuable information as different Android SDK versions may present different security implications.

#### Permissions

Apps will sometimes request permissions from the user while running, attempting to access various functionalities. The following snippet shows these permissions declared in the manifest.

```xml
<uses-permission android:name="android.permission.INTERNET"/>
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE"/>
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE"/>
<uses-permission android:name="android.permission.MANAGE_EXTERNAL_STORAGE"/>
```

Overly permissive apps or those with poor security hygiene may request more permissions than necessary, which can introduce risk. For example, storing sensitive data in external storage may allow other apps to access that data if they also have `Read` permissions. Below is a table summarizing some permissions that a pentester should carefully evaluate:

|**Permissions**|**Description**|
|-|-|
| `READ_SMS, SEND_SMS, RECEIVE_SMS` | Grants the app the ability to read, send, and receive SMS messages. This can be exploited to intercept one-time passwords (OTPs) used in two-factor authentication or to send unauthorized messages. |
| `READ_CALL_LOG, WRITE_CALL_LOG` | Allows the app to access and modify the device's call history. This could expose sensitive metadata about the user's communication patterns or be used to conceal malicious calls. |
| `READ_CONTACTS, WRITE_CONTACTS` | Provides access to the device's contact list and the ability to alter it. A malicious app could exfiltrate contact data or inject fraudulent entries for social engineering or spam purposes. |
| `ACCESS_FINE_LOCATION, ACCESS_COARSE_LOCATION` | Enables the app to access the device's location. This may allow real-time tracking of the user’s physical movements without consent. |
| `READ_EXTERNAL_STORAGE, WRITE_EXTERNAL_STORAGE` | Permits the app to access and modify files stored on external storage. Sensitive information could be exposed or altered, especially if improperly secured by the app or the user. |
| `GET_ACCOUNTS` | Lets the app query the list of accounts registered on the device. This information could be misused to target specific accounts or harvest data for phishing attacks. |
| `CAMERA` | Provides the app with access to the device's camera hardware. If misused, it could enable covert photo or video capture without the user's knowledge. |
| `RECORD_AUDIO` | Grants the app permission to capture audio through the device's microphone. This could be exploited to eavesdrop on conversations in the background. |
| `INSTALL_PACKAGES, REQUEST_INSTALL_PACKAGES` | Allows the app to trigger package installations via the system installer. If abused, it could lead to silent installation of additional malicious apps. |
| `SYSTEM_ALERT_WINDOW` | Enables the app to draw overlays on top of other apps. This can be leveraged to create deceptive UI elements for phishing or tricking users into performing unintended actions (e.g., clicking "Allow" instead of "Deny"). |

####  Application Class

The next element we see is `<application>`, which contains many attributes.

```xml
<application android:allowBackup="true" android:appComponentFactory="androidx.core.app.CoreComponentFactory"
      android:dataExtractionRules="@xml/data_extraction_rules" android:fullBackupContent="@xml/backup_rules"
      android:icon="@mipmap/ic_launcher" android:label="@string/app_name" android:name="com.example.myapp.Init"
      android:networkSecurityConfig="@xml/network_security_config" android:requestLegacyExternalStorage="true"
      android:roundIcon="@mipmap/ic_launcher_round" android:supportsRtl="true" android:theme="@style/Theme.MyApp">
```

An interesting attribute in this manifest is the `android:name="com.example.myapp.Init"`. This attribute is used to specify a custom Application class (a subclass of the Application class). The Application class and any subclass, like the `Init` in this example, are instantiated before any other class when the application process is created. This means the `Init` class will run immediately when the app starts and before the user interacts. Developers usually use this for initializations, but penetration testers should pay attention to such classes since, among other reasons that might have a security impact, they are often used for third-party libraries that require initialization. If these libraries have known vulnerabilities or are not securely configured, they could introduce security risks.

#### Network Security Configurations

Another attribute worth noticing is the `android:networkSecurityConfig="@xml/network_security_config"`. This attribute refers to a file that contains network security configurations of the app, where we can specify custom trusted Certificate Authorities, permit or deny cleartext (HTTP) traffic, and other network-related settings. Let's read the content of this file.

```shell
vim myapp/res/xml/network_security_config.xml
```

```xml
<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <domain-config cleartextTrafficPermitted="false">
        <domain includeSubdomains="true">192.168.1.20</domain>
        <trust-anchors>
            <certificates src="@raw/certificate" />
        </trust-anchors>
    </domain-config>
</network-security-config>
```

In this example, the attribute `cleartextTrafficPermitted="false"` indicates that only a secure (HTTPS) connection is allowed for communication with the domain `192.168.1.20`. Also, the element `<certificates src="@raw/certificate" />` refers to the custom certificate the app trusts for the secure connection. The certificate file of the app is located in the following directory.

```shell
ls -l myapp/res/raw

total 8
-rw-r--r--  1 bertolis  bertolis  1029 Jun 15 14:55 certificate.der
```

The following snippet shows an example of the `network_security_config.xml` file. It implies the implementation of a technique called Certificate Pinning, which adds an extra security layer to the app.

```xml
<network-security-config>
    <domain-config>
        <domain includeSubdomains="true">example.com</domain>
        <pin-set expiration="2030-12-31">
            <pin digest="SHA-256">7HIpactkIAq2Y49orFOOQKurWxmmSFZhBCoQYcRhJ3Y=</pin>
        </pin-set>
    </domain-config>
</network-security-config>
```

Certificate pinning is a security measure that ensures the application is actually connecting to the intended server and not an imposter. Knowing the above configurations, the pen-tester could use the appropriate techniques to bypass this protection layer and intercept the traffic. In both cases, the tester should reconfigure the app to trust another certificate that will be used from the proxy tool to intercept the traffic. Such techniques will be discussed in later sections.

#### Components

The next snippet of the manifest shows the activities of the application.

```xml
<activity android:exported="true" android:name="com.example.myapp.MainActivity">
    <intent-filter>
        <action android:name="android.intent.action.MAIN"/>
        <category android:name="android.intent.category.LAUNCHER"/>
    </intent-filter>
    <meta-data android:name="android.app.lib_name" android:value=""/>
</activity>
```

This declares an activity that can be accessed from other components of the app, other apps, or the system. In the above snippet, the `<activity>` element includes the attributes `android:exported="true"` and `android:name="com.example.myapp.MainActivity"`. The `android:name` attribute indicates the name of the Activity, which in case is `MainActivity`.  The `android:exported="true"` indicates that the activity is accessible from outside the app, meaning it can be launched by external apps or system components. Because of this, the activity can also be triggered by ADB.

Another important attribute is the `<action android:name="android.intent.action.MAIN"/>` found under the `<intent-filter>` element. This designates the activity as the main entry point of the application, the first screen launched when the user taps the app icon. Only one activity in the app should define this action.

In the snippet below, it shows that the app has two Content Providers and one Service.

```xml
<provider android:name="com.example.myapp.MyProvider" android:authorities="com.provider"/>
<provider android:authorities="com.example.myapp.androidx-startup" android:exported="false"
  android:name="androidx.startup.InitializationProvider">
    <meta-data android:name="androidx.emoji2.text.EmojiCompatInitializer" android:value="androidx.startup"/>
    <meta-data android:name="androidx.lifecycle.ProcessLifecycleInitializer" android:value="androidx.startup"/>
</provider>
<service
    android:name="com.example.myapp.MyService"
    android:exported="false"
    android:icon="@drawable/ic_launcher" >
</service>
```

All of the component declarations mentioned above are valuable to the pentester, as they provide a clearer understanding of the application. By identifying the application's entry point, the pentester gains a logical starting point for the testing process. Based on the information provided, testers should begin by examining the `com.example.myapp.MainActivity` class, which serves as the app’s entry point, as well as the `com.example.myapp.Init` class, which extends the `Application` class. As previously noted, this class runs automatically when the app starts, even before `MainActivity`.

The `android:exported="true"` attribute of an `Activity` is critical, as it indicates that the component is accessible to other apps. Among other tests, a pentester must determine whether sensitive information could leak when a malicious application attempts to access this exported Activity.

The following snippet reveals a Deep Link that is used from the `MenuActivity`.

```xml
<activity android:exported="true" android:name="com.example.myapp.MenuActivity">
    <meta-data android:name="android.app.lib_name" android:value=""/>
    <intent-filter>
        <action android:name="android.intent.action.VIEW"/>
        <category android:name="android.intent.category.DEFAULT"/>
        <category android:name="android.intent.category.BROWSABLE"/>
        <data android:host="myapp" android:scheme="app"/>
    </intent-filter>
</activity>
```

The four elements inside the `<intent-filter>` indicate that this Activity uses a Deep Link. Bad programming using Deep Links could lead to security issues and must be thoroughly examined. This is a topic that will be discussed in later sections. 

---
## Application Resources

As we look at the files we extracted from the APK file at the beginning of the section using the APKTool, we also see the `lib`, `res`, and `smali` directories. The directory `lib` contains separate shared library (SO) files created for different architectures containing the Native Code of the application. These files can also be retrieved and examined by decompressing the APK file using tools like `unzip`. The directory `res` contains resources like the app's layout, UI strings, images, and other static files. Among other directories, we also notice the directory `values` within the `res` directory. This directory contains XML files with hardcoded strings and integers, such as `Strings.xml`, which stores UI strings as key-value pairs. This file could reveal useful information to a pen-tester, like potential entry points for attack, API keys, secret tokens, database credentials, or cryptographic keys, or help them to understand the application's functionality further. The following is an example of what the `strings.xml` file looks like.

```xml
<resources>
    <string name="app_name">My App</string>
    <string name="welcome_message">Welcome</string>
    <string name="api_key">1234567890abcdef</string>
    <string name="server_url">http://example.com/api/</string>
    <string name="error_invalid_credentials">Invalid username or password</string>
    <string name="error_unauthorized_access">You do not have permission to access this resource</string>
    <string name="password_hint">Your password is the name of your first pet.</string>
    <string name="database_name">user_db</string>
    <string name="database_password">db_password123</string>
</resources>
```

In addition, under the `res` directory, we could see the `drawable` and `layout` directories containing images and XML files that define the user interface layouts. Inspecting resources like these can provide useful information about the application's functionality, which can help in better understanding how the application works. Another useful directory that is worth examining during the testing is `xml`. This directory could contain files with network configurations revealing the IP address of potential API endpoints that the app is communicating with. Files like this could also reveal whether the app is told to trust unencrypted connections, an insight that could be taken into consideration in the next steps of the pen-testing process. This directory can also include the sub-directory `raw`, which in turn includes arbitrary files saved in their raw form, like certificates and keys placed there by the developer.

Another interesting directory revealed after extracting the files from the APK using APKTool is the directory `smali`, which contains Smali files. Smali is the human-readable representation of the Dalvik bytecode, which will be the next section's topic.


# Understanding Smali
---

When an Android application is compiled, the Java compiler (`javac`) compiles `.java` files into Java bytecode (`.class` files). Likewise, Kotlin source files are compiled into `.class` files by the Kotlin compiler (`kotlinc`). These are then translated into Dalvik bytecode, and the output is bundled into `.dex` (Dalvik Executable) files. Afterward, the Android Asset Packaging Tool (`aapt`) packages the compiled code, resources, and manifest into a single archive known as an APK file. When extracting and decoding the contents of an APK using APKTool, in addition to unpacking resources, a utility called `baksmali` is used to disassemble the Dalvik bytecode into a human-readable format known as Smali.

Smali is a low-level, assembly-like language used by the Dalvik Virtual Machine and Android Runtime (ART). It symbolically represents the structure and behavior of Android applications and is essential for understanding an app’s inner workings during static analysis. Having access to the disassembled source code in Smali format enables penetration testers to analyze functionality and potentially modify application logic—a process known as Application Patching. For example, security mechanisms such as root detection or license verification can be bypassed by altering Smali code. We will explore application patching in greater detail in upcoming sections.

To gain familiarity with Smali, let’s examine a simple example. The following is the original Java code for a class named `Calculate`:

```java
package com.hackthebox.myapp;

public class calculate {
    public static int add(int a, int b) {
        return a + b;
    }
}
```

The Smali representation of the above snippet is shown below.

```assembly
.class public Lcom/hackthebox/myapp/calculate;
.super Ljava/lang/Object;
.source "calculate.java"


# direct methods
.method public constructor <init>()V
    .locals 0

    .line 3
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method public static add(II)I
    .locals 0

    add-int/2addr p0, p1

    return p0
.end method
```

Here is a breakdown of the Smali representation:

|**Instruction**|**Description**|
|-|-|
| `.class public Lcom/hackthebox/myapp/calculate;` | Declares the public class `calculate` in the specified package. |
| `.method public constructor <init>()V` | Declares the default constructor method of the class. |
| `.method public static add(II)I` | Declares a static method `add` that takes two integer parameters (I, I) and returns an integer (I). |
| `.locals 0` | Specifies that no local (non-parameter) registers are used in this method. |
| `invoke-direct {p0}, Ljava/lang/Object;-><init>()V` | Calls the constructor of the superclass (`Object`) on the current object (`p0`). |
| `add-int/2addr p0, p1` | 	Adds the integer in register `p1` to the integer in `p0`, storing the result in `p0`. |
| `return p0` | Returns the value in `p0` as the result of the add method. |

#### Data Types

Smali uses specific shorthand representations for data types, known as `primitive types`. These types can be stored in registers or passed as method parameters. Below is a summary of the commonly used types:

|**Type**|**Description**|
|-|-|
| `V` | Represents the type `void`. Used in methods that don't return a value. |
| `Z` | Represents the type `boolean`. It holds either of the two values: `true` or `false`. |
| `B` | Represents the type `byte`, an 8-bit integer. |
| `S` | Represents the type `short`, a 16-bit integer. |
| `C` | Represents the type `char`, a single 16-bit Unicode character. |
| `I` | Represents the type `int`, a 32-bit integer. |
| `J` | Represents the type `long`, a 64-bit integer. |
| `F` | Represents the type `float`, a 32-bit number. |
| `D` | This stands for `double`, a 64-bit number. |

In addition to primitive types, Smali also supports `reference types` for objects and arrays:

|**Type**|**Description**|
|-|-|
| `L` | Represents an object of a specific class. For example, `Ljava/lang/String;` refers to a `String` object. |
| `[` | Denotes an array. Used in combination with other types. For example, `[I` indicates an array of integers, and `[Ljava/lang/String` is an array of `String` objects. |

These are the main data types used in Smali. It's worth noting that the `J` (long) and `D` (double) types take up two registers each because they're 64-bit data types, whereas all other types take up one register. 

#### Methods and Fields

Methods are defined using the `.method` directive, followed by a series of modifiers, the method name, and the method's parameters and return type. The following Smali code defines a public static method named `add` that takes two integers as parameters and returns an integer.

```assembly
.method public static add(II)I
```

In the above method `add(II)I`, `II` represents two integer parameters, and `I` represents an integer return type. Methods are invoked using `invoke-` instructions, such as `invoke-virtual`, `invoke-super`, `invoke-direct`, `invoke-static`, and `invoke-interface`. These instructions are followed by the registers containing the arguments to be passed to the method, as well as the method reference itself. This reference is composed of the package name (`Lpackage/name/`), the class name (`MyClass`), and finally the method signature (`add(II)I`).

```assembly
const v0, 5
const v1, 3

invoke-static {v0, v1}, Lpackage/name/MyClass;->add(II)I
```

The following snippet shows what the Java equivalent of the method `add(II)I` would look like.

```java
public int add(int a, int b) {
    // Method body
}
```

In Smali, variables that belong to a class are known as `fields`. A field declaration in Smali consists of the following parts:

|**Field Part**|**Description**|
|-|-|
| `Class Type` | The type of the class to which the field belongs. |
| `Field Name` | The identifier used to access the field within the class. |
| `Field Type` | The data type of the field. It defines the kind of data the field will store, such as int, float, String, etc. |

A fully qualified field reference looks like this:

```assembly
Lpackage/name/ObjectName;->FieldName:Ljava/lang/String;
```

The snippet below defines a public field named `myString` of type `String`.

```assembly
.field public myString:Ljava/lang/String;
```

#### Registers

In Smali, like many low-level languages, we work directly with registers to perform operations. Dalvik bytecode uses registers instead of a stack to store variables and intermediate results. Understanding how these registers work is crucial to understanding the Smali code. Each register in the Dalvik Virtual Machine (DVM) is 32 bits in size and can hold any type of value that fits within those 32 bits. This includes the integer, boolean, and float data types, as well as references to objects or arrays. For example, consider the following Smali code:

```assembly
const v0, 10
```

In this case, `v0` is a register, and the number `10` is stored in it. For larger data types that require 64 bits, such as `Long` and `Double`, Dalvik uses a pair of registers. The lower 32 bits of the value go into the first register, and the upper 32 bits go into the second register. For example:

```assembly
const-wide v0, 0x100000000L
```

In this case, the 64-bit long integer `0x100000000L` is being stored across two registers, `v0,` and `v1`. This characteristic is important to remember when handling method arguments. Let's consider a non-static method, `LMyObject;->MyMethod(IJZ)V`. This method takes three parameters: an integer (I), a long (J), and a boolean (Z). Plus, since it's a non-static method, there is an implicit first parameter which is a reference to the instance of the object itself (`LMyObject;`).
So, in total, this method needs five registers to hold all its parameters. This is because an int and a boolean each require one register, the long needs two registers because of its 64-bit size, and the reference to the object instance takes up another one. So, we end up with a total of five registers needed for all these parameters.

|**Register**|**Type**|
|-|-|
| `p0` | this |
| `p1` | I |
| `p2, p3` | J |
| `p4` | Z |

#### Method Invocation and Registers

In Smali, `p` and `v` denote two different sets of registers, parameter and local registers, respectively. The `p` registers are used for method parameters. The numbering of `p` registers starts with `p0`, `p1`, `p2`, and so on. In non-static methods, `p0` refers to the object the method was called on (similar to `this` in Java). For static methods, `p0` refers to the first method argument. The `v` registers are used for local variables and temporary computations within the method. The numbering starts with `v0`, `v1`, `v2`, and so on. When invoking a method, arguments are passed in registers. The registers `p0`, `p1`, `p2`, `pn`, refer to the method's parameters. For instance:

```assembly
invoke-virtual {p0, v0}, Lcom/example/MyClass;->myMethod(I)V
```

Here, `p0` typically refers to the object instance on which `myMethod` is invoked (similar to Java's `this`) and `v0` is an integer parameter passed to the method. We also notice that the integer parameter of the method is `v0` and not `p1`. This occurs because Dalvik bytecode treats the `p` and `v` registers as part of the same set. Parameters can be referred to by either `p` or `v` names, as these distinctions are mainly designed to make the Smali code easier to read.

The available number of registers is declared at the beginning of the method using the `.registers` directive.  For example, `.registers 5` declares that the method uses 5 registers, both `p` (parameter) registers and `v` (local variable). 

```assembly
.method public exampleMethod(Ljava/lang/String;I)V
    .registers 5
<SNIP>
```

The alternate `.locals` directive specifies the number of non-parameter registers in the method.

```assembly
.method public exampleMethod(Ljava/lang/String;I)V
    .locals 5
<SNIP>
```

If a non-static method with one parameter declares `.registers 5`, then `p0` would be `this`, `p1` would represent the parameter, and `v0`, `v1`, and `v2` would be available for local variables. However, internally, `p0` is the same as `v4`, `p1` is the same as `v3`, `v0` is the same as `v2`, `v1` as `v1`, and `v2` as `v0`. The mapping is done in reverse order, starting from the total register count minus one for `p0`/`this`.


# Reading Hardcoded Strings
---

Sensitive information that may be accidentally or improperly stored in an Android application can encompass a wide variety of data types. During a penetration test, it is crucial to examine the application for any indicators that such data may be stored or transmitted insecurely. Below are common examples of sensitive strings that may be discovered within an Android application:

|**Title**|**Description**|
|-|-|
| `API keys` | Often used to authenticate a client app’s requests to a server. If stored insecurely, API keys can be stolen and misused by malicious actors. |
| `Database credentials` | If an application interacts with a database, it may require a username and password. These should never be stored in plain text. |
| `OAuth tokens` | Used for authenticated `communication` between the app and services like Google, Facebook, Twitter, etc. A malicious user with access to these tokens can potentially impersonate the app or user. |
| `Cryptographic keys` | Employed to encrypt and decrypt sensitive data. If a key is stored insecurely, an attacker might be able to decrypt sensitive information. |
| `Hardcoded passwords or passphrases` | These may be used to access restricted parts of the application or to enable leftover debugging functionality in production builds. |
| `Personally identifiable information (PII)` | Includes data such as names, email addresses, social security numbers, and credit card information. This type of data must be handled with strict security measures. |
| `Sensitive URLs or IP addresses` | Can reveal information about backend servers or services the application interacts with, potentially aiding in targeted attacks. |
| `Debugging information` | May include verbose error messages, stack traces, or internal implementation details that can assist an attacker in understanding or exploiting the app. |

When conducting a security review or penetration test, one should always look for these sensitive pieces of information and recommend secure storage practices. This includes using encryption, storing the data on secure servers, and accessing it through secure connections when necessary.

---
## Analyzing with JADX and APKTool

For Android application static analysis, understanding the underlying Java code is crucial. JADX (Java Decompiler for Android) is a popular open-source tool for decompiling Android applications. It takes APKs and converts them back into readable Java source code. While the decompiled output is not identical to the original source code, it provides a representation close enough to analyze the application's behavior and logic. JADX offers several key features that support effective static analysis, including:

|**Feature**|**Description**|
|-|-|
| `File Formats` | Decompiles Dalvik bytecode to java classes from APK, dex, aar, aab, and zip files. |
| `GUI and CLI` | Provides both a GUI version (`jadx-gui`) for a more visual experience and a CLI version (`jadx`) for scripting and automation. |
| `Decoding Files` | Decodes `AndroidManifest.xml` and other resources from `resources.arsc`. |
| `Deobfuscation` | Renames obfuscated methods and variables with meaningful names to make the code easier to read. |
| `Smali` | Supports Smali representation and debugging through ADB. |
| `Other Functionalities` | Full-text search, highlighted syntax, jump to declaration, Annotation. |

It's essential to highlight the importance of JADX in understanding what an application does under the hood. Reading the decompiled code gives insights into potential vulnerabilities, logic flaws, or suspicious behaviors that might not be visible just by examining the application's behavior. At this point, It is worth mentioning that despite all these features JADX provides, it won't allow code editing and recompilation. As we mentioned earlier, JADX is a CLI tool, but it also provides a GUI, which is the one that we will be using in this section. Below, we will see various examples that will give us a better image of what we can do with this tool, while in some examples, we will also use APKTool.

#### Reading Strings from Source Code

The `res`, `smali`, and `libs` directories often contain files with hardcoded strings, making them a logical starting point for our examination. These common directories can be analyzed using tools like JADX and APKTool. JADX is available for download from its official [Github repository](https://github.com/skylot/jadx). On Debian-based Linux distributions, JADX-GUI can be installed and launched using the following commands. 

```shell
sudo apt upgrade
sudo apt update
sudo apt install jadx
jadx-gui /full/path/to/myapp.apk
```

![Code editor displaying Java source code for MainActivity class in an APK. Includes methods onCreate and sendPost, with syntax highlighting and a file tree on the left.](images/module-221-011.png)

In the image above, we have started JADX-GUI and loaded the `myapp.apk`. As we can see in the left-side menu, under the `Source code` -> `com` -> `example.myapplication`, there is the decompiled code of the `MainActivity`. Examination of the app's source code reveals a login functionality over an HTTP post request. In line 58, we see the forgotten hardcoded password `tempDebuggingPassword`, which is left there for debugging purposes. Hardcoded strings like this must be removed from production applications.

Let's walk through how to retrieve this hardcoded information using `APKTool`. First, we'll decompile and decode the APK file.

```shell
apktool d myapp.apk

I: Using Apktool 2.7.0 on myapp.apk
I: Loading resource table...
I: Decoding AndroidManifest.xml with resources...
I: Loading resource table from file: /Users/bertolis/Library/apktool/framework/1.apk
I: Regular manifest package...
I: Decoding file-resources...
I: Decoding values */* XMLs...
I: Baksmaling classes.dex...
I: Copying assets and libs...
I: Copying unknown files...
I: Copying original files...
I: Copying META-INF/services directory
```

A directory called `myapp` is created containing all the decoded resources and the Smali representation of the source code. As a first step, we could run the `grep` command searching for keywords like the following.

```shell
grep -Rnw './myapp' -e 'password'

<SNIP>
./smali/com/example/myapplication/MainActivity.smali:106:    const-string v0, "password"
./smali/com/example/myapplication/MainActivity$2.smali:97:    const-string v3, ". Debug password: tempDebuggingPassword"
```

The above command revealed the `Debug password: tempDebuggingPassword`, which we found earlier in the `MainActivity` within the decompiled source code with JADX-GUI. Another key-word example could be:

```shell
grep -Rnw './myapp' -e 'api_key'

./res/values/public.xml:3560:    <public type="string" name="api_key" id="0x7f0f001d" />
./res/values/strings.xml:32:    <string name="api_key">12345678-ABCD-EFGH-IJKL-1234567890AB</string>
./smali/com/example/myapplication/R$string.smali:19:.field public static final api_key:I = 0x7f0f001d
```

The command above revealed the key-value pair `12345678-ABCD-EFGH-IJKL-1234567890AB`, an API key stored in the `Strings.xml`. The key-words `password` and `api_key` are common names used while developing apps. The above commands will save us time while enumerating the app, and often reveal common mistakes. Our next move is to search the decoded files manually for additional hardcoded strings or any other sensitive information. When decompiling an APK with APKTool, the generated Smali files will be stored in the directory `smali`, and more specifically, in our case, under `./myapp/smali/com/example/myapplication/`. Listing the content of this directory reveals the following.

```shell
ls -l ./myapp/smali/com/example/myapplication/

total 120
-rw-r--r--  1 bertolis  bertolis   619 Sep  6 20:22 BuildConfig.smali
-rw-r--r--  1 bertolis  bertolis  2575 Sep  6 20:22 MainActivity$1.smali
-rw-r--r--  1 bertolis  bertolis  4806 Sep  6 20:22 MainActivity$2.smali
-rw-r--r--  1 bertolis  bertolis  4216 Sep  6 20:22 MainActivity.smali
-rw-r--r--  1 bertolis  bertolis   855 Sep  6 20:22 R$color.smali
-rw-r--r--  1 bertolis  bertolis   629 Sep  6 20:22 R$drawable.smali
-rw-r--r--  1 bertolis  bertolis   712 Sep  6 20:22 R$id.smali
-rw-r--r--  1 bertolis  bertolis   550 Sep  6 20:22 R$layout.smali
-rw-r--r--  1 bertolis  bertolis   609 Sep  6 20:22 R$mipmap.smali
-rw-r--r--  1 bertolis  bertolis  1794 Sep  6 20:22 R$string.smali
-rw-r--r--  1 bertolis  bertolis   554 Sep  6 20:22 R$style.smali
-rw-r--r--  1 bertolis  bertolis   675 Sep  6 20:22 R$xml.smali
-rw-r--r--  1 bertolis  bertolis   696 Sep  6 20:22 R.smali
drwxr-xr-x  3 bertolis  bertolis    96 Sep  6 20:22 databinding
```

Reading the content of one of the `"MainActivity"` files will reveal the Smali representation of the source code from `MainActivity.java`(which contains the hardcoded string we found earlier). In this case, it is the `MainActivity$2.smali`.

```shell
cat ./myapp/smali/com/example/myapplication/MainActivity\$2.smali

<SNIP>
    move-result-object v3
    invoke-virtual {v3}, Lokhttp3/ResponseBody;->string()Ljava/lang/String;
    move-result-object v3
    invoke-virtual {v1, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    const-string v3, ". Debug password: tempDebuggingPassword"
    invoke-virtual {v1, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
```

In this directory, we can also find the Smali representation for all of the application's activities and classes.

#### Reading Strings from strings.xml

In line 52, we can also see the `R.string.login_url` integer. Breaking it down, we should know several things: the `R.java` file contains the IDs of all the resources in the `res/` directory, `string` is a static class within `R` that provides references to string resources defined acrossthe project, and `login_url` is the ID given to a specific string resource. With the string's ID, we can proceed to search inside the strings.xml file, where the hardcoded strings are typically kept in Android apps. Navigating to the `Resources` -> `resources.arsc` -> `res` -> `values` -> `strings.xml`, we can see the following content.

![Code editor displaying strings.xml file with various string resources, including API key, backend server URL, and login URL. File tree on the left shows project structure.](images/module-221-012.png)

Using `Control+F` or `Command+F`, we can search using the ID of the string. In the above image we see the value `http://10.10.10.10/login`, which represents the server's IP and a login page that can be further enumerated. Other sensitive information like the `crypto_key`, `database_password`, and `api_key`, are also stored in this file. In production applications, sensitive strings like these should never be stored directly within `strings.xml`—or any other resource file—without proper encryption or obfuscation.

APKTool can extract the `strings.xml` file, typically located under the `./myapp/res/values` directory. The `res` directory contains various application resources, including layouts, images, and other static files. It also includes subdirectories such as `values` and `xml`, which store resource definitions and configuration data. Upon examining the `./myapp/res/values/strings.xml `file, we can identify hardcoded string values referenced in the application’s code via the `R.java` class.

```shell
cat ./myapp/res/values/strings.xml

<SNIP>
    <string name="api_key">12345678-ABCD-EFGH-IJKL-1234567890AB</string>
    <string name="app_name">EvilBank</string>
    <string name="backend_server_url">http://evilBank.com/api/</string>
    <string name="bottom_sheet_behavior">com.google.android.material.bottomsheet.BottomSheetBehavior</string>
    <string name="bottomsheet_action_collapse">Collapse the bottom sheet</string>
    <string name="bottomsheet_action_expand">Expand the bottom sheet</string>
```

As we can see in the results, the API key `12345678-ABCD-EFGH-IJKL-1234567890AB` is included in this file in plaintext.

#### Reading Strings from network_security_config.xml

Moving on to examining the `xml` directory for strings won't reveal much sensitive information. Still, the file `res/xml/network_security_config.xml` will give us a good picture of the app's connections with any potential API endpoints. Therefore, this file will reveal at least a Domain Name or an IP. The following command will list its contents.

```shell
cat ./myapp/res/xml/network_security_config.xml

<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <base-config cleartextTrafficPermitted="false">
        <trust-anchors>
            <certificates src="system" />
            <certificates src="@raw/certificate" />
        </trust-anchors>
    </base-config>
    <domain-config cleartextTrafficPermitted="true">
        <domain includeSubdomains="true">192.168.1.8</domain>
    </domain-config>
</network-security-config>%
```

Reading the content of this file reveals that the app does not allow unencrypted communication (HTTP), except for communicating with the URL 192.168.1.8. Having an IP and the insight that an unencrypted connection is used, the attacking surface is getting bigger. The file also indicates that certificates stored in the system can be used for establishing the secure connection or the custom self-signed certificate specified in `<certificates src="@raw/certificate" />`. The certificate can be found in the directory `./myapp/res/raw`.

```shell
ls -l ./myapp/res/raw

total 8
-rw-r--r--  1 bertolis  bertolis  1029 Jun 15 14:55 certificate.der
```

JADX can also reveal this information by navigating `Resources` -> `res` -> `xml` -> `network_security_config.xml`.

![Code editor displaying network_security_config.xml with network security settings, including cleartext traffic permissions. File tree on the left shows project structure.](images/module-221-013.png)

#### Reading Strings from Shared Libraries

applications store their native C++ code in the directory `./myapp/lib/x86_64/`. In this example, the code is inside libmyapplication.so, and although the content of this file is compiled, hardcoded strings can still be retrieved. Using JADX to read the content of this file will not be successful because it doesn't work with native shared libraries. However, reading the content using Vim reveals the following.

```shell
vim ./myapp/lib/x86_64/libmyapplication.so
```

![Terminal output showing error messages related to DWARF encoding and malformed expressions, with references to operators and registers.](images/module-221-015.png)


Though it's hard for someone to understand the meaning of random strings when reading the content of this file, some might be pretty straightforward, like the string `hardcodedSensitiveInformation` we found in the above example.

#### Reading Strings from JS

Reading hardcoded strings from a web-based Android application can be done using both JADX and APKTool. Web-based apps store their code inside `.js` files under the `assets` directory. Navigating to `Resources` -> `Assets` -> `js` in JADX, we see the file `script.js` containing the following code.

![Code editor displaying script.js with JavaScript code for handling login button click, sending POST request, and logging success or error. File tree on the left shows project structure.](images/module-221-014.png)

The code above exposes the hardcoded URL `http://192.178.5.178/login` and the plaintext password `tempDebuggingPassword`. These findings can also be obtained using APKTool, which decompiles the application and allows direct inspection of the `./myapp/assets/js/script.js` file.

```shell
cat ./myapp/assets/js/script.js

document.getElementById('loginButton').onclick = function() {
    var username = document.getElementById('username').value;
    var password = document.getElementById('password').value;

    fetch('http://192.168.5.178/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
    })
    .then(response => response.json())
    .then(data => {
        console.log('Success:', data, ". Debug password: tempDebuggingPassword");
    })
    .catch((error) => {
        console.error('Error:', error);
    });
};
```


# Bad Cryptography Implementation
---

Ensuring the security and privacy of user data in modern Android applications is paramount. One critical aspect of security is the correct implementation of cryptography. Bad cryptography implementation can lead to numerous vulnerabilities, paving the way for attackers to exploit the system and compromise sensitive data. In Android applications, this can be manifested in several ways, including the use of:

|**Bad Cryptography Implementation Ways**|
|-|
| `Outdated cryptographic algorithms.` |
| `Hardcoding keys.` |
| `Improper storage of keys.` |
| `Not utilizing secure random number generators.` |


Poor cryptographic practices can have far-reaching consequences. Users may suffer data loss, identity theft, or financial fraud, while for businesses, bad cryptography can result in the loss of customer trust, legal repercussions, and substantial financial losses. Preventing bad cryptography implementations starts with adhering to well-established cryptographic standards and principles. Developers should use up-to-date cryptographic libraries widely recognized by the security community, avoid hardcoding cryptographic keys, and store keys securely using hardware-backed keystores available in Android.

Static analysis is a powerful method for identifying and preventing poor cryptographic practices. By analyzing source code without executing the application, developers can detect the use of weak algorithms, hardcoded keys, or insecure storage mechanisms. While static analysis is commonly used in penetration testing, integrating it into the development lifecycle promotes a proactive security mindset and helps catch issues early.

Understanding and identifying bad cryptography implementations is essential in safeguarding Android applications from various security threats. In the following example, we will go through the process of identifying and exploiting bad cryptography implementation of an Android application.

---
## Exploiting Bad Cryptography Implementation

Let's connect to our Android Virtual Device and install the app using `ADB`.

<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b> Note:</b> The "adb connect" command is only required when attempting to connect to a remote android device. 
</div>


```shell
adb connect
adb install myapp.apk

Performing Streamed Install
Success
```

The following features a chat application where users can send and receive messages. On the left corner, we can tap the `Configure IP Address` to connect to the application's server. A pop-up window will allow us to fill in this information.

![ChatApp configuration screen for IP address and port, showing '94.237.49.182' and '46621'. Options: Cancel, OK.](images/module-221-017.png)

As the application implies, the chat is end-to-end encrypted, which means it should be impossible for someone else to read it. As we can see in the following screenshot, the app allows the user to chat with a bot.

![ChatApp screen with end-to-end encryption. Message: 'Welcome to ChatApp. Automated message. Functionality under construction.' Input field with 'hello' and Send button.](images/module-221-016.png)

Let's read the application's source code and see how it works. We can open this application with JADX by providing the complete file path to the APK.

```shell
jadx-gui /path/to/chatapp.apk
```

![Code editor displaying MainActivity.java with a method sendToServer, using OkHttpClient to post data to a server URL. File tree on the left shows project structure.](images/module-221-022.png)

The application seems to have only one activity: `MainActivity`. Looking at the `MainActivity` under the `Source code` -> `com` -> `hackthebox.chatapp`, we can find hardcoded the URL `http://192.168.1.122:8000/message` that the app uses to communicate with the server. Looking further in the source code reveals the methods `encrypt` and `decrypt`.

![Java code showing encrypt and decrypt methods using AES/CBC/PKCS5Padding. Includes cipher initialization and Base64 encoding/decoding.](images/module-221-021.png)

These methods use the `AES` cryptographic algorithm to encrypt and decrypt the messages sent and received. AES is a symmetric encryption algorithm that operates on fixed-size blocks of data (128 bits for AES) using cryptographic keys of 128, 192, or 256 bits in length. In this example, AES uses the CBC (Cipher Block Chaining) mode of operation, in which each plaintext block is XORed with the previous ciphertext block before being encrypted with the AES algorithm. The first block, having no previous ciphertext block, is XORed with a special block called the Initialization Vector (IV), which is usually random. That means that if we know the encryption algorithm, the encryption key, and the IV, we can decrypt any potentially encrypted sensitive information stored in the app.

Looking closer at the method `encrypt,` we can see the `R.string.secret_key` and `R.string.initialization_vector`. This indicates that the key and IV are retrieved from the `strings.xml` in order for the encryption to happen. Reading the content of the `strings.xml` file reveals the encryption key `z5sR2v8y*AqKl7w!`.

![XML snippet showing string resources: clear text, back, secret key, and side sheet title.](images/module-221-020.png)

A few lines below, the IV `p0o9i8u7y6t5r4e3` also appears.

![XML snippet showing string resources: dialog icon, initialization vector, and tab description.](images/module-221-019.png)

Further reading shows how the app stores messages in a local database:

![Java code for saving messages to a database using SQLiteOpenHelper. Includes DatabaseHelper class with constants, onCreate, and onUpgrade methods for managing 'encrypted_messages' table.](images/module-221-018.png)

Let’s enumerate the app’s local storage via `ADB`. First, gain root shell access:

```shell
adb root
adb shell

emu64x:/ #
```

Next, we find application's package name. While the app is running, we issue the following command.

```shell
emu64x:/ # pm list packages | grep chatapp   

package:com.hackthebox.chatapp
```

Now that we know the application's package name, let's list the content of its local directory.

```shell
emu64x:/ # ls -l /data/data/com.hackthebox.chatapp/

total 24
drwxrws--x 2 u0_a227 u0_a227_cache 4096 2023-09-13 16:13 cache
drwxrws--x 2 u0_a227 u0_a227_cache 4096 2023-09-14 16:38 code_cache
drwxrwx--x 2 u0_a227 u0_a227       4096 2023-09-13 16:19 databases
```

The above command reveals the subdirectory `databases`. Listing its contents, we see the database `messages.db`.

```shell
emu64x:/ # ls -l /data/data/com.hackthebox.chatapp/databases/     

total 28
-rw-rw---- 1 u0_a227 u0_a227 20480 2023-09-14 16:40 messages.db
-rw-rw---- 1 u0_a227 u0_a227     0 2023-09-14 16:40 messages.db-journal
```

Fortunately, AVD has `sqlite3` preinstalled. Let's try to list the tables of this database using the instruction `.tables` in the `sqlite3` client.

```shell
emu64x:/ # sqlite3  /data/data/com.hackthebox.chatapp/databases/messages.db

SQLite version 3.32.2 2021-07-12 15:00:17
Enter ".help" for usage hints.
sqlite> .tables
android_metadata    encrypted_messages
```

This reveals the table `encrypted_messages`. Finally, we can issue the following query to list the entries of this table.

```sqlite
sqlite> select * from encrypted_messages;

1|cTI/ewGOxoi+COl9gbceJGU7pEtLgbn9dAGCO3bkJaA=
|OUTGOING
2|i86d39WVaIHcU/Drli+uAJwsGP76I5VkN3pfpsJ1jqI=|INCOMING
3|HXnPXiKgrqqGrgjzRkEiAw==
|OUTGOING
4|Je7FNN9AbbMQ6vwP+vGyGD6GHcHec11ws7Yciovnw5GWCo85ETVIxRgedAmnH4petYowGtvEmnsLQRzC3PhH8pIBCTfHun1hjcBI+Vl2N8nxH3vwHYX+2nMhxlkjQAnTaqws/pRaTKEsxJ6LkzTxArGwHAwXkxi1IXFxiOahSn2pgPNvV1CsEK1CO5PDyczH|INCOMING
```

The database contains the encrypted conversations generated by the application. By combining the information previously discovered through source code analysis—specifically the encryption key, algorithm, and initialization vector—we can attempt to decrypt these messages. To do so, we will create the following Android application that performs the decryption.

```java
package com.example.myapplication;

import android.os.Bundle;
import android.util.Base64;
import android.util.Log;
import androidx.appcompat.app.AppCompatActivity;
import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.security.spec.AlgorithmParameterSpec;
import javax.crypto.Cipher;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;

public class MainActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        String secretKey = "z5sR2v8y*AqKl7w!";
        String initializationVector = "p0o9i8u7y6t5r4e3";

        String[] encryptedMessages = {
                "cTI/ewGOxoi+COl9gbceJGU7pEtLgbn9dAGCO3bkJaA=",
                "i86d39WVaIHcU/Drli+uAJwsGP76I5VkN3pfpsJ1jqI=",
                "HXnPXiKgrqqGrgjzRkEiAw==",
                "Je7FNN9AbbMQ6vwP+vGyGD6GHcHec11ws7Yciovnw5GWCo85ETVIxRgedAmnH4petYowGtvEmnsLQRzC3PhH8pIBCTfHun1hjcBI+Vl2N8nxH3vwHYX+2nMhxlkjQAnTaqws/pRaTKEsxJ6LkzTxArGwHAwXkxi1IXFxiOahSn2pgPNvV1CsEK1CO5PDyczH"
        };

        for (String encryptedMessage : encryptedMessages) {
            try {
                String decryptedMessage = decrypt(encryptedMessage, secretKey, initializationVector);
                Log.d("Decrypted Message", decryptedMessage);
            } catch (Exception e) {
                Log.e("Decryption Error", "Error while decrypting", e);
            }
        }
    }

    public static String decrypt(String cipherText, String key, String iv) throws Exception {
        byte[] cipherData = Base64.decode(cipherText, Base64.DEFAULT);
        byte[] keyData = key.getBytes(StandardCharsets.UTF_8);
        byte[] ivData = iv.getBytes(StandardCharsets.UTF_8);

        Cipher cipher = Cipher.getInstance("AES/CBC/PKCS5Padding");
        Key secretKeySpec = new SecretKeySpec(keyData, "AES");
        AlgorithmParameterSpec ivSpec = new IvParameterSpec(ivData);
        cipher.init(Cipher.DECRYPT_MODE, secretKeySpec, ivSpec);

        byte[] decryptedData = cipher.doFinal(cipherData);
        return new String(decryptedData, StandardCharsets.UTF_8);
    }
}
```

Running the above app in Android Studio will decrypt and print the following messages in the `Logcat` window.

![Chat messages: 'hey, how are you doing?', 'Hello, I am doing good.', 'hello'. Automated message: 'Welcome to the ChatApp. This functionality is under construction.'](images/module-221-025.png)

Another useful way of decrypting the above messages is using the [CyberChef](https://gchq.github.io/CyberChef/). From the left side menu, we select `From base64` to convert the cyphertext from base64 string to raw bytes.

![Interface for Base64 decoding. Operations list on the left, 'From Base64' recipe in the center, input text on the right, and decoded output below.](images/module-221-024.png)

Then, we remove the `From Base64` and select the `AES Decrypt` on the left side menu. Next, we configure the parameters with the key and the IV and give as an input the output we got from the `From Base64`,

![AES decryption interface with operations list on the left. Recipe includes key, IV, and CBC mode. Input text on the right, output shows 'Hello, I am doing good.'](images/module-221-023.png)

The cyphertext is successfully decrypted, and both approaches work.


# Reversing Hybrid Apps
---

Android applications can be categorized into three main types: native apps, which are built using platform-specific languages like Java or Kotlin; web apps, which run in a browser and are typically built with HTML, CSS, and JavaScript; and hybrid apps, which combine elements of both and often utilize WebViews to render web content within a native container. Hybrid apps are often developed using HTML, CSS, and JavaScript through frameworks that leverage WebViews. In this example, we will focus on applications built with React Native, a widely-used open-source framework developed by Facebook. React Native enables developers to build cross-platform mobile applications using JavaScript and React, allowing them to maintain a single codebase for both Android and iOS platforms.

Using JADX to analyze the source code of hybrid apps created using React Native is not sufficient on its own. JADX can decompile Java bytecode and produce Java-like pseudocode, but is unable to process the Javascript files present in Hybrid apps. Furthermore, React Native developers can utilize JavaScript obfuscator to further protect and secure the app from reverse engineering and potential tampering. Additionally, when using the [Hermes engine](https://hermesengine.dev/), the JavaScript code is transformed into Hermes bytecode—a more compact and optimized format—adding a layer of obfuscation. In React Native applications, the JavaScript code is typically bundled into a file named `index.android.bundle`, which becomes the primary focus of analysis in this section.

---
## Reading Minified JS Code

The following app is created using React Native, and once it's started, the user can see a login screen.

![Myapp login screen with fields for username and password, a login button, and a link to configure IP address.](images/module-221-026.png)

Let's decompile APK and read the application's source code.

```shell
jadx-gui ~/myapp.apk
```

![Code editor displaying MainActivity.java for AwesomeProject, extending ReactActivity. Includes methods getMainComponentName and createReactActivityDelegate. File tree on the left shows project structure.](images/module-221-028.png)

The `MainActivity` and `MainApplication` classes in React Native projects serve as bridges between the native Android environment and the JavaScript runtime. They are responsible for initializing and configuring the essential settings and components required for the React Native framework to function properly within the Android application. By navigating to `Source code` -> `Resources` -> `assets` -> `index.android.bundle`, we can access the bundled JavaScript code, as shown below.

![Code editor displaying index.android.bundle with JavaScript code for a React Native app. File tree on the left shows project structure.](images/module-221-027.png)

When React Native builds the app, the Javascript code undergoes a minification process to reduce its size. This includes removing whitespace, renaming variables to shorter names, and performing other optimizations to decrease the file size. Although one could search for hardcoded strings, reading the application's source code requires substantial effort. To convert minified code back to a more readable form, we need to employ tools known as `beautifiers`. Such tools can be found online, like the [JSBeautifier](https://beautifier.io/) and [Pretty Print](https://www.danstools.com/javascript-beautify/). However, `index.android.bundle` is usually a large file, and it might be difficult for our web browser to display all this content effectively. On the other hand, command line tools like `js-beautify` can act more efficiently. Let's install this tool and try to read the content of the file `index.android.bundle`.

```shell
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.2/install.sh | bash
source ~/.bashrc
nvm install node
npm -g install js-beautify

added 53 packages in 2s

13 packages are looking for funding
  run `npm fund` for details
```

And of course, we will use APKTool to extract the files from the APK file.

```shell
apktool d myapp.apk

I: Using Apktool 2.7.0 on myapp.apk
I: Loading resource table...
I: Decoding AndroidManifest.xml with resources...
I: Loading resource table from file: /Users/bertolis/Library/apktool/framework/1.apk
I: Regular manifest package...
I: Decoding file-resources...
I: Decoding values */* XMLs...
I: Baksmaling classes.dex...
I: Copying assets and libs...
I: Copying unknown files...
I: Copying original files...
```

Once files are extracted, we can run the following command to "beautify" the content of the minified JS code.

```shell
js-beautify myapp/assets/index.android.bundle -o beautified_index.android.bundle.js

beautified beautified_index.android.bundle.js
```

Even after beautification, the file contains not only the application code written by the developer, but also the bundled code from all the `node_modules` used in the project. Fortunately, in most cases, the developer-written code appears toward the end of the file. Examining the contents of the extracted bundle reveals the following snippet.

```shell
vim beautified_index.android.bundle.js
```

```javascript
x = (function() {
    var o = (0, t.default)((function*() {
        try {
            var t = yield fetch('http://10.10.10.10/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: `username=${encodeURIComponent(f)}&password=${encodeURIComponent(b)}`
            }), o = yield t.text();
            t.ok ? console.log('Login Successful:', o, '. temp_debugging_key: DebuggingPassword') : console.log('Login Failed:', o)
        } catch (t) {
            console.error('Error:', t)
        }
    }));
    return function() {
        return o.apply(this, arguments)
    }
})();
```

The above snippet indicates that this is a remote authentication function and reveals the hardcoded debug password `DebuggingPassword`.

---
## Reading Compiled JS Code

As mentioned before, React Native apps built using the Hermes engine are considered to have an extra security layer. The Hermes engine can be enabled or disabled by setting the `hermesEnabled` value to `true` or `false` accordingly under the `gradle.properties` file in an Android project.

![Code editor displaying gradle.properties with settings for AndroidX, Flipper version, architectures, and Hermes JS engine. File tree on the left shows Gradle scripts.](images/module-221-029.png)

Reading the content of the `index.android.bundle` file using JADX or APKTool isn't possible.

```shell
jadx-gui hermes.apk
```

![Code editor displaying index.android.bundle with unreadable binary content. File tree on the left shows project structure.](images/module-221-030.png)

Decompiling the APK file using APKTool and running the `file` command on the `index.android.bundle` reveals the following.

```shell
apktool d hermes.apk
cd hermes/assets/
file index.android.bundle

index.android.bundle: Hermes JavaScript bytecode, version 94
```

This indicates that the file's content is `Hermes JavaScript bytecode`, meaning it's compiled non-human readable code, while the previous file containing only minified code would return `ASCII text`. Fortunately, some tools can disassemble files compiled into Hermes VM bytecode. In this example, we will use [hermes-dec](https://github.com/P1sec/hermes-dec). Let's install it and try to decompile the `index.android.bundle` file.

```shell
pip3 install --upgrade git+https://github.com/P1sec/hermes-dec
hbc-decompiler index.android.bundle output.js

[+] Decompiled output wrote to "output.js"
```

The file is successfully decompiled. Let's now read its content.

```shell
vim output.js
```

![Code snippet showing variables for username, password, and a POST request to a login URL.](images/module-221-032.png)

Examination of the code near the end of the file reveals a POST request to the URL `https://10.10.10.10/login`. Reading a few more lines below reveals a possible remote authentication functionality that uses the hardcoded key-value pair `debug_key: tempDebuggingPassword` to authenticate the user.

![Code snippet with console logs for 'Login Failed' and 'Login Successful', including a debug key.](images/module-221-031.png)

Let's issue an HTTP request using the query parameter `debug_key` with the value `tempDebuggingPassword`. Note that although it's a POST request, the debug key is not being sent as form data.

```shell
curl -X POST 'http://10.10.10.10/login?debug_key=tempDebuggingPassword'

{
  "message": "Logged in using debug key!",
  "status": "success"
}
```

With the correct debug key identified in the source code, we successfully authenticated and gained access to the application.


# Reading Obfuscated Code
---

Obfuscation is a process used to transform an app's executable code and assets into a format that is difficult to understand when reverse engineering. While the obfuscated app remains functionally identical to the original, the underlying structure, variable names, method names, and other identifiable elements are changed to enhance the application's security. Among the most common reasons for someone to use obfuscation in their application are:

|**Reason**|**Description**|
|-|-|
| `Protect Intellectual Property` | Developers spend significant time and resources building unique features and algorithms. Obfuscating the app could help in safeguarding this intellectual property from competitors and malicious actors. |
| `Enhance Security` | Apps often contain sensitive information, such as API keys, authentication mechanisms, and proprietary algorithms. By obfuscating the code, the required reverse engineering time could be significantly increased, which eventually reduces any potential security risk. |
| `Reduce Binary Size` | Some obfuscation tools can shrink the size of the final APK, which can lead to quicker download times and reduced storage requirements. |

Even though code obfuscation can introduce maintainability issues and sometimes reduce performance overhead, it is still a preferred solution to enhance the application's security. There are several commercial and open-source tools offering code obfuscation, and below, we can find some of the most common techniques used to achieve this.

|**Technique**|**Description**|
|-|-|
| `Name Obfuscation` | This is the most common technique. Descriptive class, method, and variable names are replaced with short, meaningless names, making the code harder to read and understand. |
| `Control Flow Obfuscation` | Alters the app's control flow by introducing fake loops, bogus switch statements, and unreachable code. |
| `Repackaging` | Changes the package of a class. This disrupts the logical organization that packages provide. By rearranging existing classes into different or even entirely new package structures, the inherent context provided by a package name is lost, making it harder for someone to understand the overall organization and functionality of the decompiled code. |
| `String Encryption` | Encrypts string constants used in the app. These strings are decrypted at runtime, making static analysis more challenging. |
| `Class Encryption` | Encrypts certain classes or methods, decrypting them only when they're needed at runtime. |
| `Dummy Code Insertion` | Introduces code that doesn't affect app functionality but confuses decompilers and reverse engineers. |

The Android ecosystem provides several tools for obfuscation, the most widely used being R8 (introduced in 2018) and ProGuard (its predecessor). Both are integrated by default in Android Studio, and to enable code obfuscation, the value `minifyEnabled` must be `true` under the `Gradle Scripts` -> `build.gradle` file.

![Android build configuration with minifyEnabled set to true and ProGuard files specified.](images/module-221-033.png)

In the `Gradle Scripts` section, under the file `proguard-rules.pro`, you can specify rules to add or remove certain actions during the build process. In the example below, R8 is used. By default, R8 performs both code shrinking (removing unused or unnecessary code) and obfuscation (making the code harder to reverse-engineer).
The rules that control how this shrinking and obfuscation occurs are defined in the `proguard-rules.pro` file.

```xml
# Prevent obfuscation of field names, but allow obfuscation of class and method names
-keep,allowobfuscation class * {
    !private *;
}

-dontoptimize
-dontusemixedcaseclassnames
-dontskipnonpubliclibraryclasses
-verbose
-repackageclasses 'a.b'
-dontwarn javax.lang.model.element.Modifier
```

---
## Following the Control Flow of an Obfuscated App

In this example, we will examine an application created with Android Studio using the embedded R8 code shrinker. While reading the obfuscated code, we will try to understand and follow the flow of the method calls in the app and see if we can find any useful or sensitive information. For this example, we will also compare the pseudocode provided by JADX with the original app's source code in Android Studio. The following is a simple app simulating an app store that provides the user with a button to buy a product.

![App screen with "MyAppstore" title and "Purchase Product" button.](images/module-221-034.png)

Let's use JADX to decompile the APK and read its source code.

```shell
jadx-gui myapp.apk
```

Under `Source code` -> `com` -> `hackthebox.myapp`, we can see the `MainActivity` class.

![Code editor showing Android project structure with MainActivity class extending e, implementing OnClickListener.](images/module-221-043.png)

Reading the source code of the `MainActivity` class reveals the `onClick(View view)` method, which is most likely the `purchase product` button. Also, its content seems to call the method `a()` of the class/object `d()` in the line `new d(mainActivity, mainActivity.M).a();`. Having a look at the original app's source code reveals that the `onClick()` method will create the object `UserActionHandler`, which takes two parameters and then calls the method `handleUserAction()`.

![Code snippet for setting an OnClickListener on a button, creating a UserActionHandler to handle user actions.](images/module-221-042.png)

There is a high probablity that the method call `d(mainActivity, mainActivity.M).a();`—revealed in JADX—and the method call `actionHandler.handleUserAction();` in the original source code are the same. Let's double-click on the method `a()` in JADX to see where this method is created in the code.

![Constructor and method in Java class d, initializing context and variable aVar, and calling method a().](images/module-221-041.png)

This will redirect us to the class `d{}`, revealing the method `a()` at the end of the file. Following the flow on Android Studio by holding alt and clicking on the `handleUserAction()` method also reveals the following snippet.

![Method handleUserAction fetching product from API, with onProductFetched callback creating RequestPreparer.](images/module-221-040.png)

This, in turn, calls the method `productManager.fetchProductFromAPI()`. Likewise, the code in JADX also appears to make a call at the method `b.a(this.f1816a, new a())`. Let's follow the method call again by double-clicking on the method `a()`.

![Java interface d with methods a and b. Method a initializes with context and URL, using dVar.](images/module-221-039.png)

This leads us to the method `a()` of the class `a{}`, which looks like it makes a request to the URL `https://10.10.10.10/products/1`. This URL is passed as a parameter to the method `c()`, which, in turn, on double-clicking it, will lead us to the following snippet of code within the same class.

![Java class c extends et0, with constructor initializing variables. Overrides method to return a map with an authorization header.](images/module-221-038.png)

In the above method `c()`, we can see that a value with the name `api_key` is also put in a HashMap object, along with other values. Back in JADX, this value is returned by the method `j1.a()`. Having a quick look at the original app's source code, we can confirm that we are following the intended flow of the app.

![Method fetchProductFromAPI sends a GET request to a URL, parses JSON response for product name and price, handles errors, and sets authorization headers.](images/module-221-037.png)

The equivalent `j1.a("api_key")` method seems to be the `ActionCoordinator.authGet("api_key")` one. Double-clicking on the `j1.a()` redirects us to the instance of this method, indicating that we are on the right path.

![Java class j1 with static method a returning a value based on string comparison with "api_key".](images/module-221-036.png)

Finally, we can conclude that a string comparison occurs, comparing the name `api_key` with the name returned from the method `f190a.a()`. Let's double-click again on the `a()` method and check if we can read any potential key-value pairs.

![Java class z5 with method a returning a long string value.](images/module-221-035.png)

Eventually, the method `z5.a()` reveals the key `xmjPceil0E5ekn6QisfF1XLVSxq3n7HkfK9duVJxaqLPxZ4eB9EiYacvgswubvKZ`.


# Deobfuscating Code
---

In the previous section, we explored how to manually analyze obfuscated code by tracing method calls and control flow to better understand an application's behavior and uncover potential security issues. While obfuscation can obscure variable names, method structures, and logic, it does not render the code entirely unreadable. With time and effort, it's often possible to reconstruct the program's functionality—even in heavily obfuscated apps.

In this section, we shift our focus to deobfuscation, the process of reversing obfuscated code to make it more readable. Rather than manually inspecting every line, we will showcase tools and techniques that automate parts of this process, particularly for reversing string obfuscation. These methods can significantly reduce the time and complexity involved in analyzing protected applications, especially those using open-source libraries to obfuscate their code.

---
## Deobfuscating With Tools

In this example, we will analyze the code of an application that has been obfuscated using an open-source library to conceal sensitive hardcoded strings. This is an application with a single screen that can purchase a product.

![App screen with "MyAppstore" header and "Purchase Product" button.](images/module-221-044.png)

Let's use JADX to decompile the application.

```shell
jadx-gui myapp.apk
```

![Project structure with MainActivity class extending AppCompatActivity, initializing ProductManager, and setting an OnClickListener to handle user actions.](images/module-221-048.png)

Reading the content of the `MainActivity` reveals the button `R.id.purchaseButton`. Double-clicking the `UserActionHandler` method inside the `onClick()` method reveals the `UserActionHandler` class. Continuing to trace the code as in the previous example leads us to the `Authenticator` class.

![Java class Authenticator with a static final API_KEY and method getAPIKey returning a string from Deobfuscator.](images/module-221-047.png)

The variable `API_KEY` indicates that the app uses an API key to connect with the remote server. As we have seen in previous sections, storing API keys insecurely could lead to unauthorized access to critical systems, data breaches, financial losses, and more. Upon closer examination, we see that the value of the API is not readable and the string is obfuscated. The `Deobfuscator$myapp$app.getString()` method seems to be returning the original value of the obfuscated string, and the line `import org.lsposed.lsparanoid.Deobfuscator$myapp$app;` at the top of the class indicates the obfuscation library. Searching online for `org.lsposed.lsparanoid` reveals the following as the first result.

![Google search results for "org.lsposed.lsparanoid" showing a GitHub link to LSParanoid, a string obfuscator for Android.](images/module-221-046.png)

According to the project description, this is a string obfuscator for Android applications called [LSParanoid](https://github.com/LSPosed/LSParanoid/tree/master). Searching online for a tool to deobfuscate the app's strings reveals the following:

![Google search result for "LSParanoid deobfuscator" showing a GitHub link to a script for deobfuscating apps obfuscated with LSParanoid.](images/module-221-045.png)

The first result is a GitHub project named [paranoid-deobfuscator](https://github.com/giacomoferretti/paranoid-deobfuscator), a tool specifically designed to reverse string obfuscation in apps protected with `Paranoid` or `LSParanoid`. To download and install the tool, we can issue the following commands.

<div class="alert alert-primary fade show" role="alert">
  <i class="mdi mdi-information-outline mr-2"></i> <b> Note:</b> Newer versions of paranoid-deobfuscator have problems with applications containing multiple getString methods, so for this exercise we will use version 2.0.1.
</div>


```shell
wget https://github.com/giacomoferretti/paranoid-deobfuscator/archive/refs/tags/v2.0.1.zip
unzip v2.0.1.zip
cd paranoid-deobfuscator-2.0.1
python -m venv .venv
source .venv/bin/activate
pip install "numpy==1.26.0"
```

Once it's installed, we'll decompile the app using APKTool.

```shell
apktool d myapp.apk
```

Now, let's try to deobfuscate the source code by running `paranoid_deobfuscator` as a python module. 

```shell
python -m paranoid_deobfuscator -v myapp
```

Finally, we'll build the app using APKTool and read the content of the `Authenticator` class using JADX.

```shell
apktool b myapp
jadx-gui myapp/dist/myapp.apk
```

![Java class Authenticator with a static final API_KEY and method getAPIKey returning the key.](images/module-221-051.png)

The API key `xmjPceil0E5ekn6QisfF1XLVSxq3n7HkfK9duVJxaqLPxZ4eB9EiYacvgswubvKZ` is successfully deobfuscated.

---
## Deobfuscating Manually

Relying on tools to deobfuscate an application's code isn't always feasible. Thus, learning to do it manually will increase your chances of success. In the following example, we will analyze the source code of an Android app to understand the obfuscation technique in use and manually construct a deobfuscation script. The functionality of this app mirrors that of the previous example.

Examining the `Authenticator` class reveals the line `private static final String API_KEY = Deobfuscator$myapp$app.getString(-280514339328L);`, which was shown in an earlier screenshot. This indicates that the API key is retrieved through a call to the `getString(-280514339328L)` method found in the `Deobfuscator$myapp$app` class. To investigate further, we'll double-click on the `getString()` method to inspect its implementation.

![Java class Deobfuscator$myapp$app with a static string array chunks and method getString returning a string using DeobfuscatorHelper.](images/module-221-050.png)

The `Deobfuscator$myapp$app` class contains the method `getString(),` which takes one argument, the variable `long j`. This is the value `-280514339328L` that is passed as a parameter when the method is called, likely representing an identifier or key. Inside this method, we can see that there is another method, `DeobfuscatorHelper.getString(j, chunks)`. The values passed when this method is called are `j`—which we identified a moment ago—and `chunks`, which seems to be the obfuscated string (API key). Let's double-click on the `getString(j, chunks)` method to examine the `DeobfuscatorHelper` class.

![Java class DeobfuscatorHelper with method getString using randomization and bitwise operations to process a string array.](images/module-221-049.png)

This class contains the method `getString(long j, String[] strArr)`, which is called from the previous class and receives the identifier `-280514339328L` and the obfuscated string as parameters. Inside the method, we notice the following two lines.

```java
long next = RandomHelper.next(RandomHelper.seed(4294967295L & j));
long next2 = RandomHelper.next(next);
```

These lines use a helper class `RandomHelper` to generate random values based on the input `j`. Reading the rest of the method, we can tell that it is designed to extract and decode strings from the array of obfuscated strings (`strArr`) and eventually return the original string based on the identifier. Let's also look at the `RandomHelper` class by double-clicking on it.

![Java class RandomHelper with methods for bitwise rotation, seeding, and generating random numbers using bitwise operations.](images/module-221-052.png)

Now that we know how the deobfuscation mechanism works, we can build a script in Java to deobfuscate the API key. One approach is to copy-paste the code of the JADX classes `Deobfuscator$myapp$app` and `DeobfuscatorHelper` locally. If this method does not work, we can pull these classes directly from the official GitHub [repository](https://github.com/LSPosed/LSParanoid/tree/master/core/src/main/java/org/lsposed/lsparanoid). For this example, we'll go with the second approach. Below is the class `DeobfuscatorHelper`.

```java
public class DeobfuscatorHelper {
  public static final int MAX_CHUNK_LENGTH = 0x1fff;

  private DeobfuscatorHelper() {
    // Cannot be instantiated.
  }

  public static String getString(final long id, final String[] chunks) {
    long state = RandomHelper.seed(id & 0xffffffffL);
    state = RandomHelper.next(state);
    final long low = (state >>> 32) & 0xffff;
    state = RandomHelper.next(state);
    final long high = (state >>> 16) & 0xffff0000;
    final int index = (int) ((id >>> 32) ^ low ^ high);
    state = getCharAt(index, chunks, state);
    final int length = (int) ((state >>> 32) & 0xffffL);
    final char[] chars = new char[length];

    for (int i = 0; i < length; ++i) {
      state = getCharAt(index + i + 1, chunks, state);
      chars[i] = (char) ((state >>> 32) & 0xffffL);
    }

    return new String(chars);
  }

  private static long getCharAt(final int charIndex, final String[] chunks, final long state) {
    final long nextState = RandomHelper.next(state);
    final String chunk = chunks[charIndex / MAX_CHUNK_LENGTH];
    return nextState ^ ((long) chunk.charAt(charIndex % MAX_CHUNK_LENGTH) << 32);
  }
}
```

Let's also create the class `RandomHelper`.

```java
public class RandomHelper {
  private RandomHelper() {
    // Cannot be instantiated.
  }

  public static long seed(final long x) {
    final long z = (x ^ (x >>> 33)) * 0x62a9d9ed799705f5L;
    return ((z ^ (z >>> 28)) * 0xcb24d0a5c88c35b3L) >>> 32;
  }

  public static long next(final long state) {
    short s0 = (short) (state & 0xffff);
    short s1 = (short) ((state >>> 16) & 0xffff);
    short next = s0;
    next += s1;
    next = rotl(next, 9);
    next += s0;

    s1 ^= s0;
    s0 = rotl(s0, 13);
    s0 ^= s1;
    s0 ^= (s1 << 5);
    s1 = rotl(s1, 10);

    long result = next;
    result <<= 16;
    result |= s1;
    result <<= 16;
    result |= s0;
    return result;
  }

  private static short rotl(final short x, final int k) {
    return (short) ((x << k) | (x >>> (32 - k)));
  }
}
```

Finally, let's create a `Main.java` class to initialize the necessary values.

```java
public class Main {
    public static void main(String[] args) {
        long key = -280514339328L;
        String[] chunks = { "\uffbf\ub795\u17a0\u6064\ud99e\u9a6e\ua1ab\u6067\ud9a2\u9a3d\ua18b\u603b\ud9ab\u9a66\ua1a0\u6038\ud99f\u9a64\ua1bd\u6068\ud988\u9a3c\ua196\u6042\ud998\u9a5e\ua1b6\u607f\ud9fd\u9a63\ua1f9\u6046\ud9a5\u9a6b\ua185\u6037\ud9aa\u9a78\ua198\u6044\ud9b6\u9a6c\ua1bf\u6042\ud99e\u9a75\ua194\u603a\ud9ab\u9a4f\ua1f7\u604b\ud9a7\u9a54\ua1af\u606d\ud9b8\u9a6a\ua1bd\u6079\ud9bb\u9a6f\ua1b8\u6045\ud994\uffbf\ub795\u17a0\u6064\ud99e\u9a6e\ua1ab\u6067\ud9a2\u9a3d\ua18b\u603b\ud9ab\u9a66\ua1a0\u6038\ud99f\u9a64\ua1bd\u6068\ud988\u9a3c\ua196\u6042\ud998\u9a5e\ua1b6\u607f\ud9fd\u9a63\ua1f9\u6046\ud9a5\u9a6b\ua185\u6037\ud9aa\u9a78\ua198\u6044\ud9b6\u9a6c\ua1bf\u6042\ud99e\u9a75\ua194\u603a\ud9ab\u9a4f\ua1f7\u604b\ud9a7\u9a54\ua1af\u606d\ud9b8\u9a6a\ua1bd\u6079\ud9bb\u9a6f\ua1b8\u6045\ud994"
        };
        String result = DeobfuscatorHelper.getString(key, chunks);
        System.out.println(result);
    }
}
```

In the above snippet, the line `long key = -280514339328L` contains the identification number of the obfuscated string that we can get from the class `Authenticator` when the `Deobfuscator$myapp$app.getString(-280514339328L)` method is called.

![Java class Authenticator with a static final API_KEY and method getAPIKey retrieving strings using Deobfuscator.](images/module-221-054.png)

The variable named `chunks` contains the obfuscated string itself, and since its characters are not visible in the `code` mode inside JADX, we have to change to `smali` mode to get the Java unicode escape sequence. The button is located at the bottom of the window in the class `Deobfuscator$myapp$app`.

![Smali code with a const-string operation assigning a long Unicode string, followed by a constructor method.](images/module-221-053.png)

Once the script is ready, we can run the following command to compile and execute it.

```shell
javac Main.java; java Main

xmjPceil0E5ekn6QisfF1XLVSxq3n7HkfK9duVJxaqLPxZ4eB9EiYacvgswubvKZ
```

The API key `xmjPceil0E5ekn6QisfF1XLVSxq3n7HkfK9duVJxaqLPxZ4eB9EiYacvgswubvKZ` has been successfully deobfuscated.


# Reversing Shared Objects
---

As we briefly discussed in the [Native Code](https://academy.hackthebox.com/module/195/section/2182) section of Android Fundamentals, Android applications sometimes include native C++ code, typically integrated through the Native Development Kit (NDK). Developers may use native code to improve performance, reduce latency, or add a layer of complexity that makes reverse engineering more difficult. When the application is compiled, any native code is packaged into shared object (.so) files within the APK.

These shared objects are susceptible to the same types of security issues we've already been investigating—such as hardcoded credentials, obfuscation logic, or exploitable flaws—only now they may be buried deeper in compiled native code. Analyzing `.so` files is therefore an important part of the broader reverse engineering process and plays a key role in advanced app analysis and malware research, which we'll explore in more detail in future modules.

While JADX is commonly used to analyze the Java code of an application, tools like [Ghidra](https://ghidra-sre.org/), [IDA Pro](https://hex-rays.com/ida-pro/) and [RADARE2](https://rada.re/n/) are preferred for examining shared objects. In our upcoming example, we'll use Ghidra to analyze the native code.

---
## Reading Strings Directly from SO Files

The following example features a weather forecast app that uses a private API key to fetch remote data and display it locally. As seen in several previous labs, uncovering hardcoded or improperly stored API keys is a recurring issue in mobile application security. If a private API key falls into the wrong hands, it can lead to a variety of damaging outcomes depending on the key’s privileges and intended use. An attacker could gain unauthorized access to backend systems, incur financial costs by abusing paid services, exfiltrate or manipulate data, disrupt service functionality, or impersonate legitimate users. The screenshot below shows the application's main screen.

![Weather app screen with input for "Athens," a "Check Weather" button, and a forecast list.](images/module-221-057.png)

The decompiled code in JADX reveals the following.

![Java class MainActivity extends AppCompatActivity, includes Button, EditText, TextView, and loads library "myapp".](images/module-221-056.png)

Reading the Java code of the app, we can understand that the shared library called `myapp` is used, and the native method `getAPIKey()` is initialized. A few lines below, we notice that there is an HTTP request to the URL `http://api.weather.org/data/2.5/weather` using the value retrieved from the native method `getAPIKey()`.

![Java method doInBackground in AsyncTask opens an HTTP connection to a weather API using a city name and API key from MainActivity.](images/module-221-055.png)

Let's check if we can retrieve the API key from the shared library. First, we'll extract the files from the APK using either APKTool or `unzip`.

```shell
unzip myapp.apk
```

This will extract the file `lib/x86_64/libmyapp.so`, which, as the name implies, is the name of the library (`myapp`) with the prefix `lib`. Issuing the `strings` command to search the file for the API key and using `grep` to filter the output (for the words `api`, `key`, or other possible combinations) unfortunately does not reveal the API key. However, another approach is to use regular expressions to filter the result. 

```shell
strings lib/x86_64/libmyapp.so | grep -E "[a-zA-Z0-9_-]{60,}"

xmjPceil0E5ekn6QisfF1XLVSxq3n7HkfK9duVJxaqLPxZ4eB9EiYacvgswubvKZ
N12_GLOBAL__N_116itanium_demangle24ForwardTemplateReferenceE
N12_GLOBAL__N_116itanium_demangle26SyntheticTemplateParamNameE
N12_GLOBAL__N_116itanium_demangle24NonTypeTemplateParamDeclE
N12_GLOBAL__N_116itanium_demangle25TemplateTemplateParamDeclE
N12_GLOBAL__N_116itanium_demangle27ExpandedSpecialSubstitutionE
```

The above command will search for strings in the file that are 60 characters or more. If there are no results, we can try lowering the character length until we see some output. In this example, we extract the string `xmjPceil0E5ekn6QisfF1XLVSxq3n7HkfK9duVJxaqLPxZ4eB9EiYacvgswubvKZ`, a potential API key we could use to examine the application's endpoints further.

---
## Reading Hardcoded Strings With Ghidra

Now, let's assume that the output was too big, or that there was was no way to tell which string was the API key. In such cases, we would need an alternative way to retrieve it. Fortunately, this can be done with Ghidra. In Debian-based Linux, Ghidra can be installed as follows.

```shell
apt install ghidra
```

Once it's done installing, we can launch it from the command line.

```shell
ghidra
```

When Ghidra is done launching, click on `File` -> `New Project` -> `Non-Shared Project` -> `Next`. Then, give a Project Name and click `Next` again. Once the project is created, click on `File` -> `Import File`, navigate to the `libmyapp.so` file, click `Select File To Import` and click `OK` to the following pop-up windows. Next, double-click on the imported file, click `Yes` and `Analyze` on the next pop-up window. The following image shows Ghidra's layout after loading a shared library.

![Software interface displaying disassembled code from libmyapp.so, with program and symbol trees, and a decompiler panel.](images/module-221-064.png)

Below is a quick overview of the basic panes we'll be working with in Ghidra while reversing shared libraries.

|**Pane**|**Description**|
|-|-|
| `Symbol Tree` | Found on the left side of the window, this presents the symbols within the binary being analyzed in a structured, hierarchical manner. Symbols represent the entities of the program and include functions, variables, labels, and more. This helps to quickly navigate to and identify interesting parts of a binary. |
| `Listing` | This pane displays the disassembled code of the binary by representing the low-level machine instructions in a human-readable assembly language. Alongside the code, addresses, byte values of the instructions, and other relevant comments or annotations can also be found. This pane provides a granular view of the program's operation at the instruction level. |
| `Decompiler` | One of the most powerful tools in Ghidra, it can translate the assembly code from the Listing pane into a higher-level representation, making it easier for the user to read and understand. |

Checking the functions used in this file under `Symbol Tree` at the left of the window reveals the function `Java_com_hackthebox_myapp_MainActivity_getAPIKey`.

![Symbol Tree showing folders: Imports, Exports, Functions (expanded with FUN_001 and java_com_hackthebox_myapp_MainActivity_getAPIKey), Labels, Classes, Namespaces.](images/module-221-063.png)

Let's click on it and check the decompiled code in the `Decompile` window on the right.

![Code snippet with variable assignments, character values, and a function call. Includes a warning comment about a subroutine not returning.](images/module-221-062.png)

The above table of characters reveals the string `B9EiYacvgswubvKZ`. Given the name of the function and the fact that this is its return value, we've found a candidate for a possible API key.

---
## Reading Code With Ghidra

In the previous example, we saw how to retrieve hardcoded strings from a shared library using Ghidra. In the following example, we will try to read and understand the code in order to retrieve the API key. Looking at the `Symbol Tree` pane under the `Functions`, we can see the functions `Java_com_hackthebox_myapp_MainActivity_getAPIKey` and `deobfuscate`.

![Symbol Tree with folders: Imports, Exports, Functions (expanded with \_deobfuscate, FUN_001, Java_com_hackthebox_myapp_MainActivity_getAPIKey), Labels, Classes, Namespaces.](images/module-221-061.png)

Let's click on the first on the `Java_com_hackthebox_myapp_MainActivity_getAPIKey` and check the `Decompiler` pane.

![Function Java_com_hackthebox_myapp_MainActivity_getAPIKey with variable declarations, assignments, hexadecimal values, and a call to deobfuscate. Includes a try-catch comment.](images/module-221-060.png)

The above snippet is the high-level representation of the assembly code of the shared object. As we can see, various local variables and memory allocations are set up for the execution. Let's break them down so we can better understand what is happening. The `local_18` is dynamically allocated 0x30 (48 bytes) bytes of memory, filled with some hexadecimal values, likely representing the obfuscated API key. The `deobfuscate();` function is called with the address of `local_40` as its argument. Although there is no direct connection between `local_18` and `deobfuscate()`, we could still assume that the value passed is eventually the hexadecimal values contained in the `local_18` variable. A logical explanation for why this is not clear could be that due to an oversight in the reverse-engineering process, there might have been a function that populates `local_40` using the data from `local_18` before the `deobfuscate()` function is called, which is not shown. Let's double-click on the `deobfuscate()` to further examine its functionality.

![Function deobfuscate with variable declarations, conditional logic, loop, and a call to push_back. Includes a try-catch comment.](images/module-221-059.png)

Inside the `deobfuscate()` function, we can see that the memory structure of the variable `in_RSI`  is checked. We can assume that this is the obfuscated API key since, in many calling conventions, the `RSI` register is used to pass the function's second argument. If its least significant bit is 0, the string is short and stored inline. Otherwise, the string is long and stored in dynamically allocated memory. The function then goes through each string character and appends its bitwise negation to `param_1`. In simpler terms, it's flipping the bits for each character. This is a really simple obfuscation method that should not be used in production. The value `param_1` is then returned to the `Java_com_hackthebox_myapp_MainActivity_getAPIKey()` function. 

Now that we know the code's functionality in the shared library, we can try to retrieve the initial API key. To shape the obfuscated string, we will need to take the hexadecimal values stored in the variable `local_18`  and arrange them in the correct order. Before starting, however, we need to keep in mind that the x86-64 system architecture uses the little-endian format. This means, for example, that the value `0xaf959287` will become `0x879295af`. Reading the content of the `Java_com_hackthebox_myapp_MainActivity_getAPIKey()` function reveals the following hexadecimal values.

![Code snippet with variable assignments, including hexadecimal values and memory operations.](images/module-221-058.png)

Let's take the above values and place them in sequental order. Since the arrays start from `0` and not `1`, our frst value will be `*local_18 = 0xaf959287`, followed by `local_18[1] = 0x93969a9c`, etc. We will also apply big-endian formatting to reverse the existing little-endian formatting. Finally, we will remove the `x0` prefix to produce the following hex sequence.

```shell
879295af 9c9a9693 cfbaca9a 9491c9ae 968c99b9 cea7b3a9 ac878ecc 91c8b794
```

Now, we can use the online [calculator](https://toolslick.com/math/bitwise/not-calculator)—or any other calculator with bitwise NOT operation—to get the initial string value of the API key. Before pasting the above sequence to the calculator, make sure it's in the following format.

```shell
87 92 95 af 9c 9a 96 93 cf ba ca 9a 94 91 c9 ae 96 8c 99 b9 ce a7 b3 a9 ac 87 8e cc 91 c8 b7 94
```

![Input field for binary numbers with a sequence of hexadecimal values. Buttons labeled 'Calculate' and 'Example'. Size: 95.](images/module-221-066.png)

Then, press the blue `Calculate` button and check the `Ascii Result` section.

![ASCII Result box displaying characters in a column. Caption: 'The result of NOT operation in ASCII.'](images/module-221-065.png)

As we can see, the API key `xmjPceil0E5ekn6QisfF1XLVSxq3n7Hk` is now visible. Fortunately for us, it only took a few steps to retrieve it successfully. However, other more complicated obfuscation methods can be used to make the process of reading the source code even more difficult. We will showcase examples of these in later in the module.


# Reversing DLL Files
---

Unlike applications built with Android Studio—which typically use Java or Kotlin—Xamarin enables developers to create apps using the .NET framework and C#. In Xamarin projects, C# code is first compiled into Intermediate Language (IL) via the .NET compiler, and then translated into platform-specific code. Much like native C++ code is packaged into shared libraries (`.so` files) within the final APK, Xamarin-based applications bundle their compiled code into Dynamically Linked Libraries (`.dll` files), which are stored collectively in a file named assemblies.blob.

Some developers may assume that placing code in DLLs provides a degree of obfuscation. However, just as with the shared objects analyzed earlier, these libraries contain native code, making them unreadable by tools like JADX or APKTool. In the following paragraphs, we will explore how to extract and reverse-engineer a DLL file in order to inspect its source code.

---
## Locating Assemblies Inside APKs

The application shown below includes a feature that confirms whether or not the password you've set is correct.

![Password Checker app with a text field labeled 'Enter password' and a 'Check' button.](images/module-221-067.png)

Now, let's use APKTool to decode and extract the files from the APK.

```shell
apktool d myapp.apk

I: Using Apktool 2.7.0 on myapp.apk
I: Loading resource table...
I: Decoding AndroidManifest.xml with resources...
I: Loading resource table from file: /Users/bertolis/Library/apktool/framework/1.apk
I: Regular manifest package...
I: Decoding file-resources...
I: Decoding values */* XMLs...
I: Baksmaling classes.dex...
I: Copying assets and libs...
I: Copying unknown files...
I: Copying original files...
```

Listing the content of the directory `myapp/smali` reveals the following.

```shell
ls -l myapp/smali

total 0
drwxr-xr-x    5 bertolis  bertolis   160 Oct 26 15:36 android
drwxr-xr-x   39 bertolis  bertolis  1248 Oct 26 15:36 androidx
drwxr-xr-x    5 bertolis  bertolis   160 Oct 26 15:36 com
drwxr-xr-x    3 bertolis  bertolis    96 Oct 26 15:36 crc640ba5056094cb42e6
drwxr-xr-x    4 bertolis  bertolis   128 Oct 26 15:36 crc6414252951f3f66c67
drwxr-xr-x  193 bertolis  bertolis  6176 Oct 26 15:36 crc643f46942d9dd1fff9
drwxr-xr-x   20 bertolis  bertolis   640 Oct 26 15:36 crc64720bb2db43a66fe9
drwxr-xr-x    3 bertolis  bertolis    96 Oct 26 15:36 crc64a0e0a82d0db9a07d
drwxr-xr-x    6 bertolis  bertolis   192 Oct 26 15:36 crc64ee486da937c010f4
drwxr-xr-x   10 bertolis  bertolis   320 Oct 26 15:36 mono
drwxr-xr-x    3 bertolis  bertolis    96 Oct 26 15:36 xamarin
```

The directory `xamarin` implies that the application is created using Xamarin. We know that applications built with Xamarin store their code within dynamically linked libraries (DLL files). Let's enumerate the extracted directory `myapp/unknown/assemblies/`.

```shell
ls -l myapp/unknown/assemblies/

total 34128
-rw-r--r--  1 bertolis  bertolis    15872 Oct 29 21:04 FormsViewGroup.dll
-rw-r--r--  1 bertolis  bertolis    17284 Oct 29 21:04 FormsViewGroup.pdb
-rw-r--r--  1 bertolis  bertolis   166912 Oct 29 21:04 Java.Interop.dll
-rw-r--r--  1 bertolis  bertolis    63144 Oct 29 21:04 Java.Interop.pdb
-rw-r--r--  1 bertolis  bertolis  2183168 Oct 29 21:04 Mono.Android.dll
-rw-r--r--  1 bertolis  bertolis   639024 Oct 29 21:04 Mono.Android.pdb
-rw-r--r--  1 bertolis  bertolis   121856 Oct 29 21:04 Mono.Security.dll
-rw-r--r--  1 bertolis  bertolis    53472 Oct 29 21:04 Mono.Security.pdb
-rw-r--r--  1 bertolis  bertolis   442368 Oct 29 21:04 Myapp.Android.dll
-rw-r--r--  1 bertolis  bertolis    79216 Oct 29 21:04 Myapp.Android.pdb
-rw-r--r--  1 bertolis  bertolis     9728 Oct 29 21:04 Myapp.dll
<SNIP>
```

This directory contains the .NET assemblies (DLL files) used by the application. Since the app's name is `myapp`, we could try reading the content of the file `Myapp.dll`, but unfortunately it contains compiled that isn't human-readable. However, the headers of the file `Myapp.dll` reveal the magic number `MZ`.

```shell
vim myapp/unknown/assemblies/Myapp.dll
```

![Binary data with text: 'This program cannot be run in DOS mode.'](images/module-221-070.png)

Checking online for `file signatures` reveals the following as the first result.

![Google search results for 'file signatures' with a Wikipedia link to 'List of file signatures.'](images/module-221-069.png)

Using the `control+F`, we can search on the website for the `MZ` magic numbers, which eventually brings us to the following cell in the table.

![Table showing file signature '4D 5A', ASCII 'MZ', extensions like exe, dll, sys, and link to 'DOS MZ executable and its descendants.'](images/module-221-068.png)

In the `Description` cell, we can see that this is a DOS MZ executable. This is the executable file format used for .EXE files in DOS. The output of the following command also indicates that this is an executable file for MS Windows.

```shell
file myapp/unknown/assemblies/Myapp.dll

myapp/unknown/assemblies/Myapp.dll: PE32 executable (DLL) (console) Intel 80386 Mono/.Net assembly, for MS Windows
```

Furthermore, our command indicates that it's a .NET assembly, which means we should be able to produce human-readable code using tools like [dnSpy](https://github.com/dnSpy/dnSpy) or [ILSpy](https://github.com/icsharpcode/AvaloniaILSpy). These are .NET decompilers/assembly browsers used to inspect and analyze .NET assemblies (DLL and EXE files). Before we begin our analysis with these tools, let's first examine two other cases of retrieving .NET assemblies from APK files.

---
## Extracting Assemblies from Compressed DLLs

Assume we are testing a similar application and have already extracted the files of the APK using APKTool. Reading the content of the directory `myapp/unknown/assemblies/` reveals the file `Myapp.dll`, but this time, the `file` command produces the following output.

```shell
file myapp/unknown/assemblies/Myapp.dll

myapp/unknown/assemblies/Myapp.dll: Sony PlayStation Audio
```

Again, we will check the headers of the file.

```shell
vim myapp/unknown/assemblies/Myapp.dll
```

![Binary data with text: 'This program cannot be run in DOS mode.'](images/module-221-072.png)

We notice that this time the headers start with the magic number `XALZ`. After reading the following [Pull request](https://github.com/xamarin/xamarin-android/pull/4686) from Xamarin's GitHub repository, we can conclude that the `XALZ` magic bytes indicate the use of the [LZ4](https://github.com/lz4/lz4) compression algorithm. Searching online for `xalz file header` reveals the following as the first result.

![Google search results for 'xalz decompress' with a GitHub link to Xamarin_XALZ_decompress.py.](images/module-221-071.png)

According to the description in the comments of the file `Xamarin_XALZ_decompress.py`, this tool decompresses special Xamarin DLL files. Let's download it to our local machine and run it.

```shell
wget https://raw.githubusercontent.com/x41sec/tools/master/Mobile/Xamarin/Xamarin_XALZ_decompress.py
python Xamarin_XALZ_decompress.py myapp/unknown/assemblies/Myapp.dll myapp_decompressed.dll
```

Running the script on the compressed `Myapp.dll` file will output the new file `myapp_decompressed.dll`. Subseqeuntly, the file type now shows that it's a .NET assembly. 

```shell
file myapp_decompressed.dll

myapp_decompressed.dll: PE32 executable (DLL) (console) Intel 80386 Mono/.Net assembly, for MS Windows
```

At this point, we could begin analysis using a .NET decompiler like ILSpy or dnSpy. Now, let's examine the third case of retrieving .NET assemblies from an APK file.

---
## Extracting Assemblies from .blob Files

Assuming once again that we are testing a similar app, and we have already used APKTool to extract the files from the APK. This time, listing the content of the directory `myapp/unknown/assemblies/` outputs the following files.

```shell
ls -l myapp/unknown/assemblies/

-rw-r--r-- 1 bertolis bertolis 5118997 Oct 30 11:00 assemblies.blob
-rw-r--r-- 1 bertolis bertolis    3067 Oct 30 11:00 assemblies.manifest
```

In this example, the DLL files are bundled in a single file called `assemblies.blob`. In the latest version of Xamarin, compressing and bundling the DLL files into an `assemblies.blob` file is the default option for optimizing the app's performance, size, and startup time. Checking the file type indicates that this is not an executable file.

```shell
file myapp/unknown/assemblies/assemblies.blob

myapp/unknown/assemblies/assemblies.blob: Sony PlayStation Audio
```

Opening `assemblies.blob` with ILSpy or dnSpy will result in an error, since the expected format is an uncompressed DLL file containing IL (Intermediate Language) code. Searching online for `"extract dll from assemblies.blob"`, we find this [article](https://www.thecobraden.com/posts/unpacking_xamarin_assembly_stores/). It suggests tool [pyxamstore](https://github.com/jakev/pyxamstore) for extracting and decompressing DLLs from the `assemblies.blob` file. Let's clone the repository and try it out.

```shell
sudo pip3 install git+https://github.com/jakev/pyxamstore.git
pyxamstore unpack -d myapp/unknown/assemblies/

Extracting Myapp.Android...
Extracting FormsViewGroup...
Extracting Myapp...
Extracting Xamarin.AndroidX.Activity...
Extracting Xamarin.AndroidX.AppCompat.AppCompatResources...
Extracting Xamarin.AndroidX.AppCompat...
Extracting Xamarin.AndroidX.CardView...
<SNIP>
```

After running the tool, a new directory named `out` is created containing the decompressed DLL file. We can now open the file `out/Myapp.dll` using ILSpy (since dnSpy can only be installed in Windows operating systems.)

```shell
wget https://github.com/icsharpcode/AvaloniaILSpy/releases/download/v7.2-rc/Linux.x64.Release.zip
unzip Linux.x64.Release.zip
unzip ILSpy-linux-x64-Release.zip
cd artifacts/linux-x64
./ILSpy
```

When the program starts up, click on `File` -> `Open` and select the `out/Myapp.dll`. It will load after a few moments, and we can then navigate through the project. The following image shows the source code of the function `MainPage()`, which is likely the constructor of the class `MainPage`.

![Code editor showing a project structure with namespaces like System.Private.CoreLib and Myapp. MainPage class with InitializeComponent method.](images/module-221-076.png)

This function calls the `InitializeComponent()`. Let's click on it to see its source code.

![Code editor showing project structure with Myapp and MainPage. Code includes object creation, namespace resolvers, and button click event for Master_Override_Passphrase.](images/module-221-075.png)

At the end of this function, we can see the line `button.Clicked += mainPage.Master_Override_Passphrase;`. Let's click on this as well.

![Code editor showing Master_Override_Passphrase method with Base64 conversion, AES decryption, and conditional check for password correctness.](images/module-221-074.png)

It appears to be a function that checks the user's input with a hardcoded master password, possibly provided by the developer directly to the user as a backdoor or fail-safe. In this snippet, we can see three hardcoded strings that, judging from the variable names `buffer`, `rgbKey`, and `rgbIV`, must be the cipher text, the key, and the IV accordingly. Let's use [CyberChef](https://gchq.github.io/CyberChef/) to decrypt the cipher text. On the left side panel, search and select `From Base64`, then paste the encoded cipher text `CJS8pFL5WeWwLbSjbQ6xQXNKSV+EVFi5c0OllWMhQ8pfgS8EhS7Qkbn1CP5+wbgf` into the `Input` area on the right. Next, we will search and select `AES Decrypt` and fill in the Key and the IV accordingly, while setting their type to UTF8. Finally, we will set the `Input` field to `Raw` and click on `BAKE!`.

![Decryption tool with Base64 and AES settings. Input field contains encoded text. Output shows 'HTB{hardcoded_override_master_password}'.](images/module-221-073.png)

The hardcoded password `HTB{hardcoded_override_master_password}` has been successfully decrypted.


# Authentication Bypass
---

Application patching in Android refers to the process of modifying an app to test its resilience against unauthorized changes or to better understand its behavior under different conditions. This technique can reveal potential vulnerabilities and provide insight into how the application responds when specific components are altered. Due to the open nature of the Android platform, it is crucial for penetration testers to have a solid understanding of application patching and its role in mobile security assessments. One key benefit of this approach is that it enables testers to simulate attacks by bypassing certain functionalities—such as authentication mechanisms—to determine what unauthorized actions can be performed. This helps identify and remediate security loophooles, ultimately enhancing the overall security of the application.

Among the various patching techniques available, this section focuses on a common method involving the decompilation of an APK file to inspect and modify its source code or resource files using tools such as JADX and APKTool. In the example below, we’ll examine an application that requires user authentication before granting access to its features. We'll attempt to bypass this restriction using application patching. Although the steps will be demonstrated on an Android Virtual Device (AVD) emulator, the process is also applicable to other Android emulators or physical devices. Once the emulator is running, use the following commands to connect to the device via `ADB` (Android Debug Bridge) and install the application:

```shell
adb connect
adb install myapp.apk

Performing Streamed Install
Success
```

Starting the application and attempting to log in with the random credentials `test/test` will display the following message.

![Myapp login screen with username 'test', password field, 'Login' button, and error message 'Wrong username or password!'](images/module-221-077.png)

Now, let's use JADX to read its source.

```shell
jadx-gui myapp.apk
```

![Code editor showing project structure with MainActivity. Code includes onCreate method, EditText fields, and onClickListener for user authentication.](images/module-221-079.png)

On the left side of the window, we can tell from the activity names that the app might use a database to authenticate users locally. The `MainActivity` class—as seen the above snippet—indicates a call to the method `authentication()`, which takes two  parameters. Double-clicking on this method shows the following snippet.

![Code snippet of authenticateUser method with AsyncTask for user validation. Includes database access and toast messages for login success or failure.](images/module-221-078.png)

The method `authenticateUser` uses an asynchronous task to verify user credentials. It takes `username` and `password` as parameters and queries the database in the `doInBackground` method for a matching `User` object. If a user is found, a specific toast message is displayed. If no user is found (indicating invalid credentials), the "Wrong username or password!" message is shown. This process is executed in the background to avoid UI interruption. Let's try to patch the application and bypass this authentication mechanism. First, we need to decompile the APK file using APKTool.

```shell
apktool d myapp.apk

I: Using Apktool 2.7.0 on myapp.apk
I: Loading resource table...
I: Decoding AndroidManifest.xml with resources...
I: Loading resource table from file: /Users/bertolis/Library/apktool/framework/1.apk
I: Regular manifest package...
I: Decoding file-resources...
I: Decoding values */* XMLs...
I: Baksmaling classes.dex...
I: Copying assets and libs...
I: Copying unknown files...
I: Copying original files...
I: Copying META-INF/services directory
```

Decompiling the app using the APKTool will give us the Smali representation of the source code. This, apart from allowing one to analyze and understand the application's functionality and behavior, will also enable pen-testers to edit the code and change the flow of the app. Listing the content of the directory `myapp/smali/com/hackthebox/myapp/` reveals the following files.

```shell
ls -l myapp/smali/com/hackthebox/myapp

total 208
-rw-r--r--  1 bertolis  bertolis    393 Nov 13 12:40 AppDatabase.smali
-rw-r--r--  1 bertolis  bertolis  11254 Nov 13 12:40 AppDatabase_Impl$1.smali
-rw-r--r--  1 bertolis  bertolis  10632 Nov 13 12:40 AppDatabase_Impl.smali
-rw-r--r--  1 bertolis  bertolis   2836 Nov 13 12:40 DatabaseClient.smali
-rw-r--r--  1 bertolis  bertolis   3083 Nov 13 12:40 MainActivity$1.smali
-rw-r--r--  1 bertolis  bertolis   5722 Nov 13 12:40 MainActivity$1AuthenticateUser.smali
-rw-r--r--  1 bertolis  bertolis   3474 Nov 13 12:40 MainActivity.smali
<SNIP>
-rw-r--r--  1 bertolis  bertolis    651 Nov 13 12:40 R.smali
-rw-r--r--  1 bertolis  bertolis    379 Nov 13 12:40 User.smali
-rw-r--r--  1 bertolis  bertolis    721 Nov 13 12:40 UserDao.smali
-rw-r--r--  1 bertolis  bertolis   3649 Nov 13 12:40 UserDao_Impl$1.smali
-rw-r--r--  1 bertolis  bertolis   7643 Nov 13 12:40 UserDao_Impl.smali
drwxr-xr-x  3 bertolis  bertolis     96 Nov 13 12:40 databinding
```

Among other files, `MainActivity.smali` is also listed. Let's open it with a text editor and try to locate the `if` statement that checks for our username/password in the database. The smali representation of the code contains plaintext, hardcoded strings. Therefore, a good practice that will save us some time is to search for the message `Wrong username or password!`, as it will almost certainly be included in the `if` statement. However, searching for this string inside the `MainActivity.smali` returns nothing.

```shell
grep -Rnw './myapp/smali/com/hackthebox/myapp/MainActivity.smali' -e 'Wrong username or password!'

```

Since the method's name is `authenticateUser.smali`, we should check the content of the class `MainActivity$1AuthenticateUser.smali`.

```shell
grep -Rnw './myapp/smali/com/hackthebox/myapp/MainActivity$1AuthenticateUser.smali' -e 'Wrong username or password!'

./myapp/smali/com/hackthebox/myapp/MainActivity$1AuthenticateUser.smali:174:    const-string v1, "Wrong username or password!"
```

This is successful. Opening this file using a text editor allows us to navigate to the following snippet of smalli code.

```shell
vim myapp/smali/com/hackthebox/myapp/MainActivity\$1AuthenticateUser.smali
```

```smali
<SNIP>
    if-eqz p1, :cond_0

    .line 76
    iget-object p1, p0, Lcom/hackthebox/myapp/MainActivity$1AuthenticateUser;->this$0:Lcom/hackthebox/myapp/MainActivity;

    invoke-virtual {p1}, Lcom/hackthebox/myapp/MainActivity;->stringFromJNI()Ljava/lang/String;

    move-result-object v1

    invoke-static {p1, v1, v0}, Landroid/widget/Toast;->makeText(Landroid/content/Context;Ljava/lang/CharSequence;I)Landroid/widget/Toast;

    move-result-object p1

    invoke-virtual {p1}, Landroid/widget/Toast;->show()V

    goto :goto_0

    .line 78
    :cond_0
    iget-object p1, p0, Lcom/hackthebox/myapp/MainActivity$1AuthenticateUser;->this$0:Lcom/hackthebox/myapp/MainActivity;

    const-string v1, "Wrong username or password!"

    invoke-static {p1, v1, v0}, Landroid/widget/Toast;->makeText(Landroid/content/Context;Ljava/lang/CharSequence;I)Landroid/widget/Toast;
<SNIP>
```

Reading the snippet above, we notice the line `if-eqz p1, :cond_0`, where the `if-eqz` instruction (meaning "if equals zero") checks whether the User object (`p1`) is null. If it is, execution jumps to the label `:cond_0`, where the instruction `const-string v1, "Wrong username or password!"` is executed. This message is displayed on the screen when the user is not found. Let's try changing `if-eqz` to `if-nez` (meaning "if not equals zero"). This modification will cause the login to succeed even if the user is not found in the database. Below is the modified snippet:

```smali
<SNIP>
    if-nez p1, :cond_0

    .line 76
    iget-object p1, p0, Lcom/hackthebox/myapp/MainActivity$1AuthenticateUser;->this$0:Lcom/hackthebox/myapp/MainActivity;
<SNIP>
```

Once it's changed, recompile the APK file using the following command.

```shell
apktool b myapp

I: Using Apktool 2.7.0
I: Checking whether sources has changed...
I: Smaling smali folder into classes.dex...
I: Checking whether resources has changed...
I: Building resources...
I: Copying libs... (/lib)
I: Copying libs... (/kotlin)
I: Copying libs... (/META-INF/services)
I: Building apk file...
I: Copying unknown files/dir...
I: Built apk into: myapp/dist/myapp.apk
```

The new APK file is located on `myapp/dist/` directory. Before installing it on the device, we must create a key and sign the app. We can do this using the following commands.

```shell
echo -e "password\npassword\njohn doe\ntest\ntest\ntest\ntest\ntest\nyes" > params.txt
cat params.txt | keytool -genkey -keystore key.keystore -validity 1000 -keyalg RSA -alias john
zipalign -p -f -v 4 myapp/dist/myapp.apk myapp_aligned.apk
echo password | apksigner sign --ks key.keystore myapp_aligned.apk

Keystore password for signer #1:
```

Finally, before installing the signed APK, we need to uninstall any left over app from previous exercises. We can do this from the device, or if we know the app's package name (which can be retrueved using the command `adb shell ps | grep myapp` while the app is running), we can do it through ADB. Then, we can use ADB again to install the new one.

```shell
adb uninstall com.hackthebox.myapp
adb install myapp_aligned.apk

Performing Incremental Install
Serving...
All files should be loaded. Notifying the device.
Success
Install command complete in 592 ms
```

Once installed, we can tap on it and try to log in using the credentials `test/test`.

![Myapp login screen with username 'test', password field, 'Login' button, and message 'Login Bypassed.'](images/module-221-080.png)

The local authentication mechanism has been successfully bypassed by patching the application. Although real world applications use server-side authentication, bypassing the client-side login can directly provide access to APIs or data endpoints that are not adequately protected.


# Modifying Game Apps
---

Let's examine another instance of how application patching can change its intended functionality. We'll be using an AVD for demonstration, but these steps work just as well on other Android emulators or physical devices. After starting the emulator, install the app using the following `ADB` commands.

```shell
adb connect
adb install myapp.apk

Performing Streamed Install
Success
```

The following is a gaming application where users can claim a set amount of coins daily. These coins can be used to purchase items from the in-game store. Starting the app and tapping multiple times on the `EARN COINS` button eventually produces the message `Daily limit reached!`.

![My Game screen showing 'Coins: 40', buttons for 'Earn Coins' and 'Go to Store', and message 'Daily limit reached!'](images/module-221-082.png)

Navigating to the in-game store by tapping the `GO TO STORE` button presents us with the following screen.

![Screen showing 'Coins: 40', button 'Purchase Item (50 Coins)', and message 'Not enough coins!'](images/module-221-081.png)

As shown in the image above, tapping the `PURCHASE ITEM (50 COINS)` button returns the message `Not enough coins!`. Let's reverse the app and check if we're able to change its intended flow. First, let's inspect the code with JADX.

```shell
jadx-gui myapp.apk
```

![Code editor showing project structure with CreditManager class. Code includes constants for COINS_KEY, DAILY_LIMIT, and EARNED_COINS_KEY, and methods for managing shared preferences.](images/module-221-083.png)

Decompiling the app using JADX reveals the `MainActivity` and `CreditManager` activities. Reading the content of `CreditManager`, we can see the variable `private static final int DAILY_LIMIT = 40;`. There is a strong chance that this variable controls the user's daily limit. Now, let's use APKTool to extract the smali files and see if we can adjust this limit.

```shell
apktool d myapp.apk

I: Using Apktool 2.7.0 on myapp.apk
I: Loading resource table...
I: Decoding AndroidManifest.xml with resources...
I: Loading resource table from file: /Users/bertolis/Library/apktool/framework/1.apk
I: Regular manifest package...
I: Decoding file-resources...
I: Decoding values */* XMLs...
I: Baksmaling classes.dex...
I: Copying assets and libs...
I: Copying unknown files...
I: Copying original files...
I: Copying META-INF/services directory
```

Listing the content of the directory `myapp/smali/com/hackthebox/myapp/` reveals the `CreditManager.smali`, among other files.

```shell
ls -l myapp/smali/com/hackthebox/myapp

-rw-r--r--  1 bertolis  bertolis  4502 Nov 14 01:00 CreditManager.smali
-rw-r--r--  1 bertolis  bertolis  1009 Nov 14 01:00 MainActivity$$ExternalSyntheticLambda0.smali
-rw-r--r--  1 bertolis  bertolis  1009 Nov 14 01:00 MainActivity$$ExternalSyntheticLambda1.smali
-rw-r--r--  1 bertolis  bertolis  5623 Nov 14 01:00 MainActivity.smali
-rw-r--r--  1 bertolis  bertolis   803 Nov 14 01:00 R$color.smali
-rw-r--r--  1 bertolis  bertolis   607 Nov 14 01:00 R$drawable.smali
<SNIP>
```

Reading the first lines of the file, it's easy to spot the `DAILY_LIMIT` variable set to the hexadecimal value `0x28,` which is the decimal value `40`.

```shell
vim myapp/smali/com/hackthebox/myapp/CreditManager.smali
```

```smali
.class public Lcom/hackthebox/myapp/CreditManager;
.super Ljava/lang/Object;
.source "CreditManager.java"


# static fields
.field private static final COINS_KEY:Ljava/lang/String; = "coins"

.field private static final DAILY_LIMIT:I = 0x28

.field private static final EARNED_COINS_KEY:Ljava/lang/String; = "earned_coins"
<SNIP>
```

Let's see see what happens if we change this value with `0x32` (which represents the decimal value `50`). This way, the daily amount to claim will theoretically be set to 50. Hopefully, we can then be able to purchase the item from the in-game store. The updated snippet looks like this.

```smali
<SNIP>
# static fields
.field private static final COINS_KEY:Ljava/lang/String; = "coins"

.field private static final DAILY_LIMIT:I = 0x32
<SNIP>
```

Once we finish editing, we can follow the usual process to recompile and sign the APK.

```shell
apktool b myapp
echo -e "password\npassword\njohn doe\ntest\ntest\ntest\ntest\ntest\nyes" > params.txt
cat params.txt | keytool -genkey -keystore key.keystore -validity 1000 -keyalg RSA -alias john
zipalign -p -f -v 4 myapp/dist/myapp.apk myapp_aligned.apk
echo password | apksigner sign --ks key.keystore myapp_aligned.apk
adb uninstall com.hackthebox.myapp
adb install myapp_aligned.apk

Performing Incremental Install
Serving...
All files should be loaded. Notifying the device.
Success
Install command complete in 381 ms
```

Running the application and trying to purchase the item from the in-game store will result in the same error. A closer inspection of the smali code within `CreditManager.smali` reveals the line `const/16 v3, 0x28`, which sets the hex value `0x28` (40 in decimal) to the local variable `v3` before being used in a conditional check.

```shell
vim myapp/smali/com/hackthebox/myapp/CreditManager.smali
```

```smali
<SNIP>
const/16 v3, 0x28

if-ge v0, v3, :cond_0

.line 23
invoke-virtual {p0}, Lcom/hackthebox/myapp/CreditManager;->getCoins()I
<SNIP>
```

We should update this line as well. The updated code looks like this:

```smali
<SNIP>
const/16 v3, 0x32

if-ge v0, v3, :cond_0
<SNIP>
```

Let's recompile, sign, and install the application again using the same steps as earlier. Once it's installed, we will start the app and press the EARN COINS button five times. After navigating to the in-game store screen (by tapping the `GO TO STORE` button), we can finally try to purchase the item.

![Screen showing 'Coins: 0', button 'Purchase Item (50 Coins)', and message 'Purchase successful!'](images/module-221-084.png)

The patching is successful, and the product is purchased.


# License Verification Bypass
---

As we examine more scenarios of application patching, a significant area of focus is the license verification bypass process. This mechanism is designed to ensure that the users have legitimately purchased or are authorized to use an application, and it refers to paid apps or apps with in-app purchases. License Verification Bypass is a method that can be used by malicious actors who want to use paid features without actually purchasing the license. Various techniques can be used to bypass mechanisms like these, including modifying the application's code (application patching), using third-party tools to emulate a valid license, or intercepting and altering the communication between the application and the licensing server. Below are the steps that show how the app is getting verified.

|**Step**|**Description**|
|-|-|
| `License Verification Library (LVL)` | Android provides the License Verification Library (LVL) to facilitate communication between an app and Google's licensing servers in order to verify the app's licensing status. |
| `Verification Process` | When an app with license verification is launched, it attempts to contact Google's servers to confirm whether the user has legitimately purchased the app or a specific feature. |
| `Server Response` | The server responds with the licensing status, and the app uses this response to determine whether to grant access to its full functionality or restrict certain features. |

The main purpose of using license verification in applications is to prevent piracy and unauthorized use. Piracy in Android applications can occur as follows: Imagine a premium application with its license verification altered and redistributed via third-party app stores. In this modified version, the app's internal license verification checks are patched to always return a valid status, regardless of whether the user has legitimately purchased the license. This enables users who download the app from these third-party stores to access paid features without payment.

In this exercise, we will simulate the abovementioned piracy scenario and attempt to bypass the an app's license verification. Once your AVD (or emulator of your choice) is running, use the following commands to connect to the device via `ADB` and install the application:

```shell
adb connect
adb install myapp.apk

Performing Streamed Install
Success
```
After the app launches, tapping the `ACCESS PREMIUM FEATURE` button returns the following message.

![My App Premium Version screen with 'Application not licensed' message, options to 'Exit' or 'Retry', and text 'User is not licensed!'](images/module-221-089.png)

The message states that in order to have access to the premium features the app provides, we need to purchase a license. Let's start by reading the application's source code using JADX.

![Code editor showing MainActivity with onCreate method, button setup, and license checking logic using LicenseChecker and AESObfuscator.](images/module-221-088.png)

Reading the `onCreate()` method of the `MainActivity` class, we see that the `doCheck()` method is called.

![Code snippet of doCheck method disabling button, showing progress bar, updating status text, and checking license access.](images/module-221-087.png)

Double-clicking on it reveals the `checkAccess()` method of the class `LicenseChecker`.

![Code editor showing LicenseChecker with checkAccess method. Includes policy checks, service binding, and error handling for license validation.](images/module-221-086.png)

The method seems to check if the user is verified, calling the method `licenseCheckerCallback.allow(256)` if the verification succeeds. Otherwise, the app will make the verification request to the remote server. On the left side of the window, we can also see the package `android.vending.license`. Searching online reveals this GitHub [repository](https://github.com/google/play-licensing/blob/master/lvl_library/src/main/java/com/google/android/vending/licensing/LicenseChecker.java) as the third result, which, according to the project's description, is the client library for the Google Play licensing server. The same snippet of code (but in the original Java format) is also available, and can help us further understand the functionality of the validation process.

![Code snippet of checkAccess method with policy check for cached license response and creation of LicenseValidator if access is not allowed.](images/module-221-085.png)

Let's try to edit the Smali code of the application and make it always call the `licenseCheckerCallback.allow(256)` method. First, let's decompile the APK file using APKTool.

```shell
apktool d myapp.apk

I: Using Apktool 2.7.0 on myapp.apk
I: Loading resource table...
I: Decoding AndroidManifest.xml with resources...
I: Loading resource table from file: /Users/bertolis/Library/apktool/framework/1.apk
I: Regular manifest package...
I: Decoding file-resources...
I: Decoding values */* XMLs...
I: Baksmaling classes.dex...
I: Copying assets and libs...
I: Copying unknown files...
I: Copying original files...
I: Copying META-INF/services directory
```

Listing the directory `./myapp/smali/com/example/myapplication` won't reveal the `LicenseChecker` class, as it's part of the `android.vending.license` package. However, listing the content of the directory `./myapp/smali/com/google/android/vending/licensing/` returns the following Smali files.

```shell
ls -l ./myapp/smali/com/google/android/vending/licensing/

total 368
-rw-r--r--  1 bertolis  bertolis  12441 Nov 15 01:22 AESObfuscator.smali
-rw-r--r--  1 bertolis  bertolis  32069 Nov 15 01:22 APKExpansionPolicy.smali
-rw-r--r--  1 bertolis  bertolis    530 Nov 15 01:22 BuildConfig.smali
-rw-r--r--  1 bertolis  bertolis    234 Nov 15 01:22 DeviceLimiter.smali
-rw-r--r--  1 bertolis  bertolis   3746 Nov 15 01:22 LicenseChecker$ResultListener$1.smali
-rw-r--r--  1 bertolis  bertolis   5939 Nov 15 01:22 LicenseChecker$ResultListener$2.smali
-rw-r--r--  1 bertolis  bertolis   5420 Nov 15 01:22 LicenseChecker$ResultListener.smali
-rw-r--r--  1 bertolis  bertolis  25754 Nov 15 01:22 LicenseChecker.smali
<SNIP>
```

Our target function is contained in the `LicenseChecker.smali` file. Just as we did in the previous section, we will try to find the `if` condition and subsequently patch it. Searching for the message `Using cached license response` reveals the following snippet.

```smali
<SNIP>    
    if-eqz v0, :cond_0

    const-string v0, "LicenseChecker"

    const-string v1, "Using cached license response"

    .line 145
    invoke-static {v0, v1}, Landroid/util/Log;->i(Ljava/lang/String;Ljava/lang/String;)I

    const/16 v0, 0x100

    .line 146
    invoke-interface {p1, v0}, Lcom/google/android/vending/licensing/LicenseCheckerCallback;->allow(I)V

    goto :goto_0

    .line 148
    :cond_0
    new-instance v7, Lcom/google/android/vending/licensing/LicenseValidator;
<SNIP>
```

Let's copy the snippet of code between the lines `if-eqz v0, :cond_0` and `goto :goto_0` and paste it right before the `if-eqz v0, :cond_0`. This way, the app will always return a valid status. The updated code snippet appears like this.

```smali
<SNIP>		
    const-string v0, "LicenseChecker"

    const-string v1, "Using cached license response"

    .line 145
    invoke-static {v0, v1}, Landroid/util/Log;->i(Ljava/lang/String;Ljava/lang/String;)I

    const/16 v0, 0x100

    .line 146
    invoke-interface {p1, v0}, Lcom/google/android/vending/licensing/LicenseCheckerCallback;->allow(I)V
    
    if-eqz v0, :cond_0
<SNIP>
```

Changing the `if-eqz v0, :cond_0` condition to `if-nez v0, :cond_0` can also work, but the validation would only apply when the user is not verified. The updated snippet is shown below.

```smali
<SNIP>
    if-nez v0, :cond_0

    const-string v0, "LicenseChecker"
<SNIP>
```

After patching the smali code, we can proceed to recompile, sign, and install the modified application.

```shell
apktool b myapp
echo -e "password\npassword\njohn doe\ntest\ntest\ntest\ntest\ntest\nyes" > params.txt
cat params.txt | keytool -genkey -keystore key.keystore -validity 1000 -keyalg RSA -alias john
zipalign -p -f -v 4 myapp/dist/myapp.apk myapp_aligned.apk
echo password | apksigner sign --ks key.keystore myapp_aligned.apk
adb uninstall com.hackthebox.myapp
adb install myapp_aligned.apk

Performing Incremental Install
Serving...
All files should be loaded. Notifying the device.
Success
Install command complete in 619 ms
```

Once the app is installed, let's run it and tap the `ACCESS PREMIUM FEATURE` button once again.

![My App Premium Version screen with 'Access Premium Feature' button and message 'Successful!'](images/module-221-090.png)

The license check verification is successfully bypassed.


# Root Detection Bypass
---

Root detection in Android applications is a common security measure used by developers to help preserve the integrity of their apps. It's purpose is to detect whether a device has been rooted—a state in which users gain privileged access to the operating system. While rooting allows for deeper customization, it also introduces significant security risks. Rooted devices are more vulnerable to malicious attacks, as root access can bypass many of Android's built-in security protections. This poses a particular threat to applications that handle sensitive information, such as banking apps.

There are many methods developers can use to implement root detection checks in an application. Simple checks might include searching for common rooting apps, looking for the presence of a `su` binary, checking for common open-source libraries, and others. When an application detects a rooted device, it might restrict access, limit certain features, or display a warning message to the user. However, malicious users—and sometimes even regular users—may attempt to bypass these checks using evasion techniques. There are several reasons someone might want to circumvent root detection: root access allows users to modify the device beyond manufacturer limitations, such as uninstalling system apps or running apps that require elevated privileges. If an application blocks usage on rooted devices, a user may wish to bypass this restriction in order to retain both functionality and the benefits of rooting. In this section, we'll explore how to bypass root detection by patching the application.

For this hands-on exercise, we suggest you use an AVD emulator, although another emulator or physical device will work as well. Once your emulator is running, connect to the device via `ADB` and install the application:

```shell
adb connect
adb install myapp.apk

Performing Streamed Install
Success
```

The following scenario features a bank application with root detection, used to prevent the app from running on rooted devices.  

![MyBank app screen showing account balance $27,254, buttons for transferring money, viewing transactions, banking services, and recent activity with a 'Rooted device detected!' alert.](images/module-221-091.png)

---
## Third-Party Libraries

As we can see in the above image, the bank application detected a rooted device, and the message `Rooted device detected` is displayed. Let's open the APK file using JADX and read its source code.

```shell
jadx-gui myapp.apk
```

![Code editor showing MainActivity with setColors method for setting account balance text color and a method checking if the device is rooted.](images/module-221-092.png)

The above snippet reveals the method `d16r45()`, which includes the line `if (this.rootBeer.isRooted())`. If the `isRooted()` method is true, the string return from the method `hd87et()` will be printed. The imported package `com.scottyab.rootbeer.RootBeer` tells us the app is using a library called [rootbeer](https://github.com/scottyab/rootbeer) to check if the device is rooted. Using APKTool, we can edit the Smali code and bypass the root detection check by reversing the `if` condition, as demonstrated in the previous section. 

First, we'll disassemble the APK file and open its smali source code with a text editor.

```shell
apktool d myapp.apk
vim myapp/smali/com/hackthebox/myapp/MainActivity.smali
```

![Code snippet showing instructions for checking if a device is rooted using RootBeer, and accessing MainActivity's TextView and method.](images/module-221-093.png)

Changing the line `if-eqz v0, :cons_0` to `if-nez v0, :cons_0` will reverse the condition and bypass the root detection check. Before recompiling and signing the app, let's review the source code for any additional root detection mechanisms.

---
## Build Tags

In this example, root detection is implemented by checking the build tags of the device’s operating system. Build tags are part of the system's build properties and indicate how the OS was compiled. On non-rooted devices, the build tag is typically set to something like `release-keys`, whereas rooted devices (or those running custom ROMs) often use tags like `test-keys` or `dev-keys`. Let’s open the APK with JADX and see how this check is implemented.

```shell
jadx-gui myapp.apk
```

![Code editor showing MainActivity with methods checking if the device is rooted and for test keys, updating TextView based on conditions.](images/module-221-094.png)

The code snipped reveals another method called `v55n21()`. The line `String str = Build.TAGS;` stores the string returned from the field `Build.TAGS` in the `str` variable. If the substring `test-keys` is found within this string, the app considers the device as rooted. To bypass this check, we can modify the Smali code using APKTool by changing the condition if `(str != null && str.contains("test-keys"))`.

```shell
vim myapp/smali/com/hackthebox/myapp/MainActivity.smali
```

![Code snippet checking if a string contains 'test-keys' and conditional branching based on the result.](images/module-221-095.png)

Changing the line `if-eqz v0, :cons_0` to `if-nez v0, :cons_0` will reverse the condition and the root detection check. Again, let's hold off on recompiling and signing the app for now, and move on to another example.

---
## Root Management Apps

In this scenario, root management applications are installed on the device. These allow users to manage root permissions on rooted Android systems, controlling which apps are granted superuser access.

```shell
jadx-gui myapp.apk
```

![Code editor showing MainActivity with methods checking for root management app installation and handling file paths.](images/module-221-097.png)

The method `h27n99()` checks whether the condition `if (this.apn.isRootManagementAppInstalled(getPackageManager()))` returns true. To understand how this check is performed, double-click on `isRootManagementAppInstalled()` to view its contents.

![Code editor showing AppPackageNames class with method to check if root management apps are installed using package names.](images/module-221-096.png)

This reveals the class `AppPackageNames` and the method `isRootManagementAppInstalled()`. The method lists the package names of installed applications by way of the `getInstalledPackages()` method, which checks the `strArr` array for the existence of `"com.noshufou.android.su"`, `"eu.chainfire.supersu"`, `"com.topjohnwu.magisk"`, and `"com.hackthebox.rootmanagerapp"`. These are the package names of several root management applications. Subsequently, we can use APKTool to remove them from the array and see if the bypass is successful. 

Let's decompile the APK and edit the Smali code accordingly.

```shell
apktool d myapp.apk
grep -Rnw './myapp/smali' -e 'com.hackthebox.rootmanagerapp'
sed -i -e 's/com.noshufou.android.su//g' -e 's/eu.chainfire.supersu//g' -e 's/com.topjohnwu.magisk//g' -e 's/com.hackthebox.rootmanagerapp//g' ./myapp/smali/com/hackthebox/myapp/AppPackageNames.smali
```

Listing the contents of the file `./myapp/smali/com/hackthebox/myapp/AppPackageNames.smali` shows that the package names have been successfully removed.

```shell
cat ./myapp/smali/com/hackthebox/myapp/AppPackageNames.smali

<SNIP>
  const-string v0, ""

    const-string v1, ""

    const-string v2, ""

    const-string v3, ""

    .line 13
    filled-new-array {v2, v3, v0, v1}, [Ljava/lang/String;

    move-result-object v0
    const/4 v1, 0x0
<SNIP>
```

At this point, we are ready to recompile, sign the app, and test. 

---
## SU Binary

#### In Java Code

In this example, the source code is obfuscated, and reading the method names or the hardcoded messages is not possible. Let's try to follow the application flow to see if we can find any root detection methods. Checking the source code of the app using JADX reveals the following snippet.

```shell
jadx-gui myapp.apk
```

![Code editor showing MainActivity with onCreate method. Includes setting account balance text color and checking for root-related file paths.](images/module-221-098.png)

The application checks whether the `su` binary exists in specific directories—common locations where rooting tools typically install it. Detecting this file is a widely used method for determining if a device is rooted. As shown in the code snippet above, the methods `f1718v.getClass()` and `stringFromJNI()` are only called if the variable `z2` is false. For `z2` to be false, the `strArr` array must not contain any of the known paths where the su binary might reside. Since a rooted device could include this file in one of those locations, we can bypass the check by patching the application with APKTool. This involves either reversing the `if` condition or replacing the paths with empty strings, as demonstrated in previous examples.

#### Within Native Code

Implementing root detection in native code significantly increases the difficulty of bypassing it, as native libraries are harder to reverse engineer than Java code. The following example features an app that performs root checks within native code. We'll start by analyzing the source using JADX:

```shell
jadx-gui myapp.apk
```

![Code editor showing MainActivity with onCreate method. Includes setting content view, initializing TextView, and calling various methods.](images/module-221-100.png)

Reading the content of the method `onCreate()` reveals the method `f1474h()`. Further analysis of the `MainActivity` confirms that it is a native method inside the library `myapp`.

![Code editor showing MainActivity class extending AppCompatActivity. Includes TextView, StringBuilder, RootBeer, AppPackageNames, and native methods.](images/module-221-099.png)

Let's use APKTool to extract the library from the APK.

```shell
apktool d myapp.apk
ls -l myapp/lib/x86_64

total 576
-rw-r--r--  1 bertolis  bertolis  294320 Nov 17 16:31 libmyapp.so
```

Then, can open the extracted library using Ghidra.

```shell
ghidra
```

When Gihdra starts, click on `File` -> `New Project` -> `Non-Shared Project` -> `Next`, enter a Project Name, and click `Finish`. Once the project is created, click on `File` -> `Import File`, navigate to the `libmyapp.so` file, click `Select File To Import`, and click `OK` at eacg if the following pop-up windows. Next, double-click on the imported file, click `Yes` and `Analyze` on the next pop-up window. An inspection of the functions included in this library (under `Symbol Tree` at the left of the window) reveals the function `Java_com_hackthebox_myapp_MainActivity_f1474h`.

![Symbol Tree showing folders: Imports, Exports, Symbols for External Libraries (expanded with Java_com_hackthebox_myapp_MainActivity), Labels, Classes, Namespaces.](images/module-221-102.png)

Let's click on it and view the library's source code in the `Decompile` pane at the left of the window.

![Decompiled function Java_com_hackthebox_myapp_MainActivity_f1474h checking access to various root-related paths and calling JNI methods based on conditions.](images/module-221-101.png)

This function performs several checks for rooted status, such as verifying the presence of files like `/system/bin/su`. It uses the same detection technique mentioned earlier but executes it within native code. Since this function solely handles root detection, we can bypass it by removing the call to `f1474h()` from the `onCreate()` method in the Smali code. 

Let's open the file `myapp/smali/com/hackthebox/myapp/MainActivity.smali` using a text editor and search for the method `f1474h()` within the `onCreate()` method.

```shell
vim myapp/smali/com/hackthebox/myapp/MainActivity.smali
```

```smali
<SNIP>
   .line 52
    invoke-virtual {p0}, Lcom/hackthebox/myapp/MainActivity;->v55n21()V

    .line 54
    invoke-virtual {p0}, Lcom/hackthebox/myapp/MainActivity;->h27n99()V

    .line 56
    iget p1, p0, Lcom/hackthebox/myapp/MainActivity;->tvResults:I

    invoke-direct {p0, p1}, Lcom/hackthebox/myapp/MainActivity;->f1474h(I)V

    return-void
.end method
<SNIP>
```

Next, remove the following lines.

```smali
<SNIP>
   invoke-direct {p0, p1}, Lcom/hackthebox/myapp/MainActivity;->f1474h(I)V
<SNIP>
```

Then, we recompile, sign, and install the modified application.

```shell
apktool b myapp
echo -e "password\npassword\njohn doe\ntest\ntest\ntest\ntest\ntest\nyes" > params.txt
cat params.txt | keytool -genkey -keystore key.keystore -validity 1000 -keyalg RSA -alias john
zipalign -p -f -v 4 myapp/dist/myapp.apk myapp_aligned.apk
echo password | apksigner sign --ks key.keystore myapp_aligned.apk
adb uninstall com.hackthebox.myapp
adb install myapp_aligned.apk

Performing Incremental Install
Serving...
All files should be loaded. Notifying the device.
Success
Install command complete in 381 ms
```

Finally, running the app on the device displays the message `Root detection bypassed`.

![MyBank app screen showing account balance $27,254, buttons for transferring money, viewing transactions, banking services, and recent activity with 'Root detection bypassed!' alert.](images/module-221-103.png)

It is not recommended to delete a function or remove the entire library without first understanding its role. Other parts of the application may rely on functions within the library, and doing so could cause the app to crash. In many cases, root detection relies on a combination of multiple checks—both in Java and native code—to increase robustness.


# Skills Assessment
---

A new `News Aggregation` app has been released to a limited set of users. Early testers reported inconsistent behavior, unexpected crashes, and missing content depending on the device and environment. You've been tasked with analyzing the app to determine whether hidden features, content, or conditional logic could expose sensitive information or impact production deployment. Use static analysis techniques to reverse-engineer the app and uncover its full functionality.


