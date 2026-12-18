<!-- htb-academy-module: 501 -->

# Introduction to AWS GuardDuty
---

AWS GuardDuty is a fully managed threat detection service offered by Amazon Web Services. It is designed to protect your AWS environment by continuously monitoring for malicious activities and unauthorized behavior. By analyzing billions of events across multiple AWS data sources, GuardDuty identifies security threats, such as unusual API calls, potentially compromised instances, and unauthorized access, providing you with actionable intelligence to remediate security issues proactively.

We will explore Amazon Web Services' GuardDuty service in-depth, focusing on empowering blue teams to effectively detect, respond to, and mitigate security threats within their AWS environments.

![](images/module-501-001.png)


In this part of the module, a brief introduction to AWS GuardDuty has been made. `Overview of AWS GuardDuty` will be explained in the next part.


# Overview of AWS GuardDuty
---

AWS GuardDuty is a managed threat detection service that continuously monitors your AWS accounts and workloads for malicious activity and unauthorized behavior. It leverages machine learning and threat intelligence to identify security threats, such as compromised instances, unauthorized access, and data exfiltration attempts. GuardDuty analyzes various data sources, including AWS CloudTrail logs, VPC Flow Logs, and DNS logs, providing real-time threat detection and actionable insights to enhance your AWS security posture.


---
## Key Features and Benefits

`Real-Time Threat Detection` : GuardDuty detects security threats in real-time, enabling immediate response to potential incidents.

`Intelligent Threat Intelligence` : It uses machine learning algorithms and threat intelligence feeds to identify patterns indicative of malicious activities.

`Easy Integration` : GuardDuty seamlessly integrates with AWS services, allowing for automated responses and simplified security workflows.

`Scalability` : GuardDuty scales automatically with your AWS environment, providing effective threat detection regardless of the scale of your infrastructure.

`Cost-Effective` : By eliminating the need for deploying and managing complex security infrastructure, GuardDuty offers a cost-effective solution for robust threat detection.


---
## Use Cases for GuardDuty

`Incident Response` : GuardDuty assists security teams in identifying and responding to security incidents promptly, minimizing potential damage.

`Compliance Monitoring` : It helps in meeting compliance requirements by continuously monitoring for unauthorized activities and ensuring data protection standards are upheld.

`Insider Threat Detection` : GuardDuty identifies unusual user behavior, enabling organizations to detect insider threats and prevent data breaches.

`Phishing and Malware Detection` : By analyzing network traffic and API calls, GuardDuty detects phishing attempts and identifies instances infected with malware in real-time.


---
## Real World Examples


#### Incident Response

Imagine a scenario where an organization's AWS environment is targeted by a sophisticated cyber-attack. The attackers manage to compromise an EC2 instance and attempt to exfiltrate sensitive customer data. AWS GuardDuty, with its real-time threat detection capabilities, immediately detects this unauthorized activity. Security teams receive an alert, allowing them to respond swiftly. By isolating the compromised instance, analyzing the attack vector, and implementing necessary security patches, the organization prevents the data breach and minimizes the impact on its customers.


#### Compliance Monitoring

In a regulatory environment where data protection standards are crucial, a financial organization must adhere to strict compliance requirements. GuardDuty continuously monitors AWS accounts and identifies any unauthorized access attempts or misconfigurations that could lead to compliance violations. By proactively addressing these issues based on GuardDuty findings, the organization ensures it remains compliant with industry regulations, avoiding potential legal consequences and reputational damage.


#### Insider Threat Detection

Consider a user with legitimate access to AWS resources who decides to abuse their privileges for personal gain. GuardDuty monitors user behavior and detects unusual patterns, such as a user accessing sensitive customer data without any valid business reason. The security team receives an alert, investigates the incident, and takes appropriate actions, including revoking the user's access and conducting an internal inquiry. GuardDuty plays a crucial role in identifying insider threats and safeguarding the organization's sensitive information.


#### Phishing and Malware Detection

Imagine a scenario where an organization's AWS infrastructure is targeted by a phishing campaign. Attackers attempt to trick users into revealing their credentials by impersonating a trusted service. GuardDuty analyzes DNS logs and network traffic patterns, detecting the unusual activity associated with the phishing attempt. By promptly identifying the malicious domain and IP addresses involved, security teams can take measures to block these sources, preventing users from falling victim to the phishing attack. GuardDuty's ability to detect such threats in real-time safeguards the organization from credential theft and potential data breaches.

In this part of the module, the features, benefits, and real-world examples of AWS GuardDuty have been mentioned. `Understanding Threat Intelligence in GuardDuty` will be explained in the next part of the module.


# Understanding Threat Intelligence in GuardDuty
---

## Sources of Threat Intelligence

GuardDuty integrates data from multiple sources to provide comprehensive threat intelligence, including:

`AWS CloudTrail Logs` : GuardDuty analyzes CloudTrail logs, identifying patterns of API calls and user activities. This data is crucial for detecting unauthorized access and changes in your AWS environment.

`Amazon VPC Flow Logs` : By examining VPC Flow Logs, GuardDuty monitors network traffic, enabling the detection of unusual communication patterns and potential security threats.

`DNS Logs` : GuardDuty analyzes DNS query logs, allowing it to identify connections to malicious domains and detect phishing attempts.

`External Threat Feeds` : AWS GuardDuty incorporates data from various external threat feeds, enriching the analysis with global threat intelligence. This integration ensures that GuardDuty is updated with the latest information on known threats.


---
## Types of Threats Detected

GuardDuty is capable of identifying a wide range of threats, including but not limited to the ones below.

`Unauthorized Access` : GuardDuty detects unauthorized attempts to access your AWS resources, such as unusual login activities or suspicious API calls.

`Cryptocurrency Mining` : GuardDuty can identify instances that are compromised and used for cryptocurrency mining activities, leading to increased costs and reduced performance.

`Data Exfiltration` : GuardDuty monitors data transfer patterns and identifies potential data exfiltration attempts, helping to prevent sensitive information from being leaked.

`Malware and Trojan Activity` : GuardDuty detects instances communicating with known malware or command-and-control servers, indicating potential infections.

`Brute Force Attacks` : GuardDuty identifies repeated login attempts, helping to detect brute force attacks aimed at gaining unauthorized access.


![](images/module-501-003.png)


---
## Severity Levels and Alerts

GuardDuty classifies findings into different severity levels, allowing for a prioritized response approach.

`Low Severity` : Low severity findings indicate potentially suspicious activities that might not be urgent but should be investigated to rule out any security threats.

`Medium Severity` : Medium severity findings suggest more suspicious activities, requiring prompt investigation as they could indicate ongoing security incidents.

`High Severity` : High-severity findings signify critical security threats that require immediate attention and remediation to prevent significant damage or data breaches.

`Alerts and Notifications` : GuardDuty generates alerts for each finding, providing detailed information about the threat. These alerts can be integrated with Amazon CloudWatch Events, allowing for automated responses and notifications to relevant stakeholders via SNS (Simple Notification Service) or other communication channels.


![](images/module-501-002.png)


In this part of the module, threat intelligence sources for AWS GuardDuty, some threat types, severity levels, and alerts detectable by AWS GuardDuty have been introduced. In the next part, `Setting Up GuardDuty` will be explained.


# Setting Up GuardDuty
---

## Enabling GuardDuty in your AWS account is a straightforward process

`1. Sign in to AWS Management Console` : Log in to your AWS Management Console using your AWS credentials.


![](images/module-501-008.png)


`2. Navigate to GuardDuty` : In the AWS Management Console, go to the GuardDuty service.


![](images/module-501-007.png)


`3. Enable GuardDuty` : Click on the "Enable GuardDuty" button to activate GuardDuty for your AWS account.


![](images/module-501-006.png)


![](images/module-501-005.png)


`4. Select AWS Regions` : Choose the AWS regions where you want GuardDuty to monitor your resources. You can enable GuardDuty in specific regions based on your requirements.

`5. Confirm and Enable` : Review your configuration settings, and then confirm and enable GuardDuty. The service will start analyzing data and generating findings based on the selected regions.


![](images/module-501-004.png)


---
## Configuring Data Sources

One of GuardDuty's key features is its ability to analyze various data sources to detect potential security threats. In this module, we'll take a closer look at how GuardDuty utilizes different AWS data sources and its analysis process.


#### AWS CloudTrail Event Logs

AWS CloudTrail provides a detailed history of API calls made within your AWS account, including calls made via AWS Management Console, SDKs, command line tools, and certain AWS services. GuardDuty monitors these CloudTrail event logs, identifying users, accounts, and source IP addresses for API calls. It processes these logs for profiling and anomaly detection while ensuring data security through encryption.


#### CloudTrail Management Events

GuardDuty also monitors CloudTrail management events, offering insight into management operations performed on your AWS resources. Examples of such events include configuring security settings (IAM AttachRolePolicyAPI operations), setting up routing rules (Amazon EC2 CreateSubnet API operations), and enabling logging (AWS CloudTrail CreateTrail API operations). GuardDuty analyzes these events to identify any unusual or unauthorized activities.


#### VPC Flow Logs

VPC Flow Logs capture information about IP traffic to and from network interfaces attached to Amazon EC2 instances. GuardDuty analyzes these flow logs, processing the data independently without altering your existing flow logs configuration. This analysis helps GuardDuty detect potential threats within your AWS environment.


#### GuardDuty Lambda Protection

GuardDuty offers optional Lambda Protection, enhancing security for your AWS Lambda functions. It monitors Lambda Network Activity, including VPC flow logs, ensuring comprehensive coverage against security threats. By configuring Lambda Protection, you can safeguard your Lambda functions effectively.


#### GuardDuty EKS Protection

When EKS Runtime Monitoring is enabled, GuardDuty analyzes VPC Flow Logs from EKS EC2 nodes, providing unique threat detection capabilities. This continuous coverage helps GuardDuty detect and mitigate security risks effectively. GuardDuty ensures there are no additional charges if runtime events are received from EKS EC2 nodes.


#### DNS Logs

GuardDuty can access and process DNS logs if you use AWS DNS resolvers for your Amazon EC2 instances. It analyzes request and response DNS logs through internal AWS DNS resolvers, offering insights into DNS-related activities. Note that if you use third-party DNS resolvers or set up custom DNS resolvers, GuardDuty cannot access data from this source.

In summary, GuardDuty's ability to monitor and analyze these diverse data sources empowers you to maintain a secure AWS environment. By leveraging the service's capabilities and understanding its data sources, you can proactively protect your AWS assets from potential security threats.

GuardDuty accesses all of these data sources without any of them having to be enabled; although it is a best practice to enable CloudTrail and VPC Flow Logs for your analysis.


---
## Customizing Detector Settings

Customizing detector settings allows you to tailor GuardDuty's behavior to your specific security requirements.

`Adjusting Threat Intelligence Feeds` : GuardDuty integrates with external threat intelligence feeds. Customize which feeds you want GuardDuty to use based on your organization's threat profile.

`Setting Finding Thresholds` : Configure finding thresholds to adjust the sensitivity of GuardDuty. Fine-tune these settings to receive findings based on your desired level of confidence in the detected threats.

`Notification and Alert Settings` : Specify the AWS S3 bucket and SNS topic for storing findings and receiving notifications. Configure these settings to ensure that your security team is promptly alerted when GuardDuty detects suspicious activities.

`User Permission Settings` : Define IAM (Identity and Access Management) roles and permissions for GuardDuty users. Ensure that appropriate team members have the necessary access to view findings and respond to incidents.

`Automated Responses` : Explore automated response options, such as integrating GuardDuty findings with AWS Lambda functions. This allows you to automate responses to specific types of security threats, enhancing your incident response capabilities.

In this part of the module, the installation and configuration of AWS GuardDuty have been mentioned. `Interpreting GuardDuty Findings` will be explained in the next part of the module.


# Interpreting GuardDuty Findings
---

In the vast landscape of cloud computing, security stands as the cornerstone of every successful digital endeavor. AWS GuardDuty, Amazon Web Services' advanced threat detection service, is our steadfast guardian in this realm, continuously patrolling the digital borders of our AWS environments. However, simply having GuardDuty in place isn’t enough; understanding its findings and managing false positives are the key to harnessing its full potential.


---
## Decoding GuardDuty Findings: The Anatomy of Security Insights

GuardDuty operates as a vigilant sentry, tirelessly analyzing data from various sources within your AWS ecosystem. When it detects something awry, it presents its findings in a structured format.

`Title` : The finding's essence, summarizing the detected threat.

`Description` : Detailed insights into the finding, outlining the observed behavior and potential impact.

`Severity` : An indicator of the finding’s severity: Low, Medium, or High.

`Resource Affected` : The AWS resources under threat, like EC2 instances or S3 buckets.

`Additional Context` : Information such as IP addresses or API calls providing context for the incident.

`Recommended Actions` : GuardDuty’s wisdom on responding guides your incident response strategy.


![](images/module-501-009.png)


---
## Unveiling the Investigation Process

When GuardDuty raises an alarm, it’s akin to a detective pointing out a potential crime scene. Here's how to investigate effectively:

`Incident Context` : Gather a timeline of events and related findings for a comprehensive view of the incident.

`Forensic Analysis` : Dive deep into logs and network traffic to unearth the root cause and understand the full scope of the compromise.

`Collaboration` : Work in tandem with different teams to gain insights and develop a holistic understanding of the incident.

`Remediation` : Take swift action to mitigate the threat, isolating affected instances or revoking unauthorized access.

`Documentation` : Document your investigation process, actions taken, and sections learned. This documentation is invaluable for future reference and analysis.


---
## False Positives

GuardDuty, as robust as it is, might occasionally generate false alarms. Here's how to tackle this challenge:

`Tuning Findings` : Adjust GuardDuty’s detection thresholds and filters based on your organization’s unique needs, reducing false positives without compromising genuine threat detection.

`Contextual Analysis` : Consider user behavior patterns and legitimate use cases when evaluating findings, differentiating genuine threats from false positives.

`Regular Review` : Periodically review and validate findings, identifying recurring false positives and refining detection settings accordingly.

`Feedback Loop` : Foster a feedback culture within your security team. Promptly report potential false positives, analyze them, and fine-tune GuardDuty to minimize future occurrences.

`Continuous Improvement` : Keep refining your GuardDuty configurations and detection mechanisms based on feedback and the evolving threat landscape. Adaptability is the key to effective security.

Interpreting GuardDuty findings accurately and managing false positives effectively are essential aspects of maintaining a robust security posture within your AWS environment. These practices ensure that your security team can respond to genuine threats promptly while minimizing unnecessary alerts.

In this part of the module, the AWS GuardDuty Findings topic has been mentioned. `Real World Examples about GuardDuty` will be covered in the next part of the module.


# Real World Examples about GuardDuty
---

## Suspicious File Activity

Detecting suspicious file activities involves identifying unauthorized access, modification, or exfiltration of files within your AWS environment.

Imagine a scenario where a malicious insider gains access to an S3 bucket containing sensitive customer data. The insider attempts to download a large number of files or modifies existing files without proper permissions. AWS GuardDuty, with its continuous monitoring, can identify this unusual behavior and generate alerts. With the help of these alerts, you can promptly investigate the incident, revoke the insider's access, and implement stricter access controls to prevent similar incidents in the future.


#### Example of Suspicious File Activity Detected by AWS GuardDuty

#### Threat Detected: EICAR-Test-File

- Severity: MEDIUM

- File Name: EICAR-Test-File

- Hash: 275a021bbfb6489e54d471899f7db9d1663fc345ec2fe2a2c4538aabf651fd0f

- File Path: tmp/eicar.com

- Volume ARN: arn:aws:ec2:us-west-2:123456789000:volume/vol-09d5050dea915943d


![](images/module-501-012.png)


`Description` : In this specific instance, AWS GuardDuty detected a suspicious file named `eicar.com` within the path `tmp/eicar.com` on an AWS EC2 volume with the ARN `arn:aws:ec2:us-west-2:123456789000:volume/vol-09d5050dea915943d`. The file was flagged as a potential threat with a MEDIUM severity level.

`Analysis` : GuardDuty's ability to identify this file indicates its robust capability in recognizing known malware patterns, as evident from the provided EICAR test file hash. This proactive approach ensures that potential threats are spotted before they can cause harm.

`Action Taken` : Upon detection, security teams could swiftly respond by isolating the affected system, removing the suspicious file, and conducting a thorough security audit to ensure no further compromise occurs.


---
## Unauthorized Activities

AWS GuardDuty is designed to detect various types of suspicious and unauthorized activities within your AWS environment, including unsuccessful access attempts. When it comes to credential-related threats, GuardDuty monitors activities such as failed login attempts, which can indicate unauthorized or malicious access attempts.

GuardDuty analyzes different data sources, including VPC Flow Logs, AWS CloudTrail events, and DNS logs to identify patterns and anomalies in network traffic and account activities. If GuardDuty detects multiple failed login attempts or any other suspicious behavior that could indicate unauthorized access, it generates alerts to notify you. These alerts provide information about the attempted access, including the IP address, timestamp, and the targeted resource, allowing you to investigate further and take appropriate actions to secure your AWS environment.

GuardDuty's ability to detect unsuccessful access attempts is valuable for identifying potential attackers trying to gain unauthorized access to your resources. It allows you to respond proactively and strengthen your security measures to prevent successful breaches.


#### Example of Credential Access Threat Detected by AWS GuardDuty

Finding ID: 169bb78e28e84a37a1148651a3518839

Severity: MEDIUM

Region: us-east-1

Count: 1

Account ID: 030597212547

Resource ID: GeneratedFindingDBInstanceId

Created at: 10-15-2023 16:48:50 (a day ago)

Updated at: 10-15-2023 16:48:50 (a day ago)


![](images/module-501-011.png)


`Overview` : AWS GuardDuty detected a medium-severity threat related to Credential Access. An IP address (1.2.3.4) associated with known malicious activity attempted to log in unsuccessfully to the RDS database instance identified as GeneratedFindingDBInstanceId.

`Action Taken` : The malicious IP address (1.2.3.4) attempted to access the RDS database instance but was unsuccessful. GuardDuty promptly flagged this activity, allowing security teams to investigate the incident. While the attempted login failed in this case, it is crucial to assess the security posture, review access controls, and consider implementing additional security measures like multi-factor authentication (MFA) and IP whitelisting to enhance the RDS instance's security.


#### Recommendation

`Review Access Policies` : Ensure that only authorized users and applications have access to the RDS instance. Regularly review and update access policies to minimize the attack surface.

`Implement Multi-Factor Authentication (MFA)` : Enforce the use of MFA for RDS logins to add an extra layer of security.

`Monitor and Respond` : Continuously monitor RDS login attempts and respond promptly to any suspicious activity. Implement automated responses or alerts to mitigate similar incidents in the future.


---
## Port Scan

AWS GuardDuty can detect port scans using machine learning algorithms and threat intelligence feeds to analyze network traffic and DNS log patterns within your AWS environment. One of the activities it can detect is port scanning, which involves unauthorized attempts to discover open ports on your instances.

When GuardDuty detects a port scan, it generates an alert indicating the suspicious activity. These alerts include details such as the source IP address, the targeted instances, the ports scanned, and the timestamp. By monitoring network traffic patterns, GuardDuty can identify when an unusual number of connection attempts are made to various ports on your instances, signaling a potential port scanning activity.

Detecting port scans is essential for identifying potential attackers trying to find vulnerable services within your AWS infrastructure. GuardDuty's ability to recognize and alert you about these activities helps you take proactive security measures to block malicious IP addresses, strengthen security group rules, and protect your AWS resources from potential threats.


#### Example of Port Scan Detected by AWS GuardDuty

Finding ID: 3b52fa81f55f42de8819b9d87c4308dc

Severity: MEDIUM

Region: us-east-1

Count: 1

Account ID: 030597212547

Resource ID: i-99999999

Created at: 10-15-2023 16:48:50 (a day ago)

Updated at: 10-15-2023 16:48:50 (a day ago)


![](images/module-501-010.png)


`Overview` : AWS GuardDuty detected a medium-severity threat related to a Port Scan. An EC2 instance (i-99999999) within your AWS environment attempted outbound port scans against a remote host (198.51.100.0). The instance tried to connect to port 797 on the remote host.

`Instance Details` :

Instance ID: i-99999999

Instance Type: m3.xlarge

Instance State: running

Launch Time: 08-02-2016 05:05:06

Outpost ARN: arn:aws:outposts:us-west-2:123456789000:outpost/op-0fbc006e9abbc73c3

`Network Details` :

Local IP: 10.0.0.23

Connection Direction: OUTBOUND

Protocol: TCP

Target IP: 198.51.100.0

Target Port: 797

`Location Details` :

City: GeneratedFindingCityName

Country: GeneratedFindingCountryName

Organization: GeneratedFindingORG

ASN: -1

ASN Org: GeneratedFindingASNOrg

ISP: GeneratedFindingISP

`Action Taken` : GuardDuty identified the outbound port scanning activity from i-99999999 to 198.51.100.0:797. While the connection was not blocked in this case, it is imperative to investigate this activity. Port scanning attempts often precede more malicious actions. Security teams should analyze the instance for potential compromises and consider adjusting security groups or implementing network-based intrusion detection systems.


#### Recommendation

`Investigate Thoroughly` : Perform a comprehensive investigation of i-99999999 to identify any signs of compromise or malicious activity.

`Enhance Security Measures` : Consider implementing stricter outbound traffic rules within security groups and network ACLs to prevent unauthorized port scans and outbound connections.

`Continuous Monitoring` : Implement continuous monitoring and automated alerting for outbound traffic patterns to detect and respond to similar incidents in real-time.


---
## Conclusion

In the ever-evolving landscape of cybersecurity, proactive defense, and rapid response hold great importance. Amazon GuardDuty emerges as a beacon of resilience in the cloud, tirelessly patrolling the digital frontlines of your AWS environment. As we conclude our exploration of AWS GuardDuty, it's evident that this robust threat detection service is not just a tool; it’s a strategic ally in your mission to secure your digital assets.


#### GuardDuty’s Key Strengths

`Real-Time Vigilance` : GuardDuty’s ability to detect threats in real-time ensures that potential security incidents are identified swiftly, allowing for immediate response and mitigation.

`Actionable Insights` : Detailed findings and context-rich alerts empower your security teams, providing them with the information needed to make informed decisions and respond effectively.

`Adaptability` : GuardDuty’s integration capabilities allow it to seamlessly fit into your existing security workflows, enabling automated responses and enhancing your overall incident response strategies.

`Global Threat Intelligence` : By leveraging external threat feeds, GuardDuty enriches its analysis with up-to-date global threat intelligence, ensuring that it’s always equipped to identify the latest threats.


#### Key Takeaways

`Continuous Monitoring` : GuardDuty’s continuous monitoring ensures that your AWS environment is under vigilant surveillance, safeguarding your data and resources from a wide array of threats.

`Collaborative Defense` : Encourage collaboration among your security teams. GuardDuty findings serve as a common language, fostering synergy and collective action in the face of security challenges.

`Automation for Efficiency` : Explore automation opportunities. Integrating GuardDuty with automated response mechanisms enhances your incident response speed, allowing you to stay ahead of adversaries.

`Educate and Evolve` : Regular training and drills ensure that your teams are well-prepared. Stay up to date on the ever-changing threat landscape and adapt your strategies accordingly.

Congratulations on completing this comprehensive training on AWS GuardDuty! Armed with the knowledge and insights gained during this journey, you are now well-equipped to safeguard your AWS environment with confidence and precision.


