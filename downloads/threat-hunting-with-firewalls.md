<!-- htb-academy-module: 380 -->

# Introduction
---

Firewall logs are a critical source of data for monitoring network traffic and analyzing security incidents. During threat hunting, firewall logs are used to detect potential threats, identify anomalies, and respond to security incidents quickly and effectively. This module covers the role and importance of firewall logs in the threat hunting process.


![](images/module-380-001.png)

( Image Source : https://www.linkedin.com/pulse/crucial-logs-threat-hunting-alex-lasher-50eje/ )


This section has provided an introduction to the topic, and the next section will cover `Information from Firewall Logs for Threat Hunting`.


# Information from Firewall Logs for Threat Hunting
---

Firewall logs are essential for monitoring network traffic and detecting security threats. These logs help identify normal network behavior patterns, detect anomalies, and uncover potential threats. In the threat hunting process, firewall logs provide critical information such as source and destination IP addresses, port and protocol usage, access times, traffic types and volumes, access policies, and anomalous behavior. With this information in hand, security teams can develop proactive defense strategies and respond quickly to incidents.


![](images/module-380-002.png)

( Image Source : https://hackforlab.com/threat-hunting-with-firewall-traffic/ )


---
## Source and Destination IP Addresses


#### Monitoring and Analysis

- `Monitoring:` Firewall logs contain the source and destination IP addresses of all connections on the network. This information can be used to keep track of which IP addresses are frequently communicating with other IP addresses.

- `Analysis:` Attackers and their targets can be identified by analyzing source and destination IP addresses. To identify potential threats, suspicious IP addresses are compared to known indicators of compromise (IOCs).


#### Examples

- A sudden increase in connections from an internal IP address to multiple external IP addresses may be an indication of data exfiltration.

- Repeated connection attempts from a suspicious external IP address to a specific internal IP address may be an indication of a brute force attack.


---
## Port and Protocols


#### Usage Patterns and Security

- `Usage Patterns:` Monitoring which ports and protocols are used helps establish normal network behavior patterns. Abnormal port usage can indicate potential threats.

- `Security:` Monitoring traffic to and from unexpected ports is crucial for identifying vulnerabilities and malicious activities.


#### Examples

- A sudden spike in traffic on a rarely used port may indicate an attack.

- The use of insecure protocols (e.g., Telnet) can increase the risk of security incidents.


---
## Access Times


#### Time and Chronology

- `Analysis of Time:` Firewall logs show when network traffic occurs. This information is used to detect abnormal activity during certain time periods.

- `Chronology:` Determining when events occur helps build timelines of attacks and understand their stages.


#### Examples

- Large data transfers occurring late at night may be suspicious, as they fall outside normal business hours.

- Repeated failed login attempts within a specific timeframe may be an indication of a brute force attack.


---
## Traffic Types and Volumes


#### Data Flow and Bandwidth Usage

- `Data Flow:` Firewall logs show the volume and type of data flow in the network. Abnormal data flows can help identify potential threats.

- `Bandwidth Usage:` Monitoring bandwidth usage during specific timeframes helps detect deviations from normal traffic patterns.


#### Examples

- Unusually high bandwidth usage may indicate a DDoS attack.

- Continuous large data transfers from a specific IP address may be an indication of data exfiltration activity.


---
## Access Policies and Rules


#### Rules and Permissions

- `Rule Enforcement:` The firewall logs show which access policies and rules are being enforced. This helps evaluate and improve the effectiveness of firewall rules.

- `Allow and Deny:` To identify potential vulnerabilities and attack attempts, analysis of allowed and denied connections is essential.


#### Examples

- Repeated denied connection attempts from a specific IP address may indicate malicious activity.

- Frequent violations of firewall rules may suggest the need to review security policies.


---
## Abnormal Behaviors and Violations


#### Anomaly Detection and Incidents

- `Anomaly Detection:` Firewall logs are used to detect deviations from normal behavior patterns and identify anomalies, which can indicate potential threats.

- `Security Incidents:` Analyzing detected security incidents helps determine root causes and impacts.


#### Examples

- An abnormal number of connection attempts from the internal network to external networks may indicate an insider threat or data exfiltration attempt.

- Connection attempts to systems that are normally inaccessible may suggest a violation of security policies.


---
## Conclusion

Firewall logs provide critical information for threat hunting. Details such as source and destination IP addresses, port and protocol usage, access times, traffic types and volumes, policies, permissions, and anomalous behavior are used to ensure network security and identify potential threats. With this information, security teams can analyze network traffic, identify anomalies and threats, and respond to incidents quickly and effectively.

This section discussed the importance of firewall logs in threat hunting and the information that can be gleaned from them. The next section will cover `Threat Hunting Steps with Firewall Logs`.


# Threat Hunting Steps with Firewall Logs
---

## Understanding Normal Traffic Behavior


#### Differences Between Normal and Abnormal Traffic

- `Normal Traffic:` It refers to the regular and expected data flow within a network. It includes activities performed by specific users at specific times, as well as the ports and protocols regularly used by certain services and applications. For example, a frequently used application within the company consistently exchanging data over a specific IP address and port is considered normal.

- `Abnormal Traffic:` It refers to traffic that is abnormal, unexpected, or unusual. Examples include sudden increases in data transfers, connections made at unexpected times, or traffic coming from unexpected IP addresses. Abnormal traffic may indicate a potential security incident or attack.


#### Identifying Normal Traffic Behavior

- `Identify Traffic Patterns:` To understand the normal operation of a network, traffic is monitored over a period of time. During that period, it is observed which IP addresses communicate over which ports and protocols at certain hours to determine normal traffic patterns.

- `Monitor User and Device Behavior:` To understand normal behavior, the daily activities of users and devices on the network are monitored. This includes tracking which systems specific users access and what they perform at specific times.

- `Create Reference Points:` Data collected to understand normal traffic behavior is used as benchmarks to compare when detecting anomalies.


![](images/module-380-004.png)

( Image Source : https://www.digitalocean.com/community/tutorials/how-to-build-a-siem-with-suricata-and-elastic-stack-on-debian-11 )


---
## Detecting Suspicious Traffic


#### Suspicious IP Addresses and Domains

- `Review Malicious IP Addresses and Domains:` Compare firewall logs against malicious IP addresses and domains obtained from known threat intelligence sources. Traffic coming from or going to these addresses is considered suspicious.

- `Monitor and Identify:` Continuously monitor firewall logs and identify connections that match known malicious IP addresses and domains. These findings provide advance warning of potential attacks.


#### Abnormal Port Usage and Connections

- `Unexpected Port Usage:` Monitor traffic to and from ports which are not normally or infrequently used. This is especially important for high-risk ports (e.g., 3389 - RDP).

- `Suspicious Connections:` Unexpected connections from inside or outside the network, especially abnormal attempts to connect using certain protocols, are considered suspicious. For example, a system normally used only to access the internal network suddenly tries to connect to the outside world.


![](images/module-380-003.png)

( Image Source : https://www.researchgate.net/figure/Example-of-the-main-Elastiflow-Kibana-page-at-AGLT2_fig2_335862467 )


---
## Analyzing Anomalies and Abnormal Behavior


#### Traffic Anomalies

- `Anomalies In Data Transfers:` Data transfers significantly larger than normal or at unexpected times are detected. For example, large transfers made after hours may be considered anomalous.

- `Traffic Spikes:` A sudden increase in traffic over a short period of time can indicate a DDoS attack or data exfiltration attempt. Such anomalies are detected by analyzing traffic patterns in firewall logs.


#### Access Attempts and Failed Logins

- `Failed Login Attempts:` Continuous failed login attempts from a specific IP address or user may indicate a brute force attack.

- `Unauthorized Access Attempts:` Users or systems attempting to access resources they shouldn't be accessing are considered potential security incidents.

- `Repeated Failures:` Repeated failed logon or connection attempts within a short period of time may indicate malicious activity. For example, a system that repeatedly attempts to access a resource using incorrect credentials.

Using firewall logs, these steps and explanations will make the threat hunting process more effective. Firewall logs are a critical source of data for ensuring network security and detecting potential threats. They enable security teams to identify anomalies and potential threats and respond quickly.

This section discussed the steps to follow when analyzing firewall logs in the threat hunting process. The next section will cover the `Outbound Connection Hypothesis`.


# Outbound Connection Hypothesis
---

## Hypothesis

There may be a sudden high number of attempted connections from a specific local IP address to external IP addresses using unusual ports.


![](images/module-380-005.png)

( Image Source : https://www.techslang.com/definition/what-is-a-reverse-shell/ )


---
## Data Sources

- `Firewall Logs:` Incoming and outgoing network traffic, connection attempts to specific ports, and records of successful and failed connection attempts.

- `SIEM Logs:` Firewall logs integrated and collected on a centralized platform.

- `Network Flow Analysis:` Examination of network traffic data and monitoring of connections.

- `IDS/IPS Logs:` Logs from systems that detect and record suspicious or malicious activities.


---
## Analysis Steps

- Transfer firewall logs to a centralized log management system or SIEM solution.

- Record all inbound and outbound traffic over a specific period.

- Analyze the logs to determine normal network traffic patterns.

- Identify the ports and protocols that are normally used.

- Identify activities that deviate from normal traffic patterns.

- Examine a high number of unusual connection attempts from a specific internal IP address.

- Detect connection attempts over ports that are not normally or rarely used.

- Identify the external IP addresses targeted by these connections.

- Compare firewall logs with other network and security logs.

- Perform correlation analysis of abnormal activities and detect specific patterns.

- Evaluate the accuracy and severity of detected activities.

- Collect additional data to validate the incident and determine the stage of the connections.


---
## Expected Outcomes

- Abnormal numbers of connection attempts from a specific internal IP address are detected in firewall logs.

- Connections to external IP addresses over ports that are not normally or rarely used are identified.

- A high number of unusual connection attempts targeting a specific external IP address are detected.

- Correlation analysis with SIEM and other security logs determines whether these activities indicate a potential attack.


---
## Summary

These analysis steps provide strategies for detecting a sudden high number of attempted connections from a given internal IP address to external IP addresses using unusual ports. Firewall logs are a critical source of data for monitoring and detecting such anomalous activity. Anomaly detection enables early identification of potential attacks and rapid response. This goes a long way in helping to secure the network and proactively manage the threats posed.


# Practical Lab
---

## Hypothesis

`Note`: The questions in this section are prepared for Threat Hunting based on the following hypothesis.

`Hypothesis`: Sophisticated attacks targeting the organization from Cambodia are a possibility due to the diplomatic tension between the two countries.


---
## Threat Hunting Lab Environment

- SIEM (Wazuh)

- Firewall Traffic Events

- Firewall Anomaly Detection Module Events

- CTI Events ([Threat Intel LetsDefend Platform](https://app.letsdefend.io/threat-intelligence-feed))

- EDR Events (Sysmon)


---
## Lab Notes

- Analyze the logs between "Aug 1, 2024 00:00 - Aug 7, 2024 00:00" to answer the questions below.

- Subsequent questions require correct answers from previous ones. Answer all questions strictly in the order they appear.


---
## How to Connect to the Wazuh Lab?

1- Click the connect button and wait for the deployment (About 3-4 minutes)

2- After the button appears, click it


![](images/module-380-009.png)


![](images/module-380-008.png)


3- Go to http`s`://IP-Address on your browser

4- Put the credentials (letsdefend:letsdefend123)


![](images/module-380-007.png)


5- Open the 'Discover' page


![](images/module-380-006.png)


