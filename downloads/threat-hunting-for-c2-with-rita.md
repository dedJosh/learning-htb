<!-- htb-academy-module: 328 -->

# Introduction to RITA
---

 In this module, we will discuss using RITA to hunt for malicious network anomalies.

RITA (Real Intelligence Threat Analytics) is an open-source tool used for network security analysis and threat detection. It collects, parses, and analyzes network traffic data, providing insight into network activity and allowing security professionals to detect and respond to security incidents. RITA provides real-time alerts and enables users to perform network forensics and incident response tasks. This tool is designed to be easily installed, used, and maintained, making it a popular choice for small- to medium-sized organizations.

This framework ingests with Zeek Logs in TSV format, and currently supports the following major features:


- `Beaconing Detection` : Search for signs of beaconing behavior in and out of your network.

- `DNS Tunneling Detection` : Search for signs of DNS-based covert channels.

- `Blacklist Checking` : Query blacklists to search for suspicious domains and hosts.

- `URL Length Analysis` : Search for lengthy URLs indicative of malware.

- `Scanning Detection` : Search for signs of port scans in your network.


# Generating Zeek Logs
---

Zeek is an open-source network security analysis framework that provides a comprehensive platform for performing network traffic analysis. It includes capturing and analyzing network traffic, identifying security threats, and generating reports. Zeek is used by network administrators and security professionals to detect and respond to security incidents and to analyze network traffic for network performance and optimization.


- `Zeek` : [https://zeek.org/](https://zeek.org/  )

- `Zeek(github)` : [https://github.com/zeek/zeek](https://github.com/zeek/zeek)


RITA operates in collaboration with Zeek, importing Zeek logs and conducting analytics on them. Therefore, the initial step in dealing with our captured traffic is to convert it into Zeek logs.

First, let's start by seeing the available options for Zeek.


![](images/module-328-003.png)

We are interested in the “ -r ” switch, which will allow us to read a file. Doing this will generate Zeek log sources in the current working directory.

![](images/module-328-002.png)


Now let's generate Zeek logs.


![](images/module-328-001.png)

                    
```shell
zeek -r file.pcap
```
                  

Let’s try reading a log to verify we have some data to work with.

![](images/module-328-004.png)


Seems like everything is good. In the next part of the module, we will go over the RITA overview and its hunting options. We will also discuss how to import the Zeek logs we just generated in RITA to get started.


# Overview of RITA
---

In this part of the module, we will be discussing RITA and its arguments. RITA utilizes MongoDB to store parsed and enriched network data. This section will also guide you on how to import those logs into RITA.


`RITA` : [https://github.com/activecm/rita](https://github.com/activecm/rita)

RITA uses a config file containing settings and parameters that we can utilize in our use case. This config file is located under “/etc/rita/config.yaml”, a YAML file with all the

parameters to run RITA. So, to test RITA's settings, open your terminal and execute the following command:

                    
```shell
rita test-config
```

![](images/module-328-006.png)


These settings can be configured based on your organization's needs, making this tool a versatile utility in your SOC and threat-hunting environment.


Next, we are going to explore the help menu of RITA and discuss options and arguments.

![](images/module-328-005.png)


----
## Help Menu

- `clean, clean-databases` : Locates and removes broken databases. Prompts for confirmation before deleting each database unless the '--force' option is provided


- `delete, delete-database` : Deletes imported database(s)


- `import`: Imports Zeek logs into a target database


- `html-report` : Creates an HTML report for an analyzed database


- `show-beacons-proxy`: Prints hosts which show signs of C2 software (internal -> Proxy)


- `show-beacons-sni` : Prints hosts which show signs of C2 software (SNI Analysis)


- `show-beacons`: Prints hosts which show signs of C2 software


- `show-bl-hostnames` : Prints blacklisted hostnames that received connections


- `show-bl-source-ips` : Prints blacklisted IPs that initiated connections


- `show-bl-dest-ips` : Prints blacklisted IPs that received connections


- `list, show-databases` : Prints the databases currently stored


- `show-exploded-dns` : Prints DNS analysis. Exposes covert DNS channels


- `show-long-connections` : Prints long connections and relevant information


- `show-open-connections` : Prints open connections and relevant information


- `show-strobes` : Prints strobe information


- `show-useragents` : Prints user-agent information


- `test-config` : Checks the configuration file for validity


- `help, h` : Shows a list of commands or help for one command


---
## Importing Zeek Logs in RITA

To import these logs we need to follow a command sequence as follows:
           
```shell
rita import /path to the directory containing zeek logs/ /rita database name(any name you like)/
```
                  

Now let’s see this in action.

![](images/module-328-007.png)


Here we can see a summary of RITA processing. In the next part, we will discuss how to leverage RITA to detect and hunt for C2 beaconing and C2-like behaviors.


# Hunting for C2 Beacons
---

 Command-and-control (C&C or C2) beaconing is a type of malicious communication between a C&C server and malware on an infected host. C&C servers can orchestrate a variety of nefarious acts, ranging from denial of service (DoS) attacks to ransomware to data exfiltration.

Often, the infected host will periodically check in with the C&C server, giving rise to the term beaconing. This pattern can be distinguished from regular traffic by its consistent intervals, but beaconing on commonly used ports and protocols (such as HTTP:80 or HTTPS:443) often obscures malicious traffic within regular traffic and helps the attacker evade firewalls. Another evasion tactic used by adversaries involves waiting long, randomized periods before communicating.

The exact methodology of RITA  identifies C2 communications based on these behaviors.

We will be using 2 methods to detect beacons:


- “Show-beacons”, which will detect beacons based on sleep intervals and communication intervals.


- “show-beacons-sni”, which will detect beacons based on application layer information in the data stream to identify the target system. This holds great value in cases where C2 servers are hosted behind CDNs such as Cloudflare, Akamai, etc.


Let's start hunting for beacons.

![](images/module-328-008.png)


                    
```shell
rita show-beacons -databasename-
```
                  

This will spit out any suspicious IP/host RITA considers to be a C2 connection. We can make this human-readable by adding a “-H” at the end of the command.


![](images/module-328-009.png)

                    
```shell
rita show-beacons -databasename- -H
```
                  

In our scenario, we obtain only one result, making it easier for us to follow up and less susceptible to false positives. Let's break down the result.

- `SCORE` : Score is provided to the connection by RITA. The highest score is 1 while the lowest one is 0.


- `SOURCE IP` : This is the IP address of the system that initiated the connection.


- `DESTINATION IP` : This is the IP Address that received the connection.


- `CONNECTIONS` : Connections count the number of times the source IP address is connected to the destination IP address.


- `AVG  BYTES` : Average Bytes is the total number of bytes sent in both response and request connections divided by the number of connections.


- `TOTAL BYTES` : Total bytes.


- `TS SCORE` : This measures how distorted or asymmetric the data is. More symmetric data would result in a skew value closer to 100%, while more asymmetric data would result in a skew value closer to 0%. This is useful in the case of malware that does not try to disguise its beacons, but it becomes particularly valuable for detecting malware that has applied jitter to its beacon. This is because jitter is typically implemented by using a random number generator to add or subtract to a mean value (e.g. 30 seconds +/- 5 seconds for the interval). The random number generator will uniformly distribute the values, leading to symmetric data. A value closer to 1 indicates malicious behavior, whereas 0 signifies non-malicious activity.


- `DS SCORE` : This describes how likely the interval is to stray from the mean. A dispersion value closer to 100% implies that most values clustered around the mean with minimal variation. Typical traffic will have large variations in both the intervals between connections and the amount of data passed during the connection. In the case of obvious beacons, time intervals, and/or data sizes typically cluster around a single value. This is most effective for beacons that lack intentional concealment, as increased levels of jitter reduce the effectiveness of dispersion.

Now let's move on to detecting beacons that are hosted behind a CDN and utilizing a domain for C2 connections as well.

We will use the “show-beacons-sni” to hunt for this behavior.


![](images/module-328-010.png)

                    
```shell
rita show-beacons-sni -databasename- -H
```
                  

We observe a domain name flagged as malicious by RITA, with the same scoring as the IP address detected in the "show-beacons" section. Further investigation revealed that this domain resolved to the mentioned IP address during the occurrence of the malicious traffic.

Let's do a quick search for both IP Address and Domain name on Virustotal.

![](images/module-328-012.png)


When we check the relations tab, we can identify the same IP address we previously discovered.


![](images/module-328-011.png)

Therefore we can conclude that the malicious C2 IP address was “80.77.25.65” and at the time of the incident, its hostname was “jumptoupd.com”, which are both considered malicious.

In the next section, we will go through a case study of an evasion technique used by advanced adversaries in which they try to avoid getting their Command and Control(C&C) server communications detected by defenders.


# Hunting for Beacon Evasion Technique
---

 Some attackers will attempt to leave connections open for long periods to evade beacon analysis while remaining in contact with a compromised system. They do this to avoid triggering alerts and arousing suspicions.

For example, an adversary would have a much better chance to go unnoticed if they exfiltrated their 10 GB of data in 2 days with slow uploading, as compared to full bandwidth upload which would cause defenders and security products to catch this behavior. The slower the connection, the more chance for attackers to succeed. But there is also a silver lining to this. A slower connection means a longer connection, which we can leverage to hunt for these advanced threats. Looking for connections that have been open for hours or longer can help find these channels.

Let's dive into the practical stuff. Using the same network traffic we utilized in the previous section, we will show you this advanced evasion technique in this section.

Previously we found 2 IOCs from our beacon analysis:


- 80.77.25.65
- jumptoupd.com


We did however miss few more malicious IP addresses which was utilizing this advanced technique. In incident response and threat hunting, a small error or missing piece of information can cause your organization so much damage, hence it's necessary to not leave any stone untouched.

We will use the “show-long-connections” hunt option for this task.


![](images/module-328-013.png)

                    
```shell
rita show-long-connections -databasename- -H
```
                  

Here we see 3 IPs listed with their protocols and ports, the total duration they have been in contact with, and total bytes. However, we don't see our IOCs in this list. Searching for the first IP Address in Virustotal:


![](images/module-328-017.png)

![](images/module-328-016.png)



We can see that this IP address refers to 2 domains. Make note of these domains as we will come back to them later.

For the second IP Address:

![](images/module-328-015.png)


Again note the domains as they will be useful.

For the third IP Address:

![](images/module-328-014.png)


We observe that this IP address is linked to numerous malicious files, suggesting a probable use for hosting malicious files, payloads, and stagers.

Using RITA we collected more IOCs related to this incident. We can conclude that all these IPs were part of the threat actor’s infrastructure at the time of the incident.


" `DNS Channels and DNS Tunneling` " will be covered in the next part of the module.


# DNS Channels and DNS Tunneling
---

 DNS (Domain Name System) Command and Control (C2) refers to a technique used by malware authors and attackers to establish communication channels and control compromised systems through DNS traffic. The Domain Name System is primarily designed to translate human-readable domain names into IP addresses, but malicious actors leverage this protocol for covert communication.

In a DNS C2 scenario, the malware-infected system communicates with a malicious DNS server controlled by the attacker. Instead of using traditional network protocols like HTTP or IRC for command and control, the malware uses DNS queries and responses to exchange information with the attacker’s server.

Here’s a simplified overview of how DNS C2 works:


1. `Infection` : The target system is infected with malware that includes DNS C2 capabilities. This malware could be part of a larger attack, such as a botnet or advanced persistent threat(APT).


2. `DNS Queries` : The malware generates DNS queries to specific domains or subdomains controlled by the attacker. These queries may contain encoded information or actual commands.


3. `Command and Control(C2) Server` : The attacker sets up a malicious DNS server or compromises existing ones. This server is responsible for handling incoming DNS queries from infected systems.


4. `Response` : The attacker’s DNS server responds to the queries with information or commands for the malware. The response might be encoded or encrypted to evade detection.


5. `Execution` : The malware on the compromised system interprets the DNS responses and executes the specified commands. These commands could involve exfiltrating data, downloading additional payloads, or performing other malicious activities.


#### DNS C2 Channels: Advantages to Adversaries

- `Stealth` : DNS traffic is pervasive, making it challenging for security tools to differentiate between legitimate and malicious DNS activity.


- `Persistence` : Since DNS is a fundamental part of internet communication, DNS C2 can enable persistent communication, even in environments where other communication channels are restricted.


Let’s detect this behavior using RITA for analysis.

![](images/module-328-018.png)


                    
```shell
rita show-exploded-dns -databasename- -H
```
                  

Expanding on this command, we observe four domains listed along with the frequency of their occurrences. RITA exclusively presents IP addresses and domains with a likelihood of being malicious; therefore, it might be necessary to investigate these domains further.

Let's go for the first domain “pkusamain.cloud”. This domain has been contacted 22 times. So far we have not seen this domain in our analysis, hence this can be a new IOC for us as soon as we validate that this is indeed malicious.

![](images/module-328-021.png)


We can see that this domain is most certainly malicious as indicated by VirusTotal. Another interesting thing we notice is that this domain resolves to the same IP Address identified in the previous section when we were investigating Long Connections. This shows us how attackers can evade detections at the time of their attacks and make analysis difficult for defenders. Had we not gone too deep, we would have missed this IOC.

Similarly looking for the second domain:

![](images/module-328-020.png)


The third domain is no stranger to us as we already discovered this in our beacon analysis. Thus we can confirm that this channel was used for C2 command purposes while others were to carry tasks like downloading stagers, payloads, etc. as we will see in our 4th domain example.


![](images/module-328-019.png)

We can see that this IP Address was used to distribute ICEDID Malware.

This concludes our analysis phase for this module. Next up we will discuss how we can generate reports using RITA.


# Generating Reports
---

 RITA also provides an option to generate HTML-based reports. If you are not comfortable with the command line output, you can always generate a report for ease of analysis. These reports can also be used to conveniently share analysis results with others.

One very useful thing about this report feature is that all you have to do is run a single command for report generation, and it will generate the report with outputs of all available RITA commands, meaning that we no longer need to manually use each hunt type.


![](images/module-328-022.png)

                    
```shell
rita html-report -databasename-
```
                  

The output will generate a directory with your database name in your current working directory.


![](images/module-328-028.png)

![](images/module-328-027.png)



You can directly open this HTML file if you are on a local system and have GUI access. Alternatively, you can easily spin up a Python webserver to serve this directory and open it from there,  which is what we are going to do.

![](images/module-328-026.png)


Now navigate to your system’s IP Address (If on a local system, enter the local IP; otherwise, enter the public IP). Upon opening the html file, we see our database name as below:


![](images/module-328-025.png)

Click the relevant databases.

![](images/module-328-024.png)


We can see different tabs on top and click any of them to analyze the results. Let's open Long Connections.

![](images/module-328-023.png)


We can observe that the same information is available as in our terminal; this interface is simply more user-friendly for those who prefer it.

Good Job so far! You now know how to start using RITA for hunting Command and Control(C2) infrastructure in your network. The next section will be a practical case where you need to utilize skills gained and answer all questions.


# Practical Case with RITA
---

Our organization's system has been breached. Take a look at the provided packet capture and answer the questions to uncover the incident.


# Threat Hunting for C2 with RITA (Quiz)
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/threat-hunting-for-c2-with-rita"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


