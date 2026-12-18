<!-- htb-academy-module: 421 -->

# Introduction to Wazuh
---

Wazuh is an open-source cybersecurity platform. The Wazuh project started as a fork of Ossec-HIDS in 2015 and completed many important shortcomings with the additional features in time and become a comprehensive cyber security solution.

Wazuh now includes many SIEM (Security Information and Event Management) and XDR (eXtended Detection and Response) capabilities, and that's why it's called a cybersecurity platform, not just SIEM or XDR.

The following list will give you some insights and summarizes Wazuh’s capabilities as a complete cybersecurity platform:

- Collection, correlation, and analysis of security events.

- File integrity monitoring (FIM).

- Malware and rootkits detection.

- Security configuration assessment (SCA).

- Agent-based vulnerability detection.

- Security monitoring for cloud-native applications, containers and Kubernetes.

- Threat detection for SaaS solutions and cloud providers.

- MITRE ATT&CK and regulatory compliance mapping.

- Automated responses to detected threats.


`Note:` End of the module (Sample Attack Scenarios) you'll practice incident investigation with Wazuh.


---
## How to Connect to the Wazuh Lab?

1- Click the connect button and wait for the deployment (About 3-4 minutes)

2- After the button appears, click it


![](images/module-421-003.png)


![](images/module-421-002.png)


3- Go to http`s`://IP-Address on your browser


![](images/module-421-001.png)


4- Put the credentials (letsdefend:letsdefend123)


# Capabilities of Wazuh
---

Wazuh Security Platform includes many features to be considered as a complete security platform. In this topic, we will briefly talk about what these features are.


#### Security Analytics

Wazuh collects events from log sources, combines, and indexes them to detect threats. Thanks to its advanced rule and correlation structure, it offers a ready-to-go structure against many attack types. Logs are collected in real time and can respond to attacks if desired by performing attack detection very quickly.

For example, detection and reporting of port-scan activity from Firewall logs.


#### Intrusion Detection

Wazuh Agent can detect suspicious activities such as malware, rootkits and etc. on the systems where it is installed. It can monitor and detect suspicious hidden processes and files, as well as new ports that are opened in the listening mode. It has signature-based, advanced regex expressions and IoC-based intrusion detection mechanism. In other words, Wazuh Agent can not only collect logs, but also perform security breach checks on the endpoint.

For example, detecting and reporting that a new port is opened in the listening mode by the attacker in order to get a bind-shell on the Endpoint.


#### Log Data Analysis

Wazuh Agent collects the important logs (system, security, application, etc.) on the endpoint where it is installed and can detect and report potential threats, abnormal system activities or errors by passing them through the rule set. For these situations, it provides information by generating alarms according to the Wazuh rule set.

For example, detecting and reporting the change in the "Domain Admin" group from Windows Security logs.


#### File Integrity Monitoring

Wazuh agent periodically checks and detects changes, deletions, and additions on the endpoint such as content, ownership, access permissions of important files and directories and generates reports and alarms regarding to these. Regulations such as PCI-DSS make this control mandatory.

For example, detecting and reporting the change in the /etc/hosts file on a Linux system.


#### Vulnerability Detection

Wazuh Agent pulls the application inventory on the system it is installed to the Wazuh Server. It associates this application inventory with the periodically updated CVE (Common Vulnerabilities and Exposure) database and reports it with the reference information if there is a matching application.

For example, detection and reporting of CVE-2017-8516 vulnerability in MSSQL 2014 package installed on Windows system.


#### Configuration Assessment

Wazuh Agent performs security configuration checks on the operating system it is installed on and the applications installed on the operating system, and reports them together with its recommendations. Wazuh Agent periodically performs these scans and generates a fail or pass report on the configurations it controls.

For example, it detects and reports if direct SSH access can be made with the root user on Linux systems.


#### Incident Response

Wazuh can take action on the system where suspicious activity occurs when certain criterias are met. It is capable of doing this by running the script files it has prepared with the appropriate scripting language for the relevant endpoint. For example, if a user logs into Active Directory during non-working hours, it can generate an alarm, and also, when this alarm is generated, it can take proper action to disable the user account logged in on the relevant system.

For example, disabling the user who successfully logged in after a brute force attack.


#### Regulatory Compliance

Wazuh provides the security controls necessary to comply with industry standards and regulations as well as generates reports according to regulations such as PCI-DSS, GDPR, NIST, HIPAA.

For example, payment infrastructure organizations subject to PCI-DSS regulation can quickly report “10.2.4-Invalid logical access attempts” that Wazuh has addressed.


#### Cloud Security

Wazuh offers ready-made modules for obtaining logs of related environments from known cloud infrastructure providers (AWS, GCP, Azure). It analyzes the logs collected from the relevant cloud infrastructure providers and also reports suspicious situations. In addition, there is a module for obtaining Office365 logs.

For example, it detects and reports AWS S3 Bucket addition and deletions.


#### Containers Security

Wazuh monitors the main host system and containers running Docker, detects and reports the threats, vulnerabilities, and anomalies. Wazuh Agent can monitor Docker images, volumes, network settings and running containers thanks to its native integration with Docker.

For example, it can detect and report Docker image pull, run, delete activities.


# Architectural Structure of Wazuh
---

Wazuh can be installed as an all-in-one or distributed structure in an on-prem installation architecturally. The on-prem solution is completely free to use. It offers Wazuh Cloud infrastructure for a fee. It offers free trial for 14 days. On-prem and cloud solutions are the same in terms of features and technical competence.


---
## Central Wazuh Components

Wazuh consists of 4 basic components. Wazuh-Agent collects events from endpoints and forward them to Wazuh Server. Wazuh Server analyzes incoming events and generates alarms by passing them through rule correlation. It transmits the alarms it generates to Wazuh Indexer with the filebeat tool for indexing. Wazuh Dashboard, on the other hand, allows indexed data to be displayed on the web interface.


#### Wazuh Indexer

The Wazuh indexer is a highly scalable full-text search and analysis engine. It is responsible for indexing and storing alerts generated by the Wazuh server. It can be installed as a single-node or multi-node cluster, depending on the environment needs.


#### Wazuh Server

The server manages the agents, configuring and updating them remotely when necessary. This component analyzes the data received from the agents, processing it through decoders and rules and using threat intelligence to look for indicators of compromise.


#### Wazuh Dashboard

A flexible and intuitive web interface for data mining, analysis, and visualization. The dashboard is used to manage the Wazuh configuration and monitor its status.


#### Wazuh Agent

The Wazuh agent is a multi-platform component that runs on the endpoints to be monitored. It provides detection, prevention and response capabilities.

`Note`: Wazuh can also collect logs from log sources with syslog or agentless (ssh authentication) features other than the Wazuh agent.


![](images/module-421-006.png)


---
## Hardware Requirements

Hardware requirements are largely determined by the number of systems to be logged. All-in-one installation will be sufficient to log from around 100 systems. The table below shows approximate hardware requirement information.


![](images/module-421-005.png)


---
## Ports Requirements

The ports used by Wazuh Server and other components are listed in the table below. In cases where local firewall is used on Wazuh Server or access is required from different environments, access to the following ports should be allowed:


![](images/module-421-004.png)


---
## Operating system

Wazuh central components can be installed on the following Linux distributions with 64bit Linux kernels.

- Amazon Linux 2

- CentOS 7, 8

- Red Hat Enterprise Linux 7, 8, 9

- Ubuntu 16.04, 18.04, 20.04, 22.04

In this part of our training, we have covered topics like the Wazuh server components, the minimum resource requirements, the operating system it supports as well as the ports that must be allowed to be used.


# Wazuh Server Installation
---

There are 2 methods to install Wazuh Server on your own system easily which allows you to install all the components yourself. These methods are as follows:

1. Wazuh Installation Script
2. Wazuh OVA Image

You can visit this link for alternative installation (Offline, Amazon, Docker, etc.) methods.


---
## Wazuh Installation Script

You can install the Wazuh Server using the installation script provided by Wazuh after installing one of the specified operating systems on the appropriate system resource mentioned in the Wazuh Architecture topic.


`Step1:` Run the following command on the Linux distribution you have installed. This script will install the last stable version 4.3.x as of March 2023. You can visit this link for the current version.

Command:

```shell
curl -sO https://packages.wazuh.com/4.3/wazuh-install.sh && sudo bash ./wazuh-install.sh -a
```


`Step2:`After the installation is completed successfully, the URL to the Wazuh dashboard as well your username and password information will be displayed on the screen as follows. You will be able to access to Wazuh Dashboard with this information.


![](images/module-421-009.png)


---
## Wazuh OVA Image

Another way to easily use Wazuh on your own system is to use the ready to go image provided by Wazuh.


`Step1:` You can download the latest stable version 4.3.x OVA image on this link. When you install it, you can access the latest version of Wazuh Server on this link.


`Step2:` You should have the resource requirements for the installation for the ready to go image is below:


![](images/module-421-008.png)


`Step3:` Upload the downloaded OVA image to a virtualization platform such as VMware Workstation, ESXi or VirtualBox and start it.


`Step4:` You can access the virtual machine that you have imported the OVA image via the console or via SSH using the information below:


![](images/module-421-007.png)


`Step5:` After accessing the virtual server through the console, you can find the server IP address by running the command below.

Command:

```shell
ip a
```


![](images/module-421-012.png)


`Step6:` You can access the Wazuh Dashboard with the Wazuh Server IP address you obtained along with the username and password information below.


![](images/module-421-011.png)


Wazuh Dashboard login screen:


![](images/module-421-010.png)


We have covered the Wazuh server installation in this chapter of our training. After the Wazuh server is installed and configured it starts collecting and analyzing the logs of the operating system (RedHat, Centos, Ubuntu, etc.) on which it was installed. After logging into the Wazuh dashboard interface, you will be able to see the information and data of the system on which Wazuh server is installed. The next topics will show you how to install Wazuh agent on Windows and Linux systems.


# Windows Wazuh Agent Installation and Log Collection
---

Wazuh agent runs on the endpoint you want to monitor and communicates with the Wazuh server, sending data in near real-time through using encrypted protocols. You can monitor your Windows systems with Wazuh, from Windows XP to the latest available versions including Windows 11 and Windows Server 2022.


`Note:` Administrator access is needed to install the agent.

`Note-2:` For communication between the Wazuh agent and Server, the specified network communications outlined in the Wazuh Architecture section must be in place.


To install the Wazuh agent on a Windows system that you have prepared and collect logs, you can follow the instructions below:


---
## Wazuh Agent Installation


`Step 1:` On the Windows system where you will install Wazuh agent, download the installation package from this link.


`Step 2:` Launch Powershell or CMD using Administrator authorizations.


`Step 3:`Run the following command for Wazuh agent installation via CMD.

(Change the WAZUH_MANAGER IP address with your own Wazuh Server IP address.)

Command:

```shell
wazuh-agent-4.3.10-1.msi /q WAZUH_MANAGER="172.16.8.132"
```


![](images/module-421-013.png)


Alternatively;


`Step4:`Run the following command for Wazuh agent installation via Powershell.

(Change the WAZUH_MANAGER IP adress with your own Wazuh Server IP adress.)

Command:

```powershell
PS C:\> .\wazuh-agent-4.3.10-1.msi /q WAZUH_MANAGER="172.16.8.132"
```


![](images/module-421-022.png)


---
## Wazuh Agent Control

First it is checked whether the Wazuh agent you have installed is registered and active on Wazuh Server.


![](images/module-421-021.png)


---
## Collecting the Windows Logs with Wazuh Agent

Wazuh agent collects System, Security, and Application event logs by default after Windows is installed on the system. We can access this information from Wazuh agent's configuration file.

To access the Wazuh agent interface and configuration file, please follow the steps outlined below.


`Step1:` Right-click on Start -> OSSEC -> Manage agent and "More -> Run as administrator" to start "Manage agent" (i.e. the interface application of Wazuh agent).


![](images/module-421-020.png)


or,


`Step2:` Open "C:\Program Files (x86)\ossec-agent\" directory, right click on the "win32ui.exe" application in the directory and launch it as "Run as administrator".


![](images/module-421-019.png)


`Step3:` In the Wazuh agent Manager interface application, the agent configuration file can be opened from the "View -> View Config" section. The configuration file contains information such as the server information to which the agent will send the data, which logs will be collected, and which modules will be active.


![](images/module-421-018.png)


Log collection section in the configuration file;


![](images/module-421-017.png)


`Step4:` For the changes made in the configuration file of the Wazuh agent to take effect, it is necessary to restart the Wazuh agent service. This can be done either through the agent application interface or from the command line (cmd, powershell).

Restarting the agent service from the command line:

(Open CMD or Powershell with Administrator access.)

Command:

net stop wazuhsvc

Command:

net start wazuhsvc


![](images/module-421-016.png)


Restarting the agent Service from the agent interface;

The agent is restarted with the "Manage -> Restart" option from the Wazuh agent Manager interface.


![](images/module-421-015.png)


---
## Collecting Windows Sysmon Logs with Wazuh Agent

To learn about Windows Sysmon, you can see the “Log Analysis with Sysmon” module. Once the Sysmon is installed on your Windows system, you can collect the Sysmon logs it generates using the Wazuh agent and send them to the Wazuh Server.


`Step1:` On the system where Sysmon logs will be collected, the "Wazuh agent Manager" application is opened with administrator access, and the configuration file is opened from the "View -> View Config" menu.


`Step2:` Under the <!-- Log Analysis --> section in the configuration file, the lines required for the collection of Sysmon logs below are added and the configuration file is saved.

<localfile>


<location>Microsoft-Windows-Sysmon/Operational</location>


<log_format>eventchannel</log_format>


</localfile>


![](images/module-421-014.png)


`Step3:` After saving the configuration file, the Wazuh agent service is restarted.


`Step4:` To check that Sysmon logs are collected successfully after the restart, the "Wazuh agent Manager" application is opened with administrator access, and the configuration file is opened from the "View -> View Logs" menu. An informational log should be detected in the log file that Sysmon logs are analyzed as follows.

2023/02/25 00:35:12 wazuh-agent: INFO: (1951): Analyzing event log: 'Microsoft-Windows-Sysmon/Operational'.


`Step5:`To trigger the default Sysmon rules in Wazuh Server, you can perform a few suspicious activities. Execute the "lsass.exe" and "svchost.exe" commands using PowerShell on a Windows system where the Wazuh agent is installed.

Command:

svchost.exe

Command:

```shell
lsass.exe
```


![](images/module-421-026.png)


`Step6:` To access the summary panel for a specific agent on the Wazuh Dashboard, click on the "Open summary panel for this agent" button located in the Actions section of the relevant agent on the Wazuh -> agents screen.


![](images/module-421-025.png)


`Step7:` The filter "rule.groups is sysmon" is added by clicking the "Add Filter" button in the "Security Events" section.


![](images/module-421-024.png)


`Step8:` After adding the filter, the Sysmon events generated for the test are monitored. By clicking on the ">" sign on the left side of the events, all the details related to the event can be accessed.


![](images/module-421-023.png)


In this section, we have covered the installation of the Wazuh agent on Windows systems and the transmission of logs to the Wazuh Manager. Additionally, to capture more activity records beyond the standard logs generated by the Windows system, we installed Sysmon. We then collected Sysmon logs using the Wazuh agent and sent them to the Wazuh Manager.


# Linux Wazuh Agent Installation and collecting Logs
---

Wazuh agent runs on the endpoint you want to monitor and communicates with the Wazuh server, sending data in near real-time through using encrypted protocols.  The following steps can be followed to install the Wazuh agent on Linux systems.

`Note:` To install Agent on your system root authorization is needed.

Wazuh agent tracks the log files below on Linux systems by default.


![](images/module-421-027.png)


---
## Wazuh Agent Installation (Redhat/Centos)


`Step1:`GPG key is imported.

Command:

```shell
rpm --import https://packages.wazuh.com/key/GPG-KEY-WAZUH
```


`Step2:`Repo is added.

![](images/module-421-028.png)


`Step3:`Wazuh agent installation is accomplished with the command below.

Command:

```shell
WAZUH_MANAGER="172.16.8.132" yum install wazuh-agent
```


`Step4:`The activation and initiation of the agent service are ensured at system startup.

Command:

```shell
systemctl daemon-reload
```


Command:

```shell
systemctl enable wazuh-agent
```


Command:

```shell
systemctl start wazuh-agent
```


`Step5:` Repo is disabled.

Command:

```shell
sed -i "s/^enabled=1/enabled=0/" /etc/yum.repos.d/wazuh.repo
```


`Step6:`Wazuh is controlled via Dashboard.


![](images/module-421-029.png)


---
## Wazuh Agent Installation (Debian/Ubuntu)


`Step1:`GPG key is imported.

Command:

```shell
curl -s https://packages.wazuh.com/key/GPG-KEY-WAZUH | gpg --no-default-keyring --keyring gnupg-ring:/usr/share/keyrings/wazuh.gpg --import && chmod 644 /usr/share/keyrings/wazuh.gpg
```


`Step2:`Repo is added.

Command:

```shell
echo "deb [signed-by=/usr/share/keyrings/wazuh.gpg] https://packages.wazuh.com/4.x/apt/ stable main" | tee -a /etc/apt/sources.list.d/wazuh.list
```


`Step3:`Package details are updated.

Command:

```shell
apt-get update
```


`Step4:`Wazuh agent installation is completed with the command below.

Command:

```shell
WAZUH_MANAGER="172.16.8.132" apt-get install wazuh-agent
```


`Step5:`Agent service is activated and started at system startup.

Command:

```shell
systemctl daemon-reload
```


Command:

```shell
systemctl enable wazuh-agent
```


Command:

```shell
systemctl start wazuh-agent
```


`Step6:` Repo is disabled.

Command:

```shell
sed -i "s/^deb/#deb/" /etc/apt/sources.list.d/wazuh.list
```


Command:

```shell
apt-get update
```


`Step7:`Wazuh is controlled through the Dashboard.


![](images/module-421-030.png)


---
## Collecting Nginx Logs with Wazuh Agent

The default logs collected by the Wazuh Agent after initial installation are specified at the beginning of the topic. Follow the steps below If there is a need to collect logs other than these default logs as well as to collect access logs of an Nginx web application using the Wazuh Agent.


`Step1:` Complete the Nginx installation on Ubuntu with Wazuh Agent installed as shown below, and start the Nginx service.

Command:

```shell
apt install nginx
```


Command:

```shell
systemctl start nginx
```


`Step2:`Nginx log file is added into the Wazuh agent configuration file.

Command:

```shell
nano /var/ossec/etc/ossec.conf
```


`Step3:`The following lines are inserted in the section at the bottom of the configuration file where the information about which logs will be collected is found, and the configuration file is saved.

![](images/module-421-032.png)


![](images/module-421-031.png)


`Step4:`The Wazuh Agent service is restarted to detect the changes to the configuration file.

Command:

```shell
systemctl restart wazuh-agent
```


`Step5:` The Wazuh agent is ensured to read the Nginx log file and send the logs. The nginx expression is searched in the ossec.log file.

Command:

```shell
cat /var/ossec/logs/ossec.log |grep nginx
```

Additionally, an informational log as follows should be detected in the log file indicating that Nginx logs are analyzed.

2023/02/25 13:26:50 wazuh-logcollector: INFO: (1950): Analyzing file:


'/var/log/nginx/access.log'.


`Step6:`Several examples of suspicious web activities that will hit the default Nginx rules in the Wazuh server are performed. On Ubuntu with Wazuh Agent installed, a request is issued to the following URLs via the terminal or browser.

Command:

```shell
curl http://localhost/cmd.exe
```


Command:

```shell
curl http://localhost/select+
```


`Step7:` We can see the Nginx logs we are receiving on the Wazuh -> Agents screen on the Dashboard by clicking the "Open summary panel for this agent" button in the Actions section of the corresponding agent.


![](images/module-421-035.png)


`Step8:` From the screen that appears, the "Security Events" section is selected and the filter "rule.groups is web filter" is added by clicking the "Add Filter" button.


![](images/module-421-034.png)


`Step9:` As a result of the added filter, Nginx events generated for the test are visible. By clicking on the ">" sign on the left side of the events, all the details about the event can be accessed.


![](images/module-421-033.png)


In this topic, we have covered the installation of Wazuh-Agent on Linux systems (CentOS and Ubuntu) and the forwarding of logs to Wazuh-Manager. Additionally, we have installed a web server (nginx) on the Linux system, collected web server access logs using Wazuh-Agent, and forwarded them to Wazuh-Manager.


# Collecting Logs with Syslog
---

Wazuh Server collects logs with syslog from log sources (Firewall, Switch, IPS/IDS, etc.) where the agent is not available. In order to do this, syslog settings must be configured both on the Wazuh Server and on the system to which the logs will be sent.

The following steps are taken to collect logs with syslog on Wazuh Server.


---
## Wazuh Server Syslog Setting


`Step1:` To configure the required settings (port, protocol, log_send_ip) within the "remote" tags, the "/var/ossec/etc/ossec.conf" file on the Wazuh Server is opened.

![](images/module-421-037.png)


![](images/module-421-036.png)


`Step2:`To apply the configuration changes, the Wazuh Manager service needs to be restarted.

Command:

```shell
systemctl restart wazuh-manager
```

Wazuh Server is now configured to collect logs sent via syslog from IP address 172.16.8.88. If appropriate decoder and rules are available for the logs coming to Wazuh Server via syslog, the logs will be parsed and the alarm will be generated and displayed on the dashboard.


---
## Configuring Syslog Settings for Unavailable Wazuh Agent Log Sources

Usually, logs from devices such as Firewall, Switch, Proxy, DLP, etc. can be configured through the log settings section which is available in their own product configurations since the Wazuh Agent cannot be installed on these systems. In this section, an example will be provided on how to configure the sending of logs from the PfSense Firewall to the Wazuh Server.


`Step1:` After logging into the PfSense Firewall interface, Status -> System Logs -> Settings -> Remote Logging Options window opens.


`Step2:` The relevant settings are selected and saved.


![](images/module-421-042.png)


`Step3:` It is checked whether logs are coming from PfSense via Wazuh Server. With the Ngrep command, data coming in/out over the network can be seen clearly.

Command:

ngrep -d eth0 host 172.16.8.88 and port 514


![](images/module-421-041.png)


`Step4:` To verify if the incoming logs are being parsed by the Wazuh Server and hitting a rule, the Wazuh-Logtest application can be utilized. Access the Wazuh-Logtest application through the Wazuh Dashboard on Wazuh -> Tools -> Ruleset Test screen.


![](images/module-421-040.png)


`Step5:` You can see the parsing and rule match results of the log by providing the raw version of the log captured with ngrep to the logtest application that runs.

Sample output without decoder and rule match. (Decoder and rule must be written for these logs. It will be mentioned in Custom Log Parsing and Custom Rule/Correlation Writing topics).


![](images/module-421-039.png)


Decoder and Rule match example output. After the ssh logon failure log is given to the wazuh-logtest application, we can see that the result is processed in 3 separate phases as follows:


![](images/module-421-038.png)


In this topic, we have explored the process of collecting logs using syslog from systems where Wazuh-Agent cannot be installed, such as Firewalls, Switches, IPS/IDS. Specifically, we have learned how to send PfSense firewall logs to the Wazuh-Manager using syslog and how to view these logs from the command line on the Wazuh-Manager side.

However, it's important to note that not all logs received through Wazuh-Agent or syslog are guaranteed to be parsed correctly. Therefore, we have also learned how to verify the presence of a decoder (parser) for the collected PfSense logs.


# The Use of Wazuh Dashboard
---

Wazuh Dashboard is an interface that allows you to perform many tasks such as administrative operations of Wazuh, tracking and reporting of events, reporting of logs collected from agents and syslog sources, compliance reports with regulations, and vulnerability detection reports on a single screen.

You can access Wazuh-Dashboard from the web interface https://wazuh-server-ip-address. After logging in (user:admin, pass:admin), a default page will open as below.


![](images/module-421-058.png)


The screens mentioned in other topics (e.g., Agents, Tools screens) will not be covered again within this topic.


---
## Security Events

It is the reporting screen where the logs collected from various sources (e.g., servers, firewalls, etc.) are analyzed. This screen provides information about the number of events that occurred within a specific time frame, their representation based on the Mitre Att&ck tactic names, and the name of the agent that collected the most logs. The Events tab allows you to view all the details of the collected events.


![](images/module-421-057.png)


---
## Integrity Monitoring

This screen displays accessibility information (rwx), ownership information (user-group), and change information (hash change) for files in critical files and directories. These files are monitored by default on the systems where Wazuh-Agent is installed, and any potential changes are reported.


![](images/module-421-056.png)


---
## Policy Monitoring

Wazuh-Agent conducts Rootcheck on the files it monitors using syscheck (integrity monitoring) on the installed systems, and it reports potentially malicious files. It performs Rootkits Detection through Rootcheck, which means it detects rootkits both at the kernel and user levels. The corresponding reports can be accessed from this screen.


![](images/module-421-055.png)


---
## System Auditing

It is the screen that reports the access to important files of commands executed on the command line by processing the logs of the auditd service on Linux systems.


![](images/module-421-054.png)


---
## Security Configuration Assessment (SCA)

SCA helps implement security configuration checks (e.g. setting a secure password policy) on the agent-installed systems and applications installed on the systems. Reports generated from these controls can be accessed on this screen.


![](images/module-421-053.png)


![](images/module-421-052.png)


![](images/module-421-051.png)


---
## Vulnerabilities

Wazuh-Agent collects inventory (os, cpu, ram, apps) from the installed system, and reports if there are any known vulnerabilities in the apps installed on the system. Vulnerability reports can be accessed on this screen.


![](images/module-421-050.png)


---
## Mitre Att&ck

Wazuh-Server addresses and reports the collected events using the Tactics and Techniques in Mitre Att&ck Framework. On this screen, you can access the reports of the logs addressed according to Mitre Att&ck.


![](images/module-421-049.png)


![](images/module-421-048.png)


---
## Regulatory Compliance

Wazuh-Server complies with global regulations such as GDPR, PCI-DSS, and NIST by default. It tags and reports the logs it collects according to the relevant regulations. Regulation compliance reports and outputs can be accessed through this screen.


![](images/module-421-047.png)


---
## Management

Wazuh > Management screen consists of screens where you will get reports with admin activities and status checks. Viewing, editing existing rules and decoders, or adding new decoders/rules are conducted through these screens. Separating agents into groups and configuration changes related to Wazuh Server are also made through this screen.


![](images/module-421-046.png)


---
## Inventory Data

You can access the detailed information about the system by clicking the “eye” icon next to an active agent listed on the Wazuh > Agents screen. Clicking the "Inventory Data" button in this view provides access to information about network interfaces, network ports, network settings, installed packages, and running processes. This allows you to gather detailed information, including the currently active network interface, running processes, and the packages installed on the system.


![](images/module-421-045.png)


![](images/module-421-044.png)


![](images/module-421-043.png)


In this part of our training, we have covered the Wazuh Dashboard which clearly demonstrates the capabilities of Wazuh. In addition to reporting the security events that occur in the systems, Wazuh considers security as a whole and it provides many outputs on the same interface, such as systems security configuration controls, detecting changes in important files/directories, reporting vulnerabilities in applications installed on the systems, and various administrative activities.


# Custom Log Parsing
---

Although Wazuh Server can recognize the log format of many products by default and includes a ready-to-go decoder (parser), there are cases where existing decoders are not sufficient. In such cases, we can use the feature that Wazuh offers to write custom decoders to parse logs that cannot be parsed by Wazuh.

Log parsing simply means breaking down a log file into distinct components and identifying the nature of these separated parts. Tools/apps that parse the log are called “parser” in the Log and SIEM concepts while they are named as “decoder” on the Wazuh concept.

For instance, dividing the information into different sections within a web access log as below and the interpretation of these sections is what parsing the log is.

`Note:`Wazuh automatically parses/decodes JSON formatted logs with the JSON Decoder it has by default as other SIEMs (such as Arcsight CEF, QRadar LEEF).. There is no need to write an extra decoder for a JSON formatted log.

For instance;


![](images/module-421-071.png)


Custom decoders are often necessary when dealing with logs for specially developed applications or when parsing logs from applications or devices with log formats that deviate from the established standards, typically due to version incompatibility (e.g., log format changes following a firewall update).

To write a custom decoder, it is necessary to be familiar with Regex (Regular Expression) as in many SIEM solutions. Many SIEMs use Regex to write custom decoders/parsers.

Source addresses are added at the end of the topic.


---
## Obtaining Sample Logs for Parsing

In order to develop a decoder, it is essential to have sample logs that cannot be decoded using the default decoders on the Wazuh platform. These sample logs can be obtained either directly from the log source or by capturing incoming syslog packets using tools like "ngrep" when they are sent to the Wazuh Server.

The "Collecting Logs with Syslog" section provides instructions on how to capture PfSense logs using "ngrep".

Here are some examples of PfSense logs that cannot be decoded by default on Wazuh:


![](images/module-421-070.png)


---
## Deciding the Need for a Decoder

Determining whether a log requires a decoder or not is done by initially testing a sample log obtained from the relevant log source using the "Wazuh Ruleset Test" tool. Access to this testing tool is available through Wazuh Dashboard > Wazuh > Tools > Ruleset Test screen.

In the relevant section, the sample log is pasted, and by clicking the "Test" button, the interpretation of this log upon reaching the Wazuh Server is evaluated. As seen in the screenshot, in the final step, the message "No decoder matched" indicates that this log did not match any decoder on the Wazuh Server and was discarded. In this case, to capture the logs sent from the respective log source, a decoder, and rule need to be written.


![](images/module-421-069.png)


---
## How to Write a Custom Decoder with Wazuh?

To write a custom decoder on the Wazuh Server, you need to go to Wazuh Dashboard > Wazuh > Management > Decoders and click on the "Add new decoders file" button. This will open the screen where you can write the decoder and test it.

For example, let's say we created a decoder file named "pfsense_decoders.xml." Since in the previous step, the timestamp section of the log was parsed in Phase-1, we will begin writing the decoder with the expression "filterlog" that follows the timestamp.


![](images/module-421-068.png)


The decoder is saved by clicking the "Save" button. Then, by clicking the "Decoders Test" button, we can test if the sample log enters the decoder we wrote.

When we look at the Phase-2 output, we can see that the log is decoded with the newly created decoder. Next, we need to enhance the decoder to break down the log into components.


![](images/module-421-067.png)


Before improving the decoder, knowing the 3 types of regex (OS_Regex), sregex (OS_Match) and PCRE2 regex in Wazuh is necessary. Below is the basic information for OS_regex.


#### Regex (OS_Regex) syntax


![](images/module-421-066.png)


#### Modifiers


![](images/module-421-065.png)


#### Special characters


![](images/module-421-064.png)


#### Characters escaping

To utilize the following characters they must be escaped with: \


![](images/module-421-063.png)


It is important to make sure to decode the crucial information in the log while developing the decoder. In our sample log, we decode the logid, action, direction, protocol, srcip, dstip, srcport, and dstport information that may be important to us.

Since Pfsense separates the information in the log with , (comma) we use the same approach in the decoder to separate them. The notation "Continuous \S*" means retrieve the section up to the next comma, so we always decode it this way. If we want to assign the data to a field, we enclose it in () (parentheses) and specify the field name in <order> tags. The first parenthesized data corresponds to the initial field name defined in the order. (Including all expected parts in the decoder is crucial, even if a particular value between two commas is absent from the log.)


![](images/module-421-062.png)


The image below demonstrates the situation mentioned above.


![](images/module-421-061.png)


In the image below, the expression with which the data in the log is decoded is marked.


![](images/module-421-060.png)


After saving the customized decoder, you can observe the result by testing it on the Decoders test screen again. The information in the log must be displayed in a way that corresponds to the field names specified in the decoder.


![](images/module-421-059.png)


In the next step, it is necessary to write a rule for the decoded log. Without a rule, these incoming logs will remain discarded. The next topic will discuss the steps for writing rules/correlations.

In this context, information has been provided regarding decoding/parsing logs that are not parsed by default in Wazuh, offering insights into intermediate-level log decoding/parsing.

To perform advanced log parsing with Wazuh, you can refer to the following documents for further guidance.

https://documentation.wazuh.com/current/user-manual/ruleset/custom.html

https://documentation.wazuh.com/current/user-manual/ruleset/ruleset-xml-syntax/decoders.html


# Writing a Custom Rule/Correlation
---

Rules/Correlations can be considered the most critical step in SIEM projects. The infrastructure you establish, the logs you collect, the parsers you write, and so on, are all aimed at writing rules/correlations and obtaining the true benefits from the SIEM.

Wazuh follows an XML format for its rule structure, similar to decoders. The logs collected and decoded by the Wazuh Server must match a specific rule. Even if a log is successfully decoded, if it does not match any rule, it will be discarded, meaning it won't be stored.

Wazuh makes logs meaningful by using rules, classifies them according to their importance, and generates alerts. An incoming log is passed through all the rules from top to bottom, and an alarm is generated based on the rule it matches. In Wazuh, every recorded log is actually an alarm. Alarms are divided into levels ranging from 1 to 16, with 1 being the lowest and 15 being the highest level. The most significant levels are 12, 13, 14, and 15. These levels are classified as follows.


![](images/module-421-082.png)


At the end of the topic, source addresses for writing advanced rules/correlations have been added.


---
## Writing a Wazuh Custom Rule

To write custom rules with Wazuh, the "Add new rules file" button should be clicked in Wazuh Dashboard > Wazuh > Management > Rules. This will open the screen where rules can be written. We can test the rules by writing them on this screen.

For instance, a rules file named "pfsense_rules.xml" has been created. In the previous step of decoder configuration, the decoder name "pfsense-filterlog" was specified. In this case, the initial rule to be written should ensure that all logs entering this decoder are logged. This rule is as follows.


![](images/module-421-081.png)


`Note:` The <id> of custom rules will be in the range from 100000 to 120000.


![](images/module-421-080.png)


The rule is saved by pressing the "Save" button and then we can test which rules the sample log hits by clicking on the "Ruleset Test" button.


![](images/module-421-079.png)


As seen in the test result, the sample PfSense log hit the custom rule we just wrote.

By going to the Wazuh Dashboard interface and clicking the "Add Filter" button on the Wazuh > Modules > Security Events screen, the rule.groups is pfsense filter is added and PfSense filter logs are displayed.


![](images/module-421-078.png)


The log details of a sample PfSense event are as follows.


![](images/module-421-077.png)


---
## Generating New Rules

According to the Wazuh rule structure, you can create more specific and new rules after the initial rule is written. You need to derive new rules from the initial rule to do this. For example, considering a firewall log, you can write separate rules for firewall events that are blocked and passed, and from these rules, you can further derive new rules.

In addition to the existing rule, the following rules are added.


![](images/module-421-076.png)


![](images/module-421-075.png)


Once the new rules are written, saved, and restarted, the output of the new logs on the Security Events screen is as follows.


![](images/module-421-074.png)


---
## Writing a Correlation Rule

To write a correlation rule with Wazuh, it is possible to create a correlation rule by specifying conditions within a different rule that hits based on a single log, a specific time frame, and a count.

For example, by adding a rule like the following to the existing PfSense rules, if there are 5 block logs from the same IP address within a 15-second period, it can generate an alarm named "Multiple PfSense Block Events From Same SourceIP" at level 10.


![](images/module-421-073.png)


![](images/module-421-072.png)


In this section, the process of writing custom rules and correlations with Wazuh has been demonstrated. Several rules and a correlation rule have been written as examples.

To write advanced-level rules/correlations with Wazuh, you can refer to the following documents for further guidance.

https://documentation.wazuh.com/current/user-manual/ruleset/custom.html

https://documentation.wazuh.com/current/user-manual/ruleset/ruleset-xml-syntax/rules.html


# Sample Attack Scenarios
---

Two possible attack scenarios are included in this topic. It will be explained how to make the related attacks and how to detect these attacks with Wazuh.


---
## Brute-Force Attack Scenario

An SSH Brute Force attack will be performed on a Linux system with the Wazuh-Agent installed, using the "hydra" tool from a different system. The purpose of this attack is to obtain the required username and password information to gain access to the target system.

The attacker is performing an SSH Brute Force attack on the system with the IP address 172.16.8.227, where the Wazuh-Agent is installed, using the following command.

Command:

hydra -l root -P pass.txt ssh://172.16.8.227 -t 1 -W 2


![](images/module-421-091.png)


The attack attempt has been successful and the user/pass has been detected. A total of 8 passwords have been tested and the correct password has been determined.

Let's examine the output of the attack on the Wazuh Dashboard interface.

When we look at the logs of the relevant agent (centosvm), we can see on the Security Events screen that there is a total of 11 logs, with 1 log at Level 12 and above, 8 authentication failure logs, and 1 authentication success log, as summarized on the screen.


![](images/module-421-090.png)


As we scroll down to the bottom of the page and examine the events generated, we can observe that there have been 7 occurrences of authentication failure logs recorded as level 5. When the 8th authentication failure log arrives, it detects a "brute force" attack and generates an alarm at level 10. Subsequently, when a successful login activity occurs from the same source IP address, a more critical alarm with a level of 12, titled "Multiple authentication failures followed by a success," is generated.


![](images/module-421-089.png)


In summary, initially, the logs were recorded as login failure activities. However, the rapid influx of logs from the same source IP address followed by a successful login from that IP address indicates a successful brute force attack attempt. Thanks to the Wazuh rules and correlations, the brute force attack is traced step by step, and necessary alarms are observed to be generated at crucial points.


---
## Web Attack Scenario

Directory Traversal attack will be performed with the "dirbuster" tool on a Linux system with Wazuh-Agent installed on a different system.

Using the following command, the attacker aims to discover files/directories containing critical content on the web server by performing a Directory Traversal attack on the system with IP address 172.16.8.227 on which Wazuh-Agent is installed.

Command:

dirb http://172.16.8.227


![](images/module-421-088.png)


The outputs related to the performed attack can be seen on the Wazuh Dashboard > Security Events screen by clicking the "Add Filter" button and adding the filter "rule.groups" is "web" to view web event logs. When looking at the details of the events, it is observed that there are numerous "Web server 400 error code." alarms.


![](images/module-421-087.png)


To view the high-level events/alarms between levels 10 and 15 from the generated web events, the filter "rule.level" "is between" "10 15" is added to the same screen. When examining the generated alarms, it can be seen that the alarms "A web attack returned code 200 (success)." and "Multiple web server 400 error codes from same source ip." have occurred.

`A web attack returned code 200 (success):` A web attack has occurred, and the web server returned a 200 response. If there is no flaw in implementation, we can say that the web attack has been successful.


`Multiple web server 400 error codes from same source IP:`This alarm is generated because a large number of 400 errors have been received from the same source IP in a short period. If it is not a familiar situation, it is necessary to take a block action related to the relevant source IP address. The Dirbuster tool has made requests to many directories that do not exist on the web server, which is why this alarm has been generated frequently.


![](images/module-421-086.png)


On this issue, two sample attack scenarios have been tested and it has been explained how the outputs of the attacks are detected and reported by Wazuh. In general, we have also further clarified the alarm generation structure of Wazuh.


---
## How to Connect to the Wazuh Lab?

1- Click the connect button and wait for the deployment (About 3-4 minutes)

2- After the button appears, click it


![](images/module-421-085.png)


![](images/module-421-084.png)


3- Go to http`s`://IP-Address on your browser


![](images/module-421-083.png)


4- Put the credentials (letsdefend:letsdefend123)


# Wazuh - Open Source Security Platform
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/wazuh---open-source-security-platform"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


