<!-- htb-academy-module: 373 -->

# pfSense
---


## Download

Go to the official site.

Download the last stable version of the community edition.


---
## VirtualBox Settings

Create a new virtual machine.


![](images/module-373-018.png)


![](images/module-373-017.png)


![](images/module-373-016.png)


![](images/module-373-015.png)


![](images/module-373-014.png)


![](images/module-373-013.png)


Go to the VM properties.

In Network tab, activate 3 adapters.

Making note of the MAC Addresses of each adapters will be useful for future actions. This will be the RED CARD. (external network)


![](images/module-373-012.png)


This will be the GREEN CARD. (internal network)


![](images/module-373-011.png)


This will be the orange CARD. (dmz)

![](images/module-373-010.png)

Launch the VM. It will ask you which ISO Virtualbox must mount on the VM, load the pfsense one.


![](images/module-373-009.png)


---
## Installation

Accept the Copyright and Trademark Notices.


![](images/module-373-008.png)


Select "install".


![](images/module-373-007.png)


-Select your keymap

-Use the default partition (we're in a lab, we just need a firewall)

-Proceed with installation (no miror, no encrypt, nothing)

-Wait until the installation is complete


![](images/module-373-006.png)


Do not load manual configuration.


![](images/module-373-005.png)


Reboot on the new system.


---
## Configuration

Now, the server is powered on with the new system.


![](images/module-373-004.png)


Select 1 to configure interfaces.


![](images/module-373-003.png)


We can see the MAC Addresses. Remember, we recommended to make a note of the MAC addresses. It is always helpful to have/know them.

-Select the RED INTERFACE for WAN

-Select the GREEN INTERFACE for LAN

-Select the last one (ORANGE) for DMZ


![](images/module-373-002.png)


Confirm.


![](images/module-373-001.png)


- Select 2 to configure the IP address

- Leave the WAN interface as DHCP

- Select 2 to change the LAN interface

- Asssign the IP and subnet you want, `the gateway must be "none"` !


This module was prepared by Julien Garcia. You can find his social media accounts below.


Twitter: [geekmunity_FR](https://twitter.com/geekmunity_FR)

LinkedIn: [Julien G.](https://www.linkedin.com/in/jgarcia-cybersec/)


# Active Directory
---


## Download

Go to [Microsoft Evalcenter.](https://www.microsoft.com/en-us/evalcenter/evaluate-windows-server-2022)

Select "Download the ISO file."


![](images/module-373-040.png)


Download the ISO in 64 bits in English.


---
## VirtualBox Settings

Create a new virtual machine.


![](images/module-373-039.png)


![](images/module-373-038.png)


![](images/module-373-037.png)


![](images/module-373-036.png)


![](images/module-373-035.png)


![](images/module-373-034.png)


Go to the VM properties.

In the Network tab, change the configuration to use internal network: GREEN


![](images/module-373-033.png)


Launch the VM: It will ask you which ISO Virtualbox must mount on the VM, load the Windows Server one.


---
## Installation of Windows

Select the English language to install. The other settings can be adjusted with your favorite configuration but the Windows must be installed in English.


![](images/module-373-032.png)


Select "install now."

Select "Windows Server 2022 Datacenter Evaluation (Desktop Experience)". For a lab, the GUI can be usefull if you start a fresh career in IT.


![](images/module-373-031.png)


Accept software licence.

Select Custom install.


![](images/module-373-030.png)


Select the only drive mount and click "next".


![](images/module-373-029.png)


Wait until the installation is complete and the system reboots itself.

Set your password. (remember it's a lab, you can have a weak password)


---
## Configuration of Windows

Connect to your administrator account.

Go to "Open Network & Internet Settings."


![](images/module-373-028.png)


Change adapter options.

Select your card properties.

Go to "Internet Protocol Version 4" > Properties.

Assign IP.

Try to join the gateway. (so your LAN INTERFACE in pfsense)

Rename the server with an easy name to remember/use.


![](images/module-373-027.png)


Restart your VM.


---
## Installation of Active Directory

Connect to your administrator account.

Select "Add roles and features."


![](images/module-373-026.png)


Add a role-based installation.

Select the only server you've got.

Add "Active Directory Domain Services."


![](images/module-373-025.png)


![](images/module-373-024.png)


Leave the other Windows settings with defaults configurations.

After it is complete, promote this server to a domain controller.


![](images/module-373-023.png)


Add a new Active Directory Forest.


![](images/module-373-022.png)


Leave default configurations and give a password.


![](images/module-373-021.png)


Leave DNS part by default.

Check the NetBIOS domain name.

Leave the default path.

Launch the install.

Reboot when asked for it.


---
## Configuration of Active Directory

Now you have the Active Directory Server, you need to populate it with misconfiguration to perform analysis. We will use [BadBlood](https://github.com/davidprowe/BadBlood) for this task, Please follow the instructions below:

-Download it on the AD

-Extract it

-Launch Powershell as administrator

-Go to Badblood folder

-Launch Invoke-BadBlood.ps1

-Let the magic happen (this can take several minutes)


![](images/module-373-020.png)


![](images/module-373-019.png)


Now, you have the Active Directory configuration (2500 users, 500 groups, OU, 100 computers, etc.), have fun!


# Windows Workstation
---


## Download

-Download the [tool offered by Microsoft.](https://go.microsoft.com/fwlink/?LinkId=691209)

-Launch it.

-Accept the software license.

-Select "create an installation support" to make an ISO.

-Select the English language.


![](images/module-373-062.png)


-Select "ISO file."

-Save the file on your computer.


---
## VirtualBox Settings

Create a new virtual machine.


![](images/module-373-061.png)


![](images/module-373-060.png)


![](images/module-373-059.png)


![](images/module-373-058.png)


![](images/module-373-057.png)


![](images/module-373-056.png)


Go to the VM properties.

In the Network tab, change the configuration to use the internal network: GREEN


![](images/module-373-055.png)


Launch the VM: It will ask you which ISO Virtualbox must mount on the VM, load the Windows Server one.


---
## Installation of Windows

Select the English language to install. The other settings can be adjusted with your favorite configurations but Windows must be installed in English!


![](images/module-373-054.png)


Select "install now".

Select "I don't have a product key". (or enter the one you have)


![](images/module-373-053.png)


Select Windows 10 Pro version.


![](images/module-373-052.png)


Accept the license terms.

Select a custom install.


![](images/module-373-051.png)


Select the only drive you have and select "Next".


![](images/module-373-050.png)


-Wait until the installation is complete and the system reboots itself.

-Select your region.

-Select your keyboard layout.

-Select "I don't have internet" in the left bottom corner.


![](images/module-373-049.png)


Select " Continue with limited setup" in the left bottom corner.


![](images/module-373-048.png)


-Name your local account and secure it with a password.

-Setup your 3 security questions.

-Set all other options to the minimal value. (no location, no track, etc.)


---
## Configuration of Windows

-Connect to your administrator account.

-Go to "Open Network & Internet Settings".

-Change the adapter options.

-Select your card properties.

-Go to "Internet Protocol Version 4" > Properties.


![](images/module-373-047.png)


Assign IP.


![](images/module-373-046.png)


Try to join the gateway. (so your LAN INTERFACE in pfSense)


![](images/module-373-045.png)


Rename the server with another name you can remember easily.


![](images/module-373-044.png)


![](images/module-373-043.png)


Restart your VM.


---
## Add Your Workstation to the Domain

-Go to "Advanced system settings".

-Select "Change".


![](images/module-373-042.png)


-Select "Domain" and give your netbios domain name.

-Give your Administrator domain account credentials.


![](images/module-373-041.png)


Reboot your VM.


# Sysmon
---


## Download Sysmon

-Go to [Windows Sysinternals page.](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon)

-[Download Sysmon.](https://download.sysinternals.com/files/Sysmon.zip)

-Extract it.


---
## Download the Configuration File

-Download the [xml file.](https://github.com/olafhartong/sysmon-modular/blob/master/sysmonconfig.xml)

-Save it in the Sysmon's folder.


---
## Install It

-Launch Powershell in administrator.

-Install it with "sysmon.exe -accepteula -i YOURFILE.xml".


![](images/module-373-063.png)


Please review the '[Log Analysis with Sysmon](https://academy.hackthebox.com/app/module/372)' module to obtain further information on Sysmon.


# CrowdSec
---


## Account

-Go to the [crowdsec site.](https://www.crowdsec.net/)

-Select "create free account".

-Create the free account and log in to CrowdSec.


---
## Install for Linux

When you're logged in you will have all the information to install the Linux.


---
## Install for Windows

-Go to the [GitHub page.](https://github.com/crowdsecurity/crowdsec/releases/latest)

-Download the .msi file on the Windows computer. (server and workstation)

-Launch it.


![](images/module-373-079.png)


![](images/module-373-078.png)


![](images/module-373-077.png)


![](images/module-373-076.png)


![](images/module-373-075.png)


Contrary to Linux, CrowdSec does not support the automatic configuration at installation time. If you want to be able to detect something other than RDP or SMB brute force, then you will need to customize your acquisition configuration.

- Launch Powershell as an administrator in CrowdSec's folder.

`-``Command:` .\cscli collections install crowdsecurity/windows-firewall


![](images/module-373-074.png)


-Open the acquis.yaml file in "C:\ProgramData\CrowdSec\config".

-Add this to it.


![](images/module-373-073.png)


-Reboot the computer.


---
## Advanced Install for Windows

If you want your Crowdsec with block abilities, then you need to install the Windows Firewall Bouncer Installation.

-Go to the [dedicated page.](https://github.com/crowdsecurity/cs-windows-firewall-bouncer/releases)

-Download the bundle file. (contain all dependancies)

-Launch it.


![](images/module-373-072.png)


![](images/module-373-071.png)


![](images/module-373-070.png)


![](images/module-373-069.png)


![](images/module-373-068.png)


![](images/module-373-067.png)


![](images/module-373-066.png)


![](images/module-373-065.png)


![](images/module-373-064.png)


