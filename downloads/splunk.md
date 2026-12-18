<!-- htb-academy-module: 364 -->

# Introduction to Splunk
---


#### What is Splunk?

Splunk is the data platform that powers enterprise observability, unified security, and limitless custom applications in hybrid environments. Splunk is one of the most popular security solutions in the cybersecurity industry. This is why we'll show you how this product works.


#### Requirements


---
## Sizing

To help you define your Splunk Server's sizing, you can use Splunk Sizing on [this website.](https://splunk-sizing.soclib.net/)


![](images/module-364-002.png)


#### System Requirements

The official documentation gives you the system requirements for Splunk Enterprise on-premises here: [Splunk Requirements](https://docs.splunk.com/Documentation/Splunk/9.0.1/Installation/Systemrequirements)


#### Ports

Don't forget to open ports on your firewall. The default ports needed are:

-9997 for forwarders to the Splunk indexer

-8000 for clients to the Splunk Search page

-8089 for splunkd (also used by deployment server)


If needed more check this: [Splunk Common Network Ports v2.0.3](http://downloads.jordan2000.com/splunk/Splunk-Common-Network-Ports-v2.0.3.png)

NOTE: After 60 days you can convert to a perpetual free license


![](images/module-364-001.png)


This module was produced by Julien Garcia. You can find his social media accounts below.

[LinkedIn](https://www.linkedin.com/in/jgarcia-cybersec?miniProfileUrn=urn%3Ali%3Afs_miniProfile%3AACoAAAm8kPsBMOkUKt0Gf5YN4EFjqsUutwLlGD0&lipi=urn%3Ali%3Apage%3Ad_flagship3_search_srp_all%3BLtbfvD1MTimA%2B0PeSDH24Q%3D%3D) [Twitter](https://twitter.com/geekmunity_FR)


# Splunk Installation on Windows
---

For the training, we are gonna install Splunk on a Windows Server 2022 virtual machine.


1- Go to the

Splunk Site


2- Create an account


3- Download the MSI installer


![](images/module-364-008.png)


4- Read the Licence Agreement I know, this seems useless and no one will do it, but YOU need to read it and understand it. It will contain all your enterprise information. You need to know what will be done with your data"


![](images/module-364-007.png)


5- Accept the Licence Agreement For the training, we going to customize options, so press "Customize Options" even if we don’t change the default configurations.


![](images/module-364-006.png)


6- Select where you want to install Splunk

7- Install Splunk as a local System

8- Set the credentials


![](images/module-364-005.png)


9- Launch this install and wait

10-Check the Splunk Installation

After the job is done, try to connect to: https://127.0.0.1:8000


![](images/module-364-004.png)


![](images/module-364-003.png)


Congratulation, you have installed Splunk!


#### Supervision

If you go to services.msc you will find a "Splunkd Service" which has a startup type "automatic" and it must be in running status. You can monitor this service and status to check your Splunk state.


# Splunk Installation on Linux
---

For this part, we will use an Ubuntu 22.04 Desktop computer. It will work with other distributions and a server one, but since I used the VM for other things it will be easier.


#### Installation via GUI

1- Go to the Splunk Site

2- Create an account

3- Download the .deb file


![](images/module-364-015.png)


4- Go to your Downloads folder


![](images/module-364-014.png)


5- Right Click on it > Open with Other Applications > Software Install


![](images/module-364-013.png)


Click on the "Install" button and wait.


![](images/module-364-012.png)


Then it will install successfully.


#### Installation via CLI

1-Go to the Splunk Site

2-Create an account

3-When you try to download it, check the upper right corner


![](images/module-364-011.png)


4-Click on "Command Linux Wget", it will give you the command you need to download it.

5-For this section, I will use the tgz format


![](images/module-364-010.png)


6-Open your terminal

7-Go to your installation folder (/opt for me)

8-Paste the command given a few steps ago

9-Add "sudo" if needed


![](images/module-364-009.png)


10-Go to root user

11-Extract it with this command:

```shell
tar xvzf splunk-9.0.1-82c987350fde-Linux-x86_64.tgz
```


12-Launch it: /opt/splunk/bin/splunk start --accept-license

13-Answer the questions


![](images/module-364-020.png)


14-Try to connect to the link given


![](images/module-364-019.png)


![](images/module-364-018.png)


15-Check The Splunk Installation


By default, Splunk on Linux doesn't run at the system startup. To make it start, run this command in root:

/opt/splunk/bin/splunk enable boot-start


![](images/module-364-017.png)


Restart and check the status:


/opt/splunk/bin/splunk status


![](images/module-364-016.png)


If you look at the output, Splunk started successfully.


# Splunk Universal Forwarders
---

For the training, we are going to install the universal forwarder in the default configuration. Our goal is to send Windows logs to Splunk.

- Go to the Windows computer

- Download the [setup file](https://www.splunk.com/en_us/download/universal-forwarder.html)


![](images/module-364-031.png)


- Read the Splunk General Terms - Download the MD5


![](images/module-364-030.png)


- Open the md5 file to have the checksum: at this time is: 83a09c64537832701320609e665e3e7

- Check your MD5 with this PowerShell command "Get-FileHash .\splunkforwarder-9.0.0.1-9e907cedecb1-x64-release.msi -Algorithm md5" to confirm you've got the right installer.


![](images/module-364-029.png)


Launch the setup

Read the Licence Agreement


![](images/module-364-028.png)


Accept the Licence Agreement

Select "an on-premises Splunk Enterprise instance" because we have to install Splunk on an on-premise server.


![](images/module-364-027.png)


Once again, we use the default configuration. Maybe in your company, you will use a service account to run the Universal Forwarder.


![](images/module-364-026.png)


- Give a username to Universal Forwarder.

- Give the server IP or Hostname and the port to the receiving indexer. I use the IP because I have no DNS in my lab. We don't have to change any configuration during Splunk installation so the port used is 9997


![](images/module-364-025.png)


Why do we give IP in receiving indexer and not in the deployment server? Because we don't have a Deployment server. A deployment server is a server that can send a configuration for your universal forwarder.

- Launch the install


#### Check Universal Forwarder for Windows Installation

- Go to services.msc

- Check if "SplunkForwarder Service" is up.


![](images/module-364-024.png)


- Check if communication is open with Powershell command: "Test-NetConnection -Computername Splunk_IP -port 9997"


![](images/module-364-023.png)


Congratulation, you have installed Splunk!


#### Check on Splunk

- Go to your Splunk Server

- Go to Settings > Forwarder management


![](images/module-364-022.png)


You must see your Windows Computer on this page.


![](images/module-364-021.png)


If you don't see your computer after a few minutes, try to restart the Splunk Universal Forwarder service, and check if the connection between client and server is okay.


# Add Data to Splunk
---

In Splunk, you can add data in different ways. Here we are going to see the forwarder installed on the Win10 computer and with the upload of a log file.


#### Add Data from Forwarder

- Go to Settings >Add Data


![](images/module-364-043.png)


- Select "Forward" at the bottom


![](images/module-364-042.png)


Add the computer to the selected host and give it a Server Class Name

Click "Next"


![](images/module-364-041.png)


Select what you want to monitor, in this case, we want to collect the local event log from this computer.

Select which log you want

Click "Next"


![](images/module-364-040.png)


Select the index where the logs need to be put.

I choose to create a new one named "WinLog_clients". For this, click on "create a new Index"

Click Review to check and then submit.


Now, you can click "start searching" to try to find your last connection on the client's computer.


#### Check Your Indexes

Go to Settings > Indexes


![](images/module-364-039.png)


Search the index you create previously


![](images/module-364-038.png)


As you see there is no incoming event, you are going to configure it now.


#### Add Receiver

Go to Setting > Forwarding and receiving

Click to add new receiving


![](images/module-364-037.png)


Add the 9997 port (it's the default one, remember it in the previous document)

Wait a few minutes and check your indexes again, you will see new values


![](images/module-364-036.png)


Try a quick search


![](images/module-364-035.png)


#### Add Data From Uploaded Logs

Go to Settings > Add Data


![](images/module-364-034.png)


Select "Upload" in the bottom left corner


![](images/module-364-033.png)


Push the file you want to upload, then click "Next"


![](images/module-364-032.png)


Check how Splunk will read your file, then press Next if everything is okay

Select a host field value if needed, and the index which is going to be used (left default in the exercise)

Continue to the end, and start searching on it


# Search on Splunk
---

Let's take a tour on the Search page. As you see, there is a lot of information to learn, let's try to clarify them.


![](images/module-364-054.png)


#### Traps and Tips

- Field names are case sensitive

- Field values are not case sensitive

- The wildcard is available (use *)

- You can use operators such as AND, OR, NOT


#### Date Selection

The first thing to do is to select the data range.


![](images/module-364-053.png)


From here you can choose:

- Presets (today, last week, last year, last 24 hours, etc.)


![](images/module-364-052.png)


- Relative (beginning of the hour, X minutes ago, X weeks ago, etc.)


![](images/module-364-051.png)


- Real-time

- Date range (between 00:00 DD/MM/YYYY and 24:00 DD/MM/YYYY)


![](images/module-364-050.png)


- Date & time range (same but you can choose an hour)


#### Timeline

When you perform a search, Splunk displays a Timeline


![](images/module-364-049.png)


#### Search Mode

There are three modes, you will use mostly the Smart Mode.


![](images/module-364-048.png)


![](images/module-364-047.png)


#### Search Bar


![](images/module-364-046.png)


This is where you make your request. As we said previously, you can use the wildcard character ("*") and operators. You can mix it all!

- Search for a username with "Je" on it. Try "Username=Je*" You will find username like Jeanne, Jean, etc.

- Search for connection on the computer named computer1. Try "eventid=4624 AND computername=computer1"

- Search for every connection on the computer except the domain controller. Try "eventid=4624 NOT computername=domaincontroller"

- Remember to use "Search History"


#### Fields

Fields are available on the left. Here you have each field available in your search.


![](images/module-364-045.png)


Select the field to have information about it.


![](images/module-364-044.png)


#### Save As

In this menu, you can choose to save your request as a report, alert, or dashboard.


# Creating and Managing Splunk Reports
---


#### What is a Report?

Basically, reports are saved search results. Reports can be scheduled or can be executed when needed.


#### Exercise

For this part, we are going to use a simple request to find connections failed with account that contain admin. Our request is: `source="WinEventLog:`" index="winlog_clients" EventCode=4625 AND Nom_du_compte=Admin*

Maybe you need to change the "Nom_du_compte" to "accountname".

- Try your request in the search bar


![](images/module-364-065.png)


- Goes to the Save As menu and select


![](images/module-364-064.png)


- Give a title and a description of your report


![](images/module-364-063.png)


- Save and go to View


![](images/module-364-062.png)


#### Edit or Delete an Existing Report

- From the Search App, go to the Reports sections


![](images/module-364-061.png)


![](images/module-364-060.png)


Here you can find all existing reports.

- Select the report created a few minutes ago.


![](images/module-364-059.png)


- From here you can see information about your report.

- Select the Edit button


![](images/module-364-058.png)


#### Exercise

We are going to schedule this report for every day at 08 AM to have the connections fail yesterday.

- Select "Edit Schedule"

- Check "Schedule Report"


![](images/module-364-057.png)


![](images/module-364-056.png)


- Configure it.


In this exercise, you don't use trigger actions, but I invited you to check what you can do when your report is generated (like sending an email, launching a script, etc.)

- Save and review the information in your report.


![](images/module-364-055.png)


# Alerts on Splunk
---


#### What is an Alert?

Alerts are saved searches that trigger when certain conditions are met. They can be scheduled or in real-time. In that case, be careful not to overload your Splunk server.


#### Exercise

Use the same request as in the report section and save it as an alert.


![](images/module-364-066.png)


As you see, you have more information to display than a simple report. You will need to select the type of alert (scheduled or in real-time), when it must be run (if you have more than 35 connections failed for example), and the action.


# Dashboards
---

A dashboard is nothing more than a dashboard. Here you can find a lot of information you need.
You can make one for analysts, and one for your customers, with different types of information. If you use always the same requests and always need the same information, then making a Dashboard is a good idea.


#### Exercise

Use the same command as previously used and save it as a New Dashboard called "SOC L1". Because it's for all people in SOC, you must share it.


![](images/module-364-067.png)


Here we have only one panel, but you can add other panels to this dashboard


# Splunk Health Status Check
---

When you're connected to Splunk, click near the Administrator menu.


![](images/module-364-068.png)


On the left control panel, you have the status of each part of Splunk Server. On the right control panel, you have the description of each signal.


# User Management on Splunk
---


#### Roles

By default Splunk give you some roles, to find or create a new role, go to Settings > Roles


![](images/module-364-072.png)


![](images/module-364-071.png)


From here you can edit or add a new role. A role can give you permission on the Splunk server, Splunk request, on which events you can see or which events you can not see, etc.


#### Users

When you install it, Splunk gives you only one user, which is admin. A good practice is to create another administrator account and use admin only in emergency cases. Thus, if you see an admin connection you can see there is a problem.

To find the users list and create a new one, go to Settings > Users.


![](images/module-364-070.png)


Every user must have a role.


#### Password Management

When you install Splunk, they only ask for an 8 character password, no matter the complexity. You can modify it on Settings > Password Management


![](images/module-364-069.png)


